// Reads Amazon order pages. It is injected into the tab, so it is a classic script
// without imports. It exposes globalThis.AmzParser.
(() => {
  if (globalThis.AmzParser) return;

  const MONTHS = {
    gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6,
    luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12,
    january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
    july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  };
  const ORDER_ID = /(?:^|[^A-Z0-9-])([A-Z0-9]{3}-\d{7}-\d{7})(?![\d-])/;
  const MONEY = /[-−–]?\s*(?:€|EUR)\s*[-−–]?\s*\d[\d.,]*|[-−–]?\s*\d[\d.,]*\s*(?:€|EUR)/i;
  const CANCELLED = /annullat|cancellat|cancell?ed/i;
  const RETURNED = /\b(?:reso|resi|restituit\w*|rimbors\w*|refund\w*|returned)\b/i;
  const PRODUCT_LINK = 'a[href*="/dp/"], a[href*="/gp/product/"]';

  const clean = (s) => (s || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim();
  const text = (el) => {
    if (!el) return '';
    const copy = el.cloneNode(true);
    copy.querySelectorAll('script, style').forEach((n) => n.remove());
    return clean(copy.textContent);
  };

  /** First amount in the text, in signed cents; null if there is none. */
  function parseMoney(str) {
    const match = clean(str).match(MONEY);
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
    const m = clean(str).toLowerCase().match(/(\d{1,2})(?:°|º)?\s+([a-z]+)\s+(\d{4})/);
    if (!m || !MONTHS[m[2]]) return null;
    return `${m[3]}-${String(MONTHS[m[2]]).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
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
      cancelled: states.length > 0 && states.every((s) => CANCELLED.test(s)),
      returnHint: states.some((s) => RETURNED.test(s)),
      items: listItems(card),
      moreItems: !!card.querySelector('.and-more-message-box'),
    };
  }

  function parseList(doc) {
    const outer = [...doc.querySelectorAll('.order-card, .order')].filter((c) => !c.parentElement?.closest('.order-card, .order'));
    const orders = outer.map(parseCard).filter(Boolean);
    const countText = text(doc.querySelector('.num-orders')) || text(doc.querySelector('.time-filter__label b'));
    const count = countText.match(/[\d.,]+/);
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
    const summary = { totalCents: null, giftCents: 0, refundCents: 0, hasRows: false };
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
      const label = full.toLowerCase();
      if (/rimbors|refund/.test(label)) {
        // If there is a refund total row, that one counts, not the sum.
        const value = Math.abs(cents);
        summary.refundCents = /total/.test(label) ? value : Math.max(summary.refundCents, value);
      } else if (/buon[oi] regalo|gift card/.test(label)) {
        summary.giftCents += Math.abs(cents);
      } else if (/totale|total/.test(label) && !/sub-?total|parziale|esclus|before|prima dell/.test(label)) {
        last = cents;
        if (/grand total|totale (?:ordine|complessivo|generale|finale)|importo totale|total for this order/.test(label)) grand = cents;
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
      if (CANCELLED.test(status)) continue;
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
      cancelled: states.some((s) => CANCELLED.test(s)) && items.length === 0 && paid === 0,
      returnHint: states.some((s) => RETURNED.test(s)),
    };
  }

  /** State of the page open in the tab, polled by the scan. */
  function readPage(doc, kind, url) {
    if (/\/ap\/(?:signin|cvf|mfa|challenge)/.test(url) || doc.querySelector('form[name="signIn"], #ap_email, #ap_password')) return { state: 'login' };
    if (doc.querySelector('form[action*="validateCaptcha"], #captchacharacters, #aa-challenge-whole-page-iframe')) return { state: 'captcha' };
    const complete = doc.readyState === 'complete';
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

  globalThis.AmzParser = { parseMoney, parseDate, asinOf, parseList, parseDetail, readPage };
})();
