import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CopyButton({ value, label = 'Copy link' }: { value?: string; label?: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  async function copy() {
    try { await navigator.clipboard.writeText(value || window.location.href); setStatus('copied'); }
    catch { setStatus('error'); }
  }
  return <div className="copy-control"><Button variant="outline" type="button" onClick={copy}>{status === 'copied' ? <Check size={16} /> : <Copy size={16} />}{status === 'copied' ? 'Copied!' : label}</Button><span role="status" className="copy-status">{status === 'error' ? 'Couldn’t copy. Select the page address to share it.' : ''}</span></div>;
}
