/* CALMness board: dashboard cards people can move and size, for .calm-board[data-sizes].

   <div class="calm-board" data-sizes id="home">
     <a class="calm-card" data-card="flow" data-size="2x2" data-max="3x3" data-kinds="Bars, Lines" href="/flow">
       <span class="calm-card__head"><span class="calm-card__title">Money in and out</span><i data-icon="chevron-right"></i></span>
       <span class="calm-board__figure"><b>$1,510</b><span>more in than out</span></span>
       <div class="calm-board__chart" data-when="small">…sparkline…</div>
       <div class="calm-board__chart" data-when="Bars">…bar chart…</div>
     </a>
   </div>
   <button data-board-arrange="#home">Arrange</button>  <button data-board-reset="#home" hidden>Reset</button>

   The layout is the app's to keep: calm:layout carries it after every change, and set() gives it back. Nothing is stored here.
   While arranging, each card is inert and a sheet over it holds its tools. The sheets are siblings of the cards, because a card
   that is a link can't hold buttons. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm; if (!doc || !Calm) return;
  var GRIP = '<svg class="calm-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
  var EASE = 'cubic-bezier(.2, .8, .2, 1)';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var emit = function (el, type, detail) { el.dispatchEvent(new CustomEvent('calm:' + type, { bubbles: true, detail: detail })); };
  var say = function (t) { if (Calm.voice) Calm.voice.announce(t); };
  /** "3x2" → [3, 2], held between 1 and 3. */
  function pair(s, or) { var m = /^\s*([1-3])\s*x\s*([1-3])\s*$/.exec(s || ''); return m ? [+m[1], +m[2]] : or; }

  function board(el, o) {
    if (typeof el === 'string') el = doc.querySelector(el);
    if (!el) return null;
    if (el.__calmBoard) { if (o && o.layout) el.__calmBoard.set(o.layout); return el.__calmBoard; }
    o = o || {}; el.setAttribute('data-sizes', '');
    var on = false, held = null, chosen = null, pick = null, picked = null, hint = null, learnt = o.hint === false || el.hasAttribute('data-no-hint'), dropped = false, rest = [];

    // ---------- cards ----------
    function cards() { return [].filter.call(el.children, function (c) { return c.hasAttribute('data-card'); }); }
    function id(c) { return c.getAttribute('data-card'); }
    function find(x) { return cards().filter(function (c) { return id(c) === x; })[0] || null; }
    function name(c) { var t = c.querySelector('.calm-card__title') || c.firstElementChild; return c.getAttribute('data-label') || (t ? t.textContent.trim() : '') || id(c); }
    function size(c) { return pair(c.getAttribute('data-size'), [1, 1]); }
    function max(c) { return pair(c.getAttribute('data-max'), [3, 3]); }
    function min(c) { return pair(c.getAttribute('data-min'), [1, 1]); }
    function kinds(c) { return (c.getAttribute('data-kinds') || '').split(',').map(function (k) { return k.trim(); }).filter(Boolean); }
    function kind(c) { var all = kinds(c), k = c.getAttribute('data-kind'); return all.indexOf(k) >= 0 ? k : all[0] || ''; }
    function read(c) { var s = size(c), e = { id: id(c), w: s[0], h: s[1] }; if (kinds(c).length) e.kind = kind(c); return e; }
    /** Show the parts that suit this size: data-when is "small" (1 × 1), "big", or the name of a kind. */
    function suit(c, still) {
      var s = size(c), big = s[0] * s[1] > 1, k = kind(c), key = s.join('x') + k; if (!c.hasAttribute('data-size')) c.setAttribute('data-size', '1x1');
      if (c.__calmKey === key) return; var first = c.__calmKey === undefined; c.__calmKey = key;
      c.querySelectorAll('[data-when]').forEach(function (p) {
        var w = p.getAttribute('data-when'), show = w === 'small' ? !big : w === 'big' ? big : big && w === k; if (p.hidden === !show) return; p.hidden = !show;
        if (show && !first) { Calm.init(p); [].forEach.call(p.querySelectorAll('.calm-chart'), function (h) { if (h._calmChart) h._calmChart.still(); }); }
      });
      emit(c, 'card', read(c));
      if (!first && !still && c.animate && !Calm.reduced.matches) c.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    }

    // ---------- layout ----------
    function current() { // entries for cards that aren't here now keep their place, so a hidden card comes back where it was
      var list = cards().map(read); rest.forEach(function (r) { if (!find(r.entry.id)) list.splice(Math.min(r.at, list.length), 0, r.entry); }); return list;
    }
    function order(list) {
      var at = cards()[0]; list.forEach(function (c) { if (c !== at) el.insertBefore(c, at); else do { at = at.nextElementSibling; } while (at && !at.hasAttribute('data-card')); });
    }
    function put(layout) {
      var left = cards(), list = []; rest = [];
      (layout || []).forEach(function (e, i) {
        var c = e && find(e.id); if (!c) { if (e && e.id) rest.push({ at: i, entry: e }); return; } if (left.indexOf(c) < 0) return; left.splice(left.indexOf(c), 1); list.push(c);
        fit(c, e.w, e.h); if (e.kind && kinds(c).indexOf(e.kind) >= 0) c.setAttribute('data-kind', e.kind);
      });
      order(list.concat(left)); cards().forEach(function (c) { suit(c); }); lay();
    }
    function fit(c, w, h) { var a = max(c), b = min(c), s = size(c), lim = function (v, i) { return Math.max(b[i], Math.min(a[i], +v || s[i])); }; c.setAttribute('data-size', lim(w, 0) + 'x' + lim(h, 1)); }
    /** Everything that changes place glides there from where it is on screen now, even halfway through another move. */
    function glide(act) {
      var o0 = el.getBoundingClientRect(), was = cards().map(function (c) { var r = c.getBoundingClientRect(); return [c, r.left - o0.left, r.top - o0.top]; });
      act(); lay(); if (Calm.reduced.matches || !el.animate) return;
      var o1 = el.getBoundingClientRect(), k = zoom();
      was.forEach(function (w) {
        var c = w[0]; if (c === held || !c.isConnected) return; if (c.__glide) c.__glide.forEach(function (a) { a.cancel(); });
        var r = c.getBoundingClientRect(), dx = (w[1] - r.left + o1.left) / k, dy = (w[2] - r.top + o1.top) / k; if (Math.abs(dx) + Math.abs(dy) < 1) { c.__glide = null; return; }
        c.__glide = [c, c.__tool].filter(Boolean).map(function (n) { return n.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0 0' }], { duration: 220, easing: EASE }); });
      });
    }
    function zoom() { return el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1; }
    /** A change the person made: glide, tell the app, and offer Undo. */
    function change(what, c, title, act) {
      var was = current(); glide(act); var now = current(); if (JSON.stringify(was) === JSON.stringify(now)) return false;
      done(what, c, title, was); return true;
    }
    function done(what, c, title, was) {
      if (hint) { hint.remove(); hint = null; } learnt = true;
      emit(el, 'layout', { layout: current(), id: c ? id(c) : null, change: what }); say(title);
      Calm.toast({ id: 'calm-board', icon: 'undo-2', title: title, undo: function () { shut(); choose(null); glide(function () { put(was); }); tools(); emit(el, 'layout', { layout: current(), id: c ? id(c) : null, change: 'undo' }); } });
    }

    // ---------- tools ----------
    function tools() {
      if (!on) return; var focus = doc.activeElement;
      cards().forEach(function (c) {
        var t = c.__tool, s = size(c), n = esc(name(c));
        if (!t) {
          t = c.__tool = doc.createElement('div'); t.className = 'calm-board__tools'; t.__card = c;
          t.innerHTML = '<div><button type="button" class="calm-board__size" aria-haspopup="dialog"></button><button type="button" class="calm-board__grip">' + GRIP + '</button></div>';
        }
        var b = t.querySelector('.calm-board__size'), g = t.querySelector('.calm-board__grip'), m = max(c), low = min(c);
        b.hidden = m[0] === low[0] && m[1] === low[1] && kinds(c).length < 2;
        b.innerHTML = s[0] + ' × ' + s[1] + Calm.icon('chevron-down'); b.setAttribute('aria-label', 'Size of ' + name(c) + ', ' + s[0] + ' wide, ' + s[1] + ' high'); g.setAttribute('aria-label', 'Move ' + name(c)); g.setAttribute('title', 'Drag to move, or press for arrows');
        if (c.nextElementSibling !== t) c.insertAdjacentElement('afterend', t); c.inert = true;
      });
      [].forEach.call(el.querySelectorAll(':scope > .calm-board__tools'), function (t) { if (t.__card.parentNode !== el) t.remove(); });
      if (focus && focus !== doc.activeElement && el.contains(focus)) focus.focus({ preventScroll: true });
      lay();
    }
    function lay() { if (on) cards().forEach(function (c) { var t = c.__tool; if (!t) return; t.style.left = c.offsetLeft + 'px'; t.style.top = c.offsetTop + 'px'; t.style.width = c.offsetWidth + 'px'; t.style.height = c.offsetHeight + 'px'; }); }
    function choose(c) {
      if (chosen && chosen.__tool) { chosen.__tool.removeAttribute('data-chosen'); chosen.__tool.querySelectorAll('.calm-board__step').forEach(function (b) { b.remove(); }); }
      chosen = c; if (!c || !c.__tool) return;
      var all = cards(), i = all.indexOf(c), n = esc(name(c)), b = function (by, word, icon, off) { return '<button type="button" class="calm-board__step" data-by="' + by + '" aria-label="Move ' + n + ' ' + word + '" title="Move ' + word + '"' + (off ? ' disabled' : '') + '>' + Calm.icon(icon) + '</button>'; };
      c.__tool.setAttribute('data-chosen', ''); c.__tool.firstChild.insertAdjacentHTML('afterbegin', b(-1, 'earlier', 'arrow-left', i < 1) + b(1, 'later', 'arrow-right', i === all.length - 1));
    }
    /** One place earlier or later. Cards fill gaps, so keep going until something can be seen to move. */
    function step(c, by) {
      var all = cards(), from = all.indexOf(c), to = from, spot = function () { return cards().map(function (x) { return id(x) + x.offsetLeft + ',' + x.offsetTop; }).sort().join(); };
      if (from + by < 0 || from + by >= all.length) return false;
      var moved = change('move', c, 'Moved ' + name(c), function () { var was = spot(); do { to += by; var list = all.filter(function (x) { return x !== c; }); list.splice(to, 0, c); order(list); } while (spot() === was && to + by >= 0 && to + by < all.length); });
      tools(); return moved;
    }
    function resize(c, w, h) { var k = change('size', c, 'Resized ' + name(c), function () { fit(c, w, h); suit(c); }); tools(); return k; }
    function swap(c, k) { var r = change('kind', c, 'Changed ' + name(c), function () { c.setAttribute('data-kind', k); suit(c); }); tools(); return r; }

    // ---------- the size picker ----------
    function shut() { if (pick && pick.matches(':popover-open')) pick.hidePopover(); picked = null; }
    function fill() {
      var c = picked, s = size(c), a = max(c), b = min(c), cells = '', all = kinds(c), k = kind(c);
      for (var h = 1; h < 4; h++) for (var w = 1; w < 4; w++) cells += '<button type="button" data-w="' + w + '" data-h="' + h + '" aria-label="' + w + ' wide, ' + h + ' high" aria-pressed="' + (w === s[0] && h === s[1]) + '"' + (w <= s[0] && h <= s[1] ? ' data-in' : '') + (w > a[0] || h > a[1] || w < b[0] || h < b[1] ? ' disabled' : '') + '></button>';
      pick.setAttribute('aria-label', 'Size of ' + name(c));
      pick.innerHTML = '<strong>' + s[0] + ' wide × ' + s[1] + ' high</strong><div class="calm-board__cells">' + cells + '</div>' + (a[0] * a[1] < 9 ? '<span>Bigger adds nothing to this card.</span>' : '') +
        (all.length > 1 && s[0] * s[1] > 1 ? '<div class="calm-board__kinds" role="group" aria-label="Chart">' + all.map(function (x) { return '<button type="button" data-kind="' + esc(x) + '" aria-pressed="' + (x === k) + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '');
    }
    function spot() {
      if (!picked) return; var o0 = el.getBoundingClientRect(), z = zoom(), c = picked, right = o0.left + (c.offsetLeft + c.offsetWidth) * z - 8, top = o0.top + c.offsetTop * z + 46, h = pick.offsetHeight, w = pick.offsetWidth;
      pick.style.left = Math.max(8, Math.min(global.innerWidth - w - 8, right - w)) + 'px'; pick.style.top = Math.max(8, Math.min(global.innerHeight - h - 8, top)) + 'px';
    }
    function show(c) {
      if (!pick) {
        pick = doc.createElement('div'); pick.className = 'calm-board__pick'; pick.setAttribute('popover', ''); pick.setAttribute('role', 'dialog'); el.appendChild(pick);
        pick.addEventListener('pointerover', function (e) { var b = e.target.closest('[data-w]'); if (b && !b.disabled) hover(+b.getAttribute('data-w'), +b.getAttribute('data-h')); });
        pick.addEventListener('pointerleave', function () { if (picked) { var s = size(picked); hover(s[0], s[1]); } });
        pick.addEventListener('click', function (e) {
          var b = e.target.closest('button'), c0 = picked; if (!b || !c0) return; var w = b.getAttribute('data-w'), sel = w ? '[data-w="' + w + '"][data-h="' + b.getAttribute('data-h') + '"]' : '[data-kind="' + b.getAttribute('data-kind').replace(/["\\]/g, '\\$&') + '"]';
          if (w) resize(c0, +w, +b.getAttribute('data-h')); else swap(c0, b.getAttribute('data-kind'));
          fill(); spot(); var f = pick.querySelector(sel); if (f) f.focus({ preventScroll: true });
        });
        pick.addEventListener('keydown', function (e) {
          var b = e.target.closest('[data-w]'), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key]; if (!b || !d) return; e.preventDefault(); e.stopPropagation();
          var all = [].slice.call(pick.querySelectorAll('[data-w]')), i = all.indexOf(b), n = i + d; if (n < 0 || n > 8 || (Math.abs(d) === 1 && Math.floor(n / 3) !== Math.floor(i / 3)) || all[n].disabled) return; all[n].focus();
        });
        pick.addEventListener('focusin', function (e) { var b = e.target.closest('[data-w]'); if (b) hover(+b.getAttribute('data-w'), +b.getAttribute('data-h')); });
        pick.addEventListener('toggle', function (e) { if (e.newState === 'closed') picked = null; });
      }
      picked = c; choose(null); fill(); pick.showPopover(); spot(); var f = pick.querySelector('[aria-pressed="true"]'); if (f) f.focus({ preventScroll: true });
    }
    function hover(w, h) { pick.querySelectorAll('[data-w]').forEach(function (q) { q.toggleAttribute('data-in', +q.getAttribute('data-w') <= w && +q.getAttribute('data-h') <= h); }); pick.querySelector('strong').textContent = w + ' wide × ' + h + ' high'; }

    // ---------- dragging ----------
    function scroller() { for (var n = el.parentElement; n && n !== doc.body && n !== doc.documentElement; n = n.parentElement) if (/(auto|scroll)/.test(global.getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight) return n; return doc.scrollingElement || doc.documentElement; }
    function down(e) {
      dropped = false; if (!on || held || e.button) return;
      var t = e.target.closest('.calm-board__tools'), g = e.target.closest('.calm-board__grip'); if (!t || (!g && (e.pointerType !== 'mouse' || e.target.closest('button')))) return; // a finger off the handle scrolls
      if (!g) e.preventDefault();
      var c = t.__card, r = c.getBoundingClientRect(), k = zoom(), gx = (e.clientX - r.left) / k, gy = (e.clientY - r.top) / k, x0 = e.clientX, y0 = e.clientY, px = x0, py = y0, was = null, start = null, last = null, raf = 0, box = null;
      function paint() {
        raf = global.requestAnimationFrame(paint);
        var root = box === doc.scrollingElement || box === doc.documentElement, v = root ? { top: 0, bottom: global.innerHeight } : box.getBoundingClientRect(), near = py < v.top + 64 ? py - v.top - 64 : py > v.bottom - 64 ? py - v.bottom + 64 : 0;
        if (near) box.scrollTop += Math.max(-18, Math.min(18, near / 3));
        follow();
      }
      function follow() {
        var o0 = el.getBoundingClientRect(), cx = (px - o0.left) / k - gx, cy = (py - o0.top) / k - gy, mx = cx + c.offsetWidth / 2, my = cy + c.offsetHeight / 2, hit = null;
        // Its own centre, against where each other card rests (not where it is mid-glide), so nothing flickers back and forth.
        cards().forEach(function (q) { if (q !== c && mx > q.offsetLeft + q.offsetWidth * .2 && mx < q.offsetLeft + q.offsetWidth * .8 && my > q.offsetTop + q.offsetHeight * .2 && my < q.offsetTop + q.offsetHeight * .8) hit = q; });
        if (hit && hit !== last) glide(function () { var all = cards(), to = all.indexOf(hit), list = all.filter(function (q) { return q !== c; }); list.splice(to, 0, c); order(list); });
        last = hit;
        [c, c.__tool].forEach(function (n) { n.style.translate = (cx - c.offsetLeft) + 'px ' + (cy - c.offsetTop) + 'px'; });
      }
      function move(ev) {
        if (ev.pointerId !== e.pointerId) return; px = ev.clientX; py = ev.clientY; if (held || Math.hypot(px - x0, py - y0) < 6) return;
        held = c; was = current(); start = cards(); box = scroller(); shut(); choose(null); if (c.__glide) c.__glide.forEach(function (a) { a.cancel(); });
        [c, c.__tool].forEach(function (n) { n.setAttribute('data-lift', ''); }); el.setAttribute('data-dragging', ''); paint();
      }
      function key(ev) { if (ev.key === 'Escape' && held) { ev.preventDefault(); ev.stopImmediatePropagation(); glide(function () { order(start); }); end(ev); } }
      function end(ev) {
        if (ev.pointerId !== undefined && ev.pointerId !== e.pointerId) return;
        doc.removeEventListener('pointermove', move); doc.removeEventListener('pointerup', end); doc.removeEventListener('pointercancel', end); doc.removeEventListener('keydown', key, true); stop = null;
        if (!held) return; global.cancelAnimationFrame(raf); if (ev.type === 'pointerup') follow(); dropped = true; setTimeout(function () { dropped = false; }, 60);
        glideHome(); if (JSON.stringify(was) !== JSON.stringify(current())) done('move', c, 'Moved ' + name(c), was); tools();
      }
      /** Letting go never jumps: it glides from where it was dropped. */
      function glideHome() {
        var from = c.style.translate; held = null; el.removeAttribute('data-dragging'); lay();
        [c, c.__tool].forEach(function (n) { n.style.translate = ''; if (Calm.reduced.matches || !n.animate || !from) { n.removeAttribute('data-lift'); return; } var a = n.animate([{ translate: from }, { translate: '0 0' }], { duration: 220, easing: EASE }), off = function () { n.removeAttribute('data-lift'); }; a.onfinish = off; a.oncancel = off; });
      }
      stop = end; doc.addEventListener('pointermove', move); doc.addEventListener('pointerup', end); doc.addEventListener('pointercancel', end); doc.addEventListener('keydown', key, true);
    }
    var stop = null;

    function click(e) {
      var t = e.target.closest('.calm-board__tools'); if (!t) return; if (dropped && e.detail) { e.preventDefault(); return; }
      var c = t.__card, by = e.target.closest('.calm-board__step');
      if (by) { var d = +by.getAttribute('data-by'); step(c, d); choose(c); (t.querySelector('[data-by="' + d + '"]:not([disabled])') || t.querySelector('.calm-board__step:not([disabled])') || t.querySelector('.calm-board__grip')).focus({ preventScroll: true }); t.scrollIntoView({ block: 'nearest' }); return; }
      if (e.target.closest('.calm-board__grip')) { choose(chosen === c ? null : c); return; }
      if (e.target.closest('.calm-board__size')) show(c);
    }
    function keys(e) {
      if (!on) return; var t = e.target.closest('.calm-board__tools'), c = t && t.__card, dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, dy = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0;
      if (e.key === 'Escape' && t) { e.preventDefault(); if (chosen) { choose(null); t.querySelector('.calm-board__grip').focus(); } else arrange(false); return; }
      if (!c || !(dx || dy)) return; e.preventDefault();
      if (e.target.closest('.calm-board__size')) { var s = size(c), a = max(c), b = min(c), w = s[0] + dx, h = s[1] + dy; if (w <= a[0] && w >= b[0] && h <= a[1] && h >= b[1]) resize(c, w, h); return; }
      var f = doc.activeElement; step(c, dx || dy); if (chosen) choose(c); (f.isConnected ? f : t.querySelector('.calm-board__grip')).focus({ preventScroll: true }); t.scrollIntoView({ block: 'nearest' });
    }

    // ---------- the mode ----------
    function buttons() {
      doc.querySelectorAll('[data-board-arrange], [data-board-reset]').forEach(function (b) {
        var reset = b.hasAttribute('data-board-reset'), sel = b.getAttribute(reset ? 'data-board-reset' : 'data-board-arrange'); if (target(sel) !== el) return;
        if (reset) { b.hidden = !on; if (!b.textContent.trim()) b.textContent = 'Reset'; } else if (b.__calmFill || /^(Arrange)?$/.test(b.textContent.trim())) { b.__calmFill = true; b.textContent = on ? 'Done' : 'Arrange'; }
      });
    }
    function arrange(want) {
      if (want === undefined) return on; want = !!want; if (want === on) return on;
      if (held && stop) stop({ type: 'pointercancel' }); var inside = el.contains(doc.activeElement); on = want; el.toggleAttribute('data-arranging', on);
      if (on) { tools(); if (!learnt && !hint) { hint = doc.createElement('p'); hint.className = 'calm-board__hint'; hint.textContent = el.clientWidth < 640 ? 'Drag the handle to move a card.' : 'Drag a card to move it. Press its size to change it.'; /* sizes are hidden on a narrow board */ el.insertAdjacentElement('beforebegin', hint); lay(); } }
      else { shut(); choose(null); if (hint) { hint.remove(); hint = null; } cards().forEach(function (c) { c.inert = false; if (c.__tool) { c.__tool.remove(); c.__tool = null; } }); if (inside) { var b = [].filter.call(doc.querySelectorAll('[data-board-arrange]'), function (x) { return target(x.getAttribute('data-board-arrange')) === el; })[0]; if (b) b.focus(); } }
      buttons(); emit(el, 'arrange', { on: on }); say(on ? 'Arranging cards' : 'Done arranging'); return on;
    }
    function reset() { shut(); choose(null); var r = change('reset', null, 'Back to the original layout', function () { put(first); }); tools(); return r; }

    // ---------- keeping up with the page ----------
    function sync() { if (held) return; cards().forEach(function (c) { suit(c); }); tools(); lay(); }
    var ro = global.ResizeObserver ? new ResizeObserver(function () { lay(); spot(); }) : null, mo = null;
    cards().forEach(function (c) { suit(c, true); }); var first = (o.defaults || cards().map(read)).slice();
    if (o.layout) put(o.layout);
    el.addEventListener('pointerdown', down); el.addEventListener('click', click); el.addEventListener('keydown', keys); global.addEventListener('scroll', spot, true); if (ro) ro.observe(el);
    if (global.MutationObserver) { // a framework drew the cards again, added one, or changed a size
      mo = new MutationObserver(function (ms) { if (ms.some(function (m) { return m.type === 'childList' ? m.target === el && [].some.call(m.addedNodes, isCard) || m.target === el && [].some.call(m.removedNodes, isCard) : m.target.parentNode === el && m.target.hasAttribute('data-card'); })) sync(); });
      mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-size', 'data-kind', 'data-kinds', 'data-max', 'data-min'] });
    }
    function isCard(n) { return n.nodeType === 1 && n.hasAttribute('data-card'); }
    buttons();
    return el.__calmBoard = {
      el: el, arrange: arrange, layout: current, reset: reset, buttons: buttons,
      set: function (layout) { glide(function () { put(layout); }); tools(); },
      destroy: function () { arrange(false); el.removeEventListener('pointerdown', down); el.removeEventListener('click', click); el.removeEventListener('keydown', keys); global.removeEventListener('scroll', spot, true); if (ro) ro.disconnect(); if (mo) mo.disconnect(); if (pick) pick.remove(); cards().forEach(function (c) { delete c.__calmKey; }); delete el.__calmBoard; }
    };
  }
  function target(sel) { try { return sel ? doc.querySelector(sel) : null; } catch (e) { return null; } }

  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-board-arrange], [data-board-reset]'); if (!b) return;
    var reset = b.hasAttribute('data-board-reset'), el = target(b.getAttribute(reset ? 'data-board-reset' : 'data-board-arrange')), x = el && el.__calmBoard; if (!x) return;
    if (reset) x.reset(); else x.arrange(!x.arrange());
  });
  Calm.board = board;
  Calm.use(function (root) {
    var all = [].slice.call(root.querySelectorAll ? root.querySelectorAll('.calm-board[data-sizes]') : []); if (root.nodeType === 1 && root.matches('.calm-board[data-sizes]')) all.push(root);
    all.forEach(function (el) { if (!el.__calmBoard && !Calm.managed(el)) board(el); });
    var late = root.nodeType === 1 && (root.matches('[data-board-arrange], [data-board-reset]') ? [root] : root.querySelectorAll('[data-board-arrange], [data-board-reset]'));
    [].forEach.call(late || [], function (b) { var el = target(b.getAttribute('data-board-arrange') || b.getAttribute('data-board-reset')); if (el && el.__calmBoard) el.__calmBoard.buttons(); });
  });
})(typeof window !== 'undefined' ? window : this);
