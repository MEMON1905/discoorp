const test = require('node:test');
const assert = require('node:assert/strict');
const embeds = require('../src/bot/embeds');

const guild = { id: '1', name: 'Night Owls', iconURL: () => 'https://cdn.example/icon.png' };
const HOUR = 60 * 60 * 1000;

test('bot embeds use the site palette', () => {
  const success = embeds.upSuccessEmbed(guild, {
    user: { id: '42' }, server: { totalJoins: 1234, bumpCount: 7 }, cooldownMs: 2 * HOUR, now: 0,
  }).toJSON();
  assert.equal(success.color, 0xff6b3d);
  assert.match(success.author.name, /JUST PUSHED/);
  assert.equal(success.author.icon_url, 'https://cdn.example/icon.png');
  assert.deepEqual(success.fields.map((f) => f.value), ['`1,234`', '`7`', '<t:7200:R>']);

  assert.equal(embeds.upNotListedEmbed(guild).toJSON().color, 0xff8b7a);
  assert.equal(embeds.giveawayEmbed(guild, 'Nitro').toJSON().color, 0xffb8c6);
  assert.equal(embeds.giveawayEmbed(guild, '').toJSON().color, 0x9a9384);
});

test('/up cooldown shows countdown and progress', () => {
  const json = embeds.upCooldownEmbed(guild, { remainingMs: HOUR / 2, cooldownMs: 2 * HOUR, now: 0 }).toJSON();
  assert.equal(json.color, 0xf2c14e);
  assert.match(json.description, /<t:1800:R>/);
  assert.match(json.description, /▰{8}▱{2}/);
  assert.match(json.description, /`75%`/);
});

test('giveaway prize cannot break out of inline code', () => {
  const json = embeds.giveawayEmbed(guild, 'a`b').toJSON();
  assert.equal(json.fields[0].value, '`aˋb`');
});

test('/stats shows a 7-day sparkline from daily joins', () => {
  const now = Date.parse('2026-12-03T12:00:00Z');
  const server = {
    name: 'Night Owls', totalJoins: 20, bumpCount: 2, lastBumpedAt: now - HOUR, memberCount: 300,
    rating: 4.5, reviewCount: 2, dailyJoins: { '2026-12-03': 8, '2026-12-01': 4 },
  };
  const json = embeds.statsEmbed(guild, server, { todayKey: '2026-12-03', now }).toJSON();
  const byName = Object.fromEntries(json.fields.map((f) => [f.name, f.value]));
  assert.equal(byName['Clicks today'], '`+8`');
  assert.equal(byName['Last 7 days'], '`▁▁▁▁▅▁█`  `12 clicks`');
  assert.match(byName.Rating, /4\.5 \/ 5/);
  assert.equal(json.fields.length, 7);
});
