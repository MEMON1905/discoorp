import { createContext, useContext, type ReactNode } from 'react';
import { tr } from '@/lib/tr';

export type Locale = 'tr' | 'en';
type Vars = Record<string, string | number>;

const LocaleContext = createContext<Locale>('en');

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

function fill(text: string, vars?: Vars) {
  return vars ? text.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match)) : text;
}

// English strings are the keys; Turkish falls back to English when a phrase is missing.
export function translate(locale: Locale, text: string, vars?: Vars) {
  return fill(locale === 'tr' ? tr[text] ?? text : text, vars);
}

export function formatNumber(locale: Locale, value = 0) {
  return new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-US').format(value);
}

export function formatAgo(locale: Locale, value = 0, now = Date.now()) {
  const minutes = Math.max(0, Math.floor((now - value) / 60000));
  if (locale === 'tr') return minutes < 1 ? 'az önce' : minutes < 60 ? `${minutes} dk önce` : minutes < 1440 ? `${Math.floor(minutes / 60)} sa önce` : `${Math.floor(minutes / 1440)} gün önce`;
  return minutes < 1 ? 'Just now' : minutes < 60 ? `${minutes}m ago` : minutes < 1440 ? `${Math.floor(minutes / 60)}h ago` : `${Math.floor(minutes / 1440)}d ago`;
}

export function useI18n() {
  const locale = useContext(LocaleContext);
  return {
    locale,
    t: (text: string, vars?: Vars) => translate(locale, text, vars),
    num: (value?: number) => formatNumber(locale, value),
    ago: (value?: number, now?: number) => formatAgo(locale, value, now),
    // Directory values (categories, languages) are stored in English and only translated for display.
    label: (value?: string) => (value ? translate(locale, value) : ''),
  };
}
