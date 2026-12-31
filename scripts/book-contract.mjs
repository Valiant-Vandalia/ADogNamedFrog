import { isDeepStrictEqual } from 'node:util';

const bookOneShared = 'https://www.amazon.com/Dog-Named-Frog-Joshua-Lanham/dp/B0BH33T6S3';
export const bookOneHardcoverBarnesNoble = 'https://www.barnesandnoble.com/w/a-dog-named-frog-joshua-a-lanham/1151645486';
export const bookOneHardcoverAmazon = 'https://www.amazon.com/dp/1088264654';
const sequelKindle = 'https://www.amazon.com/dp/B0HXM2VKH4';
export const sequelHardcover = 'https://shop.ingramspark.com/b/084?params=brhj6FeHZMWHPhevoj6wu9LXG0a0V4DJXwjU963g4Dh';
export const sequelHardcoverBarnesNoble = 'https://www.barnesandnoble.com/w/a-dog-named-frog-and-the-big-barnyard-race-joshua-allen-lanham/1152484977?ean=9798983435032';
const sequelPaperback = 'https://www.amazon.com/dp/B0HXLWRSBV';
const bookmarkMonday = 'https://www.wsaz.com/2022/11/07/bookmark-monday-dog-named-frog/';
const bookOneReview = 'https://www.amazon.com/review/create-review?asin=B0BH33T6S3';
const contact = 'mailto:joshualanham55@gmail.com';
const sequelJump = '#book-two-formats';
// Hero order, format jump and cover, hardcover and Kindle rows, then the story's closing link.
const sequelHrefs = [sequelKindle, sequelJump, sequelJump, sequelHardcover, sequelHardcoverBarnesNoble, sequelKindle, sequelJump];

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

// Keep the game reachable through one native, initially closed navigation menu.
// Exclude metadata so the game's existing structured-data references can stay.
export function gameInExploreOnly(html) {
  const body = pageBody(html);
  const nav = body.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/i)?.[0] ?? '';
  const explore = nav.match(/<details\b[^>]*>\s*<summary>\s*Explore\b[\s\S]*?<\/details>/i)?.[0] ?? '';
  return Boolean(explore)
    && !attributeValues(explore, 'open').length
    && /<a href="\/farm-dash\/">Play Frog’s Farm Dash<\/a>/.test(explore)
    && attributeValues(body, 'href', true).filter(url => url === '/farm-dash/').length === 1
    && !/farm-dash|Farm Dash|dash-preview/i.test(body.replace(explore, ''));
}

// The public edition includes the cover, the first four illustrated pages and their narration.
const previewFiles = Array.from({ length: 5 }, (_, n) => [
  `farm-dash/story/0${n}.webp`, `farm-dash/story/${n}.mp3`
]).flat().sort();
const gameRuntime = ['index.html', 'manifest.webmanifest', 'sw.js', 'game.js', 'v6.js', 'v7.js',
  'icon-192.png', 'icon-512.png', 'ui.ttf', 'OFL.txt'];
const runtimeFile = /^(?:index\.html|manifest\.webmanifest|OFL\.txt|ui\.ttf|[\w-]+\.(?:css|js))$/;
const gameMedia = /^(?:(?:cards|parts|shop-art|wardrobe16|sounds(?:\/guide)?|world(?:\/(?:clean|material14|mesh-hd))?)\/)?[\w-]+(?:\.\d+)?\.(?:webp|png|mp3)$/;

// Only the five films, their captions and the finite set of checked runs.
const playerMedia = /^(?:cinema31\/[1-5]\.(?:mp4|vtt)|academy31\/(?:(?:g38\/)?(?:trial-1?\d|cup-[0-3])|trail-[0-5])\.mp4)$/;
export function farmDashChecks(files) {
  const game = files.filter(path => path.startsWith('farm-dash/'));
  const story = game.filter(path => path.startsWith('farm-dash/story/'));
  return {
    'unique-paths': new Set(files).size === files.length,
    'required-runtime': gameRuntime.every(path => game.includes('farm-dash/' + path)),
    'preview-only': isDeepStrictEqual(story.sort(), previewFiles),
    'runtime-and-media-only': game.every(path => {
      const relative = path.slice('farm-dash/'.length);
      return previewFiles.includes(path) || runtimeFile.test(relative) || gameMedia.test(relative) || playerMedia.test(relative);
    })
  };
}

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
      && html.indexOf(bookTwo) < html.indexOf(bookOne)
      && !bookTwo.includes(bookOne),
    'book-one-formats': rows.length === oneFormats.length && oneFormats.every(([format, label, href]) =>
      linksMatch(rows.find(([heading]) => heading === format)?.[1] ?? '', { [label]: href })
    ) && bookOne.includes('Choose Kindle under Format options on the Amazon page'),
    'book-one-link-scope': hrefsMatch(bookOne, [...oneFormats.map(([, , href]) => href), bookmarkMonday, bookOneReview]),
    'book-two-link-scope': isDeepStrictEqual(attributeValues(bookTwo, 'href', true), sequelHrefs),
    'outside-module-links': hrefsMatch(outsideBooks, [
      '#main', '#top', 'big-barnyard-race.html', '#book-one', '#author', '#gift-shop',
      '#true-story', '#inside', '/libraries/', '/farm-dash/', sequelJump,
      '/libraries/',
      ...homeGifts, sequelJump, '#top', contact, '/libraries/', 'privacy.html', sequelJump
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
  const firstSection = html.match(/<main\b[^>]*>[\s\S]*?(<section\b[^>]*>)/)?.[1] ?? '';
  const hero = module.match(/<div class="hero">([\s\S]*?)<div class="editions"/)?.[1] ?? '';
  const order = hero.match(/<a\b[^>]*\sdata-order(?=[\s=>])[^>]*>[\s\S]*?<\/a>/)?.[0] ?? '';
  const rows = formatRows(module);
  const paperbackHeading = 'Paperback <span>$14.99</span>';
  const hardcoverHeading = 'Hardcover <span>$26.99</span>';
  const kindleHeading = 'Kindle <span>$4.99</span>';
  const row = heading => rows.find(([label]) => label === heading)?.[1] ?? '';
  const paperback = row(paperbackHeading).match(/^<span class="format-status" [^>]*>Find by ISBN 9798983435025<\/span>$/i)?.[0] ?? '';
  const hardcover = row(hardcoverHeading);
  const hardcoverLinks = hardcover.match(/<a\b[^>]*>/gi) ?? [];
  const hardcoverOffers = [
    ['data-race-hardcover', sequelHardcover],
    ['data-race-bn', sequelHardcoverBarnesNoble]
  ];
  const markers = html.match(/\sdata-release-url(?=\s|=|\/?>)/gi) ?? [];
  const [scheduledUrl] = attributeValues(paperback, 'data-release-url');
  return {
    'sequel-first': attributeValues(firstSection, 'id').includes('big-barnyard-race')
      && Boolean(hero) && hero.includes('id="sequel-title"'),
    'hero-order': attributeValues(html, 'data-order').length === 1
      && attributeValues(html, 'data-order-label').length === 1
      && hrefsMatch(order, [sequelKindle])
      && order.includes('<span data-order-label>Kindle on Amazon</span>')
      && attributeValues(order, 'target')[0] === '_blank' && attributeValues(order, 'rel')[0] === 'noopener',
    'game-in-explore-only': gameInExploreOnly(html),
    'sequel-formats-and-prices': isDeepStrictEqual(rows.map(([label]) => label).sort(),
      [hardcoverHeading, kindleHeading, paperbackHeading]),
    'paperback-release': scheduledUrl === sequelPaperback
      && markers.length === 1
      && attributeValues(paperback, 'href').length === 0
      && !attributeValues(html, 'href').some(href => /B0HXLWRSBV/i.test(href)),
    'hardcover-status': linksMatch(hardcover, {
      'Hardcover at IngramSpark': sequelHardcover,
      'Hardcover at Barnes &amp; Noble': sequelHardcoverBarnesNoble
    }) && attributeValues(hardcover, 'data-release-url').length === 0
      && hardcoverOffers.every(([marker, url], i) => {
        const tag = hardcoverLinks[i];
        return attributeValues(html, marker).length === 1 && attributeValues(tag, marker).length === 1
          && isDeepStrictEqual(attributeValues(tag, 'href'), [url])
          && isDeepStrictEqual(attributeValues(tag, 'target'), ['_blank'])
          && isDeepStrictEqual(attributeValues(tag, 'rel'), ['noopener']);
      }),
    'kindle-link': linksMatch(row(kindleHeading), { 'Kindle on Amazon': sequelKindle })
      && /<a [^>]* data-race-kindle>/.test(row(kindleHeading)),
    'format-jump': hero.includes('<a class="sequel-jump" href="#book-two-formats">See all formats &amp; prices')
      && hero.includes('<a class="cover-link" href="#book-two-formats"')
      && /<header\b[^>]*>[\s\S]*?<a class="nav-buy" href="#book-two-formats"[\s\S]*?<\/header>/.test(html)
      && attributeValues(html, 'id').filter(id => id === sequelJump.slice(1)).length === 1
      && /<div class="purchase-panel" id="book-two-formats" tabindex="-1"[^>]*>\s*<ul class="format-cards"/.test(module)
  };
}

export const homeGifts = [
  "https://adognamedfrog-shop.fourthwall.com/",
  "https://adognamedfrog-shop.fourthwall.com/products/team-frog-adult-tee",
  "https://adognamedfrog-shop.fourthwall.com/products/team-blaze-adult-tee",
  "https://adognamedfrog-shop.fourthwall.com/products/team-frog-youth-tee",
  "https://adognamedfrog-shop.fourthwall.com/products/team-blaze-youth-tee",
  "https://adognamedfrog-shop.fourthwall.com/products/the-big-barnyard-race-youth-tee",
  "https://adognamedfrog-shop.fourthwall.com/products/team-frog-adult-embroidered-cap",
  "https://adognamedfrog-shop.fourthwall.com/products/team-blaze-adult-embroidered-cap",
  "https://adognamedfrog-shop.fourthwall.com/products/team-frog-youth-embroidered-cap",
  "https://adognamedfrog-shop.fourthwall.com/products/team-blaze-youth-embroidered-cap",
  "https://adognamedfrog-shop.fourthwall.com/products/frog-friend-adult-embroidered-cap",
  "https://adognamedfrog-shop.fourthwall.com/products/frog-friend-youth-embroidered-cap",
  "https://adognamedfrog-shop.fourthwall.com/products/hitch-a-ride-printed-cap",
  "https://adognamedfrog-shop.fourthwall.com/products/complete-sticker-pack",
  "https://adognamedfrog-shop.fourthwall.com/products/pond-pasture-eight-sticker-sheet",
  "https://adognamedfrog-shop.fourthwall.com/products/the-big-barnyard-race-eight-sticker-sheet",
  "https://adognamedfrog-shop.fourthwall.com/products/team-frog-four-sticker-sheet",
  "https://adognamedfrog-shop.fourthwall.com/products/team-blaze-four-sticker-sheet",
  "https://adognamedfrog-shop.fourthwall.com/products/read-to-a-dog-organic-cotton-tote",
  "https://adognamedfrog-shop.fourthwall.com/products/the-big-barnyard-race-book-tote",
  "https://adognamedfrog-shop.fourthwall.com/products/one-more-page-11-oz-ceramic-mug",
  "https://adognamedfrog-shop.fourthwall.com/products/the-big-barnyard-race-race-day-mug",
  "https://adognamedfrog-shop.fourthwall.com/products/my-reading-journal-lined-hardcover"
];
export const raceGifts = [...homeGifts];

export function sequelPageLinkChecks(html) {
  const module = bookSection(html, 'big-barnyard-race');
  return {
    'sequel-module-links': isDeepStrictEqual(attributeValues(module, 'href', true), sequelHrefs),
    'page-link-set': hrefsMatch(pageBody(html).replace(module, ''), [
      '#main', './', '#big-barnyard-race', './#book-one', './#author', '#gift-shop',
      './#true-story', './#inside', '/libraries/', '/farm-dash/', sequelJump,
      ...raceGifts, sequelJump, './', contact, '/libraries/', 'privacy.html', sequelJump
    ])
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
  const title = module.match(/<h1\b[^>]*id="sequel-title"[^>]*>([\s\S]*?)<\/h1>/)?.[1];
  const byline = module.match(/<p class="sequel-byline">([\s\S]*?)<\/p>/)?.[1];
  const story = module.match(/<div class="sequel-story">([\s\S]*?)<\/div>/)?.[1] ?? '';
  const storyPart = /<(h[23]|p)>([^<]*)<\/\1>/g;
  const parts = [...story.matchAll(storyPart)];
  return {
    'sequel-title': title?.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() === sequelTitle,
    'sequel-byline': byline?.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() === 'By Joshua Lanham · Illustrated by Kelly Chuong'
      && module.indexOf(byline) < module.indexOf('data-order>'),
    'sequel-story': !story.replace(storyPart, '').trim()
      && /^h[23]$/.test(parts[0]?.[1] ?? '')
      && parts.slice(1).every(([, tag]) => tag === 'p')
      && isDeepStrictEqual(parts.map(([, , copy]) => copy.replace(/\s+/g, ' ').trim()), sequelStory),
    'sequel-release-date': /<p class="eyebrow">Book Two · <span data-race-label><\/span><time datetime="2026-12-31">December 31, 2026<\/time><\/p>/.test(module)
  };
}

const edition = (format, fields) => ({ '@type': 'Book', bookFormat: `https://schema.org/${format}`, ...fields });
const bookOneEditions = hardcoverUrl => [
  edition('Paperback', { isbn: '9798849208596', numberOfPages: 35, url: bookOneShared }),
  edition('Hardcover', { isbn: '9781088264652', url: hardcoverUrl }),
  edition('EBook', { url: bookOneShared })
];
const bookTwoEditions = [
  edition('Paperback', { isbn: '9798983435025' }),
  edition('Hardcover', { isbn: '9798983435032', url: sequelHardcover }),
  edition('EBook', { url: sequelKindle })
];

const editionsByPage = new Map([
  ['homepage', bookOneEditions(bookOneHardcoverBarnesNoble)],
  ['preorder', bookOneEditions(bookOneHardcoverAmazon)],
  ['sequel', bookTwoEditions]
]);

export function bookSchemaMatches(html, page) {
  const tags = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const multiple = page === 'homepage' || page === 'homepage-sequel';
  if (tags.length !== (multiple ? 3 : 1)) return false;
  const index = page === 'homepage-sequel' ? 2 : 0;
  if (index) page = 'sequel';
  let book;
  try {
    if (multiple) {
      const site = JSON.parse(tags[1][1]);
      if (site['@type'] !== 'WebSite' || site.url !== 'https://adognamedfrog.com/' ||
          site.mainEntity?.['@id'] !== 'https://adognamedfrog.com/big-barnyard-race.html#book' ||
          site.name !== 'A Dog Named Frog' || site.hasPart?.url !== 'https://adognamedfrog.com/farm-dash/') return false;
    }
    book = JSON.parse(tags[index][1]);
  } catch {
    return false;
  }
  if (book?.['@type'] !== 'Book' || !Array.isArray(book.workExample) || book.workExample.length !== 3) return false;

  if (page === 'sequel') {
    const url = 'https://adognamedfrog.com/big-barnyard-race.html';
    if (book.name !== sequelTitle || book.url !== url || book['@id'] !== url + '#book'
      || book.image !== 'https://adognamedfrog.com/assets/big-barnyard-race-cover.webp'
      || 'offers' in book || 'availability' in book) return false;
  }
  const expected = editionsByPage.get(page);
  return Boolean(expected) && expected.every(approved => book.workExample.some(actual => isDeepStrictEqual(actual, approved)))
    && (page === 'sequel' ? book.datePublished === '2026-12-31' : !('datePublished' in book));
}
