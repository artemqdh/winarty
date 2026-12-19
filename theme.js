/* Winarty v2 theme: toggle, menus, theme-color sync. No-ops on legacy pages. */
(function () {
  'use strict';
  var d = document.documentElement;
  if (!d.classList.contains('v2') || d.hasAttribute('data-theme-lock')) return;

  var KEY = 'winarty-theme';
  var SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  function eff() {
    return d.getAttribute('data-theme') ||
      (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }

  function sync() {
    var dark = eff() === 'dark';
    document.querySelectorAll('.theme-toggle').forEach(function (b) {
      b.innerHTML = dark ? SUN : MOON;
      b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    });
    var e = eff();
    document.querySelectorAll('meta[name="theme-color"][data-v2]').forEach(function (m) {
      m.media = m.getAttribute('data-v2') === e ? 'all' : 'not all';
    });
  }

  function closeMenus(except) {
    document.querySelectorAll('.v2-drop.is-open').forEach(function (p) {
      if (p !== except) {
        p.classList.remove('is-open');
        var b = p.querySelector('.v2-dropbtn');
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
    var mob = document.getElementById('v2-mobile');
    if (mob && mob !== except && mob.classList.contains('is-open')) {
      mob.classList.remove('is-open');
      var mb = document.querySelector('.v2-menubtn');
      if (mb) mb.setAttribute('aria-expanded', 'false');
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('.theme-toggle') : null;
    if (t) {
      var next = eff() === 'dark' ? 'light' : 'dark';
      d.setAttribute('data-theme', next);
      try { localStorage.setItem(KEY, next); } catch (err) {}
      sync();
      return;
    }
    var db = e.target.closest ? e.target.closest('.v2-dropbtn') : null;
    if (db) {
      var p = db.parentElement;
      var open = p.classList.toggle('is-open');
      db.setAttribute('aria-expanded', String(open));
      closeMenus(open ? p : null);
      return;
    }
    var mb = e.target.closest ? e.target.closest('.v2-menubtn') : null;
    if (mb) {
      var mob = document.getElementById('v2-mobile');
      if (mob) {
        var o = mob.classList.toggle('is-open');
        mb.setAttribute('aria-expanded', String(o));
        closeMenus(o ? mob : null);
      }
      return;
    }
    if (!(e.target.closest && e.target.closest('.v2-drop, .v2-mobile'))) closeMenus(null);
    var mobEl = document.getElementById('v2-mobile');
    if (mobEl && e.target.closest && e.target.closest('#v2-mobile a')) {
      mobEl.classList.remove('is-open');
      var mb2 = document.querySelector('.v2-menubtn');
      if (mb2) mb2.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeMenus(null);
    var op = document.querySelector('.v2-drop.is-open .v2-dropbtn');
    if (op) op.focus();
  });

  document.addEventListener('focusout', function (e) {
    setTimeout(function () {
      document.querySelectorAll('.v2-drop.is-open').forEach(function (p) {
        if (!p.contains(document.activeElement)) {
          p.classList.remove('is-open');
          var b = p.querySelector('.v2-dropbtn');
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
    }, 0);
  });

  sync();
})();
