/* CALMness voice — "say what you see", built on accessible names.
   Every visible button, link, tab, chip and field is a voice command named by its accessible name, the same
   name screen readers and Apple Voice Control use (WCAG 2.5.3 Label in Name). Nothing to register: if a control
   has a good name, it can be spoken to.

   Calm.voice.run('remove weekends')   → finds and presses the control, or asks "which one?" with numbers
   Calm.voice.commands()               → the current list of speakable controls
   Calm.voice.setEngine(engine)        → plug in speech recognition (local Whisper, etc.)
   Calm.voice.listen() / .stop()       → start/stop the engine; partial words arrive as calm:transcript events
   Calm.voice.announce('Saved')        → polite screen-reader announcement (aria-live)
   data-calm-say="pin|save view"       → extra spoken names for a control; data-calm-voice="off" leaves a control out

   Requests that match no control (questions like "eating out last 3 months") come back as status "none" so the
   app's intent layer can handle them. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;

  var SELECTOR = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="tab"], ' +
    '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], [role="switch"], [role="checkbox"], [role="radio"]';
  var NUM_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, won: 1, to: 2, too: 2, for: 4, ate: 8 };
  var VERBS = /^(please\s+)?(tap|click|press|hit|push|open|go to|goto|show me|show|select|choose|pick|toggle|switch to|turn on|turn off|check|uncheck)\s+/;

  // ---------- accessible name (the parts of the W3C algorithm that matter here) ----------
  function textOf(node) {
    if (node.nodeType === 3) return node.nodeValue;
    if (node.nodeType !== 1) return '';
    if (node.getAttribute('aria-hidden') === 'true' || node.hidden) return '';
    var tag = node.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEMPLATE') return '';
    if (tag === 'svg' || tag === 'SVG') { var t = node.querySelector('title'); return t ? t.textContent : ''; }
    if (tag === 'IMG') return node.getAttribute('alt') || '';
    if (node.getAttribute('aria-label')) return ' ' + node.getAttribute('aria-label') + ' ';
    var s = '';
    for (var c = node.firstChild; c; c = c.nextSibling) s += textOf(c);
    var block = global.getComputedStyle && /^(block|flex|grid|list-item|table)/.test(global.getComputedStyle(node).display);
    return block ? ' ' + s + ' ' : s;
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function nameOf(el) {
    var by = el.getAttribute('aria-labelledby');
    if (by) { var n = clean(by.split(/\s+/).map(function (id) { var r = doc.getElementById(id); return r ? textOf(r) : ''; }).join(' ')); if (n) return n; }
    var al = clean(el.getAttribute('aria-label')); if (al) return al;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
      if (el.labels && el.labels.length) { var l = clean([].map.call(el.labels, textOf).join(' ')); if (l) return l; }
      if (el.type === 'button' || el.type === 'submit') return clean(el.value);
      return clean(el.getAttribute('placeholder') || el.getAttribute('title'));
    }
    var own = clean(textOf(el)); if (own) return own;
    return clean(el.getAttribute('title'));
  }
  // Text a sighted person sees on the control (for the label-in-name check).
  function visibleText(el) {
    var s = '';
    (function walk(n) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) s += c.nodeValue;
        else if (c.nodeType === 1 && c.getAttribute('aria-hidden') !== 'true' && !c.hidden && !/^(SCRIPT|STYLE|SVG|svg)$/.test(c.tagName)) walk(c);
      }
    })(el);
    return clean(s);
  }

  function visible(el) {
    if (el.closest('[inert], [hidden], [aria-hidden="true"]')) return false;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    if (el.checkVisibility) return el.checkVisibility({ checkVisibilityCSS: true });
    return el.getClientRects().length > 0;
  }
  function onScreen(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.right > 0 && r.top < global.innerHeight && r.left < global.innerWidth && r.width > 0; }
  function commands(root) {
    root = root || doc;
    var open = doc.querySelector('dialog[open], [popover]:popover-open, .calm-sheet[open]');
    var scope = root === doc && open ? open : root; // an open dialog or sheet is the whole world
    return [].slice.call(scope.querySelectorAll(SELECTOR))
      .filter(function (el) { return visible(el) && !(Calm.managed && Calm.managed(el)) && !el.closest('[data-calm-voice="off"]'); })
      .map(function (el) { return { el: el, name: nameOf(el), say: (el.getAttribute('data-calm-say') || '').split('|').concat((el.getAttribute('data-calm-also') || '').split(',')).map(clean).filter(Boolean), onScreen: onScreen(el) }; })
      .filter(function (c) { return c.name || c.say.length; });
  }

  // ---------- matching ----------
  function norm(s) { return clean(String(s).toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}\s.$]/gu, ' ')); }
  function lev(a, b) {
    if (a === b) return 0; var m = a.length, n = b.length; if (!m || !n) return m || n;
    var d = [], i, j; for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[m][n];
  }
  function tokSim(a, b) { if (a === b) return 1; if (a.length > 3 && (b.indexOf(a) === 0 || a.indexOf(b) === 0)) return .9; var d = lev(a, b), L = Math.max(a.length, b.length); return L < 4 ? (d === 0 ? 1 : 0) : Math.max(0, 1 - d / L * 1.3); }
  function score(query, name) {
    var q = norm(query), n = norm(name); if (!q || !n) return 0;
    if (q === n) return 1;
    var qt = q.split(' '), nt = n.split(' ');
    // how well each name word is covered by the query, and vice versa (fuzzy, for misheard words)
    var cover = nt.reduce(function (s, w) { return s + Math.max.apply(null, qt.map(function (x) { return tokSim(x, w); })); }, 0) / nt.length;
    var prec = qt.reduce(function (s, w) { return s + Math.max.apply(null, nt.map(function (x) { return tokSim(x, w); })); }, 0) / qt.length;
    var sc = 0.65 * cover + 0.35 * prec;
    var extra = qt.length - nt.length;
    if (n.indexOf(q) === 0 || (q.indexOf(n) === 0 && extra <= 1)) sc = Math.max(sc, .88);
    // a much longer request is a question, not a button press: leave it to the intent layer
    if (extra > 2) sc = Math.min(sc, .58);
    return Math.min(.99, sc);
  }
  function match(text, root) {
    var q = norm(text).replace(VERBS, '');
    return commands(root).map(function (c) {
      var s = Math.max.apply(null, [score(q, c.name)].concat(c.say.map(function (x) { return score(q, x); })));
      return { el: c.el, name: c.name, onScreen: c.onScreen, score: Math.round(s * 100) / 100 };
    }).filter(function (m) { return m.score >= .55; }).sort(function (a, b) { return b.score - a.score || b.onScreen - a.onScreen; });
  }

  // ---------- numbers (for duplicates, or "show numbers") ----------
  var layer, numbered = [];
  function clearNumbers() { numbered = []; if (layer) layer.innerHTML = ''; doc.removeEventListener('scroll', place, true); global.removeEventListener('resize', place); }
  function showNumbers(items) {
    if (!layer) { layer = doc.createElement('div'); layer.className = 'calm-voice-layer'; layer.setAttribute('aria-hidden', 'true'); doc.body.append(layer); }
    numbered = items.slice(0, 99);
    layer.innerHTML = numbered.map(function (m, i) { return '<span class="calm-voice-num">' + (i + 1) + '</span>'; }).join('');
    place();
    doc.addEventListener('scroll', place, true); global.addEventListener('resize', place);
  }
  function place() {
    if (!layer) return;
    [].forEach.call(layer.children, function (b, i) {
      var r = numbered[i] && numbered[i].el.getBoundingClientRect(); if (!r) return;
      b.style.transform = 'translate(' + Math.max(2, Math.round(r.left - 8)) + 'px,' + Math.max(2, Math.round(r.top - 8)) + 'px)';
    });
  }
  function pickNumber(q) {
    var w = norm(q).replace(/^(number|no)\s+/, ''), n = NUM_WORDS[w] || (/^\d+$/.test(w) ? +w : 0);
    return n && numbered[n - 1] ? numbered[n - 1] : null;
  }

  // ---------- doing it ----------
  function activate(m) {
    var el = m.el;
    clearNumbers();
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/^(button|submit|checkbox|radio)$/.test(el.type)) { el.focus(); announce(m.name); return 'focused'; }
    el.focus({ preventScroll: true });
    el.click();
    announce(m.name);
    return 'pressed';
  }
  function emit(detail) { doc.dispatchEvent(new CustomEvent('calm:voice', { detail: detail })); return detail; }

  // Run one spoken (or typed) command. Returns { status, text, matches, target }.
  //   pressed / focused — done.  ask — several matched; numbers are showing, say or run('2').  none — not a control (use your intent layer).
  function run(text, opts) {
    opts = opts || {};
    var q = norm(text);
    if (!q) return emit({ status: 'none', text: text, matches: [] });
    if (/^(show|show me) (the )?numbers$/.test(q)) { var all = commands(opts.root).filter(function (c) { return c.onScreen; }).map(function (c) { return { el: c.el, name: c.name }; }); showNumbers(all); announce(all.length + ' numbers shown. Say a number.'); return emit({ status: 'ask', text: text, matches: all }); }
    if (/^(hide|clear) (the )?numbers$|^cancel$/.test(q)) { clearNumbers(); return emit({ status: 'cancelled', text: text, matches: [] }); }
    if (/^(go )?back$/.test(q)) { clearNumbers(); doc.dispatchEvent(new CustomEvent('calm:back', { cancelable: true })) && global.history.back(); return emit({ status: 'back', text: text, matches: [] }); }
    var pick = numbered.length && pickNumber(q);
    if (pick) return emit({ status: activate(pick), text: text, target: pick, matches: [pick] });

    var ms = match(text, opts.root), bare = q.replace(VERBS, '');
    // what's on screen wins over what isn't: say what you see
    var seen = ms.filter(function (m) { return m.onScreen; }); if (seen.length && seen[0].score >= ms[0].score - .05) ms = seen.concat(ms.filter(function (m) { return !m.onScreen; }));
    var top = ms[0], second = ms[1];
    var exact = top && norm(top.name) === bare && !(second && norm(second.name) === bare && second.onScreen === top.onScreen);
    var clear = top && (exact || (top.score >= (opts.threshold || .75) || !second && top.score >= .65) && (!second || top.score - second.score >= .12 || top.onScreen && !second.onScreen));
    if (clear) return emit({ status: activate(top), text: text, target: top, matches: ms });
    if (top && top.score >= .6) {
      var close = ms.filter(function (m) { return top.score - m.score < .12 && m.onScreen === top.onScreen; });
      showNumbers(close);
      announce(close.length + ' matches for ' + text + '. Say a number.');
      return emit({ status: 'ask', text: text, matches: close });
    }
    clearNumbers();
    return emit({ status: 'none', text: text, matches: ms });
  }

  // ---------- announcements ----------
  var live;
  function announce(msg) {
    if (!live) { live = doc.createElement('div'); live.className = 'calm-sr-only'; live.setAttribute('aria-live', 'polite'); live.setAttribute('role', 'status'); doc.body.append(live); }
    live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30);
  }

  // ---------- speech engine (pluggable; none by default, so nothing listens unless you add one) ----------
  // engine = { start(handlers: { partial(text), final(text), error(err) }), stop() }
  var engine = null, listening = false;
  function setEngine(e) { engine = e; doc.documentElement.toggleAttribute('data-calm-voice', !!e); }
  function listen(opts) {
    if (!engine) { emit({ status: 'no-engine', text: '', matches: [] }); return false; }
    listening = true;
    engine.start({
      partial: function (t) { doc.dispatchEvent(new CustomEvent('calm:transcript', { detail: { text: t, final: false } })); },
      final: function (t) { listening = false; doc.dispatchEvent(new CustomEvent('calm:transcript', { detail: { text: t, final: true } })); if (!opts || opts.run !== false) run(t, opts); },
      error: function (err) { listening = false; emit({ status: 'error', text: '', matches: [], error: err }); }
    });
    return true;
  }
  function stop() { if (engine && listening) engine.stop(); listening = false; }
  function available() { return !!engine; }
  // For fields: send the words straight to handlers (no command run, no calm:voice). Returns a stop function, or null with no engine.
  function capture(h) {
    if (!engine) return null;
    if (listening) stop();
    listening = true;
    var done = false, end = function () { done = true; listening = false; };
    try {
      engine.start({
        partial: function (t) { if (!done) { h.partial && h.partial(t); doc.dispatchEvent(new CustomEvent('calm:transcript', { detail: { text: t, final: false } })); } },
        final: function (t) { if (done) return; end(); h.final && h.final(t); doc.dispatchEvent(new CustomEvent('calm:transcript', { detail: { text: t, final: true } })); },
        error: function (err) { if (done) return; end(); h.error && h.error(err); }
      });
    } catch (err) { end(); h.error && h.error(err); return null; }
    return function () { if (!done) { end(); try { engine.stop(); } catch (e) {} } };
  }
  // Opt-in browser engine. Note: Safari and Chrome may send audio to Apple or Google; prefer a local engine.
  function webSpeech(lang) {
    var SR = global.SpeechRecognition || global.webkitSpeechRecognition; if (!SR) return null;
    var rec;
    return {
      start: function (h) {
        rec = new SR(); rec.lang = lang || 'en-AU'; rec.interimResults = true; rec.continuous = false;
        rec.onresult = function (e) { var t = [].map.call(e.results, function (r) { return r[0].transcript; }).join(''); if (e.results[e.results.length - 1].isFinal) h.final(t); else h.partial(t); };
        rec.onerror = function (e) { h.error(e.error); };
        rec.start();
      },
      stop: function () { if (rec) rec.stop(); }
    };
  }

  // Live audit of the current page, including controls scripts created (chart legends, toasts...).
  // Returns [{ el, problem, name, label }]. Problems: 'no name', 'label not in name'.
  function audit(root) {
    var squash = function (x) { return norm(x).replace(/\s/g, ''); };
    return [].slice.call((root || doc).querySelectorAll(SELECTOR)).filter(visible).map(function (el) {
      var name = nameOf(el), label = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? '' : visibleText(el);
      if (!name) return { el: el, problem: 'no name', name: name, label: label };
      if (label && squash(name).indexOf(squash(label)) < 0) return { el: el, problem: 'label not in name', name: name, label: label };
      return null;
    }).filter(Boolean);
  }

  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && numbered.length) clearNumbers(); });

  Calm.voice = { run: run, audit: audit, match: match, commands: commands, nameOf: nameOf, visibleText: visibleText, showNumbers: function () { return run('show numbers'); }, clearNumbers: clearNumbers,
    announce: announce, setEngine: setEngine, listen: listen, stop: stop, available: available, capture: capture, engines: { webSpeech: webSpeech } };
})(typeof window !== 'undefined' ? window : this);
