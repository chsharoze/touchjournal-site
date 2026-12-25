(() => {
  'use strict';

  const key = 'tj-consent';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const ga = 'G-5RBLHPHVRS';
  const clarity = 'zylwyomzxs';
  const settings = document.querySelector('[data-cookie-settings]');
  const root = document.documentElement;
  let loaded = false;
  let returnFocus = false;

  function readChoice() {
    try {
      const { choice, at } = JSON.parse(localStorage.getItem(key));
      const age = Date.now() - at;
      if (Number.isSafeInteger(at) && age >= 0 && age < lifetime &&
          (choice === 'accepted' || choice === 'declined')) return choice;
    } catch {
      // Missing, invalid or unavailable storage leaves the choice open.
    }
    return null;
  }

  let choice = readChoice();

  function loadScript(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }

  function startAnalytics() {
    if (loaded) return;
    loaded = true;
    if (!['touchjournal.com', 'www.touchjournal.com'].includes(location.hostname)) {
      console.info('Would load Google Analytics ' + ga + ' and Microsoft Clarity ' + clarity);
      return;
    }
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ga, { allow_google_signals: false });
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + ga);

    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    loadScript('https://www.clarity.ms/tag/' + clarity);

    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (choice === 'accepted' && link && link.hostname === 'app.touchjournal.com' &&
          link.pathname === '/oauth/install') window.gtag('event', 'install_click');
    }, true);
  }

  function clearAnalytics() {
    try {
      for (const item of document.cookie.split(';')) {
        const name = item.trim().split('=')[0];
        if (!/^(_ga|_clck|_clsk)/.test(name)) continue;
        for (const domain of ['', '; Domain=' + location.hostname, '; Domain=.touchjournal.com']) {
          document.cookie = name + '=; Max-Age=0; Path=/' + domain;
        }
      }
    } finally {
      location.reload();
    }
  }

  const banner = document.createElement('div');
  banner.className = 'consent';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Cookie settings');
  banner.tabIndex = -1;
  banner.hidden = true;
  banner.innerHTML = `
    <div class="wrap">
      <p>Can we measure how this site is used? With your consent, Google Analytics and Microsoft Clarity set cookies and record how you use these pages. <a href="/privacy/#website">Privacy policy</a></p>
      <div class="choices">
        <button class="btn" type="button" value="declined">Decline</button>
        <button class="btn" type="button" value="accepted">Accept</button>
      </div>
    </div>`;
  document.body.append(banner);

  function reserveSpace() {
    root.style.setProperty('--banner', banner.offsetHeight + 'px');
  }

  function decide(next) {
    const revoke = choice === 'accepted' && next === 'declined';
    choice = next;
    try {
      localStorage.setItem(key, JSON.stringify({ choice, at: Date.now() }));
    } catch {
      // Keep the choice in memory for this page.
    }
    banner.hidden = true;
    reserveSpace();
    if (returnFocus) settings.focus();
    if (revoke) clearAnalytics();
    else if (choice === 'accepted') startAnalytics();
  }

  for (const button of banner.querySelectorAll('button')) {
    button.addEventListener('click', () => decide(button.value));
  }
  settings.hidden = false;
  settings.addEventListener('click', () => {
    returnFocus = true;
    banner.hidden = false;
    reserveSpace();
    banner.focus();
  });
  if ('ResizeObserver' in window) new ResizeObserver(reserveSpace).observe(banner);
  else window.addEventListener('resize', reserveSpace);

  if (!choice) {
    banner.hidden = false;
    reserveSpace();
  } else if (choice === 'accepted') startAnalytics();
})();
