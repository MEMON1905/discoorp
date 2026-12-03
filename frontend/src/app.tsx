import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Search, Plus, Globe2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ActiveSurface } from '@/components/motion/active-surface';
import { HomePage } from '@/pages/home';
import { ServerPage } from '@/pages/server';
import { DashboardPage } from '@/pages/dashboard';
import { ServerCard, EmptyState } from '@/components/server-card';
import { CopyButton } from '@/components/copy-button';
import type { AppData, View } from '@/types';

function Header({ data }: { data: AppData }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const browse = data.view.page === 'home' ? data.view.props : undefined;
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !target.isContentEditable && !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) { event.preventDefault(); setSearchOpen(true); }
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, []);
  const active = data.view.page === 'dashboard' || data.view.page === 'published' ? 'dashboard' : data.view.page === 'home' && data.view.props.giveawaysOnly ? 'giveaways' : 'discover';
  const links = [{ id: 'discover', href: '/', label: 'Discover' }, { id: 'giveaways', href: '/?giveaways=1', label: 'Giveaways' }, { id: 'dashboard', href: '/dashboard', label: 'My servers' }];
  return <header className="site-header"><div className="header-inner"><a href="/" className="wordmark" aria-label="Discoorp home"><img src="/logo.png" alt="" width="36" height="36" /><span>discoorp<span className="wordmark-dot">.</span></span></a>
    <nav className="primary-nav" aria-label="Main navigation"><ActiveSurface items={links} active={active} /></nav>
    <div className="header-actions"><Dialog open={searchOpen} onOpenChange={setSearchOpen}><DialogTrigger asChild><Button className="header-search" variant="ghost" aria-label="Search communities"><Search size={18} /><kbd>/</kbd></Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Find your kind of people.</DialogTitle><DialogDescription>Search by server name, a shared interest, or a few words.</DialogDescription></DialogHeader><form action={`${browse?.activeTag ? `/tag/${encodeURIComponent(browse.activeTag)}` : '/'}#directory`} method="GET" className="dialog-search"><Input name="q" defaultValue={browse?.query} aria-label="Search directory" placeholder="Gaming, music, study groups…" autoFocus required />
        {browse && <>{browse.language !== 'all' && <input type="hidden" name="lang" value={browse.language} />}{browse.category !== 'all' && <input type="hidden" name="category" value={browse.category} />}{browse.sort !== 'bumped' && <input type="hidden" name="sort" value={browse.sort} />}{browse.giveawaysOnly && <input type="hidden" name="giveaways" value="1" />}</>}
        <Button type="submit">Search</Button></form></DialogContent></Dialog>
      <Button className="header-add" variant="outline" asChild><a href="/dashboard?view=add"><Plus size={15} />List a server</a></Button>
      {data.user ? <details className="account-menu"><summary>{data.user.username.charAt(0).toUpperCase()}<span className="sr-only">Account menu</span></summary><div><strong>{data.user.username}</strong><a href="/dashboard">My communities</a><a href="/auth/logout">Sign out</a></div></details> : <Button asChild><a href="/auth/login">Sign in</a></Button>}
    </div>
  </div></header>;
}

function PublishedPage({ view, now, ownerId }: { view: Extract<View, { page: 'published' }>; now: number; ownerId?: string }) {
  const { server, siteUrl, botInGuild, addBotUrl } = view.props;
  const url = `${siteUrl}/server/${encodeURIComponent(server.id)}`;
  useEffect(() => {
    if (!ownerId) return;
    try { sessionStorage.removeItem(`discoorp-listing-draft:${ownerId}:${server.id}`); }
    catch { /* Saving the listing does not depend on tab storage. */ }
  }, [ownerId, server.id]);
  return <div className="published-page inner-page"><span className="published-check"><Check size={30} /></span><h1>You’re on the map.</h1><p>{server.name} is now part of the Discoorp directory. Here’s your first impression.</p><div className="published-preview"><ServerCard server={server} now={now} headingLevel={2} /></div><label className="share-link"><span>Your community’s new address</span><Input readOnly value={url} onFocus={e => e.target.select()} aria-label="Your public server link" /></label><div className="published-actions"><CopyButton value={url} /><Button asChild><a href={`/server/${encodeURIComponent(server.id)}`}>View your community</a></Button><Button variant="outline" asChild><a href={`/dashboard?guild=${encodeURIComponent(server.id)}`}>Edit listing</a></Button>{!botInGuild && <Button asChild variant="outline"><a href={addBotUrl} target="_blank" rel="noopener">Add the bot</a></Button>}</div><p className="meta-text">A little reminder: run <code>/up</code> in Discord every 2 hours to refresh your place in the directory.</p></div>;
}

export function App(data: AppData) {
  const { view } = data;
  return <MotionConfig reducedMotion="user"><a className="skip-link" href="#main-content">Skip to content</a><Header data={data} /><main id="main-content" className="site-main">
    {view.page === 'home' && <HomePage data={view.props} now={data.now} />}
    {view.page === 'server' && <ServerPage {...view.props} user={data.user} now={data.now} />}
    {view.page === 'dashboard' && <DashboardPage data={view.props} user={data.user} now={data.now} />}
    {view.page === 'published' && <PublishedPage view={view} now={data.now} ownerId={data.user?.id} />}
    {view.page === 'not-found' && <div className="inner-page"><EmptyState title="This corner is a little quiet." detail="That server isn’t listed here. There are other communities waiting to meet you." /></div>}
  </main><footer className="site-footer"><div className="footer-inner"><div><a href="/" className="footer-brand">discoorp<span>.</span></a><p>A directory for communities<br />worth finding.</p></div><nav aria-label="Footer navigation"><a href="/">Explore communities</a><a href="/?giveaways=1">Find giveaways</a><a href={data.botInviteUrl} target="_blank" rel="noopener">Add Discoorp bot</a></nav><div className="footer-small"><Globe2 size={16} /><p>Independent. Community-first.<br />Not affiliated with Discord.</p></div></div><div className="footer-bottom"><span>© {new Date(data.now).getUTCFullYear()} Discoorp</span><span>Come as you are. Find where you fit.</span></div></footer></MotionConfig>;
}
