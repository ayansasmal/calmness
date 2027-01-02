/* CALMness forms and states: notices, forms, password reveal, upload.
   - .calm-notice: a message that stays in the page. data-calm-offline shows one only while the device is offline.
   - form.calm-form: says what needs fixing next to each field and in one summary, keeps track of unsaved changes.
   - input[type=password] in a field gets a show/hide button; .calm-upload takes files by click, drop or paste.
   Needs calmness.js. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;
  var DONE = '__calmForm', uid = 0;
  function once(el, key) { el[DONE] = el[DONE] || {}; if (el[DONE][key]) return false; el[DONE][key] = true; return true; }
  function $$(root, sel) {
    var list = [].slice.call((root.querySelectorAll ? root : doc).querySelectorAll(sel)); if (root.nodeType === 1 && root.matches(sel)) list.unshift(root);
    return list.filter(function (el) { return !Calm.managed(el); });
  }
  function emit(el, name, detail) { el.dispatchEvent(new CustomEvent('calm:' + name, { bubbles: true, detail: detail })); }
  function make(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function hintButton(cls, name, ic) { var b = make('button', cls); b.type = 'button'; b.setAttribute('aria-label', name); b.setAttribute('data-calm-tip', name); b.innerHTML = Calm.icon(ic); return b; }

  // ---------- notice ----------
  var ICON = { info: 'info', success: 'circle-check', warning: 'triangle-alert', danger: 'circle-alert' };
  function notices(root) {
    $$(root, '.calm-notice').forEach(function (n) {
      if (!once(n, 'notice')) return;
      if (!n.hasAttribute('role')) n.setAttribute('role', n.dataset.tone === 'danger' ? 'alert' : 'status');
      if (!n.querySelector(':scope > .calm-icon, :scope > i[data-icon]')) n.insertAdjacentHTML('afterbegin', Calm.icon(n.hasAttribute('data-calm-offline') ? 'wifi-off' : ICON[n.dataset.tone] || 'info'));
      n.addEventListener('click', function (e) { if (e.target.closest('[data-calm-dismiss]')) { n.hidden = true; emit(n, 'dismiss', { id: n.id }); } });
    });
    online();
  }
  function online() { [].forEach.call(doc.querySelectorAll('.calm-notice[data-calm-offline]'), function (n) { n.hidden = global.navigator.onLine !== false; }); }
  global.addEventListener('online', online); global.addEventListener('offline', online);

  // ---------- form ----------
  var KINDS = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea';
  function labelOf(c) {
    var g = c.type === 'radio' && c.closest('fieldset'), l = g ? g.querySelector('legend') : c.closest('.calm-field') && c.closest('.calm-field').querySelector('.calm-field__label') || c.labels && c.labels[0];
    return l ? [].map.call(l.childNodes, function (n) { return n.nodeType === 3 ? n.nodeValue : n.classList && n.classList.contains('calm-field__optional') ? '' : n.textContent; }).join('').trim() : c.getAttribute('aria-label') || c.name || 'This field';
  }
  function messageFor(c) {
    var v = c.validity, d = c.dataset; if (v.valid) return ''; var name = labelOf(c);
    if (v.customError) return c.validationMessage;
    if (v.valueMissing) return d.missing || (c.type === 'checkbox' ? 'Tick this to go on.' : c.type === 'radio' || c.tagName === 'SELECT' ? 'Choose one.' : 'Enter the ' + (/^[A-Z][a-z]/.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name) + '.');
    if (d.error) return d.error;
    if (v.rangeUnderflow) return 'Use ' + c.min + ' or more.'; if (v.rangeOverflow) return 'Use ' + c.max + ' or less.';
    if (v.tooShort) return 'Use at least ' + c.minLength + ' characters.'; if (v.typeMismatch && c.type === 'email') return 'Check the email address, for example name@example.com.';
    return c.validationMessage;
  }
  function Form(form) {
    var tried = false, summary = null, first, bar = form.querySelector('.calm-savebar'), self = this;
    form.noValidate = true;
    function controls() { return [].filter.call(form.querySelectorAll(KINDS), function (c) { return c.willValidate && !c.closest('.calm-combo__pop'); }); }
    function snap() { return JSON.stringify([].map.call(form.elements, function (c) { return !c.name && !c.id || c.type === 'file' ? 0 : /checkbox|radio/.test(c.type) ? c.checked : c.value; })); }
    function values() { var o = {}; new FormData(form).forEach(function (v, k) { if (k in o) o[k] = [].concat(o[k], v); else o[k] = v; }); return o; }
    function mark(c, text) {
      var box = c.closest('.calm-field') || c.closest('.calm-checks') || c.closest('.calm-upload'); if (!box) { if (text) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); return; }
      var err = box.querySelector(':scope > .calm-field__error');
      if (!text) { box.removeAttribute('data-invalid'); if (err) err.remove(); return; }
      if (!err) { err = make('span', 'calm-field__error'); box.appendChild(err); }
      if (err.textContent !== text) err.textContent = text; box.setAttribute('data-invalid', '');
    }
    function check() { var seen = [], bad = []; controls().forEach(function (c) { if (c.type === 'radio') { if (seen.indexOf(c.name) >= 0) return; seen.push(c.name); } var m = messageFor(c); mark(c, m); if (m) bad.push([c, m]); }); return bad; }
    function summarise(bad) {
      if (!bad.length) { if (summary) { summary.remove(); summary = null; } return; }
      if (!summary) { summary = make('div', 'calm-notice calm-form__summary'); summary.dataset.tone = 'danger'; summary.tabIndex = -1; form.prepend(summary); }
      summary.innerHTML = Calm.icon('circle-alert') + '<div class="calm-notice__text"><strong class="calm-notice__title"></strong><ul></ul></div>'; once(summary, 'notice'); summary.setAttribute('role', 'group');
      var title = summary.querySelector('strong'); title.id = title.id || 'calm-sum' + (++uid); title.textContent = bad.length === 1 ? 'One thing to fix' : bad.length + ' things to fix'; summary.setAttribute('aria-labelledby', title.id);
      bad.forEach(function (b) { var li = make('li'), a = make('button', 'calm-link', labelOf(b[0]) + ': ' + b[1]); a.type = 'button'; a.addEventListener('click', function () { b[0].focus(); }); li.appendChild(a); summary.querySelector('ul').appendChild(li); });
    }
    function dirty() { var d = snap() !== first; if (d !== form.hasAttribute('data-dirty')) { form.toggleAttribute('data-dirty', d); if (bar) bar.hidden = !d; emit(form, 'dirty', { dirty: d }); } return d; }
    form.addEventListener('submit', function (e) {
      e.preventDefault(); tried = true; var bad = check(); summarise(bad);
      if (bad.length) { if (bad.length === 1) bad[0][0].focus(); else summary.focus(); return; }
      emit(form, 'submit', { values: values(), form: form });
    });
    // Nothing is called wrong before the first try; after it, each field clears the moment it is right.
    form.addEventListener('input', function (e) { dirty(); if (tried && e.target.willValidate) { if (e.target.validity.customError) e.target.setCustomValidity(''); if (e.target.validity.valid) { mark(e.target, ''); if (summary) summarise(controls().map(function (c) { return [c, messageFor(c)]; }).filter(function (b, i, all) { return b[1] && !(b[0].type === 'radio' && all.slice(0, i).some(function (x) { return x[0].name === b[0].name; })); })); } } });
    form.addEventListener('change', dirty); form.addEventListener('calm:change', dirty);
    form.addEventListener('reset', function () { setTimeout(function () { tried = false; controls().forEach(function (c) { c.setCustomValidity(''); mark(c, ''); }); summarise([]); dirty(); }); });
    global.addEventListener('beforeunload', function (e) { if (form.isConnected && form.hasAttribute('data-guard') && form.hasAttribute('data-dirty')) e.preventDefault(); });
    self.dirty = dirty;
    self.saved = function () { first = snap(); tried = false; dirty(); };
    self.errors = function (map) { Object.keys(map || {}).forEach(function (k) { var c = form.elements[k]; c = c && c.length && !c.tagName ? c[0] : c; if (c) c.setCustomValidity(map[k]); }); tried = true; var bad = check(); summarise(bad); if (bad.length) bad.length === 1 ? bad[0][0].focus() : summary.focus(); };
    first = snap(); if (bar) bar.hidden = true;
  }
  function form(el) { el = typeof el === 'string' ? doc.querySelector(el) : el; if (!el) return null; return el.__calmFormApi || (el.__calmFormApi = new Form(el)); }
  Calm.form = form;

  // ---------- password ----------
  function passwords(root) {
    $$(root, '.calm-field__control > input[type="password"]').forEach(function (i) {
      if (!once(i, 'reveal') || i.hasAttribute('data-no-reveal')) return;
      var b = hintButton('calm-field__reveal', 'Show password', 'eye'); b.setAttribute('data-calm-voice', 'off'); i.insertAdjacentElement('afterend', b);
      function set(on) { i.type = on ? 'text' : 'password'; b.innerHTML = Calm.icon(on ? 'eye-off' : 'eye'); var n = on ? 'Hide password' : 'Show password'; b.setAttribute('aria-label', n); b.setAttribute('data-calm-tip', n); }
      b.addEventListener('click', function (e) { e.preventDefault(); set(i.type === 'password'); i.focus(); });
      if (i.form) i.form.addEventListener('submit', function () { set(false); }); // never left readable, and password managers see a password
    });
  }

  // ---------- upload ----------
  function size(n) { return n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + ' KB' : (n / 1e6).toFixed(1) + ' MB'; }
  function accepts(input, f) { var a = input.accept; return !a || a.split(',').some(function (t) { t = t.trim().toLowerCase(); return t.charAt(0) === '.' ? f.name.toLowerCase().slice(-t.length) === t : t.slice(-2) === '/*' ? f.type.indexOf(t.slice(0, -1)) === 0 : f.type === t; }); }
  function uploads(root) {
    $$(root, '.calm-upload').forEach(function (u) {
      var input = u.querySelector('input[type="file"]'); if (!input || !once(u, 'upload')) return;
      var list = u.querySelector('.calm-upload__list') || u.appendChild(make('ul', 'calm-upload__list')), files = [], max = (+u.dataset.maxMb || 0) * 1e6;
      if (!u.querySelector('.calm-upload__drop > .calm-icon, .calm-upload__drop > i')) u.querySelector('.calm-upload__drop').insertAdjacentHTML('afterbegin', Calm.icon('upload'));
      function put() { try { var t = new DataTransfer(); files.forEach(function (f) { t.items.add(f); }); input.files = t.files; } catch (e) { /* older browsers: the event still carries the files */ } }
      function error(text) { var e = u.querySelector(':scope > .calm-field__error'); if (!text) { if (e) e.remove(); return; } if (!e) { e = make('span', 'calm-field__error'); e.setAttribute('role', 'alert'); u.insertBefore(e, list); } e.textContent = text; }
      function draw() {
        [].forEach.call(list.querySelectorAll('img'), function (i) { URL.revokeObjectURL(i.src); }); list.innerHTML = '';
        files.forEach(function (f, n) {
          var li = make('li', 'calm-upload__file'), t = make('span', 'calm-upload__thumb');
          if (/^image\/(?!svg|hei)/.test(f.type)) { var img = make('img'); img.alt = ''; img.src = URL.createObjectURL(f); t.appendChild(img); } else t.innerHTML = Calm.icon('file');
          var x = hintButton('calm-btn', 'Remove ' + f.name, 'x'); x.dataset.variant = 'ghost'; x.setAttribute('data-icon-only', '');
          x.addEventListener('click', function () { files.splice(n, 1); error(''); put(); draw(); tell(); var next = list.querySelectorAll('button')[Math.min(n, files.length - 1)] || input; next.focus(); });
          li.append(t, make('span', 'calm-upload__name', f.name), make('span', 'calm-upload__size', size(f.size)), x); list.appendChild(li);
        });
      }
      function tell() { emit(u, 'change', { files: files.slice() }); if (Calm.voice) Calm.voice.announce(files.length === 1 ? files[0].name + ' added' : files.length + ' files'); }
      function add(more) {
        var no = []; more = [].filter.call(more, function (f) { if (!accepts(input, f)) { no.push(f.name + " isn't a type this takes."); return false; } if (max && f.size > max) { no.push(f.name + ' is ' + size(f.size) + '. The limit is ' + u.dataset.maxMb + ' MB.'); return false; } return true; });
        error(no.join(' ')); if (!more.length) { put(); return; }
        files = input.multiple ? files.concat(more) : more.slice(0, 1); put(); draw(); tell();
      }
      input.addEventListener('change', function (e) { e.stopPropagation(); add(input.files); });
      ['dragenter', 'dragover'].forEach(function (t) { u.addEventListener(t, function (e) { e.preventDefault(); u.setAttribute('data-over', ''); }); });
      u.addEventListener('dragleave', function (e) { if (!u.contains(e.relatedTarget)) u.removeAttribute('data-over'); });
      u.addEventListener('drop', function (e) { e.preventDefault(); u.removeAttribute('data-over'); if (!input.disabled) add(e.dataTransfer.files); });
      u.addEventListener('paste', function (e) { if (e.clipboardData && e.clipboardData.files.length) { e.preventDefault(); add(e.clipboardData.files); } });
      u.addEventListener('calm:clear', function () { files = []; error(''); put(); draw(); });
    });
  }

  Calm.use(function (root) { notices(root); passwords(root); uploads(root); $$(root, 'form.calm-form').forEach(form); });
})(typeof window !== 'undefined' ? window : this);
