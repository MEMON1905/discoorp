const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

// Use a throwaway database so the tests never touch data/discoorp.json.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'discoorp-votes-'));
process.env.DISCOORP_DB_FILE = path.join(dir, 'db.json');
const store = require('../src/db/store');

const HOUR = 60 * 60 * 1000;
const realId = '123456789012345678';
store.upsertServer(realId, { name: 'Real server', tags: ['gaming'], inviteUrl: 'https://discord.gg/real' });
store.upsertServer('987654321098765432', { name: 'Other server', tags: ['music'], inviteUrl: 'https://discord.gg/other' });

test('a real server starts with zero monthly votes', () => {
  assert.equal(store.getServer('987654321098765432').monthlyVotes, 0);
});

test('one vote per user per server every 12 hours', () => {
  const t0 = Date.UTC(2026, 11, 3, 10);
  const first = store.voteForServer(realId, 'user-a', t0);
  assert.equal(first.ok, true);
  assert.equal(first.monthlyVotes, 1);

  const again = store.voteForServer(realId, 'user-a', t0 + 11 * HOUR);
  assert.equal(again.ok, false);
  assert.equal(again.error, 'COOLDOWN');
  assert.equal(again.remainingMs, HOUR);
  assert.equal(store.getVoteCooldown(realId, 'user-a', t0 + 11 * HOUR), HOUR);

  // Another user is not affected by user-a's cooldown.
  assert.equal(store.voteForServer(realId, 'user-b', t0 + HOUR).ok, true);
  assert.equal(store.getVoteCooldown(realId, 'user-c', t0), 0);

  const later = store.voteForServer(realId, 'user-a', t0 + 12 * HOUR);
  assert.equal(later.ok, true);
  assert.equal(later.monthlyVotes, 3);
});

test('votes are counted per month, so a new month starts at zero', () => {
  const nextMonth = Date.UTC(2027, 0, 1, 0, 30);
  const result = store.voteForServer(realId, 'user-a', nextMonth);
  assert.equal(result.ok, true);
  assert.equal(result.monthlyVotes, 1);
  const raw = JSON.parse(fs.readFileSync(process.env.DISCOORP_DB_FILE, 'utf8'));
  assert.deepEqual(raw.servers[realId].monthlyVoteCounts, { '2026-12': 3, '2027-01': 1 });
});

test('sample and unknown servers cannot be voted for', () => {
  const sample = store.listServers().find((s) => s.id.startsWith('demo-'));
  assert.equal(store.voteForServer(sample.id, 'user-a').error, 'SAMPLE');
  assert.equal(sample.monthlyVotes, undefined, 'sample listings keep their illustrative figure');
  assert.equal(store.voteForServer('missing', 'user-a').error, 'NOT_LISTED');
  assert.equal(store.voteForServer(realId, '').error, 'LOGIN_REQUIRED');
});

test('the leaderboard sort puts the most voted real servers first', () => {
  const other = '987654321098765432';
  const now = Date.now();
  for (const user of ['x', 'y', 'z', 'w', 'v']) store.voteForServer(other, user, now);
  const real = store.listServers({ sort: 'votes' }).filter((s) => !s.id.startsWith('demo-'));
  assert.equal(real[0].id, other);
  assert.equal(real[0].monthlyVotes, 5);
});

test('deleting a server also drops its vote history', () => {
  store.deleteServer(realId);
  const raw = JSON.parse(fs.readFileSync(process.env.DISCOORP_DB_FILE, 'utf8'));
  assert.equal(raw.votes[realId], undefined);
});
