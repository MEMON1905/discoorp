import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

// navigator.clipboard only exists on HTTPS and localhost. On plain HTTP (for example a LAN
// address) fall back to the older execCommand copy so the button still works.
function legacyCopy(text: string) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try { return document.execCommand('copy'); } finally { area.remove(); }
}

export function CopyButton({ value, label }: { value?: string; label?: string }) {
  const { t } = useI18n();
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  async function copy() {
    const text = value || window.location.href;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else if (!legacyCopy(text)) throw new Error('copy failed');
      setStatus('copied');
    } catch { setStatus(legacyCopy(text) ? 'copied' : 'error'); }
  }
  return <div className="copy-control"><Button variant="outline" type="button" onClick={copy}>{status === 'copied' ? <Check size={16} /> : <Copy size={16} />}{status === 'copied' ? t('Copied!') : label || t('Copy link')}</Button><span role="status" className="copy-status">{status === 'error' ? t('Couldn’t copy. Select the page address to share it.') : ''}</span></div>;
}
