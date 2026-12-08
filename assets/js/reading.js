(function () {
  'use strict';

  var storage = {
    get: function (key, fallback) {
      try {
        var val = window.localStorage.getItem(key);
        return val !== null ? val : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (_) {
        // Ignore storage quota or sandbox restrictions
      }
    }
  };

  var htmlEl = document.documentElement;
  var srAnnouncer = document.getElementById('sr-announcer');
  var themeButtons = document.querySelectorAll('[data-theme-set]');

  function announce(message) {
    if (!srAnnouncer) return;
    srAnnouncer.textContent = '';
    window.requestAnimationFrame(function () {
      srAnnouncer.textContent = message;
    });
  }

  function applyTheme(themeName, silent) {
    var valid = ['light', 'sepia', 'dark'];
    var chosen = valid.indexOf(themeName) !== -1 ? themeName : 'light';
    htmlEl.setAttribute('data-theme', chosen);
    storage.set('lytemint_theme', chosen);

    themeButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-theme-set') === chosen));
    });

    if (!silent) {
      announce('Color theme changed to ' + chosen + '.');
    }
  }

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(btn.getAttribute('data-theme-set'), false);
    });
  });

  var initialTheme = htmlEl.getAttribute('data-theme') || 'light';
  applyTheme(storage.get('lytemint_theme', initialTheme), true);
})();
