import { Gamepad2, MessagesSquare, Sparkles, Music, Code2, Handshake, Gift, Users, Palette, Clapperboard, GraduationCap, Laugh, Box, Blocks, Crosshair, Car, Drama, Megaphone, TrendingUp, Bot, Hash, type LucideIcon } from 'lucide-react';

type CategoryLook = { icon: LucideIcon; color: string };

// Each category keeps one colour across tiles, headers and badges.
const looks: Record<string, CategoryLook> = {
  'Gaming': { icon: Gamepad2, color: '#e0703f' },
  'Social & Chat': { icon: MessagesSquare, color: '#d9a441' },
  'Anime & Manga': { icon: Sparkles, color: '#e07a9a' },
  'Music': { icon: Music, color: '#5fb3a1' },
  'Technology & Coding': { icon: Code2, color: '#7fa66a' },
  'J4J': { icon: Handshake, color: '#c98b5b' },
  'Giveaways': { icon: Gift, color: '#e8899b' },
  'Community': { icon: Users, color: '#b9a57a' },
  'Art & Design': { icon: Palette, color: '#cf8f6a' },
  'Movies & TV': { icon: Clapperboard, color: '#9a8fbf' },
  'Education & Study': { icon: GraduationCap, color: '#6fa0b8' },
  'Memes & Fun': { icon: Laugh, color: '#e3b23c' },
  'Minecraft': { icon: Box, color: '#6fae5a' },
  'Roblox': { icon: Blocks, color: '#d9594c' },
  'Valorant & FPS': { icon: Crosshair, color: '#e2574c' },
  'FiveM & GTA': { icon: Car, color: '#c7a24a' },
  'Roleplay': { icon: Drama, color: '#b07fa8' },
  'Advertising': { icon: Megaphone, color: '#d98a4a' },
  'Crypto & Trading': { icon: TrendingUp, color: '#8fb35a' },
  'Support & Bots': { icon: Bot, color: '#7f9fc0' },
};

export function categoryLook(category?: string): CategoryLook {
  return looks[category || ''] || { icon: Hash, color: '#b9a57a' };
}

export const featuredCategories = ['Gaming', 'Social & Chat', 'Anime & Manga', 'Music', 'Technology & Coding', 'J4J', 'Art & Design', 'Memes & Fun'];

export function CategoryIcon({ category, size = 18 }: { category?: string; size?: number }) {
  const { icon: Icon } = categoryLook(category);
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}
