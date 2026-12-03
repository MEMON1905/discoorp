import { useEffect, useState } from 'react';
import { Search, X, ChevronDown, SlidersHorizontal, TrendingUp, Info, Trophy, Heart, History, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ServerCard, EmptyState, ServerAvatar, OnlineCount } from '@/components/server-card';
import { useI18n } from '@/lib/i18n';
import { recentlyPushed, risingServers, weeklyClicks, monthlyLeaders, leaderRank } from '@/lib/community';
import { categoryLook, CategoryIcon, featuredCategories } from '@/lib/categories';
import { categories, languages, isSampleServer, type HomeData, type Server } from '@/types';
import { directoryUrl, type BrowseState } from '@/lib/discovery';

const interests = ['gaming', 'community', 'anime', 'music', 'coding', 'art', 'study', 'chill', 'j4j', 'giveaways', 'nitro', 'roblox', 'minecraft', 'valorant', 'movies', 'memes', 'friends', 'roleplay'];
const startingPoints = [
  { name: 'J4J', tag: 'j4j' },
  { name: 'Nitro', tag: 'nitro' },
  { name: 'Gaming', tag: 'gaming' },
  { name: 'Anime', tag: 'anime' },
  { name: 'Community', tag: 'community' },
];
const sizeLabels: Record<string, string> = { all: 'Any size', small: 'Under 500 members', medium: '500–2,000 members', large: 'Over 2,000 members' };
const activityLabels: Record<string, string> = { all: 'Any activity', day: 'Pushed in the last 24 hours', week: 'Pushed this week' };
const sortLabels: Record<string, string> = { bumped: 'Recently pushed', rated: 'Top rated', members: 'Most members', joins: 'Most clicked' };

function LiveStrip({ servers, now }: { servers: Server[]; now: number }) {
  const { t, ago } = useI18n();
  const recent = recentlyPushed(servers);
  if (!recent.length) return null;
  const items = recent.map(server => <a key={server.id} href={`/server/${encodeURIComponent(server.id)}`} className="live-item"><ServerAvatar server={server} /><span>{server.name}</span><time>{ago(server.lastBumpedAt, now)}</time></a>);
  return <section className="live-strip" aria-label={t('Recently pushed servers')}>
    <span className="live-label"><span className="live-pulse" />{t('Just pushed')}</span>
    <div className="live-track"><div className="live-row">{items}</div><div className="live-row" aria-hidden="true">{items}</div></div>
  </section>;
}

function PersonalRows() {
  const { t } = useI18n();
  // Filled in the browser from saved favorites and recently viewed servers; hidden until there is something to show.
  return <section className="personal-rows" data-personal hidden>
    <div className="personal-row" data-list="fav" hidden><h2><Heart size={16} />{t('Your favorites')}</h2><div className="personal-items" /></div>
    <div className="personal-row" data-list="recent" hidden><h2><History size={16} />{t('Recently viewed')}</h2><div className="personal-items" /></div>
  </section>;
}

function LeaderboardSection({ servers }: { servers: Server[] }) {
  const { t, num, label } = useI18n();
  const leaders = monthlyLeaders(servers);
  if (leaders.length < 3) return null;
  const order = [leaders[1], leaders[0], leaders[2]];
  return <section className="leaderboard-section" aria-labelledby="leaderboard-title">
    <div className="rising-heading"><Trophy size={20} /><h2 id="leaderboard-title">{t('Most voted this month')}</h2></div>
    <ol className="podium">{order.map(entry => { const rank = leaders.indexOf(entry) + 1; return <li key={entry.server.id} className={`podium-step rank-${rank}`}>
      <a href={`/server/${encodeURIComponent(entry.server.id)}`}><ServerAvatar server={entry.server} size="large" rank={rank} /><strong>{entry.server.name}</strong><span className="meta-text">{label(entry.server.category || 'Community')}</span><span className="podium-votes">{t('{n} votes', { n: num(entry.votes) })}</span></a>
      <span className="podium-base" aria-hidden="true">{rank}</span>
    </li>; })}</ol>
    <p className="podium-note">{t('Votes reset on the first day of each month. Winners keep a special frame for the month.')}</p>
  </section>;
}

function CategoryTiles({ data }: { data: HomeData }) {
  const { t, label } = useI18n();
  const counts = new Map<string, number>();
  for (const server of data.servers) counts.set(server.category || 'Community', (counts.get(server.category || 'Community') || 0) + 1);
  return <section className="category-section" aria-labelledby="category-title">
    <div className="rising-heading"><h2 id="category-title">{t('Browse by category')}</h2></div>
    <div className="category-grid">{featuredCategories.map(category => <a key={category} className="category-tile" style={{ '--cat': categoryLook(category).color } as Record<string, string>} href={directoryUrl({}, { category })}>
      <span className="category-icon"><CategoryIcon category={category} size={22} /></span><strong>{label(category)}</strong><small>{t('{n} servers', { n: counts.get(category) || 0 })}</small><ArrowRight size={16} className="category-arrow" />
    </a>)}</div>
  </section>;
}

function CategoryHeader({ data }: { data: HomeData }) {
  const { t, label } = useI18n();
  const look = categoryLook(data.category);
  return <section className="category-hero" style={{ '--cat': look.color } as Record<string, string>}>
    <span className="category-icon large"><CategoryIcon category={data.category} size={34} /></span>
    <div><p className="profile-category">{t('Category')}</p><h2>{label(data.category)}</h2><p>{t('{n} communities in this category', { n: data.servers.length })}</p></div>
    <a className="category-hero-all" href={directoryUrl({}, {})}>{t('All categories')}</a>
  </section>;
}

function RisingSection({ servers, now }: { servers: Server[]; now: number }) {
  const { t, num, label } = useI18n();
  const rising = risingServers(servers, now);
  if (rising.length < 3) return null;
  return <section className="rising-section" aria-labelledby="rising-title">
    <div className="rising-heading"><TrendingUp size={20} /><h2 id="rising-title">{t('Rising this week')}</h2></div>
    <ol className="rising-list">{rising.map((server, index) => <li key={server.id}><a href={`/server/${encodeURIComponent(server.id)}`} className="rising-card">
      <span className="rising-rank">{index + 1}</span><ServerAvatar server={server} />
      <span className="rising-body"><strong>{server.name}</strong><span className="meta-text">{label(server.category || 'Community')}</span></span>
      <span className="rising-stats"><OnlineCount server={server} /><small>{t('{n} clicks this week', { n: num(weeklyClicks(server, now)) })}</small></span>
    </a></li>)}</ol>
  </section>;
}

export function HomePage({ data, now }: { data: HomeData; now: number }) {
  const { t, num, label } = useI18n();
  const [more, setMore] = useState(false);
  const [interestQuery, setInterestQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const url = (changes: Partial<BrowseState>) => directoryUrl(data, changes);
  const allTags = [...new Set([...interests, ...data.popularTags.map(t => t.tag), ...(data.activeTag ? [data.activeTag] : [])])];
  const matchingTags = allTags.filter(tag => tag.includes(interestQuery.trim().toLowerCase()));
  const sampleCount = data.servers.filter(isSampleServer).length;
  const liveCount = data.servers.length - sampleCount;
  const size = data.size || 'all';
  const activity = data.activity || 'all';
  const filtered = Boolean(data.query || data.activeTag || data.giveawaysOnly || data.language !== 'all' || data.category !== 'all' || size !== 'all' || activity !== 'all');
  const activeFilters = [
    ...(data.query ? [{ label: t('Search: {q}', { q: data.query }), clear: { query: '' } }] : []),
    ...(data.activeTag ? [{ label: '#' + data.activeTag, clear: { activeTag: '' } }] : []),
    ...(data.language !== 'all' ? [{ label: t('Language: {v}', { v: label(data.language) }), clear: { language: 'all' } }] : []),
    ...(data.category !== 'all' ? [{ label: t('Category: {v}', { v: label(data.category) }), clear: { category: 'all' } }] : []),
    ...(data.giveawaysOnly ? [{ label: t('Giveaways'), clear: { giveawaysOnly: false } }] : []),
    ...(size !== 'all' ? [{ label: t(sizeLabels[size] || ''), clear: { size: 'all' } }] : []),
    ...(activity !== 'all' ? [{ label: t(activityLabels[activity] || ''), clear: { activity: 'all' } }] : []),
  ];
  useEffect(() => {
    if (window.location.hash === '#directory') document.getElementById('directory-title')?.focus({ preventScroll: true });
  }, []);

  return <div className="home-page discovery-layout">
    <div className="discovery-heading">
      <h1>{t('Discover Discord')} <span className="scribble">{t('communities')}</span>.</h1>
      <p>{t('Find people who share your interests. Make yourself at home.')}</p>
    </div>
    <form action={(data.activeTag ? '/tag/' + encodeURIComponent(data.activeTag) : '/') + '#directory'} method="GET" className="discovery-search">
      <Search size={20} aria-hidden="true" />
      <Input name="q" type="search" defaultValue={data.query} aria-label={t('Find a community')} placeholder={t('Search communities…')} />
      {data.language !== 'all' && <input type="hidden" name="lang" value={data.language} />}
      {data.category !== 'all' && <input type="hidden" name="category" value={data.category} />}
      {data.sort !== 'bumped' && <input type="hidden" name="sort" value={data.sort} />}
      {data.giveawaysOnly && <input type="hidden" name="giveaways" value="1" />}
      <Button type="submit">{t('Find servers')}</Button>
    </form>

    <div className="discovery-interests">
      <nav className="interest-nav" aria-label={t('Browse interests')}>
        <a href={url({ activeTag: '', giveawaysOnly: false })} className={!data.activeTag && !data.giveawaysOnly ? 'interest-chip selected' : 'interest-chip'} aria-current={!data.activeTag && !data.giveawaysOnly ? 'page' : undefined}>{t('All')}</a>
        <a className={data.giveawaysOnly ? 'interest-chip giveaway-chip selected' : 'interest-chip giveaway-chip'} href={url({ giveawaysOnly: !data.giveawaysOnly })} aria-current={data.giveawaysOnly ? 'page' : undefined}>{t('Giveaways')}</a>
        {startingPoints.map(item => <a key={item.tag} href={url({ activeTag: item.tag })} className={data.activeTag === item.tag ? 'interest-chip selected' : 'interest-chip'} aria-current={data.activeTag === item.tag ? "page" : undefined}>{t(item.name)}</a>)}
        <button type="button" className="interest-chip interest-more" onClick={() => setMore(!more)} aria-expanded={more} aria-controls="extra-interests">{more ? t('Fewer interests') : t('More interests')}<ChevronDown size={13} /></button>
      </nav>
      <div id="extra-interests" className="extra-interests" hidden={!more}>
        <Input type="search" aria-label={t('Search interests')} placeholder={t('Find an interest…')} value={interestQuery} onChange={event => setInterestQuery(event.target.value)} />
        <div className="interest-list">{matchingTags.map(tag => <a key={tag} className={data.activeTag === tag ? 'interest-tag selected' : 'interest-tag'} href={url({ activeTag: tag })} aria-current={data.activeTag === tag ? 'page' : undefined}>#{tag}</a>)}</div>
        {!matchingTags.length && <p className="field-help" role="status">{t('No interests match. Try another word.')}</p>}
      </div>
    </div>

    <LiveStrip servers={data.servers} now={now} />
    <PersonalRows />
    {!filtered && <RisingSection servers={data.servers} now={now} />}
    {!filtered && <LeaderboardSection servers={data.servers} />}
    {!filtered && <CategoryTiles data={data} />}
    {data.category !== 'all' && <CategoryHeader data={data} />}

    <section id="directory" className="directory-section" aria-labelledby="directory-title">
      <div className="directory-toolbar">
        <div className="directory-title"><h2 id="directory-title" tabIndex={-1}>{data.activeTag ? t('#{tag} communities', { tag: data.activeTag }) : data.giveawaysOnly ? t('Servers with giveaways') : t('Explore communities')}</h2>
          <p className="result-count">{liveCount ? t(liveCount === 1 ? '{n} community' : '{n} communities', { n: num(liveCount) }) : sampleCount ? t(sampleCount === 1 ? '{n} sample listing' : '{n} sample listings', { n: num(sampleCount) }) : t('No communities found')}{liveCount > 0 && sampleCount > 0 ? ' · ' + t('{n} sample', { n: num(sampleCount) }) : ''}{data.query ? ' · “' + data.query + '”' : ''}</p>
        </div>
        <button type="button" className="mobile-filter-toggle" aria-expanded={filtersOpen} aria-controls="advanced-discovery-filters" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={16} />{t('Filters')}</button>
        <div id="advanced-discovery-filters" className={filtersOpen ? 'directory-controls open' : 'directory-controls'}><div className="directory-filters">
        <div className="rail-field"><label htmlFor="discovery-language">{t('Language')}</label><Select value={data.language || 'all'} onValueChange={value => window.location.assign(url({ language: value }))}>
          <SelectTrigger id="discovery-language" aria-label={t('Filter by language')}><SelectValue>{data.language === 'all' ? t('All languages') : label(data.language)}</SelectValue></SelectTrigger>
          <SelectContent><SelectItem value="all">{t('All languages')}</SelectItem>{languages.map(language => <SelectItem value={language} key={language}>{label(language)}</SelectItem>)}</SelectContent>
        </Select></div>
        <div className="rail-field"><label htmlFor="discovery-category">{t('Category')}</label><Select value={data.category || 'all'} onValueChange={value => window.location.assign(url({ category: value }))}>
          <SelectTrigger id="discovery-category" aria-label={t('Filter by category')}><SelectValue>{data.category === 'all' ? t('All categories') : label(data.category)}</SelectValue></SelectTrigger>
          <SelectContent><SelectItem value="all">{t('All categories')}</SelectItem>{categories.map(category => <SelectItem value={category} key={category}>{label(category)}</SelectItem>)}</SelectContent>
        </Select></div>
        <div className="rail-field"><label htmlFor="discovery-size">{t('Members')}</label><Select value={size} onValueChange={value => window.location.assign(url({ size: value }))}>
          <SelectTrigger id="discovery-size" aria-label={t('Filter by member count')}><SelectValue>{t(sizeLabels[size] || sizeLabels.all)}</SelectValue></SelectTrigger>
          <SelectContent>{Object.entries(sizeLabels).map(([value, text]) => <SelectItem key={value} value={value}>{t(text)}</SelectItem>)}</SelectContent>
        </Select></div>
        <div className="rail-field"><label htmlFor="discovery-activity">{t('Activity')}</label><Select value={activity} onValueChange={value => window.location.assign(url({ activity: value }))}>
          <SelectTrigger id="discovery-activity" aria-label={t('Filter by activity')}><SelectValue>{t(activityLabels[activity] || activityLabels.all)}</SelectValue></SelectTrigger>
          <SelectContent>{Object.entries(activityLabels).map(([value, text]) => <SelectItem key={value} value={value}>{t(text)}</SelectItem>)}</SelectContent>
        </Select></div>
      </div>
        <Select value={data.sort} onValueChange={value => window.location.assign(url({ sort: value }))}>
          <SelectTrigger aria-label={t('Sort servers')}><SelectValue>{t(sortLabels[data.sort] || sortLabels.bumped)}</SelectValue></SelectTrigger>
          <SelectContent>{Object.entries(sortLabels).map(([value, text]) => <SelectItem key={value} value={value}>{t(text)}</SelectItem>)}</SelectContent>
        </Select></div>
      </div>
      {filtered && <div className="active-filters" aria-label={t('Active filters')}>{activeFilters.map(filter => <a className="filter-chip" key={filter.label} href={url(filter.clear)} aria-label={t('Remove {name}', { name: filter.label })}><span>{filter.label}</span><X size={14} aria-hidden="true" /></a>)}<Button asChild variant="ghost" size="sm"><a href={directoryUrl({}, { sort: data.sort })}>{t('Clear filters')}</a></Button></div>}
      <div className="directory-layout">
        {sampleCount > 0 && <p className="sample-notice-inline"><Info size={15} />{t('Listings marked “Sample community” show how Discoorp works. Their figures and giveaways are illustrative.')}</p>}
        <div>{data.servers.length ? <div className="server-list">{data.servers.map(server => <ServerCard key={server.id} server={server} now={now} browse={data} rank={leaderRank(server, data.servers)} />)}</div> : <EmptyState />}
        </div>
      </div>
      <div className="directory-help"><p>{t('Recently pushed: refreshed by server managers with')} <code>/up</code>.</p><a href="/dashboard?view=add">{t('Have a community? List your server')}</a></div>
    </section>
  </div>;
}
