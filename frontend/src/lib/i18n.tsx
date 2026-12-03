// The site is English-only. Components still call t() so copy with {placeholders} stays in one place.
type Vars = Record<string, string | number>;

function fill(text: string, vars?: Vars) {
  return vars ? text.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match)) : text;
}

export function formatNumber(value = 0) {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatAgo(value = 0, now = Date.now()) {
  const minutes = Math.max(0, Math.floor((now - value) / 60000));
  return minutes < 1 ? 'Just now' : minutes < 60 ? `${minutes}m ago` : minutes < 1440 ? `${Math.floor(minutes / 60)}h ago` : `${Math.floor(minutes / 1440)}d ago`;
}

const strings = {
  t: (text: string, vars?: Vars) => fill(text, vars),
  num: (value?: number) => formatNumber(value),
  ago: (value?: number, now?: number) => formatAgo(value, now),
  label: (value?: string) => value || '',
};

export function useI18n() {
  return strings;
}
