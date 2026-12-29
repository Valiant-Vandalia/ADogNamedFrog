const menu = document.querySelector('[data-menu]');
const nav = document.querySelector('[data-nav]');
const header = document.querySelector('[data-header]');

if (menu && nav) {
  const groups = [...nav.querySelectorAll('details')];
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
    nav.classList.toggle('open', open);
    if (!open) groups.forEach(group => { group.open = false; });
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const expanded = groups.find(group => group.open);
    if (expanded) {
      expanded.open = false;
      expanded.querySelector('summary').focus();
    } else if (nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  function closeOutside(event) {
    if (menu.contains(event.target)) return;
    if (!nav.contains(event.target)) {
      if (nav.classList.contains('open') || groups.some(group => group.open)) setMenu(false);
    } else {
      for (const group of groups) if (!group.contains(event.target)) group.open = false;
    }
  }
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('pointerdown', closeOutside);
  window.matchMedia('(max-width: 900px)').addEventListener?.('change', () => setMenu(false));
}

window.addEventListener('scroll', () => header?.classList.toggle('scrolled', scrollY > 12), { passive: true });

const preorderBanner = document.querySelector('.preorder-banner');
const mobileBuy = document.querySelector('[data-mobile-buy]');
if (preorderBanner && mobileBuy) {
  const updateMobileBuy = () => {
    mobileBuy.classList.toggle('is-visible', preorderBanner.getBoundingClientRect().bottom <= 72);
  };
  window.addEventListener('scroll', updateMobileBuy, { passive: true });
  window.addEventListener('resize', updateMobileBuy, { passive: true });
  updateMobileBuy();
}

const year = document.querySelector('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());

const slideshow = document.querySelector('[data-slideshow]');
if (slideshow) {
  const slides = [...slideshow.querySelectorAll('.slide')];
  const dots = [...slideshow.querySelectorAll('[data-slide-dot]')];
  let current = 0;

  const show = index => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === current);
      if (i === current) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };
  slideshow.querySelector('[data-slide-prev]').addEventListener('click', () => { show(current - 1); });
  slideshow.querySelector('[data-slide-next]').addEventListener('click', () => { show(current + 1); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); }));
}

// KDP specified UTC for print. Kindle has a date but no confirmed hour.
const race = document.querySelector('#big-barnyard-race');
if (race) {
  const launch = Date.parse('2026-12-31T00:00:00Z');
  const status = race.querySelector('.format-status[data-release-url]');
  const kindle = race.querySelector('[data-race-kindle]');
  const label = race.querySelector('[data-race-label]');
  const order = race.querySelector('[data-order]');
  const orderLabel = race.querySelector('[data-order-label]');
  let wakeup;
  let currentLink;
  let released;

  function syncEdition(url) {
    // A malformed, unrelated JSON-LD block must not disable purchases.
    for (const tag of document.querySelectorAll('script[type="application/ld+json"]')) {
      let book;
      try { book = JSON.parse(tag.textContent); } catch { continue; }
      if (book?.['@id'] !== 'https://adognamedfrog.com/big-barnyard-race.html#book') continue;
      if (!Array.isArray(book.workExample)) continue;
      const print = book.workExample.find(edition => edition?.isbn === '9798983435025'
        && edition.bookFormat === 'https://schema.org/Paperback');
      if (!print) continue;
      if (url) print.url = url;
      else delete print.url;
      tag.textContent = JSON.stringify(book);
    }
  }

  function updateRace() {
    clearTimeout(wakeup);
    const remaining = launch - Date.now();
    const live = remaining <= 0;
    // Recheck after clock corrections, including while the tab stays open.
    wakeup = setTimeout(updateRace, live ? 60000 : Math.min(remaining, 60000));
    if (released === live) return;
    released = live;

    // Keep the verified Kindle path until a valid print destination is released.
    if (order && orderLabel && kindle) {
      order.href = kindle.href;
      orderLabel.textContent = live ? 'Kindle on Amazon · $4.99' : 'Pre-order Kindle · $4.99';
    }
    if (label) label.textContent = live ? 'Published ' : 'Coming ';
    if (kindle) kindle.textContent = live ? 'Kindle on Amazon' : 'Pre-order Kindle';
    if (!status) return;
    if (!live) {
      status.textContent = 'Coming December 31';
      if (currentLink) {
        currentLink.replaceWith(status);
        currentLink = undefined;
        syncEdition();
      }
      return;
    }

    const url = status.dataset.releaseUrl;
    if (url !== 'https://www.amazon.com/dp/B0HXLWRSBV') {
      status.textContent = 'Find by ISBN 9798983435025';
      return;
    }
    const link = document.createElement('a');
    link.className = 'format-link';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Paperback on Amazon';
    status.replaceWith(link);
    if (order && orderLabel) {
      order.href = url;
      orderLabel.textContent = 'Paperback · $14.99';
    }
    currentLink = link;
    syncEdition(url);
  }

  updateRace();
  window.addEventListener('pageshow', updateRace);
  window.addEventListener('focus', updateRace);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(wakeup);
    else updateRace();
  });
}

// The printed artwork remains in the page when native dialogs are unavailable.
const reader = document.querySelector('.page-reader');
if (reader && typeof reader.showModal === 'function') {
  const pages = [...document.querySelectorAll('.story-image img')];
  const previous = reader.querySelector('[data-prev]');
  const next = reader.querySelector('[data-next]');
  let current = 0;
  function showPage(index) {
    if (!pages[index]) return;
    current = index;
    const image = pages[index].cloneNode();
    image.loading = 'eager';
    reader.querySelector('.reader-art').replaceChildren(image);
    reader.querySelector('[aria-live]').textContent = 'Illustration ' + (index + 1) + ' of ' + pages.length;
    previous.disabled = index === 0;
    next.disabled = index === pages.length - 1;
    if (document.activeElement?.disabled) (index === 0 ? next : previous).focus();
  }
  pages.forEach((image, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Enlarge illustration ' + (index + 1) + '. ' + image.alt);
    button.setAttribute('aria-haspopup', 'dialog');
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => { showPage(index); reader.showModal(); });
  });
  previous.addEventListener('click', () => showPage(current - 1));
  next.addEventListener('click', () => showPage(current + 1));
  reader.querySelector('[data-close]').addEventListener('click', () => reader.close());
  reader.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') showPage(current + 1);
    if (event.key === 'ArrowLeft') showPage(current - 1);
  });
}

// Use the public, spoiler-free opening scene. No media requests before a tap.
const trailer = document.querySelector('.trailer');
const trigger = document.querySelector('[data-preview]');
if (trigger && trailer && typeof trailer.showModal === 'function') {
  const clip = trailer.querySelector('video');
  const status = trailer.querySelector('[role="status"]');
  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    trailer.showModal();
    status.textContent = '';
    if (!clip.hasAttribute('src') || clip.error) {
      const track = document.createElement('track');
      track.kind = 'captions';
      track.label = 'English';
      track.srclang = 'en';
      track.default = true;
      track.src = 'assets/race/the-challenge.vtt';
      clip.replaceChildren(track);
      clip.src = 'assets/race/the-challenge.mp4';
    }
    clip.currentTime = 0;
    clip.play().catch(error => {
      if (!trailer.open || error.name === 'AbortError') return;
      status.textContent = clip.error
        ? 'The preview couldn’t load. Close it and try again, or see editions below.'
        : 'Press play to start the preview.';
    });
  });
  trailer.querySelector('[data-close]').addEventListener('click', () => trailer.close());
  trailer.querySelector('a').addEventListener('click', () => trailer.close());
  trailer.addEventListener('close', () => clip.pause());
  clip.addEventListener('error', () => {
    status.textContent = 'The preview couldn’t load. Close it and try again, or see editions below.';
  });
  clip.addEventListener('playing', () => { status.textContent = ''; });
  window.addEventListener('pagehide', () => clip.pause());
  document.addEventListener('visibilitychange', () => { if (document.hidden) clip.pause(); });
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right
      || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

// Third-party catalog thumbnails can fail independently of the product pages.
for (const photo of document.querySelectorAll('.gift-product img')) {
  const omitBrokenPreview = () => { photo.hidden = true; };
  photo.addEventListener('error', omitBrokenPreview, { once: true });
  if (photo.complete && !photo.naturalWidth) omitBrokenPreview();
}
