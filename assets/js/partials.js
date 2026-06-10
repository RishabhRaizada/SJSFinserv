/* ==========================================================================
   SJS Finserve — Shared layout partials
   Injects the header (utility bar + nav + dropdowns), mobile drawer, footer
   and WhatsApp float into every page, so there is ONE source of truth.

   Usage on each page:
     <div id="site-header"></div>   ... page content ...   <div id="site-footer"></div>
   Load order (all `defer`):  partials.js → main.js → [calculators] → lead-form.js
   partials.js injects synchronously here so main.js can bind to #menuBtn etc.
   ========================================================================== */
(function () {
  'use strict';

  var WA_LINK = 'https://wa.me/918595322903?text=' +
    encodeURIComponent("Hi SJS Finserve, I'd like to know more about your services.");

  /* ---------- Reusable SVG snippets ---------- */
  var ic = {
    clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    phone: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.1a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/></svg>',
    caret: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>',
    linkedin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0zM.5 8h4V24h-4V8zM8 8h3.8v2.2h.05c.53-1 1.83-2.2 3.77-2.2 4.03 0 4.78 2.65 4.78 6.1V24h-4v-7c0-1.67-.03-3.8-2.32-3.8-2.32 0-2.68 1.8-2.68 3.68V24H8V8z"/></svg>',
    insta: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c3.2 0 3.6 0 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.26.07 1.64.07 4.84s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.26.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.21 8.8 2.2 12 2.2zm0 4.86A4.94 4.94 0 1 0 17 12 4.94 4.94 0 0 0 12 7.06zm0 8.14A3.2 3.2 0 1 1 15.2 12 3.2 3.2 0 0 1 12 15.2zM17.15 7.9a1.15 1.15 0 1 1 1.15-1.15 1.15 1.15 0 0 1-1.15 1.15z"/></svg>',
    fb: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg>',
    pin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    wa: '<svg width="30" height="30" viewBox="0 0 24 24" fill="#fff"><path d="M.06 24l1.7-6.16A11.86 11.86 0 0 1 .15 11.9C.15 5.35 5.5.02 12.06.02a11.8 11.8 0 0 1 8.4 3.48 11.75 11.75 0 0 1 3.48 8.4c0 6.55-5.35 11.88-11.9 11.88a11.9 11.9 0 0 1-5.7-1.45L.06 24zM6.6 20.13c1.68.99 3.28 1.59 5.46 1.59 5.45 0 9.9-4.43 9.9-9.88a9.8 9.8 0 0 0-2.9-7A9.8 9.8 0 0 0 12.07 2c-5.46 0-9.9 4.43-9.9 9.88 0 2.3.67 4 1.8 5.79l-1 3.66 3.63-1.2zM17.5 14.5c-.07-.12-.27-.2-.56-.34-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.66.15-.2.3-.76.97-.93 1.16-.17.2-.34.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.34.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.66-1.6-.9-2.18-.24-.58-.48-.5-.66-.5l-.56-.01c-.2 0-.5.07-.77.37-.27.3-1.02 1-1.02 2.42 0 1.43 1.04 2.81 1.19 3 .15.2 2.05 3.12 4.95 4.38.69.3 1.23.48 1.65.61.69.22 1.32.19 1.82.12.55-.08 1.76-.72 2-1.42.25-.7.25-1.29.18-1.41z"/></svg>',
    brand: '<span class="grid place-items-center w-10 h-10 rounded-xl bg-primary text-white font-display font-bold text-lg shadow">SJS</span>'
  };

  /* ---------- Nav model (single source of truth) ---------- */
  var SERVICES = [
    { href: 'mutual-funds.html', label: 'Mutual Funds (SIP / SWP / Lumpsum)', short: 'Mutual Funds' },
    { href: 'sifs.html', label: 'AIF / SIFs', short: 'AIF / SIFs' },
    { href: 'insurance.html', label: 'Insurance', short: 'Insurance' },
    { href: 'wealth-management.html', label: 'Wealth Management', short: 'Wealth Management' },
    { href: 'portfolio-diversification.html', label: 'Portfolio Diversification & Risk Management', short: 'Portfolio Diversification' },
    { href: 'security-trustee.html', label: 'Security Trustee', short: 'Security Trustee' }
  ];
  var ABOUT = [
    { href: 'about.html#commitment', label: 'Our Commitment' },
    { href: 'about.html#profile', label: 'Company Profile' },
    { href: 'about.html#team', label: 'Our Team' },
    { href: 'about.html#vision', label: 'SJS Vision' }
  ];

  /* ---------- Header ---------- */
  function headerHTML() {
    return '' +
    '<header id="header" class="site-header sticky top-0 z-50 bg-white/95 backdrop-blur">' +
      '<div class="bg-navy text-white text-sm">' +
        '<div class="container-x flex items-center justify-between h-10">' +
          '<div class="flex items-center gap-5">' +
            '<span class="hidden sm:flex items-center gap-2 text-white/80">' + ic.clock + ' Mon – Sat: 10:00 – 18:00</span>' +
            '<a href="tel:+918595322903" class="flex items-center gap-2 hover:text-primary transition">' + ic.phone + ' +91 85953 22903</a>' +
          '</div>' +
          '<div class="flex items-center gap-4">' +
            '<a href="contact.html" class="hidden sm:inline text-white/80 hover:text-primary transition">Request a Callback</a>' +
            '<span class="hidden sm:block w-px h-4 bg-white/20"></span>' +
            '<div class="flex items-center gap-3">' +
              '<a href="https://www.linkedin.com/" target="_blank" rel="noopener" aria-label="LinkedIn" class="text-white/70 hover:text-primary transition">' + ic.linkedin + '</a>' +
              '<a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram" class="text-white/70 hover:text-primary transition">' + ic.insta + '</a>' +
              '<a href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook" class="text-white/70 hover:text-primary transition">' + ic.fb + '</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<nav class="container-x flex items-center justify-between h-[72px]" aria-label="Primary">' +
        '<a href="index.html" class="flex items-center gap-2.5 shrink-0" aria-label="SJS Finserve home">' + ic.brand +
          '<span class="leading-tight"><span class="block font-display font-bold text-ink text-lg">SJS Finserve</span><span class="block text-[11px] tracking-wide text-muted">Private Limited</span></span>' +
        '</a>' +
        '<ul class="hidden lg:flex items-center gap-7">' +
          '<li><a href="index.html" class="nav-link" data-nav="index.html">Home</a></li>' +
          '<li class="has-dropdown relative">' +
            '<a href="about.html" class="nav-link flex items-center gap-1" data-nav="about.html">About Us ' + ic.caret + '</a>' +
            '<div class="dropdown absolute top-full left-0 pt-3 w-56"><div class="card p-2 shadow-lg">' +
              ABOUT.map(function (a) { return '<a href="' + a.href + '" class="block px-4 py-2.5 rounded-lg hover:bg-tint text-sm font-medium">' + a.label + '</a>'; }).join('') +
            '</div></div>' +
          '</li>' +
          '<li class="has-dropdown relative">' +
            '<a href="services.html" class="nav-link flex items-center gap-1" data-nav="services.html">Services ' + ic.caret + '</a>' +
            '<div class="dropdown absolute top-full left-0 pt-3 w-72"><div class="card p-2 shadow-lg">' +
              '<a href="services.html" class="block px-4 py-2.5 rounded-lg hover:bg-tint text-sm font-semibold text-primary-700">All Services</a>' +
              SERVICES.map(function (s) { return '<a href="' + s.href + '" class="block px-4 py-2.5 rounded-lg hover:bg-tint text-sm font-medium">' + s.label + '</a>'; }).join('') +
            '</div></div>' +
          '</li>' +
          '<li><a href="calculators.html" class="nav-link" data-nav="calculators.html">Calculators</a></li>' +
          '<li><a href="blog.html" class="nav-link" data-nav="blog.html">Blog</a></li>' +
          '<li><a href="contact.html" class="nav-link" data-nav="contact.html">Contact Us</a></li>' +
        '</ul>' +
        '<div class="flex items-center gap-3">' +
          '<a href="login.html" class="hidden md:inline-flex btn btn-outline">Client Login</a>' +
          '<a href="contact.html" class="hidden sm:inline-flex btn btn-primary">Talk to an Expert</a>' +
          '<button id="menuBtn" class="lg:hidden grid place-items-center w-11 h-11 rounded-xl border border-line" aria-label="Open menu" aria-expanded="false">' +
            '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>' +
          '</button>' +
        '</div>' +
      '</nav>' +
    '</header>';
  }

  /* ---------- Mobile drawer + overlay ---------- */
  function drawerHTML() {
    return '' +
    '<div id="overlay" class="fixed inset-0 bg-black/40 z-50 hidden"></div>' +
    '<aside id="drawer" class="drawer closed fixed top-0 right-0 h-full w-[86%] max-w-sm bg-white z-[55] shadow-2xl p-6 overflow-y-auto">' +
      '<div class="flex items-center justify-between mb-6">' +
        '<span class="font-display font-bold text-lg">Menu</span>' +
        '<button id="drawerClose" class="grid place-items-center w-10 h-10 rounded-lg border border-line" aria-label="Close menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' +
      '</div>' +
      '<nav class="flex flex-col gap-1" aria-label="Mobile">' +
        '<a href="index.html" class="px-3 py-3 rounded-lg hover:bg-tint font-medium">Home</a>' +
        '<details class="group"><summary class="px-3 py-3 rounded-lg hover:bg-tint font-medium cursor-pointer flex justify-between items-center">About Us ' + ic.caret + '</summary><div class="pl-5 flex flex-col text-sm text-muted">' +
          '<a href="about.html" class="py-2 font-medium text-primary-700">About Overview</a>' +
          ABOUT.map(function (a) { return '<a href="' + a.href + '" class="py-2">' + a.label + '</a>'; }).join('') +
        '</div></details>' +
        '<details class="group"><summary class="px-3 py-3 rounded-lg hover:bg-tint font-medium cursor-pointer flex justify-between items-center">Services ' + ic.caret + '</summary><div class="pl-5 flex flex-col text-sm text-muted">' +
          '<a href="services.html" class="py-2 font-medium text-primary-700">All Services</a>' +
          SERVICES.map(function (s) { return '<a href="' + s.href + '" class="py-2">' + s.short + '</a>'; }).join('') +
        '</div></details>' +
        '<a href="calculators.html" class="px-3 py-3 rounded-lg hover:bg-tint font-medium">Calculators</a>' +
        '<a href="blog.html" class="px-3 py-3 rounded-lg hover:bg-tint font-medium">Blog</a>' +
        '<a href="contact.html" class="px-3 py-3 rounded-lg hover:bg-tint font-medium">Contact Us</a>' +
      '</nav>' +
      '<div class="mt-6 flex flex-col gap-3">' +
        '<a href="login.html" class="btn btn-outline w-full">Client Login</a>' +
        '<a href="contact.html" class="btn btn-primary w-full">Talk to an Expert</a>' +
      '</div>' +
    '</aside>';
  }

  /* ---------- Footer ---------- */
  function footerHTML() {
    var social = '<div class="mt-5 flex items-center gap-3">' +
      '<a href="https://www.linkedin.com/" target="_blank" rel="noopener" aria-label="LinkedIn" class="w-9 h-9 grid place-items-center rounded-full bg-white/10 hover:bg-primary transition">' + ic.linkedin + '</a>' +
      '<a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram" class="w-9 h-9 grid place-items-center rounded-full bg-white/10 hover:bg-primary transition">' + ic.insta + '</a>' +
      '<a href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook" class="w-9 h-9 grid place-items-center rounded-full bg-white/10 hover:bg-primary transition">' + ic.fb + '</a>' +
    '</div>';
    return '' +
    '<footer class="bg-ink text-white/70">' +
      '<div class="container-x py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">' +
        '<div>' +
          '<div class="flex items-center gap-2.5 mb-4">' + ic.brand + '<span class="leading-tight"><span class="block font-display font-bold text-white text-lg">SJS Finserve</span><span class="block text-[11px] text-white/50">Private Limited</span></span></div>' +
          '<p class="text-sm leading-relaxed">Empowering your wealth, enriching your future — smart, transparent and personalized financial solutions for long-term growth.</p>' + social +
        '</div>' +
        '<div><h4 class="font-display font-semibold text-white mb-4">Quick Links</h4><ul class="space-y-2.5 text-sm">' +
          '<li><a href="about.html" class="hover:text-primary transition">About Us</a></li>' +
          '<li><a href="services.html" class="hover:text-primary transition">Services</a></li>' +
          '<li><a href="calculators.html" class="hover:text-primary transition">Calculators</a></li>' +
          '<li><a href="blog.html" class="hover:text-primary transition">Blog</a></li>' +
          '<li><a href="contact.html" class="hover:text-primary transition">Contact Us</a></li>' +
          '<li><a href="login.html" class="hover:text-primary transition">Client Login</a></li>' +
        '</ul></div>' +
        '<div><h4 class="font-display font-semibold text-white mb-4">Services</h4><ul class="space-y-2.5 text-sm">' +
          '<li><a href="mutual-funds.html" class="hover:text-primary transition">Mutual Funds (SIP/SWP/Lumpsum)</a></li>' +
          '<li><a href="sifs.html" class="hover:text-primary transition">AIF / SIFs</a></li>' +
          '<li><a href="insurance.html" class="hover:text-primary transition">Insurance</a></li>' +
          '<li><a href="wealth-management.html" class="hover:text-primary transition">Wealth Management</a></li>' +
          '<li><a href="portfolio-diversification.html" class="hover:text-primary transition">Portfolio Diversification</a></li>' +
          '<li><a href="security-trustee.html" class="hover:text-primary transition">Security Trustee</a></li>' +
        '</ul></div>' +
        '<div><h4 class="font-display font-semibold text-white mb-4">Get in Touch</h4><ul class="space-y-3 text-sm">' +
          '<li class="flex gap-3">' + ic.mail + ' <a href="mailto:info@sjsfinserve.com" class="hover:text-primary transition">info@sjsfinserve.com</a></li>' +
          '<li class="flex gap-3">' + ic.phone + ' <a href="tel:+918595322903" class="hover:text-primary transition">+91 85953 22903</a></li>' +
          '<li class="flex gap-3">' + ic.pin + ' H.No. 1/6948, 1st Floor, KH No. 270, Shivji Park, Near Arya Samaj Mandir, Delhi – 110032</li>' +
        '</ul></div>' +
      '</div>' +
      '<div class="border-t border-white/10"><div class="container-x py-6">' +
        '<p class="text-xs leading-relaxed text-white/45"><strong class="text-white/70">Disclaimer:</strong> Mutual Fund investments are subject to market risks. Please read all scheme-related documents carefully before investing. Past performance is not indicative of future returns. SJS Finserve Private Limited acts as an AMFI-registered mutual fund distributor; the figures and calculators on this site are illustrative only and do not constitute investment advice or a guarantee of returns.</p>' +
        '<div class="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">' +
          '<span>© <span id="year"></span> SJS Finserve Private Limited. All rights reserved.</span>' +
          '<span class="flex items-center gap-4"><a href="#" class="hover:text-primary transition">Privacy Policy</a><a href="#" class="hover:text-primary transition">Terms &amp; Conditions</a></span>' +
        '</div>' +
      '</div></div>' +
    '</footer>';
  }

  function waHTML() {
    return '<a href="' + WA_LINK + '" target="_blank" rel="noopener" class="wa-float wa-pulse" aria-label="Chat on WhatsApp">' + ic.wa + '</a>';
  }

  /* ---------- Inject ---------- */
  var headerMount = document.getElementById('site-header');
  var footerMount = document.getElementById('site-footer');
  if (headerMount) headerMount.innerHTML = headerHTML();
  if (footerMount) footerMount.innerHTML = footerHTML();
  document.body.insertAdjacentHTML('beforeend', drawerHTML() + waHTML());

  /* ---------- Active link highlighting ---------- */
  var path = location.pathname.split('/').pop() || 'index.html';
  // service detail pages should highlight the Services nav item
  var serviceFiles = SERVICES.map(function (s) { return s.href; }).concat(['services.html']);
  document.querySelectorAll('[data-nav]').forEach(function (link) {
    var target = link.getAttribute('data-nav');
    var match = (target === path) ||
      (target === 'services.html' && serviceFiles.indexOf(path) !== -1) ||
      (target === 'about.html' && path === 'about.html') ||
      (target === 'blog.html' && path.indexOf('blog') === 0);
    if (match) {
      link.classList.add('nav-active');
      link.setAttribute('aria-current', 'page');
    }
  });
})();
