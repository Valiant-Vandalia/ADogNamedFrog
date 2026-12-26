import { isDeepStrictEqual } from 'node:util';

const bookOneShared = 'https://www.amazon.com/Dog-Named-Frog-Joshua-Lanham/dp/B0BH33T6S3';
export const bookOneHardcoverBarnesNoble = 'https://www.barnesandnoble.com/w/a-dog-named-frog-joshua-a-lanham/1151645486';
export const bookOneHardcoverAmazon = 'https://www.amazon.com/dp/1088264654';
const sequelKindle = 'https://www.amazon.com/dp/B0HXM2VKH4';
const sequelPaperback = 'https://www.amazon.com/dp/B0HXLWRSBV';
const bookmarkMonday = 'https://www.wsaz.com/2022/11/07/bookmark-monday-dog-named-frog/';
const bookOneReview = 'https://www.amazon.com/review/create-review?asin=B0BH33T6S3';
const contact = 'mailto:joshualanham55@gmail.com';
const sequelJump = '#book-two-formats';

function attributeValues(html, name, linkTagsOnly = false) {
  const tags = /<!--[\s\S]*?-->|(<[a-z][^\s/>]*(?:[^"'<>]|"[^"]*"|'[^']*')*>)/gi;
  const attrs = /\s+([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  return [...html.matchAll(tags)].flatMap(([, tag]) => {
    if (!tag || (linkTagsOnly && !/^<(?:a|area)(?=[\s/>])/i.test(tag))) return [];
    return [...tag.matchAll(attrs)]
      .filter(([, attr]) => attr.toLowerCase() === name)
      .map(([, , double, single, bare]) => double ?? single ?? bare ?? '');
  });
}

export const amazonHrefs = html => attributeValues(html, 'href').filter(href => /amazon\.com/i.test(href));

function bookSection(html, id) {
  const tags = [...html.matchAll(/<\/?section\b[^>]*>/gi)];
  const starts = tags.filter(([tag]) => attributeValues(tag, 'id').includes(id));
  if (starts.length !== 1) return '';

  const [start] = starts;
  let depth = 0;
  for (const tag of tags.slice(tags.indexOf(start))) {
    depth += tag[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return html.slice(start.index, tag.index + tag[0].length);
  }
  return '';
}

export function approvedAmazonHref(href) {
  return [bookOneShared, bookOneHardcoverAmazon, bookOneReview, sequelKindle].includes(href);
}

const pageBody = html => html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? '';
const hrefsMatch = (html, expected) =>
  isDeepStrictEqual(attributeValues(html, 'href', true).sort(), [...expected].sort());

function linksMatch(html, expected) {
  const links = [...html.matchAll(/<a\b([^>]*)>([^<]+)<\/a>/gi)];
  return (html.match(/<a\b/gi) ?? []).length === Object.keys(expected).length
    && Object.entries(expected).every(([label, url]) => links.some(([, attrs, text]) =>
      text.trim() === label && attrs.match(/\shref\s*=\s*["']([^"']+)["']/i)?.[1] === url
    ));
}

function formatRows(module) {
  const lists = [...module.matchAll(/<ul\b[^>]*>/gi)].filter(([tag]) =>
    attributeValues(tag, 'class').some(classes => classes.split(/\s+/).includes('format-cards'))
  );
  if (lists.length !== 1) return [];
  const [opening] = lists;
  const list = module.slice(opening.index + opening[0].length).match(/^([\s\S]*?)<\/ul>/i)?.[1] ?? '';
  const row = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
  const rows = [...list.matchAll(row)];
  if (list.replace(row, '').trim() || (list.match(/<li\b/gi) ?? []).length !== rows.length) return [];
  return rows.map(([, markup]) => {
    const [, label = '', content = ''] = markup.match(/^\s*<strong>([\s\S]*?)<\/strong>([\s\S]*)$/i) ?? [];
    return [label.trim(), content.trim()];
  });
}

export function homepageModuleChecks(html) {
  const bookOne = bookSection(html, 'book-one');
  const bookTwo = bookSection(html, 'big-barnyard-race');
  const rows = formatRows(bookOne);
  const outsideBooks = pageBody(html).replace(bookOne, '').replace(bookTwo, '');
  const oneFormats = [
    ['Paperback', 'Paperback on Amazon', bookOneShared],
    ['Hardcover', 'Hardcover at Barnes & Noble', bookOneHardcoverBarnesNoble],
    ['Kindle', 'Kindle on Amazon', bookOneShared]
  ];
  return {
    'book-module-order': Boolean(bookOne && bookTwo)
      && html.indexOf(bookOne) < html.indexOf(bookTwo)
      && !bookOne.includes(bookTwo),
    'book-one-formats': rows.length === oneFormats.length && oneFormats.every(([format, label, href]) =>
      linksMatch(rows.find(([heading]) => heading === format)?.[1] ?? '', { [label]: href })
    ) && bookOne.includes('Choose Kindle under Format options on the Amazon page'),
    'book-one-link-scope': hrefsMatch(bookOne, [...oneFormats.map(([, , href]) => href), bookmarkMonday, bookOneReview]),
    'book-two-link-scope': hrefsMatch(bookTwo, ['big-barnyard-race.html', sequelKindle]),
    'outside-module-links': hrefsMatch(outsideBooks, [
      '#main', '#top', '#book-one', '#big-barnyard-race', '#inside', '#true-story', '#author', '#books',
      'mailto:joshualanham55@gmail.com?subject=A%20Dog%20Named%20Frog%20school%20or%20library%20visit',
      '#book-one', '#big-barnyard-race', '#big-barnyard-race', '#top', contact
    ])
  };
}

export function soldOutFormatsMatch(html) {
  const panel = html.match(/<div class="preorder-soldout">([\s\S]*?)<\/div>/)?.[1] ?? '';
  return linksMatch(panel, {
    'Unsigned Hardcover on Amazon': bookOneHardcoverAmazon,
    'Paperback on Amazon': bookOneShared,
    'Kindle on Amazon': bookOneShared
  });
}

export function sequelPurchaseChecks(html) {
  const module = bookSection(html, 'big-barnyard-race');
  const rows = formatRows(module);
  const paperbackHeading = 'Paperback <span>$14.99</span>';
  const hardcoverHeading = 'Hardcover <span>$26.99</span>';
  const kindleHeading = 'Kindle <span>$4.99</span>';
  const row = heading => rows.find(([label]) => label === heading)?.[1] ?? '';
  const paperback = row(paperbackHeading).match(/^<span\b[^>]*>Available December 31<\/span>$/i)?.[0] ?? '';
  const hardcover = row(hardcoverHeading);
  const markers = html.match(/\sdata-release-url(?=\s|=|\/?>)/gi) ?? [];
  const [scheduledUrl] = attributeValues(paperback, 'data-release-url');
  return {
    'sequel-formats-and-prices': isDeepStrictEqual(rows.map(([label]) => label).sort(),
      [hardcoverHeading, kindleHeading, paperbackHeading]),
    'paperback-release': scheduledUrl === sequelPaperback
      && markers.length === 1
      && attributeValues(paperback, 'href').length === 0
      && !attributeValues(html, 'href').some(href => /B0HXLWRSBV/i.test(href)),
    'hardcover-status': /^<span\b[^>]*>Available December 31<\/span>$/i.test(hardcover)
      && !/\s(?:href|data-release-url)(?=\s|=|\/?>)/i.test(hardcover),
    'kindle-preorder': linksMatch(row(kindleHeading), { 'Pre-order Kindle': sequelKindle })
  };
}

export function sequelPageLinkChecks(html) {
  const module = bookSection(html, 'big-barnyard-race');
  return {
    'sequel-module-links': hrefsMatch(module, [sequelJump, sequelKindle]),
    'page-link-set': hrefsMatch(pageBody(html).replace(module, ''), ['#main', './', './#book-one', './', contact]),
    'kindle-jump': /<p class="sequel-byline">[^<]+<\/p>\s*<a\b[^>]*href="#book-two-formats"[^>]*>Pre-order the Kindle edition<\/a>/.test(module)
      && attributeValues(html, 'id').filter(id => id === sequelJump.slice(1)).length === 1
      && /<div\b[^>]*class="purchase-panel"[^>]*id="book-two-formats"[^>]*>\s*<ul class="format-cards"/.test(module)
  };
}

const sequelTitle = 'A Dog Named Frog and the Big Barnyard Race';
const sequelStory = [
  'The Big Race Is On!',
  'Blaze is the fastest bunny on the farm, and he never lets anyone forget it. When he challenges Frog to a race, Frog wants to hide. He is just a dog.',
  'But old Tortoise has won big races before, and he teaches Frog the secret: one step, then another, and do not stop.',
  'From the fence post to the finish ribbon, this is a race nobody on the farm will forget.'
];

export function sequelCopyChecks(html) {
  const module = bookSection(html, 'big-barnyard-race');
  const title = module.match(/<h([12])\b[^>]*id="sequel-title"[^>]*>([\s\S]*?)<\/h\1>/)?.[2];
  const story = module.match(/<div class="sequel-story">([\s\S]*?)<\/div>/)?.[1] ?? '';
  const storyPart = /<(h[23]|p)>([^<]*)<\/\1>/g;
  const parts = [...story.matchAll(storyPart)];
  return {
    'sequel-title': title?.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() === sequelTitle,
    'sequel-story': !story.replace(storyPart, '').trim()
      && /^h[23]$/.test(parts[0]?.[1] ?? '')
      && parts.slice(1).every(([, tag]) => tag === 'p')
      && isDeepStrictEqual(parts.map(([, , copy]) => copy.replace(/\s+/g, ' ').trim()), sequelStory),
    'sequel-release-date': /<p class="eyebrow">Book Two - Coming <time datetime="2026-12-31">December 31, 2026<\/time><\/p>/.test(module)
  };
}

const edition = (format, fields) => ({ '@type': 'Book', bookFormat: `https://schema.org/${format}`, ...fields });
const bookOneEditions = hardcoverUrl => [
  edition('Paperback', { isbn: '9798849208596', numberOfPages: 35, url: bookOneShared }),
  edition('Hardcover', { isbn: '9781088264652', url: hardcoverUrl }),
  edition('EBook', { url: bookOneShared })
];
const bookTwoEditions = [
  edition('Paperback', { isbn: '979-8-9834350-2-5' }),
  edition('Hardcover', { isbn: '979-8-9834350-3-2' }),
  edition('EBook', { url: sequelKindle })
];

const editionsByPage = new Map([
  ['homepage', bookOneEditions(bookOneHardcoverBarnesNoble)],
  ['preorder', bookOneEditions(bookOneHardcoverAmazon)],
  ['sequel', bookTwoEditions]
]);

export function bookSchemaMatches(html, page) {
  const text = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)?.[1];
  let book;
  try {
    book = JSON.parse(text);
  } catch {
    return false;
  }
  if (book?.['@type'] !== 'Book' || !Array.isArray(book.workExample) || book.workExample.length !== 3) return false;

  const expected = editionsByPage.get(page);
  return Boolean(expected) && expected.every(approved => book.workExample.some(actual => isDeepStrictEqual(actual, approved)))
    && (page === 'sequel' ? book.datePublished === '2026-12-31' : !('datePublished' in book));
}
