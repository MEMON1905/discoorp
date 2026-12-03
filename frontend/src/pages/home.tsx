import { useEffect, useState } from 'react';
import { Search, X, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ServerCard, EmptyState } from '@/components/server-card';
import { categories, languages, number, isSampleServer, type HomeData } from '@/types';
import { directoryUrl, type BrowseState } from '@/lib/discovery';

const interests = ['gaming', 'community', 'anime', 'music', 'coding', 'art', 'study', 'chill', 'j4j', 'giveaways', 'nitro', 'roblox', 'minecraft', 'valorant', 'movies', 'memes', 'friends', 'roleplay'];
const startingPoints = [
  { name: 'J4J', tag: 'j4j' },
  { name: 'Nitro', tag: 'nitro' },
  { name: 'Gaming', tag: 'gaming' },
  { name: 'Anime', tag: 'anime' },
  { name: 'Community', tag: 'community' },
];
const sortLabels: Record<string, string> = { bumped: 'Recently pushed', rated: 'Top rated', members: 'Most members', joins: 'Most clicked' };

export function HomePage({ data, now }: { data: HomeData; now: number }) {
  const [more, setMore] = useState(false);
  const [interestQuery, setInterestQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const url = (changes: Partial<BrowseState>) => directoryUrl(data, changes);
  const allTags = [...new Set([...interests, ...data.popularTags.map(t => t.tag), ...(data.activeTag ? [data.activeTag] : [])])];
  const matchingTags = allTags.filter(tag => tag.includes(interestQuery.trim().toLowerCase()));
  const sampleCount = data.servers.filter(isSampleServer).length;
  const liveCount = data.servers.length - sampleCount;
  const filtered = Boolean(data.query || data.activeTag || data.giveawaysOnly || data.language !== 'all' || data.category !== 'all');
  const activeFilters = [
    ...(data.query ? [{ label: 'Search: ' + data.query, clear: { query: '' } }] : []),
    ...(data.activeTag ? [{ label: '#' + data.activeTag, clear: { activeTag: '' } }] : []),
    ...(data.language !== 'all' ? [{ label: 'Language: ' + data.language, clear: { language: 'all' } }] : []),
    ...(data.category !== 'all' ? [{ label: 'Category: ' + data.category, clear: { category: 'all' } }] : []),
    ...(data.giveawaysOnly ? [{ label: 'Giveaways', clear: { giveawaysOnly: false } }] : []),
  ];
  useEffect(() => {
    if (window.location.hash === '#directory') document.getElementById('directory-title')?.focus({ preventScroll: true });
  }, []);

  return <div className="home-page discovery-layout">
    <div className="discovery-heading">
      <h1>Discover Discord <span className="scribble">communities</span>.</h1>
      <p>Find people who share your interests. Make yourself at home.</p>
    </div>
    <form action={(data.activeTag ? '/tag/' + encodeURIComponent(data.activeTag) : '/') + '#directory'} method="GET" className="discovery-search">
      <Search size={20} aria-hidden="true" />
      <Input name="q" type="search" defaultValue={data.query} aria-label="Find a community" placeholder="Search communities…" />
      {data.language !== 'all' && <input type="hidden" name="lang" value={data.language} />}
      {data.category !== 'all' && <input type="hidden" name="category" value={data.category} />}
      {data.sort !== 'bumped' && <input type="hidden" name="sort" value={data.sort} />}
      {data.giveawaysOnly && <input type="hidden" name="giveaways" value="1" />}
      <Button type="submit">Find servers</Button>
    </form>

    <div className="discovery-interests">
      <nav className="interest-nav" aria-label="Browse interests">
        <a href={url({ activeTag: '', giveawaysOnly: false })} className={!data.activeTag && !data.giveawaysOnly ? 'interest-chip selected' : 'interest-chip'} aria-current={!data.activeTag && !data.giveawaysOnly ? 'page' : undefined}>All</a>
        <a className={data.giveawaysOnly ? 'interest-chip giveaway-chip selected' : 'interest-chip giveaway-chip'} href={url({ giveawaysOnly: !data.giveawaysOnly })} aria-current={data.giveawaysOnly ? 'page' : undefined}>Giveaways</a>
        {startingPoints.map(item => <a key={item.tag} href={url({ activeTag: item.tag })} className={data.activeTag === item.tag ? 'interest-chip selected' : 'interest-chip'} aria-current={data.activeTag === item.tag ? 'page' : undefined}>{item.name}</a>)}
        <button type="button" className="interest-chip interest-more" onClick={() => setMore(!more)} aria-expanded={more} aria-controls="extra-interests">{more ? 'Fewer interests' : 'More interests'}<ChevronDown size={13} /></button>
      </nav>
      <div id="extra-interests" className="extra-interests" hidden={!more}>
        <Input type="search" aria-label="Search interests" placeholder="Find an interest…" value={interestQuery} onChange={event => setInterestQuery(event.target.value)} />
        <div className="interest-list">{matchingTags.map(tag => <a key={tag} className={data.activeTag === tag ? 'interest-tag selected' : 'interest-tag'} href={url({ activeTag: tag })} aria-current={data.activeTag === tag ? 'page' : undefined}>#{tag}</a>)}</div>
        {!matchingTags.length && <p className="field-help" role="status">No interests match. Try another word.</p>}
      </div>
    </div>

    <section id="directory" className="directory-section" aria-labelledby="directory-title">
      <div className="directory-toolbar">
        <div className="directory-title"><h2 id="directory-title" tabIndex={-1}>{data.activeTag ? '#' + data.activeTag + ' communities' : data.giveawaysOnly ? 'Servers with giveaways' : 'Explore communities'}</h2>
          <p className="result-count">{liveCount ? number(liveCount) + (liveCount === 1 ? ' community' : ' communities') : sampleCount ? number(sampleCount) + (sampleCount === 1 ? ' sample listing' : ' sample listings') : 'No communities found'}{liveCount > 0 && sampleCount > 0 ? ' · ' + number(sampleCount) + ' sample' : ''}{data.query ? ' for “' + data.query + '”' : ''}</p>
        </div>
        <button type="button" className="mobile-filter-toggle" aria-expanded={filtersOpen} aria-controls="advanced-discovery-filters" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={16} />Filters</button>
        <div id="advanced-discovery-filters" className={filtersOpen ? 'directory-controls open' : 'directory-controls'}><div className="directory-filters">
        <div className="rail-field"><label htmlFor="discovery-language">Language</label><Select value={data.language || 'all'} onValueChange={value => window.location.assign(url({ language: value }))}>
          <SelectTrigger id="discovery-language" aria-label="Filter by language"><SelectValue>{data.language === 'all' ? 'All languages' : data.language}</SelectValue></SelectTrigger>
          <SelectContent><SelectItem value="all">All languages</SelectItem>{languages.map(language => <SelectItem value={language} key={language}>{language}</SelectItem>)}</SelectContent>
        </Select></div>
        <div className="rail-field"><label htmlFor="discovery-category">Category</label><Select value={data.category || 'all'} onValueChange={value => window.location.assign(url({ category: value }))}>
          <SelectTrigger id="discovery-category" aria-label="Filter by category"><SelectValue>{data.category === 'all' ? 'All categories' : data.category}</SelectValue></SelectTrigger>
          <SelectContent><SelectItem value="all">All categories</SelectItem>{categories.map(category => <SelectItem value={category} key={category}>{category}</SelectItem>)}</SelectContent>
        </Select></div>
      </div>
        <Select value={data.sort} onValueChange={value => window.location.assign(url({ sort: value }))}>
          <SelectTrigger aria-label="Sort servers"><SelectValue>{sortLabels[data.sort] || sortLabels.bumped}</SelectValue></SelectTrigger>
          <SelectContent>{Object.entries(sortLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
        </Select></div>
      </div>
      {filtered && <div className="active-filters" aria-label="Active filters">{activeFilters.map(filter => <a className="filter-chip" key={filter.label} href={url(filter.clear)} aria-label={'Remove ' + filter.label}><span>{filter.label}</span><X size={14} aria-hidden="true" /></a>)}<Button asChild variant="ghost" size="sm"><a href={directoryUrl({}, { sort: data.sort })}>Clear filters</a></Button></div>}
      <div className="directory-layout">
        <div>{data.servers.length ? <div className="server-list">{data.servers.map(server => <ServerCard key={server.id} server={server} now={now} browse={data} />)}</div> : <EmptyState />}
          {sampleCount > 0 && <p className="directory-note">Sample listings show how Discoorp works. Their figures and giveaways are illustrative.</p>}
        </div>
      </div>
      <div className="directory-help"><p>Recently pushed: refreshed by server managers with <code>/up</code>.</p><a href="/dashboard?view=add">Have a community? List your server</a></div>
    </section>
  </div>;
}
