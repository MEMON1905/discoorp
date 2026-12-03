const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createSampleServers } = require('./sample-servers');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DB_PATH = process.env.DISCOORP_DB_FILE || path.join(DATA_DIR, 'discoorp.json');

const BUMP_COOLDOWN_MS = 2 * 60 * 60 * 1000; // 2 hours
const VOTE_COOLDOWN_MS = 12 * 60 * 60 * 1000; // 12 hours per user per server

function todayKey() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

// Votes are counted per calendar month (UTC), so the ranking starts over on the 1st.
function monthKey(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 7); // YYYY-MM
}

function isSampleServer(server) {
  return server.id.startsWith('demo-');
}

function getDefaultData() {
  const now = Date.now();
  return {
    servers: {
      // Illustrative preview only; excluded from live platform statistics.
      'demo-j4jdm': {
        id: 'demo-j4jdm',
        name: 'Discoorp J4J • 14x Boost & Nitro',
        iconUrl: '/logo.png',
        bannerColor: '#5865f2',
        description:
          'Fast Global Join for Join (J4J), 14x Server Boost & Nitro Giveaways, 24/7 Auto Anti-Scam Protection, Color Roles & Level Rewards!',
        shortDescription: 'Fast Global J4J, 14x Boost & Nitro Giveaways, Anti-Scam & Level Rewards.',
        inviteUrl: 'https://discord.gg/j4jdm',
        category: 'J4J',
        tags: ['j4j', 'join4join', 'giveaways', 'nitro', 'advertising'],
        language: 'English',
        memberCount: 120,
        onlineCount: 42,
        ownerId: 'owner',
        featured: true,
        rating: 5,
        reviewCount: 1,
        reviews: [
          {
            userId: 'system',
            username: 'Discoorp Team',
            rating: 5,
            comment: 'Fast global J4J, clean channels, and active 14x Boost giveaways!',
            createdAt: now,
          },
        ],
        hasLiveGiveaway: true,
        giveawayText: '14x Server Boost + Nitro',
        bumpCount: 1,
        lastBumpedAt: now,
        totalJoins: 28,
        dailyJoins: { [todayKey()]: 12 },
        createdAt: now,
      },
      ...createSampleServers(now),
    },
    sessions: {},
    votes: {},
  };
}

function ensureDb() {
  if (!fs.existsSync(path.dirname(DB_PATH))) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(getDefaultData(), null, 2), 'utf8');
  }
}

function loadDb() {
  ensureDb();
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    if (!parsed.servers) parsed.servers = {};
    if (!parsed.sessions) parsed.sessions = {};
    if (!parsed.votes) parsed.votes = {};
    return parsed;
  } catch {
    return getDefaultData();
  }
}

function saveDb(db) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function listServers({ search = '', tag = '', category = '', language = '', sort = 'bumped', giveawaysOnly = false } = {}) {
  const db = loadDb();
  let items = Object.values(db.servers);

  if (giveawaysOnly) {
    items = items.filter((s) => Boolean(s.hasLiveGiveaway) && !isSampleServer(s));
  }

  if (language && language !== 'all') {
    const langLower = language.toLowerCase();
    items = items.filter((s) => (s.language || 'English').toLowerCase() === langLower);
  }

  if (category && category !== 'all') {
    const catLower = category.toLowerCase();
    items = items.filter((s) => (s.category || '').toLowerCase() === catLower);
  }

  if (tag) {
    const tagLower = tag.toLowerCase();
    items = items.filter((s) => (s.tags || []).some((t) => t.toLowerCase() === tagLower));
  }

  if (search) {
    const q = search.toLowerCase().trim();
    items = items.filter(
      (s) =>
        (s.name || '').toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        (s.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  }

  // Real listings carry this month's vote count; sample listings keep their illustrative figure.
  items = items.map((s) => withMonthlyVotes(s));

  if (sort === 'votes') {
    items.sort((a, b) => (b.monthlyVotes || 0) - (a.monthlyVotes || 0) || (b.lastBumpedAt || 0) - (a.lastBumpedAt || 0));
  } else if (sort === 'joins') {
    items.sort((a, b) => (b.totalJoins || 0) - (a.totalJoins || 0));
  } else if (sort === 'members') {
    items.sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0));
  } else if (sort === 'rated') {
    items.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0));
  } else {
    items.sort((a, b) => (b.lastBumpedAt || 0) - (a.lastBumpedAt || 0));
  }

  return items;
}

function addReview(serverId, { userId, username, rating, comment }) {
  const db = loadDb();
  const server = db.servers[serverId];
  if (!server) return null;

  const cleanRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
  const cleanComment = String(comment || '').trim().slice(0, 400);

  if (!Array.isArray(server.reviews)) server.reviews = [];

  // 1 review per user per server (updates existing if they rate again)
  const existingIdx = server.reviews.findIndex((r) => r.userId === userId);
  const entry = {
    userId,
    username: String(username || 'Discord User').slice(0, 40),
    rating: cleanRating,
    comment: cleanComment,
    createdAt: Date.now(),
  };

  if (existingIdx >= 0) {
    server.reviews[existingIdx] = entry;
  } else {
    server.reviews.unshift(entry);
  }

  server.reviewCount = server.reviews.length;
  const sum = server.reviews.reduce((acc, r) => acc + Number(r.rating || 5), 0);
  server.rating = Number((sum / Math.max(1, server.reviewCount)).toFixed(1));

  saveDb(db);
  return server;
}

function getServer(id) {
  const db = loadDb();
  return db.servers[id] ? withMonthlyVotes(db.servers[id]) : null;
}

function withMonthlyVotes(server, now = Date.now()) {
  if (isSampleServer(server)) return server;
  return { ...server, monthlyVotes: (server.monthlyVoteCounts || {})[monthKey(now)] || 0 };
}

// Time left before this user can vote for this server again (0 when they can vote now).
function getVoteCooldown(serverId, userId, now = Date.now()) {
  if (!userId) return 0;
  const db = loadDb();
  const last = db.votes[serverId]?.[userId] || 0;
  return Math.max(0, VOTE_COOLDOWN_MS - (now - last));
}

function voteForServer(serverId, userId, now = Date.now()) {
  const db = loadDb();
  const server = db.servers[serverId];
  if (!server) return { ok: false, error: 'NOT_LISTED' };
  if (isSampleServer(server)) return { ok: false, error: 'SAMPLE' };
  if (!userId) return { ok: false, error: 'LOGIN_REQUIRED' };

  if (!db.votes[serverId]) db.votes[serverId] = {};
  const last = db.votes[serverId][userId] || 0;
  if (now - last < VOTE_COOLDOWN_MS) {
    return { ok: false, error: 'COOLDOWN', remainingMs: VOTE_COOLDOWN_MS - (now - last) };
  }

  db.votes[serverId][userId] = now;
  if (!server.monthlyVoteCounts) server.monthlyVoteCounts = {};
  const key = monthKey(now);
  server.monthlyVoteCounts[key] = (server.monthlyVoteCounts[key] || 0) + 1;

  saveDb(db);
  return { ok: true, monthlyVotes: server.monthlyVoteCounts[key], server: withMonthlyVotes(server, now) };
}

function upsertServer(id, data) {
  const db = loadDb();
  const existing = db.servers[id] || {
    id,
    bumpCount: 0,
    lastBumpedAt: Date.now(),
    totalJoins: 0,
    dailyJoins: {},
    featured: false,
    hasLiveGiveaway: false,
    giveawayText: '',
    createdAt: Date.now(),
  };

  db.servers[id] = {
    ...existing,
    ...data,
    id,
    tags: Array.isArray(data.tags)
      ? data.tags
          .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
          .filter(Boolean)
          .slice(0, 5)
      : existing.tags || [],
  };

  saveDb(db);
  return db.servers[id];
}

function deleteServer(id) {
  const db = loadDb();
  if (!db.servers[id]) return false;
  delete db.servers[id];
  delete db.votes[id];
  saveDb(db);
  return true;
}

function bumpServer(id, liveMeta = {}) {
  const db = loadDb();
  const server = db.servers[id];
  if (!server) return { ok: false, error: 'NOT_LISTED' };

  const now = Date.now();
  const elapsed = now - (server.lastBumpedAt || 0);
  if (server.bumpCount > 0 && elapsed < BUMP_COOLDOWN_MS) {
    const remainingMs = BUMP_COOLDOWN_MS - elapsed;
    return { ok: false, error: 'COOLDOWN', remainingMs };
  }

  server.lastBumpedAt = now;
  server.bumpCount = (server.bumpCount || 0) + 1;
  if (liveMeta.name) server.name = liveMeta.name;
  if (liveMeta.iconUrl !== undefined) server.iconUrl = liveMeta.iconUrl;
  if (liveMeta.memberCount !== undefined) server.memberCount = liveMeta.memberCount;
  if (liveMeta.onlineCount !== undefined) server.onlineCount = liveMeta.onlineCount;
  if (liveMeta.inviteUrl) server.inviteUrl = liveMeta.inviteUrl;

  saveDb(db);
  return { ok: true, server };
}

function recordJoinClick(id) {
  const db = loadDb();
  const server = db.servers[id];
  if (!server) return null;

  const key = todayKey();
  server.totalJoins = (server.totalJoins || 0) + 1;
  if (!server.dailyJoins) server.dailyJoins = {};
  server.dailyJoins[key] = (server.dailyJoins[key] || 0) + 1;

  saveDb(db);
  return server;
}

function getPopularTags(limit = 10) {
  const db = loadDb();
  const counts = {};
  for (const s of Object.values(db.servers)) {
    for (const t of s.tags || []) {
      counts[t] = (counts[t] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag, count]) => ({ tag, count }));
}

function getPlatformStats() {
  const db = loadDb();
  const all = Object.values(db.servers).filter((server) => !isSampleServer(server));
  return {
    totalServers: all.length,
    totalMembers: all.reduce((sum, s) => sum + (s.memberCount || 0), 0),
    totalJoins: all.reduce((sum, s) => sum + (s.totalJoins || 0), 0),
    liveGiveaways: all.filter((s) => s.hasLiveGiveaway).length,
  };
}

// Simple session helpers for Discord OAuth2
function createSession(userData) {
  const db = loadDb();
  const sid = crypto.randomBytes(24).toString('hex');
  db.sessions[sid] = {
    ...userData,
    createdAt: Date.now(),
  };
  saveDb(db);
  return sid;
}

function getSession(sid) {
  if (!sid) return null;
  const db = loadDb();
  return db.sessions[sid] || null;
}

function deleteSession(sid) {
  if (!sid) return;
  const db = loadDb();
  delete db.sessions[sid];
  saveDb(db);
}

module.exports = {
  BUMP_COOLDOWN_MS,
  VOTE_COOLDOWN_MS,
  todayKey,
  monthKey,
  voteForServer,
  getVoteCooldown,
  listServers,
  getServer,
  upsertServer,
  deleteServer,
  bumpServer,
  recordJoinClick,
  addReview,
  getPopularTags,
  getPlatformStats,
  createSession,
  getSession,
  deleteSession,
};
