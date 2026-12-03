import { ScrollText, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { legalContent, CONTACT_EMAIL, LEGAL_UPDATED, SUPPORT_SERVER_URL, type LegalDoc } from '@/lib/legal';

export function LegalPage({ doc, siteUrl }: { doc: LegalDoc; siteUrl: string }) {
  const { t, locale } = useI18n();
  const page = legalContent(doc, locale);
  const site = siteUrl.replace(/^https?:\/\//, '');
  const updated = new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${LEGAL_UPDATED}T00:00:00Z`));
  const other: LegalDoc = doc === 'privacy' ? 'terms' : 'privacy';
  return <article className="legal-page inner-page">
    <header className="legal-head">
      <span className="legal-icon">{doc === 'privacy' ? <ShieldCheck size={24} /> : <ScrollText size={24} />}</span>
      <div><h1>{page.title}</h1><p className="meta-text">{t('Last updated: {date}', { date: updated })}</p></div>
    </header>
    <p className="legal-intro">{page.intro.replace('{site}', site)}</p>
    {page.sections.map(section => <section key={section.heading}>
      <h2>{section.heading}</h2>
      {section.paragraphs?.map(text => <p key={text}>{text}</p>)}
      {section.items && <ul>{section.items.map(text => <li key={text}>{text}</li>)}</ul>}
    </section>)}
    <section className="legal-contact">
      <h2>{t('Contact')}</h2>
      <p>{t('Questions or data requests? Reach us in our support server.')}</p>
      <ul>
        <li><a href={SUPPORT_SERVER_URL} target="_blank" rel="noopener">{t('Discoorp support server')}</a></li>
        {CONTACT_EMAIL && <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>}
      </ul>
    </section>
    <p className="legal-other"><a href={`/${other}`}>{other === 'privacy' ? t('Privacy Policy') : t('Terms of Service')}</a></p>
  </article>;
}
