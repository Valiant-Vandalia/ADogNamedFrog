const menu = document.querySelector('[data-menu]');
const nav = document.querySelector('[data-nav]');
const header = document.querySelector('[data-header]');

if (menu && nav) {
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
    setMenu(false);
    menu.focus();
  });
  function closeOutside(event) {
    if (nav.classList.contains('open') && !menu.contains(event.target) && !nav.contains(event.target)) setMenu(false);
  }
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('pointerdown', closeOutside);
  window.matchMedia('(max-width: 780px)').addEventListener?.('change', () => setMenu(false));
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

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reducedMotion || !('IntersectionObserver' in window)) {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

const year = document.querySelector('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());

const slideshow = document.querySelector('[data-slideshow]');
if (slideshow) {
  const slides = [...slideshow.querySelectorAll('.slide')];
  const dots = [...slideshow.querySelectorAll('[data-slide-dot]')];
  let current = 0;
  let timer = null;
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
  const start = () => {
    if (timer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = window.setInterval(() => show(current + 1), 4500);
  };
  const stop = () => {
    window.clearInterval(timer);
    timer = null;
  };
  slideshow.querySelector('[data-slide-prev]').addEventListener('click', () => { show(current - 1); });
  slideshow.querySelector('[data-slide-next]').addEventListener('click', () => { show(current + 1); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); }));
  slideshow.addEventListener('pointerenter', stop);
  slideshow.addEventListener('pointerleave', start);
  slideshow.addEventListener('focusin', stop);
  slideshow.addEventListener('focusout', start);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  start();
}

// KDP specified UTC for print. Kindle has a date but no confirmed hour.
const race = document.querySelector('#big-barnyard-race');
if (race) {
  const launch = Date.parse('2026-12-31T00:00:00Z');
  const status = race.querySelector('.format-status[data-release-url]');
  const kindle = race.querySelector('[data-race-kindle]');
  const label = race.querySelector('[data-race-label]');
  const promo = document.querySelector('[data-race-promo]');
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

    if (promo) promo.textContent = live ? 'Shop Book Two · The Big Barnyard Race' : 'Book Two · Coming December 31, 2026';
    if (label) label.textContent = live ? 'Published ' : 'Coming ';
    if (kindle) kindle.textContent = live ? 'Kindle on Amazon' : 'Pre-order Kindle';
    if (!status) return;
    if (!live) {
      status.textContent = 'December 31 at 00:00 UTC';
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

// The poster is the only preview resource loaded before a visitor asks to watch.
const preview = document.querySelector('.dash-preview');
if (preview) {
  const clip = preview.querySelector('video');
  const poster = preview.querySelector('img');
  const playClip = preview.querySelector('[data-play-clip]');
  const watch = preview.querySelector('[data-watch]');
  const message = preview.querySelector('[role="status"]');
  let attempt = 0;

  function failed() {
    attempt++;
    clip.hidden = true;
    poster.hidden = false;
    playClip.hidden = false;
    clip.pause();
    clip.removeAttribute('src');
    clip.load();
    watch.textContent = 'Retry preview';
    message.textContent = 'The preview didn’t load. You can still play the game.';
  }

  watch.hidden = false;
  playClip.hidden = false;
  playClip.addEventListener('click', () => {
    watch.focus({ preventScroll: true });
    watch.click();
  });
  watch.addEventListener('click', () => {
    if (!clip.paused) {
      clip.pause();
      return;
    }
    const ticket = ++attempt;
    if (!clip.hasAttribute('src')) {
      clip.poster = poster.currentSrc || poster.src;
      clip.src = 'assets/farm-dash-gameplay.mp4';
      clip.hidden = false;
      poster.hidden = true;
      playClip.hidden = true;
    }
    if (clip.ended) clip.currentTime = 0;
    message.textContent = '';
    watch.textContent = 'Loading…';
    clip.play().catch(error => {
      if (attempt === ticket && error.name !== 'AbortError') failed();
    });
  });
  clip.addEventListener('playing', () => {
    message.textContent = '';
    watch.textContent = 'Pause preview';
  });
  clip.addEventListener('error', () => {
    if (clip.hasAttribute('src')) failed();
  });
  clip.addEventListener('pause', () => {
    if (clip.hidden) return;
    message.textContent = '';
    watch.textContent = clip.ended ? 'Replay preview' : 'Resume preview';
  });
  clip.addEventListener('ended', () => { watch.textContent = 'Replay preview'; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clip.pause(); });
  window.addEventListener('pagehide', () => clip.pause());
}
