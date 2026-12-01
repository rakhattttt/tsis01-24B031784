/*
 * contact.js: client-side validation of the contact form and a mailto: hand-off.
 * Nothing is stored and nothing is sent to a server: on success the visitor's own
 * e-mail app opens with the message filled in.
 * All messages are translation keys; i18n.js re-translates them on language change
 * because the key is kept in the element's data-i18n attribute.
 */
(function () {
  'use strict';

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

  function tr(key) {
    return typeof window.t === 'function' ? window.t(key) : key;
  }

  /* Counts characters, not UTF-16 code units, so emoji count as one. */
  function length(value) {
    return Array.from(value).length;
  }

  var RULES = {
    name: function (value) {
      var v = value.trim();
      if (!v) return 'form.error.nameRequired';
      if (length(v) < 2 || length(v) > 60) return 'form.error.nameLength';
      return null;
    },
    email: function (value) {
      var v = value.trim();
      if (!v) return 'form.error.emailRequired';
      if (v.length > 254 || !EMAIL_PATTERN.test(v)) return 'form.error.emailInvalid';
      return null;
    },
    message: function (value) {
      var v = value.trim();
      if (!v) return 'form.error.messageRequired';
      if (length(v) < 10 || length(v) > 1000) return 'form.error.messageLength';
      return null;
    }
  };

  function setMessage(el, key) {
    if (key) {
      el.setAttribute('data-i18n', key);
      el.textContent = tr(key);
    } else {
      el.removeAttribute('data-i18n');
      el.textContent = '';
    }
  }

  function addToken(input, attr, token) {
    var list = (input.getAttribute(attr) || '').split(/\s+/).filter(Boolean);
    if (list.indexOf(token) === -1) list.push(token);
    input.setAttribute(attr, list.join(' '));
  }

  function removeToken(input, attr, token) {
    var list = (input.getAttribute(attr) || '').split(/\s+/).filter(function (x) {
      return x && x !== token;
    });
    if (list.length) input.setAttribute(attr, list.join(' '));
    else input.removeAttribute(attr);
  }

  function init() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    /* The form is hidden in the HTML so that it never submits without JavaScript. */
    form.hidden = false;

    var status = document.getElementById('form-status');
    var fallback = document.getElementById('mailto-fallback');
    var fields = Object.keys(RULES).map(function (name) {
      var input = form.elements[name];
      return {
        name: name,
        input: input,
        error: document.getElementById(input.id + '-error')
      };
    });

    function showError(field, key) {
      setMessage(field.error, key);
      if (key) {
        field.input.setAttribute('aria-invalid', 'true');
        addToken(field.input, 'aria-describedby', field.error.id);
      } else {
        field.input.removeAttribute('aria-invalid');
        removeToken(field.input, 'aria-describedby', field.error.id);
      }
    }

    function validate(field) {
      var key = RULES[field.name](field.input.value);
      showError(field, key);
      return key === null;
    }

    function hideFallback() {
      if (fallback) {
        fallback.hidden = true;
        fallback.removeAttribute('href');
      }
    }

    function buildMailto(name, email, message) {
      var recipient = (form.getAttribute('data-recipient') || '').trim();
      var subject = tr('mail.subject') + ': ' + name;
      var body = message + '\n\n' + tr('mail.from') + ': ' + name + ' <' + email + '>';
      body = body.replace(/\r?\n/g, '\r\n');
      return 'mailto:' + encodeURIComponent(recipient).replace(/%40/g, '@') +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
    }

    /* Re-check a field while the visitor fixes it. */
    fields.forEach(function (field) {
      field.input.addEventListener('input', function () {
        if (field.input.getAttribute('aria-invalid') === 'true') validate(field);
        hideFallback();
      });
      field.input.addEventListener('blur', function () {
        if (form.getAttribute('data-submitted') === 'true') validate(field);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      form.setAttribute('data-submitted', 'true');

      var firstInvalid = null;
      fields.forEach(function (field) {
        if (!validate(field) && !firstInvalid) firstInvalid = field.input;
      });

      if (firstInvalid) {
        status.className = 'form-status is-error';
        setMessage(status, 'form.error.summary');
        hideFallback();
        firstInvalid.focus();
        return;
      }

      var values = {};
      fields.forEach(function (field) {
        values[field.name] = field.input.value.trim();
      });
      var href = buildMailto(values.name, values.email, values.message);

      status.className = 'form-status is-success';
      setMessage(status, 'form.success');
      if (fallback) {
        fallback.setAttribute('href', href);
        fallback.hidden = false;
      }
      window.location.href = href;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
