/* SignaTE – Dahej Industrial Expo 2026
   Small progressive-enhancement script. No libraries, no network requests.
   The page is fully usable without it. */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');

  var header = document.getElementById('site-header');
  var nav = document.getElementById('site-nav');
  var toggle = document.getElementById('nav-toggle');
  var mobileCta = document.getElementById('mobile-cta');
  var hero = document.getElementById('top');
  var visit = document.getElementById('visit-us');
  var footer = document.querySelector('.site-footer');
  var hasIO = 'IntersectionObserver' in window;

  /* ---- Header shadow on scroll ---- */
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Mobile navigation ---- */
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024) setMenu(false);
  });

  /* ---- Reveal on scroll ---- */
  var reveals = document.querySelectorAll('.reveal');
  if (hasIO) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---- Active nav link ---- */
  var links = nav.querySelectorAll('.site-nav__list a[href^="#"]');
  if (hasIO && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = byId[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
          link.classList.add('is-active');
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) sectionObserver.observe(s);
    });
  }

  /* ---- Sticky mobile CTA: shown after the hero, hidden over the booth CTA / footer ---- */
  if (mobileCta && hasIO) {
    var state = { heroVisible: true, endVisible: false };
    var ctaLinks = mobileCta.querySelectorAll('a');
    function update() {
      var show = !state.heroVisible && !state.endVisible;
      mobileCta.classList.toggle('is-visible', show);
      mobileCta.setAttribute('aria-hidden', show ? 'false' : 'true');
      ctaLinks.forEach(function (a) { a.tabIndex = show ? 0 : -1; });
    }
    new IntersectionObserver(function (entries) {
      state.heroVisible = entries[0].isIntersecting;
      update();
    }, { threshold: 0.15 }).observe(hero);
    var endSeen = new Map();
    var endObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { endSeen.set(e.target, e.isIntersecting); });
      state.endVisible = Array.from(endSeen.values()).some(Boolean);
      update();
    }, { threshold: 0.05 });
    [visit, footer].forEach(function (el) { if (el) endObserver.observe(el); });
  }
})();
