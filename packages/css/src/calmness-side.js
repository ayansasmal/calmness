/* CALMness sidebar: the docked All menu with the app's icon and name, folded to icons with names when there is less room.
   - data-brand="Fintuition" data-brand-icon="/icon.svg" data-brand-href="/"   the app icon and name at the top; they go Home
   - data-fold                 adds the arrow. Empty: folded below data-open-at pixels, open above. "open" or "folded": what the person chose
   - calm:fold { folded }      the person folded or opened it: save it, and give it back in data-fold (CALMness stores nothing)
   - Calm.fold(menu, folded)   fold or open from your own code
   Folded, it is the same list, cut off at 80px: every icon stays exactly where it was, with its name under it instead of beside it.
   Search and the "All…" rows slide the whole sidebar over the page, so nothing behind it moves. */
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
    var brand = make('div', 'calm-menu__brand'), edge = null, findBtn = null;
    if (name) {
      var src = m.getAttribute('data-brand-icon'), a = make('a', 'calm-menu__home');
      a.href = m.getAttribute('data-brand-href') || '/'; a.setAttribute('aria-label', name + ', Home'); a.setAttribute('title', 'Home');
      a.innerHTML = (src && /[./:]/.test(src) ? '<img src="' + esc(src) + '" alt="">' : '<span class="calm-header__mark" aria-hidden="true">' + (src ? Calm.icon(src) : esc(name.charAt(0))) + '</span>') + '<span class="calm-menu__name">' + esc(name) + '</span>';
      brand.appendChild(a);
    }
    m.insertBefore(brand, m.firstChild);
    if (!folds) return;
    edge = make('button', 'calm-menu__edge', Calm.icon('chevron-left')); brand.insertAdjacentElement('afterend', edge);
    if (nav.field) { findBtn = make('button', 'calm-menu__find', Calm.icon('search') + '<span>Search</span>'); findBtn.setAttribute('aria-expanded', 'false'); nav.head.appendChild(findBtn); }
    /** Folded names can be cut short: the whole one is there on hover. Amounts stay out of it, so hiding them works. */
    /** Rows whose folded name needs two lines are marked, so they are the same height open and folded and no icon moves. */
    var pen = doc.createElement('canvas').getContext && doc.createElement('canvas').getContext('2d'), wide1 = {};
    function two(t) {
      if (!pen) return false; if (wide1[t] === undefined) { var w = parseFloat(global.getComputedStyle(doc.documentElement).getPropertyValue('--calm-wide')) || 1; pen.font = '600 11px ' + (global.getComputedStyle(m).fontFamily || 'sans-serif'); wide1[t] = pen.measureText(t).width > 80 * w - 9; } return wide1[t];
    }
    function rows() { [].forEach.call(body.querySelectorAll('.calm-menu__item:not(.calm-menu__more)'), function (it) { var on = two(it.__label || ''); if (it.hasAttribute('data-two') !== on) it.toggleAttribute('data-two', on); }); }
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { wide1 = {}; rows(); });
    function titles() { rows(); [].forEach.call(body.querySelectorAll('.calm-menu__item:not(.calm-menu__more):not([title])'), function (it) { var t = it.__label || ''; if (t && !/[$€£¥₹]/.test(t) && !it.hasAttribute('data-calm-sensitive')) it.setAttribute('title', t); }); }

    // ---------- folding ----------
    function wants() { var v = m.getAttribute('data-fold'); return v === 'folded' || (v !== 'open' && !!wide && !wide.matches); }
    function tidy() { if (nav.stopEditing) nav.stopEditing(); nav.top(); }
    function apply() {
      var on = m.hasAttribute('data-docked') && wants();
      endOver(); if (on && !m.hasAttribute('data-folded')) tidy();
      m.toggleAttribute('data-folded', on);
      if (m.hasAttribute('data-dock-at')) html.toggleAttribute('data-calm-folded', on);
      say(on); titles();
    }
    function say(on) { var w = on ? 'Open sidebar' : 'Fold sidebar'; edge.setAttribute('aria-label', w); edge.setAttribute('title', w); edge.setAttribute('aria-expanded', String(!on)); }
    /** The person's choice. The page is laid out once, at its new width, and the browser blends the two pictures: nothing is resized on the way. */
    function choose(on) {
      var run = function () { m.setAttribute('data-fold', on ? 'folded' : 'open'); apply(); };
      if (m.hasAttribute('data-dock-at') && doc.startViewTransition && !Calm.reduced.matches) {
        var was = m.offsetWidth;
        html.setAttribute('data-calm-folding', '');
        Calm.transition(function () { run(); html.style.setProperty('--_fold', was - m.offsetWidth + 'px'); }).then(function () { html.removeAttribute('data-calm-folding'); html.style.removeProperty('--_fold'); });
      } else run();
      m.dispatchEvent(new CustomEvent('calm:fold', { bubbles: true, detail: { folded: on } }));
    }
    edge.addEventListener('click', function () { if (m.hasAttribute('data-over')) closeOver(findBtn); else choose(!m.hasAttribute('data-folded')); });
    if (wide) wide.addEventListener('change', function () { if (m.isConnected) apply(); });
    m.addEventListener('calm:dock', apply);
    if (global.MutationObserver) new MutationObserver(function () { if (wants() !== m.hasAttribute('data-folded')) apply(); }).observe(m, { attributes: true, attributeFilter: ['data-fold'] });

    // ---------- search while folded: the sidebar slides over the page, and away again ----------
    var NARROW = function () { return 'inset(0 ' + Math.max(0, m.offsetWidth - 80) + 'px 0 0)'; }, FULL = 'inset(0 -60px 0 0)';
    function endOver() { if (anim) { anim.cancel(); anim = null; } m.removeAttribute('data-over'); m.removeAttribute('data-closing'); findBtn && findBtn.setAttribute('aria-expanded', 'false'); }
    function openOver(quiet) {
      endOver(); say(false); m.setAttribute('data-over', ''); m.removeAttribute('data-folded'); if (findBtn) findBtn.setAttribute('aria-expanded', 'true');
      if (!Calm.reduced.matches && m.animate) { anim = m.animate([{ clipPath: NARROW() }, { clipPath: FULL }], { duration: token(m, '--calm-dur-slow', 320), easing: 'cubic-bezier(.2, .8, .2, 1)' }); anim.onfinish = function () { anim = null; }; }
      if (quiet === true || !nav.field) return;
      if (nav.field.mode === 'voice') nav.field.listen(); else nav.field.input.focus({ preventScroll: true });
    }
    function closeOver(focus) {
      if (!m.hasAttribute('data-over') || m.hasAttribute('data-closing')) return;
      var done = function () { anim = null; endOver(); nav.top(); var on = m.hasAttribute('data-docked') && wants(); m.toggleAttribute('data-folded', on); say(on); if (focus) focus.focus({ preventScroll: true }); };
      if (Calm.reduced.matches || !m.animate) return done();
      if (anim) anim.cancel(); m.setAttribute('data-closing', '');
      anim = m.animate([{ clipPath: FULL }, { clipPath: NARROW() }], { duration: token(m, '--calm-dur-base', 220), easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' });
      anim.onfinish = function () { var a = anim; done(); a.cancel(); };
    }
    if (findBtn) findBtn.addEventListener('click', openOver);
    // Folded, an "All…" row has no room for its places: the sidebar slides out at that section.
    function level(e) { var r = m.hasAttribute('data-folded') && e.target.closest && e.target.closest('.calm-menu__more'); if (!r) return; e.preventDefault(); e.stopImmediatePropagation(); openOver(true); r.click(); }
    m.addEventListener('click', level, true);
    m.addEventListener('keydown', function (e) {
      if (!m.hasAttribute('data-folded')) return;
      if (e.key === 'ArrowRight') level(e);
      else if (nav.field && e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.stopImmediatePropagation(); openOver(true); nav.field.toKeyboard(true); } // the letter lands in the search box
    }, true);
    nav.opened = function () { closeOver(null); };
    m.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.hasAttribute('data-over')) { e.preventDefault(); closeOver(findBtn); } });
    doc.addEventListener('pointerdown', function (e) { if (m.hasAttribute('data-over') && !m.contains(e.target)) closeOver(null); });
    m.addEventListener('focusout', function (e) { if (m.hasAttribute('data-over') && e.relatedTarget && !m.contains(e.relatedTarget)) closeOver(null); });
    m.addEventListener('calm:ask', function () { closeOver(null); });

    nav.changed = titles;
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
