/* CALMness pins: keep the pages you use most at the top of All.
   - <div class="calm-menu" data-pins="recurring groceries" …>  a Pinned section first, filled from any section or level
   - <button class="calm-pin" data-pin-id="recurring" data-pin-label="Recurring">  pins the page you are on
   - Calm.pins: get, set, has, toggle, offer, often, button
   Pins stay in the order they were made; there is nothing to sort. CALMness stores nothing: save calm:pin's `pins`. */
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
  function change(next, src, id, label) {
    if (same(next, list)) return;
    list = next; known = true;
    if (offered && has(offered)) offered = null;
    sync();
    emit(src && src.isConnected ? src : doc, 'pin', { id: id, label: label || id, pinned: has(id), pins: list.slice() });
  }
  function toggle(id, src, label) { change(has(id) ? list.filter(function (x) { return x !== id; }) : list.concat(id), src, id, label); }

  // ---------- the Pinned section of an All menu (called by the menu itself, once its sections are ready) ----------
  Calm.__pinMenu = function (el, nav) {
    var body = nav.body, max = +el.getAttribute('data-pins-max') || 5, editing = false, dirty = false;
    if (!known && el.getAttribute('data-pins')) { list = el.getAttribute('data-pins').trim().split(/\s+/); known = true; }
    var head = body.querySelector(':scope > .calm-menu__head');
    if (!head) { head = doc.createElement('div'); head.className = 'calm-menu__head calm-menu__head--bare'; body.insertBefore(head, body.firstChild); }
    var bar = doc.createElement('div'); bar.className = 'calm-menu__editbar'; bar.hidden = true;
    bar.innerHTML = '<span>Tap a page to pin or unpin it</span><button type="button">Done</button>';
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
      section.items.forEach(function (it) { it.remove(); });
      section.items = list.map(find).filter(Boolean).map(copy);
      var cut = section.items.length > max + 1 ? max : Infinity; // hiding just one isn't worth a level
      section.items.forEach(function (it, i) { if (i >= cut) it.setAttribute('data-overflow', ''); if (deep) it.setAttribute('data-in-level', ''); body.insertBefore(it, more); });
      more.innerHTML = '<span class="calm-menu__label">All ' + section.items.length + ' pins</span>' + Calm.icon('chevron-right');
      more.hidden = cut === Infinity; title.hidden = !section.items.length; hint.hidden = !!section.items.length;
      var it = offered && !has(offered) ? find(offered) : null;
      offer.hidden = !it; if (it) { offer.firstChild.innerHTML = 'You open <b>' + esc(it.__label) + '</b> often'; offer.children[1].setAttribute('aria-label', 'Pin ' + it.__label); }
      if (deep && !section.items.length) nav.closeLevel();
      marks();
      if (kept) { var back = section.items.filter(function (x) { return idOf(x) === kept; })[0]; if (back) back.focus({ preventScroll: true }); }
      nav.reposition();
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
      if (on) marks(); else draw(); // rows never move while you choose; the section is redrawn at the end
      nav.reposition();
      if (focus !== false) { var f = on ? rows().filter(function (i) { return i.offsetParent; })[0] : title.hidden ? hint : title.lastChild; if (f) f.focus({ preventScroll: true }); }
      if (Calm.voice && focus !== false) Calm.voice.announce(on ? 'Choose pages to pin' : list.length + (list.length === 1 ? ' page pinned' : ' pages pinned'));
    }
    title.lastChild.addEventListener('click', function () { edit(true); });
    hint.addEventListener('click', function () { edit(true); });
    bar.lastChild.addEventListener('click', function () { edit(false); });
    offer.children[1].addEventListener('click', function () { var it = find(offered); if (it) { toggle(offered, el, it.__label); draw(); title.lastChild.focus({ preventScroll: true }); } });
    offer.children[2].addEventListener('click', function () { var id = offered; offered = null; draw(); emit(el, 'dismiss', { id: 'pin:' + id, feature: id }); });
    el.addEventListener('click', function (e) {
      var it = e.target.closest && e.target.closest('.calm-menu__item'); if (!it || it.classList.contains('calm-menu__more') || it.classList.contains('calm-menu__back')) return;
      var id = idOf(it), stop = function () { e.preventDefault(); e.stopImmediatePropagation(); };
      if (editing || e.target.closest('.calm-menu__pinbtn')) { stop(); if (id) { toggle(id, el, it.__label); if (Calm.voice) Calm.voice.announce(it.__label + (has(id) ? ' pinned' : ' unpinned')); } return; }
      // A pinned copy opens the real one, so whatever the app attached to it still runs. New-tab clicks stay the browser's.
      if (it.__of && !e.metaKey && !e.ctrlKey && !e.shiftKey) { stop(); it.__of.click(); }
    }, true);
    el.addEventListener('pointerleave', function () { if (dirty && !editing) draw(); });
    el.addEventListener('toggle', function (e) { if (e.newState === 'open') return; if (editing) edit(false, false); else if (dirty) draw(); });
    el.addEventListener('calm:dock', function () { if (editing) edit(false, false); draw(); });
    if (global.MutationObserver) new MutationObserver(function (ms) {
      if (ms.some(function (x) { return x.target.classList.contains('calm-menu__item') && !x.target.hasAttribute('data-pin-copy'); }))
        section.items.forEach(function (c) { ['aria-current', 'href'].forEach(function (a) { var v = c.__of.getAttribute(a); if (v === null) c.removeAttribute(a); else c.setAttribute(a, v); }); });
    }).observe(body, { attributes: true, attributeFilter: ['aria-current', 'href'], subtree: true });

    var self = { el: el, changed: function () { marks(); if (editing || (el.matches(':hover') && global.matchMedia('(hover: hover)').matches)) dirty = true; else draw(); }, draw: draw };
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
