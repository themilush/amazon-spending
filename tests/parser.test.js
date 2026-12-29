import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { detailPage, listPage, orders, total } from './fixtures.js';

(0, eval)(readFileSync(new URL('../src/parser.js', import.meta.url), 'utf8'));
const P = globalThis.AmzParser;
const dom = (html) => new JSDOM(html).window.document;

test('amounts in Italian and English format', () => {
  for (const [s, cents] of [['12,34 €', 1234], ['€ 12,34', 1234], ['EUR 1.234,56', 123456], ['€1,234.56', 123456], ['1.234,56\u00a0€', 123456],
    ['-€13.52', -1352], ['−5,00 €', -500], ['€ 1.200', 120000], ['7 €', 700], ['Gratis', null], ['3 articoli', null]]) {
    assert.equal(P.parseMoney(s), cents, s);
  }
});

test('Italian and English dates', () => {
  assert.equal(P.parseDate('Ordine effettuato il 7 settembre 2026'), '2026-09-07');
  assert.equal(P.parseDate('1° maggio 2019'), '2019-05-01');
  assert.equal(P.parseDate('07 September 2026'), '2026-09-07');
  assert.equal(P.parseDate('domani'), null);
});

test('the list returns every order on the page', () => {
  const first = P.parseList(dom(listPage(2024, 0)));
  assert.equal(first.orders.length, 10);
  assert.equal(first.count, 23);
  assert.equal(first.hasNext, true);
  assert.deepEqual(first.years, [2024, 2023, 2022]);
  assert.equal(P.parseList(dom(listPage(2024, 20))).hasNext, false);

  const parsed = P.parseList(dom(listPage(2022, 0))).orders;
  const source = orders.filter((o) => o.date.startsWith('2022'));
  parsed.forEach((o, i) => {
    assert.equal(o.id, source[i].id);
    assert.equal(o.date, source[i].date);
    assert.equal(o.cancelled, !!source[i].cancelled);
    assert.equal(o.totalCents, source[i].cancelled ? null : total(source[i]) - source[i].gift);
  });
  assert.equal(parsed[0].items[1].qty, 2);
  assert.equal(parsed[5].moreItems, true);
  assert.equal(parsed[5].items[0].title, 'Cuffie Bluetooth con cancellazione del rumore');
});

test('the details tell total, gift cards and refunds apart', () => {
  for (const o of orders) {
    const d = P.parseDetail(dom(detailPage(o.id)));
    assert.equal(d.cancelled, !!o.cancelled);
    if (o.cancelled) continue;
    assert.equal(d.totalCents, total(o) - o.gift, o.id);
    assert.equal(d.giftCents, o.gift);
    assert.equal(d.refundCents, o.refund);
    assert.deepEqual(d.items, o.items.map((i) => ({ asin: i.asin, title: i.title, qty: i.qty, unitCents: i.unit })));
  }
});

test('recognises sign-in, CAPTCHA and encrypted pages', () => {
  assert.equal(P.readPage(dom('<form name="signIn"></form>'), 'list', 'https://www.amazon.it/ap/signin').state, 'login');
  assert.equal(P.readPage(dom('<form action="/errors/validateCaptcha"></form>'), 'list', 'https://www.amazon.it/x').state, 'captcha');
  const page = P.readPage(dom(listPage(2024, 0, { encrypted: true })), 'list', 'https://www.amazon.it/x');
  assert.equal(page.state, 'waiting');
  assert.equal(page.encrypted, true);
});
