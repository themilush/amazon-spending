// Category worked out from the product title. The keyword that appears first wins:
// "Case for iPhone" is about a case, not a phone.
// The keywords are in keywords.js.
import { t } from './i18n.js';
import * as words from './keywords.js';

export const FALLBACK = 'other';

const COMPILED = new Map();

/**
 * Lists to try in order: the first one with a match wins.
 * Italian titles come first in Italy; the English ones are added only when the extension
 * is in English, because in Italian titles words such as "case" or "light" mean other things.
 * Elsewhere the page may be shown in English, so English is the second attempt.
 */
function listsFor(lang) {
  if (lang === 'it') return t('locale').startsWith('it') ? [[words.it]] : [[words.it, words.en]];
  return lang === 'en' ? [[words.common, words.en]] : [[words.common, words[lang]], [words.en]];
}

export const CATEGORIES = [...Object.keys(words.it), FALLBACK];

// Up to version 0.2 corrections were saved with the Italian names.
const OLD_NAMES = {
  Elettronica: 'electronics', Informatica: 'computers', 'Casa e cucina': 'home', 'Abbigliamento e accessori': 'clothing',
  'Bellezza e igiene': 'beauty', Salute: 'health', 'Alimentari e bevande': 'food', 'Libri e cartoleria': 'books',
  'Giochi e infanzia': 'toys', 'Sport e tempo libero': 'sports', 'Fai da te e giardino': 'diy', Animali: 'pets', 'Auto e moto': 'auto', Altro: 'other',
};

const normalize = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'");
const escape = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

const compile = (lists) => Object.keys(words.it).map((category) => {
  const parts = normalize(lists.map((list) => list[category]).join(' ')).replace(/ß/g, 'ss').split(/\s+/).filter(Boolean)
    .map((w) => escape(w).replace(/_/g, '[\\s-]+').replace(/\*/g, '[a-z]*'))
    .sort((a, b) => b.length - a.length);
  return { category, regex: new RegExp(`(?<![a-z0-9])(?:${parts.join('|')})(?![a-z0-9])`) };
});

function rulesFor(lang) {
  if (!COMPILED.has(lang)) COMPILED.set(lang, listsFor(lang).map(compile));
  return COMPILED.get(lang);
}

export function classify(title, asin, lang = 'it') {
  // Printed books use the ISBN-10 as their code, which starts with a digit.
  if (/^\d{9}[\dX]$/.test(asin || '')) return 'books';
  const name = normalize(title).replace(/ß/g, 'ss');
  for (const rules of rulesFor(lang)) {
    let best = null;
    for (const { category, regex } of rules) {
      const m = regex.exec(name);
      if (!m) continue;
      if (!best || m.index < best.index || (m.index === best.index && m[0].length > best.length)) {
        best = { category, index: m.index, length: m[0].length };
      }
    }
    if (best) return best.category;
  }
  return FALLBACK;
}

/** Key used to remember a correction: it applies to every purchase of the same product. */
export const productKey = (item) => item.asin || `t:${normalize(item.title)}`;

export function categoryOf(item, overrides = {}, lang = 'it') {
  const saved = overrides[productKey(item)];
  const manual = OLD_NAMES[saved] || saved;
  if (manual && CATEGORIES.includes(manual)) return { category: manual, manual: true };
  return { category: classify(item.title, item.asin, lang), manual: false };
}
