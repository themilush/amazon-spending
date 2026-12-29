// Data in chrome.storage.local: one entry per order ("o:<number>"), plus
// "overrides" (corrected categories), "years" (check per year), "scan" (state)
// and "settings".
const ORDER = 'o:';

export async function loadAll() {
  const raw = await chrome.storage.local.get(null);
  const orders = Object.entries(raw).filter(([k]) => k.startsWith(ORDER)).map(([, v]) => v);
  return {
    orders,
    overrides: raw.overrides || {},
    years: raw.years || {},
    scan: raw.scan || { status: 'idle' },
    settings: raw.settings || {},
    lastScan: raw.lastScan || null,
  };
}

export async function getOrders(ids) {
  const raw = await chrome.storage.local.get(ids.map((id) => ORDER + id));
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k.slice(ORDER.length), v]));
}

export const saveOrders = (orders) => chrome.storage.local.set(Object.fromEntries(orders.map((o) => [ORDER + o.id, o])));

/** Merges an order reread from the list into the saved one, keeping its details. */
export function mergeListed(old, fresh) {
  if (!old) return { ...fresh, giftCents: 0, refundCents: 0, detail: null, detailAt: null };
  const changed = old.cancelled !== fresh.cancelled || old.returnHint !== fresh.returnHint
    || (fresh.totalCents !== null && old.listCents !== undefined && old.listCents !== fresh.totalCents);
  return {
    ...old,
    date: fresh.date || old.date,
    totalCents: fresh.totalCents ?? old.totalCents,
    cancelled: fresh.cancelled,
    returnHint: fresh.returnHint,
    items: old.detail === 'ok' ? old.items : fresh.items,
    moreItems: old.detail === 'ok' ? false : fresh.moreItems,
    detail: changed ? null : old.detail,
  };
}

export function mergeDetail(order, d) {
  return {
    ...order,
    listCents: order.totalCents ?? undefined,
    totalCents: order.totalCents ?? d.totalCents,
    giftCents: d.giftCents,
    refundCents: d.refundCents,
    cancelled: d.cancelled,
    returnHint: order.returnHint || d.returnHint,
    items: d.items.length ? d.items : order.items,
    moreItems: d.items.length ? false : order.moreItems,
    detail: 'ok',
    detailAt: Date.now(),
  };
}
