/* The demos' shared top bar: CALMness (the main page), then every demo and the docs, with the current one marked.
   One file for every page, so navigation stays the same everywhere. Page addresses come from window.CALM_SITE
   when a copy of the demos renames its files (the mockups artifact does); otherwise from this script's own folder.
   Hidden with ?kiosk, so the Pi kiosk page can still run full screen. */
(function () {
  'use strict';
  var doc = document;
  if (/[?&]kiosk\b/.test(location.search)) return;
  var here = doc.currentScript && doc.currentScript.src ? doc.currentScript.src : location.href;
  var base = here.slice(0, here.lastIndexOf('/') + 1);
  var site = window.CALM_SITE || {
    home: base + '../index.html', components: base + 'index.html', voice: base + 'voice.html',
    mockups: base + 'mockups.html', wide: base + 'wide.html', kiosk: base + 'pip-kiosk.html'
  };
  var docs = 'https://github.com/ayansasmal/calmness/tree/main/docs#readme';
  var links = [
    ['components', 'Components'], ['voice', 'Voice concept'], ['mockups', 'Mockups'], ['wide', 'Wide screen'], ['kiosk', 'Pip kiosk']
  ];
  var path = function (u) { return new URL(u, location.href).pathname.replace(/\/$/, '/index.html'); };
  var same = function (url) { try { return path(url) === path(location.href); } catch (e) { return false; } };
  // Exactly one link is marked: the demo this page is, or CALMness on the main page.
  var current = null;
  links.forEach(function (l) { if (!current && same(site[l[0]])) current = l[0]; });
  if (!current && same(site.home)) current = 'home';
  var css = '.site-bar{position:relative;z-index:300;display:flex;align-items:center;gap:4px 14px;flex-wrap:wrap;padding:8px clamp(12px,3vw,28px);' +
    'background:var(--calm-surface-1);border-bottom:1px solid var(--calm-line-subtle);font:var(--calm-caption);font-weight:600;color:var(--calm-ink-muted)}' +
    '.site-bar a{color:inherit;text-decoration:none;padding:6px 8px;border-radius:var(--calm-radius-md)}' +
    '.site-bar a:hover{background:var(--calm-fill-hover);color:var(--calm-ink)}' +
    '.site-bar a[aria-current="page"]{color:var(--calm-accent-11);background:var(--calm-accent-3)}' +
    '.site-bar__home{font-weight:800;color:var(--calm-ink)!important;margin-right:auto}' +
    '.site-bar__links{display:flex;flex-wrap:wrap;gap:2px}' +
    '@media (max-width:560px){.site-bar__home{flex-basis:100%}}';
  var style = doc.createElement('style'); style.textContent = css; doc.head.appendChild(style);

  var bar = doc.createElement('nav');
  bar.className = 'site-bar'; bar.setAttribute('aria-label', 'Demos');
  var html = '<a class="site-bar__home" href="' + site.home + '"' + (current === 'home' ? ' aria-current="page"' : '') + '>CALMness</a><span class="site-bar__links">';
  links.forEach(function (l) { html += '<a href="' + site[l[0]] + '"' + (current === l[0] ? ' aria-current="page"' : '') + '>' + l[1] + '</a>'; });
  html += '<a href="' + docs + '">Docs</a></span>';
  bar.innerHTML = html;
  var start = function () { doc.body.insertBefore(bar, doc.body.firstChild); };
  if (doc.body) start(); else doc.addEventListener('DOMContentLoaded', start);
})();

// Device frames (mockups, voice concept) shrink to fit a narrow window instead of making the page scroll sideways.
(function () {
  function fit() {
    document.querySelectorAll('.mk-frame').forEach(function (f) {
      f.style.removeProperty('--s');
      var cs = getComputedStyle(f), px = function (k) { return parseFloat(cs.getPropertyValue(k)) || 0; }, page = f.closest('.mk-page'); if (!page || !px('--w')) return;
      var pc = getComputedStyle(page), room = page.clientWidth - parseFloat(pc.paddingLeft) - parseFloat(pc.paddingRight);
      var s = Math.min(px('--s'), (room - 2 * px('--bezel')) / px('--w'));
      if (s < px('--s')) f.style.setProperty('--s', String(s));
      var base = f.parentElement.querySelector('.mk-mac-base'); if (base) base.style.width = Math.min(room, f.offsetWidth + 92) + 'px';
    });
  }
  var start = function () { if (document.querySelector('.mk-frame')) { fit(); addEventListener('resize', fit); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
