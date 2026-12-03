import { useState } from 'react';
import { motion } from 'motion/react';
import { Star, Users, MousePointer2, Gift, Clock3, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ServerAvatar, ServerBanner, OnlineCount, ServerBadges } from '@/components/server-card';
import { useI18n } from '@/lib/i18n';
import { CopyButton } from '@/components/copy-button';
import { isSampleServer, type Server, type User } from '@/types';

export function ServerPage({ server, message, user, now }: { server: Server; message: string; user: User | null; now: number }) {
  const [rating, setRating] = useState(5);
  const today = new Date(now).toISOString().slice(0, 10);
  const sample = isSampleServer(server);
  const { t, num, ago, label } = useI18n();
  const joinButton = sample ? <Button size="lg" disabled>{t('Sample listing')}</Button> : <Button size="lg" asChild><a href={`/join/${encodeURIComponent(server.id)}`} target="_blank" rel="noopener">{t('Join this server')}</a></Button>;
  return <div className="inner-page">
    <a className="back-link" href="/">{t('Back to the directory')}</a>
    {sample && <div className="notice sample-notice"><strong>{t('Sample community')}</strong><p>{t('This is an illustrative listing. Member counts, reviews and giveaway details are sample data. Joining and reviewing are unavailable.')}</p></div>}
    {message && <div className="notice" role="status">{message}</div>}
    <ServerBanner server={server} className="profile-banner" />
    <section className="profile-hero"><div className="profile-identity"><ServerAvatar server={server} size="large" /><div><p className="profile-category">{label(server.category || 'Community')} · {label(server.language || 'English')}</p><h1>{server.name}</h1><p className="profile-meta"><Users size={15} /> {t('{n} members', { n: num(server.memberCount) })} <OnlineCount server={server} /> <span>·</span> {t('Pushed {time}', { time: ago(server.lastBumpedAt, now) })}</p><ServerBadges server={server} now={now} /></div></div>
      {joinButton}
    </section>
    <div className="mobile-join-bar"><ServerAvatar server={server} /><span><strong>{server.name}</strong><OnlineCount server={server} /></span>{joinButton}</div>
    <div className="profile-layout"><div>
      <section className="content-section"><h2>{t('A little about us.')}</h2><p className="long-description">{server.description || t('This community hasn’t added a description yet.')}</p><div className="interest-list">{server.tags.map(tag => <a className="interest-tag" href={`/tag/${encodeURIComponent(tag)}`} key={tag}>#{tag}</a>)}</div></section>
      <section className="content-section reviews-section"><div className="review-heading"><div><h2>{t('The word around here.')}</h2></div>{!!server.reviewCount && <span className="review-score"><Star size={18} fill="currentColor" />{server.rating}<small>/ 5</small></span>}</div>
        {sample ? <p className="muted-text">{t('Sample reviews are shown for preview only.')}</p> : user ? <form action={`/server/${encodeURIComponent(server.id)}/review`} method="POST" className="review-form"><Label htmlFor="review-comment">{t('How’s the community?')}</Label><input type="hidden" name="rating" value={rating} /><div className="star-picker" aria-label={t('Your rating')}>{[1, 2, 3, 4, 5].map(n => <motion.button whileTap={{ scale: 0.85 }} key={n} type="button" aria-label={t(n === 1 ? '{n} star' : '{n} stars', { n })} aria-pressed={rating === n} onClick={() => setRating(n)}><Star size={26} fill={n <= rating ? 'currentColor' : 'none'} className={n <= rating ? 'star-active' : ''} /></motion.button>)}<span>{rating} / 5</span></div><Textarea id="review-comment" name="comment" maxLength={400} rows={3} placeholder={t('A few words for the next person who joins…')} /><Button type="submit">{t('Save your review')}</Button><p className="meta-text">{t('One review per person. Posting again updates yours.')}</p></form>
        : <div className="review-login"><MessageCircle size={20} /><p>{t('Been here before?')} <a href="/auth/login">{t('Sign in with Discord')}</a> {t('to leave a review.')}</p></div>}
        <div className="review-list">{server.reviews?.length ? server.reviews.map(review => <article className="review-entry" key={review.userId}><div className="review-entry-top"><div className="review-person"><span className="review-avatar">{review.username.charAt(0)}</span><strong>{review.username}</strong></div><span className="rating"><Star size={12} fill="currentColor" />{review.rating}<small>{ago(review.createdAt, now)}</small></span></div>{review.comment && <p>{review.comment}</p>}</article>) : <p className="muted-text">{t('No reviews yet. You could be the first.')}</p>}</div>
      </section>
    </div><aside className="profile-sidebar">
      {server.hasLiveGiveaway && <div className="profile-giveaway"><Gift size={28} strokeWidth={1.3} /><Badge variant="outline">{sample ? t('SAMPLE GIVEAWAY') : t('GIVEAWAY LISTED')}</Badge><h3>{server.giveawayText || t('A little something to win.')}</h3><p>{sample ? t('Illustrative giveaway details.') : t('Visit the server for details and entry rules.')}</p><p className="meta-text">{sample ? t('This is sample data.') : t('Giveaways are listed by server managers.')}</p></div>}
      <div className="profile-stats"><h3>{sample ? t('Sample statistics') : t('Around this server')}</h3><div><Users size={16} /><span>{t('Members')}</span><strong>{num(server.memberCount)}</strong></div><div><MousePointer2 size={16} /><span>{t('Invite clicks')}</span><strong>{num(server.totalJoins)}</strong></div><div><MousePointer2 size={16} /><span>{t('Clicks today')}</span><strong>{num(server.dailyJoins?.[today])}</strong></div><div><Clock3 size={16} /><span>{t('Total pushes')}</span><strong>{num(server.bumpCount)}</strong></div><Separator /><p className="meta-text">{sample ? t('Illustrative values, excluded from live platform statistics.') : t('Invite clicks measure visits to the invite link, not confirmed joins.')}</p><CopyButton label={t('Share this community')} /></div>
    </aside></div>
  </div>;
}
