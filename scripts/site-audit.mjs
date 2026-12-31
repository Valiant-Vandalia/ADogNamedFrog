#!/usr/bin/env node

import { access, readFile, readdir } from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import { createHash } from 'node:crypto';
import { extname, relative, resolve, sep } from 'node:path';
import process from 'node:process';
import {
  homeGifts, raceGifts, amazonHrefs, approvedAmazonHref, bookOneHardcoverBarnesNoble, sequelHardcover, sequelHardcoverBarnesNoble, bookSchemaMatches, farmDashChecks, gameInExploreOnly, homepageModuleChecks,
  sequelCopyChecks, sequelPageLinkChecks, sequelPurchaseChecks, soldOutFormatsMatch
} from './book-contract.mjs';

const root = resolve(import.meta.dirname, '..');
const jsonMode = process.argv.includes('--json');
const liveMode = process.argv.includes('--live');
const results = [];

const record = (name, ok, detail) => results.push({ name, ok: Boolean(ok), detail });
const readText = path => readFile(resolve(root, path), 'utf8');
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}=["']([^"']+)["']`, 'i'))?.[1] ?? null;
const digest = value => createHash('sha256').update(value).digest('hex');
const raceAssets = [
  'Fraunces_700Bold.woff', 'Fraunces_700Bold_Italic.woff', 'Nunito_400Regular.woff', 'Nunito_700Bold.woff',
  'font-licenses.txt', 'logotype.webp', 'meadow.webp', 'pup.webp', 'rivals.webp', 'the-challenge.mp4', 'the-challenge.vtt'
].map(file => 'assets/race/' + file);

async function exists(path) {
  try {
    await access(resolve(root, path), fsConstants.R_OK);
    return true;
  } catch {
    return false;
  }
}

function jpegSize(buffer) {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);
    const isSof = [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker);
    if (isSof) return { width: buffer.readUInt16BE(offset + 7), height: buffer.readUInt16BE(offset + 5) };
    if (!length || length < 2) break;
    offset += 2 + length;
  }
  return null;
}

function pngSize(buffer) {
  const signature = '89504e470d0a1a0a';
  if (buffer.subarray(0, 8).toString('hex') !== signature) return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function webpSize(buffer) {
  if (buffer.subarray(0, 4).toString() !== 'RIFF' || buffer.subarray(8, 12).toString() !== 'WEBP') return null;
  const chunk = buffer.subarray(12, 16).toString();
  if (chunk === 'VP8X') {
    const width = 1 + buffer[24] + (buffer[25] << 8) + (buffer[26] << 16);
    const height = 1 + buffer[27] + (buffer[28] << 8) + (buffer[29] << 16);
    return { width, height };
  }
  if (chunk === 'VP8L' && buffer[20] === 0x2f) {
    const bits = (buffer[21] | (buffer[22] << 8) | (buffer[23] << 16) | (buffer[24] << 24)) >>> 0;
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
  }
  if (chunk === 'VP8 ') {
    for (let i = 20; i + 9 < Math.min(buffer.length, 80); i += 1) {
      if (buffer[i] === 0x9d && buffer[i + 1] === 0x01 && buffer[i + 2] === 0x2a) {
        return {
          width: buffer.readUInt16LE(i + 3) & 0x3fff,
          height: buffer.readUInt16LE(i + 5) & 0x3fff
        };
      }
    }
  }
  return null;
}

async function imageSize(path) {
  const buffer = await readFile(resolve(root, path));
  switch (extname(path).toLowerCase()) {
    case '.jpg':
    case '.jpeg': return jpegSize(buffer);
    case '.png': return pngSize(buffer);
    case '.webp': return webpSize(buffer);
    case '.svg': {
      const text = buffer.toString('utf8');
      const w = /<svg[^>]*\bwidth="(\d+)"/.exec(text);
      const h = /<svg[^>]*\bheight="(\d+)"/.exec(text);
      return w && h ? { width: Number(w[1]), height: Number(h[1]) } : null;
    }
    default: return null;
  }
}

function localReference(value) {
  if (!value || /^(?:https?:|mailto:|tel:|data:|#)/i.test(value)) return null;
  return value.split(/[?#]/)[0].replace(/^\.\//, '');
}

const libraryFiles = [
  'libraries/Frog-Library-Sheet.pdf',
  'libraries/Is-Frog-Real.pdf',
  'libraries/frog-opening.mp3',
  'libraries/index.html',
  'libraries/library.css',
  'libraries/library.js',
];

async function auditLocal() {
  const analyticsFiles = ['analytics.js', 'analytics.css', 'privacy.html'];
  const required = [...analyticsFiles, ...libraryFiles, 'index.html', 'preorder.html', 'big-barnyard-race.html', 'game.html', '404.html', 'robots.txt', 'sitemap.xml', 'script.js', 'styles.css', '_config.yml'];
  for (const path of required) record(`required:${path}`, await exists(path), path);

  const [index, preorder, sequel, game, notFound, robots, sitemap, scriptJs, tuneJs] = await Promise.all([
    readText('index.html'), readText('preorder.html'), readText('big-barnyard-race.html'), readText('game.html'), readText('404.html'), readText('robots.txt'), readText('sitemap.xml'), readText('script.js'), readText('frog-tune.js')
  ]);
  const publishFiles = JSON.parse(await readText('site-files.json'));
  const pagesConfig = await readText('_config.yml');

  record('homepage:canonical', /<link rel="canonical" href="https:\/\/adognamedfrog\.com\/">/.test(index), 'canonical homepage URL');
  record('homepage:description', /<meta name="description" content="[^"]+">/.test(index), 'meta description present');
  record('homepage:og-image-alt', /<meta property="og:image:alt" content="Cover of A Dog Named Frog and the Big Barnyard Race">/.test(index)
    && index.includes('property="og:image" content="https://adognamedfrog.com/assets/big-barnyard-race-cover.webp"'),
    'the social card uses the sequel cover and title');
  record('homepage:no-retired-game', !/Frog(?:'|’)?s Quest|game\.html|frog-quest|fishing game/i.test(index), 'no retired game promotion');
  record('homepage:current-email', /mailto:joshualanham55@gmail\.com/.test(index) && !/ADogNamedFrog@VandaliaVirtual\.com/i.test(index), 'current public contact only');

  const publicHtml = index + preorder + sequel;
  const amazonLinks = amazonHrefs(publicHtml + game + notFound);
  record('public:amazon-links', amazonLinks.length > 0 && amazonLinks.every(approvedAmazonHref), `${amazonLinks.length} Amazon links use approved book destinations`);
  const otherMarkup = preorder + game + notFound + tuneJs;
  record('public:paperback-release-scope', !/B0HXLWRSBV|\bdata-release-url\b/i.test(otherMarkup)
    && !/B0HXLWRSBV|\bdata-release-url\s*=/i.test(scriptJs.replace("if (url !== 'https://www.amazon.com/dp/B0HXLWRSBV')", '')),
    'only the two sequel surfaces and exact destination guard may name the paperback');
  for (const [check, ok] of Object.entries(homepageModuleChecks(index))) {
    record(`homepage:${check}`, ok, 'approved homepage links and Book One format rows');
  }
  for (const [check, ok] of Object.entries(sequelPageLinkChecks(sequel))) {
    record(`sequel:${check}`, ok, 'approved Book Two page links, including the header, footer, and format jump');
  }
  record('preorder:book-one-formats', soldOutFormatsMatch(preorder), 'sold-out panel has three correctly labeled format links');
  for (const [page, html] of [['homepage', index], ['sequel', sequel]]) {
    for (const [check, ok] of Object.entries(sequelPurchaseChecks(html))) {
      record(`${page}:${check}`, ok, 'Book Two prices, destinations, and print release statuses');
    }
    for (const [check, ok] of Object.entries(sequelCopyChecks(html))) {
      record(`${page}:${check}`, ok, 'approved Book Two title, back-cover copy, and release date');
    }
  }

  record('homepage:no-signed-promo', !/signed-promo|href="preorder\.html"/.test(index), 'signed-copy promo and preorder links removed from the homepage');
  record('homepage:no-intake', !/preorder-form|signed-hardcover|farm-tune-toggle|frog-tune\.js|<iframe\b/i.test(index), 'no intake on the homepage; the tune lives only on the preorder page');
  record('site:nav-signed-copies', !/<a href="preorder.html">/.test(index) && /<a href="#signed-hardcover">Signed Copies<\/a>/.test(preorder), 'homepage nav no longer links the preorder page; the preorder page keeps its own section anchor');
  record('preorder:canonical', /<link rel="canonical" href="https:\/\/adognamedfrog\.com\/preorder\.html">/.test(preorder), 'canonical preorder URL');
  record('preorder:sold-out-copy', preorder.includes('All 25 signed hardcovers are spoken for'), 'sold-out notice carries the approved copy');
  record('public:no-christmas', !/christmas/i.test(publicHtml), 'no Christmas wording on any public book page, any case');
  const stylesheetVersion = html => html.match(/href="styles\.css\?v=([0-9a-z]+)"/i)?.[1];
  const scriptVersion = html => html.match(/<script src="script\.js\?v=([0-9a-z]+)" defer><\/script>/i)?.[1];
  record('public:release-script', Boolean(scriptVersion(index)) && scriptVersion(index) === scriptVersion(sequel),
    'both Book Two surfaces load the same versioned release script');
  record('public:asset-version', Boolean(stylesheetVersion(index)) && stylesheetVersion(index) === stylesheetVersion(sequel) && Boolean(stylesheetVersion(preorder)), 'both redesigned pages use the same versioned stylesheet and preorder keeps its versioned reference');
  const section = preorder.match(/<section\b[^>]*id="signed-hardcover"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  record('public:no-ordering', ![index, preorder, sequel, game, notFound].some(page => /<form\b/i.test(page)) && !/entry\.\d+|forms\.gle|docs\.google\.com\/forms/.test(publicHtml + game + notFound + scriptJs + tuneJs), 'no form or Google Forms destination on any public page or script');
  record('preorder:no-iframe', !/<iframe\b/i.test(preorder), 'no embedded iframe');
  record('preorder:farm-tune', /<button\b[^>]*id="farm-tune-toggle"/.test(section) && /<script\b[^>]*src="frog-tune.js"[^>]*\bdefer/.test(preorder) && await exists('frog-tune.js'), 'music toggle and local tune module');
  record('preorder:preorder-art', ['portrait-frog.svg', 'sunny-valley-backdrop.svg'].every(file => section.includes(`assets/preorder-art/${file}`)), 'approved portrait and valley banner');
  record('public:external-links', [index, preorder, sequel].every(html => [...html.matchAll(/<a\b[^>]*>/gi)].every(([tag]) => {
    const href = attr(tag, 'href');
    if (!/^(?:https?:)?\/\//i.test(href ?? '')) return true;
    return (html === index && homeGifts.includes(href)) || (html === sequel && raceGifts.includes(href)) || amazonLinks.includes(href) || href === 'https://www.wsaz.com/2022/11/07/bookmark-monday-dog-named-frog/'
      || ((html === index || html === sequel) && [sequelHardcover, sequelHardcoverBarnesNoble].includes(href))
      || (html === index && href === bookOneHardcoverBarnesNoble);
  })), 'approved book, press and Fourthwall gift links');

  record('homepage:json-ld', bookSchemaMatches(index, 'homepage'), 'three Book One editions with the Barnes & Noble hardcover URL and paperback page count');
  record('preorder:json-ld', bookSchemaMatches(preorder, 'preorder'), 'three Book One editions with the Amazon hardcover URL and paperback page count');
  record('homepage:sequel-json-ld', bookSchemaMatches(index, 'homepage-sequel'), 'separate Book Two metadata');
  record('sequel:json-ld', bookSchemaMatches(sequel, 'sequel'), 'sequel release date, both print ISBNs, hardcover and Kindle URLs');

  record('game:noindex', /name="robots" content="noindex, nofollow, noarchive"/.test(game), 'retired route is no-index');
  record('game:redirect', /http-equiv="refresh" content="0;url=\.\/"/.test(game) && /window\.location\.replace\("\.\/"\)/.test(game), 'retired route returns to homepage');
  record('game:not-marketed', !/frog-quest\.js|frog-quest\.css|data-game-|<canvas|Play Frog(?:'|’)?s Quest/i.test(game), 'no playable wrapper');

  record('robots:sitemap', /Sitemap: https:\/\/adognamedfrog\.com\/sitemap\.xml/.test(robots), 'absolute sitemap URL');
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const publicRoutes = ['/', '/preorder.html', '/big-barnyard-race.html', '/libraries/', '/farm-dash/'];
  record('sitemap:public-pages', (sitemap.match(/<loc>/g) ?? []).length === publicRoutes.length && sitemapUrls.length === publicRoutes.length && publicRoutes.every(path => sitemapUrls.includes(`https://adognamedfrog.com${path}`)) && !/game\.html|frog-quest/i.test(sitemap), 'canonical book pages and the playable Farm Dash route');
  record('404:root-link', /<a href="\/">Return home<\/a>/.test(await readText('404.html')), 'nested missing pages return to the homepage');
  record(
    'publish:allowlist',
    publishFiles.filter(path => !path.startsWith('farm-dash/')).length === 33 + raceAssets.length + analyticsFiles.length + libraryFiles.length
      && [...raceAssets, ...analyticsFiles, ...libraryFiles, 'assets/farm-dash-gameplay.webp', 'assets/farm-dash-gameplay-640.webp',
        'assets/farm-dash-gameplay.mp4', 'preorder.html', 'big-barnyard-race.html', 'assets/big-barnyard-race-cover.webp',
        'frog-tune.js', 'assets/preorder-art/hardcover-sunlit-tray.webp', 'assets/preorder-art/hardcover-cover.webp',
        'assets/preorder-art/hardcover-blue-spine.webp', 'assets/preorder-art/hardcover-gold-lettering.webp',
        'assets/preorder-art/portrait-frog.svg', 'assets/preorder-art/sunny-valley-backdrop.svg'].every(path => publishFiles.includes(path))
      && !publishFiles.some(path => /(?:^|\/)(?:tests|scripts|vendor|production|game)(?:\/|$)|frog-quest|GAME_PROGRESS|WEEKLY_SITE_WORKFLOW/i.test(path)),
    `${publishFiles.length} explicit production files; internal source excluded`
  );
  for (const [check, ok] of Object.entries(farmDashChecks(publishFiles))) {
    record(`farm-dash:${check}`, ok, 'public game files and cover and four narrated pages');
  }
  // Guard branch-based Pages builds too. Nothing extra should live in the public game folder.
  const gameFiles = new Set(publishFiles.filter(path => path.startsWith('farm-dash/')));
  const entries = await exists('farm-dash')
    ? await readdir(resolve(root, 'farm-dash'), { recursive: true, withFileTypes: true }) : [];
  const sources = entries.filter(entry => !entry.isDirectory());
  const exact = sources.length === gameFiles.size && sources.every(entry =>
    entry.isFile() && gameFiles.has(relative(root, resolve(entry.parentPath, entry.name)).split(sep).join('/')));
  record('farm-dash:allowlist-match', exact, 'game folder matches the explicit release list');
  record(
    'publish:legacy-pages-exclusions',
    ['assets/game', 'assets/production', 'frog-quest.js', 'tests', 'vendor', 'SITE_MAINTENANCE.md'].every(path => pagesConfig.includes(`- ${path}`)) && !(await exists('.nojekyll')),
    'legacy branch publishing applies the internal-file exclusions'
  );

  const publicSources = await Promise.all([...analyticsFiles, ...libraryFiles.filter(file => /[.](html|css|js)$/.test(file)), 'index.html', 'preorder.html', 'big-barnyard-race.html', 'game.html', '404.html', 'styles.css', 'script.js', 'frog-tune.js', 'robots.txt', 'sitemap.xml'].map(async path => [path, await readText(path)]));
  const leakage = /(?:\/Users\/|\/home\/|file:\/\/|agent_attachment|workspace\/scratch)/i;
  const leakedFiles = publicSources.filter(([, content]) => leakage.test(content)).map(([path]) => path);
  record('public:no-local-paths', leakedFiles.length === 0, leakedFiles.length ? leakedFiles.join(', ') : 'no machine-local references');

  const tags = [...publicHtml.matchAll(/<(?:img|script|link)\b[^>]*>/gi)].map(match => match[0]);
  const refs = new Set();
  for (const tag of tags) {
    const value = attr(tag, 'src') ?? attr(tag, 'href');
    const path = localReference(value);
    if (path) refs.add(path);
  }
  const missing = [];
  for (const path of refs) if (!publishFiles.includes(path) || !(await exists(path))) missing.push(path);
  record('assets:references', missing.length === 0, missing.length ? `missing: ${missing.join(', ')}` : `${refs.size} local references resolve`);

  const imageTags = [...publicHtml.matchAll(/<img\b[^>]*>/gi)].map(match => match[0]);
  const giftImages = new Set([
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/e293c821-75d4-444e-ac0a-71dd76813d51.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/db2426a2-cd37-467f-aec7-35f9479316cd.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/eba6eb08-41c9-4913-9e5f-b12ca15b049f.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/391c6283-582d-4678-b746-61172cf98dad.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/4c5f20d4-a566-4163-a403-71e37ff74052.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/82abd932-ffc8-4455-8ba2-26e544613685.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/70c13a00-97eb-4535-9afc-b7fb32f82d92.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/27b6eaee-e406-47d5-aa40-a2751b318755.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/3fa6a592-4d41-4cce-95a9-90665dc5ce6c.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/783e9bff-f88f-4041-8f6e-3cbfdcd59704.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/18da58bc-c61d-43f1-910b-8433cc65e522.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/b3d070a2-c296-48e4-b86b-ef4232ff64f2.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/09e19b44-fc26-4ea2-b280-08bb4e9532b0.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/792df640-6022-4382-b59b-a70f10c23f27.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/c738be7e-3ade-4c40-99b3-ee067f30f891.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/6d0da600-ef2d-49d9-9098-2a630597d2ea.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/64b69216-1f2f-4dce-8119-54705d4894b7.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/3ebf2622-cc60-4388-897e-8f8576e737a7.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/2689efcb-78d9-4cdc-8731-57fc714cd2e5.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/5817959b-b140-4fa7-a7b1-7082ca63322c.webp",
    "https://cdn.fourthwall.com/customizations/sh_a7550966-5b8d-4ef7-9f65-82cef55ed22e/2392033f-2bbf-401b-b358-069bef624dff.webp"
  ]);
  const dimensionProblems = [];
  for (const tag of imageTags) {
    const rawSrc = attr(tag, 'src');
    const src = localReference(rawSrc);
    const width = Number(attr(tag, 'width'));
    const height = Number(attr(tag, 'height'));
    if (giftImages.has(rawSrc)) {
      if (width !== 1536 || height !== 2048) dimensionProblems.push('Fourthwall product image expected 1536x2048');
      continue;
    }
    if (rawSrc && rawSrc.startsWith('data:')) {
      if (!width || !height) dimensionProblems.push('embedded image: missing declared dimensions');
      continue;
    }
    if (!src || !width || !height) {
      dimensionProblems.push(`${src ?? 'unknown image'}: missing declared dimensions`);
      continue;
    }
    const actual = await imageSize(src);
    if (!actual) {
      dimensionProblems.push(`${src}: unsupported image format`);
      continue;
    }
    if (actual.width !== width || actual.height !== height) {
      dimensionProblems.push(`${src}: declared ${width}x${height}, actual ${actual.width}x${actual.height}`);
    }
  }
  record('images:intrinsic-dimensions', dimensionProblems.length === 0, dimensionProblems.length ? dimensionProblems.join('; ') : `${imageTags.length} image declarations match`);
}

async function auditLive() {
  const base = 'https://adognamedfrog.com';
  const routes = ['/', '/preorder.html', '/big-barnyard-race.html', '/libraries/', '/robots.txt', '/sitemap.xml', '/game.html', '/farm-dash/'];
  for (const route of routes) {
    try {
      const response = await fetch(`${base}${route}`, { redirect: 'manual' });
      const body = await response.text();
      record(`live:${route}`, response.status === 200, `HTTP ${response.status}`);
      if (route === '/') {
        record('live:homepage-no-retired-game', !/Frog(?:'|’)?s Quest|game\.html|frog-quest|fishing game/i.test(body), 'no retired game promotion');
      }
      if (route === '/' || route === '/big-barnyard-race.html') {
        record('live:game-menu:' + route, gameInExploreOnly(body), 'the only game link is in the closed Explore menu');
        record('live:sequel-orders:' + route, Object.values(sequelPurchaseChecks(body)).every(Boolean),
          'sequel order link, prices, edition anchors and release guard match the expected markup');
      }
      if (route === '/farm-dash/') {
        record('live:game-search', body.includes('name="farm-release" content="farm-dash-storybook"') &&
          body.includes('rel="canonical" href="https://adognamedfrog.com/farm-dash/"') &&
          !/noindex/i.test(body + (response.headers.get('x-robots-tag') ?? '')), 'playable game is indexable');
      }
      if (route === '/game.html') record('live:game-noindex', /noindex, nofollow, noarchive/.test(body), 'retired route remains no-index');
    } catch (error) {
      record(`live:${route}`, false, error.message);
    }
  }

  for (const route of ['/frog-quest.js', '/GAME_PROGRESS.md', '/tests/public-site.test.mjs', '/assets/game/environment/v3/barnyard.webp',
    '/farm-dash/check-rc1.html', '/farm-dash/story/movie.mp4', '/farm-dash/story/captions.vtt', '/farm-dash/story/05.webp', '/farm-dash/story/5.mp3']) {
    try {
      const response = await fetch(`${base}${route}`, { redirect: 'manual' });
      record(`live:private:${route}`, response.status === 404, `HTTP ${response.status}`);
    } catch (error) {
      record(`live:private:${route}`, false, error.message);
    }
  }

  for (const route of [...[...raceAssets, ...libraryFiles].map(path => '/' + path), '/farm-dash/cinema31/1.mp4', '/farm-dash/cinema31/1.vtt',
    '/assets/farm-dash-gameplay.webp', '/assets/farm-dash-gameplay-640.webp', '/assets/farm-dash-gameplay.mp4', '/sitemap.xml', '/index.html', '/preorder.html', '/big-barnyard-race.html', '/assets/big-barnyard-race-cover.webp', '/frog-tune.js', '/styles.css', '/script.js',
    '/farm-dash/index.html', '/farm-dash/sw.js', '/farm-dash/game.js', '/farm-dash/manifest.webmanifest', '/farm-dash/story/04.webp', '/farm-dash/story/4.mp3']) {
    try {
      const [local, response] = await Promise.all([readFile(resolve(root, route.slice(1))), fetch(`${base}${route}`)]);
      const remote = Buffer.from(await response.arrayBuffer());
      record(`live:artifact:${route}`, response.status === 200 && digest(local) === digest(remote), response.status === 200 ? 'SHA-256 matches release source' : `HTTP ${response.status}`);
    } catch (error) {
      record(`live:artifact:${route}`, false, error.message);
    }
  }

  try {
    const response = await fetch('http://adognamedfrog.com/', { redirect: 'manual' });
    const location = response.headers.get('location') ?? '';
    record('live:https-redirect', [301, 302, 307, 308].includes(response.status) && location.startsWith('https://adognamedfrog.com/'), `HTTP ${response.status}${location ? ` to ${location}` : ''}`);
  } catch (error) {
    record('live:https-redirect', false, error.message);
  }
}

await auditLocal();
if (liveMode) await auditLive();

const failed = results.filter(result => !result.ok);
const report = {
  generatedAt: new Date().toISOString(),
  mode: liveMode ? 'local+live' : 'local',
  passed: results.length - failed.length,
  failed: failed.length,
  checks: results
};

if (jsonMode) {
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} else {
  for (const result of results) process.stdout.write(`${result.ok ? 'PASS' : 'FAIL'} ${result.name} — ${result.detail}\n`);
  process.stdout.write(`\n${report.passed}/${results.length} checks passed\n`);
}

if (failed.length) process.exitCode = 1;
