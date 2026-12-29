import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { classify } from '../src/lib/categories.js';
import { MARKETS, guessMarket } from '../src/lib/markets.js';
import { localName } from '../src/lib/store.js';
import { quality } from '../src/lib/totals.js';
import { setLanguage } from './chrome.js';
import { YEARS, detailPage, listPage, orders, setMarket, titleOf, total } from './fixtures.js';

(0, eval)(readFileSync(new URL('../src/parser.js', import.meta.url), 'utf8'));
const P = globalThis.AmzParser;
setLanguage('en');
// jsdom documents never report "complete" on their own.
const dom = (html) => { const { document } = new JSDOM(html).window; Object.defineProperty(document, 'readyState', { value: 'complete' }); return document; };
const read = (html, kind, market) => P.readPage(dom(html), kind, `https://${MARKETS[market].host}/your-orders/orders`);

// Every site in its own language, plus every European site shown in English and the like.
const CASES = [['it'], ['de'], ['es'], ['fr'], ['uk'], ['us'], ['de', 'uk'], ['es', 'uk'], ['fr', 'uk'], ['it', 'uk'], ['us', 'es'], ['uk', 'de']];

for (const [market, words = market] of CASES) {
  test(`amazon ${market}, words of ${words}: dates, totals, gift cards, refunds, statuses`, () => {
    setMarket(market, words);
    const seen = [];
    for (const year of YEARS) for (let start = 0; ; start += 10) {
      const page = read(listPage(year, start), 'list', market);
      if (page.data.orders.length) assert.equal(page.state, 'ready');
      seen.push(...page.data.orders);
      if (!page.data.hasNext) break;
    }
    assert.equal(seen.length, orders.length);
    for (const o of orders) {
      const listed = seen.find((s) => s.id === o.id);
      assert.equal(listed.date, o.date);
      assert.equal(listed.totalCents, o.cancelled ? null : total(o) - o.gift);
      assert.equal(listed.cancelled, !!o.cancelled);
      assert.equal(listed.returnHint, !!o.status);
      const { data } = read(detailPage(o.id), 'detail', market);
      if (o.cancelled) { assert.equal(data.cancelled, true); continue; }
      assert.deepEqual([data.totalCents, data.giftCents, data.refundCents, data.unknown], [total(o) - o.gift, o.gift, o.refund, []], o.id);
      assert.deepEqual(data.items.map((i) => [i.title, i.qty, i.unitCents]), o.items.map((i) => [titleOf(i), i.qty, i.unit]));
    }
  });
}

test('a row with an unknown name is reported, not ignored', () => {
  setMarket('de');
  const o = { ...orders[0], id: '302-9999999-9999999', extra: 'Sondergutschrift:' };
  orders.push(o);
  const { data } = read(detailPage(o.id), 'detail', 'de');
  orders.pop();
  assert.deepEqual(data.unknown, ['Sondergutschrift']);
  assert.deepEqual(quality([{ ...o, totalCents: 1, detail: 'ok', unknown: data.unknown }]).unknownRows, { orders: 1, labels: ['Sondergutschrift'] });
});

test('stops on pages in a language it cannot read', () => {
  setMarket('de');
  assert.equal(read(listPage(2024, 0).replace('lang="de-de"', 'lang="pl-pl"'), 'list', 'de').state, 'language');
});

test('amounts and dates of each country', () => {
  for (const [host, lang, s, cents] of [['amazon.co.uk', 'en', 'Total £1,234.56', 123456], ['amazon.com', 'en', '-$13.52', -1352], ['amazon.com', 'en', 'USD $0.99', 99],
    ['amazon.fr', 'fr', '1 234,56 €', 123456], ['amazon.fr', 'fr', '7 septembre 2026 234,56 €', 23456], ['amazon.fr', 'fr', '12,30 €', 1230], ['amazon.de', 'de', '1.234,56 €', 123456], ['amazon.co.uk', 'en', '€5.00', null]]) {
    P.configure(`https://www.${host}/x`, lang);
    assert.equal(P.parseMoney(s), cents, s);
  }
  for (const [s, iso] of [['7. März 2026', '2026-03-07'], ['7 de septiembre de 2026', '2026-09-07'], ['1er août 2025', '2025-08-01'], ['September 7, 2026', '2026-09-07'], ['Order placedMay 7, 2026Total', '2026-05-07'], ['3. Jänner 2024', '2024-01-03'], ['7 grudnia 2025', null]]) {
    assert.equal(P.parseDate(s), iso, s);
  }
});

test('categories from the titles of each country', () => {
  const expected = ['electronics', 'home', 'books', 'pets', 'auto', 'health', 'computers', 'other'];
  for (const market of ['de', 'es', 'fr', 'uk', 'us']) {
    setMarket(market);
    const items = orders.slice(0, 8).map((o) => o.items[0]);
    assert.deepEqual(items.map((i) => classify(titleOf(i), i.asin, MARKETS[market].lang)), expected, market);
  }
  for (const [lang, title, category] of [['de', 'Wireless keyboard and mouse', 'computers'], ['de', 'Schutzhülle für Handy', 'electronics'], ['de', 'Fußball Größe 5', 'sports'], ['fr', 'The best garden hose', 'diy'],
    ['es', 'Zapatillas de running', 'clothing'], ['fr', 'Chaussures de randonnée', 'clothing'], ['en', 'Kitchen faucet', 'home'], ['de', 'Akkuschrauber 18V', 'diy']]) assert.equal(classify(title, null, lang), category, title);
});

test('each country keeps its own data', () => {
  assert.deepEqual(['o:1', 'de/o:1', 'scan', 'uk/scan', 'settings'].map((k) => localName('it', k)), ['o:1', null, 'scan', null, 'settings']);
  assert.deepEqual(['o:1', 'de/o:1', 'scan', 'uk/scan', 'overrides'].map((k) => localName('de', k)), [null, 'o:1', null, null, 'overrides']);
  assert.deepEqual(['it', 'de-AT', 'es-419', 'fr', 'en-US', 'en-GB', 'en', 'pl'].map(guessMarket), ['it', 'de', 'es', 'fr', 'us', 'uk', 'uk', 'it']);
});
