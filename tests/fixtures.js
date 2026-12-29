// Simulated Amazon pages, with the same structure as the real ones (invented orders).
// Only the Italian ones and the English words come from real pages; the other words come
// from public projects that read the same pages.
const PACKS = {
  it: { locale: 'it-IT', currency: 'EUR', placed: 'Ordine effettuato il', total: 'Totale', shipTo: 'Invia a', number: 'Ordine n.', orders: 'ordini', delivered: 'Consegnato', cancelled: 'Annullato', returned: 'Reso completato', refunded: 'Rimborsato',
    rows: ['Subtotale articoli:', 'Costi di spedizione:', 'Totale IVA esclusa:', 'IVA:', 'Totale:', 'Importo buono regalo:', 'Totale ordine:', 'Totale rimborso'] },
  de: { locale: 'de-DE', currency: 'EUR', placed: 'Bestellung aufgegeben', total: 'Summe', shipTo: 'Versandadresse', number: 'Bestellnr.', orders: 'Bestellungen', delivered: 'Zugestellt', cancelled: 'Storniert', returned: 'Rücksendung abgeschlossen', refunded: 'Erstattet',
    rows: ['Zwischensumme:', 'Verpackung & Versand:', 'Summe ohne MwSt.:', 'Anzurechnende MwSt.:', 'Summe:', 'Geschenkgutschein:', 'Gesamtsumme:', 'Summe der Erstattung'],
    titles: ['Bluetooth-Kopfhörer mit Geräuschunterdrückung', 'Antihaft-Bratpfanne 28 cm', 'Der Name der Rose', 'Trockenfutter für sterilisierte Katzen 3 kg', 'Motoröl 5W30 5 Liter', 'Vitamin D3 2000 IE', 'Notebook 15 Zoll 16 GB', 'Geheimnis XYZ'] },
  es: { locale: 'es-ES', currency: 'EUR', placed: 'Pedido realizado', total: 'Total', shipTo: 'Enviar a', number: 'Pedido n.º', orders: 'pedidos', delivered: 'Entregado', cancelled: 'Cancelado', returned: 'Devolución completada', refunded: 'Reembolsado',
    rows: ['Productos:', 'Gastos de envío:', 'Total antes de impuestos:', 'IVA:', 'Total:', 'Cheque regalo:', 'Importe total:', 'Total reembolsado'],
    titles: ['Auriculares Bluetooth con cancelación de ruido', 'Sartén antiadherente 28 cm', 'El nombre de la rosa', 'Pienso para gatos esterilizados 3 kg', 'Aceite de motor 5W30 5 litros', 'Vitamina D3 2000 UI', 'Portátil 15 pulgadas 16 GB', 'Misterio XYZ'] },
  fr: { locale: 'fr-FR', currency: 'EUR', placed: 'Commande effectuée le', total: 'Total', shipTo: 'Livraison à', number: 'N° de commande', orders: 'commandes', delivered: 'Livré', cancelled: 'Annulé', returned: 'Retour terminé', refunded: 'Remboursé',
    rows: ['Articles :', 'Frais de livraison :', 'Total hors TVA :', 'TVA :', 'Total :', 'Chèque-cadeau :', 'Montant total TTC :', 'Total remboursé'],
    titles: ['Écouteurs Bluetooth à réduction de bruit', 'Poêle antiadhésive 28 cm', 'Le Nom de la rose', 'Croquettes pour chats stérilisés 3 kg', 'Huile moteur 5W30 5 litres', 'Vitamine D3 2000 UI', 'Ordinateur portable 15 pouces 16 Go', 'Mystère XYZ'] },
  uk: { locale: 'en-GB', currency: 'GBP', placed: 'Order placed', total: 'Total', shipTo: 'Dispatch to', number: 'Order #', orders: 'orders', delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Return complete', refunded: 'Refunded',
    rows: ['Item(s) Subtotal:', 'Postage & Packing:', 'Total before VAT:', 'Estimated VAT:', 'Total:', 'Gift Card Amount:', 'Grand Total:', 'Refund Total'],
    titles: ['Bluetooth headphones with noise cancelling', 'Non-stick frying pan 28 cm', 'The Name of the Rose', 'Dry food for sterilised cats 3 kg', 'Engine oil 5W30 5 litres', 'Vitamin D3 2000 IU', 'Laptop 15 inch 16 GB', 'Mystery XYZ'] },
};
PACKS.us = { ...PACKS.uk, locale: 'en-US', currency: 'USD', shipTo: 'Ship to', cancelled: 'Canceled', rows: ['Item(s) Subtotal:', 'Shipping & Handling:', 'Total before tax:', 'Estimated tax to be collected:', 'Total:', 'Gift Card Amount:', 'Grand Total:', 'Refund Total'] };

let P = PACKS.it;
let currency = 'EUR';
/** Country of the pages; "words" can be another country's, for a site shown in another language. */
export function setMarket(market, words = market) { P = PACKS[words]; currency = PACKS[market].currency; }

const showDate = (iso) => new Intl.DateTimeFormat(P.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
export const showMoney = (c) => new Intl.NumberFormat(P.locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', useGrouping: 'always' }).format(c / 100);
export const titleOf = (item) => P.titles?.[titles.findIndex((t) => t[0] === item.asin)] ?? item.title;
const statusOf = (o) => (o.cancelled ? P.cancelled : { 'Reso completato': P.returned, Rimborsato: P.refunded }[o.status] || P.delivered);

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

const page = (body) => `<!doctype html><html lang="${P.locale.toLowerCase()}"><head><meta charset="utf-8"><title>I miei ordini</title></head><body>${body}</body></html>`;
const li = (label, value) => `<li class="order-header__header-list-item"><div class="a-row a-size-mini"><span class="a-color-secondary a-text-caps">${label}</span></div><div class="a-row"><span class="a-size-base a-color-secondary aok-break-word">${value}</span></div></li>`;

function card(o) {
  const shown = o.grid ? o.items.slice(0, o.grid) : o.items;
  const items = shown.map((i) => `<div class="a-fixed-left-grid item-box"><div class="product-image"><a href="/dp/${i.asin}?ref=x"><img alt="${titleOf(i)}"></a>${i.qty > 1 ? `<span class="product-image__qty">${i.qty}</span>` : ''}</div>${o.grid ? '' : `<div class="yohtmlc-product-title"><a href="/dp/${i.asin}?ref=y"> ${titleOf(i)} </a></div>`}<a href="/gp/buyagain?ats=1">Acquista di nuovo</a></div>`).join('');
  const more = o.grid ? `<div class="item-box"><div class="and-more-message-box">e altri ${o.items.length - o.grid}</div></div>` : '';
  return `<div class="order-card js-order-card"><div class="a-box-group"><div class="a-box order-header">${li(P.placed, showDate(o.date))}${o.cancelled ? '' : li(P.total, showMoney(total(o) - o.gift))}${li(P.shipTo, 'Persona di Prova')}<li class="order-header__header-list-item"><div class="yohtmlc-order-id"><span class="a-color-secondary a-text-caps">${P.number}</span> <span class="a-color-secondary" dir="ltr">${o.id}</span></div></li></div>
  <div class="a-box delivery-box"><div class="yohtmlc-shipment-status-primaryText"><h3><span class="a-size-medium delivery-box__primary-text a-text-bold">${statusOf(o)}</span></h3></div>${items}${more}</div></div></div>`;
}

export function listPage(year, start, { encrypted = false } = {}) {
  const all = orders.filter((o) => o.date.startsWith(String(year)));
  const cards = all.slice(start, start + 10).map((o) => (encrypted ? '<div class="order-card js-order-card"><div class="csd-encrypted-sensitive">x9f…</div></div>' : card(o))).join('');
  const last = start + 10 >= all.length;
  return page(`<div class="js-yo-container"><form class="js-time-filter-form"><label class="time-filter__label"><span class="num-orders">${all.length} ${P.orders}</span> effettuati in</label><select id="time-filter" name="timeFilter"><option value="last30">ultimi 30 giorni</option><option value="months-3">ultimi 3 mesi</option>${YEARS.map((y) => `<option value="year-${y}"${y === year ? ' selected' : ''}>${y}</option>`).join('')}</select></form>${cards}
  ${all.length > 10 ? `<ul class="a-pagination"><li class="a-last${last ? ' a-disabled' : ''}">${last ? 'Avanti' : '<a href="#">Avanti</a>'}</li></ul>` : ''}</div>`);
}

const row = (label, cents) => `<li><div class="a-row od-line-item-row"><div class="a-column a-span7 od-line-item-row-label"><span>${label}</span></div><div class="a-column a-span5 a-span-last"><span> ${showMoney(cents)} </span></div></div></li>`;

export function detailPage(id) {
  const o = orders.find((x) => x.id === id);
  if (!o) return page('<h1>Pagina non trovata</h1>');
  const sub = total(o) - o.shipping;
  const items = o.items.map((i) => `<div data-component="purchasedItems"><div class="a-fixed-left-grid"><div data-component="itemImage"><a href="/dp/${i.asin}"><img alt=""></a>${i.qty > 1 ? `<div class="od-item-view-qty"><span>${i.qty}</span></div>` : ''}</div><div data-component="itemTitle"><a href="/dp/${i.asin}?ref_=z">${titleOf(i)}</a></div><div data-component="orderedMerchant">Venduto da: Negozio di Prova</div><div data-component="unitPrice"><span class="a-price a-text-price"><span class="a-offscreen">${showMoney(i.unit)}</span><span>${showMoney(i.unit)}</span></span></div></div></div>`).join('');
  const rows = o.cancelled ? '' : `<ul>${row(P.rows[0], sub)}${row(P.rows[1], o.shipping)}${row(P.rows[2], Math.round(total(o) / 1.22))}${row(P.rows[3], total(o) - Math.round(total(o) / 1.22))}${row(P.rows[4], total(o))}${o.gift ? row(P.rows[5], -o.gift) : ''}${row(P.rows[6], total(o) - o.gift)}${o.refund ? row(P.rows[7], o.refund) : ''}${o.extra ? row(o.extra, -500) : ''}</ul>`;
  return page(`<div id="orderDetails"><div data-component="orderId">${o.id}</div><div id="od-subtotals"><div data-component="chargeSummary">${rows}</div></div><div data-component="shipments"><div class="a-box"><h4 class="od-status-message">${statusOf(o)}</h4>${items}</div></div></div>`);
}
