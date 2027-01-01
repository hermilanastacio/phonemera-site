// The one place for the Android link. Every Android button on the site uses it.
// Put the landing page here now, and the Google Play listing later. Nothing else needs to change.
const ANDROID_DOWNLOAD_URL = 'https://play.google.com/apps/testing/com.atlasprimecore.phonemera';

const androidLinks = document.querySelectorAll('[data-android-download]');
if (ANDROID_DOWNLOAD_URL.startsWith('https://')) {
  androidLinks.forEach((link) => { link.href = ANDROID_DOWNLOAD_URL; });
} else if (androidLinks.length) {
  // No link yet: say so instead of opening a broken page.
  const toast = document.createElement('p');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let timer;
  const tell = () => {
    toast.textContent = 'The Android download will be available here soon.';
    clearTimeout(timer);
    timer = setTimeout(() => { toast.textContent = ''; }, 5000);
  };
  androidLinks.forEach((link) => {
    link.setAttribute('role', 'button');
    link.tabIndex = 0;
    link.addEventListener('click', tell);
    link.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      tell();
    });
  });
}

// Mobile menu (every page).
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');
const setMenu = (open) => {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
};
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !nav.classList.contains('open')) return;
  setMenu(false);
  toggle.focus();
});

// A link to an FAQ answer also opens it (for example "Get Phonemera Pro").
const openTarget = () => {
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
};
addEventListener('hashchange', openTarget);
document.querySelectorAll('a[href^="#faq-"]').forEach((a) => a.addEventListener('click', () => {
  document.querySelector(a.getAttribute('href')).open = true;
}));
openTarget();

// Motion: native observers and the Web Animations API, no library.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Looping pictures run only while they are on screen.
  const loops = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('playing', e.isIntersecting));
  });
  document.querySelectorAll('.hero .scene, .link').forEach((el) => loops.observe(el));

  // Content below the screen fades in and moves up once. Anything already visible is left alone.
  const reveal = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      reveal.unobserve(e.target);
      e.target.classList.remove('waiting');
      e.target.animate(
        [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
        { duration: 480, delay: Math.min(i, 3) * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' },
      );
    });
  });
  const targets = [...document.querySelectorAll('.block .intro, .link, .video, .benefits article, .steps li, .frames article, .plans, .app, .compat dl, .answers, .close .wrap')]
    .filter((el) => el.getBoundingClientRect().top > innerHeight);
  targets.forEach((el) => { el.classList.add('waiting'); reveal.observe(el); });
  // Keyboard focus and find-in-page must never land on something hidden.
  document.addEventListener('focusin', (e) => e.target.closest('.waiting')?.classList.remove('waiting'));
}
