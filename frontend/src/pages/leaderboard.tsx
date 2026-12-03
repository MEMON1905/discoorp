import { Trophy } from 'lucide-react';
import { ServerAvatar, OnlineCount, VerifiedMark, EmptyState } from '@/components/server-card';
import { useI18n } from '@/lib/i18n';
import { monthlyLeaders } from '@/lib/community';
import { isSampleServer, type Server } from '@/types';

export function LeaderboardPage({ servers }: { servers: Server[] }) {
  const { t, num, label } = useI18n();
  const leaders = monthlyLeaders(servers, 50);
  const top = leaders.slice(0, 3);
  const rest = leaders.slice(3);
  const order = top.length === 3 ? [top[1], top[0], top[2]] : top;
  const sample = servers.some(isSampleServer);
  return <div className="leaderboard-page inner-page">
    <header className="leaderboard-head">
      <span className="leaderboard-icon"><Trophy size={26} /></span>
      <div><h1>{t('Most voted this month')}</h1><p>{t('Votes reset on the first day of each month. Winners keep a special frame for the month.')}</p></div>
    </header>
    {sample && <p className="notice sample-notice leaderboard-sample">{t('Sample listings use illustrative vote counts.')}</p>}
    {!leaders.length ? <EmptyState title={t('No votes yet this month.')} detail={t('Vote for the communities you like and they will show up here.')} /> : <>
      <ol className="podium">{order.map(entry => { const rank = leaders.indexOf(entry) + 1; return <li key={entry.server.id} className={`podium-step rank-${rank}`}>
        <a href={`/server/${encodeURIComponent(entry.server.id)}`}><ServerAvatar server={entry.server} size="large" rank={rank} /><strong>{entry.server.name}</strong><span className="meta-text">{label(entry.server.category || 'Community')}</span><span className="podium-votes">{t('{n} votes', { n: num(entry.votes) })}</span></a>
        <span className="podium-base" aria-hidden="true">{rank}</span>
      </li>; })}</ol>
      {!!rest.length && <ol className="leader-list" start={4}>{rest.map((entry, i) => <li key={entry.server.id}>
        <a href={`/server/${encodeURIComponent(entry.server.id)}`}>
          <span className="leader-pos">{i + 4}</span><ServerAvatar server={entry.server} />
          <span className="leader-name"><strong>{entry.server.name}<VerifiedMark server={entry.server} /></strong><span className="meta-text">{label(entry.server.category || 'Community')}</span></span>
          <OnlineCount server={entry.server} />
          <span className="leader-votes">{t('{n} votes', { n: num(entry.votes) })}</span>
        </a>
      </li>)}</ol>}
    </>}
  </div>;
}
