const bookOneShared = 'https://www.amazon.com/Dog-Named-Frog-Joshua-Lanham/dp/B0BH33T6S3';
const bookOneHardcover = 'https://www.amazon.com/dp/1088264654';
const sequelKindle = 'https://www.amazon.com/dp/B0HXM2VKH4';
const sequelPaperback = 'https://www.amazon.com/dp/B0HXLWRSBV';

export const amazonHrefs = html => [...html.matchAll(/\shref\s*=\s*["']([^"']*amazon\.com[^"']+)["']/gi)]
  .map(match => match[1]);

export function approvedAmazonHref(href) {
  if (!href.startsWith('https://www.amazon.com/')) return false;
  const url = new URL(href);
  if (url.pathname === '/review/create-review') return url.searchParams.get('asin') === 'B0BH33T6S3';
  return [bookOneShared, bookOneHardcover, sequelKindle].includes(href);
}

function linksMatch(html, expected) {
  const links = [...html.matchAll(/<a\b([^>]*)>([^<]+)<\/a>/gi)];
  return (html.match(/<a\b/gi) ?? []).length === Object.keys(expected).length
    && Object.entries(expected).every(([label, url]) => links.some(([, attrs, text]) =>
      text.trim() === label && attrs.match(/\shref\s*=\s*["']([^"']+)["']/i)?.[1] === url
    ));
}

export function homepageFormatsMatch(html) {
  const groups = [...html.matchAll(/<div class="book-formats"[^>]*>([\s\S]*?)<\/div>/g)];
  return groups.length === 4 && groups.every(([, group]) => linksMatch(group, {
    Paperback: bookOneShared,
    Hardcover: bookOneHardcover,
    Kindle: bookOneShared
  }));
}

export function soldOutFormatsMatch(html) {
  const panel = html.match(/<div class="preorder-soldout">([\s\S]*?)<\/div>/)?.[1] ?? '';
  return linksMatch(panel, {
    'Unsigned Hardcover on Amazon': bookOneHardcover,
    'Paperback on Amazon': bookOneShared,
    'Kindle on Amazon': bookOneShared
  });
}

export function sequelPurchaseChecks(html) {
  const formats = html.match(/<ul class="sequel-formats"[^>]*>([\s\S]*?)<\/ul>/)?.[1] ?? '';
  const rows = [...formats.matchAll(/<li\b[^>]*>\s*<strong>(\w+)\s+<span>[^<]*<\/span><\/strong>([\s\S]*?)<\/li>/g)];
  const row = label => rows.find(match => match[1] === label)?.[2];
  const paperback = row('Paperback');
  const hardcover = row('Hardcover');
  const scheduledUrl = paperback?.match(/<span\b([^>]*)>/i)?.[1]?.match(/\sdata-release-url\s*=\s*["']([^"']+)["']/i)?.[1];
  return {
    'paperback-release': scheduledUrl === sequelPaperback
      && !/<a\b|\shref\s*=/i.test(paperback)
      && (html.match(/B0HXLWRSBV/gi) ?? []).length === 1,
    'hardcover-status': hardcover !== undefined && !/<a\b|\shref\s*=/i.test(hardcover),
    'kindle-preorder': linksMatch(row('Kindle') ?? '', { 'Pre-order Kindle': sequelKindle })
  };
}

export function bookSchemaMatches(html, sequel = false) {
  const text = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)?.[1];
  let book;
  try {
    book = JSON.parse(text);
  } catch {
    return false;
  }
  if (book?.['@type'] !== 'Book' || !Array.isArray(book.workExample) || book.workExample.length !== 3) return false;

  const [paperback, hardcover, ebook] = ['Paperback', 'Hardcover', 'EBook'].map(format =>
    book.workExample.find(edition => edition?.['@type'] === 'Book' && edition.bookFormat === `https://schema.org/${format}`)
  );
  return Boolean(paperback && hardcover && ebook)
    && !('isbn' in ebook)
    && ebook.url === (sequel ? sequelKindle : bookOneShared)
    && (sequel
      ? book.datePublished === '2026-12-31' && paperback.isbn === '979-8-9834350-2-5' && hardcover.isbn === '979-8-9834350-3-2'
      : ![book, paperback, hardcover, ebook].some(entry => 'datePublished' in entry)
        && paperback.isbn === '9798849208596' && hardcover.isbn === '9781088264652' && paperback.numberOfPages === 35);
}
