import { useState } from 'react';
import { motion } from 'motion/react';
import { Star, Users, MousePointer2, Gift, Clock3, MessageCircle, Images, ScrollText, ThumbsUp, Share2, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ServerAvatar, ServerBanner, OnlineCount, ServerBadges, VerifiedMark, FavoriteButton } from '@/components/server-card';
import { serverRules, sampleReviews, ratingDistribution, monthlyVotes, bannerStyle } from '@/lib/community';
import { categoryLook } from '@/lib/categories';
import { useI18n } from '@/lib/i18n';
import { ShareMenu } from '@/components/share-menu';
import { isSampleServer, type Server, type User } from '@/types';

function Gallery({ server }: { server: Server }) {
  const { t } = useI18n();
  const shots = server.screenshots?.length ? server.screenshots : null;
  if (!shots && !isSampleServer(server)) return null;
  const look = categoryLook(server.category);
  return <section className="content-section gallery-section"><h2><Images size={20} />{t('A look inside')}</h2>
    <div className="gallery">{shots ? shots.map((src, i) => <img key={src} src={src} alt={t('Screenshot {n}', { n: i + 1 })} loading="lazy" decoding="async" />)
      : ['#general', '#events', '#voice-lounge'].map((channel, i) => <figure key={channel} className="mock-shot" style={{ '--cat': look.color } as Record<string, string>}>
        <div className="mock-shot-bar"><span>{channel}</span></div>
        <div className="mock-shot-body">{[0, 1, 2, 3].map(line => <div key={line} className="mock-line"><span className="mock-dot" /><span className="mock-text" style={{ width: `${40 + ((i * 17 + line * 23) % 50)}%` }} /></div>)}</div>
        <figcaption>{t('Sample image')}</figcaption>
      </figure>)}</div>
  </section>;
}

function RulesSummary({ server }: { server: Server }) {
  const { t } = useI18n();
  const rules = serverRules(server);
  if (!rules.length) return null;
  return <section className="content-section rules-section"><h2><ScrollText size={20} />{t('House rules')}</h2><ol className="rules-list">{rules.map(rule => <li key={rule}>{t(rule)}</li>)}</ol></section>;
}

function SharePreview({ server }: { server: Server }) {
  const { t } = useI18n();
  const text = server.description || '';
  return <div className="share-preview"><h3><Share2 size={16} />{t('How it looks when shared')}</h3>
    <div className="embed"><span className="embed-site">discoorp</span><strong className="embed-title">{server.name} — Discoorp</strong><p className="embed-text">{text.slice(0, 110)}{text.length > 110 ? '…' : ''}</p>
      <div className="embed-image server-banner" style={bannerStyle(server)}><ServerAvatar server={server} /><span>{server.name}</span></div></div>
    <p className="meta-text">{t('Discord, X and WhatsApp show this card when the link is shared.')}</p>
  </div>;
}

// Hours and minutes until the next vote, e.g. "11 h 20 min" / "11 sa 20 dk".
function waitText(ms: number, locale: string) {
  const minutes = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(minutes / 60), m = minutes % 60;
  const [hu, mu] = locale === 'tr' ? ['sa', 'dk'] : ['h', 'min'];
  return h ? `${h} ${hu}${m ? ` ${m} ${mu}` : ''}` : `${m} ${mu}`;
}

function VoteButton({ server, user, votes, remainingMs }: { server: Server; user: User | null; votes: number; remainingMs: number }) {
  const { t, num, locale } = useI18n();
  const content = <><ThumbsUp size={16} />{t('Vote')} <span className="vote-count">{num(votes)}</span></>;
  if (isSampleServer(server)) return <Button size="lg" variant="outline" disabled className="vote-button">{content}</Button>;
  const target = `/server/${encodeURIComponent(server.id)}`;
  if (!user) return <Button size="lg" variant="outline" className="vote-button" asChild><a href={`/auth/login?next=${encodeURIComponent(target)}`} title={t('Sign in with Discord to vote')}>{content}</a></Button>;
  if (remainingMs > 0) return <Button size="lg" variant="outline" disabled className="vote-button" title={t('You can vote again in {time}', { time: waitText(remainingMs, locale) })}><Clock3 size={16} />{t('Vote again in {time}', { time: waitText(remainingMs, locale) })} <span className="vote-count">{num(votes)}</span></Button>;
  return <form action={`${target}/vote`} method="POST" className="vote-form"><Button size="lg" variant="outline" type="submit" className="vote-button">{content}</Button></form>;
}

export function ServerPage({ server, message, vote, user, now, shareUrl }: { server: Server; message: string; vote?: { remainingMs: number }; user: User | null; now: number; shareUrl?: string }) {
  const [rating, setRating] = useState(5);
  const today = new Date(now).toISOString().slice(0, 10);
  const sample = isSampleServer(server);
  const { t, num, ago, label, locale } = useI18n();
  const reviews = server.reviews?.length ? server.reviews : sampleReviews(server, now);
  const average = reviews.length ? Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length * 10) / 10 : 0;
  const votes = monthlyVotes(server);
  const joinButton = sample ? <Button size="lg" type="button" aria-disabled="true" className="join-sample" title={t('Sample listing')}>{t('Join this server')}</Button> : <Button size="lg" asChild><a href={`/join/${encodeURIComponent(server.id)}`} target="_blank" rel="noopener">{t('Join this server')}</a></Button>;
  return <div className="inner-page" data-viewed={server.id} data-viewed-name={server.name} data-viewed-icon={server.iconUrl || ''}>
    <a className="back-link" href="/">{t('Back to the directory')}</a>
    {sample && <div className="notice sample-notice"><strong>{t('Sample community')}</strong><p>{t('This is an illustrative listing. Member counts, reviews and giveaway details are sample data. Joining and reviewing are unavailable.')}</p></div>}
    {message && <div className="notice" role="status">{t(message)}</div>}
    <ServerBanner server={server} className="profile-banner" />
    <section className="profile-hero"><div className="profile-identity"><ServerAvatar server={server} size="large" /><div><p className="profile-category">{label(server.category || 'Community')} · {label(server.language || 'English')}</p><h1>{server.name}<VerifiedMark server={server} /></h1><p className="profile-meta"><Users size={15} /> {t('{n} members', { n: num(server.memberCount) })} <OnlineCount server={server} /> <span>·</span> {t('Pushed {time}', { time: ago(server.lastBumpedAt, now) })}</p><ServerBadges server={server} now={now} /></div></div>
      <div className="hero-actions"><FavoriteButton server={server} /><VoteButton server={server} user={user} votes={votes} remainingMs={vote?.remainingMs || 0} />{joinButton}</div>
    </section>
    <div className="mobile-join-bar"><ServerAvatar server={server} /><span><strong>{server.name}</strong><OnlineCount server={server} /></span>{joinButton}</div>
    <div className="profile-layout"><div>
      <section className="content-section"><h2>{t('A little about us.')}</h2><p className="long-description">{server.description || t('This community hasn’t added a description yet.')}</p><div className="interest-list">{(server.tags || []).map(tag => <a className="interest-tag" href={`/tag/${encodeURIComponent(tag)}`} key={tag}>#{tag}</a>)}</div></section>
      <Gallery server={server} />
      <RulesSummary server={server} />
      <section className="content-section reviews-section"><div className="review-heading"><div><h2>{t('The word around here.')}</h2></div></div>
        {reviews.length > 0 && <div className="rating-summary"><div className="rating-big"><strong>{average.toLocaleString(locale === 'tr' ? 'tr-TR' : 'en-US')}</strong><span className="rating-stars">{[1, 2, 3, 4, 5].map(n => <Star key={n} size={16} fill={n <= Math.round(average) ? 'currentColor' : 'none'} />)}</span><small>{t('{n} reviews', { n: reviews.length })}</small></div><div className="rating-bars">{ratingDistribution(reviews).map(row => <div key={row.star} className="rating-bar"><span>{row.star}</span><Star size={11} fill="currentColor" /><span className="bar"><span style={{ width: `${row.share * 100}%` }} /></span><small>{row.count}</small></div>)}</div></div>}
        {sample ? <p className="muted-text">{t('Sample reviews are shown for preview only.')}</p> : user ? <form action={`/server/${encodeURIComponent(server.id)}/review`} method="POST" className="review-form"><Label htmlFor="review-comment">{t('How’s the community?')}</Label><input type="hidden" name="rating" value={rating} /><div className="star-picker" aria-label={t('Your rating')}>{[1, 2, 3, 4, 5].map(n => <motion.button whileTap={{ scale: 0.85 }} key={n} type="button" aria-label={t(n === 1 ? '{n} star' : '{n} stars', { n })} aria-pressed={rating === n} onClick={() => setRating(n)}><Star size={26} fill={n <= rating ? 'currentColor' : 'none'} className={n <= rating ? 'star-active' : ''} /></motion.button>)}<span>{rating} / 5</span></div><Textarea id="review-comment" name="comment" maxLength={400} rows={3} placeholder={t('A few words for the next person who joins…')} /><Button type="submit">{t('Save your review')}</Button><p className="meta-text">{t('One review per person. Posting again updates yours.')}</p></form>
        : <div className="review-login"><MessageCircle size={20} /><p>{t('Been here before?')} <a href="/auth/login">{t('Sign in with Discord')}</a> {t('to leave a review.')}</p></div>}
        <div className="review-list">{reviews.length ? reviews.map(review => <article className="review-entry" key={review.userId}><div className="review-entry-top"><div className="review-person"><span className="review-avatar">{review.username.charAt(0)}</span><strong>{review.username}</strong></div><span className="rating"><Star size={12} fill="currentColor" />{review.rating}<small>{ago(review.createdAt, now)}</small></span></div>{review.comment && <p>{sample ? t(review.comment) : review.comment}</p>}</article>) : <p className="muted-text">{t('No reviews yet. You could be the first.')}</p>}</div>
      </section>
    </div><aside className="profile-sidebar">
      {(votes > 0 || !sample) && <div className="vote-card"><Trophy size={22} /><div><strong>{t('{n} votes this month', { n: num(votes) })}</strong><p>{sample ? t('Sample figure. Voting is off for sample listings.') : t('You can vote every 12 hours. Votes reset on the first day of each month.')}</p></div></div>}
      {server.hasLiveGiveaway && <div className="profile-giveaway"><Gift size={28} strokeWidth={1.3} /><Badge variant="outline">{sample ? t('SAMPLE GIVEAWAY') : t('GIVEAWAY LISTED')}</Badge><h3>{server.giveawayText || t('A little something to win.')}</h3><p>{sample ? t('Illustrative giveaway details.') : t('Visit the server for details and entry rules.')}</p><p className="meta-text">{sample ? t('This is sample data.') : t('Giveaways are listed by server managers.')}</p></div>}
      <div className="profile-stats"><h3>{sample ? t('Sample statistics') : t('Around this server')}</h3><div><Users size={16} /><span>{t('Members')}</span><strong>{num(server.memberCount)}</strong></div><div><MousePointer2 size={16} /><span>{t('Invite clicks')}</span><strong>{num(server.totalJoins)}</strong></div><div><MousePointer2 size={16} /><span>{t('Clicks today')}</span><strong>{num(server.dailyJoins?.[today])}</strong></div><div><Clock3 size={16} /><span>{t('Total pushes')}</span><strong>{num(server.bumpCount)}</strong></div><Separator /><p className="meta-text">{sample ? t('Illustrative values, excluded from live platform statistics.') : t('Invite clicks measure visits to the invite link, not confirmed joins.')}</p><ShareMenu url={shareUrl || `/server/${encodeURIComponent(server.id)}`} title={server.name} /></div>
      <SharePreview server={server} />
    </aside></div>
  </div>;
}
