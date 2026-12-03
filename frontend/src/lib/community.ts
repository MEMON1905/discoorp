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
