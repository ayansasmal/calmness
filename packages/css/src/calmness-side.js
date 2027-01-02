/* CALMness sidebar: the docked All menu with the app's icon and name, folded to a strip of pins when there is less room.
   - data-brand="Fintuition" data-brand-icon="/icon.svg" data-brand-href="/"   the app icon and name at the top; they go Home
   - data-fold                 adds the arrow. Empty: folded below data-open-at pixels, open above. "open" or "folded": what the person chose
   - calm:fold { folded }      the person folded or opened it: save it, and give it back in data-fold (CALMness stores nothing)
   - Calm.fold(menu, folded)   fold or open from your own code
   Folded, a strip shows the app icon, Search, the pins with their names, and the page you are on when it is not pinned.
   Search slides the whole sidebar over the page, so nothing behind it moves. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;
  var html = doc.documentElement;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function make(tag, cls, inner) { var e = doc.createElement(tag); e.className = cls; if (tag === 'button') e.type = 'button'; if (inner) e.innerHTML = inner; return e; }
  function token(el, name, ms) { var v = global.getComputedStyle(el).getPropertyValue(name).trim(), n = parseFloat(v); return isNaN(n) ? ms : /ms$/.test(v) ? n : n * 1000; }

  // Called by the menu itself (calmness-pick.js), once its sections, search and pins are ready.
  Calm.__sideMenu = function (m, nav) {
    var name = m.getAttribute('data-brand'), folds = m.hasAttribute('data-fold');
    if (!name && !folds) return;
    var body = nav.body, openAt = +m.getAttribute('data-open-at') || 0, wide = openAt && global.matchMedia ? global.matchMedia('(min-width: ' + openAt + 'px)') : null, anim = null;
    var brand = make('div', 'calm-menu__brand'), strip = make('div', 'calm-menu__strip'), edge = null, foldBtn = null, findBtn = null;

    function home(short) {
      var src = m.getAttribute('data-brand-icon'), a = make('a', 'calm-menu__home');
      a.href = m.getAttribute('data-brand-href') || '/';
      a.innerHTML = (src && /[./:]/.test(src) ? '<img src="' + esc(src) + '" alt="">' : '<span class="calm-header__mark" aria-hidden="true">' + (src ? Calm.icon(src) : esc(name.charAt(0))) + '</span>') + (short ? '' : '<span class="calm-menu__name">' + esc(name) + '</span>');
      a.setAttribute('aria-label', name + ', Home');
      if (short) a.setAttribute('title', 'Home');
      return a;
    }
    if (name) brand.appendChild(home(false));
    if (folds) {
      foldBtn = make('button', 'calm-menu__fold', Calm.icon('chevron-left')); foldBtn.setAttribute('aria-label', 'Fold sidebar'); foldBtn.setAttribute('title', 'Fold sidebar'); foldBtn.setAttribute('aria-expanded', 'true');
      brand.appendChild(foldBtn);
      edge = make('button', 'calm-menu__edge', Calm.icon('chevron-right')); edge.setAttribute('aria-label', 'Open sidebar'); edge.setAttribute('title', 'Open sidebar'); edge.setAttribute('aria-expanded', 'false');
      m.appendChild(edge); m.appendChild(strip);
      if (name) strip.appendChild(home(true));
      if (nav.field) { findBtn = make('button', 'calm-menu__place calm-menu__find', Calm.icon('search') + '<span>Search</span>'); findBtn.setAttribute('aria-expanded', 'false'); strip.appendChild(findBtn); }
    }
    m.insertBefore(brand, m.firstChild);
    if (!folds) return;
    var spots = make('div', 'calm-menu__spots'); strip.appendChild(spots);

    // ---------- the strip: pins (or the first places when the menu has no pins), then the page you are on ----------
    function idOf(it) { return it.getAttribute('data-pin-id') || it.getAttribute('href') || it.id || it.__label; }
    /** The place's own icon, drawn or still waiting to be; not its pin. */
    function icon(it) { var i = it.querySelector(':scope > .calm-icon, :scope > [data-icon]'); return !i ? Calm.icon('tag') : i.classList.contains('calm-icon') ? i.outerHTML : Calm.icon(i.getAttribute('data-icon')); }
    function draw() {
      var all = nav.items(), here = all.filter(function (it) { return it.hasAttribute('aria-current'); })[0];
      var show = m.hasAttribute('data-pins') ? [].slice.call(body.querySelectorAll('[data-pin-copy]')).map(function (c) { return c.__of; }) : all.filter(function (it) { return !it.hasAttribute('data-overflow'); }).slice(0, 5);
      var was = spots.contains(doc.activeElement) ? doc.activeElement.__id : null, key = [];
      var rows = show.slice(); if (here && show.indexOf(here) < 0) rows.push(here);
      rows.forEach(function (it) { key.push(idOf(it), it.__label, it.getAttribute('href'), it === here, it.hasAttribute('data-calm-new')); });
      key = JSON.stringify([key, show.length]); if (key === spots.__key) return; spots.__key = key;
      spots.textContent = '';
      rows.forEach(function (it, i) {
        if (!i || i === show.length) spots.appendChild(make('hr', ''));
        var link = it.tagName === 'A' && it.getAttribute('href'), p = make(link ? 'a' : 'button', 'calm-menu__place'), ic = icon(it);
        if (link) p.setAttribute('href', it.getAttribute('href'));
        p.innerHTML = ic + '<span' + (it.hasAttribute('data-calm-sensitive') ? ' data-calm-sensitive' : '') + '>' + esc(it.__label) + '</span>';
        if (it === here) p.setAttribute('aria-current', 'page');
        p.toggleAttribute('data-new', it.hasAttribute('data-calm-new'));
        p.__id = idOf(it); p.__of = it; spots.appendChild(p);
        if (p.__id === was) p.focus({ preventScroll: true });
      });
    }
    spots.addEventListener('click', function (e) {
      var p = e.target.closest('.calm-menu__place'); if (!p) return;
      e.stopPropagation(); // the real place is clicked instead, so whatever the app attached to it runs, once
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); p.__of.click();
    });

    // ---------- folding ----------
    function wants() { var v = m.getAttribute('data-fold'); return v === 'folded' || (v !== 'open' && !!wide && !wide.matches); }
    function tidy() { if (nav.stopEditing) nav.stopEditing(); nav.top(); }
    function apply() {
      var on = m.hasAttribute('data-docked') && wants();
      endOver(); if (on && !m.hasAttribute('data-folded')) tidy();
      m.toggleAttribute('data-folded', on);
      if (m.hasAttribute('data-dock-at')) html.toggleAttribute('data-calm-folded', on);
      draw();
    }
    /** The person's choice. The page is laid out once, at its new width, and the browser blends the two pictures: nothing is resized on the way. */
    function choose(on) {
      var run = function () { m.setAttribute('data-fold', on ? 'folded' : 'open'); apply(); (on ? edge : foldBtn).focus({ preventScroll: true }); };
      if (m.hasAttribute('data-dock-at') && doc.startViewTransition && !Calm.reduced.matches) {
        var was = m.offsetWidth;
        html.setAttribute('data-calm-folding', '');
        Calm.transition(function () { run(); html.style.setProperty('--_fold', was - m.offsetWidth + 'px'); }).then(function () { html.removeAttribute('data-calm-folding'); html.style.removeProperty('--_fold'); });
      } else run();
      m.dispatchEvent(new CustomEvent('calm:fold', { bubbles: true, detail: { folded: on } }));
    }
    foldBtn.addEventListener('click', function () { if (m.hasAttribute('data-over')) closeOver(findBtn); else choose(true); });
    edge.addEventListener('click', function () { choose(false); });
    if (wide) wide.addEventListener('change', function () { if (m.isConnected) apply(); });
    m.addEventListener('calm:dock', apply);
    if (global.MutationObserver) new MutationObserver(function () { if (wants() !== m.hasAttribute('data-folded')) apply(); }).observe(m, { attributes: true, attributeFilter: ['data-fold'] });

    // ---------- search while folded: the sidebar slides over the page, and away again ----------
    var NARROW = function () { return 'inset(0 ' + Math.max(0, m.offsetWidth - 88) + 'px 0 0)'; }, FULL = 'inset(0 -60px 0 0)';
    function endOver() { if (anim) { anim.cancel(); anim = null; } m.removeAttribute('data-over'); m.removeAttribute('data-closing'); findBtn && findBtn.setAttribute('aria-expanded', 'false'); }
    function openOver() {
      endOver(); m.setAttribute('data-over', ''); m.removeAttribute('data-folded'); findBtn.setAttribute('aria-expanded', 'true');
      if (!Calm.reduced.matches && m.animate) { anim = m.animate([{ clipPath: NARROW() }, { clipPath: FULL }], { duration: token(m, '--calm-dur-slow', 320), easing: 'cubic-bezier(.2, .8, .2, 1)' }); anim.onfinish = function () { anim = null; }; }
      if (nav.field.mode === 'voice') nav.field.listen(); else nav.field.input.focus({ preventScroll: true });
    }
    function closeOver(focus) {
      if (!m.hasAttribute('data-over') || m.hasAttribute('data-closing')) return;
      var done = function () { anim = null; endOver(); nav.top(); m.toggleAttribute('data-folded', m.hasAttribute('data-docked') && wants()); draw(); if (focus) focus.focus({ preventScroll: true }); };
      if (Calm.reduced.matches || !m.animate) return done();
      if (anim) anim.cancel(); m.setAttribute('data-closing', '');
      anim = m.animate([{ clipPath: FULL }, { clipPath: NARROW() }], { duration: token(m, '--calm-dur-base', 220), easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' });
      anim.onfinish = function () { var a = anim; done(); a.cancel(); };
    }
    if (findBtn) findBtn.addEventListener('click', openOver);
    nav.opened = function () { closeOver(null); };
    m.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.hasAttribute('data-over')) { e.preventDefault(); closeOver(findBtn); } });
    doc.addEventListener('pointerdown', function (e) { if (m.hasAttribute('data-over') && !m.contains(e.target)) closeOver(null); });
    m.addEventListener('focusout', function (e) { if (m.hasAttribute('data-over') && e.relatedTarget && !m.contains(e.relatedTarget)) closeOver(null); });
    m.addEventListener('calm:ask', function () { closeOver(null); });

    nav.changed = draw;
    m.__fold = { set: function (on) { m.setAttribute('data-fold', on ? 'folded' : 'open'); apply(); }, get: function () { return m.hasAttribute('data-folded') || m.hasAttribute('data-over'); } };
    apply();
  };

  /** Fold or open a sidebar from your own code, without calm:fold. Returns whether it is folded now. */
  Calm.fold = function (el, folded) {
    if (typeof el === 'string') el = doc.querySelector(el);
    if (!el || !el.__fold) return false;
    if (folded !== undefined) el.__fold.set(!!folded);
    return el.__fold.get();
  };
})(typeof window !== 'undefined' ? window : this);
