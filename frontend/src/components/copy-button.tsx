import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

export function CopyButton({ value, label }: { value?: string; label?: string }) {
  const { t } = useI18n();
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  async function copy() {
    try { await navigator.clipboard.writeText(value || window.location.href); setStatus('copied'); }
    catch { setStatus('error'); }
  }
  return <div className="copy-control"><Button variant="outline" type="button" onClick={copy}>{status === 'copied' ? <Check size={16} /> : <Copy size={16} />}{status === 'copied' ? t('Copied!') : label || t('Copy link')}</Button><span role="status" className="copy-status">{status === 'error' ? t('Couldn’t copy. Select the page address to share it.') : ''}</span></div>;
}
