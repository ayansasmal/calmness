/* CALMness talk button — one button, two ways of talking: hold to talk, or lock listening on.
   Looks, gestures and accessibility only. It never touches the microphone or the network: it reports events, the app drives it.

   <div class="calm-talk"></div>                       → a raised round button for the centre of a .calm-bottomnav
   <div class="calm-talk" data-placement="top"></div>  → a mic for a top bar
   <button data-talk-keep="#talk"></button>            → "Keep listening", for the panel a tap opens (the way in without a swipe)
   var talk = Calm.talk(el, options)                   → attach by hand (needed inside [data-calm-managed], e.g. React)

   Events on the element: calm:talkstart, calm:talkend, calm:talkcancel, calm:tap, calm:listenstart, calm:listenstop, calm:talkstate.
   calm:listenstart always fires synchronously inside the person's own pointerup, click or keydown, because iPhones only
   start audio from a direct action. A time limit can end a hold; it can never start listening. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;

  var TAP_MS = 350, LOCK_PX = 60, AWAY_PX = 80, SEEN_MS = 4000, RECOGNISED_MS = 1500, FADE_MS = 3000;
  var WORDS = {
    ask: 'Ask', askHint: 'Tap to type or keep listening, hold to talk', askHintTop: 'Hold to talk, or hold Space',
    holding: 'Release to send', holdingUp: 'Swipe up to keep listening', holdingDown: 'Swipe down to keep listening', keepKey: 'keep listening', cancelKey: 'cancel',
    armed: 'Release to keep listening', armedUp: 'Slide back down to undo', armedDown: 'Slide back up to undo',
    cancel: 'Cancel', cancelling: 'Release to cancel', cancellingHint: 'Slide back to keep talking',
    starting: 'Starting\u2026', startingHint: 'Not hearing you yet',
    listening: 'Listening', listeningHint: 'Tap the button to stop', stop: 'Stop listening', keep: 'Keep listening', still: 'Still listening',
    person: 'Listening is off', quiet: 'Off after 2 quiet minutes', hidden: 'Off while you were away', lost: 'Connection lost', failed: 'Couldn\u2019t start listening',
    again: 'Listen again', retry: 'Try again'
  };
  var OWN_SPACE = 'input, textarea, select, button, a, summary, audio, video, dialog, [contenteditable]:not([contenteditable="false"]), [role]:not([role="main"]):not([role="region"]):not([role="article"]):not([role="document"]):not([role="presentation"]):not([role="none"])';
  var uid = 0;

  function on(s) { return s === 'starting' || s === 'listening'; }
  function held(s) { return s === 'holding' || s === 'armed' || s === 'cancelling'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function onScreen(el) { return el.checkVisibility ? el.checkVisibility({ checkVisibilityCSS: true }) : el.getClientRects().length > 0; }

  function Talk(el, options) {
    var self = this;
    this.el = el; this.o = { lock: true, keys: true, lockKey: 'l', maxHold: 30000 };
    this.state = 'idle'; this.info = {}; this.press = null; this.space = false; this.swallow = 0; this.spent = null;
    /* An empty element is filled in; one that already holds a .calm-talk__button belongs to the app, which draws it from calm:talkstate. */
    this.own = !el.querySelector('.calm-talk__button');
    this.off = []; this.keeps = [];
    if (this.own) this.build();
    this.update(options || {});
    function add(t, type, fn, opt) { t.addEventListener(type, fn, opt); self.off.push(function () { t.removeEventListener(type, fn, opt); }); }
    var part = function (e, name) { return e.target.closest && e.target.closest('.calm-talk__' + name); };

    add(el, 'pointerdown', function (e) { if (part(e, 'button')) self.down(e); });
    add(el, 'pointermove', function (e) { self.move(e); });
    add(el, 'pointerup', function (e) { self.up(e); });
    add(el, 'pointercancel', function (e) { if (self.press && e.pointerId === self.press.id) { self.swallow = 0; self.cancel(); } });
    add(el, 'lostpointercapture', function (e) { if (self.press && e.pointerId === self.press.id) self.cancel(); });
    // A press must not move focus: a text box opened by a tap would lose it again to the click that follows.
    add(el, 'mousedown', function (e) { if (part(e, 'button')) e.preventDefault(); });
    add(el, 'contextmenu', function (e) { if (part(e, 'button')) e.preventDefault(); });
    add(el, 'dragstart', function (e) { e.preventDefault(); });
    add(el, 'touchmove', function (e) { if (self.press && e.cancelable) e.preventDefault(); }, { passive: false });
    add(el, 'click', function (e) {
      if (part(e, 'again')) return self.lock('again');
      if (!part(e, 'button')) return;
      // The click that ends a press was already handled by it. Keyboard, screen reader and voice clicks arrive on their own.
      if (e.detail && Date.now() - self.swallow < 700) { self.swallow = 0; return; }
      if (on(self.state)) self.stopListening('person'); else if (!held(self.state)) self.tap('click');
    });
    add(doc, 'keydown', function (e) { self.keydown(e); });
    add(doc, 'keyup', function (e) { self.keyup(e); });
    add(global, 'blur', function () { if (self.space || held(self.state)) { self.space = false; self.cancel(); } });
    add(doc, 'visibilitychange', function () { if (doc.hidden && held(self.state)) self.cancel(); });
    // A message that waits for the person has been seen once they touch anything else: it then fades by itself.
    add(doc, 'pointerdown', function (e) { if (self.state === 'off' && !el.contains(e.target)) self.fade(FADE_MS); }, true);
  }

  Talk.prototype = {
    constructor: Talk,
    word: function (k) { var w = this.o.words; return w && w[k] !== undefined ? w[k] : WORDS[k]; },
    top: function () { return this.el.getAttribute('data-placement') === 'top'; },
    fire: function (name, detail) {
      this.el.dispatchEvent(new CustomEvent('calm:' + name, { bubbles: true, detail: detail || {} }));
    },

    // ---------- looks ----------
    build: function () {
      var id = 'calm-talk-' + (++uid);
      this.el.innerHTML = '<button type="button" class="calm-talk__button" aria-describedby="' + id + '"><span class="calm-talk__disc"></span><span class="calm-talk__name"></span></button>' +
        '<span class="calm-talk__rail" aria-hidden="true"></span><div class="calm-talk__note" hidden></div><span class="calm-sr-only" id="' + id + '"></span>';
    },
    describe: function () {
      var s = this.state, w = this.word.bind(this), top = this.top(), i = this.info, d = { state: s, icon: 'mic', name: this.o.label || w('ask'), title: '', hint: '', action: '', noteIcon: '', keys: null };
      var canLock = this.o.lock, touch = this.press && this.press.touch;
      if (s === 'holding') {
        d.title = w('holding');
        if (this.space || (this.press && !touch)) d.keys = canLock ? [[this.o.lockKey, w('keepKey')], ['Esc', w('cancelKey')]] : [['Esc', w('cancelKey')]];
        else if (canLock && touch) d.hint = w(top ? 'holdingDown' : 'holdingUp');
      } else if (s === 'armed') { d.title = w('armed'); d.hint = w(top ? 'armedDown' : 'armedUp'); }
      else if (s === 'cancelling') { d.icon = 'x'; d.name = w('cancel'); d.title = w('cancelling'); d.hint = w('cancellingHint'); }
      else if (s === 'starting') { d.name = w('starting'); d.title = top ? w('startingHint') : w('starting'); d.hint = top ? '' : w('startingHint'); }
      else if (s === 'listening') {
        d.icon = 'square'; d.name = w('listening');
        if (i.heard) { d.icon = 'check'; d.noteIcon = 'check'; d.title = i.heard; d.hint = top ? '' : w('still'); }
        else if (!top && i.fresh) { d.title = w('listening'); d.hint = w('listeningHint'); }
      } else if (s === 'off') {
        var bad = i.reason === 'lost' || i.reason === 'failed';
        d.reason = i.reason; d.noteIcon = bad ? 'triangle-alert' : 'mic-off'; d.title = i.title || w(i.reason);
        d.action = i.action === false || !canLock || i.reason === 'person' ? '' : i.action || w(bad ? 'retry' : 'again');
      } else if (i.heard) { d.icon = 'check'; d.noteIcon = 'check'; d.title = i.heard; }
      return d;
    },
    render: function () {
      var el = this.el, d = this.describe(), s = this.state, i = this.info;
      el.setAttribute('data-state', s);
      el.toggleAttribute('data-heard', !!i.heard);
      if (s === 'off') el.setAttribute('data-reason', i.reason); else el.removeAttribute('data-reason');
      if (this.o.lock) el.removeAttribute('data-lock'); else el.setAttribute('data-lock', 'off');
      el.toggleAttribute('data-rail', !!(this.o.lock && this.press && this.press.touch && (s === 'holding' || s === 'armed')));
      if (this.own) {
        var q = function (n) { return el.querySelector('.calm-talk__' + n); }, b = q('button'), note = q('note'), again = q('again');
        var focused = again && doc.activeElement === again;
        q('disc').innerHTML = Calm.icon(d.icon);
        q('name').textContent = d.name;
        var said = on(s) ? this.word('stop') : this.o.label || this.word('ask'), hint = on(s) ? '' : this.word(this.top() ? 'askHintTop' : 'askHint');
        // While on, the name must hold the visible word (WCAG 2.5.3), whatever language the words are in.
        if (on(s) && said.toLowerCase().indexOf(d.name.toLowerCase()) < 0) said = d.name + ' ' + said;
        b.setAttribute('aria-label', said);
        b.setAttribute('data-calm-tip', on(s) ? said : hint);
        el.lastElementChild.textContent = hint;
        q('rail').innerHTML = this.top() ? Calm.icon('chevron-down') + Calm.icon(s === 'armed' ? 'lock' : 'lock-open') : Calm.icon(s === 'armed' ? 'lock' : 'lock-open') + Calm.icon('chevron-up');
        note.hidden = !d.title;
        note.innerHTML = !d.title ? '' : (d.noteIcon ? Calm.icon(d.noteIcon) : s === 'listening' ? '<span class="calm-talk__live"></span>' : '') +
          '<span class="calm-talk__text"><b>' + esc(d.title) + '</b>' + (d.hint ? '<small>' + esc(d.hint) + '</small>' : '') + '</span>' +
          (d.keys ? d.keys.map(function (k) { return '<span class="calm-talk__key"><kbd>' + esc(k[0].length === 1 ? k[0].toUpperCase() : k[0]) + '</kbd>' + esc(k[1]) + '</span>'; }).join('') : '') +
          (d.action ? '<button type="button" class="calm-talk__again">' + esc(d.action) + '</button>' : '');
        if (focused) (q('again') || b).focus({ preventScroll: true });
      }
      this.keeps.forEach(function (k) { k.draw(); });
      this.fire('talkstate', d);
      return d;
    },
    /** Changes what is shown. Nothing here fires a talk or listen event. */
    show: function (state, info) {
      if (this.gone) return; // a late answer from the microphone, after the button was removed
      var was = this.state;
      clearTimeout(this.timer);
      this.state = state; this.info = info || {};
      var d = this.render();
      // Holding is silent: speaking then would talk over the person.
      var say = state === 'off' || state === 'armed' || state === 'cancelling' || this.info.heard ? d.title
        : state === 'starting' && was !== 'starting' ? this.word('starting') : state === 'listening' && !on(was) || state === 'listening' && was === 'starting' ? this.word('listening') + '. ' + this.word('listeningHint') : '';
      if (say && Calm.voice) Calm.voice.announce(say);
      if (state === 'off' && this.info.reason === 'person') this.fade(FADE_MS);
      return d;
    },
    fade: function (ms) { var self = this; clearTimeout(this.timer); this.timer = setTimeout(function () { if (self.state === 'off') self.show('idle'); }, ms); },

    // ---------- one command ----------
    begin: function (by) {
      var self = this;
      this.at = Date.now(); this.by = by;
      this.show('holding');
      clearTimeout(this.limit);
      // The limit sends what was said (or drops it, if sliding away). It never locks, even when armed: no person acted.
      if (this.o.maxHold > 0) this.limit = setTimeout(function () { if (self.state === 'cancelling') self.cancel('away'); else if (held(self.state)) self.end('talkend', { by: by, reason: 'limit' }); }, this.o.maxHold);
      this.fire('talkstart', { by: by });
    },
    end: function (name, detail) {
      clearTimeout(this.limit);
      detail.ms = Date.now() - this.at;
      this.release();
      this.show('idle');
      this.fire(name, detail);
    },
    release: function () {
      var p = this.press; this.press = null;
      if (p) this.spent = p.id; // still down, perhaps: its click is not a tap
      if (p && p.target.hasPointerCapture && p.target.hasPointerCapture(p.id)) p.target.releasePointerCapture(p.id);
    },
    tap: function (by) { if (this.state !== 'idle') this.show('idle'); this.fire('tap', { by: by }); },
    cancel: function (reason) { if (held(this.state)) this.end('talkcancel', { by: this.by, reason: reason || 'interrupted' }); else this.release(); },

    // ---------- the lock ----------
    lock: function (by) {
      if (this.gone || !this.o.lock || on(this.state)) return;
      if (held(this.state)) { // what was said while holding is dropped
        clearTimeout(this.limit); this.release();
        this.fire('talkcancel', { by: this.by, reason: 'lock', ms: Date.now() - this.at });
      }
      this.show('starting');
      this.fire('listenstart', { by: by });
    },
    stopListening: function (reason, info) {
      var was = on(this.state);
      if (held(this.state)) this.cancel();
      this.show('off', Object.assign({}, info, { reason: reason }));
      if (was) this.fire('listenstop', { reason: reason });
    },

    /** A "Keep listening" button anywhere else, usually first in the panel a tap opens. It says Stop while on, and hides when not offered. */
    keep: function (el) {
      if (typeof el === 'string') el = doc.querySelector(el);
      if (!el) return null;
      if (el.__calmKeep) return el.__calmKeep;
      var self = this, shown = '', ask = el.closest('.calm-ask');
      function draw() {
        var live = on(self.state), now = self.word(live ? 'stop' : 'keep');
        el.hidden = !self.o.lock;
        el.toggleAttribute('data-on', live);
        if (shown === now) return;
        shown = now;
        el.innerHTML = Calm.icon(live ? 'mic-off' : 'audio-lines') + '<span>' + esc(now) + '</span>' +
          (!live && self.o.keys && self.o.lockKey ? '<span class="calm-talk-keep__keys" aria-hidden="true"><kbd>Space</kbd>+<kbd>' + esc(self.o.lockKey.toUpperCase()) + '</kbd></span>' : '');
      }
      function click() {
        if (on(self.state)) self.stopListening('person'); else self.lock('lock');
        if (ask && ask.contains(doc.activeElement)) doc.activeElement.blur(); // the panel under an ask box closes, and Esc and Space are the button's again
      }
      function stay(e) { e.preventDefault(); } // Safari: pressing a button would close a panel that is open by focus
      function away(e) { if (e.key === 'Escape' && !e.defaultPrevented && !on(self.state) && ask.contains(doc.activeElement)) { e.preventDefault(); doc.activeElement.blur(); } }
      el.classList.add('calm-talk-keep'); if (!el.getAttribute('type')) el.setAttribute('type', 'button');
      el.addEventListener('click', click); el.addEventListener('mousedown', stay); if (ask) ask.addEventListener('keydown', away);
      var k = { draw: draw }; this.keeps.push(k); draw();
      el.__calmKeep = function () {
        el.removeEventListener('click', click); el.removeEventListener('mousedown', stay); if (ask) ask.removeEventListener('keydown', away);
        self.keeps = self.keeps.filter(function (x) { return x !== k; });
        el.innerHTML = ''; el.hidden = false; el.removeAttribute('data-on'); delete el.__calmKeep;
      };
      k.undo = el.__calmKeep;
      return el.__calmKeep;
    },

    // ---------- pointer ----------
    down: function (e) {
      if (this.press || e.button || e.isPrimary === false || held(this.state)) return;
      this.swallow = 0; this.spent = null;
      this.press = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', target: e.target, stop: on(this.state) };
      try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
      if (!this.press.stop) this.begin(this.press.touch ? 'touch' : 'mouse');
    },
    read: function (e) {
      var p = this.press, dx = e.clientX - p.x, dy = e.clientY - p.y, toward = this.top() ? dy : -dy;
      if (this.o.lock && p.touch && toward >= LOCK_PX && toward > Math.abs(dx)) return 'armed';
      return Math.sqrt(dx * dx + dy * dy) > AWAY_PX ? 'cancelling' : 'holding';
    },
    move: function (e) {
      if (!this.press || e.pointerId !== this.press.id || this.press.stop) return;
      var s = this.read(e); if (s !== this.state && held(this.state)) this.show(s);
    },
    up: function (e) {
      var p = this.press;
      if (!p && e.pointerId === this.spent) { this.spent = null; this.swallow = Date.now(); return; }
      if (!p || e.pointerId !== p.id) return;
      this.swallow = Date.now();
      this.spent = null;
      var s = this.read(e); // the last word is where the finger lifts: a fast flick may have sent no moves
      if (p.stop) { this.release(); if (s !== 'cancelling') this.stopListening('person'); return; }
      if (s === 'armed') this.lock('swipe');
      else if (s === 'cancelling') this.cancel('away');
      else if (Date.now() - this.at < TAP_MS) { this.cancel('tap'); this.tap(p.touch ? 'touch' : 'mouse'); }
      else this.end('talkend', { by: this.by, reason: 'release' });
    },

    // ---------- keyboard ----------
    keydown: function (e) {
      var k = e.key;
      if (e.code === 'Space' && this.space) return e.preventDefault(); // still down: no scrolling, no repeats
      if (e.defaultPrevented || !onScreen(this.el)) return;
      var mods = e.ctrlKey || e.metaKey || e.altKey, t = e.target, mine = t.closest && t.closest('.calm-talk__button') && this.el.contains(t);
      if (e.code === 'Space' && !mods && !e.shiftKey && !e.repeat && !this.press) {
        if (!mine && (!this.o.keys || on(this.state) || (t.closest && t.closest(OWN_SPACE)) || doc.querySelector('dialog[open]'))) return;
        e.preventDefault(); this.space = true; this.mine = !!mine;
        if (on(this.state)) this.stopListening('person'); else this.begin(mine ? 'key' : 'space');
      } else if (held(this.state) && this.o.lock && this.o.lockKey && !mods && !e.repeat && k && k.toLowerCase() === this.o.lockKey) {
        e.preventDefault(); this.lock('key');
      } else if (k === 'Escape' && !e.repeat) {
        if (held(this.state)) { e.preventDefault(); this.swallow = Date.now(); this.cancel('escape'); }
        else if (this.state !== 'idle' && !this.covered()) {
          e.preventDefault();
          if (on(this.state)) this.stopListening('person'); else this.show('idle');
        }
      }
    },
    keyup: function (e) {
      if (e.code !== 'Space' || !this.space) return;
      e.preventDefault(); this.space = false; // also stops the browser's own click on a focused button
      if (!held(this.state) || this.press) return;
      if (Date.now() - this.at < TAP_MS) { this.cancel('tap'); if (this.mine) this.tap('key'); }
      else this.end('talkend', { by: this.by, reason: 'release' });
    },
    /** Something else on screen is waiting for Escape: a dialog, an open menu or a dropdown list. */
    covered: function () {
      var d = doc.querySelector('dialog[open], .calm-menu:popover-open'), a = doc.activeElement;
      return !!(d && !d.contains(this.el)) || !!(a && a.getAttribute('aria-expanded') === 'true');
    },

    // ---------- for the app ----------
    update: function (options) {
      if (this.gone) return this.api;
      var lock = this.o.lock;
      for (var k in options) if (options[k] !== undefined) this.o[k] = options[k];
      if (lock && !this.o.lock && this.state === 'armed') this.state = 'holding';
      this.render();
      return this.api;
    },
    listening: function () {
      if (!on(this.state)) return; // the person already turned it off
      var self = this;
      this.show('listening', { fresh: true });
      this.timer = setTimeout(function () { if (self.state === 'listening') self.show('listening'); }, SEEN_MS);
    },
    recognised: function (text) {
      if (held(this.state)) return;
      var self = this, back = on(this.state) ? 'listening' : 'idle';
      this.show(back, { heard: text });
      this.timer = setTimeout(function () { self.show(back); }, RECOGNISED_MS);
    },
    destroy: function () {
      if (this.gone) return;
      // Whatever is running ends first, while the app can still hear it: otherwise the microphone would stay on.
      this.gone = true;
      var s = this.state; this.state = 'idle';
      if (held(s)) this.fire('talkcancel', { by: this.by, reason: 'interrupted', ms: Date.now() - this.at });
      else if (on(s)) this.fire('listenstop', { reason: 'removed' });
      clearTimeout(this.timer); clearTimeout(this.limit); this.release();
      this.off.forEach(function (f) { f(); }); this.keeps.slice().forEach(function (k) { k.undo(); });
      if (this.own) this.el.innerHTML = '';
      ['data-state', 'data-heard', 'data-reason', 'data-lock', 'data-rail'].forEach(function (a) { this.el.removeAttribute(a); }, this);
      delete this.el.__calmTalk;
    }
  };

  function talk(el, options) {
    if (typeof el === 'string') el = doc.querySelector(el);
    if (!el) return null;
    if (el.__calmTalk) return options ? el.__calmTalk.update(options) : el.__calmTalk;
    var t = new Talk(el, options);
    t.api = {
      el: el,
      get state() { return t.state; },
      lock: function () { t.lock('lock'); },
      keep: function (el) { return t.keep(el); },
      listening: function () { t.listening(); },
      recognised: function (text) { t.recognised(text); },
      stop: function (reason, info) { t.stopListening(reason || 'person', info); },
      cancel: function () { t.cancel(); },
      show: function (state, info) { t.show(state, info); },
      update: function (o) { return t.update(o || {}); },
      destroy: function () { t.destroy(); }
    };
    el.__calmTalk = t.api;
    return t.api;
  }
  Calm.talk = talk;

  Calm.use(function (root) {
    var list = [].slice.call(root.querySelectorAll ? root.querySelectorAll('.calm-talk') : []);
    if (root.nodeType === 1 && root.matches('.calm-talk')) list.push(root);
    list.forEach(function (el) { if (!el.__calmTalk && !Calm.managed(el)) talk(el, el.getAttribute('data-lock') === 'off' ? { lock: false } : undefined); });
    var keeps = [].slice.call(root.querySelectorAll ? root.querySelectorAll('[data-talk-keep]') : []);
    if (root.nodeType === 1 && root.matches('[data-talk-keep]')) keeps.push(root);
    keeps.forEach(function (el) {
      if (el.__calmKeep || Calm.managed(el)) return;
      var host = doc.querySelector(el.getAttribute('data-talk-keep') || '.calm-talk'); if (host && host.matches('.calm-talk')) talk(host).keep(el);
    });
  });
})(typeof window !== 'undefined' ? window : this);
