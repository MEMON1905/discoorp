import { Gift, Star, Users, Sparkles, Flame, BadgeCheck, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Server } from '@/types';
import { isSampleServer } from '@/types';
import { directoryUrl, type BrowseState } from '@/lib/discovery';
import { useI18n } from '@/lib/i18n';
import { badges, bannerStyle, onlineCount, isVerified, type BadgeKind } from '@/lib/community';
import { categoryLook } from '@/lib/categories';

export function ServerAvatar({ server, size = '', rank = 0 }: { server: Pick<Server, 'name' | 'iconUrl'>; size?: string; rank?: number }) {
  const avatar = server.iconUrl ? <img className={`server-avatar ${size}`} src={server.iconUrl} alt="" width="52" height="52" loading="lazy" decoding="async" />
    : <span className={`server-avatar ${size}`} aria-hidden="true">{server.name.trim().slice(0, 1).toUpperCase()}</span>;
  return rank ? <span className={`leader-frame rank-${rank}`}>{avatar}<span className="leader-medal" aria-hidden="true">{rank}</span></span> : avatar;
}

export function VerifiedMark({ server }: { server: Server }) {
  const { t } = useI18n();
  if (!isVerified(server)) return null;
  return <span className="verified-mark" title={t('Verified owner')}><BadgeCheck size={16} strokeWidth={2.2} aria-hidden="true" /><span className="sr-only">{t('Verified owner')}</span></span>;
}

export function FavoriteButton({ server }: { server: Server }) {
  const { t } = useI18n();
  return <button type="button" className="fav-button" data-fav={server.id} data-fav-name={server.name} data-fav-icon={server.iconUrl || ''} aria-pressed="false" aria-label={t('Save {name} to favorites', { name: server.name })}><Heart size={16} aria-hidden="true" /></button>;
}

export function ServerBanner({ server, className = '' }: { server: Pick<Server, 'id' | 'bannerUrl'>; className?: string }) {
  return <div className={`server-banner ${server.bannerUrl ? 'has-image' : ''} ${className}`} style={bannerStyle(server)} aria-hidden="true" />;
}

export function OnlineCount({ server }: { server: Server }) {
  const { t, num } = useI18n();
  const online = onlineCount(server);
  if (!online) return null;
  return <span className="online-count"><span className="online-dot" />{t('{n} online', { n: num(online) })}</span>;
}

const badgeIcons: Record<BadgeKind, typeof Gift> = { giveaway: Gift, active: Flame, new: Sparkles };
const badgeLabels: Record<BadgeKind, string> = { giveaway: 'Giveaway', active: 'Active', new: 'New' };

export function ServerBadges({ server, now }: { server: Server; now: number }) {
  const { t } = useI18n();
  const list = badges(server, now);
  if (!list.length) return null;
  return <div className="server-badges">{list.map(kind => { const Icon = badgeIcons[kind]; return <span key={kind} className={`server-badge badge-${kind}`}><Icon size={11} strokeWidth={2.4} />{t(badgeLabels[kind])}</span>; })}</div>;
}

export function ServerCard({ server, now, preview = false, headingLevel = 3, browse, rank = 0 }: { server: Server; now: number; preview?: boolean; headingLevel?: 2 | 3; browse?: BrowseState; rank?: number }) {
  const { t, num, ago, label } = useI18n();
  const url = `/server/${encodeURIComponent(server.id)}`;
  const sample = isSampleServer(server);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const look = categoryLook(server.category);
  return <article className={rank ? `server-card is-leader rank-${rank}` : 'server-card'} data-server-id={server.id} style={{ '--cat': look.color } as Record<string, string>}>
    {!preview && <a className="server-card-overlay" href={url} tabIndex={-1} aria-hidden="true" />}
    <ServerBanner server={server} />
    {sample && <span className="sample-badge" title={t('Illustrative listing and statistics')}>{t('Sample community')}</span>}
    {!preview && <FavoriteButton server={server} />}
    <div className="server-card-heading"><ServerAvatar server={server} rank={rank} />
      <div><Heading>{preview ? server.name : <a href={url}>{server.name}</a>}<VerifiedMark server={server} /></Heading>
        <p className="meta-text"><span className="cat-dot" />{label(server.category || 'Community')} <span>·</span> {label(server.language || 'English')}</p></div>
    </div>
    <ServerBadges server={server} now={now} />
    {server.hasLiveGiveaway && <span className="giveaway-label"><Gift size={14} /> {sample ? t('Sample giveaway:') + ' ' : ''}{server.giveawayText || t('Giveaway listed')}</span>}
    <p className="server-card-description">{server.description || t('This community hasn’t added a description yet.')}</p>
    <div className="server-tags">{(server.tags || []).slice(0, 5).map(tag => preview ? <span key={tag}>#{tag}</span> : <a key={tag} href={directoryUrl(browse, { activeTag: tag })}>#{tag}</a>)}</div>
    <div className="server-card-meta"><span><Users size={14} /> {t('{n} members', { n: num(server.memberCount) })}</span>
      <OnlineCount server={server} />
      {!!server.reviewCount && <span className="rating"><Star size={13} fill="currentColor" /> {server.rating} <span>({server.reviewCount})</span></span>}
    </div>
    <div className="server-card-bottom"><span className="meta-text">{sample ? t('Preview only') : preview ? t('Listing preview') : t('Pushed {time}', { time: ago(server.lastBumpedAt, now) })}</span>
      {preview ? <Button size="sm" type="button" disabled>{t('Join server')}</Button> : sample ? <Button size="sm" asChild><a href={url} title={t('Preview listing')} aria-label={t('Preview {name}', { name: server.name })}>{t('Join server')}</a></Button> : <Button size="sm" asChild><a href={`/join/${encodeURIComponent(server.id)}`} aria-label={t('Join {name}', { name: server.name })} target="_blank" rel="noopener">{t('Join server')}</a></Button>}
    </div>
  </article>;
}

export function EmptyState({ title, detail, mood = 'sad' }: { title?: string; detail?: string; mood?: 'sad' | 'happy' }) {
  const { t } = useI18n();
  return <div className="empty-state"><img className="mascot" src={mood === 'sad' ? '/sad-logo.jpg' : '/logo.png'} alt="" width="112" height="112" /><h3>{title || t('No servers found')}</h3><p>{detail || t('Try another interest or clear your filters to see more communities.')}</p><Button variant="outline" asChild><a href="/">{t('Browse all servers')}</a></Button></div>;
}
