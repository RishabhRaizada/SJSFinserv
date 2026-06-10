/* ==========================================================================
   SJS Finserve — UI interactions
   Header scroll state · mobile drawer · FAQ accordion · testimonials carousel
   · animated stat counters · scroll reveal · footer year
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky header shadow ---------- */
  var header = document.getElementById('header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile drawer ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var drawer = document.getElementById('drawer');
  var overlay = document.getElementById('overlay');
  var drawerClose = document.getElementById('drawerClose');

  function openDrawer() {
    drawer.classList.remove('closed');
    overlay.classList.remove('hidden');
    document.body.classList.add('no-scroll');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    drawer.classList.add('closed');
    overlay.classList.add('hidden');
    document.body.classList.remove('no-scroll');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn) menuBtn.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
  // close drawer when any link inside it is tapped
  if (drawer) {
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeDrawer);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      // close siblings for a clean single-open accordion
      document.querySelectorAll('.faq-item.open').forEach(function (other) {
        if (other !== item) {
          other.classList.remove('open');
          var ob = other.querySelector('.faq-q');
          if (ob) ob.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* ---------- Testimonials carousel ---------- */
  var track = document.getElementById('testiTrack');
  var dotsWrap = document.getElementById('testiDots');
  if (track && dotsWrap) {
    var slides = track.children.length;
    var current = 0;
    var timer = null;

    for (var i = 0; i < slides; i++) {
      var dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      (function (idx) {
        dot.addEventListener('click', function () { go(idx); resetTimer(); });
      })(i);
      dotsWrap.appendChild(dot);
    }
    var dots = dotsWrap.children;

    function go(idx) {
      current = (idx + slides) % slides;
      track.style.transform = 'translateX(-' + current * 100 + '%)';
      for (var d = 0; d < dots.length; d++) dots[d].classList.toggle('active', d === current);
    }
    function next() { go(current + 1); }
    function startTimer() { timer = setInterval(next, 6000); }
    function resetTimer() { clearInterval(timer); startTimer(); }
    startTimer();

    // pause on hover
    track.parentElement.addEventListener('mouseenter', function () { clearInterval(timer); });
    track.parentElement.addEventListener('mouseleave', startTimer);
  }

  /* ---------- Animated stat counters ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1500;
    var start = null;
    function fmt(n) {
      return prefix + Math.round(n).toLocaleString('en-IN') + suffix;
    }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Scroll reveal + lazy counters via IntersectionObserver ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  var counted = false;

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });

    var statsSection = document.querySelector('[data-count]');
    if (statsSection) {
      var statIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !counted) {
            counted = true;
            document.querySelectorAll('[data-count]').forEach(animateCount);
            statIO.disconnect();
          }
        });
      }, { threshold: 0.4 });
      statIO.observe(statsSection);
    }
  } else {
    // Fallback: show everything, set final counts
    revealEls.forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('[data-count]').forEach(animateCount);
  }
})();
