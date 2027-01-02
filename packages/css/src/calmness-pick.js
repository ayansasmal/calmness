/* CALMness pick: finding and choosing things.
   - Search field (.calm-search): a search box with a mic. On touch with a speech engine, tapping it listens;
     the words appear live, and the end button switches between voice and keyboard. Typing is the fallback.
   - All bubble levels and search (.calm-menu[data-pointed]): sections show their first few, then a row that
     drills into a second level; a search at the top finds any place across levels.
   - Smart dropdown (select[data-calm-combo]): pick from a list, or pick or add ("create").
   Needs calmness.js; uses Calm.voice when it is loaded. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;
  var uid = 0, DONE = '__calmPick';
  function once(el, key) { el[DONE] = el[DONE] || {}; if (el[DONE][key]) return false; el[DONE][key] = true; return true; }
  function $$(root, sel) {
    var list = [].slice.call((root.querySelectorAll ? root : doc).querySelectorAll(sel));
    if (root.nodeType === 1 && root.matches(sel)) list.unshift(root);
    return list.filter(function (el) { return !Calm.managed(el); });
  }
  function emit(el, name, detail, cancelable) { var e = new CustomEvent('calm:' + name, { bubbles: true, cancelable: !!cancelable, detail: detail }); el.dispatchEvent(e); return e; }
  function mm(q) { return !!(global.matchMedia && global.matchMedia(q).matches); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9$]+/g, ' ').trim(); }
  function announce(t) { if (Calm.voice) Calm.voice.announce(t); }
  function hide(m) { if (m.matches && m.matches(':popover-open')) m.hidePopover(); }

  // ---------- matching: whole label > label start > word start > anywhere ----------
  function score(label, q) {
    var l = norm(label), n = norm(q); if (!n) return 0;
    if (l === n) return 4;
    if (l.indexOf(n) === 0) return 3;
    if ((' ' + l).indexOf(' ' + n) >= 0) return 2;
    if (l.indexOf(n) >= 0) return 1;
    var words = n.split(' '), lw = l.split(' '); // every typed word starts some word of the label
    if (words.length > 1 && words.every(function (w) { return (' ' + l).indexOf(' ' + w) >= 0; })) return 1;
    // near: a typed word and a label word share their first 4+ letters ("grocery" ~ "Groceries", "coffee beans" ~ "Coffee")
    return words.some(function (w) { return lw.some(function (x) { var k = 0; while (k < w.length && k < x.length && w[k] === x[k]) k++; return k >= 4 || (k >= 3 && k === Math.min(w.length, x.length)); }); }) ? 0.5 : 0;
  }
  function markNear(label, q) { // bold the shared start of the closest word
    var words = norm(q).split(' '), best = null;
    label.split(/(\s+)/).forEach(function (part, i, all) {
      var p = norm(part); if (!p) return;
      words.forEach(function (w) { var k = 0; while (k < w.length && k < p.length && w[k] === p[k]) k++; if (k >= 3 && (!best || k > best.k)) best = { i: i, k: k }; });
    });
    if (!best) return esc(label);
    var parts = label.split(/(\s+)/);
    return parts.map(function (part, i) { return i === best.i ? '<mark class="calm-hit">' + esc(part.slice(0, best.k)) + '</mark>' + esc(part.slice(best.k)) : esc(part); }).join('');
  }
  function mark(label, q) {
    var n = String(q || '').trim(); if (!n) return esc(label);
    var i = label.toLowerCase().indexOf(n.toLowerCase());
    if (i < 0) return markNear(label, q);
    return esc(label.slice(0, i)) + '<mark class="calm-hit">' + esc(label.slice(i, i + n.length)) + '</mark>' + esc(label.slice(i + n.length));
  }

  // ---------- other names: data-calm-also="bills, subscriptions" ----------
  function alsoOf(el) { return (el.getAttribute('data-calm-also') || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  // The best of the label and its other names. Another name never beats the label itself: its exact match counts 3.5.
  function itemScore(it, q) {
    var best = { sc: score(it.__label, q), by: '' };
    (it.__also || []).forEach(function (a) { var sc = score(a, q); if (sc === 4) sc = 3.5; else if (sc > 3) sc = 3; if (sc > best.sc) best = { sc: sc, by: a }; });
    return best;
  }
  // How alike two texts are, 0..1, by shared letter pairs (for "did you mean" when nothing matches).
  function pairs(s) { var n = ' ' + norm(s) + ' ', out = []; for (var i = 0; i < n.length - 1; i++) out.push(n.slice(i, i + 2)); return out; }
  function alike(a, b) {
    var x = pairs(a), y = pairs(b), hit = 0, pool = y.slice();
    x.forEach(function (p) { var k = pool.indexOf(p); if (k >= 0) { hit++; pool.splice(k, 1); } });
    return x.length + y.length ? 2 * hit / (x.length + y.length) : 0;
  }
  function closest(list, q, n) {
    return list.map(function (it) {
      var s = Math.max.apply(null, [alike(it.__label, q)].concat((it.__also || []).map(function (a) { return alike(a, q); })));
      return { it: it, s: s };
    }).filter(function (x) { return x.s >= 0.3; }).sort(function (a, b) { return b.s - a.s; }).slice(0, n).map(function (x) { return x.it; });
  }

  // ---------- voice-first or keyboard-first ----------
  // Touch-only devices start with voice; anything with a fine pointer (iPad with trackpad, Mac) starts with the keyboard.
  // data-calm-input="voice" | "keyboard" on any ancestor overrides it (mockups of a phone on a desktop page).
  function prefersVoice(el) {
    var o = el.closest && el.closest('[data-calm-input]');
    if (o) return o.getAttribute('data-calm-input') === 'voice';
    return mm('(pointer: coarse)') && !mm('(any-pointer: fine)');
  }
  function voiceOn() { return !!(Calm.voice && Calm.voice.available && Calm.voice.available()); }

  // ---------- search field ----------
  function searchField(wrap, onText) {
    if (wrap.__calmSearch) { wrap.__calmSearch.onText = onText; return wrap.__calmSearch; }
    var ph = wrap.getAttribute('data-placeholder') || 'Search';
    var vph = wrap.getAttribute('data-voice-placeholder') || ('Tap and say it, or type');
    var input = wrap.querySelector('input');
    if (!input) {
      wrap.innerHTML = Calm.icon('search') + '<input class="calm-search__input" type="search" autocomplete="off" spellcheck="false">';
      input = wrap.querySelector('input');
    } else input.classList.add('calm-search__input');
    if (!input.getAttribute('aria-label') && !input.id) input.setAttribute('aria-label', wrap.getAttribute('data-label') || ph);
    var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'calm-search__mode'; wrap.appendChild(btn);
    var note = doc.createElement('div'); note.className = 'calm-search__note'; note.setAttribute('aria-live', 'polite');
    wrap.insertAdjacentElement('afterend', note);
    var api = { input: input, onText: onText, mode: 'keyboard', stop: null, silence: 0 };

    function setBtn() {
      var listening = wrap.hasAttribute('data-listening');
      var showMic = api.mode === 'voice' ? !listening : voiceOn() && prefersVoice(wrap);
      btn.hidden = !(listening || showMic);
      var label = listening ? 'Type instead' : (api.mode === 'voice' ? 'Say it' : 'Use voice');
      btn.innerHTML = Calm.icon(listening ? 'keyboard' : 'mic'); btn.setAttribute('aria-label', label); btn.title = label;
    }
    function setMode(mode) {
      api.mode = mode;
      wrap.toggleAttribute('data-voice-first', mode === 'voice');
      input.readOnly = mode === 'voice';
      input.placeholder = mode === 'voice' ? vph : ph;
      setBtn();
    }
    function endListening() {
      clearTimeout(api.silence); api.silence = 0;
      if (api.stop) { var s = api.stop; api.stop = null; s(); }
      wrap.removeAttribute('data-listening'); setBtn();
      input.placeholder = api.mode === 'voice' ? vph : ph;
    }
    function fail(why) {
      endListening();
      note.innerHTML = esc(why === 'no-engine' ? "Voice isn't available here." : "Didn't catch that.") + ' <button type="button">Type instead</button>';
      note.querySelector('button').addEventListener('click', function () { toKeyboard(true); });
    }
    function listen() {
      note.textContent = '';
      if (!voiceOn()) { setMode('keyboard'); fail('no-engine'); return; }
      endListening();
      wrap.setAttribute('data-listening', ''); input.placeholder = 'Listening…'; setBtn();
      var heard = false;
      var arm = function () { clearTimeout(api.silence); api.silence = setTimeout(function () { if (!heard) fail('silence'); else if (api.stop) endListening(); }, 5000); };
      api.stop = Calm.voice.capture({
        partial: function (t) { heard = true; arm(); input.value = t; api.onText(t, { final: false, voice: true }); },
        final: function (t) { api.stop = null; endListening(); input.value = t; if (!t.trim()) { fail('silence'); return; } api.onText(t, { final: true, voice: true }); },
        error: function () { api.stop = null; fail('error'); }
      });
      if (!api.stop) { wrap.removeAttribute('data-listening'); fail('no-engine'); return; }
      arm();
    }
    function toKeyboard(focus) {
      endListening(); setMode('keyboard'); note.textContent = '';
      if (focus) { input.focus(); var n = input.value.length; try { input.setSelectionRange(n, n); } catch (e) {} }
    }
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (wrap.hasAttribute('data-listening')) toKeyboard(true);
      else { setMode('voice'); listen(); }
    });
    input.addEventListener('click', function () { if (api.mode === 'voice' && !wrap.hasAttribute('data-listening')) listen(); });
    input.addEventListener('keydown', function (e) { if (api.mode === 'voice' && e.key === 'Enter' && !wrap.hasAttribute('data-listening')) { e.preventDefault(); listen(); } });
    input.addEventListener('input', function () { if (api.mode === 'keyboard') api.onText(input.value, { final: false, voice: false }); });
    api.reset = function () { endListening(); note.textContent = ''; input.value = ''; setMode(voiceOn() && prefersVoice(wrap) ? 'voice' : 'keyboard'); };
    api.listen = listen; api.toKeyboard = toKeyboard; api.end = endListening;
    api.reset();
    wrap.__calmSearch = api;
    return api;
  }

  // ---------- All bubble: sections, levels, search ----------
  function itemLabel(it) {
    var l = it.querySelector(':scope > .calm-menu__label');
    if (l) return l;
    var texts = [].filter.call(it.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!texts.length) return null;
    l = doc.createElement('span'); l.className = 'calm-menu__label';
    l.textContent = texts.map(function (n) { return n.textContent; }).join('').trim();
    it.insertBefore(l, texts[0]); texts.forEach(function (n) { n.remove(); });
    return l;
  }
  /** An "All…" row. The dots and "More" only show in a sidebar that folds. */
  Calm.__moreRow = function (row, text) {
    row.innerHTML = '<svg class="calm-menu__dots" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg><span class="calm-menu__label">' + esc(text) + '</span><span class="calm-menu__short" data-calm-short="More" aria-hidden="true"></span>' + Calm.icon('chevron-right');
  };
  function initNavMenu(m) {
    if (!once(m, 'nav')) return;
    var body = m.querySelector(':scope > .calm-menu__body');
    if (!body) { body = doc.createElement('div'); body.className = 'calm-menu__body'; while (m.firstChild) body.appendChild(m.firstChild); m.appendChild(body); }
    var reposition = function () { m.dispatchEvent(new CustomEvent('calm:reposition')); };

    // sections: a separator with text starts one; an empty separator ends it
    var sections = {}, cur = null, n = 0, defMax = m.hasAttribute('data-section-max') ? +m.getAttribute('data-section-max') : Infinity;
    [].slice.call(body.children).forEach(function (el) {
      if (el.classList.contains('calm-menu__sep')) {
        var name = el.textContent.trim();
        cur = name ? { id: 's' + (n++), name: name, sep: el, items: [], max: el.hasAttribute('data-max') ? +el.getAttribute('data-max') || Infinity : defMax, more: el.getAttribute('data-more') } : null;
        if (cur) sections[cur.id] = cur;
        return;
      }
      if (!el.classList.contains('calm-menu__item')) return;
      var lab = itemLabel(el);
      el.__label = lab ? lab.textContent : el.textContent.trim();
      el.__also = alsoOf(el);
      if (cur) {
        el.setAttribute('data-section', cur.id); cur.items.push(el);
        var inn = doc.createElement('span'); inn.className = 'calm-menu__in'; inn.textContent = cur.name;
        (lab || el).insertAdjacentElement('afterend', inn);
      }
    });
    Object.keys(sections).forEach(function (id) {
      var s = sections[id];
      if (s.items.length <= s.max + 1) return; // hiding just one isn't worth a level
      s.items.forEach(function (it, i) { if (i >= s.max) it.setAttribute('data-overflow', ''); });
      var more = doc.createElement('button'); more.type = 'button';
      more.className = 'calm-menu__item calm-menu__more'; more.setAttribute('role', 'menuitem'); more.setAttribute('data-keep-open', '');
      more.setAttribute('aria-haspopup', 'menu');
      Calm.__moreRow(more, s.more || ('All ' + s.items.length + ' ' + s.name.toLowerCase()));
      more.addEventListener('click', function () { openLevel(s); });
      s.items[s.items.length - 1].insertAdjacentElement('afterend', more);
      more.setAttribute('data-section', id);
      s.moreBtn = more;
    });

    // back row, empty state, "opening…" row
    var back = doc.createElement('button'); back.type = 'button';
    back.className = 'calm-menu__item calm-menu__back'; back.setAttribute('role', 'menuitem'); back.setAttribute('data-keep-open', '');
    back.addEventListener('click', function () { closeLevel(); });
    var empty = doc.createElement('div'); empty.className = 'calm-menu__empty';
    var going = doc.createElement('div'); going.className = 'calm-menu__going'; going.setAttribute('role', 'status');
    body.insertBefore(going, body.firstChild); body.insertBefore(back, body.firstChild);
    body.appendChild(empty);

    // search
    var field = null, head = null;
    if (m.hasAttribute('data-search')) {
      head = doc.createElement('div'); head.className = 'calm-menu__head';
      var w = doc.createElement('div'); w.className = 'calm-search';
      w.setAttribute('data-placeholder', m.getAttribute('data-search') || 'Find a place');
      w.setAttribute('data-voice-placeholder', m.getAttribute('data-voice-search') || 'Tap and say a place');
      head.appendChild(w); body.insertBefore(head, body.firstChild);
      field = searchField(w, search);
      field.input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); var f = visible()[0]; if (f) f.focus(); }
        if (e.key === 'Enter' && field.mode === 'keyboard') { var h = hits()[0]; if (h) { e.preventDefault(); h.click(); } }
        if (e.key === 'Backspace' && !field.input.value && m.hasAttribute('data-level')) { e.preventDefault(); closeLevel(); }
      });
    }
    var level = null, timer = 0;
    function items() { return [].slice.call(body.querySelectorAll(':scope > .calm-menu__item:not(.calm-menu__more):not(.calm-menu__back):not([data-pin-copy])')); }
    function visible() { return [].slice.call(body.querySelectorAll(':scope > .calm-menu__item')).filter(function (i) { return i.offsetParent !== null; }); }
    function hits() { return items().filter(function (i) { return i.hasAttribute('data-hit'); }).sort(function (a, b) { return a.__rank - b.__rank; }); }
    function openLevel(s) {
      cancelGoing(); if (field && field.input.value) { field.input.value = ''; search(''); }
      level = s; m.setAttribute('data-level', s.id); m.removeAttribute('data-level-out');
      s.items.forEach(function (it) { it.setAttribute('data-in-level', ''); });
      back.innerHTML = Calm.icon('chevron-left') + '<span class="calm-menu__label">' + esc(s.name) + '</span>';
      back.setAttribute('aria-label', 'Back from ' + s.name);
      reposition(); (s.items[0] || back).focus({ preventScroll: true });
      announce(s.name + ', ' + s.items.length + ' places');
    }
    function closeLevel() {
      if (!level) return; var s = level; level = null;
      m.removeAttribute('data-level'); m.setAttribute('data-level-out', '');
      setTimeout(function () { m.removeAttribute('data-level-out'); }, 260);
      s.items.forEach(function (it) { it.removeAttribute('data-in-level'); });
      reposition(); if (s.moreBtn) s.moreBtn.focus({ preventScroll: true });
    }
    function cancelGoing() { clearTimeout(timer); timer = 0; going.removeAttribute('data-show'); going.textContent = ''; }
    function search(text, how) {
      how = how || {};
      cancelGoing();
      var q = String(text || '').trim();
      if (level && q) { level.items.forEach(function (it) { it.removeAttribute('data-in-level'); }); level = null; m.removeAttribute('data-level'); }
      m.toggleAttribute('data-searching', !!q);
      var count = 0;
      items().forEach(function (it, i) {
        var lab = it.querySelector(':scope > .calm-menu__label'), m0 = q ? itemScore(it, q) : { sc: 0, by: '' }, sc = m0.sc;
        // found by another name: show which, so people learn the item's real name
        if (lab) lab.innerHTML = q && sc && !m0.by ? mark(it.__label, q) : esc(it.__label);
        var why = it.querySelector(':scope > .calm-menu__why');
        if (q && sc && m0.by) {
          if (!why) { why = doc.createElement('span'); why.className = 'calm-menu__why'; (lab || it).insertAdjacentElement('afterend', why); }
          why.innerHTML = mark(m0.by, q);
        } else if (why) why.remove();
        if (q && sc) { it.setAttribute('data-hit', ''); it.__rank = (5 - sc) * 100 + i; it.style.setProperty('--_rank', it.__rank); count++; }
        else { it.removeAttribute('data-hit'); it.style.removeProperty('--_rank'); }
      });
      if (q && !count) {
        var near = closest(items(), q, 3);
        empty.innerHTML = '<span>No place called “' + esc(q) + '”.</span>' +
          (near.length ? '<span class="calm-menu__near-title">Closest</span><div class="calm-menu__near">' + near.map(function (it, k) { return '<button type="button" class="calm-btn" data-variant="soft" data-size="sm" data-k="' + k + '">' + esc(it.__label) + '</button>'; }).join('') + '</div>' : '') +
          '<button type="button" class="calm-btn calm-menu__ask" data-variant="soft" data-size="sm">' + Calm.icon('audio-lines') + 'Ask instead</button>';
        [].forEach.call(empty.querySelectorAll('.calm-menu__near button'), function (b) { b.addEventListener('click', function () { near[+b.getAttribute('data-k')].click(); }); });
        empty.querySelector('.calm-menu__ask').addEventListener('click', function () { emit(m, 'ask', { text: q }); hide(m); });
        empty.setAttribute('data-show', '');
      } else empty.removeAttribute('data-show');
      if (q) announce(count ? count + (count === 1 ? ' place' : ' places') : 'No places match');
      // Spoken, and one clear answer: open it after a short pause you can cancel.
      if (how.final && how.voice && count && !m.hasAttribute('data-editing')) {
        var h = hits(), best = h[0], clear = h.length === 1 || itemScore(best, q).sc >= 3.5;
        if (clear) {
          going.innerHTML = '<span>Opening ' + esc(best.__label) + '</span><button type="button">Cancel</button>';
          going.querySelector('button').addEventListener('click', function () { cancelGoing(); best.focus(); });
          going.setAttribute('data-show', ''); going.style.setProperty('--_t', '1500ms');
          timer = setTimeout(function () { cancelGoing(); best.click(); }, 1500);
        }
      }
      reposition();
    }
    body.addEventListener('pointerdown', function (e) { if (timer && !going.contains(e.target)) cancelGoing(); });
    m.addEventListener('keydown', function (e) {
      var t = doc.activeElement;
      if (e.key === 'ArrowRight' && t && t.classList.contains('calm-menu__more')) { e.preventDefault(); t.click(); }
      if (e.key === 'ArrowLeft' && level && t && t.classList.contains('calm-menu__item')) { e.preventDefault(); closeLevel(); }
      // type to search: a letter on an item goes into the search box
      if (field && field.mode === 'keyboard' && t && t.classList.contains('calm-menu__item') && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) field.input.focus();
      if (timer && e.key !== 'Tab') cancelGoing();
    });
    m.addEventListener('toggle', function (e) {
      if (e.newState === 'open') return;
      cancelGoing();
      if (level) { level.items.forEach(function (it) { it.removeAttribute('data-in-level'); }); level = null; m.removeAttribute('data-level'); }
      if (field) { field.reset(); search(''); }
    });
    m.addEventListener('beforetoggle', function (e) { if (e.newState === 'open' && field) field.reset(); });
    // Pinned section: data-pins (calmness-pins.js)
    var nav = { body: body, sections: sections, items: items, openLevel: openLevel, closeLevel: closeLevel, level: function () { return level; }, reposition: reposition, field: field, head: head, top: toTop, changed: null, opened: null };
    if (m.hasAttribute('data-pins') && Calm.__pinMenu) Calm.__pinMenu(m, nav);
    /** Back to the first level with an empty search: where the menu rests. */
    function toTop() {
      cancelGoing();
      if (field && (field.input.value || m.hasAttribute('data-searching'))) { field.reset(); search(''); }
      if (level) { var inside = m.contains(doc.activeElement); closeLevel(); if (!inside && doc.activeElement) doc.activeElement.blur(); }
    }
    // As a sidebar the menu stays on screen, so it goes back to its first level once a place is opened. New-tab clicks leave it alone.
    m.addEventListener('click', function (e) {
      var it = e.target.closest && e.target.closest('.calm-menu__item');
      if (!it || it.hasAttribute('data-keep-open') || !m.hasAttribute('data-docked') || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var typed = field ? field.input.value : '';
      setTimeout(function () { if (nav.opened) nav.opened(); if (!m.hasAttribute('data-over') && (!field || field.input.value === typed)) toTop(); });
    });
    // The page you are on can be a level down: its "All…" row then says so.
    function markMore() {
      Object.keys(sections).forEach(function (id) {
        var s = sections[id]; if (!s.moreBtn) return;
        var at = s.items.filter(function (it) { return it.hasAttribute('data-overflow') && it.hasAttribute('aria-current'); })[0], tag = s.moreBtn.querySelector('.calm-menu__at'), text = at ? at.__label : '';
        if ((tag ? tag.textContent : '') === text) return;
        if (tag) tag.remove();
        s.moreBtn.toggleAttribute('data-here', !!at);
        if (at) { tag = doc.createElement('span'); tag.className = 'calm-menu__at'; tag.textContent = text; s.moreBtn.querySelector('.calm-menu__label').insertAdjacentElement('afterend', tag); }
      });
      if (nav.changed) nav.changed();
    }
    if (global.MutationObserver) new MutationObserver(markMore).observe(body, { attributes: true, attributeFilter: ['aria-current', 'href', 'data-calm-new'], subtree: true });
    markMore();
    // Docked: from data-dock-at pixels wide, the same menu is an always-visible sidebar (role navigation, no popover).
    var dockAt = +m.getAttribute('data-dock-at') || 0;
    if (dockAt && global.matchMedia) {
      var wide = global.matchMedia('(min-width: ' + dockAt + 'px)');
      var all = function () { return [].slice.call(m.querySelectorAll('.calm-menu__item')); };
      var invokers = function () { return m.id ? [].slice.call(doc.querySelectorAll('[popovertarget="' + m.id + '"]')) : []; };
      var setDock = function () {
        var on = wide.matches;
        if (on === m.hasAttribute('data-docked')) return;
        cancelGoing();
        if (on) {
          hide(m);
          m.__pop = m.getAttribute('popover'); m.removeAttribute('popover');
          m.__role = m.getAttribute('role'); m.setAttribute('role', 'navigation');
          if (!m.getAttribute('aria-label')) m.setAttribute('aria-label', 'All places');
          all().forEach(function (it) { if (it.getAttribute('role')) { it.__role = it.getAttribute('role'); it.removeAttribute('role'); } });
          invokers().forEach(function (b) { b.setAttribute('data-calm-docked-invoker', ''); });
          m.setAttribute('data-docked', ''); doc.documentElement.setAttribute('data-calm-docked', '');
          if (field) field.reset();
        } else {
          m.removeAttribute('data-docked'); doc.documentElement.removeAttribute('data-calm-docked');
          if (m.__pop != null) m.setAttribute('popover', m.__pop);
          if (m.__role) m.setAttribute('role', m.__role); else m.removeAttribute('role');
          all().forEach(function (it) { if (it.__role) it.setAttribute('role', it.__role); });
          invokers().forEach(function (b) { b.removeAttribute('data-calm-docked-invoker'); });
          if (level) closeLevel();
          if (field) { field.reset(); search(''); }
        }
        emit(m, 'dock', { docked: on });
      };
      wide.addEventListener ? wide.addEventListener('change', setDock) : wide.addListener(setDock);
      setDock();
      // Invokers drawn after the menu (a React re-render) are hidden too.
      m.__redock = function () { if (m.hasAttribute('data-docked')) invokers().forEach(function (b) { b.setAttribute('data-calm-docked-invoker', ''); }); };
    }
    if (Calm.__sideMenu) Calm.__sideMenu(m, nav);
    // Drawn-open examples can start with a query: data-query="gro".
    if (field && m.getAttribute('data-query')) { field.input.value = m.getAttribute('data-query'); search(field.input.value); }
  }

  // ---------- smart dropdown ----------
  function initCombo(sel) {
    if (sel.__calmCombo || !once(sel, 'combo')) return sel.__calmCombo;
    var creatable = sel.getAttribute('data-calm-combo') === 'create', id = 'calm-combo-' + (++uid);
    var label = sel.closest('label') || (sel.id && doc.querySelector('label[for="' + sel.id + '"]'));
    var labelText = sel.getAttribute('aria-label') || (label ? (label.querySelector('.calm-field__label') || label).textContent.trim() : '') || 'Choose';
    var ctl = doc.createElement('span'); ctl.className = 'calm-field__control calm-combo';
    ctl.innerHTML = '<span class="calm-combo__lead calm-field__affix"></span><input id="' + id + '" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="' + id + '-list" aria-haspopup="listbox" autocomplete="off" spellcheck="false"><button type="button" class="calm-combo__toggle" tabindex="-1" aria-label="Show options" title="Show options">' + Calm.icon('chevron-down') + '</button>';
    sel.parentNode.insertBefore(ctl, sel);
    sel.hidden = true; sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    var input = ctl.querySelector('input'), lead = ctl.querySelector('.calm-combo__lead'), toggle = ctl.querySelector('.calm-combo__toggle');
    if (sel.getAttribute('aria-label')) input.setAttribute('aria-label', sel.getAttribute('aria-label'));
    if (label && label.getAttribute('for') === sel.id) label.setAttribute('for', id);
    if (sel.disabled) input.disabled = true;
    if (sel.required) input.setAttribute('aria-required', 'true');
    input.placeholder = sel.getAttribute('data-placeholder') || (creatable ? 'Search or add' : 'Search');

    var list = doc.createElement('div'); list.className = 'calm-combo__list'; list.id = id + '-list'; list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', labelText);
    var live = doc.createElement('div'); live.className = 'calm-sr-only'; live.setAttribute('aria-live', 'polite');
    var pop = doc.createElement('div'); pop.className = 'calm-combo__pop'; pop.setAttribute('popover', 'manual');
    pop.appendChild(list); pop.appendChild(live);
    (label && label.contains(sel) ? label : ctl).insertAdjacentElement('afterend', pop);
    var sheet = null, sheetSearch = null, active = null, opts = [], createRow = null, emptyRow = null, query = '', sheetOpen = false;

    function model() {
      var out = [];
      [].forEach.call(sel.options, function (o) {
        if (o.value === '' && !o.textContent.trim()) return;
        if (o.value === '' && o.hasAttribute('data-placeholder')) return;
        out.push({ value: o.value, label: o.textContent.trim(), icon: o.getAttribute('data-icon'), hint: o.getAttribute('data-hint'),
          group: o.parentNode.tagName === 'OPTGROUP' ? o.parentNode.label : '', disabled: o.disabled });
      });
      return out;
    }
    function render() {
      var m = model(), g = null, html = '';
      m.forEach(function (o, i) {
        if (o.group !== g) { g = o.group; if (g) html += '<div class="calm-combo__group" role="presentation">' + esc(g) + '</div>'; }
        html += '<div class="calm-combo__opt" role="option" id="' + id + '-o' + i + '" data-i="' + i + '" aria-selected="' + (o.value === sel.value) + '"' + (o.disabled ? ' aria-disabled="true"' : '') + '>' +
          (o.icon ? Calm.icon(o.icon) : '') + '<span class="calm-combo__text"><span class="calm-combo__label">' + esc(o.label) + '</span>' + (o.hint ? '<span class="calm-combo__hint">' + esc(o.hint) + '</span>' : '') + '</span></div>';
      });
      html += '<div class="calm-combo__empty" hidden>No match</div>';
      if (creatable) html += '<div class="calm-combo__opt" role="option" id="' + id + '-add" data-create hidden aria-selected="false"></div>';
      list.innerHTML = html;
      opts = m;
      createRow = list.querySelector('[data-create]'); emptyRow = list.querySelector('.calm-combo__empty');
      show();
    }
    function selected() { for (var i = 0; i < opts.length; i++) if (opts[i].value === sel.value) return opts[i]; return null; }
    function show() {
      var s = selected();
      if (!ctl.contains(doc.activeElement) || !ctl.hasAttribute('data-open')) input.value = s ? s.label : '';
      lead.innerHTML = s && s.icon ? Calm.icon(s.icon) : '';
    }
    function rows() { // in display order: ranked matches, then Add last
      return [].slice.call(list.querySelectorAll('.calm-combo__opt')).filter(function (r) { return !r.hidden && r.getAttribute('aria-disabled') !== 'true'; })
        .sort(function (a, b) { return (a.hasAttribute('data-create') ? 1 : 0) - (b.hasAttribute('data-create') ? 1 : 0) || (+a.style.getPropertyValue('--_rank') || 0) - (+b.style.getPropertyValue('--_rank') || 0); }); }
    function setActive(r) {
      if (active) active.removeAttribute('data-active');
      active = r || null;
      if (active) { active.setAttribute('data-active', ''); input.setAttribute('aria-activedescendant', active.id); active.scrollIntoView({ block: 'nearest' }); }
      else input.removeAttribute('aria-activedescendant');
    }
    function filter(q, how) {
      query = String(q || '').trim(); how = how || {};
      list.toggleAttribute('data-searching', !!query);
      var count = 0, exact = null;
      [].forEach.call(list.querySelectorAll('.calm-combo__opt:not([data-create])'), function (r) {
        var o = opts[+r.getAttribute('data-i')], sc = query ? score(o.label, query) : 1;
        r.hidden = !sc;
        r.querySelector('.calm-combo__label').innerHTML = query && sc ? mark(o.label, query) : esc(o.label);
        if (query && sc) { r.style.setProperty('--_rank', (5 - sc) * 1000 + +r.getAttribute('data-i')); count++; if (sc === 4) exact = r; }
        else r.style.removeProperty('--_rank');
      });
      if (createRow) {
        var canAdd = !!query && !exact;
        createRow.hidden = !canAdd; createRow.removeAttribute('data-failed'); createRow.removeAttribute('data-busy');
        if (canAdd) createRow.innerHTML = Calm.icon('plus') + '<span class="calm-combo__text"><span>Add “' + esc(clean(query)) + '”</span></span>';
      }
      emptyRow.hidden = !(query && !count && !creatable);
      live.textContent = query ? (count ? count + (count === 1 ? ' option' : ' options') : 'No match') + (createRow && !createRow.hidden ? '. Add ' + clean(query) + ' is available' : '') : '';
      var r = rows(); setActive(query ? r[0] : (list.querySelector('[aria-selected="true"]:not([hidden])') || r[0]));
      // Spoken: an exact name picks it. Voice never adds anything new: that waits for a tap.
      if (how.final && how.voice && exact) setTimeout(function () { choose(exact); }, 450);
    }
    function clean(s) { return String(s).trim().replace(/\s+/g, ' '); }
    function slug(s) { return norm(s).replace(/ /g, '-') || 'item'; }
    function commit(value, created) {
      sel.value = value;
      [].forEach.call(list.querySelectorAll('.calm-combo__opt'), function (r) { r.setAttribute('aria-selected', String(!r.hasAttribute('data-create') && opts[+r.getAttribute('data-i')] && opts[+r.getAttribute('data-i')].value === value)); });
      close(false);
      show();
      var s = selected();
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      emit(sel, 'pick', { value: value, label: s ? s.label : value, created: !!created });
      announce((created ? 'Added ' : '') + (s ? s.label : value));
    }
    function create(text) {
      var labelNew = clean(text); if (!labelNew || createRow.hasAttribute('data-busy')) return;
      var pending = null;
      var ev = emit(sel, 'create', { label: labelNew, value: slug(labelNew), waitUntil: function (p) { pending = p; } }, true);
      if (ev.defaultPrevented) return;
      createRow.setAttribute('data-busy', ''); createRow.innerHTML = Calm.icon('loader') + '<span class="calm-combo__text"><span>Adding “' + esc(labelNew) + '”…</span></span>';
      Promise.resolve(pending).then(function (res) {
        var value = typeof res === 'string' ? res : (res && res.value) || slug(labelNew);
        var lab = (res && typeof res === 'object' && res.label) || labelNew;
        if (![].some.call(sel.options, function (o) { return o.value === value; })) {
          var o = new Option(lab, value);
          var grp = res && typeof res === 'object' && res.group && [].filter.call(sel.querySelectorAll('optgroup'), function (g) { return g.label === res.group; })[0];
          (grp || sel).appendChild(o);
        }
        render(); commit(value, true);
      }, function () {
        createRow.removeAttribute('data-busy'); createRow.setAttribute('data-failed', '');
        createRow.innerHTML = Calm.icon('circle-alert') + '<span class="calm-combo__text"><span>Couldn’t add “' + esc(labelNew) + '”. Tap to try again.</span></span>';
      });
    }
    function choose(r) {
      if (!r) return;
      if (r.hasAttribute('data-create')) { create(query); return; }
      commit(opts[+r.getAttribute('data-i')].value, false);
    }
    // Desktop and iPad: a list under the field. Phone: a bottom sheet with a voice-first search.
    function useSheet() { return mm('(pointer: coarse) and (max-width: 640px)') || (!!ctl.closest('[data-calm-input="voice"]') && mm('(max-width: 640px)')); }
    function place() {
      var r = ctl.getBoundingClientRect(), vh = global.innerHeight, below = vh - r.bottom - 12, above = r.top - 12;
      var up = below < 220 && above > below, maxh = Math.min(340, up ? above : below);
      pop.style.setProperty('--_w', Math.max(r.width, 220) + 'px'); pop.style.setProperty('--_left', Math.min(r.left, global.innerWidth - Math.max(r.width, 220) - 8) + 'px');
      pop.style.setProperty('--_maxh', maxh + 'px');
      pop.style.setProperty('--_top', (up ? r.top - 6 - Math.min(maxh, pop.scrollHeight) : r.bottom + 6) + 'px');
    }
    function open() {
      if (input.disabled) return;
      if (useSheet()) { openSheet(); return; }
      if (ctl.hasAttribute('data-open')) return;
      ctl.setAttribute('data-open', ''); input.setAttribute('aria-expanded', 'true');
      if (pop.parentNode !== list.parentNode || list.parentNode !== pop) pop.insertBefore(list, live);
      try { pop.showPopover(); } catch (e) {}
      filter(''); place();
      global.addEventListener('resize', place); doc.addEventListener('scroll', place, true);
    }
    function close(revert) {
      if (sheetOpen) { sheetOpen = false; if (sheetSearch) sheetSearch.end(); sheet.close(); }
      if (!ctl.hasAttribute('data-open')) { if (revert !== false) show(); return; }
      ctl.removeAttribute('data-open'); input.setAttribute('aria-expanded', 'false'); setActive(null);
      try { pop.hidePopover(); } catch (e) {}
      global.removeEventListener('resize', place); doc.removeEventListener('scroll', place, true);
      if (revert !== false) { query = ''; show(); }
    }
    function openSheet() {
      if (!sheet) {
        sheet = doc.createElement('dialog'); sheet.className = 'calm-dialog calm-sheet calm-combo__sheet';
        sheet.setAttribute('aria-label', labelText);
        sheet.innerHTML = '<div class="calm-dialog__inner"><div class="calm-combo__sheet-head"><span class="calm-dialog__title">' + esc(labelText) + '</span>' +
          '<button type="button" class="calm-btn" data-variant="ghost" data-icon-only aria-label="Close" title="Close">' + Calm.icon('x') + '</button></div><div class="calm-search"></div></div>';
        pop.insertAdjacentElement('afterend', sheet);
        var w = sheet.querySelector('.calm-search');
        w.setAttribute('data-placeholder', creatable ? 'Search or add' : 'Search'); w.setAttribute('data-voice-placeholder', 'Tap and say it, or type');
        w.setAttribute('data-label', 'Search ' + labelText.toLowerCase());
        sheetSearch = searchField(w, function (t, how) { filter(t, how); });
        sheetSearch.input.setAttribute('role', 'combobox'); sheetSearch.input.setAttribute('aria-controls', list.id); sheetSearch.input.setAttribute('aria-expanded', 'true');
        sheetSearch.input.addEventListener('keydown', keys);
        sheet.querySelector('.calm-combo__sheet-head button').addEventListener('click', function () { close(); });
        sheet.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
        sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
      }
      sheet.querySelector('.calm-dialog__inner').appendChild(list); sheet.querySelector('.calm-dialog__inner').appendChild(live);
      sheetOpen = true; sheet.showModal(); sheetSearch.reset(); filter('');
      // Tapping the field is the gesture: on a voice-first phone, start listening straight away.
      if (sheetSearch.mode === 'voice') sheetSearch.listen();
    }
    function keys(e) {
      var r = rows(), i = r.indexOf(active);
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!ctl.hasAttribute('data-open') && !sheetOpen) { open(); return; } setActive(r[Math.min(i + 1, r.length - 1)]); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(r[Math.max(i - 1, 0)]); }
      else if (e.key === 'Enter') { if (ctl.hasAttribute('data-open') || sheetOpen) { e.preventDefault(); choose(active); } }
      else if (e.key === 'Escape') { if (ctl.hasAttribute('data-open')) { e.preventDefault(); e.stopPropagation(); close(); } }
      else if (e.key === 'Tab') close();
    }
    input.addEventListener('keydown', keys);
    input.addEventListener('input', function () { if (!ctl.hasAttribute('data-open')) open(); filter(input.value); });
    input.addEventListener('click', function () { if (useSheet()) openSheet(); else if (ctl.hasAttribute('data-open')) close(); else { open(); input.select(); } });
    input.addEventListener('focus', function () { ctl.toggleAttribute('data-sheet-mode', useSheet()); input.readOnly = useSheet(); });
    toggle.addEventListener('click', function () { if (ctl.hasAttribute('data-open')) close(); else { input.focus(); open(); } });
    ctl.addEventListener('click', function (e) { if (e.target === ctl || e.target === lead) input.click(); });
    list.addEventListener('pointerdown', function (e) { if (!sheetOpen) e.preventDefault(); });
    list.addEventListener('click', function (e) { var r = e.target.closest('.calm-combo__opt'); if (r && r.getAttribute('aria-disabled') !== 'true') choose(r); });
    list.addEventListener('pointermove', function (e) { var r = e.target.closest('.calm-combo__opt'); if (r && r !== active && !r.hidden) setActive(r); });
    doc.addEventListener('pointerdown', function (e) { if (ctl.hasAttribute('data-open') && !ctl.contains(e.target) && !pop.contains(e.target)) close(); });
    input.addEventListener('blur', function () { setTimeout(function () { if (ctl.hasAttribute('data-open') && !ctl.contains(doc.activeElement) && !pop.contains(doc.activeElement)) close(); }, 0); });
    sel.addEventListener('change', function (e) { if (e.isTrusted === false && !ctl.hasAttribute('data-open')) show(); });
    render();

    var api = {
      get value() { return sel.value; },
      set value(v) { sel.value = v; render(); },
      open: open, close: function () { close(); },
      refresh: render,
      add: function (lab, value) { var v = value || slug(lab); sel.appendChild(new Option(lab, v)); render(); return v; }
    };
    sel.__calmCombo = api;
    return api;
  }

  // ---------- "not opened yet": data-calm-new="feature-id" ----------
  // A dot on anything not opened yet. The menu's button and a section's "All…" row show a dot when something inside is new.
  // Opening it clears the dot and fires calm:seen { id, label }; the app remembers it (CALMness keeps nothing).
  var NEW_DESC = 'Not opened yet';
  function refreshNew() {
    [].forEach.call(doc.querySelectorAll('.calm-menu'), function (m) {
      var any = !!m.querySelector('.calm-menu__item[data-calm-new]');
      if (m.id) [].forEach.call(doc.querySelectorAll('[popovertarget="' + m.id + '"]'), function (b) { b.toggleAttribute('data-has-new', any); });
      [].forEach.call(m.querySelectorAll('.calm-menu__more[data-section]'), function (more) {
        more.toggleAttribute('data-has-new', !!m.querySelector('.calm-menu__item[data-section="' + more.getAttribute('data-section') + '"][data-overflow][data-calm-new]'));
      });
      if (m.__redock) m.__redock();
    });
    [].forEach.call(doc.querySelectorAll('[data-calm-new]'), function (el) { if (!el.getAttribute('aria-description')) el.setAttribute('aria-description', NEW_DESC); });
    [].forEach.call(doc.querySelectorAll('[aria-description="' + NEW_DESC + '"]:not([data-calm-new])'), function (el) { el.removeAttribute('aria-description'); });
  }
  var newQueued = false;
  function queueNew() { if (newQueued) return; newQueued = true; (global.requestAnimationFrame || setTimeout)(function () { newQueued = false; refreshNew(); }); }
  function seenId(el) { return el.getAttribute('data-calm-new') || el.id || el.getAttribute('href') || ''; }
  function markSeen(el) {
    if (!el.hasAttribute('data-calm-new')) return;
    var id = seenId(el), label = el.__label || (el.textContent || '').trim();
    el.removeAttribute('data-calm-new'); queueNew();
    emit(el, 'seen', { id: id, label: label });
  }
  if (doc) {
    doc.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('[data-calm-new]'); if (el && !el.closest('[data-editing]')) markSeen(el); }, true);
    if (global.MutationObserver) new MutationObserver(queueNew).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-calm-new'], subtree: true });
  }
  // Calm.seen('recurring') — reached another way (Ask, a link): clear every dot for it.
  Calm.seen = function (id) { [].forEach.call(doc.querySelectorAll('[data-calm-new]'), function (el) { if (seenId(el) === id) markSeen(el); }); };

  // ---------- suggestions: <div class="calm-suggest"> with a few buttons, each with "not now" ----------
  // calm:suggest { id, text, feature } when one is opened; calm:dismiss { id, feature } when one is waved away.
  function suggestItem(host, s) {
    var wrap = doc.createElement('span'); wrap.className = 'calm-suggest__item';
    var go = s.el || doc.createElement('button');
    go.type = 'button'; go.className = 'calm-suggest__go';
    if (!s.el) { go.innerHTML = (s.icon ? Calm.icon(s.icon) : ''); go.appendChild(doc.createTextNode(s.text)); }
    var id = s.id || go.getAttribute('data-id') || go.textContent.trim(), feature = s.feature || go.getAttribute('data-feature') || '';
    var text = go.textContent.trim();
    go.setAttribute('data-id', id); if (feature) go.setAttribute('data-feature', feature);
    wrap.appendChild(go);
    if (!host.hasAttribute('data-no-dismiss')) {
      var x = doc.createElement('button'); x.type = 'button'; x.className = 'calm-suggest__x';
      x.setAttribute('aria-label', 'Not now: ' + text); x.setAttribute('data-calm-tip', 'Not now'); x.innerHTML = Calm.icon('x');
      x.addEventListener('click', function () {
        emit(host, 'dismiss', { id: id, feature: feature });
        wrap.setAttribute('data-leaving', '');
        setTimeout(function () { wrap.remove(); host.toggleAttribute('data-empty', !host.querySelector('.calm-suggest__item')); }, Calm.reduced && Calm.reduced.matches ? 0 : 200);
      });
      wrap.appendChild(x);
    }
    go.addEventListener('click', function () { emit(host, 'suggest', { id: id, text: text, feature: feature }); });
    return wrap;
  }
  function initSuggest(host) {
    if (!once(host, 'suggest')) return;
    if (!host.getAttribute('role')) host.setAttribute('role', 'group');
    if (!host.getAttribute('aria-label')) host.setAttribute('aria-label', host.getAttribute('data-label') || 'Suggestions');
    [].slice.call(host.children).forEach(function (b) {
      if (b.tagName !== 'BUTTON') return;
      var w = suggestItem(host, { el: b }); host.appendChild(w);
    });
    host.toggleAttribute('data-empty', !host.querySelector('.calm-suggest__item'));
  }
  var DAY = 864e5;
  function when(t) { return typeof t === 'number' ? t : t ? Date.parse(t) : 0; }
  Calm.suggest = {
    // Fill a .calm-suggest with [{ id, text, feature?, icon? }] (replaces what is there).
    render: function (host, list) {
      host = typeof host === 'string' ? doc.querySelector(host) : host; if (!host) return;
      once(host, 'suggest');
      if (!host.getAttribute('role')) host.setAttribute('role', 'group');
      if (!host.getAttribute('aria-label')) host.setAttribute('aria-label', host.getAttribute('data-label') || 'Suggestions');
      host.innerHTML = '';
      (list || []).forEach(function (s) { host.appendChild(suggestItem(host, s)); });
      host.toggleAttribute('data-empty', !(list || []).length);
      if (Calm.init) Calm.init(host);
    },
    // Order candidates: relevant now first, then less familiar. Pure: history is { opened: { feature: n }, dismissed: { id: { count, last } } }.
    // A dismissal hides a suggestion for coolDays (30); giveUp (3) dismissals hide it for good. One per feature.
    rank: function (candidates, history, o) {
      o = Object.assign({ max: 3, now: Date.now(), coolDays: 30, giveUp: 3, weight: 0.7 }, o || {});
      history = history || {}; var opened = history.opened || {}, dismissed = history.dismissed || {}, used = {};
      return (candidates || []).filter(function (c) {
        var d = dismissed[c.id]; if (!d) return true;
        return (d.count || 0) < o.giveUp && o.now - when(d.last) >= o.coolDays * DAY;
      }).map(function (c) {
        var rel = c.relevance == null ? 0.5 : Math.max(0, Math.min(1, c.relevance));
        var novelty = 1 / (1 + (opened[c.feature || c.id] || 0));
        return Object.assign({}, c, { score: Math.round((o.weight * rel + (1 - o.weight) * novelty) * 1000) / 1000 });
      }).sort(function (a, b) { return b.score - a.score; }).filter(function (c) {
        var f = c.feature || c.id; if (used[f]) return false; used[f] = true; return true;
      }).slice(0, o.max);
    },
    // History helpers that return a new history (nothing is stored by CALMness).
    opened: function (history, feature) { var h = JSON.parse(JSON.stringify(history || {})); h.opened = h.opened || {}; h.opened[feature] = (h.opened[feature] || 0) + 1; return h; },
    dismissed: function (history, id, now) { var h = JSON.parse(JSON.stringify(history || {})); h.dismissed = h.dismissed || {}; var d = h.dismissed[id] || { count: 0 }; h.dismissed[id] = { count: d.count + 1, last: now || Date.now() }; return h; }
  };

  function init(root) {
    $$(root, '.calm-menu[data-search], .calm-menu[data-section-max], .calm-menu[data-dock-at]').forEach(initNavMenu);
    $$(root, '.calm-suggest').forEach(initSuggest);
    refreshNew();
    $$(root, 'select[data-calm-combo]').forEach(initCombo);
    $$(root, '.calm-search[data-standalone]').forEach(function (w) {
      if (!once(w, 'search')) return;
      searchField(w, function (t, how) { emit(w, 'search', { text: t, final: !!how.final, voice: !!how.voice }); });
    });
  }
  Calm.combo = function (el) { el = typeof el === 'string' ? doc.querySelector(el) : el; return el ? initCombo(el) : null; };
  Calm.use(init);
})(typeof window !== 'undefined' ? window : this);
