// Spending calculations. All amounts are whole cents.
import { categoryOf, productKey } from './categories.js';
import { t } from './i18n.js';

/** Splits an amount by weight without losing a cent. */
export function split(cents, weights) {
  if (!weights.length) return [];
  const sum = weights.reduce((a, b) => a + b, 0);
  const w = sum > 0 ? weights : weights.map(() => 1);
  const total = sum > 0 ? sum : weights.length;
  const raw = w.map((x) => (cents * x) / total);
  const out = raw.map(Math.floor);
  let rest = cents - out.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => [x - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let i = 0; rest > 0; i++, rest--) out[order[i % order.length][1]]++;
  return out;
}

export const isDigital = (id) => id.startsWith('D');

/** Turns orders into lines, one per item, that add up to the actual spending. */
export function toLines(orders, overrides = {}, { includeGift = true, lang = 'it' } = {}) {
  const lines = [];
  for (const order of orders) {
    if (order.cancelled || isDigital(order.id)) continue;
    const gross = Math.max(0, (order.totalCents ?? 0) + (includeGift ? order.giftCents || 0 : 0));
    const refund = Math.min(gross, order.refundCents || 0);
    const known = order.items.length > 0;
    const items = known ? order.items : [{ asin: null, title: t('unreadableItems'), qty: 1, unitCents: null }];
    const priced = items.every((i) => i.unitCents !== null && i.unitCents !== undefined);
    const weights = items.map((i) => (priced ? i.unitCents * i.qty : i.qty));
    const grossParts = split(gross, weights);

    // A refund equal to the price of a single item is the return of that item.
    let refundParts = split(refund, grossParts);
    if (priced && refund > 0) {
      const matches = items.map((_, i) => i).filter((i) => Math.abs(weights[i] - refund) <= 1 || Math.abs(grossParts[i] - refund) <= 1);
      if (matches.length === 1 && grossParts[matches[0]] >= refund) {
        refundParts = items.map((_, i) => (i === matches[0] ? refund : 0));
      }
    }
    // Rounded proportional shares: never above the gross amount of the line.
    items.forEach((item, i) => {
      const { category, manual } = categoryOf(item, overrides, lang);
      lines.push({
        orderId: order.id, date: order.date, year: order.date ? Number(order.date.slice(0, 4)) : null,
        asin: item.asin, title: item.title || t('untitled'), qty: item.qty, key: productKey(item), known,
        category, manual,
        grossCents: grossParts[i], refundCents: refundParts[i], netCents: grossParts[i] - refundParts[i],
        estimated: (items.length > 1 && !priced) || !!order.moreItems,
      });
    });
  }
  return lines.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.orderId.localeCompare(b.orderId));
}

export function summarize(lines) {
  const sum = { grossCents: 0, refundCents: 0, netCents: 0, orders: 0, byCategory: {} };
  const ids = new Set();
  for (const l of lines) {
    sum.grossCents += l.grossCents;
    sum.refundCents += l.refundCents;
    sum.netCents += l.netCents;
    ids.add(l.orderId);
    sum.byCategory[l.category] = (sum.byCategory[l.category] || 0) + l.netCents;
  }
  sum.orders = ids.size;
  return sum;
}

/** Summary per year, most recent first, including empty years in between. */
export function byYear(lines) {
  const groups = new Map();
  for (const l of lines) {
    if (l.year === null) continue;
    if (!groups.has(l.year)) groups.set(l.year, []);
    groups.get(l.year).push(l);
  }
  if (!groups.size) return [];
  const years = [...groups.keys()];
  const out = [];
  for (let y = Math.max(...years); y >= Math.min(...years); y--) out.push({ year: y, ...summarize(groups.get(y) || []) });
  return out;
}

/** Things that can make the total inaccurate, to be shown rather than hidden. */
export function quality(orders) {
  const physical = orders.filter((o) => !o.cancelled && !isDigital(o.id));
  const unknown = physical.filter((o) => o.unknown?.length);
  return {
    unknownRows: { orders: unknown.length, labels: [...new Set(unknown.flatMap((o) => o.unknown))] },
    pendingDetail: physical.filter((o) => !o.detail).length,
    unavailable: physical.filter((o) => o.detail === 'unavailable').length,
    missingTotal: physical.filter((o) => o.totalCents === null).length,
    missingDate: physical.filter((o) => !o.date).length,
    returnWithoutRefund: physical.filter((o) => o.returnHint && o.detail === 'ok' && !o.refundCents),
  };
}
