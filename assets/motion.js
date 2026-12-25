/* Home page motion. The page is complete without it: nothing here runs when GSAP is
   missing or the visitor prefers reduced motion. */
(() => {
  'use strict';
  const root = document.documentElement;
  const show = () => root.classList.remove('pre');
  const gsap = window.gsap;
  if (!gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return show();

  // Hero: each new visit overwrites the properties and adds a line to the journal.
  const rows = [...document.querySelectorAll('.ledger li')];
  const cells = [...document.querySelectorAll('[data-p]')];
  const valuesOf = row => row.dataset.v.split('|');
  const write = row => valuesOf(row).forEach((value, i) => { cells[i].textContent = value; });

  gsap.set(rows, { autoAlpha: 0, y: 14 });
  write(rows[0]);
  show();
  const hero = gsap.timeline({ delay: 0.35, defaults: { ease: 'power3.out' } });
  rows.forEach((row, n) => {
    const at = n * 0.95;
    if (n) {
      hero.to(cells, { yPercent: -100, autoAlpha: 0, duration: 0.2, stagger: 0.03, ease: 'power2.in' }, at)
        .call(write, [row], at + 0.27)
        .fromTo(cells, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.32, stagger: 0.03, immediateRender: false }, at + 0.28);
    }
    hero.to(row, { autoAlpha: 1, y: 0, duration: 0.5 }, at + (n ? 0.3 : 0));
  });

  // Two small moments further down, each once.
  if (!window.ScrollTrigger) return;
  gsap.registerPlugin(window.ScrollTrigger);
  const once = (trigger, targets, from) => {
    const el = document.querySelector(trigger);
    if (!el || el.getBoundingClientRect().top < innerHeight) return;
    gsap.from(el.querySelectorAll(targets), { ...from, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  };
  once('[data-url]', 'span, p', { autoAlpha: 0, x: -16, duration: 0.45, stagger: 0.16 });
  once('.results', 'tbody tr', { autoAlpha: 0, y: 14, duration: 0.5, stagger: 0.14 });
})();
