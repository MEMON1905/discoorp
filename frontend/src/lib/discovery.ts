import type { HomeData } from '@/types';

export type BrowseState = Pick<HomeData, 'query' | 'activeTag' | 'language' | 'category' | 'sort' | 'giveawaysOnly' | 'size' | 'activity'>;

export function directoryUrl(state: Partial<BrowseState> = {}, changes: Partial<BrowseState> = {}) {
  const next = { ...state, ...changes };
  const params = new URLSearchParams();
  if (next.query) params.set('q', next.query);
  if (next.language && next.language !== 'all') params.set('lang', next.language);
  if (next.category && next.category !== 'all') params.set('category', next.category);
  if (next.sort && next.sort !== 'bumped') params.set('sort', next.sort);
  if (next.giveawaysOnly) params.set('giveaways', '1');
  if (next.size && next.size !== 'all') params.set('size', next.size);
  if (next.activity && next.activity !== 'all') params.set('active', next.activity);
  const path = next.activeTag ? `/tag/${encodeURIComponent(next.activeTag)}` : '/';
  return `${path}${params.size ? `?${params}` : ''}#directory`;
}
