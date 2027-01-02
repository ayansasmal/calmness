/* CALMness pins: keep the pages you use most at the top of All.
   - <div class="calm-menu" data-pins="recurring groceries" …>  a Pinned section first, filled from any section or level
   - <button class="calm-pin" data-pin-id="recurring" data-pin-label="Recurring">  pins the page you are on
   - Calm.pins: get, set, has, toggle, offer, often, button
   New pins go last. Drag to sort them: any pin with a mouse, or the handle that Edit shows (tap it for arrows; Alt + arrow keys work too).
   CALMness stores nothing: save calm:pin's `pins`. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;
  var list = [], known = false, offered = null, menus = [], buttons = [], uid = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function emit(el, name, detail) { el.dispatchEvent(new CustomEvent('calm:' + name, { bubbles: true, detail: detail })); }
  function has(id) { return list.indexOf(id) >= 0; }
  function idOf(it) { var h = it.getAttribute('href'); return it.getAttribute('data-pin-id') || (h && h !== '#' ? h : ''); }
  function same(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function sync() {
    menus = menus.filter(function (m) { return m.el.isConnected; });
    buttons = buttons.filter(function (b) { return b.api.el.isConnected; });
    menus.forEach(function (m) { m.changed(); });
    buttons.forEach(function (b) { b.draw(); });
  }
  /** One change by a person: the new list, who asked, and what for. */
  function change(next, src, id, label, moved) {
    if (same(next, list)) return;
    list = next; known = true;
    if (offered && has(offered)) offered = null;
    sync();
    var d = { id: id, label: label || id, pinned: has(id), pins: list.slice() }; if (moved) d.moved = true;
    emit(src && src.isConnected ? src : doc, 'pin', d);
  }
  function toggle(id, src, label) { change(has(id) ? list.filter(function (x) { return x !== id; }) : list.concat(id), src, id, label); }

  // ---------- the Pinned section of an All menu (called by the menu itself, once its sections are ready) ----------
  Calm.__pinMenu = function (el, nav) {
    var body = nav.body, max = +el.getAttribute('data-pins-max') || 5, editing = false, dirty = false;
    if (!known && el.getAttribute('data-pins')) { list = el.getAttribute('data-pins').trim().split(/\s+/); known = true; }
    var head = body.querySelector(':scope > .calm-menu__head');
    if (!head) { head = doc.createElement('div'); head.className = 'calm-menu__head calm-menu__head--bare'; body.insertBefore(head, body.firstChild); }
    var bar = doc.createElement('div'); bar.className = 'calm-menu__editbar'; bar.hidden = true;
    bar.innerHTML = '<span>Tap to pin, drag to sort</span><button type="button">Done</button>';
    head.appendChild(bar);
    var title = doc.createElement('div'); title.className = 'calm-menu__pinhead'; title.innerHTML = '<span>Pinned</span><button type="button" aria-label="Edit pins">Edit</button>';
    var hint = doc.createElement('button'); hint.type = 'button'; hint.className = 'calm-menu__item calm-menu__more calm-menu__pinhint'; hint.setAttribute('role', 'menuitem'); hint.setAttribute('data-keep-open', '');
    hint.innerHTML = Calm.icon('pin') + '<span class="calm-menu__label">Pin the pages you use most</span>';
    var more = doc.createElement('button'); more.type = 'button'; more.className = 'calm-menu__item calm-menu__more'; more.setAttribute('role', 'menuitem'); more.setAttribute('aria-haspopup', 'menu'); more.setAttribute('data-keep-open', '');
    var offer = doc.createElement('div'); offer.className = 'calm-menu__offer';
    offer.innerHTML = '<span></span><button type="button" class="calm-menu__offer-yes">Pin</button><button type="button" class="calm-menu__offer-no" aria-label="Not now" title="Not now">' + Calm.icon('x') + '</button>';
    var section = { id: 'pins', name: 'Pinned', items: [], moreBtn: more };
    more.addEventListener('click', function () { nav.openLevel(section); });
    var before = head.nextSibling; [title, more, offer, hint].forEach(function (n) { body.insertBefore(n, before); });

    var places = nav.items(); // every place that can be opened, wherever it lives
    places.forEach(function (it) {
      if (!idOf(it)) return;
      var p = doc.createElement('span'); p.className = 'calm-menu__pinbtn'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = Calm.icon('pin'); it.appendChild(p);
    });
    var rows = function () { return [].slice.call(body.querySelectorAll(':scope > .calm-menu__item:not(.calm-menu__more):not(.calm-menu__back)')); };
    function find(id) { return places.filter(function (it) { return idOf(it) === id; })[0]; }
    function copy(it) {
      var c = it.cloneNode(true), why = c.querySelector('.calm-menu__why');
      ['id', 'data-overflow', 'data-in-level', 'data-hit', 'data-calm-new', 'aria-description', 'style'].forEach(function (a) { c.removeAttribute(a); });
      if (why) why.remove();
      c.querySelector('.calm-menu__label').textContent = it.__label;
      c.__label = it.__label; c.__of = it; c.__role = it.__role;
      c.setAttribute('data-pin-copy', ''); c.setAttribute('data-section', 'pins'); c.setAttribute('data-pin-id', idOf(it));
      // Where it lives, when that is a level down and so not in sight.
      var s = nav.sections[it.getAttribute('data-section')], from = c.querySelector('.calm-menu__in'); if (from) from.remove();
      if (s && s.moreBtn) { from = doc.createElement('span'); from.className = 'calm-menu__from'; from.textContent = s.name; c.querySelector('.calm-menu__label').insertAdjacentElement('afterend', from); }
      return c;
    }
    function draw() {
      dirty = false;
      var active = doc.activeElement, kept = active && active.hasAttribute && active.hasAttribute('data-pin-copy') ? idOf(active) : null;
      var deep = nav.level() === section;
      dropTools(); section.items.forEach(function (it) { it.remove(); });
      section.items = list.map(find).filter(Boolean).map(copy);
      var cut = section.items.length > max + 1 ? max : Infinity; // hiding just one isn't worth a level
      section.items.forEach(function (it, i) { if (i >= cut) it.setAttribute('data-overflow', ''); if (deep) it.setAttribute('data-in-level', ''); body.insertBefore(it, more); });
      Calm.__moreRow(more, 'All ' + section.items.length + ' pins');
      more.hidden = cut === Infinity; title.hidden = !section.items.length; hint.hidden = !!section.items.length;
      var it = offered && !has(offered) ? find(offered) : null;
      offer.hidden = !it; if (it) { offer.firstChild.innerHTML = 'You open <b>' + esc(it.__label) + '</b> often'; offer.children[1].setAttribute('aria-label', 'Pin ' + it.__label); }
      if (deep && !section.items.length) nav.closeLevel();
      marks();
      if (kept) { var back = section.items.filter(function (x) { return idOf(x) === kept; })[0]; if (back) back.focus({ preventScroll: true }); }
      nav.reposition(); if (nav.changed) nav.changed();
    }
    function marks() {
      rows().forEach(function (it) {
        var id = idOf(it), on = !!id && has(id);
        it.toggleAttribute('data-pinned', on);
        if (!editing) return;
        if (id) it.setAttribute('aria-checked', String(on)); else it.setAttribute('aria-disabled', 'true');
      });
    }
    function edit(on, focus) {
      if (on === editing) return;
      editing = on; el.toggleAttribute('data-editing', on); bar.hidden = !on;
      rows().forEach(function (it) {
        if (on) { it.__was = it.getAttribute('role'); if (idOf(it)) it.setAttribute('role', el.hasAttribute('data-docked') ? 'checkbox' : 'menuitemcheckbox'); }
        else {
          if (it.__was) it.setAttribute('role', it.__was); else it.removeAttribute('role');
          it.removeAttribute('aria-checked'); it.removeAttribute('aria-disabled');
        }
      });
      if (on) { marks(); section.items.forEach(tool); } else draw(); // rows never move while you choose; the section is redrawn at the end
      nav.reposition();
      if (focus !== false) { var f = on ? rows().filter(function (i) { return i.offsetParent; })[0] : title.hidden ? hint : title.lastChild; if (f) f.focus({ preventScroll: true }); }
      if (Calm.voice && focus !== false) Calm.voice.announce(on ? 'Choose pages to pin' : list.length + (list.length === 1 ? ' page pinned' : ' pages pinned'));
    }
    title.lastChild.addEventListener('click', function () { edit(true); });
    hint.addEventListener('click', function () { edit(true); });
    bar.lastChild.addEventListener('click', function () { edit(false); });
    offer.children[1].addEventListener('click', function () { var it = find(offered); if (it) { toggle(offered, el, it.__label); draw(); title.lastChild.focus({ preventScroll: true }); } });
    offer.children[2].addEventListener('click', function () { var id = offered; offered = null; draw(); emit(el, 'dismiss', { id: 'pin:' + id, feature: id }); });
    // ---------- sorting ----------
    var GRIP = '<svg class="calm-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg>', chosen = null, held = null, dropped = false;
    /** The handle sits beside its row, not in it: a row that is a checkbox can't hold buttons. */
    function tool(c) {
      if (c.__tools || !has(idOf(c))) return;
      var t = c.__tools = doc.createElement('div'); t.className = 'calm-menu__sort'; t.__row = c;
      t.innerHTML = '<div><button type="button" class="calm-menu__grip" aria-label="Move ' + esc(c.__label) + '" title="Drag to move, or press for arrows">' + GRIP + '</button></div>';
      if (!el.hasAttribute('data-docked') || !el.hasAttribute('data-fold')) t.firstChild.style.height = c.offsetHeight ? c.offsetHeight + 'px' : ''; c.setAttribute('data-sortable', ''); c.insertAdjacentElement('afterend', t);
    }
    function dropTools() { chosen = null; section.items.forEach(function (c) { if (c.__tools) c.__tools.remove(); c.__tools = null; c.removeAttribute('data-sortable'); c.removeAttribute('data-chosen'); }); }
    function shown() { return section.items.filter(function (c) { return has(idOf(c)) && c.offsetParent; }); }
    function arrows(c) {
      if (chosen && chosen.__tools) { chosen.removeAttribute('data-chosen'); chosen.__tools.querySelectorAll('.calm-menu__step').forEach(function (b) { b.remove(); }); }
      chosen = c; if (!c || !c.__tools) return;
      var all = shown(), i = all.indexOf(c), name = esc(c.__label), at = function (by, word, off) { return '<button type="button" class="calm-menu__step" data-by="' + by + '" aria-label="Move ' + name + ' ' + word + '" title="Move ' + word + '"' + (off ? ' disabled' : '') + '>' + Calm.icon('arrow-' + word) + '</button>'; };
      c.setAttribute('data-chosen', ''); c.__tools.firstChild.insertAdjacentHTML('afterbegin', at(-1, 'up', i < 1) + at(1, 'down', i === all.length - 1));
    }
    /** Put the rows in the list's order. Unpinned ones, still shown while editing, keep their place. */
    function arrange() {
      var queue = list.map(function (id) { return section.items.filter(function (c) { return idOf(c) === id; })[0]; }).filter(Boolean);
      section.items = section.items.map(function (c) { return has(idOf(c)) ? queue.shift() : c; });
      var on = doc.activeElement, cut = section.items.length > max + 1 ? max : Infinity;
      section.items.forEach(function (c, i) { c.toggleAttribute('data-overflow', i >= cut); body.insertBefore(c, more); if (c.__tools) body.insertBefore(c.__tools, more); });
      if (on && on !== doc.activeElement && el.contains(on)) on.focus({ preventScroll: true });
      if (nav.changed) nav.changed();
    }
    /** Everything that changes place glides there from where it was. */
    function glide(act) {
      var rows = section.items.filter(function (c) { return c.offsetParent; }), from = rows.map(function (c) { return c.getBoundingClientRect().top; }); act();
      if (Calm.reduced.matches || !el.animate) return;
      rows.forEach(function (c, i) {
        var k = c.offsetHeight ? c.getBoundingClientRect().height / c.offsetHeight : 1, d = (from[i] - c.getBoundingClientRect().top) / (k || 1); if (Math.abs(d) < 1) return;
        [c, c.__tools].forEach(function (n) { if (n) n.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2, .8, .2, 1)' }); });
      });
    }
    function moveTo(c, to) {
      var all = shown(), from = all.indexOf(c); to = Math.max(0, Math.min(all.length - 1, to)); if (from < 0 || from === to) return false;
      all.splice(from, 1); all.splice(to, 0, c);
      var ids = all.map(idOf), was = list.slice(), id = idOf(c), label = c.__label, next = list.map(function (x) { return ids.indexOf(x) >= 0 ? null : x; }), q = ids.slice();
      next = next.map(function (x) { return x === null ? q.shift() : x; });
      glide(function () { change(next, el, id, label, true); arrange(); });
      Calm.toast({ id: 'calm-pin', icon: 'pin', title: 'Moved ' + label, undo: function () { glide(function () { change(was, el, id, label, true); arrange(); }); arrows(null); } });
      if (Calm.voice) Calm.voice.announce(label + ', ' + (to + 1) + ' of ' + all.length);
      return true;
    }
    body.addEventListener('click', function (e) {
      var b = e.target.closest('.calm-menu__grip, .calm-menu__step'); if (!b) return;
      var c = b.closest('.calm-menu__sort').__row; e.stopPropagation();
      if (b.classList.contains('calm-menu__grip')) { if (!dropped) arrows(chosen === c ? null : c); return; }
      var by = +b.getAttribute('data-by'); moveTo(c, shown().indexOf(c) + by); arrows(c);
      (c.__tools.querySelector('[data-by="' + by + '"]:not([disabled])') || c.__tools.querySelector('.calm-menu__step:not([disabled])')).focus({ preventScroll: true });
    });
    el.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      var t = e.target.closest && e.target.closest('.calm-menu__sort'), c = t ? t.__row : e.altKey && e.target.closest('[data-pin-copy]'); if (!c || (t && chosen !== c && !e.altKey)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      var on = doc.activeElement; moveTo(c, shown().indexOf(c) + (e.key === 'ArrowUp' ? -1 : 1)); if (chosen) arrows(c);
      (on.isConnected ? on : c.__tools ? c.__tools.querySelector('.calm-menu__grip') : c).focus({ preventScroll: true });
    }, true);
    el.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('[data-pin-copy]')) e.preventDefault(); }); // the browser's own link drag
    el.addEventListener('pointerdown', function (e) {
      dropped = false;
      var t = e.target.closest('.calm-menu__grip'), c = t ? t.closest('.calm-menu__sort').__row : e.target.closest('[data-pin-copy]');
      // Without the handle only a mouse drags: on touch that movement is a scroll.
      if (!c || held || e.button || (!t && (e.pointerType !== 'mouse' || e.target.closest('.calm-menu__pinbtn'))) || !has(idOf(c))) return;
      var all = shown(), from = all.indexOf(c), to = from, h = c.offsetHeight, k = c.getBoundingClientRect().height / h || 1, y0 = e.clientY, y = y0, tick = 0, parts = function (r) { return r.__tools ? [r, r.__tools] : [r]; };
      var tops = all.map(function (r) { return r.offsetTop; }), step = all.length > 1 ? tops[1] - tops[0] : h; // rows can have a gap between them
      function start() { held = c; arrows(null); el.setAttribute('data-sorting', ''); parts(c).forEach(function (n) { n.setAttribute('data-lift', ''); }); }
      function paint() {
        tick = 0; var d = Math.max(tops[0] - tops[from], Math.min(tops[all.length - 1] - tops[from], (y - y0) / k)), mid = tops[from] + d;
        to = 0; all.forEach(function (r, i) { if (mid > tops[i] - step / 2) to = i; });
        parts(c).forEach(function (n) { n.style.transform = 'translateY(' + d + 'px)'; });
        all.forEach(function (r, i) { if (r === c) return; var s = i > from && i <= to ? -step : i < from && i >= to ? step : 0; parts(r).forEach(function (n) { n.style.transform = s ? 'translateY(' + s + 'px)' : ''; }); });
      }
      function mv(ev) { if (ev.pointerId !== e.pointerId) return; y = ev.clientY; if (!held) { if (Math.abs(y - y0) < 5) return; start(); } if (!tick) tick = global.requestAnimationFrame(paint); }
      function end(ev) {
        if (ev.pointerId !== e.pointerId) return;
        doc.removeEventListener('pointermove', mv); doc.removeEventListener('pointerup', end); doc.removeEventListener('pointercancel', end);
        if (!held) return; if (tick) { global.cancelAnimationFrame(tick); paint(); }
        dropped = true; setTimeout(function () { dropped = false; }, 60);
        var settle = function () { held = null; el.removeAttribute('data-sorting'); all.forEach(function (r) { parts(r).forEach(function (n) { n.removeAttribute('data-lift'); n.style.transform = ''; }); }); };
        if (ev.type === 'pointerup' && to !== from) glideFrom(all, function () { settle(); moveTo(c, to); }); else glideFrom(all, settle);
      }
      // From wherever each row is on screen now, so letting go never makes one jump.
      function glideFrom(rows, act) { var was = rows.map(function (r) { return r.getBoundingClientRect().top; }), g = Calm.reduced.matches; act(); if (g || !el.animate) return; rows.forEach(function (r) { parts(r).forEach(function (n) { n.getAnimations().forEach(function (a) { a.cancel(); }); }); }); rows.forEach(function (r, i) { var d = (was[i] - r.getBoundingClientRect().top) / k; if (Math.abs(d) >= 1) parts(r).forEach(function (n) { n.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2, .8, .2, 1)' }); }); }); }
      doc.addEventListener('pointermove', mv); doc.addEventListener('pointerup', end); doc.addEventListener('pointercancel', end);
    });
    nav.stopEditing = function () { if (editing) edit(false, false); };
    el.addEventListener('click', function (e) {
      if (dropped && e.detail && e.target.closest('[data-pin-copy]')) { e.preventDefault(); e.stopImmediatePropagation(); return; } // the end of a drag, not a click
      var it = e.target.closest && e.target.closest('.calm-menu__item'); if (!it || it.classList.contains('calm-menu__more') || it.classList.contains('calm-menu__back')) return;
      var id = idOf(it), stop = function () { e.preventDefault(); e.stopImmediatePropagation(); };
      if (editing || e.target.closest('.calm-menu__pinbtn')) { stop(); if (id) { toggle(id, el, it.__label); if (Calm.voice) Calm.voice.announce(it.__label + (has(id) ? ' pinned' : ' unpinned')); } return; }
      // A pinned copy opens the real one, so whatever the app attached to it still runs. New-tab clicks stay the browser's.
      if (it.__of && !e.metaKey && !e.ctrlKey && !e.shiftKey) { stop(); it.__of.click(); }
    }, true);
    el.addEventListener('pointerleave', function () { if (dirty && !editing && !held) draw(); });
    el.addEventListener('toggle', function (e) { if (e.newState === 'open') return; if (editing) edit(false, false); else if (dirty) draw(); });
    el.addEventListener('calm:dock', function () { if (editing) edit(false, false); draw(); });
    if (global.MutationObserver) new MutationObserver(function (ms) {
      if (ms.some(function (x) { return x.target.classList.contains('calm-menu__item') && !x.target.hasAttribute('data-pin-copy'); }))
        section.items.forEach(function (c) { ['aria-current', 'href'].forEach(function (a) { var v = c.__of.getAttribute(a); if (v === null) c.removeAttribute(a); else c.setAttribute(a, v); }); });
    }).observe(body, { attributes: true, attributeFilter: ['aria-current', 'href'], subtree: true });

    var self = { el: el, changed: function () { marks(); if (editing || (!el.hasAttribute('data-folded') && el.matches(':hover') && global.matchMedia('(hover: hover)').matches)) dirty = true; else draw(); }, draw: draw };
    menus.push(self); draw(); buttons.forEach(function (b) { b.draw(); });
    return { editing: function () { return editing; } };
  };

  // ---------- the pin on a page ----------
  function button(el, o) {
    if (typeof el === 'string') el = doc.querySelector(el);
    if (!el) return null;
    if (el.__calmPin) { if (o) el.__calmPin.update(o); return el.__calmPin.api; }
    o = Object.assign({ id: el.getAttribute('data-pin-id') || '', label: el.getAttribute('data-pin-label') || 'this page', home: el.hasAttribute('data-pin-home') ? el.getAttribute('data-pin-home') === 'on' : null, toast: !el.hasAttribute('data-no-toast') }, o || {});
    var menu = null;
    function draw() {
      var on = has(o.id), any = on || o.home === true;
      el.innerHTML = Calm.icon('pin');
      el.setAttribute('aria-label', 'Pin ' + o.label);
      el.setAttribute('data-calm-tip', o.home === null ? (on ? 'Unpin' : 'Pin to All') : 'Pin');
      el.toggleAttribute('data-pinned', any);
      if (o.home === null) { el.setAttribute('aria-pressed', String(on)); if (menu) { menu.remove(); menu = null; el.removeAttribute('popovertarget'); } return; }
      el.removeAttribute('aria-pressed');
      if (!menu) {
        menu = doc.createElement('div'); menu.className = 'calm-menu calm-pin__menu'; menu.id = 'calm-pin-' + (++uid); menu.setAttribute('popover', ''); menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Pin ' + o.label);
        var app = el.closest('[data-app]'); if (app) menu.setAttribute('data-app', app.getAttribute('data-app'));
        menu.innerHTML = '<button type="button" class="calm-menu__item" role="menuitemcheckbox" data-keep-open data-value="all">' + Calm.icon('layers') + 'In the All menu</button><button type="button" class="calm-menu__item" role="menuitemcheckbox" data-keep-open data-value="home">' + Calm.icon('house') + 'On Home</button>';
        menu.addEventListener('click', function (e) {
          var it = e.target.closest('.calm-menu__item'); if (!it) return;
          if (it.getAttribute('data-value') === 'all') toggle(o.id, el, o.label);
          else { o.home = !o.home; draw(); emit(el, 'pinhome', { id: o.id, label: o.label, on: o.home }); }
        });
        doc.body.appendChild(menu); el.setAttribute('popovertarget', menu.id); Calm.init(menu);
      }
      menu.children[0].setAttribute('aria-checked', String(on)); menu.children[1].setAttribute('aria-checked', String(o.home));
    }
    function press() {
      if (o.home !== null || !o.id) return;
      var was = list.slice(); toggle(o.id, el, o.label);
      if (o.toast) Calm.toast({ id: 'calm-pin', icon: 'pin', title: has(o.id) ? 'Pinned to All' : 'Unpinned', undo: function () { change(was, el, o.id, o.label); } });
      else if (Calm.voice) Calm.voice.announce(has(o.id) ? 'Pinned to All' : 'Unpinned');
    }
    el.addEventListener('click', press);
    var self = { draw: draw, update: function (n) { Object.assign(o, n); draw(); } };
    self.api = { el: el, update: function (n) { self.update(n); return self.api; }, destroy: function () {
      el.removeEventListener('click', press); buttons = buttons.filter(function (b) { return b !== self; });
      if (menu) menu.remove();
      el.innerHTML = ''; ['aria-label', 'aria-pressed', 'data-calm-tip', 'data-pinned', 'popovertarget'].forEach(function (a) { el.removeAttribute(a); }); delete el.__calmPin;
    } };
    el.__calmPin = self; buttons.push(self); draw(); Calm.init(el);
    return self.api;
  }

  Calm.pins = {
    get: function () { return list.slice(); },
    set: function (ids) { list = (ids || []).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); known = true; sync(); },
    has: has,
    toggle: function (id, label) { toggle(id, null, label); return has(id); },
    offer: function (id) { offered = id || null; menus.forEach(function (m) { m.changed(); }); },
    often: function (history, o) {
      var h = history || {}, opened = h.opened || {}, no = h.dismissed || {}, min = (o && o.min) || 5;
      return Object.keys(opened).filter(function (id) { return opened[id] >= min && !has(id) && !no['pin:' + id]; }).sort(function (a, b) { return opened[b] - opened[a]; })[0] || null;
    },
    button: button
  };
  Calm.use(function (root) {
    var els = [].slice.call(root.querySelectorAll ? root.querySelectorAll('.calm-pin') : []);
    if (root.nodeType === 1 && root.matches('.calm-pin')) els.push(root);
    els.forEach(function (el) { if (!el.__calmPin && !Calm.managed(el)) button(el); });
  });
})(typeof window !== 'undefined' ? window : this);
