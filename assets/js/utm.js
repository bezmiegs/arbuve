/*
 * A.R.A. BŪVE - UTM attribution (first touch, 30 min, sessionStorage).
 * - UTM values in the current URL are copied into the form's hidden fields
 *   (no storage needed for that).
 * - Persisting them across pages happens only with analytics or marketing
 *   consent; withdrawing consent removes the stored values.
 */
(() => {
  'use strict';

  const FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const KEY = 'ara:utm';
  const TTL = 30 * 60 * 1000;
  const VALID = /^[a-z0-9][a-z0-9._+-]{0,99}$/i;

  const fromUrl = () => {
    const out = {};
    try {
      const params = new URLSearchParams(location.search);
      FIELDS.forEach((f) => {
        const values = params.getAll(f);
        if (values.length === 1 && VALID.test(values[0])) out[f] = values[0];
      });
    } catch {}
    return out;
  };

  const fill = (values) => {
    document.querySelectorAll('form[data-lead-form]').forEach((form) => {
      FIELDS.forEach((f) => {
        const input = form.elements.namedItem(f);
        if (input) input.value = values[f] || '';
      });
    });
  };

  const update = (allowed) => {
    const incoming = fromUrl();
    let attribution = {};

    if (allowed) {
      try {
        const stored = JSON.parse(sessionStorage.getItem(KEY) || 'null');
        if (stored && stored.expires > Date.now()) attribution = stored.values;
        else sessionStorage.removeItem(KEY);

        if (!Object.keys(attribution).length && incoming.utm_source && incoming.utm_campaign) {
          attribution = incoming;
          sessionStorage.setItem(KEY, JSON.stringify({ values: incoming, expires: Date.now() + TTL }));
        }
      } catch {}
    } else {
      try { sessionStorage.removeItem(KEY); } catch {}
    }

    /* First touch wins; otherwise fall back to the current URL. Never overwrite with blanks. */
    if (!Object.keys(attribution).length && incoming.utm_source) attribution = incoming;
    fill(attribution);
  };

  document.addEventListener('ara:consent', (e) => {
    update(e.detail.analytics || e.detail.marketing);
  });
})();
