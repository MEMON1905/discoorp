import { Gift, Star, Users, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Server } from '@/types';
import { ago, number, isSampleServer } from '@/types';
import { directoryUrl, type BrowseState } from '@/lib/discovery';

export function ServerAvatar({ server, size = '' }: { server: Pick<Server, 'name' | 'iconUrl'>; size?: string }) {
  return server.iconUrl ? <img className={`server-avatar ${size}`} src={server.iconUrl} alt="" width="52" height="52" loading="lazy" />
    : <span className={`server-avatar ${size}`} aria-hidden="true">{server.name.trim().slice(0, 1).toUpperCase()}</span>;
}

export function ServerCard({ server, now, preview = false, headingLevel = 3, browse }: { server: Server; now: number; preview?: boolean; headingLevel?: 2 | 3; browse?: BrowseState }) {
  const url = `/server/${encodeURIComponent(server.id)}`;
  const sample = isSampleServer(server);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return <article className="server-card">
    {sample && <p className="sample-label">Sample community <span>Illustrative listing and statistics</span></p>}
    <div className="server-card-heading"><ServerAvatar server={server} />
      <div><Heading>{preview ? server.name : <a href={url}>{server.name}</a>}</Heading>
        <p className="meta-text">{server.category || 'Community'} <span>·</span> {server.language || 'English'}</p></div>
    </div>
    {server.hasLiveGiveaway && <span className="giveaway-label"><Gift size={14} /> {sample ? 'Sample giveaway: ' : ''}{server.giveawayText || 'Giveaway listed'}</span>}
    <p className="server-card-description">{server.description || 'This community hasn’t added a description yet.'}</p>
    <div className="server-tags">{server.tags.slice(0, 5).map(tag => preview ? <span key={tag}>#{tag}</span> : <a key={tag} href={directoryUrl(browse, { activeTag: tag })}>#{tag}</a>)}</div>
    <div className="server-card-meta"><span><Users size={14} /> {sample ? 'Sample: ' : ''}{number(server.memberCount)} members</span>
      {!!server.reviewCount && <span className="rating"><Star size={13} fill="currentColor" /> {sample ? 'Sample rating: ' : ''}{server.rating} <span>({server.reviewCount})</span></span>}
    </div>
    <div className="server-card-bottom"><span className="meta-text">{sample ? 'Preview only' : preview ? 'Listing preview' : `Pushed ${ago(server.lastBumpedAt, now)}`}</span>
      {preview ? <Button size="sm" type="button" disabled>Join server</Button> : sample ? <Button size="sm" variant="outline" asChild><a href={url} aria-label={`Preview ${server.name}`}>Preview listing</a></Button> : <Button size="sm" asChild><a href={`/join/${encodeURIComponent(server.id)}`} aria-label={`Join ${server.name}`} target="_blank" rel="noopener">Join server</a></Button>}
    </div>
  </article>;
}

export function EmptyState({ title = 'No servers found', detail = 'Try another interest or clear your filters to see more communities.' }: { title?: string; detail?: string }) {
  return <div className="empty-state"><Hash size={36} strokeWidth={1} /><h3>{title}</h3><p>{detail}</p><Button variant="outline" asChild><a href="/">Browse all servers</a></Button></div>;
}
