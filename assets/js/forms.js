/*
 * A.R.A. BŪVE - Netlify Forms submission.
 * - Without JS the form posts natively to Netlify and lands on /thank-you/.
 * - With JS: inline validation, offline check, double-submit guard,
 *   real server response before redirecting, data kept on error.
 */
(() => {
  'use strict';

  const track = (event, params) => window.ARA && window.ARA.track && window.ARA.track(event, params);

  const MESSAGES = {
    name: 'Lūdzu, ierakstiet savu vārdu.',
    phone: 'Lūdzu, ierakstiet tālruņa numuru, piemēram, +371 20000000.',
    email: 'Pārbaudiet e-pasta adresi - tajā jābūt simbolam @ un domēnam.',
    consent: 'Lūdzu, apstipriniet, ka esat iepazinies ar informāciju.'
  };

  const phoneOk = (v) => {
    const digits = v.replace(/[^\d]/g, '');
    return /^[+\d][\d\s()-]*$/.test(v.trim()) && digits.length >= 8 && digits.length <= 15;
  };

  const fieldError = (field) => {
    const v = field.value.trim();
    if (field.required && !v) return MESSAGES[field.name] || 'Šis lauks ir obligāts.';
    if (!v) return '';
    if (field.name === 'phone' && !phoneOk(v)) return MESSAGES.phone;
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return MESSAGES.email;
    if (field.maxLength > 0 && v.length > field.maxLength) return 'Teksts ir pārāk garš.';
    return '';
  };

  const setError = (field, message) => {
    const id = field.id + '-error';
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('p');
      el.id = id;
      el.className = 'field-error';
      field.closest('.field')?.appendChild(el);
      const described = (field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
      if (!described.includes(id)) described.push(id);
      field.setAttribute('aria-describedby', described.join(' '));
    }
    el.textContent = message;
    el.hidden = !message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
  };

  const initForm = (form) => {
    form.noValidate = true;
    const button = form.querySelector('[type="submit"]');
    const label = button.querySelector('[data-label]') || button;
    const original = label.textContent;
    const status = form.querySelector('[data-form-status]');
    const formId = form.getAttribute('name');
    let submitting = false;
    let started = false;

    const fields = [...form.querySelectorAll('input:not([type="hidden"]):not([name="bot-field"]), textarea, select')];

    fields.forEach((f) => {
      f.addEventListener('input', () => {
        if (!started) {
          started = true;
          track('form_start', { form_id: formId });
        }
        if (f.getAttribute('aria-invalid') === 'true') setError(f, fieldError(f));
      });
      f.addEventListener('blur', () => {
        if (f.type === 'radio' || !f.value.trim()) return;
        const msg = fieldError(f);
        if (msg || f.hasAttribute('aria-invalid')) setError(f, msg);
      });
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          track('form_open', { form_id: formId });
          io.disconnect();
        }
      }, { threshold: 0.4 });
      io.observe(form);
    }

    const say = (text, kind) => {
      if (!status) return;
      status.textContent = text;
      status.dataset.kind = kind || '';
      if (text) {
        status.setAttribute('tabindex', '-1');
        status.focus();
      }
    };

    const reset = () => {
      submitting = false;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      label.textContent = original;
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitting) return;

      track('form_submit_attempt', { form_id: formId });

      let firstInvalid = null;
      fields.forEach((f) => {
        const msg = fieldError(f);
        if (msg || f.hasAttribute('aria-invalid')) setError(f, msg);
        if (msg && !firstInvalid) firstInvalid = f;
      });
      if (firstInvalid) {
        say('Lūdzu, izlabojiet atzīmētos laukus.', 'error');
        firstInvalid.focus();
        track('form_error', { form_id: formId, error_type: 'validation' });
        return;
      }

      if (navigator.onLine === false) {
        say('Nav interneta savienojuma. Jūsu ievadītie dati ir saglabāti formā - mēģiniet vēlreiz, kad savienojums atjaunosies.', 'error');
        track('form_error', { form_id: formId, error_type: 'offline' });
        return;
      }

      submitting = true;
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      label.textContent = 'Nosūtām…';
      say('', '');

      const idField = form.elements.namedItem('submission_id');
      if (idField && !idField.value) {
        idField.value = (window.crypto && crypto.randomUUID)
          ? crypto.randomUUID()
          : Date.now().toString(36) + Math.random().toString(36).slice(2);
      }

      const controller = 'AbortController' in window ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 20000) : null;

      try {
        const response = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(new FormData(form)).toString(),
          signal: controller ? controller.signal : undefined
        });
        if (timer) clearTimeout(timer);
        if (!response.ok) throw new Error('HTTP ' + response.status);

        try { sessionStorage.setItem('lead_accepted', '1'); } catch {}
        window.location.assign(form.getAttribute('action') || '/thank-you/');
      } catch (error) {
        if (timer) clearTimeout(timer);
        const offline = navigator.onLine === false;
        say(
          offline
            ? 'Savienojums pazuda. Dati formā ir saglabāti - mēģiniet vēlreiz.'
            : 'Neizdevās nosūtīt pieteikumu. Dati formā ir saglabāti - mēģiniet vēlreiz vai zvaniet mums.',
          'error'
        );
        track('form_error', { form_id: formId, error_type: offline ? 'offline' : 'network' });
        reset();
      }
    });

    /* Back/forward cache: restore a usable button. */
    window.addEventListener('pageshow', (e) => { if (e.persisted) reset(); });
  };

  const init = () => document.querySelectorAll('form[data-lead-form]').forEach(initForm);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
