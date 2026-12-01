/*
 * main.js: mobile menu, current page highlight, reveal animation and two small easter eggs.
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
    /* The 404 page is not one of the nav pages, so nothing is marked as current. */
    if (document.body.getAttribute('data-page') === '404') return;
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

  /*
   * Easter eggs (decoration only, no text, nothing stored):
   * - click or tap the home-page avatar 3 times: a pixel heart pops out of its frame;
   * - type the Konami code (up up down down left right left right B A) on any page:
   *   coins pop in the middle of the screen and the "RZ" badge flashes gold.
   * Sprites are aria-hidden spans styled by CSS classes (no inline styles, CSP-safe).
   * With prefers-reduced-motion the CSS shows them without movement; they are removed by timer.
   */
  var POP_MS = 1200;
  var KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown',
    'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];

  function makeSprite(kind) {
    var sprite = document.createElement('span');
    sprite.className = 'pop-sprite ' + kind;
    sprite.setAttribute('aria-hidden', 'true');
    return sprite;
  }

  function popHeart(host) {
    var sprite = makeSprite('pop-heart');
    host.appendChild(sprite);
    window.setTimeout(function () {
      if (sprite.parentNode) sprite.parentNode.removeChild(sprite);
    }, POP_MS);
  }

  function powerUp() {
    var root = document.documentElement;
    if (root.classList.contains('is-powered')) return;
    var layer = document.createElement('div');
    layer.className = 'pixel-fx';
    layer.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 5; i++) layer.appendChild(makeSprite('pop-coin'));
    document.body.appendChild(layer);
    root.classList.add('is-powered');
    window.setTimeout(function () {
      root.classList.remove('is-powered');
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, POP_MS + 400);
  }

  function isTyping(target) {
    return !!(target && target.closest &&
      target.closest('input, textarea, select, [contenteditable="true"]'));
  }

  function initEasterEggs() {
    var avatar = document.querySelector('.hero .avatar');
    if (avatar) {
      var clicks = 0;
      var resetTimer = null;
      avatar.addEventListener('click', function () {
        clicks += 1;
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () { clicks = 0; }, 1500);
        if (clicks >= 3) {
          clicks = 0;
          popHeart(avatar.parentNode);
        }
      });
    }

    var position = 0;
    document.addEventListener('keydown', function (event) {
      if (isTyping(event.target)) {
        position = 0;
        return;
      }
      var key = (event.key || '').toLowerCase();
      if (key === KONAMI[position]) {
        position += 1;
        if (position === KONAMI.length) {
          position = 0;
          powerUp();
        }
      } else {
        /* "up up up ..." keeps the last two ups as a valid start. */
        position = key === KONAMI[0] ? (position === 2 ? 2 : 1) : 0;
      }
    });
  }

  function init() {
    initMenu();
    highlightCurrentLink();
    initReveal();
    initEasterEggs();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
