// Simulated amazon.it pages, with the same structure as the real ones (invented orders).
const MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const itDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
export const itMoney = (c) => `${c < 0 ? '-' : ''}${new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, useGrouping: 'always' }).format(Math.abs(c) / 100)} €`;

const titles = [
  ['B0AAAAAA01', 'Cuffie Bluetooth con cancellazione del rumore', 5999], ['B0AAAAAA02', 'Padella antiaderente 28 cm', 2490],
  ['8804668237', 'Il nome della rosa', 1350], ['B0AAAAAA04', 'Crocchette per gatti sterilizzati 3 kg', 1899],
  ['B0AAAAAA05', 'Olio motore 5W30 5 litri', 3275], ['B0AAAAAA06', 'Vitamina D3 2000 UI', 1190],
  ['B0AAAAAA07', 'Notebook 15 pollici 16 GB', 104900], ['B0AAAAAA08', 'Oggetto misterioso XYZ', 777],
];

export const orders = [];
let serial = 1;
export function add(date, picks, extra = {}) {
  const items = picks.map(([i, qty = 1]) => ({ asin: titles[i][0], title: titles[i][1], unit: titles[i][2], qty }));
  const id = `${extra.digital ? 'D01' : '403'}-${String(serial).padStart(7, '0')}-${String(serial * 7).padStart(7, '0')}`;
  serial++;
  orders.push({ id, date, items, gift: 0, refund: 0, shipping: 0, ...extra });
}
// 2024: 23 orders, three pages. 2023: empty. 2022: a few special cases.
for (let i = 0; i < 23; i++) add(`2024-${String(12 - Math.floor(i / 2)).padStart(2, '0')}-${String(28 - i).padStart(2, '0')}`, [[i % 8]]);
add('2022-11-20', [[0], [1, 2]], { shipping: 499 });
add('2022-10-10', [[2], [3]], { refund: 1899, status: 'Reso completato' });
add('2022-09-09', [[6]], { gift: 5000 });
add('2022-08-08', [[4]], { cancelled: true });
add('2022-07-07', [[5]], { digital: true });
add('2022-06-06', [[0], [1], [2], [3], [4]], { grid: 3 });
add('2022-05-05', [[7]], { status: 'Rimborsato' });

export const total = (o) => o.items.reduce((s, i) => s + i.unit * i.qty, 0) + o.shipping;
export const YEARS = [2024, 2023, 2022];

const page = (body) => `<!doctype html><html lang="it-it"><head><meta charset="utf-8"><title>I miei ordini</title></head><body>${body}</body></html>`;
const li = (label, value) => `<li class="order-header__header-list-item"><div class="a-row a-size-mini"><span class="a-color-secondary a-text-caps">${label}</span></div><div class="a-row"><span class="a-size-base a-color-secondary aok-break-word">${value}</span></div></li>`;

function card(o) {
  const shown = o.grid ? o.items.slice(0, o.grid) : o.items;
  const items = shown.map((i) => `<div class="a-fixed-left-grid item-box"><div class="product-image"><a href="/dp/${i.asin}?ref=x"><img alt="${i.title}"></a>${i.qty > 1 ? `<span class="product-image__qty">${i.qty}</span>` : ''}</div>${o.grid ? '' : `<div class="yohtmlc-product-title"><a href="/dp/${i.asin}?ref=y"> ${i.title} </a></div>`}<a href="/gp/buyagain?ats=1">Acquista di nuovo</a></div>`).join('');
  const more = o.grid ? `<div class="item-box"><div class="and-more-message-box">e altri ${o.items.length - o.grid}</div></div>` : '';
  return `<div class="order-card js-order-card"><div class="a-box-group"><div class="a-box order-header">${li('Ordine effettuato il', itDate(o.date))}${o.cancelled ? '' : li('Totale', itMoney(total(o) - o.gift))}${li('Invia a', 'Persona di Prova')}<li class="order-header__header-list-item"><div class="yohtmlc-order-id"><span class="a-color-secondary a-text-caps">Ordine n.</span> <span class="a-color-secondary" dir="ltr">${o.id}</span></div></li></div>
  <div class="a-box delivery-box"><div class="yohtmlc-shipment-status-primaryText"><h3><span class="a-size-medium delivery-box__primary-text a-text-bold">${o.cancelled ? 'Annullato' : o.status || 'Consegnato'}</span></h3></div>${items}${more}</div></div></div>`;
}

export function listPage(year, start, { encrypted = false } = {}) {
  const all = orders.filter((o) => o.date.startsWith(String(year)));
  const cards = all.slice(start, start + 10).map((o) => (encrypted ? '<div class="order-card js-order-card"><div class="csd-encrypted-sensitive">x9f…</div></div>' : card(o))).join('');
  const last = start + 10 >= all.length;
  return page(`<div class="js-yo-container"><form class="js-time-filter-form"><label class="time-filter__label"><span class="num-orders">${all.length} ordini</span> effettuati in</label><select id="time-filter" name="timeFilter"><option value="last30">ultimi 30 giorni</option><option value="months-3">ultimi 3 mesi</option>${YEARS.map((y) => `<option value="year-${y}"${y === year ? ' selected' : ''}>${y}</option>`).join('')}</select></form>${cards}
  ${all.length > 10 ? `<ul class="a-pagination"><li class="a-last${last ? ' a-disabled' : ''}">${last ? 'Avanti' : '<a href="#">Avanti</a>'}</li></ul>` : ''}</div>`);
}

const row = (label, cents) => `<li><div class="a-row od-line-item-row"><div class="a-column a-span7 od-line-item-row-label"><span>${label}</span></div><div class="a-column a-span5 a-span-last"><span> ${itMoney(cents)} </span></div></div></li>`;

export function detailPage(id) {
  const o = orders.find((x) => x.id === id);
  if (!o) return page('<h1>Pagina non trovata</h1>');
  const sub = total(o) - o.shipping;
  const items = o.items.map((i) => `<div data-component="purchasedItems"><div class="a-fixed-left-grid"><div data-component="itemImage"><a href="/dp/${i.asin}"><img alt=""></a>${i.qty > 1 ? `<div class="od-item-view-qty"><span>${i.qty}</span></div>` : ''}</div><div data-component="itemTitle"><a href="/dp/${i.asin}?ref_=z">${i.title}</a></div><div data-component="orderedMerchant">Venduto da: Negozio di Prova</div><div data-component="unitPrice"><span class="a-price a-text-price"><span class="a-offscreen">${itMoney(i.unit)}</span><span>${itMoney(i.unit)}</span></span></div></div></div>`).join('');
  const rows = o.cancelled ? '' : `<ul>${row('Subtotale articoli:', sub)}${row('Costi di spedizione:', o.shipping)}${row('Totale IVA esclusa:', Math.round(total(o) / 1.22))}${row('IVA:', total(o) - Math.round(total(o) / 1.22))}${row('Totale:', total(o))}${o.gift ? row('Importo buono regalo:', -o.gift) : ''}${row('Totale ordine:', total(o) - o.gift)}${o.refund ? row('Totale rimborso', o.refund) : ''}</ul>`;
  return page(`<div id="orderDetails"><div data-component="orderId">${o.id}</div><div id="od-subtotals"><div data-component="chargeSummary">${rows}</div></div><div data-component="shipments"><div class="a-box"><h4 class="od-status-message">${o.cancelled ? 'Annullato' : o.status || 'Consegnato'}</h4>${items}</div></div></div>`);
}
