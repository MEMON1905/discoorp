import { isSampleServer, type Server } from '@/types';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function hash(value: string) {
  let h = 2166136261;
  for (const char of value) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Sample listings get stable illustrative presence numbers until the bot reports real ones.
export function onlineCount(server: Server) {
  if (typeof server.onlineCount === 'number' && server.onlineCount > 0) return server.onlineCount;
  if (!isSampleServer(server) || !server.memberCount) return undefined;
  const share = 0.12 + (hash(server.id) % 14) / 100;
  return Math.max(3, Math.round(server.memberCount * share));
}

// Banner colours come from the server id so every listing keeps the same cover.
// A short, muted palette keeps generated covers in the site's warm range.
const bannerPalette: [string, string][] = [
  ['#3b2a20', '#8a4a2c'], ['#27312a', '#55704f'], ['#1f2f33', '#3f6c6e'], ['#332b1c', '#9a7a3a'],
  ['#2c2430', '#6e4a5e'], ['#2a2b30', '#5a6070'], ['#3a2522', '#a0543f'], ['#26302c', '#7a8c5a'],
];
export function bannerStyle(server: Pick<Server, 'id' | 'bannerUrl'>) {
  if (server.bannerUrl) return { backgroundImage: `url("${server.bannerUrl}")` };
  const h = hash(server.id);
  const [a, b] = bannerPalette[h % bannerPalette.length];
  return { '--banner-a': a, '--banner-b': b, '--banner-angle': `${30 + (h >> 7) % 120}deg`, '--banner-x': `${55 + (h >> 11) % 35}%` } as Record<string, string>;
}

export type BadgeKind = 'giveaway' | 'active' | 'new';

export function badges(server: Server, now: number): BadgeKind[] {
  const list: BadgeKind[] = [];
  if (server.lastBumpedAt && now - server.lastBumpedAt < 2 * HOUR) list.push('active');
  const fresh = server.createdAt && now - server.createdAt < 7 * DAY;
  if (fresh && (!isSampleServer(server) || hash(server.id) % 3 === 0)) list.push('new');
  return list.slice(0, 2);
}

export function weeklyClicks(server: Server, now: number) {
  let total = 0;
  for (let i = 0; i < 7; i++) total += server.dailyJoins?.[new Date(now - i * DAY).toISOString().slice(0, 10)] || 0;
  // Illustrative figure for sample listings, which never record real clicks.
  if (!total && isSampleServer(server)) total = 20 + hash(server.id + 'week') % 160;
  return total;
}

// "Rising this week": invite clicks over the last seven days, then recent pushes and size as tie-breakers.
export function risingServers(servers: Server[], now: number, limit = 4) {
  return [...servers]
    .map(server => ({ server, score: weeklyClicks(server, now) * 1000 + (server.bumpCount || 0) * 10 + (onlineCount(server) || 0) / 100 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(entry => entry.server);
}

export function recentlyPushed(servers: Server[], limit = 8) {
  return [...servers].filter(s => s.lastBumpedAt).sort((a, b) => (b.lastBumpedAt || 0) - (a.lastBumpedAt || 0)).slice(0, limit);
}

// ——— Round 3: verification, votes, gallery, rules, reviews (sample values until the backend provides them) ———
export function isVerified(server: Server) {
  return server.verified ?? (isSampleServer(server) && hash(server.id + 'v') % 2 === 0);
}

export function monthlyVotes(server: Server) {
  if (typeof server.monthlyVotes === 'number') return server.monthlyVotes;
  return isSampleServer(server) ? 40 + hash(server.id + 'votes') % 460 : 0;
}

export function monthlyLeaders(servers: Server[], limit = 3) {
  return [...servers].map(server => ({ server, votes: monthlyVotes(server) })).filter(e => e.votes > 0).sort((a, b) => b.votes - a.votes).slice(0, limit);
}

// 1, 2, 3 for this month's top-voted servers, used for the avatar frame.
export function leaderRank(server: Server, servers: Server[]) {
  const index = monthlyLeaders(servers).findIndex(e => e.server.id === server.id);
  return index === -1 ? 0 : index + 1;
}

export const sampleRules = ['Be kind and respect everyone.', 'No spam, ads or unsolicited DMs.', 'Keep each channel on topic.', 'No NSFW or harmful content.', 'Listen to the moderators.'];

export function serverRules(server: Server) {
  if (server.rules?.length) return server.rules;
  return isSampleServer(server) ? sampleRules.slice(0, 4 + hash(server.id) % 2) : [];
}

export function hasGallery(server: Server) {
  return Boolean(server.screenshots?.length) || isSampleServer(server);
}

const sampleReviewers = ['mavi_kedi', 'nightowl', 'Ece', 'kuzey.dev', 'Sora', 'pixelpanda', 'Deniz', 'lofi_luke'];
const sampleComments = [
  'Friendly people and active voice chat almost every night.',
  'Moderators answer quickly. Found a great squad here.',
  'Nice events, though it can get quiet on weekdays.',
  'Welcoming from the first message. Glad I joined.',
  'Good channels for beginners, helpful pinned guides.',
];

export function sampleReviews(server: Server, now: number) {
  if (!isSampleServer(server)) return [];
  const h = hash(server.id + 'reviews');
  return [0, 1, 2].map(i => ({
    userId: `sample-${i}`, username: sampleReviewers[(h + i * 3) % sampleReviewers.length],
    rating: [5, 4, 5, 3, 4][(h + i * 2) % 5],
    comment: sampleComments[(h + i) % sampleComments.length], createdAt: now - (i + 1) * (h % 5 + 1) * DAY,
  }));
}

export function ratingDistribution(reviews: { rating: number }[]) {
  const counts = [5, 4, 3, 2, 1].map(star => ({ star, count: reviews.filter(r => Math.round(r.rating) === star).length }));
  const total = reviews.length || 1;
  return counts.map(c => ({ ...c, share: c.count / total }));
}
