// Order scan. It uses an ordinary Amazon tab, and so the session that is already
// open: pages are loaded one at a time, with a pause in between, and read by
// src/parser.js. It runs in the service worker, so it goes on even if the summary
// page is closed.
import { t, tn } from './lib/i18n.js';
import { MARKETS, siteOf } from './lib/markets.js';
import { getOrders, load, loadAll, mergeDetail, mergeListed, save, saveOrders } from './lib/store.js';
import { isDigital } from './lib/totals.js';

const PAGE_SIZE = 10;
const RECENT_DAYS = 90; // A refund can still arrive within this period.
const MAX_FAILED_DETAILS = 5;

let running = false;
let market = 'it'; // Country being scanned: one at a time.
let stopRequested = false;

class Stop extends Error {}
class ScanError extends Error {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const host = () => `https://${MARKETS[market].host}`;
const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

chrome.action.onClicked.addListener(openDashboard);

async function openDashboard() {
  const [open] = await chrome.runtime.getContexts({ contextTypes: ['TAB'] });
  if (open) {
    await chrome.tabs.update(open.tabId, { active: true });
    await chrome.windows.update(open.windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/index.html') });
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.type === 'start') {
    if (!running && MARKETS[msg.market]) {
      market = msg.market;
      run(msg.mode);
    }
    reply({ ok: true });
  } else if (msg.type === 'stop') {
    stopRequested = true;
    if (!running && MARKETS[msg.market]) market = msg.market;
    if (!running) patchScan({ status: 'paused', message: t('scanPaused') });
    reply({ ok: true });
  } else if (msg.type === 'ping') {
    reply({ running });
  }
});

async function patchScan(patch) {
  const next = { ...await load(market, 'scan'), ...patch };
  await save(market, { scan: next });
  return next;
}

/** mode: "update" (new and recent), "full" (everything again), "resume" (continue). */
async function run(mode) {
  running = true;
  stopRequested = false;
  const session = { tabId: null };
  try {
    const { scan, settings, lastScan } = await loadAll(market);
    session.delay = settings.delayMs ?? 1500;
    session.timeout = settings.timeoutMs ?? 30000;
    const resume = mode === 'resume' && scan.cursor;
    const scanMode = resume ? scan.mode : mode;
    // An update only rereads the years where something may have changed.
    const since = resume ? scan.since : mode === 'update' && lastScan
      ? Math.min(Number(daysAgo(RECENT_DAYS).slice(0, 4)), new Date(lastScan).getFullYear()) : null;
    const cursor = resume ? scan.cursor : { phase: 'list', years: null, yearIndex: 0, startIndex: 0 };
    await save(market, {
      scan: { status: 'running', since, mode: scanMode, cursor, message: t('scanOpening'), startedAt: Date.now() },
    });

    if (cursor.phase === 'list') {
      await scanLists(session, cursor, since);
      await requeue(scanMode);
      await patchScan({ cursor: { ...cursor, phase: 'detail' } });
    }
    const failed = await scanDetails(session);

    await save(market, { lastScan: Date.now() });
    await patchScan({ status: 'done', cursor: null, message: failed ? tn('scanDoneMissing', failed) : t('scanDone') });
    if (session.tabId) await chrome.tabs.remove(session.tabId).catch(() => {});
  } catch (e) {
    if (e instanceof Stop) {
      await patchScan({ status: 'paused', message: t('scanPaused') });
      if (session.tabId) await chrome.tabs.remove(session.tabId).catch(() => {});
    } else {
      console.error(e);
      await patchScan({ status: 'error', message: e instanceof ScanError ? e.message : t('errorUnexpected', e.message) });
    }
  } finally {
    running = false;
  }
}

async function scanLists(session, cursor, sinceYear) {
  if (!cursor.years) {
    const thisYear = new Date().getFullYear();
    const page = await readPage(session, listUrl(thisYear, 0), 'list', t('scanYears'));
    const years = page.data.years.length ? page.data.years : [thisYear];
    cursor.years = years.filter((y) => !sinceYear || y >= sinceYear).sort((a, b) => b - a);
    await patchScan({ cursor });
  }
  for (; cursor.yearIndex < cursor.years.length; cursor.yearIndex++, cursor.startIndex = 0) {
    const year = cursor.years[cursor.yearIndex];
    let stats = cursor.startIndex && cursor.stats ? cursor.stats : { count: null, read: 0, digital: 0 };
    for (;;) {
      const page = await readPage(session, listUrl(year, cursor.startIndex), 'list',
        stats.count === null ? t('scanYearStart', year) : t('scanYearProgress', year, stats.read, stats.count));
      const { orders, count, hasNext } = page.data;
      stats = { count: count ?? stats.count, read: stats.read + orders.length, digital: stats.digital + orders.filter((o) => isDigital(o.id)).length };

      const physical = orders.filter((o) => !isDigital(o.id));
      const old = await getOrders(market, physical.map((o) => o.id));
      await saveOrders(market, physical.map((o) => mergeListed(old[o.id], o)));

      const more = orders.length > 0 && (hasNext || (stats.count !== null && cursor.startIndex + PAGE_SIZE < stats.count));
      if (!more) break;
      cursor.startIndex += PAGE_SIZE;
      cursor.stats = stats;
      await patchScan({ cursor });
    }
    await save(market, { years: { ...await load(market, 'years'), [year]: { ...stats, at: Date.now() } } });
    cursor.stats = null;
    await patchScan({ cursor: { ...cursor, yearIndex: cursor.yearIndex + 1, startIndex: 0 } });
  }
}

/** Queues the orders to reread: all of them, or only those that can still be refunded. */
async function requeue(mode) {
  const { orders } = await loadAll(market);
  const limit = daysAgo(RECENT_DAYS);
  const again = orders.filter((o) => o.detail && (mode === 'full' || o.detail === 'unavailable' || (o.date || '') >= limit));
  if (again.length) await saveOrders(market, again.map((o) => ({ ...o, detail: null })));
}

async function scanDetails(session) {
  const { orders } = await loadAll(market);
  const queue = orders.filter((o) => !o.detail && !o.cancelled).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  let failed = 0;
  let inARow = [];
  for (let i = 0; i < queue.length; i++) {
    const order = queue[i];
    await patchScan({ progress: { done: i, total: queue.length } });
    const url = `${host()}/your-orders/order-details?orderID=${order.id}`;
    const page = await readPage(session, url, 'detail', t('scanDetails', i + 1, queue.length));
    // An order read halfway (total but no items) is still useful for refunds.
    const usable = page.state === 'ready' || page.data?.hasRows;
    await saveOrders(market, [usable ? mergeDetail(order, page.data) : { ...order, detail: 'unavailable', detailAt: Date.now() }]);
    failed += usable ? 0 : 1;
    inARow = usable ? [] : [...inARow, order];
    if (inARow.length >= MAX_FAILED_DETAILS) {
      await saveOrders(market, inARow); // They stay queued: Resume reads them again.
      throw new ScanError(t('errorDetails', MAX_FAILED_DETAILS));
    }
  }
  await patchScan({ progress: null });
  return failed;
}

const listUrl = (year, startIndex) => `${host()}/your-orders/orders?timeFilter=year-${year}&startIndex=${startIndex}`;

/** Opens an address in the working tab and waits until the page can be read. */
async function readPage(session, url, kind, message) {
  if (stopRequested) throw new Stop();
  await patchScan({ status: 'running', message, heartbeat: Date.now() });
  let last = null;
  // Second attempt: the version of the page Amazon serves without in-browser encryption.
  for (const target of [url, `${url}&disableCsd=no-js`]) {
    await navigate(session, target);
    last = await waitReadable(session, kind, target);
    if (last.state === 'ready' || (kind === 'list' && last.data?.hasFilter && last.data.count === 0)) return last;
  }
  if (kind === 'list') {
    const d = last.data;
    if (d?.unreadable) throw new ScanError(t('errorUnreadable'));
    // No orders: normal for an empty year, a problem if Amazon reports some.
    if (d?.hasFilter && !d.count) return last;
    throw new ScanError(d?.count ? t('errorEmptyPage', d.count) : t('errorNotLoaded'));
  }
  return last;
}

async function navigate(session, url) {
  if (session.tabId === null) {
    const tab = await chrome.tabs.create({ url, active: false });
    session.tabId = tab.id;
    return;
  }
  await sleep(session.delay * (0.8 + Math.random() * 0.6));
  if (stopRequested) throw new Stop();
  // Marks the current document, so it is not read instead of the new one.
  await inject(session, () => { globalThis.__orderPageRead = true; });
  await chrome.tabs.update(session.tabId, { url }).catch(() => { throw new ScanError(t('errorTabClosed')); });
}

async function waitReadable(session, kind, url) {
  let deadline = Date.now() + session.timeout;
  let emptySince = null;
  let last = { state: 'waiting', data: null };
  let asked = false;
  while (Date.now() < deadline) {
    if (stopRequested) throw new Stop();
    await sleep(300);
    const page = await probe(session, kind);
    if (!page) continue;
    if (page.state === 'language') {
      const name = new Intl.DisplayNames([t('locale')], { type: 'language' }).of(page.lang.slice(0, 2));
      throw new ScanError(t('errorLanguage', siteOf(market), name));
    }
    if (page.state === 'login' || page.state === 'captcha') {
      // Sign-in and security checks are always completed by the person, in the Amazon tab.
      if (!asked) {
        asked = true;
        await chrome.tabs.update(session.tabId, { active: true }).catch(() => {});
        await patchScan({
          status: 'waiting',
          message: t(page.state === 'login' ? 'waitLogin' : 'waitCaptcha'),
        });
      }
      await patchScan({ heartbeat: Date.now() });
      await sleep(1000);
      deadline = Date.now() + session.timeout;
      continue;
    }
    if (asked) {
      // After sign-in Amazon may lead elsewhere: go back to the requested page.
      asked = false;
      await patchScan({ status: 'running' });
      await navigate(session, url);
      deadline = Date.now() + session.timeout;
      continue;
    }
    last = page;
    if (page.state === 'ready') return page;
    // Loaded but empty: no point in waiting the full time, unless it is being decrypted.
    if (page.complete && !page.encrypted) {
      emptySince ??= Date.now();
      if (Date.now() - emptySince > Math.min(5000, session.timeout / 3)) return page;
    } else emptySince = null;
  }
  return last;
}

/** Reads the page; null if it is still the old one or is changing. */
async function probe(session, kind) {
  try {
    if (await inject(session, () => globalThis.__orderPageRead === true)) return null;
    await chrome.scripting.executeScript({ target: { tabId: session.tabId }, files: ['src/parser.js'] });
    return await inject(session, (k) => globalThis.AmzParser.readPage(document, k, location.href), [kind]);
  } catch (e) {
    if (e instanceof ScanError) throw e;
    return null; // Navigation in progress: try again on the next round.
  }
}

async function inject(session, func, args = []) {
  try {
    const [res] = await chrome.scripting.executeScript({ target: { tabId: session.tabId }, func, args });
    return res?.result;
  } catch (e) {
    const alive = await chrome.tabs.get(session.tabId).catch(() => null);
    if (!alive) throw new ScanError(t('errorTabClosed'));
    if (/Cannot access|showing error page/i.test(e.message)) return undefined;
    throw e;
  }
}
