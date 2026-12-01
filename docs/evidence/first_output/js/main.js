/*
 * main.js: mobile menu, current page highlight and reveal animation.
 * No user-facing text here; labels come from translations.js via data-i18n.
 */
(function () {
  'use strict';

  /* Lets CSS enable JS-only behaviour (collapsed mobile menu, reveal animation). */
  document.documentElement.classList.add('js');

  var DESKTOP_QUERY = '(min-width: 760px)';

  function initMenu() {
    var button = document.querySelector('[data-testid="menu"]');
    if (!button) return;
    var nav = document.getElementById(button.getAttribute('aria-controls'));
    if (!nav) return;

    function isOpen() {
      return button.getAttribute('aria-expanded') === 'true';
    }

    function setOpen(open) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    }

    button.addEventListener('click', function () {
      setOpen(!isOpen());
    });

    document.addEventListener('keydown', function (event) {
      if ((event.key === 'Escape' || event.key === 'Esc') && isOpen()) {
        setOpen(false);
        button.focus();
      }
    });

    /* Close the menu when the visitor clicks outside the header. */
    document.addEventListener('click', function (event) {
      if (isOpen() && !event.target.closest('.site-header')) setOpen(false);
    });

    /* Reset when the window grows to desktop width. */
    if (window.matchMedia) {
      var mq = window.matchMedia(DESKTOP_QUERY);
      var onChange = function (e) {
        if (e.matches) setOpen(false);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  function fileName(path) {
    var clean = path.split('#')[0].split('?')[0];
    var name = clean.substring(clean.lastIndexOf('/') + 1);
    return name || 'index.html';
  }

  function highlightCurrentLink() {
    var current = fileName(window.location.pathname);
    var links = document.querySelectorAll('.site-nav a');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute('data-base-href') || a.getAttribute('href') || '';
      if (fileName(href) === current) {
        a.setAttribute('aria-current', 'page');
        a.classList.add('is-active');
      } else {
        a.removeAttribute('aria-current');
        a.classList.remove('is-active');
      }
    }
  }

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-visible');
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0 });

    for (var j = 0; j < items.length; j++) observer.observe(items[j]);
  }

  function init() {
    initMenu();
    highlightCurrentLink();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
