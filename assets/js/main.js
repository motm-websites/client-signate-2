/* SignaTE – Dahej Industrial Expo 2026
   Progressive enhancement only. No libraries, no network requests, no data collection.
   Every link and all content work without this file. */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');

  var header = document.getElementById('site-header');
  var nav = document.getElementById('site-nav');
  var toggle = document.getElementById('nav-toggle');
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Header: transparent over hero, solid after scrolling ---------- */
  function onScroll() {
    header.classList.toggle('is-solid', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  function setMenu(open) {
    if (open) nav.style.setProperty('--nav-top', header.getBoundingClientRect().height + 'px');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1080) setMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (hasIO) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          ro.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Active nav link ---------- */
  var links = nav.querySelectorAll('.site-nav__list a[href^="#"]');
  if (hasIO && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || !byId[entry.target.id]) return;
        links.forEach(function (l) { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
        byId[entry.target.id].classList.add('is-active');
        byId[entry.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) so.observe(s);
    });
  }

  /* ---------- Floating exhibition widget ---------- */
  var widget = document.getElementById('expo-widget');
  var fab = document.getElementById('expo-fab');
  var pop = document.getElementById('expo-pop');
  var closeBtn = document.getElementById('expo-pop-close');
  var KEY = 'signate-expo-popup-dismissed';
  var AUTO_OPEN_DELAY = 7000; // ms – never opens immediately on load

  function storageGet() {
    try { return window.sessionStorage.getItem(KEY); } catch (e) { return null; }
  }
  function storageSet() {
    try { window.sessionStorage.setItem(KEY, '1'); } catch (e) { /* storage unavailable: ignore */ }
  }

  if (widget && fab && pop) {
    widget.hidden = false;

    var isOpen = false;

    function openPop(fromUser) {
      if (isOpen) return;
      isOpen = true;
      pop.hidden = false;
      fab.setAttribute('aria-expanded', 'true');
      fab.setAttribute('aria-label', 'Close exhibition invitation');
      fab.classList.add('is-seen');
      if (fromUser) closeBtn.focus({ preventScroll: true });
    }
    function closePop(returnFocus) {
      if (!isOpen) return;
      isOpen = false;
      pop.hidden = true;
      fab.setAttribute('aria-expanded', 'false');
      fab.setAttribute('aria-label', 'Open exhibition invitation: Meet SignaTE at Dahej Industrial Expo 2026');
      storageSet(); // do not auto-open again this session
      if (returnFocus) fab.focus({ preventScroll: true });
    }

    fab.addEventListener('click', function (e) {
      e.stopPropagation();
      if (isOpen) closePop(false); else openPop(true);
    });
    closeBtn.addEventListener('click', function () { closePop(true); });

    // Click outside closes
    document.addEventListener('click', function (e) {
      if (isOpen && !widget.contains(e.target)) closePop(false);
    });
    // Escape closes (popup first, then mobile menu)
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (isOpen) { closePop(true); return; }
      if (nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    // Following the mail link counts as engagement: don't auto-open again
    pop.querySelector('.expo-pop__cta').addEventListener('click', storageSet);

    // Gentle, delayed invitation – once per session, desktop/tablet only, never on top of the hero,
    // and only if the visitor hasn't dismissed it. On phones the pulsing button is the invitation.
    if (!storageGet() && window.matchMedia('(min-width: 768px)').matches) {
      var delayDone = false;
      var hero = document.getElementById('top');
      function heroPassed() {
        return !hero || hero.getBoundingClientRect().bottom < window.innerHeight * 0.4;
      }
      function tryAutoOpen() {
        if (!delayDone || storageGet() || isOpen || nav.classList.contains('is-open') || !heroPassed()) return;
        openPop(false);
        storageSet(); // shown once per session, even if the visitor never closes it
        window.removeEventListener('scroll', tryAutoOpen);
      }
      window.setTimeout(function () { delayDone = true; tryAutoOpen(); }, AUTO_OPEN_DELAY);
      window.addEventListener('scroll', tryAutoOpen, { passive: true });
    }
  } else {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
  }
})();
