/*
 * A.R.A. BŪVE - dataLayer events + consent-gated Google Tag Manager.
 * No personal data is ever pushed to the dataLayer.
 * GTM loads only after analytics or marketing consent (see consent.js).
 */
(() => {
  'use strict';

  const GTM_ID = 'GTM-WG9C2DZP';
  let gtmLoaded = false;

  window.dataLayer = window.dataLayer || [];
  window.ARA = window.ARA || {};

  const loadGTM = () => {
    if (gtmLoaded || !GTM_ID) return;
    gtmLoaded = true;
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM_ID);
    document.head.appendChild(s);
  };

  const track = (event, params = {}) => {
    window.dataLayer.push({ event, page_path: location.pathname, ...params });
  };
  window.ARA.track = track;

  document.addEventListener('ara:consent', (e) => {
    if (e.detail.analytics || e.detail.marketing) loadGTM();
  });

  const where = (el) => {
    const zone = el.closest('[data-zone]');
    return zone ? zone.dataset.zone : 'page';
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('a, button');
    if (!el) return;
    const href = el.getAttribute('href') || '';
    const location_ = where(el);

    if (href.startsWith('tel:')) track('phone_click', { link_location: location_ });
    else if (href.startsWith('mailto:')) track('email_click', { link_location: location_ });
    else if (/wa\.me|whatsapp/i.test(href)) track('whatsapp_click', { link_location: location_ });

    if (el.dataset.cta) {
      track('cta_click', { cta_id: el.dataset.cta, link_location: location_ });
    }
    if (el.dataset.case) {
      track('case_open', { case_id: el.dataset.case });
    }
  });
})();
