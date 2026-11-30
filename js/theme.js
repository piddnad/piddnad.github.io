/* Light / dark theme.
 * The initial theme is set by the inline script in <head> (before CSS loads).
 * This file wires up the two theme buttons and keeps following the system
 * setting until the reader picks one. Picking the theme the system already
 * uses clears the saved choice, so the site goes back to following the system. */
(function () {
  var KEY = 'site_theme';
  var COLORS = { light: '#f8f6f0', dark: '#1a1917' }; // keep in sync with --bg in style.css
  var TITLES = {
    zh: { light: '浅色模式', dark: '深色模式' },
    en: { light: 'Light mode', dark: 'Dark mode' }
  };
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function systemTheme() {
    return mq && mq.matches ? 'dark' : 'light';
  }

  function savedTheme() {
    try {
      var t = localStorage.getItem(KEY);
      return t === 'dark' || t === 'light' ? t : null;
    } catch (e) {
      return null;
    }
  }

  function buttons() {
    return document.querySelectorAll('[data-set-theme]');
  }

  function refreshTitles() {
    var lang = (root.lang || '').indexOf('en') === 0 ? 'en' : 'zh';
    var opts = buttons();
    for (var i = 0; i < opts.length; i++) {
      opts[i].title = TITLES[lang][opts[i].getAttribute('data-set-theme')];
    }
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', COLORS[theme]);
    var opts = buttons();
    for (var i = 0; i < opts.length; i++) {
      opts[i].setAttribute('aria-pressed', opts[i].getAttribute('data-set-theme') === theme ? 'true' : 'false');
    }
  }

  function setTheme(theme) {
    if ((theme !== 'light' && theme !== 'dark') || theme === root.getAttribute('data-theme')) return;
    try {
      if (theme === systemTheme()) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, theme);
    } catch (e) {}
    // animate colours only for a deliberate switch, never on page load
    root.classList.add('theme-anim');
    apply(theme);
    setTimeout(function () { root.classList.remove('theme-anim'); }, 400);
  }

  apply(savedTheme() || systemTheme());
  refreshTitles();

  if (mq) {
    var onSystemChange = function () {
      if (!savedTheme()) apply(systemTheme());
    };
    if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
    else if (mq.addListener) mq.addListener(onSystemChange);
  }

  var opts = buttons();
  for (var i = 0; i < opts.length; i++) {
    opts[i].addEventListener('click', function () { setTheme(this.getAttribute('data-set-theme')); });
    // the page language can change after load; refresh tooltips just before they show
    opts[i].addEventListener('mouseenter', refreshTitles);
  }

  window.SiteTheme = { apply: apply, set: setTheme };
})();
