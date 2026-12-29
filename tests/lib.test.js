import assert from 'node:assert/strict';
import test from 'node:test';
import { classify } from '../src/lib/categories.js';
import { linesCsv, yearsCsv } from '../src/lib/csv.js';
import { mergeDetail, mergeListed } from '../src/lib/store.js';
import { byYear, quality, split, summarize, toLines } from '../src/lib/totals.js';
import { setLanguage } from './chrome.js';

setLanguage('it');

const item = (asin, unitCents, qty = 1, title = 'Cosa') => ({ asin, title, qty, unitCents });
const order = (o) => ({ id: '403-0000001-0000001', date: '2024-03-01', totalCents: 1000, giftCents: 0, refundCents: 0, cancelled: false, items: [item('B0AAAAAA01', 1000)], detail: 'ok', ...o });
const net = (lines) => lines.map((l) => l.netCents);

test('splitting neither loses nor creates cents', () => {
  assert.deepEqual(split(100, [1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(split(100, [0, 0]), [50, 50]);
  for (let i = 0; i < 500; i++) {
    const w = Array.from({ length: 1 + (i % 7) }, (_, k) => (i * 37 + k * 911) % 5000);
    const parts = split(i * 13, w);
    assert.equal(parts.reduce((a, b) => a + b, 0), i * 13);
    assert.ok(parts.every((p) => p >= 0));
  }
});

test('shipping and discounts are split by price', () => {
  assert.deepEqual(net(toLines([order({ totalCents: 900, items: [item('A', 750), item('B', 250)] })])), [675, 225]);
});

test('the refund of an item goes to that item', () => {
  assert.deepEqual(net(toLines([order({ totalCents: 3249, refundCents: 1899, items: [item('A', 1350), item('B', 1899)] })])), [1350, 0]);
});

test('a partial refund is split, an excessive one never goes below zero', () => {
  assert.deepEqual(net(toLines([order({ refundCents: 100, items: [item('A', 500), item('B', 500)] })])), [450, 450]);
  assert.deepEqual(net(toLines([order({ refundCents: 5000 })])), [0]);
});

test('gift cards can be included or left out', () => {
  const o = [order({ totalCents: 400, giftCents: 600 })];
  assert.deepEqual(net(toLines(o)), [1000]);
  assert.deepEqual(net(toLines(o, {}, { includeGift: false })), [400]);
});

test('cancelled and digital orders are left out', () => {
  assert.equal(toLines([order({ cancelled: true }), order({ id: 'D01-0000001-0000001' })]).length, 0);
});

test('without unit prices the split is marked as an estimate', () => {
  const lines = toLines([order({ detail: null, items: [item('A', null), item('B', null)] })]);
  assert.deepEqual(net(lines), [500, 500]);
  assert.ok(lines.every((l) => l.estimated));
});

test('yearly totals add up to the grand total, empty years included', () => {
  const lines = toLines([order({}), order({ id: '403-0000002-0000002', date: '2021-05-05', totalCents: 333 })]);
  const years = byYear(lines);
  assert.deepEqual(years.map((y) => [y.year, y.netCents]), [[2024, 1000], [2023, 0], [2022, 0], [2021, 333]]);
  assert.equal(years.reduce((a, y) => a + y.netCents, 0), summarize(lines).netCents);
});

test('reports what makes the total inaccurate', () => {
  const q = quality([order({ detail: null }), order({ detail: 'unavailable', totalCents: null }), order({ returnHint: true })]);
  assert.deepEqual([q.pendingDetail, q.unavailable, q.missingTotal, q.returnWithoutRefund.length], [1, 1, 1, 1]);
});

test('categories from Italian titles', () => {
  for (const [title, expected, asin] of [
    ['Custodia per iPhone 15', 'electronics'], ['Tappetino mouse XXL', 'computers'], ['Olio motore 5W30', 'auto'],
    ['Olio extravergine di oliva 1 L', 'food'], ['SSD 1TB NVMe', 'computers'], ['LEGO Technic', 'toys'],
    ['Maglietta uomo cotone', 'clothing'], ['Batteria auto 60Ah', 'auto'], ['Caffè in capsule', 'food'],
    ['Tenda da campeggio', 'sports'], ['XYZ-900', 'other'], ['Qualsiasi titolo', 'books', '8804668237'],
  ]) assert.equal(classify(title, asin), expected, title);
});

test('a correction applies to every purchase of the same product', () => {
  const lines = toLines([order({}), order({ id: '403-0000002-0000002' })], { B0AAAAAA01: 'health' });
  assert.ok(lines.every((l) => l.category === 'health' && l.manual));
});

test('corrections saved by older versions still count', () => {
  for (const [old, id] of [['Salute', 'health'], ['Fai da te e giardino', 'diy'], ['Altro', 'other']]) {
    assert.deepEqual(toLines([order({})], { B0AAAAAA01: old }).map((l) => [l.category, l.manual]), [[id, true]]);
  }
});

test('CSV in Italian: decimal comma, quotes and no runnable formula', () => {
  const lines = toLines([order({ totalCents: 123456, items: [item('B0AAAAAA01', 123456, 1, '=HYPERLINK("x");y')] })]);
  const csv = linesCsv(lines);
  assert.ok(csv.startsWith('\ufeffData;Anno;'));
  assert.ok(csv.includes(`"'=HYPERLINK(""x"");y"`));
  assert.ok(csv.includes(';1234,56;0,00;1234,56;no'));
  assert.match(yearsCsv(byYear(lines), summarize(lines)), /Totale;1;1234,56;0,00;1234,56/);
});

test('rereading keeps the details unless something changed', () => {
  const listed = { id: '1', date: '2024-01-01', totalCents: 1000, cancelled: false, returnHint: false, items: [item('A', null)], moreItems: false };
  const full = mergeDetail(mergeListed(null, listed), { totalCents: 1000, giftCents: 200, refundCents: 0, cancelled: false, returnHint: false, items: [item('A', 1200)] });
  const same = mergeListed(full, listed);
  assert.equal(same.detail, 'ok');
  assert.equal(same.giftCents, 200);
  assert.equal(same.items[0].unitCents, 1200);
  assert.equal(mergeListed(full, { ...listed, returnHint: true }).detail, null);
});
