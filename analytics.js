// Only the three public book pages load this module. Keep the game and policy untagged.
(() => {
  'use strict';
  const measurementId = 'G-HVZ599LDL5';
  const pages = ['/', '/index.html', '/big-barnyard-race.html', '/preorder.html'];
  if (location.origin !== 'https://adognamedfrog.com' || !pages.includes(location.pathname)
      || !/^G-[A-Z0-9]{8,14}$/.test(measurementId) || window.top !== window.self) return;

  const settings = document.querySelector('[data-analytics-settings]');
  if (!settings) return;
  const choiceKey = 'frog.analytics.v1';
  const disableKey = 'ga-disable-' + measurementId;
  const privacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  let active = false;
  let loaded = false;
  let editing = false;
  const notice = document.createElement('aside');
  notice.className = 'analytics-choice';
  notice.setAttribute('aria-label', 'Optional analytics');
  notice.hidden = true;
  notice.innerHTML = `
    <p><strong>For grown-ups</strong> May we use Google Analytics cookies to count visits and link clicks? <a href="/privacy.html">Privacy</a></p>
    <div>
      <button type="button" data-analytics-decline>No thanks</button>
      <button type="button" data-analytics-allow>Allow (18+)</button>
    </div>`;
  const decline = notice.querySelector('[data-analytics-decline]');
  const allow = notice.querySelector('[data-analytics-allow]');
  document.body.append(notice);

  // Session-only choice. A new visitor, unavailable storage or a privacy signal defaults to off.
  function choice() {
    if (privacySignal) return 'no';
    try { return sessionStorage.getItem(choiceKey); } catch { return null; }
  }

  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    if (active || privacySignal) return;
    active = true;
    window[disableKey] = false;
    if (loaded) {
      gtag('consent', 'update', {analytics_storage: 'granted'});
      return;
    }
    loaded = true;
    // Basic consent mode. No requests to Google until an adult opts in.
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      analytics_storage: 'granted'
    });
    gtag('set', 'ads_data_redaction', true);
    gtag('js', new Date());
    // Report only the known book path and referring origin, never a query string or fragment.
    const ref = document.referrer ? new URL(document.referrer) : null;
    gtag('config', measurementId, {
      // Use the Google tag's own page view only. A separate event double-counts this stream.
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 0,
      cookie_flags: 'SameSite=Lax;Secure',
      page_location: location.origin + (location.pathname === '/index.html' ? '/' : location.pathname),
      page_referrer: ref && /^https?:$/.test(ref.protocol) ? ref.origin + '/' : ''
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'origin';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
  }

  function stop() {
    active = false;
    window[disableKey] = true;
    if (loaded) gtag('consent', 'update', {analytics_storage: 'denied'});
    for (const name of ['_ga', '_ga_' + measurementId.slice(2)]) {
      for (const domain of ['', '; Domain=adognamedfrog.com']) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax' + domain;
      }
    }
  }

  function show(open) {
    notice.hidden = !open;
    document.body.classList.toggle('analytics-visible', open);
    settings.setAttribute('aria-expanded', String(open));
    settings.textContent = active ? 'Analytics on' : 'Analytics off';
    decline.textContent = active ? 'Turn off' : 'No thanks';
    allow.textContent = active ? 'Keep on' : 'Allow (18+)';
  }

  function choose(value) {
    try { sessionStorage.setItem(choiceKey, value); } catch { /* current page only */ }
    if (value === 'yes') start();
    else stop();
    show(false);
    if (editing) settings.focus({preventScroll:true});
    editing = false;
  }

  decline.addEventListener('click', () => choose('no'));
  allow.addEventListener('click', () => choose('yes'));
  settings.addEventListener('click', () => {
    editing = true;
    show(true);
    decline.focus();
  });
  notice.addEventListener('keydown', e => {
    if (e.key === 'Escape') choose(active ? 'yes' : 'no');
  });
  const restore = () => {
    const saved = choice();
    if (saved === 'yes') start();
    else if (active || privacySignal) stop();
    settings.hidden = privacySignal;
    show(!saved);
  };
  restore();
  window.addEventListener('pageshow', e => { if (e.persisted) restore(); });

  // Only fixed event labels. Retail clicks are interest, never proof of a purchase.
  document.addEventListener('click', e => {
    if (!active) return;
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.id === 'visits') return gtag('event', 'visit_inquiry_click');
    if (link.hostname === 'adognamedfrog-shop.fourthwall.com') {
      return gtag('event', 'gift_shop_click', {placement: link.matches('.gift-product') ? 'product' : 'all'});
    }
    if (link.hostname === 'www.barnesandnoble.com') return gtag('event', 'barnes_noble_click');
    if (link.hostname !== 'www.amazon.com' || !link.pathname.includes('/dp/')) return;
    const format = link.textContent.match(/paperback|kindle|hardcover/i);
    gtag('event', 'amazon_click', {
      book: link.closest('#big-barnyard-race') ? 'book_two' : 'book_one',
      edition: format ? format[0].toLowerCase() : 'other',
      placement: link.matches('[data-order]') ? 'hero' : 'editions'
    });
  }, true);
  // Resuming playback after buffering is not a second trailer visit.
  let trailerCounted = false;
  document.querySelector('.trailer')?.addEventListener('close', () => { trailerCounted = false; });
  document.querySelector('.trailer video')?.addEventListener('playing', () => {
    if (active && !trailerCounted) {
      trailerCounted = true;
      gtag('event', 'trailer_play');
    }
  });
})();
