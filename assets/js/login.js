/* ==========================================================================
   SJS Finserve — Client Login (branded front for the InvestWell portal)
   Mirrors the real portal's fields (Username · Password · Remember Me ·
   Forgot Password). On submit it validates, then forwards the user to the
   secure InvestWell client portal where authentication actually happens.
   ========================================================================== */
(function () {
  'use strict';

  var PORTAL_URL = 'https://sjsfinserve.investwell.app/app/#/login';
  var STORE_KEY = 'sjs_login_user';

  var form = document.getElementById('loginForm');
  if (!form) return;

  var userEl = form.querySelector('[name="username"]');
  var passEl = form.querySelector('[name="password"]');
  var rememberEl = form.querySelector('[name="rememberMe"]');
  var toggleBtn = document.getElementById('pwToggle');
  var redirectNote = document.getElementById('loginRedirect');

  /* Prefill remembered username */
  try {
    var saved = localStorage.getItem(STORE_KEY);
    if (saved && userEl) { userEl.value = saved; if (rememberEl) rememberEl.checked = true; }
  } catch (e) { /* storage may be unavailable */ }

  /* Show / hide password */
  if (toggleBtn && passEl) {
    toggleBtn.addEventListener('click', function () {
      var show = passEl.type === 'password';
      passEl.type = show ? 'text' : 'password';
      toggleBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      toggleBtn.dataset.shown = show ? 'true' : 'false';
    });
  }

  function setError(el, on) { if (el) el.classList.toggle('error', on); }
  [userEl, passEl].forEach(function (el) {
    if (el) el.addEventListener('input', function () { setError(el, false); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    if (!userEl.value.trim()) { setError(userEl, true); ok = false; }
    if (!passEl.value) { setError(passEl, true); ok = false; }
    if (!ok) { (form.querySelector('.error') || userEl).focus(); return; }

    /* Remember username (never the password) */
    try {
      if (rememberEl && rememberEl.checked) localStorage.setItem(STORE_KEY, userEl.value.trim());
      else localStorage.removeItem(STORE_KEY);
    } catch (e2) { /* ignore */ }

    /* Forward to the secure portal */
    if (redirectNote) redirectNote.classList.remove('hidden');
    var btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = 'Connecting to secure portal…'; }
    setTimeout(function () { window.location.href = PORTAL_URL; }, 900);
  });
})();
