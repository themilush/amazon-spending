import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { messages, setLanguage } from './chrome.js';

const en = messages('en');
const it = messages('it');
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('both languages have the same texts and the same placeholders', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(it).sort());
  const slots = (s) => [...new Set(s.match(/\$\d/g) || [])].sort().join();
  for (const key of Object.keys(en)) {
    assert.ok(en[key].message && it[key].message, key);
    assert.equal(slots(en[key].message), slots(it[key].message), key);
  }
});

test('every text used exists and every text that exists is used', async () => {
  setLanguage('en');
  const { CATEGORIES } = await import('../src/lib/categories.js');
  const { MARKETS } = await import('../src/lib/markets.js');
  const used = new Set([...CATEGORIES.map((c) => `cat_${c}`), ...Object.keys(MARKETS).map((m) => `market_${m}`)]);
  const code = ['src/background.js', 'src/lib/totals.js', 'src/lib/csv.js', 'src/lib/categories.js', 'dashboard/app.js'].map(read).join('\n');
  for (const [, key] of code.matchAll(/\btn\('(\w+)'/g)) { used.add(`${key}_one`); used.add(`${key}_other`); }
  for (const [, args] of code.matchAll(/\bt\(([^()]*)/g)) for (const [, key] of args.matchAll(/'([a-z]\w+)'/gi)) used.add(key);
  for (const [, key] of read('dashboard/index.html').matchAll(/data-t(?:-label)?="(\w+)"/g)) used.add(key);
  for (const [, key] of read('manifest.json').matchAll(/__MSG_(\w+)__/g)) used.add(key);
  for (const state of ['login', 'captcha']) used.delete(state);
  assert.deepEqual([...used].filter((k) => !en[k]), []);
  assert.deepEqual(Object.keys(en).filter((k) => !used.has(k)), []);
});

test('in English: categories from English titles and CSV with commas', async () => {
  setLanguage('en');
  const { classify } = await import('../src/lib/categories.js?en');
  const { linesCsv } = await import('../src/lib/csv.js');
  for (const [title, expected] of [['Case for iPhone 15', 'electronics'], ['Wireless keyboard and mouse', 'computers'], ['Non-stick frying pan 28 cm', 'home'],
    ['Engine oil 5W30', 'auto'], ['Cat litter 10 kg', 'pets'], ['Cordless drill 18V', 'diy'], ['Olio motore 5W30', 'auto'], ['XYZ-900', 'other']]) {
    assert.equal(classify(title), expected, title);
  }
  const csv = linesCsv([{ date: '2024-03-01', year: 2024, orderId: '1', title: 'A, B', asin: 'X', qty: 1, category: 'home', manual: false, grossCents: 123456, refundCents: 0, netCents: 123456, estimated: false }]);
  assert.ok(csv.startsWith('\ufeffDate,Year,Order number,'));
  assert.ok(csv.includes('"A, B",X,1,Home and kitchen,no,1234.56,0.00,1234.56,no'));
});
