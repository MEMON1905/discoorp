import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Search, Plus, Globe2, Check, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ActiveSurface } from '@/components/motion/active-surface';
import { HomePage } from '@/pages/home';
import { ServerPage } from '@/pages/server';
import { DashboardPage } from '@/pages/dashboard';
import { LeaderboardPage } from '@/pages/leaderboard';
import { LegalPage } from '@/pages/legal';
import { SUPPORT_SERVER_URL } from '@/lib/legal';
import { ServerCard, EmptyState } from '@/components/server-card';
import { CopyButton } from '@/components/copy-button';
import type { AppData, View } from '@/types';
import { LocaleProvider, useI18n, type Locale } from '@/lib/i18n';

function ThemeToggle() {
  const { t } = useI18n();
  // The click is handled by the inline enhancement script so it also works before hydration.
  return <button type="button" className="theme-toggle" data-theme-toggle aria-label={t('Switch light or dark theme')} title={t('Switch light or dark theme')}><Sun size={17} className="icon-sun" /><Moon size={17} className="icon-moon" /></button>;
}

function LanguageSwitch() {
  const { locale, t } = useI18n();
  const options: { id: Locale; label: string }[] = [{ id: 'tr', label: 'TR' }, { id: 'en', label: 'EN' }];
  return <div className="lang-switch" role="group" aria-label={t('Language')}>{options.map(option => <a key={option.id} href={`?hl=${option.id}`} data-hl={option.id} hrefLang={option.id} aria-current={locale === option.id ? 'true' : undefined} className={locale === option.id ? 'active' : ''}>{option.label}</a>)}</div>;
}

function Header({ data }: { data: AppData }) {
  const { t } = useI18n();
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
  const active = data.view.page === 'dashboard' || data.view.page === 'published' ? 'dashboard' : data.view.page === 'leaderboard' ? 'leaderboard' : data.view.page === 'home' && data.view.props.giveawaysOnly ? 'giveaways' : 'discover';
  const links = [{ id: 'discover', href: '/', label: t('Discover') }, { id: 'giveaways', href: '/?giveaways=1', label: t('Giveaways') }, { id: 'leaderboard', href: '/leaderboard', label: t('Leaderboard') }, { id: 'dashboard', href: '/dashboard', label: t('My servers') }];
  return <header className="site-header"><div className="header-inner"><a href="/" className="wordmark" aria-label={t('Discoorp home')}><img src="/logo.png" alt="" width="36" height="36" /><span>discoorp<span className="wordmark-dot">.</span></span></a>
    <nav className="primary-nav" aria-label={t('Main navigation')}><ActiveSurface items={links} active={active} /></nav>
    <div className="header-actions"><ThemeToggle /><LanguageSwitch /><Dialog open={searchOpen} onOpenChange={setSearchOpen}><DialogTrigger asChild><Button className="header-search" variant="ghost" aria-label={t('Search communities')}><Search size={18} /><kbd>/</kbd></Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>{t('Find your kind of people.')}</DialogTitle><DialogDescription>{t('Search by server name, a shared interest, or a few words.')}</DialogDescription></DialogHeader><form action={`${browse?.activeTag ? `/tag/${encodeURIComponent(browse.activeTag)}` : '/'}#directory`} method="GET" className="dialog-search"><Input name="q" defaultValue={browse?.query} aria-label={t('Search directory')} placeholder={t('Gaming, music, study groups…')} autoFocus required />
        {browse && <>{browse.language !== 'all' && <input type="hidden" name="lang" value={browse.language} />}{browse.category !== 'all' && <input type="hidden" name="category" value={browse.category} />}{browse.sort !== 'bumped' && <input type="hidden" name="sort" value={browse.sort} />}{browse.giveawaysOnly && <input type="hidden" name="giveaways" value="1" />}</>}
        <Button type="submit">{t('Search')}</Button></form></DialogContent></Dialog>
      <Button className="header-add" variant="outline" asChild><a href="/dashboard?view=add"><Plus size={15} />{t('List a server')}</a></Button>
      {data.user ? <details className="account-menu"><summary>{data.user.username.charAt(0).toUpperCase()}<span className="sr-only">{t('Account menu')}</span></summary><div><strong>{data.user.username}</strong><a href="/dashboard">{t('My communities')}</a><a href="/auth/logout">{t('Sign out')}</a></div></details> : <Button asChild><a href="/auth/login">{t('Sign in')}</a></Button>}
    </div>
  </div></header>;
}

function PublishedPage({ view, now, ownerId }: { view: Extract<View, { page: 'published' }>; now: number; ownerId?: string }) {
  const { t } = useI18n();
  const { server, siteUrl, botInGuild, addBotUrl } = view.props;
  const url = `${siteUrl}/server/${encodeURIComponent(server.id)}`;
  useEffect(() => {
    if (!ownerId) return;
    try { sessionStorage.removeItem(`discoorp-listing-draft:${ownerId}:${server.id}`); }
    catch { /* Saving the listing does not depend on tab storage. */ }
  }, [ownerId, server.id]);
  return <div className="published-page inner-page"><span className="published-check"><Check size={30} /></span><h1>{t('You’re on the map.')}</h1><p>{t('{name} is now part of the Discoorp directory. Here’s your first impression.', { name: server.name })}</p><div className="published-preview"><ServerCard server={server} now={now} headingLevel={2} /></div><label className="share-link"><span>{t('Your community’s new address')}</span><Input readOnly value={url} onFocus={e => e.target.select()} aria-label={t('Your public server link')} /></label><div className="published-actions"><CopyButton value={url} /><Button asChild><a href={`/server/${encodeURIComponent(server.id)}`}>{t('View your community')}</a></Button><Button variant="outline" asChild><a href={`/dashboard?guild=${encodeURIComponent(server.id)}`}>{t('Edit listing')}</a></Button>{!botInGuild && <Button asChild variant="outline"><a href={addBotUrl} target="_blank" rel="noopener">{t('Add the bot')}</a></Button>}</div><p className="meta-text">{t('A little reminder: run')} <code>/up</code> {t('in Discord every 2 hours to refresh your place in the directory.')}</p></div>;
}

export function App(data: AppData) {
  return <LocaleProvider locale={data.locale || 'en'}><Shell {...data} /></LocaleProvider>;
}

function Shell(data: AppData) {
  const { view } = data;
  const { t } = useI18n();
  // Hydration is committed once this effect runs; the inline enhancement script waits for it
  // before filling favorites and recently viewed, so React and the script never edit the same markup at once.
  useEffect(() => { (window as Window & { __discoorpHydrated?: boolean }).__discoorpHydrated = true; window.dispatchEvent(new Event('discoorp:hydrated')); }, []);
  return <MotionConfig reducedMotion="user"><a className="skip-link" href="#main-content">{t('Skip to content')}</a><Header data={data} /><main id="main-content" className="site-main">
    {view.page === 'home' && <HomePage data={view.props} now={data.now} />}
    {view.page === 'server' && <ServerPage {...view.props} user={data.user} now={data.now} />}
    {view.page === 'dashboard' && <DashboardPage data={view.props} user={data.user} now={data.now} />}
    {view.page === 'published' && <PublishedPage view={view} now={data.now} ownerId={data.user?.id} />}
    {view.page === 'leaderboard' && <LeaderboardPage servers={view.props.servers} />}
    {view.page === 'legal' && <LegalPage doc={view.props.doc} siteUrl={view.props.siteUrl} />}
    {view.page === 'not-found' && <div className="inner-page"><EmptyState title={t('This corner is a little quiet.')} detail={t('That server isn’t listed here. There are other communities waiting to meet you.')} /></div>}
  </main><footer className="site-footer"><div className="footer-inner"><div><a href="/" className="footer-brand">discoorp<span>.</span></a><p>{t('A directory for communities')}<br />{t('worth finding.')}</p></div><nav aria-label={t('Footer navigation')}><a href="/">{t('Explore communities')}</a><a href="/?giveaways=1">{t('Find giveaways')}</a><a href={data.botInviteUrl} target="_blank" rel="noopener">{t('Add Discoorp bot')}</a><a href={SUPPORT_SERVER_URL} target="_blank" rel="noopener">{t('Support Server')}</a></nav><div className="footer-small"><Globe2 size={16} /><p>{t('Independent. Community-first.')}<br />{t('Not affiliated with Discord.')}</p></div></div><div className="footer-bottom"><span>© {new Date(data.now).getUTCFullYear()} Discoorp</span><nav className="footer-legal" aria-label={t('Legal')}><a href="/privacy">{t('Privacy Policy')}</a><a href="/terms">{t('Terms of Service')}</a></nav><span>{t('Come as you are. Find where you fit.')}</span></div></footer></MotionConfig>;
}
