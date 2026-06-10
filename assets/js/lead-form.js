/* ==========================================================================
   SJS Finserve — Lead forms (no backend)
   Validates Name + 10-digit Mobile (Email optional), then composes a prefilled
   WhatsApp message to +91 85953 22903 and shows an inline success state.
   A mailto: fallback to info@sjsfinserve.com is also wired on the contact form.
   ========================================================================== */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '918595322903';        // country code + number, digits only
  var EMAIL = 'info@sjsfinserve.com';

  function setError(input, hasError) {
    input.classList.toggle('error', hasError);
  }

  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
  function validPhone(v) {
    var digits = v.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 13;
  }

  function buildMessage(data, source) {
    var lines = [
      'Hello SJS Finserve, I would like to schedule an expert call.',
      '',
      'Name: ' + data.name,
      'Mobile: ' + data.phone,
    ];
    if (data.email) lines.push('Email: ' + data.email);
    if (data.message) lines.push('Message: ' + data.message);
    if (source) lines.push('', '(via ' + source + ')');
    return lines.join('\n');
  }

  function handle(form) {
    var successId = form.id + 'Success';
    var successEl = document.getElementById(successId);
    var source = form.getAttribute('data-source') || 'Website';

    // live error clearing
    form.querySelectorAll('input, textarea').forEach(function (el) {
      el.addEventListener('input', function () { setError(el, false); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var nameEl = form.querySelector('[name="name"]');
      var phoneEl = form.querySelector('[name="phone"]');
      var emailEl = form.querySelector('[name="email"]');
      var messageEl = form.querySelector('[name="message"]');

      var data = {
        name: nameEl ? nameEl.value.trim() : '',
        phone: phoneEl ? phoneEl.value.trim() : '',
        email: emailEl ? emailEl.value.trim() : '',
        message: messageEl ? messageEl.value.trim() : '',
      };

      var ok = true;
      if (!data.name) { setError(nameEl, true); ok = false; }
      if (!validPhone(data.phone)) { setError(phoneEl, true); ok = false; }
      if (data.email && !validEmail(data.email)) { setError(emailEl, true); ok = false; }

      if (!ok) {
        var firstErr = form.querySelector('.error');
        if (firstErr) firstErr.focus();
        return;
      }

      var text = buildMessage(data, source);
      var waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);

      // also refresh the mailto fallback link if present
      var mailto = document.getElementById('contactMailto');
      if (mailto) {
        mailto.href = 'mailto:' + EMAIL +
          '?subject=' + encodeURIComponent('Expert Call Request — ' + data.name) +
          '&body=' + encodeURIComponent(text);
      }

      // open WhatsApp in a new tab
      window.open(waUrl, '_blank', 'noopener');

      // show success state
      if (successEl) {
        form.style.display = 'none';
        successEl.classList.remove('hidden');
      }
      form.reset();
    });
  }

  // Bind every lead form on the page. Each must have a unique `id`, a
  // `data-source` attribute, and a sibling success block with id `<id>Success`.
  document.querySelectorAll('form[data-source]').forEach(function (form) {
    if (form.id) handle(form);
  });

  /* ---------- "Request a Callback" utility-bar buttons (legacy hook) ---------- */
  document.querySelectorAll('[data-callback]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var contact = document.getElementById('contact');
      if (contact) contact.scrollIntoView({ behavior: 'smooth' });
      var nameField = document.querySelector('#contactForm [name="name"]');
      if (nameField) setTimeout(function () { nameField.focus(); }, 600);
    });
  });
})();
