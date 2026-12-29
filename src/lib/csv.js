// CSV for spreadsheets: separator and decimal mark follow the language, with a BOM.
import { CATEGORIES } from './categories.js';
import { categoryLabel, t } from './i18n.js';

const money = (cents) => {
  const abs = Math.abs(cents);
  return `${cents < 0 ? '-' : ''}${Math.floor(abs / 100)}${t('csvDecimal')}${String(abs % 100).padStart(2, '0')}`;
};

const cell = (value) => {
  let s = String(value ?? '');
  // A title starting with = + - @ would be run as a formula.
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) s = `'${s}`;
  return /["\r\n]/.test(s) || s.includes(t('csvSeparator')) ? `"${s.replace(/"/g, '""')}"` : s;
};

const build = (rows) => `\ufeff${rows.map((r) => r.map(cell).join(t('csvSeparator'))).join('\r\n')}\r\n`;

export function linesCsv(lines) {
  return build([
    t('csvLinesHeader').split('|'),
    ...lines.map((l) => [l.date, l.year, l.orderId, l.title, l.asin, l.qty, categoryLabel(l.category), t(l.manual ? 'yes' : 'no'),
      money(l.grossCents), money(l.refundCents), money(l.netCents), t(l.estimated ? 'yes' : 'no')]),
  ]);
}

export function yearsCsv(years, total) {
  const row = (label, s) => [label, s.orders, money(s.grossCents), money(s.refundCents), money(s.netCents), ...CATEGORIES.map((c) => money(s.byCategory[c] || 0))];
  return build([
    [...t('csvYearsHeader').split('|'), ...CATEGORIES.map(categoryLabel)],
    ...years.map((y) => row(y.year, y)),
    row(t('total'), total),
  ]);
}
