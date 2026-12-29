import { CATEGORIES, FALLBACK } from '../src/lib/categories.js';
import { linesCsv, yearsCsv } from '../src/lib/csv.js';
import { categoryLabel, t, tn } from '../src/lib/i18n.js';
import { MARKETS, siteOf } from '../src/lib/markets.js';
import { loadAll, localName } from '../src/lib/store.js';
import { byYear, quality, summarize, toLines } from '../src/lib/totals.js';

const $ = (id) => document.getElementById(id);
const PAGE = 60;
const STALE_MS = 90_000;
const LOCALE = t('locale');

const currencies = Object.fromEntries(Object.values(MARKETS).map(({ currency }) => [currency, new Intl.NumberFormat(LOCALE, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', useGrouping: 'always' })]));
const num = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0, useGrouping: 'always' });
const pct = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 1 });
const monthYear = new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayMonth = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', timeZone: 'UTC' });
const money = (c) => currencies[MARKETS[data.market].currency].format(c / 100);
const round = (c) => num.format(Math.round(c / 100));
const capital = (text) => text[0].toUpperCase() + text.slice(1);

document.documentElement.lang = LOCALE.slice(0, 2);
for (const node of document.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t);
for (const node of document.querySelectorAll('[data-t-label]')) {
  node.setAttribute('aria-label', t(node.dataset.tLabel));
  if (node.type === 'search') node.placeholder = t(node.dataset.tLabel);
}

let data = null;
let lines = [];
let years = [];
let stopping = false;
let refused = false;
const view = { year: null, cat: null, search: '', shown: PAGE };

/** Creates an element; text always goes through text nodes, never through HTML. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k in node) node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.filter((c) => c !== null && c !== undefined));
  return node;
}

const inScope = (l) => (view.year === null || l.year === view.year) && (view.cat === null || l.category === view.cat);
const scope = () => lines.filter(inScope);

async function refresh() {
  data = await loadAll();
  recompute();
}

/** Recalculates everything from the data in memory and redraws. */
function recompute() {
  $('market').value = data.market;
  $('gift').checked = data.settings.includeGift !== false;
  lines = toLines(data.orders, data.overrides, { includeGift: $('gift').checked, lang: MARKETS[data.market].lang });
  years = byYear(lines);
  if (view.year !== null && !years.some((y) => y.year === view.year)) view.year = null;
  renderStatus();
  if (data.orders.length) render();
}

function render() {
  renderLead();
  renderNotes();
  renderMatrix();
  renderItems();
}

// ---------- Scan status

function renderStatus() {
  const { scan } = data;
  const busy = ['running', 'waiting'].includes(scan.status);
  const silent = busy && Date.now() - (scan.heartbeat || scan.startedAt || 0) > STALE_MS;
  const active = busy && !silent;
  const resume = !active && !!scan.cursor;
  const any = data.orders.length > 0;
  if (!active) stopping = false;

  const act = $('act');
  act.dataset.mode = active ? 'stop' : resume ? 'resume' : 'update';
  for (const s of act.children) {
    s.classList.toggle('now', s.dataset.is === act.dataset.mode);
    s.setAttribute('aria-hidden', String(s.dataset.is !== act.dataset.mode));
  }
  act.disabled = stopping;
  $('market').disabled = active; // One country is read at a time.
  act.hidden = !any && !active;
  for (const m of document.querySelectorAll('.menu')) m.hidden = !any;

  $('when').textContent = active && scan.status === 'running' ? (stopping ? t('stopping') : scan.message)
    : scan.status === 'paused' ? scan.message
      : any && data.lastScan && !busy && scan.status !== 'error' ? t('updated', when(data.lastScan)) : '';
  $('progress').hidden = !(active && scan.progress?.total);
  if (scan.progress?.total) { $('progress').max = scan.progress.total; $('progress').value = scan.progress.done; }

  // The box appears only when the person has to do something.
  const alarm = refused ? t('needPermission', siteOf(data.market)) : silent ? t('interrupted')
    : ['waiting', 'error'].includes(scan.status) ? scan.message : '';
  $('alarm').hidden = !alarm;
  if ($('alarm').textContent !== alarm) $('alarm').textContent = alarm;

  $('content').hidden = !any;
  $('empty').hidden = any;
  $('empty-title').textContent = t(active ? 'readingTitle' : 'emptyTitle');
  $('empty-text').textContent = active ? t('readingText') : t('emptyText', siteOf(data.market));
  $('begin').hidden = active;
  $('begin').textContent = t(resume ? 'resume' : 'begin');

  $('rescan').disabled = $('wipe').disabled = active || !any;
  $('csv-lines').disabled = $('csv-years').disabled = !lines.length;
}

function when(ts) {
  const d = new Date(ts);
  const time = d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(ts).setHours(0, 0, 0, 0)) / 864e5);
  if (days === 0) return t('whenToday', time);
  if (days === 1) return t('whenYesterday', time);
  return t('whenDate', d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }));
}

// ---------- Sentence and notes

const span = () => (years.length > 1 ? t('spanYears', years.at(-1).year, years[0].year) : years.length ? t('spanYear', years[0].year) : t('spanNone'));

/** The amount is in bold wherever the language puts it: the text is split around a marker. */
function sentence(start, cents, cat, count) {
  const mark = '\u0001';
  const text = cat ? t('leadCategory', start, mark, categoryLabel(cat).toLowerCase(), tn('orders', count)) : t('lead', start, mark, tn('orders', count));
  const [before, after] = text.split(mark);
  return [before, el('b', {}, money(cents)), after];
}

function average(s, wholePeriod) {
  const perOrder = money(s.orders ? Math.round(s.netCents / s.orders) : 0);
  const text = wholePeriod && years.length > 1 ? t('averageOrderYear', perOrder, money(Math.round(s.netCents / years.length))) : t('averageOrder', perOrder);
  return `${text} ${s.refundCents ? t('refundsDeducted', money(s.refundCents)) : t('noRefunds')}`;
}

function renderLead() {
  const s = summarize(scope());
  const all = summarize(lines);
  $('lead').replaceChildren(...sentence(view.year === null ? span() : t('spanYear', view.year), s.netCents, view.cat, s.orders));
  $('sub').textContent = average(s, view.year === null);
  const longest = Object.keys(all.byCategory).sort((a, b) => categoryLabel(b).length - categoryLabel(a).length)[0];
  $('ghost').replaceChildren(...sentence(span(), all.netCents, longest, all.orders));
  $('ghost-sub').textContent = average(all, true);
  $('reset').classList.toggle('idle', view.year === null && view.cat === null);
}

const orderUrl = (id) => `https://${MARKETS[data.market].host}/your-orders/order-details?orderID=${encodeURIComponent(id)}`;
const orderLink = (id, label = id) => el('a', { href: orderUrl(id), target: '_blank', rel: 'noreferrer' }, label);

function renderNotes() {
  const q = quality(data.orders);
  const notes = [];
  if (!MARKETS[data.market].verified) {
    notes.push([t('noteExperimental', siteOf(data.market))]);
    if (q.unknownRows.orders) notes.push([tn('noteUnknownRows', q.unknownRows.orders, q.unknownRows.labels.slice(0, 8).join(', '))]);
  }
  if (q.pendingDetail) notes.push([tn('notePending', q.pendingDetail)]);
  if (q.unavailable) notes.push([tn('noteUnavailable', q.unavailable)]);
  if (q.missingTotal) notes.push([tn('noteMissingTotal', q.missingTotal)]);
  if (q.missingDate) notes.push([tn('noteMissingDate', q.missingDate)]);
  for (const [year, s] of Object.entries(data.years).sort((a, b) => b[0] - a[0])) {
    if (s.count === null && s.read === 0) notes.push([t('noteYearEmpty', year)]);
    else if (s.count !== null && s.count !== s.read) notes.push([t('noteYearMismatch', year, num.format(s.read), num.format(s.count))]);
  }
  const returns = q.returnWithoutRefund;
  if (returns.length) {
    notes.push([`${t('noteReturns')} `, ...returns.slice(0, 10).flatMap((o, i) => [i ? ', ' : '', orderLink(o.id)]), returns.length > 10 ? ` ${t('andMore', returns.length - 10)}.` : '.']);
  }
  $('notes').hidden = !notes.length;
  $('notes-title').textContent = tn('notes', notes.length);
  if (!$('notes-list').contains(document.activeElement)) $('notes-list').replaceChildren(...notes.map((n) => el('li', {}, ...n)));
}

// ---------- Tooltip with the exact amount

/** The text is read from node.tip when needed. Not used for touch: the sentence at the top has the amount. */
function withTip(node) {
  const show = (x, y) => {
    const box = $('tip');
    box.textContent = node.tip;
    box.hidden = !node.tip;
    box.style.left = `${Math.max(8, Math.min(x + 14, innerWidth - box.offsetWidth - 8))}px`;
    const above = y - box.offsetHeight - 12;
    box.style.top = `${above < 8 ? y + 20 : above}px`;
  };
  node.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') show(e.clientX, e.clientY); });
  node.addEventListener('focus', () => {
    if (!node.matches(':focus-visible')) return;
    const r = node.getBoundingClientRect();
    show(r.left, r.top);
  });
  for (const type of ['pointerleave', 'blur']) node.addEventListener(type, () => { $('tip').hidden = true; });
  return node;
}

// ---------- Table of categories × years
// Built once, then updated in place: focus stays where it is, rows do not change
// order under the pointer and colours fade.

let grid = null;

function select(year, cat) {
  const same = view.year === year && view.cat === cat;
  view.year = same ? null : year;
  view.cat = same ? null : cat;
  view.shown = PAGE;
  render();
}

function buildMatrix(cols, rows) {
  const nodes = [];
  const focus = document.activeElement?.at;
  // On narrow screens start from the recent years, and stay there while the scan adds more.
  const box = $('matrix');
  const left = grid && box.scrollLeft + box.clientWidth < box.scrollWidth - 2 ? box.scrollLeft : null;
  const make = (tag, kind, year, cat, ...children) => {
    const button = withTip(el('button', { type: 'button', tabIndex: -1, onclick: () => select(year, cat) }, ...children));
    button.at = { row: rows.indexOf(cat), col: cols.indexOf(year), kind };
    const node = el(tag, { className: kind }, button);
    if (tag === 'th') node.scope = cat ? 'row' : 'col';
    nodes.push({ node, button, kind, year, cat });
    return node;
  };
  const table = el('table', {},
    el('colgroup', {}, el('col', { className: 'name' }), el('col', { className: 'sum' }), ...cols.map(() => el('col'))),
    el('thead', {}, el('tr', {}, el('th', { className: 'cat head' }, t('category')), el('th', { className: 'head' }, t('total')),
      ...cols.map((y) => make('th', 'yr', y, null, el('div', { className: 'shaft' }, el('i')), el('span', {}, String(y)), el('small'))))),
    el('tbody', {}, ...rows.map((c) => el('tr', {}, make('th', 'cat', null, c, categoryLabel(c)), make('td', 'sumcell', null, c, el('i'), el('span')),
      ...cols.map((y) => make('td', 'cell', y, c))))));
  table.style.setProperty('--years', cols.length);
  box.replaceChildren(table);
  box.scrollLeft = left ?? table.offsetWidth;
  grid = { nodes, cols, rows };
  (nodes.find((n) => n.kind === 'yr') || nodes[0]).button.tabIndex = 0;
  if (focus) nodes.find((n) => n.kind === focus.kind && n.button.at.row === focus.row && n.button.at.col === focus.col)?.button.focus({ preventScroll: true });
}

function renderMatrix() {
  const sums = new Map();
  const counts = new Map();
  const put = (key, l) => {
    sums.set(key, (sums.get(key) || 0) + l.netCents);
    if (!counts.has(key)) counts.set(key, new Set());
    counts.get(key).add(l.orderId);
  };
  for (const l of lines) for (const key of [`${l.category}|${l.year}`, `${l.category}|`, `|${l.year}`, '|']) put(key, l);
  const at = (cat, year) => sums.get(`${cat ?? ''}|${year ?? ''}`) || 0;

  const cols = years.map((y) => y.year).reverse();
  const present = CATEGORIES.filter((c) => counts.has(`${c}|`));
  if (!grid || grid.cols.join() !== cols.join() || present.some((c) => !grid.rows.includes(c))) {
    const rest = FALLBACK; // "Other" always closes the list.
    buildMatrix(cols, present.sort((a, b) => (a === rest) - (b === rest) || at(b) - at(a)));
  }

  const { nodes, rows } = grid;
  const maxYear = Math.max(1, ...cols.map((y) => at(null, y)));
  const maxCat = Math.max(1, ...rows.map((c) => at(c)));
  const whole = at(null, null);
  const values = nodes.filter((n) => n.kind === 'cell').map((n) => at(n.cat, n.year)).filter(Boolean).sort((a, b) => a - b);
  const cuts = [0.3, 0.55, 0.78, 0.93].map((q) => values[Math.floor(q * values.length)]);
  const filtered = view.year !== null || view.cat !== null;

  for (const { node, button, kind, year, cat } of nodes) {
    const cents = at(cat, year);
    const count = counts.get(`${cat ?? ''}|${year ?? ''}`)?.size || 0;
    const on = filtered && year === view.year && cat === view.cat;
    const near = (view.year === null || year === null || year === view.year) && (view.cat === null || cat === null || cat === view.cat);
    const level = kind === 'cell' ? ` k${cents ? 1 + cuts.filter((c) => cents >= c).length : 0}` : '';
    node.className = `${kind}${level}${on ? ' on' : filtered && !near ? ' off' : ''}`;
    const name = [cat && categoryLabel(cat), year].filter((x) => x !== null).join(', ');
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', `${name}: ${money(cents)}, ${tn('orders', count)}`);
    button.disabled = !count && !on;
    button.tip = count ? `${name}\n${money(cents)}\n${kind === 'sumcell' && whole ? t('shareOfTotal', pct.format(cents / whole)) : tn('orders', count)}` : '';
    if (kind === 'cell') button.textContent = count ? round(cents) : '';
    if (kind === 'sumcell') { button.firstChild.style.width = `${(cents / maxCat) * 100}%`; button.lastChild.textContent = round(cents); }
    if (kind === 'yr') { button.querySelector('i').style.height = `${(cents / maxYear) * 100}%`; button.lastChild.textContent = round(cents); }
  }
}

// A single Tab enters the table, then arrows, Home, End and Esc.
$('matrix').addEventListener('keydown', (e) => {
  const from = e.target.at;
  if (!from) return;
  if (e.key === 'Escape') { if (view.year !== null || view.cat !== null) select(view.year, view.cat); return; }
  const step = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0], Home: [0, 1], End: [0, -1] }[e.key];
  if (!step) return;
  e.preventDefault();
  const last = grid.cols.length - 1;
  let { row, col } = from;
  if (e.key === 'Home') col = -2;
  if (e.key === 'End') col = last + 1;
  for (row += step[0], col += step[1]; row >= -1 && row < grid.rows.length && col >= -1 && col <= last; row += step[0], col += step[1]) {
    const hit = grid.nodes.find((n) => n.kind !== 'sumcell' && !n.button.disabled && n.button.at.row === row && n.button.at.col === col);
    if (hit) { hit.button.focus(); return; }
  }
});
$('matrix').addEventListener('focusin', (e) => {
  if (!e.target.at) return;
  for (const n of grid.nodes) n.button.tabIndex = -1;
  e.target.tabIndex = 0;
});

// ---------- Items

function found() {
  const words = view.search.toLowerCase().split(/\s+/).filter(Boolean);
  return scope().filter((l) => words.every((w) => l.title.toLowerCase().includes(w) || l.orderId.toLowerCase().includes(w)));
}

const monthOf = (l) => (l.date ? l.date.slice(0, 7) : '');

function renderItems() {
  const rows = found();
  $('count').textContent = tn('items', rows.length);
  $('bulk').hidden = !rows.length || (view.year === null && view.cat === null && !view.search.trim());
  $('more').hidden = rows.length <= view.shown;
  const subtotal = new Map();
  for (const l of rows) subtotal.set(monthOf(l), (subtotal.get(monthOf(l)) || 0) + l.netCents);

  const out = [];
  let month = null;
  for (const l of rows.slice(0, view.shown)) {
    if (monthOf(l) !== month) {
      month = monthOf(l);
      const label = month ? capital(monthYear.format(new Date(`${month}-01`))) : t('noDate');
      out.push(el('div', { className: 'month' }, el('span', {}, label), el('span', {}, money(subtotal.get(month)))));
    }
    const picker = el('select', { 'aria-label': t('categoryOf', l.title), onchange: (e) => recategorize(l, e.target) },
      ...CATEGORIES.map((c) => el('option', { value: c, selected: c === l.category }, categoryLabel(c))));
    const remarks = [l.qty > 1 ? t('remarkQty', l.qty) : null, l.refundCents ? t('remarkRefund', money(l.refundCents)) : null,
      l.estimated ? t('remarkEstimated') : null, l.manual ? t('remarkManual') : null].filter(Boolean).join(', ');
    out.push(el('div', { className: 'item' },
      el('span', { className: 'date' }, l.date ? dayMonth.format(new Date(l.date)) : ''),
      el('p', {}, orderLink(l.orderId, l.title), remarks ? el('small', {}, capital(remarks)) : null),
      picker, el('span', { className: 'sum' }, money(l.netCents))));
  }
  $('items').replaceChildren(...(out.length ? out : [el('p', { className: 'void' }, t(view.search ? 'noMatch' : 'noItems'))]));
}

// ---------- Category corrections: every move says what changed and can be undone

let undo = null;
let noteTimer = null;

function hideNote() {
  clearTimeout(noteTimer);
  $('note').hidden = true;
  undo = null;
}
const armNote = () => { clearTimeout(noteTimer); noteTimer = setTimeout(hideNote, 8000); };

function applyOverrides(next) {
  data.overrides = next;
  recompute();
  return chrome.storage.local.set({ overrides: next });
}

function move(keys, category, message) {
  const before = keys.map((k) => [k, data.overrides[k]]);
  undo = () => {
    const next = { ...data.overrides };
    for (const [k, old] of before) { if (old === undefined) delete next[k]; else next[k] = old; }
    return applyOverrides(next);
  };
  applyOverrides({ ...data.overrides, ...Object.fromEntries(keys.map((k) => [k, category])) });
  $('note-text').textContent = message;
  $('note').hidden = false;
  armNote();
}

function recategorize(line, picker) {
  const index = [...document.querySelectorAll('.item select')].indexOf(picker);
  const count = lines.filter((l) => l.key === line.key).length;
  const name = line.title.length > 36 ? `${line.title.slice(0, 35).trimEnd()}…` : line.title;
  move([line.key], picker.value, tn('moved', count, name, categoryLabel(picker.value)));
  const left = document.querySelectorAll('.item select');
  (left[index] || left[index - 1] || $('search')).focus({ preventScroll: true });
}

$('bulk').append(el('option', { value: '' }, t('bulkPrompt')), ...CATEGORIES.map((c) => el('option', { value: c }, categoryLabel(c))));
$('bulk').onchange = (e) => {
  const category = e.target.value;
  e.target.value = '';
  if (!category) return;
  const keys = new Set(found().map((l) => l.key));
  // The choice applies to the product: purchases outside the filter count too.
  const count = lines.filter((l) => keys.has(l.key)).length;
  move([...keys], category, tn('bulkMoved', count, categoryLabel(category)));
};
$('undo').onclick = () => { undo?.(); hideNote(); $('search').focus({ preventScroll: true }); };
for (const type of ['pointerenter', 'focusin']) $('note').addEventListener(type, () => clearTimeout(noteTimer));
for (const type of ['pointerleave', 'focusout']) $('note').addEventListener(type, armNote);

// ---------- Commands

const send = (msg) => chrome.runtime.sendMessage({ ...msg, market: data.market });

/** Asks Chrome for access to the chosen site only, the first time it is needed. */
async function start(mode) {
  const site = { origins: [`https://${MARKETS[data.market].host}/*`] };
  refused = !(await chrome.permissions.contains(site) || await chrome.permissions.request(site));
  renderStatus();
  if (!refused) send({ type: 'start', mode });
}

$('market').append(...Object.entries(MARKETS).map(([id, m]) => el('option', { value: id }, m.verified ? t(`market_${id}`) : t('experimental', t(`market_${id}`)))));
$('market').onchange = async (e) => {
  Object.assign(view, { year: null, cat: null, search: '', shown: PAGE });
  $('search').value = '';
  hideNote();
  grid = null;
  refused = false;
  data.settings = { ...data.settings, market: e.target.value };
  await chrome.storage.local.set({ settings: data.settings });
  await refresh();
};
const closeMenus = (except) => { for (const m of document.querySelectorAll('.menu[open]')) if (m !== except) m.open = false; };
const today = () => new Date().toLocaleDateString('sv-SE');

function download(name, content) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  el('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  closeMenus();
}

$('act').onclick = () => {
  if ($('act').dataset.mode === 'stop') { stopping = true; send({ type: 'stop' }); renderStatus(); } else start($('act').dataset.mode);
};
$('begin').onclick = () => start(data.scan.cursor ? 'resume' : 'update');
$('rescan').onclick = () => {
  closeMenus();
  if (confirm(t('confirmRescan', siteOf(data.market)))) start('full');
};
$('wipe').onclick = async () => {
  closeMenus();
  if (!confirm(t('confirmWipe'))) return;
  hideNote();
  grid = null;
  await chrome.storage.local.clear();
};
$('csv-lines').onclick = () => download(`${t('fileLines')}-${data.market}-${today()}.csv`, linesCsv(lines));
$('csv-years').onclick = () => download(`${t('fileYears')}-${data.market}-${today()}.csv`, yearsCsv(years, summarize(lines)));
$('search').oninput = (e) => { view.search = e.target.value; view.shown = PAGE; renderItems(); };
$('more').onclick = () => { view.shown += PAGE; renderItems(); };
$('reset').onclick = () => { select(view.year, view.cat); $('gift').focus({ preventScroll: true }); };
$('gift').onchange = (e) => {
  data.settings = { ...data.settings, includeGift: e.target.checked };
  recompute();
  chrome.storage.local.set({ settings: data.settings });
};
document.addEventListener('click', (e) => closeMenus(e.target.closest('.menu')));
document.addEventListener('keydown', (e) => {
  const open = e.key === 'Escape' && document.querySelector('.menu[open]');
  if (open) { open.open = false; open.querySelector('summary').focus(); }
});

// ---------- Updates from the scan

let timer = null;
chrome.storage.onChanged.addListener((all) => {
  if (!data) return;
  // Only what concerns the country on screen.
  const changes = Object.fromEntries(Object.entries(all).map(([k, v]) => [localName(data.market, k), v]).filter(([k]) => k));
  const same = (k) => JSON.stringify(changes[k].newValue ?? {}) === JSON.stringify(data[k] ?? {});
  // Changes made by this page are already on screen.
  const keys = Object.keys(changes).filter((k) => !(['overrides', 'settings'].includes(k) && same(k)));
  if (!keys.length) return;
  if (keys.every((k) => k === 'scan')) {
    const before = data.scan.status;
    data.scan = changes.scan.newValue || { status: 'idle' };
    renderStatus();
    if (data.scan.status === before || data.scan.status === 'running') return;
    // When the scan ends, rows are sorted by amount again.
    if (data.scan.status === 'done') grid = null;
  }
  // When the scan stops, show everything at once instead of waiting for the next round.
  const slow = keys.some((k) => k.startsWith('o:'));
  if (slow && timer) return;
  clearTimeout(timer);
  timer = setTimeout(redraw, slow ? 1000 : 0, slow);
});

function redraw(slow) {
  // During the scan, do not redraw the list while the person is working on it.
  if (slow && $('items').contains(document.activeElement)) { timer = setTimeout(redraw, 1000, true); return; }
  timer = null;
  refresh();
}

setInterval(() => { if (data) renderStatus(); }, 15_000);
refresh();
