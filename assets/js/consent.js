/*
 * A.R.A. BŪVE - consent manager (Google Consent Mode v2, basic mode).
 * Nothing optional is loaded until the visitor opts in.
 * Emits `ara:consent` on document with detail { analytics, marketing, decided }.
 */
(() => {
  'use strict';

  const KEY = 'ara_consent';
  const VERSION = 1;
  const MAX_AGE = 365 * 24 * 60 * 60 * 1000; /* ask again after 12 months */

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted'
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', false);

  const read = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!raw || raw.v !== VERSION) return null;
      if (!raw.ts || Date.now() - Date.parse(raw.ts) > MAX_AGE) return null;
      return { analytics: !!raw.analytics, marketing: !!raw.marketing, decided: true };
    } catch {
      return null;
    }
  };

  const write = (state) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        v: VERSION,
        ts: new Date().toISOString(),
        analytics: !!state.analytics,
        marketing: !!state.marketing
      }));
    } catch {}
  };

  const TRACKER_COOKIES = /^(_ga|_gid|_gat|_gcl|_gac|_fbp|_fbc|_uet|_ttp|_tt_|_clck|_clsk|_hj)/;

  const clearTrackerCookies = () => {
    const host = location.hostname;
    const parts = host.split('.');
    const domains = [''];
    for (let i = 0; i < parts.length - 1; i++) {
      domains.push('; domain=.' + parts.slice(i).join('.'));
    }
    document.cookie.split(';').forEach((c) => {
      const name = c.split('=')[0].trim();
      if (!TRACKER_COOKIES.test(name)) return;
      domains.forEach((d) => {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  };

  let current = read() || { analytics: false, marketing: false, decided: false };

  const emit = () => {
    document.dispatchEvent(new CustomEvent('ara:consent', { detail: { ...current } }));
  };

  const update = (next) => {
    const prev = current;
    current = { analytics: !!next.analytics, marketing: !!next.marketing, decided: true };
    write(current);

    gtag('consent', 'update', {
      analytics_storage: current.analytics ? 'granted' : 'denied',
      ad_storage: current.marketing ? 'granted' : 'denied',
      ad_user_data: current.marketing ? 'granted' : 'denied',
      ad_personalization: 'denied'
    });

    const revoked = (prev.analytics && !current.analytics) || (prev.marketing && !current.marketing);
    if (revoked) {
      try { sessionStorage.removeItem('ara:utm'); } catch {}
      clearTrackerCookies();
      /* Already-loaded tag scripts cannot be unloaded; a reload guarantees they stop. */
      location.reload();
      return;
    }
    emit();
  };

  window.ARA = window.ARA || {};
  window.ARA.consent = {
    get: () => ({ ...current }),
    update
  };

  /* ---------- UI ---------- */

  const init = () => {
    const banner = document.getElementById('cookie-banner');
    const dialog = document.getElementById('cookie-dialog');
    const form = dialog && dialog.querySelector('form');
    let returnFocus = null;

    const showBanner = (show) => {
      if (!banner) return;
      banner.hidden = !show;
      document.dispatchEvent(new Event('ara:overlay'));
    };

    const openDialog = (trigger) => {
      if (!dialog || typeof dialog.showModal !== 'function') return;
      returnFocus = trigger || document.activeElement;
      if (form) {
        form.elements.analytics.checked = current.analytics;
        form.elements.marketing.checked = current.marketing;
      }
      dialog.showModal();
    };

    const closeDialog = () => {
      if (dialog && dialog.open) dialog.close();
    };

    if (dialog) {
      dialog.addEventListener('close', () => {
        if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
        else document.getElementById('main')?.focus();
        returnFocus = null;
      });
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) closeDialog();
      });
    }

    const decide = (state) => {
      showBanner(false);
      closeDialog();
      update(state);
    };

    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-consent]');
      if (!t) return;
      const action = t.dataset.consent;
      if (action === 'accept') decide({ analytics: true, marketing: true });
      else if (action === 'reject') decide({ analytics: false, marketing: false });
      else if (action === 'customize' || action === 'settings') openDialog(t);
      else if (action === 'close') closeDialog();
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        decide({
          analytics: form.elements.analytics.checked,
          marketing: form.elements.marketing.checked
        });
      });
    }

    showBanner(!current.decided);
    emit();
  };

  /* Deferred scripts run while readyState is already "interactive": wait for
     DOMContentLoaded so tracking.js and utm.js are listening before we emit. */
  let started = false;
  const start = () => { if (!started) { started = true; init(); } };
  if (document.readyState === 'complete') start();
  else {
    document.addEventListener('DOMContentLoaded', start);
    window.addEventListener('load', start);
  }
})();
