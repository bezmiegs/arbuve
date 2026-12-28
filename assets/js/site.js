/*
 * A.R.A. BŪVE - interface: mobile menu, "Māja pa posmiem" signature,
 * sticky mobile CTA, light reveal. Everything degrades to plain HTML.
 */
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- non-production hosts must not be indexed ---------- */
  if (/\.netlify\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)) {
    const m = document.querySelector('meta[name="robots"]') || document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'robots' }));
    m.content = 'noindex, nofollow';
  }

  /* ---------- time-limited offers (e.g. "Ziemas cena" until 28.02.2027) ----------
   * Safety net only: build.py refuses to build once the date has passed,
   * so the block must still be deleted from src/pages/ by hand. */
  document.querySelectorAll('[data-expires]').forEach((el) => {
    const t = Date.parse(el.dataset.expires);
    if (!Number.isNaN(t) && Date.now() >= t) el.remove();
  });

  /* ---------- mobile menu ---------- */
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    const label = toggle.querySelector('[data-label]');
    const setOpen = (open, focusBack = false) => {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      if (label) label.textContent = open ? 'Aizvērt' : 'Izvēlne';
      if (open) nav.querySelector('a')?.focus();
      else if (focusBack) toggle.focus();
      document.dispatchEvent(new Event('ara:overlay'));
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setOpen(false, true);
    });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    matchMedia('(min-width: 900px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
    /* keep Tab inside the open menu */
    nav.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !nav.classList.contains('is-open')) return;
      const items = [...nav.querySelectorAll('a, button')].filter((el) => el.offsetParent !== null);
      items.unshift(toggle);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    toggle.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && e.shiftKey && nav.classList.contains('is-open')) {
        e.preventDefault();
        const items = [...nav.querySelectorAll('a, button')].filter((el) => el.offsetParent !== null);
        items[items.length - 1]?.focus();
      }
    });
  }

  /* ---------- sticky mobile CTA ---------- */
  const sticky = document.getElementById('mobile-cta');
  if (sticky) {
    const hero = document.querySelector('[data-hero]');
    const avoid = [...document.querySelectorAll('[data-hide-sticky], .site-footer')];
    const banner = document.getElementById('cookie-banner');
    const inView = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
    let ticking = false;
    const update = () => {
      ticking = false;
      const pastHero = hero ? hero.getBoundingClientRect().bottom <= 0 : scrollY > innerHeight * .6;
      sticky.hidden = !pastHero
        || avoid.some(inView)
        || Boolean(banner && !banner.hidden)
        || document.body.classList.contains('menu-open')
        || Boolean(document.querySelector('dialog[open]'));
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    document.addEventListener('ara:overlay', queue);
    document.addEventListener('ara:consent', queue);
    document.addEventListener('close', queue, true);
    update();
  }

  /* ---------- reveal: short staggered rise per item, media uncovers top-down ----------
   * Only elements still below the fold are observed, so nothing the visitor
   * already sees ever blinks. fill:'backwards' holds the first frame during the delay. */
  if (!reduced && 'IntersectionObserver' in window && Element.prototype.animate) {
    const ease = 'cubic-bezier(.22,1,.36,1)';
    const play = (el) => {
      if (el.matches('.split__media, .frame')) {
        el.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }],
          { duration: 700, easing: ease, fill: 'backwards' });
        return;
      }
      const items = el.matches('h2') ? [el] : [...el.children].filter((c) => !c.hidden).slice(0, 8);
      items.forEach((c, i) => c.animate(
        [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
        { duration: 480, delay: i * 70, easing: ease, fill: 'backwards' }
      ));
    };
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        play(entry.target);
        ro.unobserve(entry.target);
      });
    }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('[data-reveal], main section:not([data-hero]) h2').forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) ro.observe(el);
    });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
