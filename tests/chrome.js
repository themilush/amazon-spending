// Minimal chrome.i18n for Node, reading the real language files.
import { readFileSync } from 'node:fs';

export const messages = (lang) => JSON.parse(readFileSync(new URL(`../_locales/${lang}/messages.json`, import.meta.url), 'utf8'));

export function setLanguage(lang) {
  const all = messages(lang);
  globalThis.chrome = { i18n: { getMessage: (key, subs = []) => (all[key]?.message ?? '').replace(/\$(\d)/g, (_, i) => subs[i - 1] ?? '') } };
}
