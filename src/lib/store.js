// Data in chrome.storage.local. Shared by all countries: "overrides" (corrected
// categories) and "settings". For each country: one entry per order ("o:<number>"),
// "years" (check per year), "scan" (state) and "lastScan". Italy has no prefix, because
// it was the only country up to version 0.3; the others have "de/", "uk/" and so on.
import { MARKETS, guessMarket } from './markets.js';

const ORDER = 'o:';
const SHARED = ['overrides', 'settings'];
const prefix = (market) => (market === 'it' ? '' : `${market}/`);

/** Name of a stored key as seen by one country; null if it belongs to another. */
export function localName(market, key) {
  if (SHARED.includes(key)) return key;
  const [, owner = '', name] = key.match(/^([a-z]{2}\/)?(.*)$/);
  return owner === prefix(market) ? name : null;
}

const currentMarket = (raw) => (MARKETS[raw.settings?.market] ? raw.settings.market
  : raw.lastScan || Object.keys(raw).some((k) => k.startsWith(ORDER)) ? 'it' : guessMarket(chrome.i18n.getUILanguage()));

export async function loadAll(wanted) {
  const raw = await chrome.storage.local.get(null);
  const market = wanted || currentMarket(raw);
  const own = prefix(market);
  const orders = Object.entries(raw).filter(([k]) => k.startsWith(own + ORDER)).map(([, v]) => v);
  return {
    market,
    orders,
    overrides: raw.overrides || {},
    years: raw[`${own}years`] || {},
    scan: raw[`${own}scan`] || { status: 'idle' },
    settings: raw.settings || {},
    lastScan: raw[`${own}lastScan`] || null,
  };
}

/** One value of a country, such as "scan" or "years". */
export async function load(market, name) {
  const key = prefix(market) + name;
  return (await chrome.storage.local.get(key))[key];
}

export const save = (market, values) => chrome.storage.local.set(Object.fromEntries(Object.entries(values).map(([k, v]) => [prefix(market) + k, v])));

export async function getOrders(market, ids) {
  const start = prefix(market) + ORDER;
  const raw = await chrome.storage.local.get(ids.map((id) => start + id));
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k.slice(start.length), v]));
}

export const saveOrders = (market, orders) => save(market, Object.fromEntries(orders.map((o) => [ORDER + o.id, o])));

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
    unknown: d.unknown?.length ? d.unknown : undefined,
    detail: 'ok',
    detailAt: Date.now(),
  };
}
