export type Review = { userId: string; username: string; rating: number; comment: string; createdAt: number };
export type Server = {
  id: string; name: string; iconUrl?: string | null; description?: string; shortDescription?: string;
  inviteUrl?: string; category?: string; tags: string[]; language?: string; memberCount?: number;
  onlineCount?: number; rating?: number; reviewCount?: number; reviews?: Review[];
  hasLiveGiveaway?: boolean; giveawayText?: string; bumpCount?: number; lastBumpedAt?: number;
  totalJoins?: number; dailyJoins?: Record<string, number>; featured?: boolean;
  bannerUrl?: string | null; createdAt?: number;
  verified?: boolean; monthlyVotes?: number; screenshots?: string[]; rules?: string[];
};
export type Guild = {
  id: string; name: string; iconUrl?: string | null; botInGuild: boolean; listed: Server | null;
  addBotUrl: string; liveMembers?: number; liveOnline?: number;
};
export type User = { id: string; username: string; avatar?: string | null };
export type HomeData = {
  servers: Server[]; popularTags: { tag: string; count: number }[];
  stats: { totalServers: number; totalMembers: number; totalJoins: number; liveGiveaways: number };
  query: string; activeTag: string; category: string; language: string; sort: string; giveawaysOnly: boolean;
  size?: string; activity?: string;
};
export type DashboardData = {
  oauthConfigured: boolean; guilds: Guild[]; selectedGuild: Guild | null; viewMode: string; message: string;
};
export type View =
  | { page: 'home'; props: HomeData }
  | { page: 'server'; props: { server: Server; message: string; vote?: { remainingMs: number }; shareUrl?: string } }
  | { page: 'dashboard'; props: DashboardData }
  | { page: 'published'; props: { server: Server; siteUrl: string; botInGuild: boolean; addBotUrl: string } }
  | { page: 'leaderboard'; props: { servers: Server[] } }
  | { page: 'legal'; props: { doc: 'privacy' | 'terms'; siteUrl: string } }
  | { page: 'not-found'; props: Record<string, never> };
export type AppData = { locale?: 'tr' | 'en'; title: string; description?: string; user: User | null; botInviteUrl: string; now: number; view: View };

export const languages = ['English', 'Turkish', 'Global / Multi-Language', 'German', 'Spanish', 'French', 'Russian', 'Portuguese', 'Arabic', 'Italian', 'Polish', 'Dutch', 'Japanese', 'Korean', 'Chinese', 'Indonesian', 'Hindi', 'Other'];
export const categories = ['J4J', 'Giveaways', 'Community', 'Gaming', 'Anime & Manga', 'Advertising', 'Social & Chat', 'Music', 'Roleplay', 'Technology & Coding', 'Crypto & Trading', 'Art & Design', 'Movies & TV', 'Education & Study', 'Memes & Fun', 'Minecraft', 'Roblox', 'Valorant & FPS', 'FiveM & GTA', 'Support & Bots', 'Other'];
export const bannedTags = new Set(['nsfw', 'porn', 'hentai', 'nude', 'nudes', 'xxx', 'sex', 'gore', 'cp', 'scam', 'scammer', 'hack', 'hacking', 'ddos', 'raid', 'nuke', 'nitro-free']);
export function normalizeTag(value: string) { return value.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, ''); }
export function ago(value = 0, now = Date.now()) {
  const minutes = Math.max(0, Math.floor((now - value) / 60000));
  return minutes < 1 ? 'Just now' : minutes < 60 ? `${minutes}m ago` : minutes < 1440 ? `${Math.floor(minutes / 60)}h ago` : `${Math.floor(minutes / 1440)}d ago`;
}
export function number(value = 0) { return new Intl.NumberFormat('en-US').format(value); }
export function isSampleServer(server: Pick<Server, 'id'>) { return server.id.startsWith('demo-'); }
