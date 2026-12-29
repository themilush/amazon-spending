// Reads Amazon order pages. It is injected into the tab, so it is a classic script
// without imports. It exposes globalThis.AmzParser.
(() => {
  if (globalThis.AmzParser) return;

  // Every Amazon site can be shown in several languages, so all of them are always known.
  // Written without accents: see plain().
  const LANGUAGES = ['it', 'en', 'de', 'es', 'fr'];
  const MONTHS = {};
  for (const names of [
    'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre',
    'january february march april may june july august september october november december',
    'januar februar marz april mai juni juli august september oktober november dezember',
    'janner', // Austria
    'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre',
    'janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre',
  ]) names.split(' ').forEach((name, i) => { MONTHS[name] = i + 1; });
  const US_DATE = new RegExp(`(${Object.keys(MONTHS).join('|')})\\s+(\\d{1,2}),?\\s+(\\d{4})`);
  const ORDER_ID = /(?:^|[^A-Z0-9-])([A-Z0-9]{3}-\d{7}-\d{7})(?![\d-])/;
  const SYMBOLS = { EUR: '€|EUR', GBP: '£|GBP', USD: 'US\\$|USD\\s*\\$?|\\$' };
  const CANCELLED = /annullat|cancellat|cancell?ed|storniert|annulliert|cancelad|\bannulee?s?\b/i;
  const RETURNED = new RegExp(`\\b(?:${[
    'reso|resi|restituit\\w*|rimbors\\w*', 'refund\\w*|returned|return (?:complete|received|started)',
    'rucksendung|zuruckgesendet|zuruckgegeben|(?:ruck)?erstatt\\w*', 'devuelt\\w*|devolucion|reembols\\w*', 'retour|retourn\\w*|rembours\\w*',
  ].join('|')})\\b`, 'i');

  // Rows of an order's summary, in all languages. The order of the checks matters.
  const ROW = {
    refund: /rimbors|refund|erstatt|reembols|rembours/,
    gift: /buon[oi] regalo|carta regalo|gift card|geschenk(?:gutschein|karte)|(?:cheque|tarjeta)s?(?: de)? regalo|(?:cheque|carte|bon)s?[- ]cadeau/,
    total: /totale|total|summe|gesamtbetrag|endbetrag/,
    partial: /sub-?total|parziale|esclus|before|prima dell|zwischensumme|ohne|antes de|no incluid|\bsin\b|sous-total|\bhors\b|\bht\b|\bavant\b/,
    grand: /grand total|totale (?:ordine|complessivo|generale|finale)|importo totale|total for this order|order total|gesamtsumme|gesamtbetrag|endbetrag|bestellsumme|importe total|total (?:general|del pedido|de este pedido)|montant total|total de la commande/,
    other: new RegExp(['articol|item|artikel|producto|article', 'spedizion|consegna|imballag|shipping|postage|delivery|packing|handling|versand|verpackung|liefer|envio|gastos|livraison|expedition|emballage',
      '\\biva\\b|i\\.v\\.a|\\bvat\\b|\\btax|impost|mwst|\\bust\\b|steuer|impuesto|\\btva\\b|taxe|import fee|raee', 'scont|promo|risparm|coupon|discount|saving|points|rabatt|aktion|ersparnis|sparabo|punkte|descuento|ahorr|cupon|puntos|reduction|remise|economi',
      'confezione regalo|gift wrap|geschenkverpackung|papel de regalo|emballage cadeau'].join('|')),
  };

  let money;
  let spacedThousands = false;

  /** Adapts to the site (currency) and to the language of the page. */
  function configure(url = '', lang = '') {
    const site = /amazon\.(co\.uk|com)(?:[/:]|$)/.exec(url)?.[1];
    const symbol = `(?:${SYMBOLS[site === 'co.uk' ? 'GBP' : site === 'com' ? 'USD' : 'EUR']})`;
    // French separates thousands with a space: 1 234,56 €.
    spacedThousands = lang.startsWith('fr');
    const digits = spacedThousands ? '(?:(?<!\\d)\\d{1,3}(?: \\d{3})+(?:,\\d{1,2})?|\\d[\\d.,]*)' : '\\d[\\d.,]*';
    money = new RegExp(`[-−–]?\\s*${symbol}\\s*[-−–]?\\s*${digits}|[-−–]?\\s*${digits}\\s*${symbol}`, 'i');
  }
  configure();
  const PRODUCT_LINK = 'a[href*="/dp/"], a[href*="/gp/product/"]';

  const clean = (s) => (s || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim();
  /** Lower case without accents, to compare words in every language. */
  const plain = (s) => clean(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const text = (el) => {
    if (!el) return '';
    const copy = el.cloneNode(true);
    copy.querySelectorAll('script, style').forEach((n) => n.remove());
    return clean(copy.textContent);
  };

  /** First amount in the text, in signed cents; null if there is none. */
  function parseMoney(str) {
    const match = clean(str).match(money);
    if (!match) return null;
    const negative = /[-−–]/.test(match[0]);
    const digits = match[0].replace(/[^\d.,]/g, '').replace(/[.,]+$/, '');
    const parts = digits.match(/^(.*?)(?:[.,](\d{1,2}))?$/);
    const whole = Number(parts[1].replace(/[.,]/g, '') || 0);
    const cents = whole * 100 + Number((parts[2] || '').padEnd(2, '0') || 0);
    return negative ? -cents : cents;
  }

  /** First date in the text as YYYY-MM-DD. */
  function parseDate(str) {
    const s = plain(str);
    const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${d.padStart(2, '0')}`;
    // 7 settembre 2026, 7. September 2026, 7 de septiembre de 2026, 1er mars 2026
    for (const [, d, m, y] of s.matchAll(/(\d{1,2})(?:°|º|\.|er)?\s+(?:de\s+)?([a-z]+)\s+(?:de\s+)?(\d{4})/g)) if (MONTHS[m]) return iso(y, MONTHS[m], d);
    // September 7, 2026. The label before it may have no space: "Order placedSeptember 7, 2026".
    const us = s.match(US_DATE);
    return us && iso(us[3], MONTHS[us[1]], us[2]);
  }

  function asinOf(href) {
    const m = (href || '').match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?=[/?]|$)/);
    return m ? m[1] : null;
  }

  function statuses(root) {
    const found = [];
    for (const box of root.querySelectorAll('.delivery-box, .shipment, .js-shipment-info-container')) {
      const el = box.querySelector('.yohtmlc-shipment-status-primaryText, .delivery-box__primary-text') || box.querySelector('.a-text-bold');
      const value = text(el);
      if (value) found.push(value);
    }
    if (!found.length) {
      const value = text(root.querySelector('.yohtmlc-shipment-status-primaryText'));
      if (value) found.push(value);
    }
    return found;
  }

  function listItems(card) {
    const items = new Map();
    for (const link of card.querySelectorAll(PRODUCT_LINK)) {
      const asin = asinOf(link.getAttribute('href'));
      if (!asin) continue;
      const item = items.get(asin) || { asin, title: '', alt: '', qty: 1, unitCents: null };
      const label = text(link);
      if (label.length > item.title.length) item.title = label;
      item.alt = item.alt || clean(link.querySelector('img')?.alt);
      const box = link.closest('.item-box, .yo-enhanced-flex-card, .yo-enhanced-card, .yo-enhanced-grid-cell, .a-fixed-left-grid');
      const qty = parseInt(text(box?.querySelector('.item-view-qty, .product-image__qty, .od-item-view-qty')), 10);
      if (qty > 0) item.qty = qty;
      items.set(asin, item);
    }
    return [...items.values()].map(({ alt, ...item }) => ({ ...item, title: item.title || alt }));
  }

  function parseCard(card) {
    const header = card.querySelector('.order-header, .order-info') || card;
    const headerText = text(header);
    const id = (text(card.querySelector('.yohtmlc-order-id')).match(ORDER_ID) || headerText.match(ORDER_ID) || [])[1];
    if (!id) return null;
    const states = statuses(card);
    return {
      id,
      date: parseDate(headerText),
      totalCents: parseMoney(headerText),
      cancelled: states.length > 0 && states.every((s) => CANCELLED.test(plain(s))),
      returnHint: states.some((s) => RETURNED.test(plain(s))),
      items: listItems(card),
      moreItems: !!card.querySelector('.and-more-message-box'),
    };
  }

  function parseList(doc) {
    const outer = [...doc.querySelectorAll('.order-card, .order')].filter((c) => !c.parentElement?.closest('.order-card, .order'));
    const orders = outer.map(parseCard).filter(Boolean);
    const countText = text(doc.querySelector('.num-orders')) || text(doc.querySelector('.time-filter__label b'));
    const count = (spacedThousands ? countText.replace(/(\d) (?=\d{3}\b)/g, '$1') : countText).match(/[\d.,]+/);
    const next = doc.querySelector('.a-pagination li.a-last');
    return {
      orders,
      unreadable: outer.length - orders.length,
      count: count ? Number(count[0].replace(/[.,]/g, '')) : null,
      hasNext: !!next && !next.classList.contains('a-disabled') && !!next.querySelector('a'),
      years: [...doc.querySelectorAll('#time-filter option, [name="timeFilter"] option, [name="orderFilter"] option')]
        .map((o) => (o.getAttribute('value') || '').match(/^year-(\d{4})$/)?.[1])
        .filter(Boolean).map(Number).filter((y, i, all) => all.indexOf(y) === i),
      hasFilter: !!doc.querySelector('#time-filter, [name="timeFilter"], [name="orderFilter"]'),
    };
  }

  function parseSummary(doc) {
    const root = doc.querySelector('[data-component="chargeSummary"]') || doc.querySelector('#od-subtotals, [data-component="orderSubtotals"]');
    const summary = { totalCents: null, giftCents: 0, refundCents: 0, hasRows: false, unknown: [] };
    if (!root) return summary;
    let rows = [...root.querySelectorAll('.od-line-item-row')];
    if (!rows.length) rows = [...root.querySelectorAll('.a-row')].filter((r) => !r.querySelector('.a-row'));
    let grand = null;
    let last = null;
    for (const row of rows) {
      const full = text(row);
      const cents = parseMoney(full);
      if (cents === null) continue;
      summary.hasRows = true;
      const label = plain(full);
      if (ROW.refund.test(label)) {
        // If there is a refund total row, that one counts, not the sum.
        const value = Math.abs(cents);
        summary.refundCents = /total|summe|gesamt/.test(label) ? value : Math.max(summary.refundCents, value);
      } else if (ROW.gift.test(label)) {
        summary.giftCents += Math.abs(cents);
      } else if ((ROW.total.test(label) || ROW.grand.test(label)) && !ROW.partial.test(label)) {
        last = cents;
        if (ROW.grand.test(label)) grand = cents;
      } else if (cents !== 0 && !ROW.partial.test(label) && !ROW.other.test(label)) {
        // It could be a refund or a gift card under another name: better to say so.
        summary.unknown.push(clean(full.replace(money, '')).replace(/\s*:$/, ''));
      }
    }
    summary.totalCents = grand ?? last;
    return summary;
  }

  function detailItems(doc) {
    const items = new Map();
    const boxes = doc.querySelectorAll('[data-component="purchasedItems"]');
    const cells = [];
    for (const box of boxes) {
      const grids = [...box.querySelectorAll('.a-fixed-left-grid')].filter((g) => g.querySelector('[data-component="itemTitle"]'));
      cells.push(...(grids.length ? grids : [box]));
    }
    if (!cells.length) {
      doc.querySelectorAll('#orderDetails .yohtmlc-item, #ordersContainer .yohtmlc-item').forEach((el) => cells.push(el.closest('.a-fixed-left-grid') || el));
    }
    for (const cell of cells) {
      const titleEl = cell.querySelector('[data-component="itemTitle"]') || cell.querySelector('.yohtmlc-product-title') || cell.querySelector('.yohtmlc-item a');
      const title = text(titleEl);
      const link = titleEl?.querySelector('a') || titleEl?.closest('a') || cell.querySelector(PRODUCT_LINK);
      const asin = asinOf(link?.getAttribute('href'));
      if (!title && !asin) continue;
      const priceEl = cell.querySelector('[data-component="unitPrice"] .a-offscreen') || cell.querySelector('[data-component="unitPrice"]') || cell.querySelector('.a-color-price');
      const unitCents = parseMoney(text(priceEl));
      const qty = parseInt(text(cell.querySelector('.od-item-view-qty, .item-view-qty, .product-image__qty')), 10) || 1;
      // A cancelled item must not receive a share of the spending.
      const status = [...(cell.closest('.a-box')?.querySelectorAll('.od-status-message') || [])].map(text).find(Boolean) || '';
      if (CANCELLED.test(plain(status))) continue;
      const key = `${asin || title}|${unitCents}`;
      const known = items.get(key);
      if (known) known.qty += qty;
      else items.set(key, { asin, title, qty, unitCents });
    }
    return [...items.values()];
  }

  function parseDetail(doc) {
    const summary = parseSummary(doc);
    const states = [...doc.querySelectorAll('.od-status-message, .a-alert-heading')].map(text).filter(Boolean);
    const items = detailItems(doc);
    const paid = (summary.totalCents || 0) + summary.giftCents;
    return {
      ...summary,
      items,
      cancelled: states.some((s) => CANCELLED.test(plain(s))) && items.length === 0 && paid === 0,
      returnHint: states.some((s) => RETURNED.test(plain(s))),
    };
  }

  /** State of the page open in the tab, polled by the scan. */
  function readPage(doc, kind, url) {
    const lang = (doc.documentElement.lang || '').toLowerCase();
    configure(url, lang);
    if (/\/ap\/(?:signin|cvf|mfa|challenge)/.test(url) || doc.querySelector('form[name="signIn"], #ap_email, #ap_password')) return { state: 'login' };
    if (doc.querySelector('form[action*="validateCaptcha"], #captchacharacters, #aa-challenge-whole-page-iframe')) return { state: 'captcha' };
    const complete = doc.readyState === 'complete';
    // In another language words such as "refund" would be missed without anyone noticing.
    if (complete && lang && !LANGUAGES.includes(lang.slice(0, 2))) return { state: 'language', lang };
    const encrypted = !!doc.querySelector('.csd-encrypted-sensitive');
    if (kind === 'list') {
      const data = parseList(doc);
      const ready = complete && data.orders.length > 0 && data.unreadable === 0;
      return { state: ready ? 'ready' : 'waiting', complete, encrypted, data };
    }
    const data = parseDetail(doc);
    const ready = complete && (data.cancelled || (data.hasRows && data.items.length > 0));
    return { state: ready ? 'ready' : 'waiting', complete, encrypted, data };
  }

  globalThis.AmzParser = { configure, parseMoney, parseDate, asinOf, parseList, parseDetail, readPage };
})();
