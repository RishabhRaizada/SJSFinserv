/* ==========================================================================
   SJS Finserve — Calculators page (SIP · SWP · Return/Lumpsum · EMI)
   Tab switching + four functional calculators with live donut charts.
   Formulas:
     SIP:     FV = M·((1+i)^n − 1)/i·(1+i)
     Lumpsum: FV = P·(1+r)^n
     SWP:     Bal = P·(1+i)^n − W·((1+i)^n − 1)/i
     EMI:     EMI = P·r·(1+r)^n / ((1+r)^n − 1)
   ========================================================================== */
(function () {
  'use strict';

  var COLORS = { a: '#16213A', b: '#FE8423', track: '#E6E8EC' };

  function inr(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  function inrCompact(n) {
    if (n >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
    if (n >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L';
    if (n >= 1e3) return '₹' + (n / 1e3).toFixed(1) + 'K';
    return '₹' + Math.round(n);
  }
  function $(id) { return document.getElementById(id); }

  /* Donut: two-segment (partA = navy, partB = orange) */
  function donut(canvas, partA, partB) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var total = partA + partB;
    var dpr = window.devicePixelRatio || 1;
    var size = 220;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr; canvas.height = size * dpr;
      canvas.style.width = size + 'px'; canvas.style.height = size + 'px';
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    var cx = size / 2, cy = size / 2, r = 88, lw = 22, start = -Math.PI / 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.lineWidth = lw; ctx.strokeStyle = COLORS.track; ctx.stroke();
    if (total > 0) {
      var aAngle = (partA / total) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx, cy, r, start, start + aAngle); ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.a; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r, start + aAngle, start + Math.PI * 2); ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.b; ctx.stroke();
    }
  }

  function bind(ids, fn) {
    ids.forEach(function (id) {
      var el = $(id);
      if (el) ['input', 'change'].forEach(function (ev) { el.addEventListener(ev, fn); });
    });
    window.addEventListener('resize', fn);
  }

  /* ---------------- SIP ---------------- */
  function calcSIP() {
    var M = +$('sip_amount').value, rate = +$('sip_rate').value, yrs = +$('sip_years').value;
    var n = yrs * 12, i = rate / 100 / 12;
    var fv = i === 0 ? M * n : M * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    var inv = M * n, ret = Math.max(fv - inv, 0);
    $('sip_amount_out').textContent = inr(M);
    $('sip_rate_out').textContent = rate + '%';
    $('sip_years_out').textContent = yrs + ' Yr';
    $('sip_total').textContent = inrCompact(fv);
    $('sip_invested').textContent = inr(inv);
    $('sip_returns').textContent = inr(ret);
    donut($('sip_chart'), inv, ret);
  }

  /* ---------------- Lumpsum / Return ---------------- */
  function calcLump() {
    var P = +$('lump_amount').value, rate = +$('lump_rate').value, yrs = +$('lump_years').value;
    var fv = P * Math.pow(1 + rate / 100, yrs);
    var ret = Math.max(fv - P, 0);
    $('lump_amount_out').textContent = inr(P);
    $('lump_rate_out').textContent = rate + '%';
    $('lump_years_out').textContent = yrs + ' Yr';
    $('lump_total').textContent = inrCompact(fv);
    $('lump_invested').textContent = inr(P);
    $('lump_returns').textContent = inr(ret);
    donut($('lump_chart'), P, ret);
  }

  /* ---------------- SWP ---------------- */
  function calcSWP() {
    var P = +$('swp_amount').value, W = +$('swp_withdraw').value, rate = +$('swp_rate').value, yrs = +$('swp_years').value;
    var n = yrs * 12, i = rate / 100 / 12;
    var bal;
    if (i === 0) bal = P - W * n;
    else bal = P * Math.pow(1 + i, n) - W * ((Math.pow(1 + i, n) - 1) / i);
    var withdrawn = W * n;
    var depleted = bal <= 0;
    $('swp_amount_out').textContent = inr(P);
    $('swp_withdraw_out').textContent = inr(W);
    $('swp_rate_out').textContent = rate + '%';
    $('swp_years_out').textContent = yrs + ' Yr';
    $('swp_balance').textContent = inrCompact(Math.max(bal, 0));
    $('swp_withdrawn').textContent = inr(withdrawn);
    $('swp_total_inv').textContent = inr(P);
    $('swp_note').textContent = depleted
      ? 'Note: at this withdrawal rate the corpus would run out before the end of the period.'
      : 'Your corpus sustains these withdrawals for the full period.';
  }

  /* ---------------- EMI ---------------- */
  function calcEMI() {
    var P = +$('emi_amount').value, rate = +$('emi_rate').value, yrs = +$('emi_years').value;
    var n = yrs * 12, r = rate / 100 / 12;
    var emi = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    var totalPay = emi * n, interest = Math.max(totalPay - P, 0);
    $('emi_amount_out').textContent = inr(P);
    $('emi_rate_out').textContent = rate + '%';
    $('emi_years_out').textContent = yrs + ' Yr';
    $('emi_value').textContent = inr(emi);
    $('emi_principal').textContent = inr(P);
    $('emi_interest').textContent = inr(interest);
    $('emi_total').textContent = inr(totalPay);
    donut($('emi_chart'), P, interest);
  }

  /* ---------------- Wire up ---------------- */
  bind(['sip_amount', 'sip_rate', 'sip_years'], calcSIP);
  bind(['lump_amount', 'lump_rate', 'lump_years'], calcLump);
  bind(['swp_amount', 'swp_withdraw', 'swp_rate', 'swp_years'], calcSWP);
  bind(['emi_amount', 'emi_rate', 'emi_years'], calcEMI);

  /* ---------------- Tabs ---------------- */
  var tabs = document.querySelectorAll('.calc-tab');
  var panels = document.querySelectorAll('.calc-panel');
  var recompute = { sip: calcSIP, swp: calcSWP, lumpsum: calcLump, emi: calcEMI };
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var name = tab.getAttribute('data-tab');
      tabs.forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
      // recompute so the now-visible canvas (which couldn't size while hidden) redraws
      if (recompute[name]) recompute[name]();
    });
  });

  // initial computations
  calcSIP(); calcLump(); calcSWP(); calcEMI();
})();
