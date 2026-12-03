import { useEffect, useState } from 'react';
import { Share2 } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { useI18n } from '@/lib/i18n';

// Share panel for a server page. Built on <details> and plain links so it opens and the
// X / WhatsApp / Reddit links work even before (or without) the React bundle.
export function ShareMenu({ url, title }: { url: string; title: string }) {
  const { t } = useI18n();
  const [canNativeShare, setCanNativeShare] = useState(false);
  useEffect(() => { setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function'); }, []);
  const text = t('Come hang out with us on {name}', { name: title });
  const links = [
    { label: 'X', href: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
    { label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}` },
    { label: 'Reddit', href: `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}` },
  ];
  async function nativeShare() {
    try { await navigator.share({ title, text, url }); } catch { /* cancelled */ }
  }
  return <details className="share-menu">
    <summary><Share2 size={16} />{t('Share this community')}</summary>
    <div className="share-menu-panel">
      <input className="share-menu-url" readOnly value={url} onFocus={e => e.target.select()} aria-label={t('Your public server link')} />
      <CopyButton value={url} />
      <p className="meta-text">{t('Paste the link into any Discord chat to show its preview card.')}</p>
      <div className="share-menu-links">
        {links.map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}
        {canNativeShare && <button type="button" onClick={nativeShare}>{t('More…')}</button>}
      </div>
    </div>
  </details>;
}
