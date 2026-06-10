/* ==========================================================================
   SJS Finserve — SIP Calculator
   Future value of a monthly SIP:  FV = M * ( ((1+i)^n - 1) / i ) * (1+i)
   where M = monthly amount, i = monthly rate, n = number of months.
   Renders a donut chart (invested vs estimated returns) on a <canvas>.
   ========================================================================== */
(function () {
  'use strict';

  var amountEl = document.getElementById('sipAmount');
  var rateEl = document.getElementById('sipRate');
  var yearsEl = document.getElementById('sipYears');
  if (!amountEl || !rateEl || !yearsEl) return;

  var amountOut = document.getElementById('sipAmountOut');
  var rateOut = document.getElementById('sipRateOut');
  var yearsOut = document.getElementById('sipYearsOut');

  var totalOut = document.getElementById('sipTotal');
  var investedOut = document.getElementById('sipInvested');
  var returnsOut = document.getElementById('sipReturns');

  var canvas = document.getElementById('sipChart');
  var ctx = canvas ? canvas.getContext('2d') : null;

  var COLORS = { invested: '#16213A', returns: '#FE8423', track: '#E6E8EC' };

  function inr(n) {
    return '₹' + Math.round(n).toLocaleString('en-IN');
  }

  // Compact INR for the donut centre (e.g. ₹11.6L, ₹1.2Cr)
  function inrCompact(n) {
    if (n >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
    if (n >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L';
    if (n >= 1e3) return '₹' + (n / 1e3).toFixed(1) + 'K';
    return '₹' + Math.round(n);
  }

  function drawDonut(invested, returns) {
    if (!ctx) return;
    var total = invested + returns;
    var dpr = window.devicePixelRatio || 1;
    var size = 220;
    // Set backing store size once for crispness
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = size + 'px';
      canvas.style.height = size + 'px';
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    var cx = size / 2, cy = size / 2, r = 88, lw = 22;
    var start = -Math.PI / 2;

    // track
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = lw;
    ctx.strokeStyle = COLORS.track;
    ctx.stroke();

    if (total > 0) {
      var investedAngle = (invested / total) * Math.PI * 2;
      // invested arc
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, start + investedAngle);
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.strokeStyle = COLORS.invested;
      ctx.stroke();
      // returns arc
      ctx.beginPath();
      ctx.arc(cx, cy, r, start + investedAngle, start + Math.PI * 2);
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.strokeStyle = COLORS.returns;
      ctx.stroke();
    }
  }

  function calc() {
    var M = parseFloat(amountEl.value);
    var annualRate = parseFloat(rateEl.value);
    var years = parseFloat(yearsEl.value);
    var n = years * 12;
    var i = annualRate / 100 / 12;

    var futureValue;
    if (i === 0) {
      futureValue = M * n;
    } else {
      futureValue = M * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    }
    var invested = M * n;
    var returns = Math.max(futureValue - invested, 0);

    // labels
    amountOut.textContent = inr(M);
    rateOut.textContent = annualRate + '%';
    yearsOut.textContent = years + (years === 1 ? ' Yr' : ' Yr');

    // results
    totalOut.textContent = inrCompact(futureValue);
    investedOut.textContent = inr(invested);
    returnsOut.textContent = inr(returns);

    drawDonut(invested, returns);
  }

  ['input', 'change'].forEach(function (evt) {
    amountEl.addEventListener(evt, calc);
    rateEl.addEventListener(evt, calc);
    yearsEl.addEventListener(evt, calc);
  });

  // redraw on resize (DPR changes / orientation)
  window.addEventListener('resize', calc);

  calc();
})();
