// The Amazon sites the extension can read. "lang" is the usual language of product
// titles. "verified" means the totals were checked on a real account.
export const MARKETS = {
  it: { host: 'www.amazon.it', currency: 'EUR', lang: 'it', verified: true },
  de: { host: 'www.amazon.de', currency: 'EUR', lang: 'de' },
  es: { host: 'www.amazon.es', currency: 'EUR', lang: 'es' },
  fr: { host: 'www.amazon.fr', currency: 'EUR', lang: 'fr' },
  uk: { host: 'www.amazon.co.uk', currency: 'GBP', lang: 'en' },
  us: { host: 'www.amazon.com', currency: 'USD', lang: 'en' },
};

export const siteOf = (market) => MARKETS[market].host.replace('www.', '');

/** The country offered at first run, from the browser's language. */
export function guessMarket(language) {
  const [lang, region] = language.toLowerCase().split('-');
  if (lang === 'en') return region === 'us' ? 'us' : 'uk';
  return MARKETS[lang] ? lang : 'it';
}
