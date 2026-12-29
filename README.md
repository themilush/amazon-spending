# Amazon Spending

**English** · [Italiano](README.it.md)

A Chrome extension that reads your orders on amazon.it and shows how much you have spent: in total, by year and by category.

![The summary: a sentence with the total, a table of categories by year and the list of items](docs/screenshot-en.png)

*Invented orders.*

> It works with **amazon.it** accounts only. The interface is in English, or in Italian if Chrome is in Italian.

## Install

It is not in the Chrome Web Store, so it is loaded by hand:

1. Press **Code > Download ZIP** on this page and extract it into a folder you will keep.
2. Open `chrome://extensions` and turn on **Developer mode** at the top right.
3. Press **Load unpacked** and choose the folder that contains `manifest.json`.
4. Sign in to amazon.it as usual.
5. Press the extension's icon, then **Read my orders**.

**To update**, replace the files in the same folder and press the reload button on the extension's card. Do not remove the extension or move the folder: Chrome would treat it as a new one, without your data.

## Privacy

- Orders are saved in `chrome.storage.local`, in this Chrome profile only. There is no server, no account, no analytics, and nothing is synced.
- The only site it can access is `https://www.amazon.it`, where it opens your order pages in a tab, as you would.
- The manifest forbids the extension's own pages and background script from making network requests (`connect-src 'none'`).
- It never reads passwords or payment details. You complete sign-in and security checks yourself, on Amazon's page.
- **More > Delete saved data** erases everything. So does uninstalling the extension.

What it cannot protect you from: the saved orders are not encrypted, so anyone who can use your computer account or Chrome profile can see them. The same goes for the CSV files you export.

## How the scan works

The extension opens an amazon.it tab in the background and uses it in two steps:

1. **Order list**, one year at a time: date, total and products. The first totals appear right away.
2. **Details of each order**: item prices, gift cards and refunds. This is the longest step, because it opens one page per order with a pause of 1-2 seconds in between.

You can close the summary and use other tabs, but keep Chrome and the Amazon tab open. If the scan stops, **Resume** continues where it left off. If Amazon asks you to sign in or complete a security check, do it in its tab: the scan continues by itself.

**Update** reads new orders and checks those from the last 90 days again, for refunds that arrived later.

## Reading the summary

The table crosses categories and years: the darker the cell (lighter in the dark theme), the more you spent. Press a year, a category or a cell to filter the sentence at the top and the list of items. Press it again, or **Show everything**, to go back. By keyboard: Tab to enter the table, arrows to move, Enter to filter, Esc to clear the filter.

## How amounts are calculated

- **Spent** = order total + part paid with gift cards - refunds. The checkbox at the top leaves gift cards out.
- Shipping and discounts are split between items in proportion to their price.
- A refund equal to the price of a single item is assigned to that item, otherwise it is split between all of them.
- The year is that of the order, even if the refund arrived later.
- Cancelled orders, digital purchases and the Prime membership are left out.

If something can make the total inaccurate (orders not read, returns without an amount), a link to the notes appears under the sentence with the total.

## Categories

The category is worked out from the product title, so some will be wrong. If you change one in the list, the choice applies to every purchase of the same product and is saved; for a few seconds you can press **Undo**. To correct many at once, filter or search and use **Move all to**.

The keywords are in `src/lib/categories.js`.

## Development

```
npm install
npm test
```

| File | Contents |
|---|---|
| `src/parser.js` | Reads Amazon's pages: the file to update if Amazon changes its site |
| `src/background.js` | Scan, pause, resume |
| `src/lib/` | Categories, calculations, CSV, storage |
| `dashboard/` | Summary page |
| `_locales/` | Interface texts, English and Italian |
| `tests/` | Tests on simulated pages |

## Licence

Code: [MIT](LICENSE). The Archivo font is under the [SIL Open Font License](dashboard/archivo-OFL.txt).

This is an independent project, not affiliated with or endorsed by Amazon. Amazon is a trademark of Amazon.com, Inc. or its affiliates.
