const menu = document.querySelector('[data-menu]');
const nav = document.querySelector('[data-nav]');
const header = document.querySelector('[data-header]');

menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  nav?.classList.toggle('open', !open);
  menu.querySelector('.sr-only').textContent = open ? 'Open menu' : 'Close menu';
});

nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menu?.setAttribute('aria-expanded', 'false');
  const label = menu?.querySelector('.sr-only');
  if (label) label.textContent = 'Open menu';
  nav.classList.remove('open');
}));

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !nav?.classList.contains('open')) return;
  nav.classList.remove('open');
  menu?.setAttribute('aria-expanded', 'false');
  const label = menu?.querySelector('.sr-only');
  if (label) label.textContent = 'Open menu';
  menu?.focus();
});

window.addEventListener('scroll', () => header?.classList.toggle('scrolled', scrollY > 12), { passive: true });

const hero = document.querySelector('.hero, .preorder-banner');
const sequelFormats = document.querySelector('.sequel-formats');
const mobileBuy = document.querySelector('[data-mobile-buy]');
const updateMobileBuy = () => {
  const heroHasPassed = hero ? hero.getBoundingClientRect().bottom <= 72 : false;
  const sequelBounds = sequelFormats?.getBoundingClientRect();
  const sequelFormatsInView = sequelBounds && sequelBounds.bottom > 0 && sequelBounds.top < window.innerHeight;
  mobileBuy?.classList.toggle('is-visible', heroHasPassed && !sequelFormatsInView);
};
window.addEventListener('scroll', updateMobileBuy, { passive: true });
window.addEventListener('resize', updateMobileBuy, { passive: true });
updateMobileBuy();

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
