/*
 * i18n.js: language detection and switching for kk / ru / en.
 *
 * Order of detection: ?lang= in the URL, then localStorage "lang",
 * then navigator.language(s), then "en".
 *
 * Markup contract:
 *   data-i18n="key"                    -> element.textContent = t(key)
 *   data-i18n-attr="attr:key;attr:key" -> element.setAttribute(attr, t(key))
 *   [data-lang] buttons                -> click calls setLanguage(lang)
 * The English text written in the HTML is the fallback when JavaScript is off.
 *
 * Public API: window.t(key), window.setLanguage(lang), window.applyTranslations(),
 * window.I18N = { t, setLanguage, applyTranslations, getLanguage, SUPPORTED }.
 * Fires document event "i18n:change" with detail.lang after every switch.
 */
(function () {
  'use strict';

  var SUPPORTED = ['kk', 'ru', 'en'];
  var DEFAULT_LANG = 'en';
  var STORAGE_KEY = 'lang';
  var dict = window.TRANSLATIONS || {};
  var current = DEFAULT_LANG;

  function isSupported(lang) {
    return typeof lang === 'string' && SUPPORTED.indexOf(lang) !== -1;
  }

  function normalize(value) {
    if (!value) return null;
    var code = String(value).trim().toLowerCase().split(/[-_]/)[0];
    return isSupported(code) ? code : null;
  }

  function readStored() {
    try {
      return normalize(window.localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      return null;
    }
  }

  function store(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* Storage can be blocked (private mode, settings); the URL still keeps ?lang=. */
    }
  }

  function fromQuery() {
    try {
      return normalize(new URLSearchParams(window.location.search).get('lang'));
    } catch (e) {
      return null;
    }
  }

  function fromBrowser() {
    var list = (navigator.languages && navigator.languages.length)
      ? navigator.languages
      : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var code = normalize(list[i]);
      if (code) return code;
    }
    return null;
  }

  function detectLanguage() {
    return fromQuery() || readStored() || fromBrowser() || DEFAULT_LANG;
  }

  function has(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }

  /* Returns the translation, or undefined if no dictionary has the key. */
  function lookup(key, lang) {
    var table = dict[lang || current];
    if (has(table, key)) return table[key];
    if (has(dict[DEFAULT_LANG], key)) return dict[DEFAULT_LANG][key];
    return undefined;
  }

  /* Public helper for other scripts: never returns undefined. */
  function t(key) {
    var value = lookup(key);
    return value === undefined ? key : value;
  }

  function applyTranslations(root) {
    var scope = root || document;

    var textNodes = scope.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textNodes.length; i++) {
      var el = textNodes[i];
      var value = lookup(el.getAttribute('data-i18n'));
      if (value !== undefined) el.textContent = value;
    }

    var attrNodes = scope.querySelectorAll('[data-i18n-attr]');
    for (var j = 0; j < attrNodes.length; j++) {
      var node = attrNodes[j];
      var pairs = node.getAttribute('data-i18n-attr').split(';');
      for (var k = 0; k < pairs.length; k++) {
        var parts = pairs[k].split(':');
        if (parts.length !== 2) continue;
        var attr = parts[0].trim();
        var translated = lookup(parts[1].trim());
        if (attr && translated !== undefined) node.setAttribute(attr, translated);
      }
    }
  }

  /* An internal page link is a relative or root-relative link to a .html file or a folder. */
  function isInternalPage(href) {
    if (!href || href.charAt(0) === '#') return false;
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.indexOf('//') === 0) return false;
    var path = href.split('#')[0].split('?')[0];
    return path !== '' && /(\.html|\/)$/i.test(path);
  }

  function updateLinks(lang) {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var base = a.getAttribute('data-base-href');
      if (base === null) {
        base = a.getAttribute('href');
        if (!isInternalPage(base)) continue;
        a.setAttribute('data-base-href', base);
      }
      var hashAt = base.indexOf('#');
      var hash = hashAt >= 0 ? base.slice(hashAt) : '';
      var path = (hashAt >= 0 ? base.slice(0, hashAt) : base).split('?')[0];
      a.setAttribute('href', path + '?lang=' + lang + hash);
    }
  }

  function updateButtons(lang) {
    var buttons = document.querySelectorAll('[data-lang]');
    for (var i = 0; i < buttons.length; i++) {
      var active = buttons[i].getAttribute('data-lang') === lang;
      buttons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function updateAddressBar(lang) {
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.get('lang') === lang) return;
      url.searchParams.set('lang', lang);
      window.history.replaceState(window.history.state, '', url.toString());
    } catch (e) {
      /* replaceState can fail on file:// in some browsers; not critical. */
    }
  }

  /*
   * setLanguage(lang, options)
   *   options.persist (default true): save to localStorage and put ?lang= in the address bar.
   */
  function setLanguage(lang, options) {
    var code = normalize(lang);
    if (!code) return;
    var persist = !options || options.persist !== false;

    current = code;
    document.documentElement.setAttribute('lang', code);
    applyTranslations();
    updateButtons(code);
    updateLinks(code);

    if (persist) {
      store(code);
      updateAddressBar(code);
    }

    var event;
    try {
      event = new CustomEvent('i18n:change', { detail: { lang: code } });
    } catch (e) {
      event = document.createEvent('CustomEvent');
      event.initCustomEvent('i18n:change', false, false, { lang: code });
    }
    document.dispatchEvent(event);
  }

  function getLanguage() {
    return current;
  }

  function init() {
    var buttons = document.querySelectorAll('[data-lang]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (event) {
        setLanguage(event.currentTarget.getAttribute('data-lang'));
      });
    }
    /* Initial render: a ?lang= from a shared link is remembered too, other sources are not. */
    setLanguage(detectLanguage(), { persist: fromQuery() !== null });
  }

  window.t = t;
  window.setLanguage = setLanguage;
  window.applyTranslations = applyTranslations;
  window.I18N = {
    SUPPORTED: SUPPORTED.slice(),
    t: t,
    setLanguage: setLanguage,
    applyTranslations: applyTranslations,
    getLanguage: getLanguage,
    detectLanguage: detectLanguage
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
