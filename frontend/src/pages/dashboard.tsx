import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus, Settings2, ExternalLink, Trash2, Check, X, Link2, FileText, Bot, Users, MousePointer2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ServerAvatar, ServerCard } from '@/components/server-card';
import { categories, languages, bannedTags, normalizeTag, type DashboardData, type Guild, type User } from '@/types';
import { useI18n } from '@/lib/i18n';

export function DashboardPage({ data, user, now }: { data: DashboardData; user: User | null; now: number }) {
  const [deleting, setDeleting] = useState<Guild | null>(null);
  const { t, num } = useI18n();
  if (!user) return <div className="inner-page onboarding-page"><a className="back-link" href="/">{t('Back to the directory')}</a><div className="onboarding-layout"><section className="onboarding-copy"><h1>{t('Your community')}<br />{t('belongs here.')}</h1><p>{t('Somewhere out there, someone is looking for a server just like yours. Let’s help them find it.')}</p><div className="login-action">{data.oauthConfigured ? <Button size="lg" asChild><a href="/auth/login">{t('Continue with Discord')}</a></Button> : <><Button size="lg" disabled>{t('Continue with Discord')}</Button><p role="status" className="meta-text">{t('Discord sign-in isn’t available yet. Please check back soon.')}</p></>}<span>{t('We only show servers you have permission to manage.')}</span></div></section><aside className="onboarding-card"><div className="onboarding-card-content"><img src="/logo.png" alt={t('Discoorp owl')} width="84" height="84" /><h2>{t('A few easy steps.')}<br />{t('A few new faces.')}</h2><ol><li><Link2 size={20} /><div><strong>{t('Connect your Discord')}</strong><p>{t('Pick a server you own or manage.')}</p></div></li><li><Bot size={20} /><div><strong>{t('Invite the Discoorp bot')}</strong><p>{t('Keep your listing connected to your server.')}</p></div></li><li><FileText size={20} /><div><strong>{t('Tell your story')}</strong><p>{t('Add a description and a few interests. You’re live.')}</p></div></li></ol></div></aside></div></div>;
  if (data.selectedGuild) return <ServerEditor guild={data.selectedGuild} ownerId={user.id} now={now} message={data.message} />;
  const adding = data.viewMode === 'add';
  const guilds = data.guilds.filter(g => adding ? !g.listed : Boolean(g.listed));
  const listed = data.guilds.filter(g => g.listed);
  return <div className="inner-page dashboard-page"><div className="section-title-row"><div><h1>{adding ? t('Make yourself at home.') : t('Your communities.')}</h1><p className="muted-text">{adding ? t('Choose a Discord server to introduce to the directory.') : t('Good to see you, {name}. Here’s what’s happening.', { name: user.username })}</p></div><Button variant={adding ? 'outline' : 'default'} asChild><a href={adding ? '/dashboard' : '/dashboard?view=add'}>{adding ? t('Back to my servers') : <><Plus size={16} /> {t('Add a server')}</>}</a></Button></div>
    {data.message && <div className="notice" role="status">{data.message}</div>}
    {!adding && <div className="dashboard-metrics"><div><Users size={19} /><p>{t('Listed communities')}</p><strong>{listed.length}</strong></div><div><MousePointer2 size={19} /><p>{t('Invite clicks')}</p><strong>{num(listed.reduce((sum, g) => sum + (g.listed?.totalJoins || 0), 0))}</strong></div><div><Zap size={19} /><p>{t('Total pushes')}</p><strong>{num(listed.reduce((sum, g) => sum + (g.listed?.bumpCount || 0), 0))}</strong></div></div>}
    {guilds.length ? <div className="managed-grid">{guilds.map(g => <article className="managed-card" key={g.id}><div className="managed-identity"><ServerAvatar server={g} /><div><h2>{g.name}</h2><span className="meta-text">{g.listed ? t('{n} invite clicks', { n: num(g.listed.totalJoins) }) : g.botInGuild ? t('Bot connected · ready to list') : t('Connect the bot to get started')}</span></div></div><div className="managed-actions"><Button asChild><a href={`/dashboard?guild=${encodeURIComponent(g.id)}`}><Settings2 size={15} />{adding ? t('Set up listing') : t('Edit listing')}</a></Button>{g.listed && <><Button asChild variant="outline"><a href={`/server/${encodeURIComponent(g.id)}`}><ExternalLink size={15} />{t('View')}</a></Button><Button aria-label={t('Remove {name}', { name: g.name })} variant="ghost" size="icon" onClick={() => setDeleting(g)}><Trash2 size={16} /></Button></>}</div></article>)}</div> : <div className="empty-state"><img className="mascot" src={adding ? '/sad-logo.jpg' : '/logo.png'} alt="" width="112" height="112" /><h2>{adding ? t('You’re all caught up.') : t('Your first community starts here.')}</h2><p>{adding ? t('Every available server is already listed. Make sure you have Manage Server permission for any others.') : t('Choose one of your Discord servers and tell the directory a little about it.')}</p>{!adding && <Button asChild><a href="/dashboard?view=add">{t('Add your first server')}</a></Button>}</div>}
    <Dialog open={Boolean(deleting)} onOpenChange={open => { if (!open) setDeleting(null); }}><DialogContent><DialogHeader><DialogTitle>{t('Remove this listing?')}</DialogTitle><DialogDescription>{t('{name} will be removed from Discoorp. This also removes its reviews and statistics. Your Discord server will stay where it is.', { name: deleting?.name || '' })}</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setDeleting(null)}>{t('Keep listing')}</Button><form action="/dashboard/delete" method="POST"><input type="hidden" name="id" value={deleting?.id || ''} /><Button type="submit" variant="destructive">{t('Remove listing')}</Button></form></DialogFooter></DialogContent></Dialog>
  </div>;
}

function ServerEditor({ guild, ownerId, now, message }: { guild: Guild; ownerId: string; now: number; message: string }) {
  const existing = guild.listed;
  const [description, setDescription] = useState(existing?.description || '');
  const [language, setLanguage] = useState(existing?.language || 'English');
  const [category, setCategory] = useState(existing?.category || 'Community');
  const [giveaway, setGiveaway] = useState(existing?.giveawayText || '');
  const [tags, setTags] = useState<string[]>(existing?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [error, setError] = useState('');
  const [inviteUrl, setInviteUrl] = useState(existing?.inviteUrl || '');
  const [draftReady, setDraftReady] = useState(false);
  const [draftStored, setDraftStored] = useState(false);
  const [draftRecovered, setDraftRecovered] = useState(false);
  const draftKey = `discoorp-listing-draft:${ownerId}:${guild.id}`;
  const baseline = JSON.stringify([existing?.description || '', existing?.language || 'English', existing?.category || 'Community', existing?.giveawayText || '', existing?.inviteUrl || '', existing?.tags || []]);
  const submitting = useRef(false);
  const dirty = description !== (existing?.description || '') || language !== (existing?.language || 'English') || category !== (existing?.category || 'Community') || giveaway !== (existing?.giveawayText || '') || inviteUrl !== (existing?.inviteUrl || '') || JSON.stringify(tags) !== JSON.stringify(existing?.tags || []) || Boolean(tagInput);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(draftKey);
      if (saved) {
        const draft = JSON.parse(saved);
        if (draft.baseline === baseline && typeof draft.description === 'string' && draft.description.length <= 1200 && languages.includes(draft.language) && categories.includes(draft.category) && typeof draft.giveaway === 'string' && draft.giveaway.length <= 40 && typeof draft.inviteUrl === 'string' && draft.inviteUrl.length <= 2000 && Array.isArray(draft.tags) && draft.tags.length <= 5 && draft.tags.every((tag: unknown) => typeof tag === 'string' && tag.length <= 20) && typeof draft.tagInput === 'string') {
          setDescription(draft.description); setLanguage(draft.language); setCategory(draft.category);
          setGiveaway(draft.giveaway); setInviteUrl(draft.inviteUrl); setTags(draft.tags); setTagInput(draft.tagInput);
          setDraftRecovered(true);
        }
      }
    } catch { /* Keep editing available when tab storage is unavailable. */ }
    setDraftReady(true);
  }, [draftKey, baseline]);
  useEffect(() => {
    if (!draftReady) return;
    try {
      if (dirty) sessionStorage.setItem(draftKey, JSON.stringify({ baseline, description, language, category, giveaway, inviteUrl, tags, tagInput }));
      else sessionStorage.removeItem(draftKey);
      setDraftStored(dirty);
    } catch { setDraftStored(false); }
  }, [draftReady, dirty, draftKey, baseline, description, language, category, giveaway, inviteUrl, tags, tagInput]);
  useEffect(() => {
    if (!dirty) return;
    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      if (submitting.current) return;
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [dirty]);
  function pendingTags() {
    const values = tagInput.split(',').map(normalizeTag).filter(Boolean);
    if (values.some(t => t.length < 2 || t.length > 20 || bannedTags.has(t))) { setError(t('Use 2–20 letters or numbers. Choose a different tag if it’s not allowed.')); return null; }
    const next = [...new Set([...tags, ...values])];
    if (next.length > 5) { setError(t('You can add up to 5 interests. Remove one to make room.')); return null; }
    setError(''); return next;
  }
  function commitTags() { const next = pendingTags(); if (next) { setTags(next); setTagInput(''); } }
  function submit(event: FormEvent<HTMLFormElement>) {
    const next = pendingTags();
    if (!next || !next.length) { event.preventDefault(); if (next) setError(t('Add at least one interest so people can find your server.')); return; }
    (event.currentTarget.elements.namedItem('tags') as HTMLInputElement).value = next.join(',');
    submitting.current = true;
  }
  const { t, label } = useI18n();
  const preview = { ...existing, id: guild.id, name: guild.name, iconUrl: guild.iconUrl, description, tags, language, category, memberCount: guild.liveMembers || existing?.memberCount, hasLiveGiveaway: Boolean(giveaway), giveawayText: giveaway };
  if (!guild.botInGuild) return <div className="inner-page"><a className="back-link" href="/dashboard">{t('Back to my servers')}</a><section className="bot-required"><img src="/sad-logo.jpg" alt={t('Discoorp owl waiting for an invitation')} width="130" height="130" /><h1>{t('Let’s connect {name}.', { name: guild.name })}</h1><p>{t('Invite the Discoorp bot to sync your server’s name, icon and member count, and use')} <code>/up</code> {t('to keep your listing fresh.')}</p>{message && <div className="notice" role="status">{message}</div>}<div><Button size="lg" asChild><a href={guild.addBotUrl} target="_blank" rel="noopener">{t('Add Discoorp to Discord')}</a></Button><Button size="lg" asChild variant="outline"><a href={`/dashboard?guild=${encodeURIComponent(guild.id)}`}>{t('I’ve added the bot')}</a></Button></div></section></div>;
  return <div className="inner-page editor-page"><a className="back-link" href="/dashboard">{t('Back to my servers')}</a><div className="section-title-row"><div><h1>{existing ? t('Make it your own.') : t('Introduce your community.')}</h1><p className="muted-text">{guild.name} <span className="connected-label"><Check size={13} />{t('Bot connected')}</span></p></div></div>{message && <div className="notice" role="status">{message}</div>}
    <div className="editor-layout"><form action="/dashboard/save" method="POST" onSubmit={submit} className="editor-form"><input type="hidden" name="id" value={guild.id} /><div className="two-fields"><div className="field"><Label htmlFor="server-language">{t('Language')}</Label><Select name="language" value={language} onValueChange={setLanguage}><SelectTrigger id="server-language"><SelectValue /></SelectTrigger><SelectContent>{languages.map(v => <SelectItem key={v} value={v}>{label(v)}</SelectItem>)}</SelectContent></Select></div><div className="field"><Label htmlFor="server-category">{t('Category')}</Label><Select name="category" value={category} onValueChange={setCategory}><SelectTrigger id="server-category"><SelectValue /></SelectTrigger><SelectContent>{categories.map(v => <SelectItem key={v} value={v}>{label(v)}</SelectItem>)}</SelectContent></Select></div></div>
      <div className="field"><Label htmlFor="server-tags">{t('A few shared interests')}</Label><p className="field-help">{t('Up to 5 tags. Press Enter or comma to add one.')}</p><input type="hidden" name="tags" defaultValue={tags.join(',')} /><div className="tag-editor">{tags.map(tag => <span key={tag}>#{tag}<button type="button" aria-label={t('Remove tag {tag}', { tag })} onClick={() => setTags(tags.filter(t => t !== tag))}><X size={12} /></button></span>)}<input id="server-tags" value={tagInput} aria-describedby={error ? 'tag-error' : undefined} aria-invalid={Boolean(error)} onChange={e => setTagInput(e.target.value)} onBlur={commitTags} placeholder={tags.length ? t('Add another…') : 'gaming, music, chill…'} onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commitTags(); } }} /></div>{error && <p id="tag-error" role="alert" className="field-error">{error}</p>}</div>
      <div className="field"><div className="field-label-row"><Label htmlFor="server-description">{t('Tell people about your server')}</Label><span>{description.length} / 1200</span></div><Textarea id="server-description" name="description" required maxLength={1200} rows={6} value={description} onChange={e => setDescription(e.target.value)} placeholder={t('What brings everyone together? What can a new member expect?')} /></div>
      <div className="field"><Label htmlFor="server-invite">{t('Discord invite link')} <span className="optional">({t('optional')})</span></Label><Input id="server-invite" name="inviteUrl" type="url" value={inviteUrl} onChange={event => setInviteUrl(event.target.value)} placeholder="https://discord.gg/your-community" /><p className="field-help">{t('Leave this blank and the bot will try to create a permanent invite.')}</p></div>
      <div className="field"><Label htmlFor="server-giveaway">{t('Giveaway badge')} <span className="optional">({t('optional')})</span></Label><Input id="server-giveaway" name="giveawayText" maxLength={40} value={giveaway} onChange={e => setGiveaway(e.target.value)} placeholder={t('What’s up for grabs?')} /><p className="field-help">{t('Clear this field to remove the badge when the giveaway ends.')}</p></div><Button type="submit" size="lg">{existing ? t('Save your changes') : t('Publish your community')}</Button>
      {dirty && <p className="field-help" role="status">{draftStored ? draftRecovered ? t('Recovered your unsaved changes. Save them to update your listing.') : t('Draft kept in this tab. Save to update your listing.') : t('You have unsaved changes. Save them before leaving.')}</p>}
    </form><aside className="editor-preview"><p className="preview-heading">{t('Live listing preview')}</p><ServerCard server={preview} now={now} preview headingLevel={2} /><p className="field-help">{t('Your server’s name, icon and member count come from Discord.')}</p></aside></div>
  </div>;
}
