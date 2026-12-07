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
  var toastEl = document.getElementById('status-toast');
  var readingBody = document.getElementById('reading-body');

  var themeButtons = document.querySelectorAll('[data-theme-set]');
  var layoutButtons = document.querySelectorAll('[data-layout-set]');
  var fontDecreaseBtn = document.getElementById('font-decrease');
  var fontIncreaseBtn = document.getElementById('font-increase');
  var quickJumpForm = document.getElementById('quick-jump-form');
  var passageInput = document.getElementById('passage-input');

  var FONT_STEPS = [0.9375, 1.0, 1.0625, 1.1875, 1.3125, 1.4375];
  var currentFontIndex = parseInt(storage.get('lytemint_font_idx', '2'), 10);
  if (isNaN(currentFontIndex) || currentFontIndex < 0 || currentFontIndex >= FONT_STEPS.length) {
    currentFontIndex = 2;
  }

  var toastTimer = null;

  function announce(message) {
    if (!srAnnouncer) return;
    srAnnouncer.textContent = '';
    window.requestAnimationFrame(function () {
      srAnnouncer.textContent = message;
    });
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 3200);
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

  function applyFontSize(index, silent) {
    currentFontIndex = Math.max(0, Math.min(FONT_STEPS.length - 1, index));
    var remSize = FONT_STEPS[currentFontIndex];
    htmlEl.style.setProperty('--reading-font-size', remSize + 'rem');
    storage.set('lytemint_font_idx', String(currentFontIndex));

    if (fontDecreaseBtn) fontDecreaseBtn.disabled = currentFontIndex === 0;
    if (fontIncreaseBtn) fontIncreaseBtn.disabled = currentFontIndex === FONT_STEPS.length - 1;

    if (!silent) {
      var pct = Math.round((remSize / 1.0625) * 100);
      announce('Reading font size set to ' + pct + ' percent.');
    }
  }

  function applyReadingLayout(mode, silent) {
    var chosen = mode === 'verse' ? 'verse' : 'paragraph';
    if (readingBody) {
      readingBody.setAttribute('data-layout', chosen);
    }
    storage.set('lytemint_layout', chosen);

    layoutButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-layout-set') === chosen));
    });

    if (!silent) {
      announce('Reading layout changed to ' + (chosen === 'verse' ? 'verse-by-verse' : 'paragraph') + ' view.');
    }
  }

  // Progressive enhancement for standard Markdown scripture (e.g. **¹** Text)
  function enhanceMarkdownScripture() {
    if (!readingBody || !readingBody.classList.contains('scripture-body')) return;

    var versePattern = /^[⁰¹²³⁴⁵⁶⁷⁸⁹0-9]+$/;
    var paragraphs = readingBody.querySelectorAll(':scope > p');
    var firstVerseFound = false;

    paragraphs.forEach(function (p) {
      var firstEl = p.firstElementChild;
      if (!firstEl || firstEl.tagName !== 'STRONG') return;
      var numText = firstEl.textContent.trim();
      if (!versePattern.test(numText)) return;

      p.classList.add('md-verse');
      firstEl.classList.add('md-verse-num');
      firstEl.setAttribute('aria-label', 'Verse ' + numText);

      // Wrap remaining verse nodes in a span so grid layout in verse-by-verse mode
      // keeps inline formatting (<em>, <a>, etc.) intact as a single column.
      var textSpan = document.createElement('span');
      textSpan.className = 'md-verse-text';
      while (firstEl.nextSibling) {
        textSpan.appendChild(firstEl.nextSibling);
      }
      // Trim leading whitespace before checking pilcrow
      var rawText = textSpan.textContent.replace(/^\s+/, '');
      if (!firstVerseFound || rawText.charAt(0) === '¶') {
        p.classList.add('md-para-start');
        firstVerseFound = true;
      }
      p.appendChild(textSpan);
    });
  }

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(btn.getAttribute('data-theme-set'), false);
    });
  });

  if (fontDecreaseBtn) {
    fontDecreaseBtn.addEventListener('click', function () {
      applyFontSize(currentFontIndex - 1, false);
    });
  }

  if (fontIncreaseBtn) {
    fontIncreaseBtn.addEventListener('click', function () {
      applyFontSize(currentFontIndex + 1, false);
    });
  }

  layoutButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyReadingLayout(btn.getAttribute('data-layout-set'), false);
    });
  });

  if (quickJumpForm && passageInput) {
    quickJumpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var query = passageInput.value.trim().toLowerCase();
      var options = document.querySelectorAll('#passage-suggestions option');
      var matchedUrl = null;

      if (query) {
        for (var i = 0; i < options.length; i++) {
          var val = (options[i].getAttribute('value') || '').toLowerCase();
          var label = (options[i].getAttribute('label') || '').toLowerCase();
          if (val === query || label === query || val.indexOf(query) !== -1 || label.indexOf(query) !== -1) {
            matchedUrl = options[i].getAttribute('data-url');
            break;
          }
        }
      } else if (options.length > 0) {
        matchedUrl = options[0].getAttribute('data-url');
      }

      if (matchedUrl) {
        window.location.href = matchedUrl;
      } else {
        showToast('No matching collection or passage found for "' + passageInput.value.trim() + '".');
      }
    });
  }

  enhanceMarkdownScripture();

  var initialTheme = htmlEl.getAttribute('data-theme') || 'light';
  applyTheme(storage.get('lytemint_theme', initialTheme), true);
  applyFontSize(currentFontIndex, true);
  if (readingBody && readingBody.hasAttribute('data-layout')) {
    applyReadingLayout(storage.get('lytemint_layout', 'paragraph'), true);
  }
})();
