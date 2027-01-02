/* CALMness behaviours — dependency-free, framework-agnostic.
   Everything is driven by classes and data attributes, so plain HTML, the Pi kiosk
   and React all share it. Auto-initialises on DOMContentLoaded and watches for new nodes.
   Icons: Lucide (ISC licence) — https://lucide.dev */
(function (global) {
  'use strict';
  /*@@ICONS@@*/
  var doc = global.document;
  var reduced = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: function () {} };
  var DONE = '__calm';
  var listeners = [];

  // Anything inside [data-calm-managed] belongs to a framework (e.g. @calmness/react): calmness.js never touches it.
  function managed(el) { return !!(el.closest && el.closest('[data-calm-managed]')); }
  function $$(root, sel) {
    var out = []; if (root.matches && root.matches(sel)) out.push(root);
    return out.concat([].slice.call(root.querySelectorAll ? root.querySelectorAll(sel) : [])).filter(function (el) { return !managed(el); });
  }
  function once(el, key) { el[DONE] = el[DONE] || {}; if (el[DONE][key]) return false; el[DONE][key] = true; return true; }
  function emit(el, name, detail) { el.dispatchEvent(new CustomEvent('calm:' + name, { bubbles: true, detail: detail })); }

  // ---------- icons ----------
  function icon(name, extra) {
    var body = ICONS[name]; if (!body) return '';
    return '<svg class="calm-icon' + (extra ? ' ' + extra : '') + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }
  function initIcons(root) {
    $$(root, '[data-icon]').forEach(function (el) {
      // Only placeholders become icons; an <option data-icon> (smart dropdown) keeps its text.
      if (el.tagName === 'svg' || el.tagName === 'OPTION' || el.tagName === 'SELECT' || !once(el, 'icon')) return;
      var html = icon(el.getAttribute('data-icon'), el.getAttribute('class') || '');
      if (el.getAttribute('style')) html = html.replace('<svg ', '<svg style="' + el.getAttribute('style').replace(/"/g, '&quot;') + '" ');
      el.outerHTML = html;
    });
  }

  // ---------- sliding indicator (segmented + tabs + nav) ----------
  function moveInk(container, active, ink) {
    if (!active || !ink) return;
    var c = container.getBoundingClientRect(), a = active.getBoundingClientRect();
    ink.style.setProperty('--_x', (a.left - c.left + container.scrollLeft) + 'px');
    ink.style.setProperty('--_w', a.width + 'px');
  }
  function initSeg(root) {
    $$(root, '.calm-seg').forEach(function (seg) {
      if (!once(seg, 'seg')) return;
      var thumb = seg.querySelector('.calm-seg__thumb');
      if (!thumb) { thumb = doc.createElement('span'); thumb.className = 'calm-seg__thumb'; seg.prepend(thumb); }
      var opts = [].slice.call(seg.querySelectorAll('.calm-seg__opt'));
      function sync() { moveInk(seg, seg.querySelector('[aria-pressed="true"]') || opts[0], thumb); }
      opts.forEach(function (o) {
        o.addEventListener('click', function () {
          opts.forEach(function (x) { x.setAttribute('aria-pressed', String(x === o)); });
          sync(); emit(seg, 'change', { value: o.value || o.textContent.trim() });
        });
      });
      thumb.style.transition = 'none'; sync(); thumb.offsetWidth; thumb.style.transition = '';
      new ResizeObserver(sync).observe(seg);
    });
  }
  function initTabs(root) {
    $$(root, '.calm-tabs').forEach(function (tabs) {
      if (!once(tabs, 'tabs')) return;
      var list = tabs.querySelector('.calm-tabs__list');
      var ink = list.querySelector('.calm-tabs__ink');
      if (!ink) { ink = doc.createElement('span'); ink.className = 'calm-tabs__ink'; list.appendChild(ink); }
      var tabEls = [].slice.call(list.querySelectorAll('.calm-tabs__tab'));
      function select(t, focus) {
        tabEls.forEach(function (x) {
          var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
          var p = doc.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on;
        });
        if (focus) t.focus();
        moveInk(list, t, ink); emit(tabs, 'change', { tab: t.id });
      }
      tabEls.forEach(function (t, i) {
        t.setAttribute('role', 'tab');
        t.addEventListener('click', function () { select(t); });
        t.addEventListener('keydown', function (e) {
          var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (d) { e.preventDefault(); select(tabEls[(i + d + tabEls.length) % tabEls.length], true); }
        });
      });
      list.setAttribute('role', 'tablist');
      ink.style.transition = 'none';
      select(list.querySelector('[aria-selected="true"]') || tabEls[0]);
      ink.offsetWidth; ink.style.transition = '';
      new ResizeObserver(function () { moveInk(list, list.querySelector('[aria-selected="true"]'), ink); }).observe(list);
    });
  }

  // ---------- fields, slider, stepper ----------
  var fieldId = 0;
  function initFields(root) {
    // The label alone names the control; the hint and the error describe it, and an error marks it invalid.
    $$(root, '.calm-field').forEach(function (f) {
      if (!once(f, 'field')) return;
      function link() {
        var c = f.querySelector(':scope > .calm-field__control > :is(input, select, textarea)'), label = f.querySelector(':scope > .calm-field__label');
        if (!c || c.closest('.calm-combo')) return;
        var id = function (el) { return el.id || (el.id = 'calm-f' + (++fieldId)); };
        if (label && f.tagName === 'LABEL' && !c.hasAttribute('aria-label') && !c.hasAttribute('aria-labelledby')) c.setAttribute('aria-labelledby', id(label));
        var notes = [].slice.call(f.querySelectorAll(':scope > .calm-field__hint, :scope > .calm-field__error')).map(id);
        var own = (c.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && !/^calm-f\d/.test(x) && notes.indexOf(x) < 0; });
        var all = own.concat(notes).join(' ');
        if (all !== (c.getAttribute('aria-describedby') || '')) { if (all) c.setAttribute('aria-describedby', all); else c.removeAttribute('aria-describedby'); }
        if (f.hasAttribute('data-invalid')) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid');
        var err = f.querySelector(':scope > .calm-field__error'); if (err && !err.hasAttribute('role')) err.setAttribute('role', 'alert');
      }
      link();
      new MutationObserver(link).observe(f, { attributes: true, attributeFilter: ['data-invalid'], childList: true });
    });
    $$(root, '.calm-slider').forEach(function (s) {
      var i = s.querySelector('input[type="range"]'); if (!i || !once(s, 'slider')) return;
      var out = s.querySelector('.calm-slider__value');
      function show() {
        var lo = +i.min || 0, hi = i.max === '' ? 100 : +i.max, text = (s.dataset.prefix || '') + i.value + (s.dataset.suffix || '');
        i.style.setProperty('--_p', (hi > lo ? (i.value - lo) / (hi - lo) * 100 : 0) + '%');
        if (out) out.textContent = text; i.setAttribute('aria-valuetext', text);
      }
      show(); i.addEventListener('input', show); i.addEventListener('calm:sync', show); // after setting value from code
      i.addEventListener('change', function () { emit(s, 'change', { value: +i.value }); });
    });
    $$(root, '.calm-stepper').forEach(function (s) {
      var i = s.querySelector('input'); if (!i || !once(s, 'stepper')) return;
      var name = s.dataset.name || i.getAttribute('aria-label') || 'number';
      if (!i.hasAttribute('aria-label') && !i.labels.length) i.setAttribute('aria-label', name);
      function make(what, ic) { var b = doc.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', what + ' ' + name); b.innerHTML = icon(ic); return b; }
      var less = make('Less', 'minus'), more = make('More', 'plus');
      s.prepend(less); s.append(more);
      function ends() { var v = +i.value; less.disabled = i.disabled || (i.min !== '' && v <= +i.min); more.disabled = i.disabled || (i.max !== '' && v >= +i.max); }
      function changed() { ends(); emit(s, 'change', { value: +i.value }); }
      function step(up) { if (up) i.stepUp(); else i.stepDown(); i.dispatchEvent(new Event('input', { bubbles: true })); changed(); }
      less.addEventListener('click', function () { step(false); }); more.addEventListener('click', function () { step(true); });
      i.addEventListener('change', function () {
        var v = i.value === '' ? +i.min || 0 : +i.value; if (i.min !== '') v = Math.max(+i.min, v); if (i.max !== '') v = Math.min(+i.max, v);
        i.value = v; changed();
      });
      i.addEventListener('input', ends); ends();
    });
  }

  // ---------- switch & device tile ----------
  function initToggles(root) {
    $$(root, '.calm-switch__track').forEach(function (t) {
      if (!once(t, 'switch')) return;
      t.setAttribute('role', 'switch');
      if (!t.hasAttribute('aria-checked')) t.setAttribute('aria-checked', 'false');
      t.addEventListener('click', function () {
        var on = t.getAttribute('aria-checked') !== 'true'; t.setAttribute('aria-checked', String(on)); emit(t, 'change', { checked: on });
      });
    });
    $$(root, '.calm-tile').forEach(function (t) {
      if (!once(t, 'tile')) return;
      if (!t.hasAttribute('aria-pressed')) t.setAttribute('aria-pressed', 'false');
      t.addEventListener('pointerdown', function (e) {
        var r = t.getBoundingClientRect();
        t.style.setProperty('--_x', (e.clientX - r.left) + 'px'); t.style.setProperty('--_y', (e.clientY - r.top) + 'px');
      });
      t.addEventListener('click', function () {
        var on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', String(on));
        var s = t.querySelector('.calm-tile__state'); if (s && s.dataset.on) s.textContent = on ? s.dataset.on : s.dataset.off;
        emit(t, 'change', { on: on });
      });
    });
  }

  // ---------- in-view: reveals, counters, rings, bars ----------
  var io = global.IntersectionObserver ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); play(e.target); });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 }) : null;

  function play(el) {
    if (el.classList.contains('calm-reveal')) el.setAttribute('data-in', '');
    if (el.hasAttribute('data-calm-count')) countUp(el);
    if (el.classList.contains('calm-bar')) { var f = el.querySelector('.calm-bar__fill'); if (f) f.style.setProperty('--_v', Math.min(1, +el.dataset.value || 0)); }
    if (el.classList.contains('calm-ring')) { var c = el.querySelector('.calm-ring__value'); if (c) c.style.strokeDashoffset = c.dataset.target; }
  }
  function fmt(el, n) {
    var dp = +(el.dataset.decimals || 0);
    var s = Number(n).toLocaleString('en-AU', { minimumFractionDigits: dp, maximumFractionDigits: dp });
    return (el.dataset.prefix || '') + s + (el.dataset.suffix || '');
  }
  function countUp(el) {
    var target = +el.getAttribute('data-calm-count');
    if (reduced.matches) { el.textContent = fmt(el, target); return; }
    var start = performance.now(), dur = 900;
    (function step(now) {
      var t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(el, target * e);
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }
  function initInView(root) {
    $$(root, '[data-stagger]').forEach(function (p) {
      [].slice.call(p.children).forEach(function (c, i) { c.style.setProperty('--_i', i); });
    });
    $$(root, '.calm-ring').forEach(function (r) {
      if (!once(r, 'ring')) return;
      var size = +(r.dataset.size || 96), stroke = +(r.dataset.stroke || 8), v = Math.max(0, Math.min(1, +r.dataset.value || 0));
      var rad = (size - stroke) / 2, len = 2 * Math.PI * rad;
      var label = r.innerHTML;
      r.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" fill="none" stroke-width="' + stroke + '">' +
        '<circle class="calm-ring__track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + rad + '"/>' +
        '<circle class="calm-ring__value" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + rad + '" stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '" data-target="' + len * (1 - v) + '"/></svg>' +
        '<div class="calm-ring__label">' + label + '</div>';
    });
    $$(root, '.calm-reveal, [data-calm-count], .calm-bar, .calm-ring').forEach(function (el) {
      if (!once(el, 'view')) return;
      if (el.hasAttribute('data-calm-count')) el.textContent = fmt(el, 0);
      if (io && !reduced.matches) io.observe(el); else play(el);
    });
  }

  // ---------- carousel ----------
  function initCarousels(root) {
    $$(root, '.calm-carousel').forEach(function (car) {
      if (!once(car, 'carousel')) return;
      var track = car.querySelector('.calm-carousel__track');
      var slides = [].slice.call(track.children);
      var dots = car.querySelector('.calm-carousel__dots');
      var current = 0, timer = null, paused = false;
      if (dots) {
        dots.innerHTML = '';
        slides.forEach(function (s, i) {
          var b = doc.createElement('button'); b.type = 'button'; b.className = 'calm-carousel__dot';
          b.setAttribute('aria-label', 'Slide ' + (i + 1)); b.addEventListener('click', function () { go(i); }); dots.appendChild(b);
        });
      }
      function mark(i) {
        current = i;
        if (dots) [].slice.call(dots.children).forEach(function (d, j) { d.setAttribute('aria-current', String(i === j)); });
        emit(car, 'change', { index: i });
      }
      function go(i) {
        i = (i + slides.length) % slides.length;
        track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft - 2, behavior: reduced.matches ? 'auto' : 'smooth' });
        mark(i);
      }
      var obs = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > 0.6) mark(slides.indexOf(e.target)); });
      }, { root: track, threshold: [0.6] });
      slides.forEach(function (s) { obs.observe(s); });
      var prev = car.querySelector('[data-calm-prev]'), next = car.querySelector('[data-calm-next]');
      if (prev) prev.addEventListener('click', function () { go(current - 1); });
      if (next) next.addEventListener('click', function () { go(current + 1); });
      track.tabIndex = 0;
      track.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
      });
      var ms = +car.dataset.autoplay;
      function tick() { if (!paused && !reduced.matches && !doc.hidden) go(current + 1); }
      function setAuto() { clearInterval(timer); timer = null; if (ms && !reduced.matches) timer = setInterval(tick, ms); }
      ['pointerenter', 'focusin', 'touchstart'].forEach(function (ev) { car.addEventListener(ev, function () { paused = true; }, { passive: true }); });
      ['pointerleave', 'focusout'].forEach(function (ev) { car.addEventListener(ev, function () { paused = false; }); });
      car.addEventListener('touchend', function () { setTimeout(function () { paused = false; }, ms || 0); }, { passive: true });
      listeners.push(setAuto); setAuto(); mark(0);
    });
  }

  // ---------- dialogs & sheets ----------
  function initDialogs(root) {
    $$(root, '[data-calm-open]').forEach(function (b) {
      if (!once(b, 'open')) return;
      b.addEventListener('click', function () { var d = doc.querySelector(b.getAttribute('data-calm-open')); if (d && d.showModal) d.showModal(); });
    });
    $$(root, 'dialog.calm-dialog').forEach(function (d) {
      if (!once(d, 'dialog')) return;
      d.addEventListener('click', function (e) {
        if (e.target.closest('[data-calm-close]')) { d.close(e.target.closest('[data-calm-close]').value || ''); return; }
        if (e.target === d) { var r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); }
      });
    });
  }

  // ---------- popovers: menus & tooltips (anchored by JS for wide support) ----------
  function place(pop, anchor, where) {
    // offset sizes, because the popover is still scaled down while it opens
    var a = anchor.getBoundingClientRect(), p = { width: pop.offsetWidth, height: pop.offsetHeight }, gap = 6;
    if (where === 'right') {
      pop.style.setProperty('--_top', (a.top + a.height / 2 - p.height / 2) + 'px');
      pop.style.setProperty('--_left', (a.right + 10 + p.width / 2) + 'px');
      return;
    }
    if (where === 'bottom') {
      var cx = Math.min(Math.max(a.left + a.width / 2, p.width / 2 + 8), global.innerWidth - p.width / 2 - 8);
      var by = a.bottom + 8;
      if (by + p.height > global.innerHeight - 8) { by = a.top - p.height - 8; pop.setAttribute('data-flipped', ''); } else pop.removeAttribute('data-flipped');
      pop.style.setProperty('--_top', by + 'px'); pop.style.setProperty('--_left', cx + 'px');
      return;
    }
    var top = where === 'top' ? a.top - p.height - gap : a.bottom + gap;
    var left = where === 'top' ? a.left + a.width / 2 : a.left;
    if (where !== 'top' && left + p.width > global.innerWidth - 8) left = Math.max(8, a.right - p.width);
    if (where !== 'top' && top + p.height > global.innerHeight - 8) top = Math.max(8, a.top - p.height - gap);
    pop.style.setProperty('--_top', top + 'px'); pop.style.setProperty('--_left', left + 'px');
  }
  // Pointed bubble: above or below the button (whichever has room), centred on it, kept on screen, tip aimed at its centre.
  function placeBubble(pop, anchor) {
    var a = anchor.getBoundingClientRect(), vw = global.innerWidth, vh = global.innerHeight, gap = 12, m = 8;
    var room = { below: vh - a.bottom - gap - m, above: a.top - gap - m };
    var body = pop.querySelector('.calm-menu__body');
    pop.style.setProperty('--_maxh', Math.max(room.below, room.above) + 'px');
    var h = pop.offsetHeight, w = pop.offsetWidth; // not the rect: the menu is still scaled down while it opens
    var up = h > room.below && room.above > room.below;
    if (body) body.style.setProperty('--_maxh', (up ? room.above : room.below) + 'px');
    h = pop.offsetHeight;
    var cx = a.left + a.width / 2, left = Math.min(Math.max(cx - w / 2, m), vw - w - m);
    pop.setAttribute('data-side', up ? 'top' : 'bottom');
    pop.style.setProperty('--_top', (up ? a.top - gap - h : a.bottom + gap) + 'px');
    pop.style.setProperty('--_left', left + 'px');
    pop.style.setProperty('--_tip', Math.min(Math.max(cx - left, 22), w - 22) + 'px');
  }
  var invoker = {};
  if (doc) doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[popovertarget]'); if (b) invoker[b.getAttribute('popovertarget')] = b;
  }, true);
  function initPopovers(root) {
    $$(root, '.calm-menu[popover], .calm-menu[data-dock-at]').forEach(function (m) {
      if (!once(m, 'menu')) return;
      if (m.hasAttribute('data-pointed') && !m.querySelector(':scope > .calm-menu__body')) {
        var body = doc.createElement('div'); body.className = 'calm-menu__body';
        while (m.firstChild) body.appendChild(m.firstChild);
        m.appendChild(body);
      }
      [].forEach.call(m.querySelectorAll('.calm-menu__sep'), function (sep) {
        sep.setAttribute('role', 'separator');
        if (sep.textContent.trim()) sep.setAttribute('aria-label', sep.textContent.trim());
      });
      var anchorOf = function (e) { return (e && e.source) || invoker[m.id] || doc.querySelector('[popovertarget="' + m.id + '"]'); };
      var reposition = function () { var t = anchorOf(); if (t && m.matches(':popover-open')) placeBubble(m, t); };
      m.addEventListener('calm:reposition', function () { requestAnimationFrame(reposition); });
      m.addEventListener('beforetoggle', function (e) {
        if (e.newState !== 'open') { global.removeEventListener('resize', reposition); doc.removeEventListener('scroll', reposition, true); return; }
        var trig = anchorOf(e);
        if (!trig) return;
        if (m.hasAttribute('data-pointed')) { requestAnimationFrame(function () { placeBubble(m, trig); }); global.addEventListener('resize', reposition); doc.addEventListener('scroll', reposition, true); }
        else requestAnimationFrame(function () { place(m, trig, 'bottom'); });
      });
      m.addEventListener('toggle', function (e) {
        if (e.newState === 'open') {
          // A search at the top gets focus where there's a keyboard; on touch, focus the current place (no keyboard popping up).
          // Same rule as the search field: touch-only screens are voice-first, everything else has a keyboard.
          var mq = function (q) { return !!(global.matchMedia && global.matchMedia(q).matches); }, forced = m.closest('[data-calm-input]');
          var voiceFirst = forced ? forced.getAttribute('data-calm-input') === 'voice' : mq('(pointer: coarse)') && !mq('(any-pointer: fine)');
          var srch = m.querySelector('.calm-search__input'), fine = !voiceFirst;
          var f = (srch && fine && srch) || m.querySelector('.calm-menu__item[aria-current="page"]') || m.querySelector('.calm-menu__item:not(.calm-menu__back)');
          if (f) f.focus({ preventScroll: true });
        }
      });
      m.addEventListener('click', function (e) {
        var it = e.target.closest('.calm-menu__item'); if (!it) return;
        if (it.getAttribute('role') === 'menuitemradio') {
          [].slice.call(m.querySelectorAll('[role="menuitemradio"]')).forEach(function (x) { x.setAttribute('aria-checked', String(x === it)); });
        }
        emit(m, 'select', { value: it.dataset.value || it.textContent.trim() });
        if (!it.hasAttribute('data-keep-open') && m.matches(':popover-open')) m.hidePopover();
      });
      m.addEventListener('keydown', function (e) {
        var items = [].slice.call(m.querySelectorAll('.calm-menu__item')).filter(function (x) { return x.offsetParent !== null; }), i = items.indexOf(doc.activeElement);
        if (!items.length) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
        if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
        if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
      });
    });
    // Tooltips: any element with data-calm-tip, plus side-nav items (they get a tip only while collapsed).
    $$(root, '[data-calm-tip], .calm-sidenav__item').forEach(function (el) {
      if (!once(el, 'tip') || !HTMLElement.prototype.showPopover) return;
      var t;
      function show() {
        var text = el.getAttribute('data-calm-tip'); if (!text) return;
        clearTimeout(t);
        t = setTimeout(function () {
          var tip = sharedTip(); tip.textContent = text;
          var side = el.getAttribute('data-calm-tip-side') || (el.closest('.calm-sidenav') ? 'right' : 'bottom');
          tip.setAttribute('data-side', side);
          if (!tip.matches(':popover-open')) tip.showPopover();
          place(tip, el, side);
        }, el.closest('.calm-sidenav') ? 120 : 350);
      }
      function hide() { clearTimeout(t); var tip = doc.querySelector('.calm-tip'); if (tip && tip.matches(':popover-open')) tip.hidePopover(); }
      el.addEventListener('pointerenter', show); el.addEventListener('focus', show);
      el.addEventListener('pointerleave', hide); el.addEventListener('blur', hide); el.addEventListener('click', hide);
    });
  }
  function sharedTip() {
    var tip = doc.querySelector('.calm-tip');
    if (!tip) { tip = doc.createElement('div'); tip.className = 'calm-tip'; tip.setAttribute('popover', 'manual'); tip.setAttribute('role', 'tooltip'); doc.body.appendChild(tip); }
    return tip;
  }

  // ---------- toasts ----------
  function toaster() {
    var t = doc.querySelector('.calm-toaster');
    if (!t) { t = doc.createElement('div'); t.className = 'calm-toaster'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); if (t.showPopover) t.setAttribute('popover', 'manual'); doc.body.appendChild(t); }
    // re-enter the top layer so toasts sit above any open dialog
    if (t.showPopover) { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); }
    return t;
  }
  // Toasts. Calm.toast({ title, body, tone, icon, duration, actions, undo, loading, id, position })
  //   tone: info | success | warning | danger (danger is announced assertively and waits until dismissed)
  //   actions: [{ label, onClick, variant }]; undo: fn adds an "Undo" action and shows the time left to use it
  //   loading: true shows a spinner and waits; update it later with t.update({ title, tone, loading: false })
  //   id: a toast with the same id is updated in place instead of stacking a new one
  //   Timers pause while the pointer or focus is on the toast, or the page is hidden.
  var TONE_ICON = { success: 'circle-check', danger: 'triangle-alert', warning: 'triangle-alert', info: 'info' };
  var live = {};
  function toast(opts) {
    opts = typeof opts === 'string' ? { title: opts } : Object.assign({}, opts || {});
    if (opts.id && live[opts.id]) return live[opts.id].update(opts);
    var el = doc.createElement('div'); el.className = 'calm-toast';
    var urgent = false, timer = null, left = 0, started = 0, total = 0, paused = false, api;
    el.innerHTML = '<span class="calm-toast__icon"></span><div class="calm-toast__text"><div class="calm-toast__title"></div><div class="calm-toast__body"></div><div class="calm-toast__route" hidden></div></div>' +
      '<div class="calm-toast__actions"></div><button class="calm-btn calm-toast__close" data-variant="ghost" data-size="sm" data-icon-only aria-label="Dismiss" data-calm-tip="Dismiss">' + icon('x') + '</button>' +
      '<span class="calm-toast__time" aria-hidden="true"></span>';
    function render(o) {
      var tone = o.tone || el.dataset.tone || 'info';
      el.dataset.tone = tone;
      el.toggleAttribute('data-loading', !!o.loading);
      urgent = tone === 'danger';
      el.setAttribute('role', urgent ? 'alert' : 'status');
      el.querySelector('.calm-toast__icon').innerHTML = o.loading ? icon('loader-circle') : icon(o.icon || TONE_ICON[tone] || 'info');
      if (o.title != null) el.querySelector('.calm-toast__title').textContent = o.title;
      var b = el.querySelector('.calm-toast__body'); if (o.body !== undefined) { b.textContent = o.body || ''; b.hidden = !o.body; }
      // route: where the screen just opened lives, so next time it can be found without asking
      if (o.route !== undefined) {
        var r = el.querySelector('.calm-toast__route'), steps = [].concat(o.route || []);
        r.hidden = !steps.length; r.innerHTML = '';
        if (steps.length) r.setAttribute('aria-label', 'Lives in ' + steps.join(', then '));
        steps.forEach(function (step, i) {
          if (i) r.insertAdjacentHTML('beforeend', icon('chevron-right'));
          var sp = doc.createElement('span'); sp.textContent = step; r.appendChild(sp);
        });
      }
      var acts = o.actions ? o.actions.slice() : null;
      if (o.undo) (acts = acts || []).unshift({ label: 'Undo', onClick: o.undo, variant: 'soft' });
      if (acts) {
        var box = el.querySelector('.calm-toast__actions'); box.innerHTML = '';
        acts.forEach(function (a) {
          var btn = doc.createElement('button'); btn.className = 'calm-btn'; btn.dataset.size = 'sm'; btn.dataset.variant = a.variant || 'ghost'; btn.textContent = a.label;
          btn.addEventListener('click', function () { var keep = a.onClick && a.onClick(api) === false; if (!keep) dismiss('action'); });
          box.appendChild(btn);
        });
        el.toggleAttribute('data-has-actions', acts.length > 0);
      }
      // timing: loading and danger wait for you; undo gets longer by default
      var ms = o.duration != null ? o.duration : (o.loading || urgent) ? 0 : (o.undo ? 6000 : (acts && acts.length) ? 8000 : 4200);
      start(ms);
    }
    function start(ms) {
      clearTimeout(timer); total = left = ms; el.toggleAttribute('data-timed', ms > 0);
      var bar = el.querySelector('.calm-toast__time'); bar.style.animation = 'none'; void bar.offsetWidth;
      if (ms > 0) { bar.style.animation = 'calm-toast-time ' + ms + 'ms linear forwards'; resume(); }
    }
    function pause() { if (!total || paused) return; paused = true; clearTimeout(timer); left -= Date.now() - started; el.setAttribute('data-paused', ''); }
    function resume() { if (!total) return; paused = false; el.removeAttribute('data-paused'); started = Date.now(); clearTimeout(timer); timer = setTimeout(function () { dismiss('timeout'); }, Math.max(0, left)); }
    function dismiss(why) {
      if (el.hasAttribute('data-leaving')) return; clearTimeout(timer); el.setAttribute('data-leaving', '');
      if (opts.id) delete live[opts.id];
      setTimeout(function () { el.remove(); }, reduced.matches ? 0 : 240);
      if (opts.onDismiss) opts.onDismiss(why || 'closed');
    }
    el.querySelector('.calm-toast__close').addEventListener('click', function () { dismiss('closed'); });
    ['pointerenter', 'focusin'].forEach(function (t) { el.addEventListener(t, pause); });
    el.addEventListener('pointerleave', function () { if (!el.contains(doc.activeElement)) resume(); });
    el.addEventListener('focusout', function (e) { if (!el.contains(e.relatedTarget)) resume(); });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) pause(); else if (!el.matches(':hover')) resume(); });
    var x0 = null;
    el.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; x0 = e.clientX; el.setPointerCapture(e.pointerId); el.setAttribute('data-dragging', ''); });
    el.addEventListener('pointermove', function (e) { if (x0 !== null) el.style.setProperty('--_dx', (e.clientX - x0) + 'px'); });
    el.addEventListener('pointerup', function (e) {
      if (x0 === null) return; var dx = e.clientX - x0; x0 = null; el.removeAttribute('data-dragging');
      if (Math.abs(dx) > 80) { el.style.setProperty('--_dx', (dx > 0 ? 480 : -480) + 'px'); dismiss('swiped'); } else el.style.setProperty('--_dx', '0px');
    });
    var host = toaster(); if (opts.position) host.dataset.position = opts.position;
    host.appendChild(el);
    // three at most: the oldest goes first, but an alert waiting for an answer is never pushed out by a confirmation
    while (host.children.length > 3) { var kids = [].slice.call(host.children); (kids.filter(function (k) { return k.getAttribute('role') !== 'alert'; })[0] || kids[0]).remove(); }
    api = { el: el, dismiss: function () { dismiss('api'); }, update: function (o) { o = typeof o === 'string' ? { title: o } : o || {}; if (o.loading === undefined) o.loading = false; render(o); return api; }, pause: pause, resume: resume };
    if (opts.id) live[opts.id] = api;
    render(opts);
    return api;
  }
  // Calm.toast.promise(p, { loading, success, error }) → one toast that follows the promise.
  toast.promise = function (p, msgs) {
    msgs = msgs || {};
    var t = toast(Object.assign({ loading: true }, typeof msgs.loading === 'string' ? { title: msgs.loading } : msgs.loading || { title: 'Working…' }));
    var as = function (m, v, tone) { m = typeof m === 'function' ? m(v) : m; return Object.assign({ tone: tone }, typeof m === 'string' ? { title: m } : m || { title: tone === 'success' ? 'Done' : 'Something went wrong' }); };
    Promise.resolve(p).then(function (v) { t.update(as(msgs.success, v, 'success')); }, function (e) { t.update(as(msgs.error, e, 'danger')); });
    return t;
  };
  toast.clear = function () { var h = doc.querySelector('.calm-toaster'); if (h) [].slice.call(h.children).forEach(function (c) { c.remove(); }); live = {}; };

  // ---------- table sorting ----------
  function initTables(root) {
    $$(root, '.calm-table').forEach(function (tbl) {
      if (!once(tbl, 'table')) return;
      [].slice.call(tbl.querySelectorAll('th[data-sort]')).forEach(function (th) {
        // A real button, so the keyboard, screen readers and voice can sort too. Its click reaches the header below.
        if (!th.querySelector('button')) { var b = doc.createElement('button'); b.type = 'button'; b.className = 'calm-table__sort'; while (th.firstChild) b.appendChild(th.firstChild); th.appendChild(b); }
        if (!th.querySelector('.calm-icon')) th.querySelector('button').insertAdjacentHTML('beforeend', icon('arrow-up'));
        th.addEventListener('click', function () {
          var dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
          [].slice.call(tbl.querySelectorAll('th')).forEach(function (x) { x.removeAttribute('aria-sort'); });
          th.setAttribute('aria-sort', dir);
          var idx = [].indexOf.call(th.parentNode.children, th), body = tbl.tBodies[0];
          var num = th.dataset.sort === 'number';
          var rows = [].slice.call(body.rows).sort(function (a, b) {
            var x = a.cells[idx], y = b.cells[idx];
            var vx = x.dataset.value != null ? x.dataset.value : x.textContent.trim();
            var vy = y.dataset.value != null ? y.dataset.value : y.textContent.trim();
            var r = num ? (+vx - +vy) : vx.localeCompare(vy);
            return dir === 'ascending' ? r : -r;
          });
          body.removeAttribute('data-sorting');
          rows.forEach(function (r, i) { r.style.setProperty('--_i', i); body.appendChild(r); });
          body.offsetWidth; body.setAttribute('data-sorting', '');
          emit(tbl, 'sort', { column: idx, direction: dir });
        });
      });
    });
  }

  // ---------- header, toggles, clock ----------
  var headers = [];
  function initChrome(root) {
    $$(root, '.calm-header').forEach(function (h) { if (once(h, 'header')) headers.push(h); });
    $$(root, '[data-calm-toggle]').forEach(function (b) {
      if (!once(b, 'toggle')) return;
      b.addEventListener('click', function () {
        var t = doc.querySelector(b.getAttribute('data-calm-toggle')), attr = b.getAttribute('data-calm-attr') || 'data-open';
        if (!t) return; var on = !t.hasAttribute(attr); t.toggleAttribute(attr, on); b.setAttribute('aria-expanded', String(on));
        if (attr === 'data-collapsed') [].forEach.call(t.querySelectorAll('.calm-sidenav__item'), function (it) {
          var txt = it.querySelector('.calm-sidenav__text'); if (!txt) return;
          if (on) { it.setAttribute('data-calm-tip', txt.textContent.trim()); it.setAttribute('aria-label', txt.textContent.trim()); } else { it.removeAttribute('data-calm-tip'); it.removeAttribute('aria-label'); }
        });
      });
    });
    $$(root, '[data-calm="clock"]').forEach(function (c) {
      if (!once(c, 'clock')) return;
      var withSecs = c.hasAttribute('data-seconds');
      function tick() {
        var d = new Date(), h = d.getHours(), m = d.getMinutes();
        var hh = c.hasAttribute('data-24h') ? String(h).padStart(2, '0') : String(((h + 11) % 12) + 1);
        c.innerHTML = hh + '<span class="calm-ambient__colon">:</span>' + String(m).padStart(2, '0') + (withSecs ? ':' + String(d.getSeconds()).padStart(2, '0') : '');
      }
      tick(); setInterval(tick, 1000);
    });
    $$(root, '[data-calm="date"]').forEach(function (c) {
      c.textContent = new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });
    });
  }
  global.addEventListener('scroll', function () {
    var s = global.scrollY > 4; headers.forEach(function (h) { h.toggleAttribute('data-scrolled', s); });
  }, { passive: true });

  // ---------- page transitions & preferences ----------
  function transition(update) {
    if (!doc.startViewTransition || reduced.matches) { update(); return Promise.resolve(); }
    // A newer transition skips the one in flight; that is expected, not an error, so swallow the rejections.
    var vt = doc.startViewTransition(update), noop = function () {};
    vt.ready.catch(noop); vt.updateCallbackDone.catch(noop);
    return vt.finished.catch(noop);
  }
  function setTheme(mode) {
    var html = doc.documentElement;
    transition(function () { if (mode === 'auto') html.removeAttribute('data-theme'); else html.setAttribute('data-theme', mode); });
  }
  function setApp(app) { doc.documentElement.setAttribute('data-app', app); }
  function setDensity(d) { doc.documentElement.setAttribute('data-density', d); }
  /** Accent theme: 'indigo' | 'tide' | 'sage' | 'ember' | 'purple' | 'orange', or null to follow the app. */
  // Accent themes (purple | orange) only re-tint the CALMness default; an app keeps its one accent.
  function setAccent(a, el) {
    el = el || doc.documentElement;
    if (a !== 'purple' && a !== 'orange') { el.removeAttribute('data-accent'); return; }
    var app = el.closest('[data-app]'); app = app && app.getAttribute('data-app');
    if (app && app !== 'calm' && global.console) console.warn('[calm] data-accent is ignored inside data-app="' + app + '"; each app keeps its own accent.');
    el.setAttribute('data-accent', a);
  }
  // Scattered pieces: the same every time (a fixed sequence, not Math.random), so a page looks like itself after a reload.
  function scatter(n, seed, style, inside) { var s = seed, out = ''; function r() { s = s * 16807 % 2147483647; return s / 2147483647; } for (var i = 0; i < n; i++) out += '<i ' + style(i, r) + '>' + (inside ? inside(i) : '') + '</i>'; return out; }
  // near: 0 far, 1 close. Close things look bigger and pass faster by the same factor. Air holds a note up, so it takes about twice as long as a coin.
  function fallingMoney() {
    return scatter(20, 77, function (i, r) {
      var paper = i % 3 === 2, near = (i * 0.37 + r() * 0.2) % 1, size = 26 + near * 32, time = (paper ? 1500 : 760) / size, x = (i * 0.618 + r() * 0.05) % 1;
      return 'data-k="' + (paper ? 'note' : 'coin') + '" style="--_x:' + (x * 100).toFixed(1) + '%;--_s:' + size.toFixed(0) + 'px;--_time:' + time.toFixed(1) + 's;--_wait:' + (-r() * time).toFixed(1) + 's;--_o:' + (0.45 + near * 0.55).toFixed(2) +
        (paper ? ';--_beat:' + (3.4 + r() * 1.4).toFixed(2) + 's;--_yaw:' + (r() * 360).toFixed(0) + 'deg;--_way:' + (r() < 0.5 ? -1 : 1) : ';--_beat:' + (1.5 + r() * 1.1).toFixed(2) + 's;--_axis:' + (r() * 180).toFixed(0) + 'deg') + '"';
    }, function (i) { return i % 3 === 2 ? '<b><s></s></b>' : '<b><s></s><s></s></b>'; });
  }
  // The gust arrives from the left and reaches each plant a moment after the one before it. Tall plants bend further and answer more slowly.
  function meadow() {
    var wind = 3.6, kinds = ['herb', 'blade', 'wheat', 'dandelion', 'blade', 'wheat', 'herb', 'blade'];
    return '<i data-k="seeds"></i>' + scatter(15, 19, function (i, r) {
      var x = (i - 0.5) / 13; return 'data-k="tuft" style="--_x:' + (x * 100).toFixed(1) + '%;--_wait:' + (x * wind - 9 + r() * 0.2).toFixed(2) + 's;--_bend:' + (13 + r() * 5).toFixed(0) + ';--_o:0.7"';
    }) + scatter(22, 31, function (i, r) {
      var x = (i + 0.2 + r() * 0.6) / 22, tall = 0.62 + r() * 0.38, back = i % 3 === 1;
      return 'data-k="' + kinds[i % 8] + '" style="--_x:' + (x * 100).toFixed(1) + '%;--_h:' + (tall * (back ? 1.15 : 1)).toFixed(2) + ';--_wait:' + (x * wind - 9 + r() * 0.25).toFixed(2) + 's;--_bend:' + (7 + tall * 7 + r() * 3).toFixed(1) + ';--_lean:' + (r() * 5 - 2).toFixed(1) + 'deg;--_o:' + (back ? 0.55 : 1) + '"';
    }, function () { return '<b><b><b></b></b></b>'; });
  }
  /** Background patterns: [name, label, layers or what draws them]. 'wash' is the soft glow alone. Layers are drawn in calmness-pattern.css. */
  var PATTERNS = [['wash', 'Glow only', 1], ['clouds', 'Clouds', 3], ['ridges', 'Mountain ridges', 4], ['money', 'Falling money', fallingMoney], ['meadow', 'Meadow', meadow], ['waves', 'Waves', 1], ['ribbon', 'Silk ribbon', 2], ['contours', 'Contours', 1], ['startrails', 'Star trails', 1], ['seigaiha', 'Seigaiha', 2], ['dots', 'Dot wave', 2]];
  var patternList = []; PATTERNS.forEach(function (p) { patternList.push({ name: p[0], label: p[1] }); });
  function pageWide(el) { return el === doc.documentElement || el === doc.body; }
  function backdropOf(el) { var host = pageWide(el) ? doc.body : el; return host && [].filter.call(host.children, function (c) { return c.classList.contains('calm-backdrop') && c.hasAttribute('data-page') === pageWide(el); })[0]; }
  // Draws what data-pattern says: one layer per <i>, last in the element so nothing that counts children from the start notices.
  function drawPattern(el) {
    if (!doc.body) return;
    var name = el.getAttribute('data-pattern'), known = PATTERNS.filter(function (p) { return p[0] === name; })[0], box = backdropOf(el);
    if (!known) { if (box) box.remove(); return; }
    if (box && box.getAttribute('data-name') === name) return;
    if (!box) { box = doc.createElement('div'); box.className = 'calm-backdrop'; box.setAttribute('aria-hidden', 'true'); if (pageWide(el)) box.setAttribute('data-page', ''); (pageWide(el) ? doc.body : el).appendChild(box); }
    box.setAttribute('data-name', name); box.innerHTML = typeof known[2] === 'function' ? known[2]() : new Array(known[2] + 1).join('<i></i>');
  }
  function initPatterns(root) {
    if (root === doc || root === doc.documentElement || root === doc.body) {
      if (doc.documentElement.hasAttribute('data-pattern')) drawPattern(doc.documentElement);
      if (!initPatterns.watching && global.MutationObserver) {
        initPatterns.watching = true;
        new MutationObserver(function (ms) { ms.forEach(function (m) { drawPattern(m.target); }); }).observe(doc.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-pattern'] });
      }
    }
    $$(root, '[data-pattern]').forEach(drawPattern);
  }
  // Any app can use any pattern: it is painted with that app's accent. Nothing is remembered here; the app saves the choice.
  function setPattern(name, el) {
    el = el || doc.documentElement;
    var ok = PATTERNS.some(function (p) { return p[0] === name; });
    if (!ok && name && name !== 'none' && global.console) console.warn('[calm] no pattern called "' + name + '". Use one of: ' + PATTERNS.map(function (p) { return p[0]; }).join(', ') + '.');
    if (ok) el.setAttribute('data-pattern', name); else el.removeAttribute('data-pattern');
    drawPattern(el);
  }
  /** Movement on or off. On by default; people who ask their device for less motion never see it. */
  function setPatternMotion(on, el) {
    el = el || doc.documentElement;
    if (on === false) el.setAttribute('data-pattern-motion', 'off'); else el.removeAttribute('data-pattern-motion');
  }
  /** How fast patterns move: 1 is the normal speed, 2 twice as fast, 0.5 half. The picture carries on from where it is. */
  function setPatternSpeed(speed, el) {
    el = el || doc.documentElement; speed = Math.min(10, Math.max(0.1, +speed || 1));
    var box = backdropOf(el), running = box && box.getAnimations ? box.getAnimations({ subtree: true }) : [];
    var at = running.map(function (a) { return a.currentTime / a.effect.getTiming().duration; });
    if (speed === 1) el.style.removeProperty('--calm-pattern-pace'); else el.style.setProperty('--calm-pattern-pace', String(1 / speed));
    if (box) running.length && getComputedStyle(box.firstChild).animationDuration; // apply the new timing before putting each layer back in place
    running.forEach(function (a, i) { a.currentTime = at[i] * a.effect.getTiming().duration; });
  }

  // ---------- date picker ----------
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DOW = ['Mo','Tu','We','Th','Fr','Sa','Su'];
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseIso(s) { if (!s) return null; var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function same(a, b) { return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function nice(d) { return d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function short(d) { return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }); }

  function Calendar(host, opts) {
    var range = opts.mode === 'range';
    var min = parseIso(opts.min), max = parseIso(opts.max);
    var start = parseIso(opts.start), end = parseIso(opts.end), hover = null;
    var view = new Date((start || new Date()).getFullYear(), (start || new Date()).getMonth(), 1);
    var focusDay = start || new Date();
    host.classList.add('calm-calendar');
    host.innerHTML =
      '<div class="calm-calendar__head"><button type="button" class="calm-btn" data-variant="ghost" data-size="sm" data-icon-only aria-label="Previous month" data-nav="-1">' + icon('chevron-left') + '</button>' +
      '<span class="calm-calendar__title" aria-live="polite"></span>' +
      '<button type="button" class="calm-btn" data-variant="ghost" data-size="sm" data-icon-only aria-label="Next month" data-nav="1">' + icon('chevron-right') + '</button></div>' +
      '<div class="calm-calendar__dow">' + DOW.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
      '<div class="calm-calendar__grid" role="grid"></div>' +
      '<div class="calm-calendar__foot"><button type="button" class="calm-btn" data-variant="ghost" data-size="sm" data-act="clear">Clear</button>' +
      '<button type="button" class="calm-btn" data-variant="soft" data-size="sm" data-act="today">Today</button></div>';
    var grid = host.querySelector('.calm-calendar__grid'), title = host.querySelector('.calm-calendar__title');
    function disabled(d) { return (min && d < min) || (max && d > max); }
    function render(dir) {
      title.textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
      var first = (view.getDay() + 6) % 7, day = new Date(view.getFullYear(), view.getMonth(), 1 - first), today = new Date(), html = '';
      var lo = start, hi = end || (range && start && hover ? hover : null);
      if (lo && hi && hi < lo) { var t = lo; lo = hi; hi = t; }
      for (var i = 0; i < 42; i++) {
        var cls = ['calm-calendar__day'];
        if (day.getMonth() !== view.getMonth()) cls.push('is-out');
        if (same(day, today)) cls.push('is-today');
        if (same(day, start) || same(day, end)) cls.push('is-selected');
        if (range && lo && hi && day > lo && day < hi) cls.push('is-between');
        if (range && lo && hi && same(day, lo)) cls.push('is-start');
        if (range && lo && hi && same(day, hi)) cls.push('is-end');
        html += '<button type="button" role="gridcell" class="' + cls.join(' ') + '" data-date="' + iso(day) + '"' + (disabled(day) ? ' disabled' : '') +
          ' tabindex="' + (same(day, focusDay) ? 0 : -1) + '" aria-label="' + nice(day) + '"' + (cls.indexOf('is-selected') > -1 ? ' aria-selected="true"' : '') + '>' + day.getDate() + '</button>';
        day.setDate(day.getDate() + 1);
      }
      grid.innerHTML = html;
      if (dir && !reduced.matches) { grid.removeAttribute('data-dir'); grid.offsetWidth; grid.setAttribute('data-dir', dir > 0 ? 'next' : 'prev'); }
    }
    function go(n) { view = new Date(view.getFullYear(), view.getMonth() + n, 1); render(n); }
    function commit() {
      opts.onChange && opts.onChange(start, end);
      emit(host, 'change', { value: start ? iso(start) : null, start: start ? iso(start) : null, end: end ? iso(end) : null });
    }
    function pick(d) {
      if (disabled(d)) return;
      if (!range) { start = d; end = null; render(); commit(); return; }
      if (!start || end) { start = d; end = null; render(); return; }
      if (d < start) { end = start; start = d; } else end = d;
      hover = null; render(); commit();
    }
    host.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-nav]'); if (nav) { go(+nav.dataset.nav); return; }
      var act = e.target.closest('[data-act]');
      if (act && act.dataset.act === 'clear') { start = end = null; render(); commit(); return; }
      if (act && act.dataset.act === 'today') { var t = new Date(); view = new Date(t.getFullYear(), t.getMonth(), 1); focusDay = t; pick(new Date(t.getFullYear(), t.getMonth(), t.getDate())); return; }
      var b = e.target.closest('.calm-calendar__day'); if (b && !b.disabled) { focusDay = parseIso(b.dataset.date); pick(focusDay); }
    });
    if (range) grid.addEventListener('pointerover', function (e) {
      var b = e.target.closest('.calm-calendar__day'); if (!b || !start || end) return;
      var d = parseIso(b.dataset.date); if (!same(d, hover)) { hover = d; render(); }
    });
    grid.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); go(e.key === 'PageUp' ? -1 : 1); return; }
      if (e.key === 'Enter' || e.key === ' ') { var b = e.target.closest('.calm-calendar__day'); if (b) { e.preventDefault(); b.click(); } return; }
      if (!k) return; e.preventDefault();
      var cur = parseIso((e.target.closest('.calm-calendar__day') || {}).dataset ? e.target.dataset.date : null) || focusDay;
      focusDay = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + k);
      if (focusDay.getMonth() !== view.getMonth() || focusDay.getFullYear() !== view.getFullYear()) { view = new Date(focusDay.getFullYear(), focusDay.getMonth(), 1); render(k > 0 ? 1 : -1); } else render();
      var f = grid.querySelector('[data-date="' + iso(focusDay) + '"]'); if (f) f.focus();
    });
    render();
    return { focus: function () { var f = grid.querySelector('[tabindex="0"]'); if (f) f.focus({ preventScroll: true }); }, render: render };
  }

  function initDates(root) {
    // Inline calendars
    $$(root, '.calm-calendar[data-inline]').forEach(function (c) {
      if (!once(c, 'cal')) return;
      Calendar(c, { mode: c.dataset.mode, min: c.dataset.min, max: c.dataset.max, start: c.dataset.value || c.dataset.start, end: c.dataset.end });
    });
    // Fields: <input data-calm-date> or <input data-calm-date="range">
    $$(root, 'input[data-calm-date]').forEach(function (input) {
      if (!once(input, 'date') || !HTMLElement.prototype.showPopover) return;
      var mode = input.getAttribute('data-calm-date') === 'range' ? 'range' : 'single';
      input.readOnly = true; input.setAttribute('inputmode', 'none'); input.setAttribute('aria-haspopup', 'dialog');
      var pop = doc.createElement('div'); pop.setAttribute('popover', 'auto'); pop.className = 'calm-calendar-pop';
      doc.body.appendChild(pop);
      var anchor = input.closest('.calm-field__control') || input;
      function show(s, e) {
        input.dataset.value = s ? iso(s) : ''; input.dataset.end = e ? iso(e) : '';
        input.value = !s ? '' : mode === 'range' ? (e ? short(s) + ' – ' + short(e) + ' ' + e.getFullYear() : short(s) + ' – …') : nice(s);
      }
      var cal = Calendar(pop, {
        mode: mode, min: input.dataset.min, max: input.dataset.max, start: input.dataset.value, end: input.dataset.end,
        onChange: function (s, e) {
          show(s, e); input.dispatchEvent(new Event('change', { bubbles: true }));
          emit(input, 'change', { value: s ? iso(s) : null, start: s ? iso(s) : null, end: e ? iso(e) : null });
          if (s && (mode === 'single' || e)) setTimeout(function () { pop.hidePopover(); }, reduced.matches ? 0 : 160);
        }
      });
      show(parseIso(input.dataset.value), parseIso(input.dataset.end));
      function open() { if (!pop.matches(':popover-open')) { pop.showPopover(); place(pop, anchor, 'below'); cal.focus(); } }
      input.addEventListener('click', open);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); open(); } });
      anchor.addEventListener('click', function (e) { if (e.target !== input) open(); });
      pop.addEventListener('toggle', function (e) { anchor.toggleAttribute('data-open', e.newState === 'open'); if (e.newState === 'closed') input.focus({ preventScroll: true }); });
    });
  }


  // ---------- privacy: hide $ figures and other sensitive content ----------
  // Turn it on for a page with <html data-calm-privacy> (amounts hidden until the eye is turned off), or
  // data-calm-privacy="shown" (shown until turned on). A .calm-privacy button on the page also turns it on.
  // While private:
  //  - every text node holding a money amount ("$1,500", "−$45.00", "US$1,000", "$1.5K") or a coin quantity
  //    ("0.0111 BTC" → "••• BTC") is rewritten in place, including text a framework adds or changes later.
  //    Only the node's value changes, never the node, so React and friends keep working.
  //  - anything marked data-calm-sensitive is masked too: text as dots, chart numbers blurred, inputs as discs.
  // The choice is remembered on the device, and CSS keeps the page blank until masking has started,
  // so real numbers never flash on load. Calm.privacy(true|false) sets it, Calm.privacy() reads it.
  var PKEY = 'calm:private', docEl = doc && doc.documentElement;
  /** Money as apps write it: "$1,500", "−$45.00", "+$4,850", "US$1,000", "A$12", "$1.5K". */
  var MONEY = /(?:US|A)?[\u2212+-]?\$\s?\d+(?:,\d{3})*(?:\.\d+)?[KMB]?/g;
  /** A coin quantity: a number before a ticker in capitals ("0.0111 BTC", "25 USDT"). Units and times ("10 PM", "8 GB") are left alone. */
  var COINS = /\d+(?:,\d{3})*(?:\.\d+)?(?=\s(?!(?:AM|PM|UTC|GMT|AEST|AEDT|ACST|AWST|KB|MB|GB|TB|KG|KM|CM|MM|HZ|KHZ|MHZ|GHZ|FPS|DPI|PX|PT)\b)[A-Z]{2,6}\b)/g;
  function maskText(t) { return t.replace(MONEY, '$\u2022\u2022\u2022').replace(COINS, '\u2022\u2022\u2022'); }
  function stored() { try { return global.localStorage.getItem(PKEY); } catch (e) { return null; } }
  function startPrivate() { var v = stored(); return v === '1' ? true : v === '0' ? false : docEl.getAttribute('data-calm-privacy') !== 'shown'; }
  var privacyOn = false;
  function enablePrivacy() {
    if (privacyOn || !docEl) return;
    privacyOn = true;
    if (!docEl.hasAttribute('data-calm-privacy')) docEl.setAttribute('data-calm-privacy', '');
    if (startPrivate()) docEl.setAttribute('data-calm-private', ''); else docEl.removeAttribute('data-calm-private');
  }
  if (docEl && docEl.hasAttribute('data-calm-privacy')) enablePrivacy();
  function isPrivate() { return !!docEl && docEl.hasAttribute('data-calm-private'); }

  // Text masking: rewrite node values, remember the originals, and watch for new or changed text.
  var maskedText = new Map(), textObserver = null, prune = 0;
  function skipText(n) { var p = n.parentElement; return !p || !!p.closest('script, style, textarea, title, noscript, .calm-privacy, [data-calm-public]'); }
  function maskNode(n) {
    if (skipText(n)) return;
    var was = maskedText.get(n);
    if (was && n.nodeValue === was.shown) return;
    var original = n.nodeValue || '', shown = maskText(original);
    if (shown === original) { maskedText.delete(n); return; }
    maskedText.set(n, { original: original, shown: shown });
    n.nodeValue = shown;
  }
  function sweepText(from) {
    if (from.nodeType === 3) { maskNode(from); return; }
    if (from.nodeType !== 1 && from.nodeType !== 9 && from.nodeType !== 11) return;
    var w = doc.createTreeWalker(from, 4 /* SHOW_TEXT */);
    for (var n = w.nextNode(); n; n = w.nextNode()) maskNode(n);
  }
  function startTextMask() {
    if (textObserver || !doc.body || !global.MutationObserver) return;
    sweepText(doc.body);
    textObserver = new MutationObserver(function (records) {
      records.forEach(function (r) { if (r.type === 'characterData') maskNode(r.target); else [].forEach.call(r.addedNodes, sweepText); });
      textObserver.takeRecords(); // our own edits are not news
      if (++prune > 200) { prune = 0; maskedText.forEach(function (v, n) { if (!n.isConnected) maskedText.delete(n); }); }
    });
    textObserver.observe(doc.body, { subtree: true, childList: true, characterData: true });
  }
  function stopTextMask() {
    if (textObserver) { textObserver.disconnect(); textObserver = null; }
    maskedText.forEach(function (v, n) { if (n.isConnected && n.nodeValue === v.shown) n.nodeValue = v.original; });
    maskedText.clear();
  }
  function maskEl(el, on) {
    if (el.matches('.calm-chart, [data-calm-chart], svg, canvas, img, input')) {
      // Charts keep their shape for sighted people; their numbers are blurred in CSS and the tooltip is muted for screen readers.
      [].forEach.call(el.querySelectorAll('.calm-chart__tip'), function (t) { if (on) t.setAttribute('aria-hidden', 'true'); else t.removeAttribute('aria-hidden'); });
      return;
    }
    if (on) {
      if (el.hasAttribute('data-calm-masked')) return;
      el.setAttribute('data-calm-masked', JSON.stringify([el.getAttribute('role'), el.getAttribute('aria-label')]));
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', el.getAttribute('data-calm-sensitive') || 'Hidden');
    } else if (el.hasAttribute('data-calm-masked')) {
      var was = JSON.parse(el.getAttribute('data-calm-masked'));
      if (was[0] == null) el.removeAttribute('role'); else el.setAttribute('role', was[0]);
      if (was[1] == null) el.removeAttribute('aria-label'); else el.setAttribute('aria-label', was[1]);
      el.removeAttribute('data-calm-masked');
    }
  }
  function syncPrivacyButton(b) {
    var on = isPrivate();
    var label = on ? (b.getAttribute('data-show-label') || 'Show amounts') : (b.getAttribute('data-hide-label') || 'Hide amounts');
    b.setAttribute('aria-label', label);
    if (b.hasAttribute('data-calm-tip')) b.setAttribute('data-calm-tip', label);
    var ic = b.querySelector('.calm-icon, [data-icon]'), html = icon(on ? 'eye-off' : 'eye');
    if (ic) ic.outerHTML = html; else b.insertAdjacentHTML('afterbegin', html);
    var text = b.querySelector('.calm-privacy__text'); if (text) text.textContent = label;
  }
  function applyPrivacy(root) {
    var btns = $$(root, '.calm-privacy');
    if (root.nodeType === 1 && root.matches('.calm-privacy')) btns.unshift(root);
    if (btns.length) enablePrivacy();
    if (!privacyOn) return;
    var on = isPrivate(), list = $$(root, '[data-calm-sensitive]');
    if (root.nodeType === 1 && root.matches('[data-calm-sensitive]')) list.unshift(root);
    list.forEach(function (el) { maskEl(el, on); });
    // Spoken labels that carry amounts (a meter's "Rent $1,160, …") are masked like text.
    var labelled = $$(root, '.calm-meter[aria-label], [data-calm-mask-label][aria-label]');
    if (root.nodeType === 1 && root.matches('.calm-meter[aria-label], [data-calm-mask-label][aria-label]')) labelled.unshift(root);
    labelled.forEach(function (el) {
      var now = el.getAttribute('aria-label'), was = el.__calmLabel;
      if (on) {
        if (was && now === was.masked) return;
        var masked = maskText(now); el.__calmLabel = { shown: now, masked: masked }; if (masked !== now) el.setAttribute('aria-label', masked);
      } else if (was) { if (now === was.masked) el.setAttribute('aria-label', was.shown); el.__calmLabel = null; }
    });
    if (on) startTextMask(); else stopTextMask();
    btns.forEach(function (b) {
      syncPrivacyButton(b);
      if (once(b, 'privacy')) b.addEventListener('click', function () { privacy(!isPrivate()); });
    });
    if (doc.body) docEl.setAttribute('data-calm-privacy-ready', '');
  }
  function privacy(on) {
    if (on === undefined) return isPrivate();
    on = !!on;
    enablePrivacy();
    if (on !== isPrivate()) {
      if (on) docEl.setAttribute('data-calm-private', ''); else docEl.removeAttribute('data-calm-private');
      try { global.localStorage.setItem(PKEY, on ? '1' : '0'); } catch (e) {}
      applyPrivacy(doc);
      emit(docEl, 'private', { private: on });
      if (global.Calm && global.Calm.voice) global.Calm.voice.announce(on ? 'Amounts hidden' : 'Amounts shown');
    }
    return on;
  }
  // If the script runs while the page is still loading (at the end of <body>), mask straight away, before first paint.
  if (privacyOn && doc.body) applyPrivacy(doc.body);

  // ---------- init ----------
  // Plugins (e.g. charts) register an init function; it runs on every init, and at once if the page already started.
  var plugins = [], started = false;
  function use(fn) { plugins.push(fn); if (started) fn(doc); }
  function init(root) {
    root = root || doc;
    plugins.forEach(function (fn) { fn(root); });
    initIcons(root); initSeg(root); initTabs(root); initToggles(root); initFields(root); initPatterns(root); initInView(root);
    initCarousels(root); initDialogs(root); initPopovers(root); initTables(root); initChrome(root); initDates(root); applyPrivacy(root);
  }
  reduced.addEventListener && reduced.addEventListener('change', function () { listeners.forEach(function (f) { f(); }); });

  var Calm = { init: init, use: use, managed: managed, reduced: reduced, icon: icon, icons: Object.keys(ICONS), toast: toast, transition: transition, setTheme: setTheme, setApp: setApp, setDensity: setDensity, setAccent: setAccent, setPattern: setPattern, setPatternMotion: setPatternMotion, setPatternSpeed: setPatternSpeed, patterns: patternList, privacy: privacy, version: '@@VERSION@@' };
  global.Calm = Calm;

  if (doc) {
    var start = function () {
      started = true;
      init(doc);
      new MutationObserver(function (ms) {
        ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) init(n); }); });
      }).observe(doc.body, { childList: true, subtree: true });
    };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
  }
})(typeof window !== 'undefined' ? window : this);
