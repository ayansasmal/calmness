/* CALMness charts — dependency-free, interactive SVG charts that use the CALMness tokens.
   Types: line, area, bar (grouped, stacked, horizontal, combo with line), donut, pie, sparkline, gauge, heatmap, scatter.
   Calm.chart(el, { type, data, options }) or <div data-calm-chart="line"><script type="application/json">{…}</script></div>
   Colours come from CSS variables, so charts follow light/dark and the app accent without re-rendering. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;

  var reduced = Calm.reduced || { matches: false };
  var uid = 0;
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };

  // ---------- colours ----------
  // 'chart-3' | 'accent' | 'gain' | 'loss' | 'warning' | 'danger' | 'success' | any CSS colour
  var TONES = { accent: 'var(--calm-accent-9)', gain: 'var(--calm-gain)', loss: 'var(--calm-loss)', warning: 'var(--calm-warning)', danger: 'var(--calm-danger)', success: 'var(--calm-success)', muted: 'var(--calm-ink-faint)' };
  function color(c, i, single) {
    if (c == null) return single ? TONES.accent : 'var(--calm-chart-' + ((i % 7) + 1) + ')';
    if (TONES[c]) return TONES[c];
    if (/^chart-\d$/.test(c)) return 'var(--calm-' + c + ')';
    if (/^[a-z]+-\d{1,2}$/.test(c)) return 'var(--calm-' + c + ')';
    return c;
  }

  // ---------- formatting ----------
  var fmts = {};
  function nf(key, o) { return fmts[key] || (fmts[key] = new Intl.NumberFormat('en-AU', o)); }
  function fmt(v, f, compact) {
    if (v == null || isNaN(v)) return '–';
    if (typeof f === 'function') return f(v, compact);
    var big = Math.abs(v) >= 10000;
    if (f === 'currency') return compact
      ? nf('cc', { style: 'currency', currency: 'AUD', notation: 'compact', maximumFractionDigits: 1 }).format(v)
      : (big || Number.isInteger(v) ? nf('c0', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }) : nf('c2', { style: 'currency', currency: 'AUD', minimumFractionDigits: 2, maximumFractionDigits: 2 })).format(v);
    if (f === 'percent') return nf('p', { maximumFractionDigits: 1 }).format(v) + '%';
    if (typeof f === 'string' && f.indexOf('unit:') === 0) return nf('u', { maximumFractionDigits: 1 }).format(v) + f.slice(5);
    return compact ? nf('nc', { notation: 'compact', maximumFractionDigits: 1 }).format(v) : nf('n', { maximumFractionDigits: 2 }).format(v);
  }
  var ISO = /^\d{4}-\d{2}(-\d{2})?(T|$)/;
  function asDate(s) { return typeof s === 'string' && ISO.test(s) ? new Date(s.length === 7 ? s + '-01T00:00' : s.length === 10 ? s + 'T00:00' : s) : null; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var LMON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WDS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  // mode: 'long' (tooltips), 'year' (axis label that also needs the year), default short axis label
  function fmtLabel(s, mode) {
    var d = asDate(s); if (!d) return String(s);
    if (s.length === 7) return mode === 'long' ? LMON[d.getMonth()] + ' ' + d.getFullYear() : MON[d.getMonth()] + (mode === 'year' ? ' ' + String(d.getFullYear()).slice(2) : '');
    if (s.length > 10) { var hh = d.getHours(), mm = ('0' + d.getMinutes()).slice(-2); return (mode === 'long' ? d.getDate() + ' ' + MON[d.getMonth()] + ', ' : '') + ((hh % 12) || 12) + ':' + mm + (hh < 12 ? 'am' : 'pm'); }
    return mode === 'long' ? WD[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() : d.getDate() + ' ' + MON[d.getMonth()] + (mode === 'year' ? ' ' + String(d.getFullYear()).slice(2) : '');
  }
  // Axis labels: add the year where it changes (and on the first label) when the range crosses years.
  function axisLabels(labels, custom) {
    if (custom) return labels.map(custom);
    var ds = labels.map(asDate), multi = ds[0] && ds[ds.length - 1] && ds[0].getFullYear() !== ds[ds.length - 1].getFullYear();
    return labels.map(function (l, i) { var d = ds[i]; if (!d) return String(l); var yr = multi && (i === 0 || ds[i - 1] && ds[i - 1].getFullYear() !== d.getFullYear()); return fmtLabel(l, yr ? 'year' : ''); });
  }

  // ---------- text width (for axis padding and label thinning) ----------
  var ctx;
  function textW(s) {
    if (!ctx) { ctx = doc.createElement('canvas').getContext('2d'); }
    ctx.font = '500 12px "Atkinson Hyperlegible Next", "Atkinson Fallback", system-ui, sans-serif';
    return ctx.measureText(String(s)).width;
  }

  // ---------- scales ----------
  function nice(lo, hi, count) {
    if (!isFinite(lo) || !isFinite(hi)) { lo = 0; hi = 1; }
    if (lo === hi) { var d = Math.abs(lo) || 1; lo -= d * 0.5; hi += d * 0.5; }
    var span = hi - lo, step = Math.pow(10, Math.floor(Math.log10(span / count))), err = count / span * step;
    if (err <= 0.15) step *= 10; else if (err <= 0.35) step *= 5; else if (err <= 0.75) step *= 2;
    var a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step, ticks = [];
    for (var v = a; v <= b + step / 2; v += step) ticks.push(Math.abs(v) < step / 1e6 ? 0 : +v.toPrecision(12));
    return { lo: a, hi: b, ticks: ticks };
  }

  // Largest-Triangle-Three-Buckets: keeps the shape of long series with far fewer points. Returns kept indices.
  function lttb(vals, keep) {
    var n = vals.length; if (keep >= n || keep < 3) return vals.map(function (_, i) { return i; });
    var out = [0], every = (n - 2) / (keep - 2), a = 0;
    for (var i = 0; i < keep - 2; i++) {
      var s = Math.floor((i + 1) * every) + 1, e = Math.min(Math.floor((i + 2) * every) + 1, n), ax = 0, ay = 0, c = 0;
      for (var j = s; j < e; j++) if (vals[j] != null) { ax += j; ay += vals[j]; c++; }
      if (c) { ax /= c; ay /= c; }
      var rs = Math.floor(i * every) + 1, re = Math.floor((i + 1) * every) + 1, best = -1, pick = rs;
      for (var k = rs; k < re; k++) {
        if (vals[k] == null) continue;
        var ar = Math.abs((a - ax) * (vals[k] - vals[a]) - (a - k) * (ay - vals[a]));
        if (ar > best) { best = ar; pick = k; }
      }
      out.push(pick); a = pick;
    }
    out.push(n - 1); return out;
  }

  // ---------- paths ----------
  // Monotone cubic (Fritsch–Carlson): smooth without overshooting the data.
  function monotone(p) {
    var n = p.length; if (n < 3) return linear(p);
    var m = [], t = [], k;
    for (k = 0; k < n - 1; k++) m[k] = (p[k + 1][1] - p[k][1]) / ((p[k + 1][0] - p[k][0]) || 1);
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (k = 1; k < n - 1; k++) t[k] = m[k - 1] * m[k] <= 0 ? 0 : (m[k - 1] + m[k]) / 2;
    for (k = 0; k < n - 1; k++) {
      if (m[k] === 0) { t[k] = t[k + 1] = 0; continue; }
      var a = t[k] / m[k], b = t[k + 1] / m[k], s = a * a + b * b;
      if (s > 9) { var tau = 3 / Math.sqrt(s); t[k] = tau * a * m[k]; t[k + 1] = tau * b * m[k]; }
    }
    var d = 'M' + r1(p[0][0]) + ',' + r1(p[0][1]);
    for (k = 0; k < n - 1; k++) {
      var dx = (p[k + 1][0] - p[k][0]) / 3;
      d += 'C' + r1(p[k][0] + dx) + ',' + r1(p[k][1] + t[k] * dx) + ' ' + r1(p[k + 1][0] - dx) + ',' + r1(p[k + 1][1] - t[k + 1] * dx) + ' ' + r1(p[k + 1][0]) + ',' + r1(p[k + 1][1]);
    }
    return d;
  }
  function linear(p) { return p.map(function (q, i) { return (i ? 'L' : 'M') + r1(q[0]) + ',' + r1(q[1]); }).join(''); }
  function step(p) {
    return p.map(function (q, i) { return i ? 'H' + r1((p[i - 1][0] + q[0]) / 2) + 'V' + r1(q[1]) + (i === p.length - 1 ? 'H' + r1(q[0]) : '') : 'M' + r1(q[0]) + ',' + r1(q[1]); }).join('');
  }
  function curveFn(c) { return c === 'linear' ? linear : c === 'step' ? step : monotone; }
  // Split a series into runs of non-null points (gaps stay gaps).
  function runs(pts) { var out = [], cur = []; pts.forEach(function (p) { if (p[1] == null || isNaN(p[1])) { if (cur.length) out.push(cur); cur = []; } else cur.push(p); }); if (cur.length) out.push(cur); return out; }
  function arc(cx, cy, r, a0, a1) {
    var x0 = cx + r * Math.sin(a0), y0 = cy - r * Math.cos(a0), x1 = cx + r * Math.sin(a1), y1 = cy - r * Math.cos(a1);
    return { x0: x0, y0: y0, x1: x1, y1: y1, large: a1 - a0 > Math.PI ? 1 : 0 };
  }
  function slice(cx, cy, ro, ri, a0, a1) {
    if (a1 - a0 >= Math.PI * 2 - 1e-6) a1 = a0 + Math.PI * 2 - 1e-4;
    var o = arc(cx, cy, ro, a0, a1);
    var d = 'M' + r1(o.x0) + ',' + r1(o.y0) + 'A' + ro + ',' + ro + ' 0 ' + o.large + ' 1 ' + r1(o.x1) + ',' + r1(o.y1);
    if (ri > 0) { var i = arc(cx, cy, ri, a0, a1); d += 'L' + r1(i.x1) + ',' + r1(i.y1) + 'A' + ri + ',' + ri + ' 0 ' + i.large + ' 0 ' + r1(i.x0) + ',' + r1(i.y0) + 'Z'; }
    else d += 'L' + cx + ',' + cy + 'Z';
    return d;
  }
  // Bar with rounded outer end (top for positive, bottom for negative, right when horizontal).
  function bar(x, y, w, h, r, dir) {
    if (w <= 0 || h <= 0) return '';
    r = Math.min(r, w / 2, h);
    if (dir === 'right') return 'M' + r1(x) + ',' + r1(y) + 'H' + r1(x + w - r) + 'Q' + r1(x + w) + ',' + r1(y) + ' ' + r1(x + w) + ',' + r1(y + r) + 'V' + r1(y + h - r) + 'Q' + r1(x + w) + ',' + r1(y + h) + ' ' + r1(x + w - r) + ',' + r1(y + h) + 'H' + r1(x) + 'Z';
    if (dir === 'down') return 'M' + r1(x) + ',' + r1(y) + 'H' + r1(x + w) + 'V' + r1(y + h - r) + 'Q' + r1(x + w) + ',' + r1(y + h) + ' ' + r1(x + w - r) + ',' + r1(y + h) + 'H' + r1(x + r) + 'Q' + r1(x) + ',' + r1(y + h) + ' ' + r1(x) + ',' + r1(y + h - r) + 'Z';
    if (dir === 'none') return 'M' + r1(x) + ',' + r1(y) + 'h' + r1(w) + 'v' + r1(h) + 'h' + r1(-w) + 'Z';
    return 'M' + r1(x) + ',' + r1(y + h) + 'V' + r1(y + r) + 'Q' + r1(x) + ',' + r1(y) + ' ' + r1(x + r) + ',' + r1(y) + 'H' + r1(x + w - r) + 'Q' + r1(x + w) + ',' + r1(y) + ' ' + r1(x + w) + ',' + r1(y + r) + 'V' + r1(y + h) + 'Z';
  }

  // A value can carry its own mark: { value: 340, tone: 'warning', note: 'over average' } or { value: 96, partial: true }.
  // Values stay plain numbers; marks sit beside them, by index.
  function unmark(v, marks, j) {
    if (v != null && typeof v === 'object') {
      if (v.tone || v.note || v.partial) marks[j] = { tone: v.tone || null, note: v.note || '', partial: !!v.partial };
      else delete marks[j];
      v = v.value;
    } else delete marks[j];
    return v == null || v === '' ? null : +v;
  }
  // The words a mark adds: its note, or "not finished" for a partial bar.
  function markNote(m) { return m ? (m.note || (m.partial ? 'not finished' : '')) : ''; }
  function hatch(id, c) {
    return '<pattern id="' + id + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<rect width="6" height="6" style="fill:' + c + '"/><rect class="calm-chart__hatch" width="2.5" height="6"/></pattern>';
  }

  // ---------- normalise input ----------
  function normalise(type, data) {
    data = data || {};
    var labels = data.labels || [], series = data.series;
    if (!series && data.values) series = [{ name: data.name || '', values: data.values }];
    series = (series || []).map(function (s, i) { var marks = []; return { name: s.name != null ? s.name : 'Series ' + (i + 1), values: (s.values || []).map(function (v, j) { return unmark(v, marks, j); }), marks: marks, points: s.points, color: s.color, type: s.type, dashed: !!s.dashed, forecastFrom: s.forecastFrom, area: s.area, format: s.format, icon: s.icon }; });
    if (!labels.length && series[0] && series[0].values) labels = series[0].values.map(function (_, i) { return i + 1; });
    return { labels: labels, series: series };
  }

  // ---------- the chart ----------
  var DEFAULT_H = { line: 240, area: 240, bar: 240, scatter: 240, sparkline: 36 };

  function Chart(host, cfg) {
    this.host = host; this.id = 'cc' + (++uid);
    this.hidden = {}; this.active = -1; this.p = 1;
    host.classList.add('calm-chart');
    host.innerHTML = '';
    this.plot = doc.createElement('div'); this.plot.className = 'calm-chart__plot';
    this.svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('class', 'calm-chart__svg');
    this.over = doc.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.over.setAttribute('class', 'calm-chart__over'); this.over.setAttribute('aria-hidden', 'true');
    this.tip = doc.createElement('div'); this.tip.className = 'calm-chart__tip'; this.tip.hidden = true;
    this.plot.append(this.svg, this.over, this.tip);
    host.append(this.plot);
    this.set(cfg, true);
    this.bind();
    var self = this;
    if (global.ResizeObserver) {
      var lastW = 0, lastH = 0;
      this.ro = new ResizeObserver(function () { var w = self.plot.clientWidth, h = self.filling ? host.clientHeight : 0; if (Math.abs(w - lastW) > 0.5 || Math.abs(h - lastH) > 0.5) { lastW = w; lastH = h; self.draw(); } });
      this.ro.observe(this.plot); this.ro.observe(host);
    }
    this.intro();
  }

  Chart.prototype.set = function (cfg, first) {
    cfg = cfg || {};
    this.type = cfg.type || this.type || 'line';
    this.o = Object.assign({}, this.o || {}, cfg.options || {});
    this.data = normalise(this.type, cfg.data || this.data);
    this.host.setAttribute('data-type', this.type);
    if (this.type !== 'sparkline') { this.plot.tabIndex = 0; this.plot.setAttribute('role', 'img'); }
    this.plot.setAttribute('aria-label', this.o.label || this.o.title || (this.type + ' chart'));
    this.legend();
    this.speakable();
    if (!first) this.draw();
  };

  // Tween between the drawn state and a new one (values, axis range, series visibility).
  Chart.prototype.update = function (data, options) {
    var from = this.snap();
    this.set({ data: data || this.data, options: options });
    this.tween(from);
    return this;
  };
  // Live data: append one point (label + one value per series); keeps the last `max` points.
  Chart.prototype.push = function (label, values, max) {
    var d = this.data; d.labels.push(label);
    d.series.forEach(function (s, i) { s.marks = s.marks || []; s.values.push(unmark(Array.isArray(values) ? values[i] : values, s.marks, s.values.length)); });
    max = max || this.o.max;
    if (max) while (d.labels.length > max) { d.labels.shift(); d.series.forEach(function (s) { s.values.shift(); if (s.marks) s.marks.shift(); }); }
    this.speakable();
    var from = this.snap(); from.vals = null; // positions shift, so only the axis range tweens
    this.tween(from, 300);
    return this;
  };
  Chart.prototype.destroy = function () { if (this.ro) this.ro.disconnect(); if (this.io) this.io.disconnect(); this.host.innerHTML = ''; delete this.host._calmChart; };

  Chart.prototype.snap = function () { return this.last ? JSON.parse(JSON.stringify(this.last)) : null; };
  Chart.prototype.tween = function (from, dur) {
    var self = this;
    if (!from || reduced.matches) { this.draw(); return; }
    var start = performance.now(); dur = dur || 360;
    cancelAnimationFrame(this.raf);
    (function frame(now) {
      var t = ease(clamp((now - start) / dur, 0, 1));
      self.draw(from, t);
      if (t < 1) self.raf = requestAnimationFrame(frame);
    })(start);
  };
  Chart.prototype.intro = function () {
    var self = this;
    if (reduced.matches || this.o.animate === false || !global.IntersectionObserver) { this.p = 1; this.draw(); return; }
    this.p = 0; this.draw();
    this.io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      self.io.disconnect();
      var start = performance.now(), dur = self.type === 'sparkline' ? 500 : 700;
      (function frame(now) { self.p = ease(clamp((now - start) / dur, 0, 1)); self.draw(); if (self.p < 1) requestAnimationFrame(frame); })(start);
    }, { threshold: 0.25 });
    this.io.observe(this.host);
  };

  // Skip the first-time drawing: the chart is simply there (a card that was resized, say).
  Chart.prototype.still = function () { this.p = 1; if (this.io) this.io.disconnect(); this.draw(); return this; };

  // ---------- legend ----------
  Chart.prototype.legend = function () {
    var self = this, o = this.o, t = this.type;
    if (this.keys) this.keys.remove();
    var round = t === 'donut' || t === 'pie';
    var items = round ? this.data.labels : this.data.series.map(function (s) { return s.name; });
    var show = o.legend != null ? o.legend : (round || (items.length > 1 && t !== 'sparkline' && t !== 'heatmap' && t !== 'gauge'));
    if (!show) { this.keys = null; return; }
    var ul = doc.createElement('div'); ul.className = 'calm-chart__legend'; ul.setAttribute('role', 'group');
    var total = round ? this.vals0().reduce(function (a, b) { return a + (b || 0); }, 0) : 0;
    items.forEach(function (name, i) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'calm-chart__key';
      var s = round ? null : self.data.series[i];
      b.style.setProperty('--c', color(round ? (o.colors || [])[i] : s.color, i, !round && items.length === 1));
      b.setAttribute('aria-pressed', String(!self.hidden[i]));
      var extra = round && o.legendValues !== false ? '<span class="calm-chart__key-val">' + esc(fmt(self.vals0()[i], o.format)) + (total && o.format !== 'percent' ? ' · ' + Math.round(self.vals0()[i] / total * 100) + '%' : '') + '</span>' : '';
      b.innerHTML = '<span class="calm-chart__swatch"' + (s && (s.dashed || s.type === 'line' && t === 'bar') ? ' data-line' : '') + '></span><span class="calm-chart__key-name">' + esc(name) + '</span>' + extra;
      b.addEventListener('click', function () {
        var visible = items.filter(function (_, j) { return !self.hidden[j]; }).length;
        if (!self.hidden[i] && visible === 1) return; // keep at least one
        var from = self.snap();
        self.hidden[i] = !self.hidden[i]; b.setAttribute('aria-pressed', String(!self.hidden[i]));
        self.speakable();
        self.tween(from, 300);
        self.host.dispatchEvent(new CustomEvent('calm:toggle', { bubbles: true, detail: { index: i, name: name, visible: !self.hidden[i] } }));
      });
      ul.append(b);
    });
    if (o.legendPosition === 'top') this.host.insertBefore(ul, this.plot); else this.host.append(ul);
    this.keys = ul;
  };
  // Values up front: bar charts print every value when the chart is narrow (a phone) or the screen is touch-only,
  // because a tap to read a number is a second step. options.values true or false decides it outright.
  Chart.prototype.showValues = function (w, h) {
    var v = this.o.values; if (v === true || v === false) return v;
    if (h && h < 120) return false; // too short to print on, such as a small dashboard tile
    var mq = function (q) { return !!(global.matchMedia && global.matchMedia(q).matches); };
    return w < 600 || (mq('(pointer: coarse)') && !mq('(any-pointer: fine)'));
  };
  Chart.prototype.vals0 = function () { var d = this.data; return d.series[0] ? d.series[0].values : []; };

  // ---------- drawing ----------
  // height: 'fill' (or --calm-chart-fit: fill): take the height of the box it is in, and show less when that is small.
  // The legend goes first, then the middle of a donut, then rows of a ranking; the figures stay in the chart's own table.
  Chart.prototype.room = function () {
    var host = this.host, o = this.o, css = !(o.height && o.height !== 'auto') && global.getComputedStyle ? global.getComputedStyle(host).getPropertyValue('--calm-chart-fit').trim() : '';
    var on = this.filling = o.height === 'fill' || css === 'fill'; host.toggleAttribute('data-fill', on);
    if (!on) { host.removeAttribute('data-legend-at'); return 0; }
    var H = host.clientHeight, W = host.clientWidth, round = this.type === 'donut' || this.type === 'pie';
    if (this.keys) host.setAttribute('data-legend-at', round ? (W >= 320 && H >= 110 ? 'side' : H >= 300 ? 'below' : 'none') : H >= 150 && W >= 220 ? 'below' : 'none'); else host.removeAttribute('data-legend-at');
    if (H < 24) return 0; // not on show, or the box takes its height from us
    if (!round || host.getAttribute('data-legend-at') === 'below') [].forEach.call(host.children, function (c) {
      if (c.classList.contains('calm-chart__plot') || !c.offsetHeight || global.getComputedStyle(c).position === 'absolute') return;
      H -= c.offsetHeight + (parseFloat(global.getComputedStyle(host).rowGap) || 0);
    });
    return Math.max(24, H);
  };
  Chart.prototype.size = function () {
    var room = this.room();
    if (room) return { w: Math.max(40, this.plot.clientWidth || 320), h: room, fill: true };
    var w = Math.max(40, this.plot.clientWidth || this.host.clientWidth || 320), t = this.type, o = this.o, h;
    // No height given (or 'auto'): charts with a free height take --calm-chart-height when the page sets one (a board tile, say).
    // Donuts, gauges, heatmaps and horizontal bars size themselves.
    var free = t !== 'donut' && t !== 'pie' && t !== 'gauge' && t !== 'heatmap' && !(t === 'bar' && o.horizontal);
    var cssH = free && !(o.height && o.height !== 'auto') && global.getComputedStyle ? parseFloat(global.getComputedStyle(this.host).getPropertyValue('--calm-chart-height')) : 0;
    if (o.height && o.height !== 'auto' && o.height !== 'fill') h = o.height;
    else if (cssH > 0) h = cssH;
    else if (t === 'donut' || t === 'pie') h = Math.min(w, o.size || 220);
    else if (t === 'gauge') h = Math.min(w * 0.52, 170);
    else if (t === 'heatmap') h = 0;
    else if (t === 'bar' && o.horizontal) h = this.data.labels.length * (o.barSize || 30) + 8 + ((o.lines || []).some(function (l) { return l.label; }) ? 18 : 0);
    else h = DEFAULT_H[t] ? (w < 420 && t !== 'sparkline' ? DEFAULT_H[t] - 40 : DEFAULT_H[t]) : 240;
    return { w: w, h: h };
  };
  Chart.prototype.draw = function (from, t) {
    var sz = this.size(), out;
    if (this.type === 'donut' || this.type === 'pie') out = this.round(sz, from, t);
    else if (this.type === 'gauge') out = this.gauge(sz, from, t);
    else if (this.type === 'heatmap') out = this.heatmap(sz);
    else if (this.type === 'scatter') out = this.scatter(sz, from, t);
    else if (this.type === 'bar' && this.o.horizontal) out = this.hbar(sz, from, t);
    else out = this.cartesian(sz, from, t);
    this.svg.setAttribute('viewBox', '0 0 ' + sz.w + ' ' + out.h);
    this.svg.setAttribute('width', sz.w); this.svg.setAttribute('height', out.h);
    this.over.setAttribute('viewBox', '0 0 ' + sz.w + ' ' + out.h);
    this.over.setAttribute('width', sz.w); this.over.setAttribute('height', out.h);
    this.plot.style.height = out.h + 'px';
    this.svg.innerHTML = out.svg;
    if (this.active >= 0 && this.hover) this.hover(this.active, true);
  };

  // Line, area, vertical bar and combos.
  Chart.prototype.cartesian = function (sz, from, t) {
    var self = this, o = this.o, d = this.data, n = d.labels.length, spark = this.type === 'sparkline';
    var isBar = function (s) { return (s.type || self.type) === 'bar'; };
    var stacked = !!o.stacked;
    var vis = d.series.map(function (_, i) { return self.hidden[i] ? 0 : 1; });
    // target values (bars grow from the baseline on intro)
    var tv = d.series.map(function (s) { return s.values.slice(); });
    // axis range from visible series (stacked: sums)
    var lo = Infinity, hi = -Infinity;
    var stackPos = [], stackNeg = [];
    for (var i = 0; i < n; i++) {
      stackPos[i] = 0; stackNeg[i] = 0;
      d.series.forEach(function (s, k) {
        if (!vis[k]) return; var v = tv[k][i]; if (v == null) return;
        if (stacked && isBar(s) || stacked && self.type === 'area') { if (v >= 0) stackPos[i] += v; else stackNeg[i] += v; }
        else { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      });
      if (stacked) { hi = Math.max(hi, stackPos[i]); lo = Math.min(lo, stackNeg[i]); }
    }
    (o.lines || []).forEach(function (l) { lo = Math.min(lo, l.value); hi = Math.max(hi, l.value); });
    if (!isFinite(lo)) { lo = 0; hi = 1; }
    var zero = o.zero != null ? o.zero : (this.type !== 'line' && !spark) || d.series.some(isBar);
    if (zero) { lo = Math.min(0, lo); hi = Math.max(0, hi); }
    if (o.yMin != null) lo = o.yMin; if (o.yMax != null) hi = o.yMax;
    var H = sz.h, W = sz.w, axis = !spark && o.axis !== false;
    // Values up front on bars: the numbers are printed, so the y axis steps aside (yAxis: true keeps it).
    // Only when every number really is printed, though. How values are printed (vmode):
    //   all  above (or below) every bar;   rows  under each label, one line per series, when side-by-side bars are too thin;
    //   key  the highest and the latest only, with the axis kept, when there are too many bars for either.
    var barKs = d.series.map(function (s, k) { return isBar(s) && vis[k] ? k : -1; }).filter(function (k) { return k >= 0; });
    var showV = !spark && barKs.length > 0 && this.showValues(W, H), vmode = '';
    var fitLabel = function (v, room, scale) {
      var full = fmt(v, o.format); if (textW(full) * scale <= room) return full;
      var short = fmt(v, o.format, true); return textW(short) * scale <= room ? short : '';
    };
    var stackSum = function (i) { return barKs.reduce(function (a, k) { return a + (tv[k][i] || 0); }, 0); };
    if (showV) {
      var band0 = (W - 10) / Math.max(1, n), per = stacked ? 1 : barKs.length;
      var room0 = per > 1 ? Math.min(o.barMax || 40, band0 * 0.78 / per) + 2 : band0 - 4;
      var fitsAll = function (room, scale) {
        for (var i = 0; i < n; i++) {
          if (stacked) { if (!fitLabel(stackSum(i), room, scale)) return false; }
          else if (!barKs.every(function (k) { return tv[k][i] == null || fitLabel(tv[k][i], room, scale); })) return false;
        }
        return true;
      };
      vmode = fitsAll(room0, 1.17) ? 'all' : per > 1 && per <= 3 && fitsAll(band0 - 11, 1.06) ? 'rows' : 'key';
    }
    var hasLine = d.series.some(function (s, k) { return !isBar(s) && vis[k]; });
    var yLab = axis && (!showV || vmode === 'key' || hasLine || o.yAxis === true);
    this.host.toggleAttribute('data-values', showV);
    // Lines and areas: the latest value is printed at the end of each line, in a gutter on the right.
    var ends = [], endW = 0;
    if (!spark && hasLine && !barKs.length && this.showValues(W, H)) {
      d.series.forEach(function (s, k) {
        if (isBar(s) || !vis[k]) return; var i = n - 1; while (i >= 0 && tv[k][i] == null) i--; if (i < 0) return;
        var f = s.format || o.format, txt = fmt(tv[k][i], f); if (textW(txt) * 1.17 > 58) txt = fmt(tv[k][i], f, true);
        ends.push({ k: k, i: i, txt: txt }); endW = Math.max(endW, textW(txt) * 1.17 + 10);
      });
      if (ends.length > 1) endW += 6;
      this.host.toggleAttribute('data-values', ends.length > 0);
    }
    var refKey = showV && (o.lines || []).some(function (l) { return l.label; }) ? 20 : 0;
    var negPad = showV && vmode !== 'rows' && lo < 0 ? 16 : 0;
    var sc = spark ? { lo: lo - (hi - lo) * 0.08, hi: hi + (hi - lo) * 0.08, ticks: [] } : nice(lo, hi, H < 200 ? 3 : 4);
    if (spark && lo === hi) sc = { lo: lo - 1, hi: hi + 1, ticks: [] };
    var target = { lo: sc.lo, hi: sc.hi, vis: vis, vals: tv };
    this.last = target;
    // interpolate from previous state
    var S = target;
    if (from && t != null && t < 1) {
      S = { lo: lerp(from.lo, target.lo, t), hi: lerp(from.hi, target.hi, t), vis: vis.map(function (v, k) { return lerp(from.vis && from.vis[k] != null ? from.vis[k] : v, v, t); }), vals: tv };
      if (from.vals && from.vals.length === tv.length) S.vals = tv.map(function (arr, k) { var f = from.vals[k] || []; return arr.length === f.length ? arr.map(function (v, j) { return v == null || f[j] == null ? v : lerp(f[j], v, t); }) : arr; });
    }
    // layout
    var fy = function (v) { return fmt(v, o.format, true); };
    var left = yLab ? Math.ceil(Math.max.apply(null, sc.ticks.map(function (v) { return textW(fy(v)); }).concat([16]))) + 10 : (spark ? 3 : axis ? 2 : 0);
    var top = spark ? 4 : (showV && vmode !== 'rows' ? 24 : 10) + refKey, right = spark ? 5 : 8 + endW, bottom = (axis ? 26 : (spark ? 4 : 2)) + negPad + (vmode === 'rows' ? barKs.length * 17 : 0);
    var pw = Math.max(10, W - left - right), ph = Math.max(10, H - top - bottom);
    var anyBar = d.series.some(isBar);
    var band = anyBar ? pw / Math.max(1, n) : 0;
    var X = anyBar ? function (i) { return left + band * (i + 0.5); } : function (i) { return left + (n > 1 ? pw * i / (n - 1) : pw / 2); };
    var Y = function (v) { return top + ph - (v - S.lo) / ((S.hi - S.lo) || 1) * ph; };
    this.geo = { X: X, Y: Y, left: left, top: top, pw: pw, ph: ph, band: band, n: n, W: W, H: H, S: S };
    var svg = '<g class="calm-chart__under"></g>';
    // grid + y axis
    if (axis && !yLab) svg += '<g class="calm-chart__grid"><line data-zero x1="' + left + '" x2="' + (left + pw) + '" y1="' + r1(Y(Math.max(S.lo, Math.min(0, S.hi)))) + '" y2="' + r1(Y(Math.max(S.lo, Math.min(0, S.hi)))) + '"/></g>';
    if (axis) {
      if (yLab) svg += '<g class="calm-chart__grid">' + sc.ticks.map(function (v) { var y = r1(Y(v)); return y < top - 1 || y > top + ph + 1 ? '' : '<line x1="' + left + '" x2="' + (left + pw) + '" y1="' + y + '" y2="' + y + '"' + (v === 0 ? ' data-zero' : '') + '/>'; }).join('') + '</g>';
      if (yLab) svg += '<g class="calm-chart__axis" data-y>' + sc.ticks.map(function (v) { var y = Y(v); return y < top - 1 || y > top + ph + 1 ? '' : '<text x="' + (left - 8) + '" y="' + r1(y) + '" dy="0.32em" text-anchor="end">' + esc(fy(v)) + '</text>'; }).join('') + '</g>';
      // x labels, thinned so they never collide
      var lab = axisLabels(d.labels, o.xFormat), xs = '', lastEnd = -Infinity;
      var ws = lab.map(textW), avg = ws.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, ws.length) + 16;
      var every = Math.max(1, Math.ceil(avg / (anyBar ? band : pw / Math.max(1, n - 1))));
      for (var j = 0; j < n; j += every) {
        var lw = ws[j], cxl = clamp(X(j), lw / 2, W - lw / 2), x0l = cxl - lw / 2;
        if (x0l < lastEnd + 10) continue;
        lastEnd = x0l + lw;
        xs += '<text x="' + r1(cxl) + '" y="' + (top + ph + 18 + negPad) + '" text-anchor="middle">' + esc(lab[j]) + '</text>';
      }
      svg += '<g class="calm-chart__axis" data-x>' + xs + '</g>';
    }
    // reference lines and bands
    (o.bands || []).forEach(function (b) { var y0 = Y(b.to), y1 = Y(b.from); svg += '<rect class="calm-chart__band" x="' + left + '" width="' + pw + '" y="' + r1(Math.min(y0, y1)) + '" height="' + r1(Math.abs(y1 - y0)) + '" style="--c:' + color(b.tone || 'accent') + '"/>'; });
    // bars
    var bars = d.series.map(function (s, k) { return isBar(s) ? k : -1; }).filter(function (k) { return k >= 0; }), vvals = '';
    if (bars.length) {
      var groups = stacked ? 1 : bars.length, gap = Math.max(2, band * 0.22), inner = band - gap, bw = Math.min(o.barMax || 40, inner / groups);
      var base = Y(Math.max(S.lo, Math.min(0, S.hi))), vlab = '';
      var keyed = [], hiI = -1, hiV = -Infinity, lastI = -1;
      for (var q = 0; q < n; q++) {
        var qv = stacked ? stackSum(q) : Math.max.apply(null, barKs.map(function (k) { return tv[k][q] == null ? -Infinity : tv[k][q]; }));
        if (barKs.some(function (k) { return tv[k][q] != null; })) lastI = q;
        if (qv > hiV) { hiV = qv; hiI = q; }
      }
      var putLabel = function (v, x, yTop, yBottom, room, i) {
        if (vmode === 'rows') return;
        if (vmode === 'key') { if (i !== hiI && (i !== lastI || groups > 1) || groups > 1 && v !== hiV) return; room = Math.max(room, 44); }
        var txt = fitLabel(v, room, 1.17); if (!txt) return;
        var w = textW(txt) * 1.17, y = v < 0 ? yBottom + 15 : yTop - 7;
        if (vmode === 'key' && i === n - 1 && n > 1) x = Math.max(x, x - bw / 2 + w / 2); // the last label leans right, off its neighbour
        x = clamp(x, w / 2, W - w / 2);
        if (vmode === 'key') { if (keyed.some(function (o2) { return Math.abs(o2.x - x) < (o2.w + w) / 2 + 4 && Math.abs(o2.y - y) < 16; })) return; keyed.push({ x: x, y: y, w: w }); }
        vlab += '<text class="calm-chart__vval" x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="middle">' + esc(txt) + '</text>';
      };
      // rows are read across, so they are all exact or all short, never a mix
      var allExact = vmode === 'rows' && barKs.every(function (k) { return tv[k].every(function (v) { return v == null || textW(fmt(v, o.format)) * 1.06 <= band - 11; }); });
      if (vmode === 'rows') barKs.forEach(function (k, ri) {
        for (var i = 0; i < n; i++) {
          if (tv[k][i] == null) continue;
          var txt = fmt(tv[k][i], o.format, !allExact), w = textW(txt) * 1.06 + 7, x = X(i) - w / 2, y = top + ph + 36 + ri * 17;
          vlab += '<rect class="calm-chart__vkey" x="' + r1(x) + '" y="' + (y - 9) + '" width="3" height="10" rx="1.5" style="--c:' + color(d.series[k].color, k, d.series.length === 1) + '"/>' +
            '<text class="calm-chart__vrow" x="' + r1(x + 7) + '" y="' + y + '">' + esc(txt) + '</text>';
        }
      });
      for (var i2 = 0; i2 < n; i2++) {
        var cx = X(i2), accP = 0, accN = 0, anyShown = false, totalV = 0;
        bars.forEach(function (k, gi) {
          var s = d.series[k], v = S.vals[k][i2], vf = S.vis[k], mk = (s.marks || [])[i2];
          if (v == null || vf <= 0) return;
          anyShown = true; totalV += tv[k][i2] || 0;
          var val = v * vf * self.p, x0, y0, y1, dir;
          if (stacked) {
            x0 = cx - bw / 2;
            if (val >= 0) { y0 = Y(accP + val); y1 = Y(accP); accP += val; } else { y0 = Y(accN); y1 = Y(accN + val); accN += val; }
            var topmost = bars.slice(gi + 1).every(function (k2) { var v2 = S.vals[k2][i2]; return !v2 || S.vis[k2] <= 0 || (v2 >= 0) !== (val >= 0); });
            dir = topmost ? (val >= 0 ? 'up' : 'down') : 'none';
          } else {
            x0 = cx - groups * bw / 2 + gi * bw + (groups > 1 ? 1 : 0);
            y0 = Math.min(Y(val), base); y1 = Math.max(Y(val), base); dir = val >= 0 ? 'up' : 'down';
          }
          var cb = mk && mk.tone ? color(mk.tone) : color(s.color, k, d.series.length === 1), fillB = '';
          if (mk && mk.partial) { var hid = self.id + 'h' + i2 + '_' + k; svg += '<defs>' + hatch(hid, cb) + '</defs>'; fillB = ';fill:url(#' + hid + ')'; }
          if (showV && !stacked) putLabel(tv[k][i2], x0 + Math.max(1, bw - (groups > 1 ? 2 : 0)) / 2, y0, y1, groups > 1 ? bw + 2 : band - 4, i2);
          svg += '<path class="calm-chart__bar"' + (mk ? ' data-mark' : '') + ' data-i="' + i2 + '" data-s="' + k + '" style="--c:' + cb + ';opacity:' + clamp(vf, 0, 1) + fillB + '" d="' + bar(x0, y0, Math.max(1, bw - (groups > 1 ? 2 : 0) - (stacked ? 0 : 0)), Math.max(0, y1 - y0 - (stacked && dir === 'none' ? 1 : 0)), stacked && dir === 'none' ? 0 : 4, dir) + '"/>';
        });
        // stacked: one total above the stack
        if (showV && stacked && anyShown) putLabel(totalV, cx, Y(accP), Y(accN), band - 4, i2);
      }
      vvals = '<g class="calm-chart__vvals">' + vlab + '</g>';
    }
    // lines and areas (with clip for the intro reveal)
    var clip = this.id + 'c';
    svg += '<defs><clipPath id="' + clip + '"><rect x="0" y="0" width="' + r1(left + pw * this.p + (spark ? 6 : 8)) + '" height="' + H + '"/></clipPath></defs>';
    var cum = [];
    d.series.forEach(function (s, k) {
      if (isBar(s)) return;
      var vf = S.vis[k]; if (vf <= 0.01) return;
      var c = color(s.color, k, d.series.length === 1 || (spark && !s.color)), vals = S.vals[k];
      var stackA = stacked && self.type === 'area';
      var shown = vals.map(function (v, i) { if (v == null) return null; var b = stackA ? (cum[i] || 0) : 0; return b + v * (stackA ? vf : 1); });
      var keep = shown.length > pw * 1.5 ? lttb(shown, Math.round(pw * 1.2)) : null;
      var idx = keep || shown.map(function (_, i) { return i; });
      var pts = idx.map(function (i) { return [X(i), shown[i] == null ? null : Y(shown[i])]; });
      var cf = curveFn(o.curve), area = s.area != null ? s.area : (self.type === 'area' || (spark && o.area !== false));
      var g = '<g class="calm-chart__series" data-s="' + k + '" style="--c:' + c + ';opacity:' + r1(clamp(vf, 0, 1) * 10) / 10 + '" clip-path="url(#' + clip + ')">';
      if (area) {
        var gid = self.id + 'g' + k;
        g += '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="calm-chart__stop" data-a/><stop offset="1" class="calm-chart__stop"/></linearGradient></defs>';
        runs(pts).forEach(function (r) {
          var baseY = stackA ? null : Y(Math.max(S.lo, Math.min(0, S.hi)));
          var back = stackA ? r.slice().reverse().map(function (p) { var i = idx[pts.indexOf(p)]; return [p[0], Y(cum[i] || 0)]; }) : null;
          var dA = cf(r) + (back ? 'L' + back.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join('L') : 'L' + r1(r[r.length - 1][0]) + ',' + r1(baseY) + 'L' + r1(r[0][0]) + ',' + r1(baseY)) + 'Z';
          g += '<path class="calm-chart__area" fill="url(#' + gid + ')" d="' + dA + '"/>';
        });
      }
      var ff = s.forecastFrom != null ? s.forecastFrom : -1;
      runs(pts).forEach(function (r) {
        if (ff >= 0) {
          var cut = idx.indexOf(ff), solid = r.filter(function (p) { return idx[pts.indexOf(p)] <= ff; }), fut = r.filter(function (p) { return idx[pts.indexOf(p)] >= ff; });
          if (solid.length > 1) g += '<path class="calm-chart__line" d="' + cf(solid) + '"/>';
          if (fut.length > 1) g += '<path class="calm-chart__line" data-dashed d="' + cf(fut) + '"/>';
          void cut;
        } else g += '<path class="calm-chart__line"' + (s.dashed ? ' data-dashed' : '') + ' d="' + cf(r) + '"/>';
      });
      if (spark && o.dot !== false) { var lp = pts.filter(function (p) { return p[1] != null; }).pop(); if (lp && self.p >= 1) g += '<circle class="calm-chart__dot" cx="' + r1(lp[0]) + '" cy="' + r1(lp[1]) + '" r="2.75"/>'; }
      if (o.points && !spark) pts.forEach(function (p) { if (p[1] != null) g += '<circle class="calm-chart__pt" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="3"/>'; });
      svg += g + '</g>';
      if (stackA) shown.forEach(function (v, i) { if (v != null) cum[i] = v; });
    });
    // With values printed, a line's label moves to a key above the bars, where it can't run into a value.
    var refX = left;
    var refLabel = function (text) { var x = refX; refX += textW(text) + 40; return '<line x1="' + x + '" x2="' + (x + 16) + '" y1="9" y2="9"/><text x="' + (x + 22) + '" y="13">' + esc(text) + '</text>'; };
    (o.lines || []).forEach(function (l) {
      var y = r1(Y(l.value)), c = color(l.tone || 'muted');
      svg += '<g class="calm-chart__ref" style="--c:' + c + '"><line x1="' + left + '" x2="' + (left + pw) + '" y1="' + y + '" y2="' + y + '"/>' + (l.label ? (refKey ? refLabel(l.label) : '<text x="' + (left + 4) + '" y="' + (y - 6) + '">' + esc(l.label) + '</text>') : '') + '</g>';
    });
    (o.marks || []).forEach(function (m) {
      var i = typeof m.at === 'number' ? m.at : d.labels.indexOf(m.at); if (i < 0) return;
      var x = r1(X(i));
      svg += '<g class="calm-chart__ref" data-v style="--c:' + color(m.tone || 'muted') + '"><line x1="' + x + '" x2="' + x + '" y1="' + top + '" y2="' + (top + ph) + '"/>' + (m.label ? '<text x="' + (x + 5) + '" y="' + (top + 10) + '">' + esc(m.label) + '</text>' : '') + '</g>';
    });
    if (ends.length && this.p >= 1) {
      var cumE = 0, putE = '';
      ends.forEach(function (e) {
        var s = d.series[e.k], v = S.vals[e.k][e.i], b = 0;
        if (stacked && self.type === 'area') for (var q = 0; q < e.k; q++) if (vis[q]) b += S.vals[q][e.i] || 0;
        e.c = color(s.color, e.k, d.series.length === 1); e.x = X(e.i); e.at = Y(b + v); e.y = e.at;
        putE += '<circle class="calm-chart__dot" style="--c:' + e.c + '" cx="' + r1(e.x) + '" cy="' + r1(e.at) + '" r="3.5"/>';
        // a forecast: also print where it starts from, usually today
        var ff = s.forecastFrom;
        if (ff != null && ff >= 0 && ff < e.i && tv[e.k][ff] != null && o.headline !== true) {
          var fy2 = Y(b + S.vals[e.k][ff]), tx = fmt(tv[e.k][ff], s.format || o.format), w = textW(tx) * 1.17, xR = clamp(X(ff) - 8, left + w, W), hiY = fy2, loY = fy2;
          for (var z = 0; z <= ff; z++) if (S.vals[e.k][z] != null && X(z) >= xR - w - 8) { hiY = Math.min(hiY, Y(b + S.vals[e.k][z])); loY = Math.max(loY, Y(b + S.vals[e.k][z])); }
          putE += '<circle class="calm-chart__dot" style="--c:' + e.c + '" cx="' + r1(X(ff)) + '" cy="' + r1(fy2) + '" r="3.5"/>' +
            '<text class="calm-chart__vval" x="' + r1(xR) + '" y="' + r1(hiY - 9 < top + 10 ? loY + 20 : hiY - 9) + '" text-anchor="end">' + esc(tx) + '</text>';
        }
      });
      // keep the labels 15px apart, inside the plot
      var ord = ends.slice().sort(function (a, b) { return a.y - b.y; });
      ord.forEach(function (e, i) { e.y = Math.max(e.y, i ? ord[i - 1].y + 15 : top + 4); });
      for (var oi = ord.length - 1; oi >= 0; oi--) ord[oi].y = Math.min(ord[oi].y, oi === ord.length - 1 ? top + ph - 2 : ord[oi + 1].y - 15);
      var keyed2 = ends.length > 1;
      ends.forEach(function (e) { putE += (keyed2 ? '<rect class="calm-chart__vkey" x="' + r1(left + pw + 9) + '" y="' + r1(e.y - 5) + '" width="3" height="10" rx="1.5" style="--c:' + e.c + '"/>' : '') + '<text class="calm-chart__vval" x="' + r1(left + pw + (keyed2 ? 16 : 10)) + '" y="' + r1(e.y) + '" dy="0.32em">' + esc(e.txt) + '</text>'; });
      svg += '<g class="calm-chart__ends">' + putE + '</g>';
    }
    svg += vvals; // value labels sit above reference lines
    if (spark && o.label) this.plot.title = o.label;
    return { svg: svg, h: H };
  };

  // Horizontal bars: rankings (top merchants, categories by spend).
  Chart.prototype.hbar = function (sz, from, t) {
    var self = this, o = this.o, d = this.data, s = d.series[0] || { values: [] }, n = d.labels.length;
    var all = s.values, vals = all, marks = s.marks || [], lines = o.lines || [], showV = this.showValues(sz.w), at = 0, cut = 0, bs = o.barSize || 30;
    var top = lines.some(function (l) { return l.label; }) ? 22 : 4;
    if (sz.fill && n) { // as many rows as fit, and how many were left out; keep: 'last' shows the latest instead of the first
      var fits = Math.floor((sz.h - top - 4) / 26);
      if (fits < n) { fits = Math.max(1, Math.floor((sz.h - top - 22) / 26)); cut = n - fits; at = o.keep === 'last' ? cut : 0; n = fits; }
      bs = clamp(Math.floor((sz.h - top - 4 - (cut ? 18 : 0)) / n), 20, 40);
      vals = all.slice(at, at + n); marks = vals.map(function (_, i) { return (s.marks || [])[i + at]; }); d = { labels: d.labels.slice(at, at + n) };
    }
    var max = Math.max.apply(null, vals.map(function (v) { return Math.abs(v || 0); }).concat(lines.map(function (l) { return Math.abs(l.value || 0); }), [o.max || 0, 1]));
    this.host.toggleAttribute('data-values', showV);
    // Labels are drawn at 13px and textW measures 12px. A label too long for its column (at most 45% of the width)
    // is shortened with an ellipsis, and there is always a 16px gap before the bar. The full name stays in a <title>.
    var wide = function (s) { return textW(s) * 13 / 12; }, gap = 16;
    var labW = Math.min(sz.w * 0.45, Math.max.apply(null, d.labels.map(function (l) { return wide(fmtLabel(l)); }).concat([20])) + gap);
    var fit = function (s) {
      if (wide(s) <= labW - gap) return s;
      while (s.length > 1 && wide(s + '\u2026') > labW - gap) s = s.slice(0, -1);
      return s.replace(/\s+$/, '') + '\u2026';
    };
    // Values are drawn at 13px (600 weight when up front); textW measures 12px, so scale it up, or wide amounts clip.
    var valW = Math.max.apply(null, vals.map(function (v) { return textW(fmt(v, o.format)) * (showV ? 1.17 : 1.09); }).concat([20])) + (showV ? 14 : 10);
    var bh = clamp(bs - 12, 8, 22), pw = Math.max(20, sz.w - labW - valW);
    var defs = '';
    var prev = from && from.vals && from.vals[0] && from.vals[0].length === n ? from.vals[0] : null;
    this.last = { lo: 0, hi: max, vis: [1], vals: [vals.slice()] };
    var svg = '';
    for (var i = 0; i < n; i++) {
      var v = vals[i] || 0; if (prev && t != null) v = lerp(prev[i] || 0, v, t);
      var y = top + i * bs, w = pw * Math.abs(v) / max * this.p, mk = marks[i];
      var c = color((o.colors || [])[i] || s.color, o.colors ? i : 0, !o.colors && !o.multicolor);
      if (o.multicolor) c = color(null, i, false);
      if (mk && mk.tone) c = color(mk.tone);
      var fill = '';
      if (mk && mk.partial) { var hid = this.id + 'h' + i; defs += hatch(hid, c); fill = ' style="fill:url(#' + hid + ')"'; }
      svg += '<g class="calm-chart__hrow" data-i="' + (i + at) + '" style="--c:' + c + '">' +
        '<text class="calm-chart__hlabel" x="' + (showV ? r1(labW - 12) + '" text-anchor="end' : '0') + '" y="' + r1(y + bs / 2 - 2) + '" dy="0.32em">' + (function (full) { var short = fit(full); return short === full ? esc(full) : '<title>' + esc(full) + '</title>' + esc(short); })(fmtLabel(d.labels[i])) + '</text>' +
        '<rect class="calm-chart__track" x="' + labW + '" y="' + r1(y + (bs - bh) / 2 - 2) + '" width="' + r1(pw) + '" height="' + bh + '" rx="' + (bh / 2) + '"/>' +
        '<path class="calm-chart__bar"' + (mk ? ' data-mark' : '') + fill + ' d="' + bar(labW, y + (bs - bh) / 2 - 2, Math.max(w, 0.1), bh, bh / 2, 'right') + '"/>' +
        // up front, both columns hug the bars: labels end where the bar starts, values start where it ends
        '<text class="calm-chart__hval" x="' + r1(labW + pw + (showV ? 12 : 8)) + '" y="' + r1(y + bs / 2 - 2) + '" dy="0.32em">' + esc(fmt(vals[i], o.format)) + '</text></g>';
    }
    // Reference lines cross every row; a label sits above the first row.
    lines.forEach(function (l) {
      var x = r1(labW + pw * Math.abs(l.value || 0) / max), c2 = color(l.tone || 'muted');
      svg += '<g class="calm-chart__ref" data-v style="--c:' + c2 + '"><line x1="' + x + '" x2="' + x + '" y1="' + (top - 4) + '" y2="' + (top + n * bs - 4) + '"/>' +
        (l.label ? '<text x="' + r1(clamp(x, labW + 24, labW + pw - 24)) + '" y="' + (top - 9) + '" text-anchor="middle">' + esc(l.label) + '</text>' : '') + '</g>';
    });
    if (cut) svg += '<text class="calm-chart__cut" x="' + (showV ? r1(labW - 12) + '" text-anchor="end' : '0') + '" y="' + (top + n * bs + 11) + '">+' + cut + ' more</text>';
    this.geo = { hbar: true, bs: bs, n: n, top: top, at: at };
    return { svg: (defs ? '<defs>' + defs + '</defs>' : '') + svg, h: top + n * bs + 4 + (cut ? 16 : 0) };
  };

  // Donut and pie.
  Chart.prototype.round = function (sz, from, t) {
    var self = this, o = this.o, d = this.data, vals = this.vals0(), n = vals.length;
    var vis = vals.map(function (_, i) { return self.hidden[i] ? 0 : 1; });
    var V = vals.map(function (v, i) { return Math.max(0, v || 0); });
    if (from && from.vis && t != null) vis = vis.map(function (v, i) { return lerp(from.vis[i] != null ? from.vis[i] : v, v, t); });
    this.last = { vis: vals.map(function (_, i) { return self.hidden[i] ? 0 : 1; }), vals: [V.slice()] };
    var shown = V.map(function (v, i) { return v * vis[i]; }), total = shown.reduce(function (a, b) { return a + b; }, 0) || 1;
    var size = Math.min(sz.w, sz.h), cx = sz.w / 2, cy = size / 2, ro = size / 2 - 6, ri = this.type === 'pie' ? 0 : ro * (o.thickness ? 1 - o.thickness : 0.64);
    var a = 0, sweep = Math.PI * 2 * this.p, svg = '<g class="calm-chart__slices">';
    this.geo = { round: true, cx: cx, cy: cy, ro: ro, ri: ri, angles: [] };
    shown.forEach(function (v, i) {
      var a1 = a + v / total * sweep;
      self.geo.angles.push([a, a1]);
      if (a1 - a > 0.0005) svg += '<path class="calm-chart__slice" data-i="' + i + '" style="--c:' + color((o.colors || [])[i], i, false) + '" d="' + slice(cx, cy, ro, ri, a, a1) + '"/>';
      a = a1;
    });
    svg += '</g>';
    if (ri > 0 && o.center !== false && !(sz.fill && ri < 40)) {
      var tv = this.last.vals[0].reduce(function (s, v, i) { return s + (self.hidden[i] ? 0 : v); }, 0);
      svg += '<g class="calm-chart__center"><text class="calm-chart__center-val" x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle">' + esc(o.centerValue != null ? o.centerValue : fmt(tv, o.format, tv >= 100000)) + '</text>' +
        '<text class="calm-chart__center-label" x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle">' + esc(o.centerLabel || 'Total') + '</text></g>';
    }
    return { svg: svg, h: size };
  };

  // Gauge: a semicircle with optional tone bands (e.g. budget used).
  Chart.prototype.gauge = function (sz, from, t) {
    var o = this.o, min = o.min || 0, max = o.max != null ? o.max : 100, v = o.value != null ? o.value : (this.vals0()[0] || 0);
    var pv = from && from.value != null && t != null ? lerp(from.value, v, t) : v;
    this.last = { value: v };
    var w = sz.w, r = Math.min(w / 2 - 12, sz.h - 44, sz.fill ? 220 : 150), cx = w / 2, th = Math.max(10, r * 0.15), cy = r + th / 2 + 4;
    var frac = clamp((pv - min) / ((max - min) || 1), 0, 1) * this.p;
    var tone = o.tone || 'accent';
    (o.bands || []).some(function (b) { if (b.to == null || v <= b.to) { tone = b.tone; return true; } return false; });
    var a0 = -Math.PI / 2, a1 = a0 + Math.PI * frac;
    var svg = '<path class="calm-chart__track-arc" style="stroke-width:' + th + '" d="' + arcPath(cx, cy, r, a0, Math.PI / 2) + '"/>';
    if (frac > 0.002) svg += '<path class="calm-chart__gauge" style="--c:' + color(tone) + ';stroke-width:' + th + '" d="' + arcPath(cx, cy, r, a0, a1) + '"/>';
    svg += '<text class="calm-chart__center-val" x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle">' + esc(o.centerValue != null ? o.centerValue : fmt(v, o.format)) + '</text>';
    svg += '<text class="calm-chart__center-label" x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle">' + esc(o.centerLabel || '') + '</text>';
    svg += '<text class="calm-chart__axis-end" x="' + (cx - r) + '" y="' + r1(cy + th / 2 + 16) + '" text-anchor="middle">' + esc(fmt(min, o.format, true)) + '</text><text class="calm-chart__axis-end" x="' + (cx + r) + '" y="' + r1(cy + th / 2 + 16) + '" text-anchor="middle">' + esc(fmt(max, o.format, true)) + '</text>';
    this.geo = null;
    return { svg: svg, h: r1(cy + th / 2 + 22) };
  };
  function arcPath(cx, cy, r, a0, a1) { var p = arc(cx, cy, r, a0, a1); return 'M' + r1(p.x0) + ',' + r1(p.y0) + 'A' + r + ',' + r + ' 0 ' + p.large + ' 1 ' + r1(p.x1) + ',' + r1(p.y1); }

  // Heatmap calendar: one cell per day, Monday-first weeks (spend per day, sleep, energy use).
  Chart.prototype.heatmap = function (sz) {
    var o = this.o, d = this.data, vals = this.vals0(), days = d.labels.map(asDate);
    if (!days.length || !days[0]) return { svg: '', h: 0 };
    // Phones: the latest weeks only, in cells big enough to see and touch, and a line that says what the colours show.
    var narrow = this.showValues(sz.w), start = 0;
    if (narrow) {
      var fitW = Math.max(4, Math.floor((sz.w - 30) / 23)), lead = (days[0].getDay() + 6) % 7, allW = Math.ceil((vals.length + lead) / 7);
      if (allW > fitW) start = (allW - fitW) * 7 - lead;
      days = days.slice(start); vals = vals.slice(start);
    }
    this.host.toggleAttribute('data-values', narrow);
    this.summarise(narrow && !sz.fill, start);
    var first = days[0], off = (first.getDay() + 6) % 7, cells = vals.length + off, weeks = Math.ceil(cells / 7);
    var left = 30, top = 18, gap = o.gap != null ? o.gap : 3;
    var cs = clamp(Math.floor((sz.w - left - gap * weeks) / weeks), 6, o.cell || (sz.fill ? 30 : narrow ? 24 : 18)), key = true;
    if (sz.fill) { var tall = function (k) { return Math.floor((sz.h - top - gap * 7 - (k ? 22 : 0)) / 7); }; if (tall(true) < 9) { key = false; gap = 2; } cs = Math.max(5, Math.min(cs, tall(key))); }
    var max = o.max || Math.max.apply(null, vals.map(function (v) { return v || 0; }).concat([1])), steps = 5;
    var svg = '<g class="calm-chart__axis">' + ['Mon', '', 'Wed', '', 'Fri', '', ''].map(function (l, i) { return l ? '<text x="0" y="' + r1(top + i * (cs + gap) + cs / 2) + '" dy="0.32em">' + l + '</text>' : ''; }).join('');
    var lastM = -1, lastX = null;
    for (var w = 0; w < weeks; w++) {
      var dt = new Date(first); dt.setDate(first.getDate() + w * 7 - off);
      if (dt.getMonth() !== lastM && w < weeks - 1 && (w === 0 ? dt.getDate() <= 7 || weeks < 3 : true) && (lastX == null || w - lastX >= 3)) { lastM = dt.getMonth(); lastX = w; svg += '<text x="' + (left + w * (cs + gap)) + '" y="10">' + MON[dt.getMonth()] + '</text>'; }
    }
    svg += '</g><g class="calm-chart__cells" style="--c:' + color(o.color || 'accent') + '">';
    vals.forEach(function (v, i) {
      var k = i + off, x = left + Math.floor(k / 7) * (cs + gap), y = top + (k % 7) * (cs + gap);
      var lvl = v == null ? -1 : v <= 0 ? 0 : Math.min(steps - 1, Math.ceil(v / max * (steps - 1)));
      svg += '<rect class="calm-chart__cell" data-i="' + (i + start) + '" data-l="' + lvl + '" x="' + x + '" y="' + y + '" width="' + cs + '" height="' + cs + '" rx="' + Math.min(4, cs / 4) + '"/>';
    });
    svg += '</g>';
    var ly = top + 7 * (cs + gap) + 8, lx = left;
    if (key) { svg += '<g class="calm-chart__axis"><text x="' + lx + '" y="' + (ly + 9) + '">Less</text></g><g class="calm-chart__cells" style="--c:' + color(o.color || 'accent') + '">';
    for (var s = 0; s < steps; s++) svg += '<rect class="calm-chart__cell" data-l="' + s + '" x="' + (lx + 34 + s * 14) + '" y="' + ly + '" width="11" height="11" rx="3"/>';
    svg += '</g><g class="calm-chart__axis"><text x="' + (lx + 34 + steps * 14 + 4) + '" y="' + (ly + 9) + '">More</text></g>'; }
    this.geo = { heat: true, cs: cs, gap: gap, left: left, top: top, off: off - start, start: start };
    this.plot.style.opacity = String(this.p < 1 ? 0.2 + this.p * 0.8 : 1);
    return { svg: svg, h: key ? ly + 16 : top + 7 * (cs + gap) };
  };

  // Scatter: numeric x and y (e.g. amount vs day of month).
  Chart.prototype.scatter = function (sz) {
    var self = this, o = this.o, d = this.data, all = [];
    d.series.forEach(function (s, k) { if (!self.hidden[k]) (s.points || []).forEach(function (p) { all.push(p); }); });
    var xs = nice(Math.min.apply(null, all.map(function (p) { return p.x; }).concat(o.xMin != null ? [o.xMin] : [])), Math.max.apply(null, all.map(function (p) { return p.x; })), 5);
    var ys = nice(Math.min.apply(null, all.map(function (p) { return p.y; }).concat(o.zero === false ? [] : [0])), Math.max.apply(null, all.map(function (p) { return p.y; })), 4);
    var fy = function (v) { return fmt(v, o.format, true); }, fx = function (v) { return fmt(v, o.xFormatNumber || 'number', true); };
    var left = Math.ceil(Math.max.apply(null, ys.ticks.map(function (v) { return textW(fy(v)); }))) + 10, top = 10, right = 12, bottom = 26;
    var pw = sz.w - left - right, ph = sz.h - top - bottom;
    var X = function (v) { return left + (v - xs.lo) / ((xs.hi - xs.lo) || 1) * pw; }, Y = function (v) { return top + ph - (v - ys.lo) / ((ys.hi - ys.lo) || 1) * ph; };
    var svg = '<g class="calm-chart__grid">' + ys.ticks.map(function (v) { return '<line x1="' + left + '" x2="' + (left + pw) + '" y1="' + r1(Y(v)) + '" y2="' + r1(Y(v)) + '"/>'; }).join('') + '</g>';
    svg += '<g class="calm-chart__axis">' + ys.ticks.map(function (v) { return '<text x="' + (left - 8) + '" y="' + r1(Y(v)) + '" dy="0.32em" text-anchor="end">' + esc(fy(v)) + '</text>'; }).join('') +
      xs.ticks.map(function (v) { return '<text x="' + r1(X(v)) + '" y="' + (top + ph + 18) + '" text-anchor="middle">' + esc(fx(v)) + '</text>'; }).join('') + '</g>';
    var pts = [];
    d.series.forEach(function (s, k) {
      if (self.hidden[k]) return;
      svg += '<g class="calm-chart__series" style="--c:' + color(s.color, k, d.series.length === 1) + '">';
      (s.points || []).forEach(function (p, j) {
        var x = X(p.x), y = Y(p.y), r = (p.r || o.radius || 4.5) * self.p;
        pts.push({ x: x, y: y, s: k, j: j, p: p });
        svg += '<circle class="calm-chart__pt" data-filled cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '"/>';
      });
      svg += '</g>';
    });
    this.last = null;
    this.geo = { scatter: true, pts: pts };
    return { svg: svg, h: sz.h };
  };

  // ---------- interaction ----------
  Chart.prototype.bind = function () {
    var self = this, plot = this.plot, pinned = false;
    function local(e) { var r = plot.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function pick(pt) {
      var g = self.geo; if (!g) return -1;
      if (g.round) {
        var dx = pt.x - g.cx, dy = pt.y - g.cy, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > g.ro + 4 || dist < g.ri - 4) return -1;
        var a = Math.atan2(dx, -dy); if (a < 0) a += Math.PI * 2;
        for (var i = 0; i < g.angles.length; i++) if (a >= g.angles[i][0] && a < g.angles[i][1]) return i;
        return -1;
      }
      if (g.hbar) { var i2 = Math.floor((pt.y - g.top) / g.bs); return i2 >= 0 && i2 < g.n ? i2 + g.at : -1; }
      if (g.heat) { var c = Math.floor((pt.x - g.left) / (g.cs + g.gap)), r = Math.floor((pt.y - g.top) / (g.cs + g.gap)); if (c < 0 || r < 0 || r > 6) return -1; var k = c * 7 + r - g.off; return k >= g.start && k < self.vals0().length ? k : -1; }
      if (g.scatter) { var best = -1, bd = 24 * 24; g.pts.forEach(function (p, i) { var dd = (p.x - pt.x) * (p.x - pt.x) + (p.y - pt.y) * (p.y - pt.y); if (dd < bd) { bd = dd; best = i; } }); return best; }
      if (pt.x < g.left - 6 || pt.x > g.left + g.pw + 6) return -1;
      if (g.band) return clamp(Math.floor((pt.x - g.left) / g.band), 0, g.n - 1);
      return clamp(Math.round((pt.x - g.left) / (g.pw / Math.max(1, g.n - 1))), 0, g.n - 1);
    }
    plot.addEventListener('pointermove', function (e) { if (pinned && e.pointerType !== 'mouse' && !e.buttons) return; self.hover(pick(local(e))); });
    plot.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { pinned = true; self.hover(pick(local(e))); } });
    plot.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') self.hover(-1); });
    plot.addEventListener('click', function (e) {
      var i = pick(local(e)); if (i < 0) return;
      self.host.dispatchEvent(new CustomEvent('calm:select', { bubbles: true, detail: self.detail(i) }));
    });
    doc.addEventListener('pointerdown', function (e) { if (pinned && !plot.contains(e.target)) { pinned = false; self.hover(-1); } });
    plot.addEventListener('keydown', function (e) {
      var n = self.geo && self.geo.scatter ? self.geo.pts.length : self.data.labels.length || self.vals0().length; if (!n) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); self.hover(self.active < 0 ? 0 : Math.min(n - 1, self.active + 1)); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); self.hover(self.active < 0 ? n - 1 : Math.max(0, self.active - 1)); }
      else if (e.key === 'Home') { e.preventDefault(); self.hover(0); } else if (e.key === 'End') { e.preventDefault(); self.hover(n - 1); }
      else if (e.key === 'Escape') self.hover(-1);
      if (/^(Arrow|Home|End)/.test(e.key)) self.announce();
      else if ((e.key === 'Enter' || e.key === ' ') && self.active >= 0) { e.preventDefault(); self.host.dispatchEvent(new CustomEvent('calm:select', { bubbles: true, detail: self.detail(self.active) })); }
    });
    plot.addEventListener('blur', function () { self.hover(-1); });
  };

  // Bar charts: one entry per bar for screen readers ("14–20 Dec, $1,240, over average"), hidden on screen.
  // Amounts in it are text, so privacy masks them. Moving with the arrow keys reads the bar you land on.
  Chart.prototype.describe = function (i) {
    var self = this, o = this.o, d = this.data, parts = [fmtLabel(d.labels[i], 'long')], sum = 0, many = d.series.length > 1;
    d.series.forEach(function (s, k) {
      if (self.hidden[k]) return; var v = s.values[i]; if (v != null) sum += v;
      parts.push(many ? s.name + ' ' + fmt(v, s.format || o.format) : fmt(v, s.format || o.format));
    });
    if (o.stacked && many) parts.push('total ' + fmt(sum, o.format));
    d.series.forEach(function (s, k) { var nt = !self.hidden[k] && markNote((s.marks || [])[i]); if (nt) parts.push(many ? s.name + ' ' + nt : nt); });
    return parts.join(', ');
  };
  Chart.prototype.speakable = function () {
    var self = this, plot = this.plot, list = plot.querySelector(':scope > .calm-chart__sr'), live = plot.querySelector(':scope > .calm-chart__live');
    this.headline();
    if (['bar', 'line', 'area', 'heatmap'].indexOf(this.type) < 0) { if (list) list.remove(); if (live) live.remove(); this.svg.removeAttribute('aria-hidden'); return; }
    if (!list) { list = doc.createElement('ul'); list.className = 'calm-chart__sr calm-visually-hidden'; plot.appendChild(list); }
    if (!live) { live = doc.createElement('div'); live.className = 'calm-chart__live calm-visually-hidden'; live.setAttribute('aria-live', 'polite'); plot.appendChild(live); }
    plot.setAttribute('role', 'group'); this.svg.setAttribute('aria-hidden', 'true');
    // Bars: one entry each. Lines: one per series, with its latest value and range.
    var entries = this.type === 'heatmap' ? [] : this.type === 'bar' ? this.data.labels.map(function (_, i) { return self.describe(i); }) : this.data.series.map(function (s, k) {
      if (self.hidden[k]) return ''; var i = self.latest(k); if (i < 0) return '';
      var f = s.format || self.o.format, vs = s.values.filter(function (v) { return v != null; }), ff = s.forecastFrom, out = s.name + ', ';
      if (ff != null && ff < i && s.values[ff] != null) out += fmt(s.values[ff], f) + ' on ' + fmtLabel(self.data.labels[ff], 'long') + ', forecast ';
      return out + fmt(s.values[i], f) + (ff != null && ff < i ? ' by ' : ' at ') + fmtLabel(self.data.labels[i], 'long') + ', highest ' + fmt(Math.max.apply(null, vs), f) + ', lowest ' + fmt(Math.min.apply(null, vs), f);
    });
    list.innerHTML = entries.filter(Boolean).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  };
  // Heatmap: "Last 12 weeks · most on Saturdays, $84 on average · highest $150 on 12 Dec". options.summary: true, false or your words.
  Chart.prototype.summarise = function (auto, start) {
    var o = this.o, el = this.host.querySelector(':scope > .calm-chart__summary'), want = o.summary != null ? o.summary : auto, text = '';
    if (typeof want === 'string') text = want;
    else if (want) {
      var vals = this.vals0(), labels = this.data.labels, by = [0, 0, 0, 0, 0, 0, 0], cnt = by.slice(), hi = -1;
      for (var i = start; i < vals.length; i++) { var dt = asDate(labels[i]); if (vals[i] == null || !dt) continue; by[dt.getDay()] += vals[i]; cnt[dt.getDay()]++; if (hi < 0 || vals[i] > vals[hi]) hi = i; }
      var avg = by.map(function (v, k) { return cnt[k] ? v / cnt[k] : -Infinity; }), top = avg.indexOf(Math.max.apply(null, avg));
      if (hi >= 0) text = (start ? 'Last ' + Math.ceil((vals.length - start) / 7) + ' weeks · ' : '') + 'most on ' + WDS[top] + ', ' + fmt(o.format === 'currency' ? Math.round(avg[top]) : avg[top], o.format) + ' on average · highest ' + fmt(vals[hi], o.format) + ' on ' + fmtLabel(labels[hi]);
      text = text.charAt(0).toUpperCase() + text.slice(1);
    }
    if (!text) { if (el) el.remove(); return; }
    if (!el) { el = doc.createElement('p'); el.className = 'calm-chart__summary'; this.host.appendChild(el); }
    if (el.__t !== text) { el.__t = text; el.textContent = text; }
  };
  // Index of a series' last value.
  Chart.prototype.latest = function (k) { var v = (this.data.series[k] || { values: [] }).values, i = v.length - 1; while (i >= 0 && v[i] == null) i--; return i; };
  // options.headline: the number that matters, big, above the chart. true uses the latest value of the first series
  // (or where its forecast starts, with the forecast beside it); { value, note } says it in your words.
  Chart.prototype.headline = function () {
    var h = this.o.headline, el = this.host.querySelector(':scope > .calm-chart__headline'), s = this.data.series[0], i = this.latest(0);
    if (!h || h === true && (!s || i < 0)) { if (el) el.remove(); return; }
    var f = s && s.format || this.o.format, labels = this.data.labels, value = h.value, note = h.note || '';
    if (h === true) {
      var ff = s.forecastFrom, fc = ff != null && ff < i && s.values[ff] != null, at = fc ? ff : i;
      value = fmt(s.values[at], f); note = fmtLabel(labels[at]) + (fc ? ' · ' + fmt(s.values[i], f) + ' forecast by ' + fmtLabel(labels[i]) : '');
    }
    if (!el) { el = doc.createElement('div'); el.className = 'calm-chart__headline'; el.innerHTML = '<b></b><span></span>'; this.host.insertBefore(el, this.host.firstChild); }
    el.firstChild.textContent = value; el.lastChild.textContent = note;
  };
  Chart.prototype.announce = function () {
    var live = this.plot.querySelector(':scope > .calm-chart__live');
    if (live && this.active >= 0) live.textContent = this.describe(this.active);
  };

  Chart.prototype.detail = function (i) {
    var d = this.data, g = this.geo || {};
    if (g.scatter) { var p = g.pts[i]; return { index: p.j, series: d.series[p.s].name, point: p.p }; }
    return { index: i, label: d.labels[i], values: d.series.map(function (s) { return { name: s.name, value: s.values[i] }; }) };
  };

  Chart.prototype.hover = function (i, redraw) {
    var self = this, o = this.o, d = this.data, g = this.geo, tip = this.tip, over = '';
    if (this.type === 'sparkline' || this.type === 'gauge' || !g) i = -1;
    if (g && g.heat && i >= 0 && i < g.start) i = g.start;
    if (i === this.active && !redraw) return;
    this.active = i;
    [].forEach.call(this.svg.querySelectorAll('[data-active]'), function (el) { el.removeAttribute('data-active'); });
    this.host.toggleAttribute('data-hovering', i >= 0);
    var und = this.svg.querySelector('.calm-chart__under'); if (und) und.innerHTML = '';
    if (i < 0) { this.over.innerHTML = ''; tip.hidden = true; if (g && g.round && !redraw) this.draw(); return; }
    var rows = [], title = '', ax = 0, ay = 0;
    function row(c, name, val, strong) { return '<div class="calm-chart__tip-row"' + (strong ? ' data-strong' : '') + '><span class="calm-chart__swatch" style="--c:' + c + '"></span><span>' + esc(name) + '</span><span class="calm-chart__tip-val">' + esc(val) + '</span></div>'; }
    if (g.round) {
      var v = this.vals0()[i], tot = this.vals0().reduce(function (s, x, k) { return s + (self.hidden[k] ? 0 : (x || 0)); }, 0);
      title = fmtLabel(d.labels[i]);
      rows.push(row(color((o.colors || [])[i], i, false), fmt(v, o.format), tot ? Math.round(v / tot * 100) + '%' : ''));
      [].forEach.call(this.svg.querySelectorAll('.calm-chart__slice[data-i="' + i + '"]'), function (el) { el.setAttribute('data-active', ''); });
      var mid = (g.angles[i][0] + g.angles[i][1]) / 2; ax = g.cx + Math.sin(mid) * (g.ro + 6); ay = g.cy - Math.cos(mid) * (g.ro + 6);
      if (g.ri > 0 && o.center !== false) {
        var cv = this.svg.querySelector('.calm-chart__center-val'), cl = this.svg.querySelector('.calm-chart__center-label');
        if (cv) { cv.textContent = fmt(v, o.format, v >= 100000); cl.textContent = fmtLabel(d.labels[i]); }
        tip.hidden = true; return;
      }
    } else if (g.hbar) {
      title = fmtLabel(d.labels[i]); rows.push(row(color(d.series[0].color, 0, true), d.series[0].name || 'Value', fmt(d.series[0].values[i], o.format)));
      if (markNote((d.series[0].marks || [])[i])) rows.push('<div class="calm-chart__tip-note">' + esc(markNote(d.series[0].marks[i])) + '</div>');
      var hr = this.svg.querySelector('.calm-chart__hrow[data-i="' + i + '"]'); if (hr) hr.setAttribute('data-active', '');
      ax = this.plot.clientWidth / 2; ay = g.top + (i - g.at) * g.bs;
    } else if (g.heat) {
      title = fmtLabel(d.labels[i], 'long'); rows.push(row(color(o.color || 'accent'), o.valueLabel || 'Value', fmt(this.vals0()[i], o.format)));
      var cell = this.svg.querySelector('.calm-chart__cell[data-i="' + i + '"]'); if (cell) cell.setAttribute('data-active', '');
      var k = i + g.off; ax = g.left + Math.floor(k / 7) * (g.cs + g.gap) + g.cs / 2; ay = g.top + (k % 7) * (g.cs + g.gap);
    } else if (g.scatter) {
      var p = g.pts[i], s = d.series[p.s];
      title = p.p.label || s.name; rows.push(row(color(s.color, p.s, d.series.length === 1), o.xLabel || 'x', fmt(p.p.x, o.xFormatNumber || 'number')), row(color(s.color, p.s, d.series.length === 1), o.yLabel || 'y', fmt(p.p.y, o.format)));
      over += '<circle class="calm-chart__hdot" style="--c:' + color(s.color, p.s, d.series.length === 1) + '" cx="' + r1(p.x) + '" cy="' + r1(p.y) + '" r="7"/>';
      ax = p.x; ay = p.y;
    } else {
      var X = g.X(i), sum = 0, isBarChart = !!g.band;
      title = o.xFormat ? o.xFormat(d.labels[i]) : fmtLabel(d.labels[i], 'long');
      var under = this.svg.querySelector('.calm-chart__under');
      if (isBarChart && under) under.innerHTML = '<rect class="calm-chart__hband" x="' + r1(g.left + g.band * i) + '" y="' + g.top + '" width="' + r1(g.band) + '" height="' + r1(g.ph) + '" rx="6"/>';
      else over += '<line class="calm-chart__cross" x1="' + r1(X) + '" x2="' + r1(X) + '" y1="' + g.top + '" y2="' + (g.top + g.ph) + '"/>';
      var cum = 0, minY = Infinity;
      d.series.forEach(function (s, k) {
        if (self.hidden[k]) return; var v = s.values[i]; var c = color(s.color, k, d.series.length === 1);
        rows.push(row(c, s.name, fmt(v, s.format || o.format)));
        if (v != null) sum += v;
        if ((s.type || self.type) !== 'bar' && v != null) {
          var yv = o.stacked && self.type === 'area' ? (cum += v) : v, y = g.Y(yv);
          minY = Math.min(minY, y);
          over += '<circle class="calm-chart__hdot" style="--c:' + c + '" cx="' + r1(X) + '" cy="' + r1(y) + '" r="4.5"/>';
        } else if (v != null) minY = Math.min(minY, g.Y(Math.max(0, v)));
      });
      [].forEach.call(this.svg.querySelectorAll('.calm-chart__bar[data-i="' + i + '"]'), function (el) { el.setAttribute('data-active', ''); });
      if (o.stacked && rows.length > 1) rows.push(row('transparent', 'Total', fmt(sum, o.format), true));
      d.series.forEach(function (s, k) { var nt = !self.hidden[k] && markNote((s.marks || [])[i]); if (nt) rows.push('<div class="calm-chart__tip-note">' + esc(d.series.length > 1 ? s.name + ': ' + nt : nt) + '</div>'); });
      ax = X; ay = isFinite(minY) ? minY : g.top;
    }
    this.over.innerHTML = over;
    tip.innerHTML = '<div class="calm-chart__tip-title">' + esc(title) + '</div>' + rows.join('');
    tip.hidden = false;
    // place: beside the crosshair, flip near the right edge, keep inside the plot
    var pw = this.plot.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight, gapX = 14;
    var left = ax + gapX; if (left + tw > pw - 2) left = ax - gapX - tw; left = clamp(left, 2, Math.max(2, pw - tw - 2));
    var top = clamp(ay - th - 10, 0, Math.max(0, this.plot.clientHeight - th));
    if (g.round || g.heat || g.hbar || g.scatter) { left = clamp(ax - tw / 2, 2, Math.max(2, pw - tw - 2)); top = ay - th - 10; if (top < 0) top = ay + (g.heat ? g.cs : 24) + 8; }
    else if (!g.band) top = clamp(g.top, 0, this.plot.clientHeight - th);
    tip.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
  };

  // ---------- public API + declarative init ----------
  function chart(host, cfg) {
    if (typeof host === 'string') host = doc.querySelector(host);
    if (!host) return null;
    if (host._calmChart) { if (cfg) host._calmChart.update(cfg.data, cfg.options); return host._calmChart; }
    host._calmChart = new Chart(host, cfg || {});
    return host._calmChart;
  }
  function readDecl(el) {
    var src = el.querySelector('script[type="application/json"]'), json = {};
    try { json = JSON.parse(src ? src.textContent : el.getAttribute('data-chart') || '{}'); } catch (e) { if (global.console) console.warn('[calm] bad chart JSON', e); }
    var data = json.data || { labels: json.labels, series: json.series, values: json.values, name: json.name };
    var opts = Object.assign({}, json.options || {});
    ['format', 'curve', 'height', 'label'].forEach(function (k) { var v = el.getAttribute('data-' + k); if (v != null) opts[k] = k === 'height' ? +v : v; });
    ['stacked', 'horizontal', 'area', 'points', 'multicolor', 'values'].forEach(function (k) { if (el.hasAttribute('data-' + k)) opts[k] = el.getAttribute('data-' + k) !== 'false'; });
    if (el.hasAttribute('data-legend')) opts.legend = el.getAttribute('data-legend') !== 'false';
    if (el.hasAttribute('data-value')) opts.value = +el.getAttribute('data-value');
    if (el.hasAttribute('data-min')) opts.min = +el.getAttribute('data-min');
    if (el.hasAttribute('data-max')) opts.max = +el.getAttribute('data-max');
    if (el.hasAttribute('data-tone')) opts.tone = el.getAttribute('data-tone');
    return { type: el.getAttribute('data-calm-chart') || 'line', data: data, options: opts };
  }
  function initCharts(root) {
    var list = root.matches && root.matches('[data-calm-chart]') ? [root] : [];
    list = list.concat([].slice.call(root.querySelectorAll ? root.querySelectorAll('[data-calm-chart]') : []));
    list.forEach(function (el) { if (el._calmChart || (Calm.managed && Calm.managed(el))) return; chart(el, readDecl(el)); });
  }

  // ---------- meter: one total split into parts ----------
  // Calm.meter(el, { pieces: [{ name, value, color?, id? }], total?, format?, label?, legend?, rest?, select?, hideShares? })
  // Pieces are drawn side by side, each as wide as its share of total (or of their sum). If total is larger, the rest is
  // empty and the legend names it ("Left"); if the pieces add up to more, the bar is full and the legend says by how much.
  function meterModel(o) {
    var pieces = (o.pieces || []).map(function (p, i) {
      var c = p.color != null ? color(p.color, i) : /^other$/i.test(p.name || '') ? 'var(--calm-chart-7)' : 'var(--calm-chart-' + ((i % 6) + 1) + ')';
      var lim = p.limit != null && isFinite(+p.limit) ? Math.max(0, +p.limit) : null;
      return { id: p.id != null ? String(p.id) : String(p.name), name: String(p.name), value: Math.max(0, +p.value || 0), color: c, index: i, limit: lim };
    });
    var sum = pieces.reduce(function (a, p) { return a + p.value; }, 0);
    var total = o.total != null && +o.total > 0 ? +o.total : sum;
    var whole = Math.max(total, sum) || 1;
    pieces.forEach(function (p) { p.share = p.value / whole; });
    return { pieces: pieces, sum: sum, total: total, rest: Math.max(0, total - sum), over: Math.max(0, sum - total) };
  }
  function Meter(el, o) { this.el = el; this.render(o); }
  Meter.prototype.render = function (o) {
    o = this.o = Object.assign({ format: 'number', legend: true, rest: 'Left', select: false, label: '' }, this.o || {}, o || {});
    var el = this.el, m = meterModel(o), f = function (v) { return fmt(v, o.format); }, self = this;
    // Against its own limit: "$40 left", "$18 over", or "All used".
    var note = function (p) {
      if (p.limit == null) return null;
      var d = p.limit - p.value;
      return d > 0 ? { text: f(d) + ' left', over: false, left: true } : d < 0 ? { text: f(-d) + ' over', over: true } : { text: 'All used', over: false };
    };
    el.classList.add('calm-meter-wrap');
    var bar = el.querySelector(':scope > .calm-meter');
    if (!bar) { bar = doc.createElement('div'); bar.className = 'calm-meter'; bar.setAttribute('role', 'img'); el.insertBefore(bar, el.firstChild); }
    var parts = m.pieces.map(function (p) { var n = note(p); return p.name + ' ' + f(p.value) + (n ? ' (' + n.text + ')' : ''); });
    if (m.rest && o.rest) parts.push(o.rest + ' ' + f(m.rest));
    if (m.over) parts.push('over by ' + f(m.over));
    bar.setAttribute('aria-label', (o.label ? o.label + ': ' : '') + parts.join(', '));
    bar.toggleAttribute('data-over', m.over > 0);
    if (o.hideShares) bar.setAttribute('data-private', 'shares'); else if (bar.getAttribute('data-private') === 'shares') bar.removeAttribute('data-private');
    // Same pieces as before: change widths in place (they slide); otherwise draw afresh (they grow in from the left).
    var shown = m.pieces.filter(function (p) { return p.value > 0; });
    var old = [].slice.call(bar.children), same = old.length === shown.length && old.every(function (n, i) { return n.getAttribute('data-key') === shown[i].id; });
    if (!same) bar.innerHTML = '';
    shown.forEach(function (p, i) {
      var n = same ? old[i] : doc.createElement('span');
      n.className = 'calm-meter__piece';
      n.style.setProperty('--_v', String(p.share)); n.style.setProperty('--_c', p.color); n.style.setProperty('--_i', String(i));
      n.setAttribute('data-key', p.id); n.setAttribute('data-id', p.id); n.setAttribute('data-name', p.name); n.setAttribute('data-value', String(p.value)); n.setAttribute('data-index', String(p.index));
      n.toggleAttribute('data-over', p.limit != null && p.value > p.limit);
      if (!o.select) n.removeAttribute('data-id');
      if (!same) bar.appendChild(n);
    });
    var leg = el.querySelector(':scope > .calm-meter__legend');
    if (!o.legend) { if (leg) leg.remove(); return this; }
    if (!leg) { leg = doc.createElement('ul'); leg.className = 'calm-meter__legend'; el.appendChild(leg); }
    leg.innerHTML = '';
    var row = function (attrs, name, value, c, piece, sub) {
      var li = doc.createElement('li'); Object.keys(attrs).forEach(function (k) { li.setAttribute(k, attrs[k]); });
      var box = li;
      if (piece && o.select) {
        box = doc.createElement('button'); box.type = 'button'; box.className = 'calm-meter__item';
        box.setAttribute('data-id', piece.id); box.setAttribute('data-name', piece.name); box.setAttribute('data-value', String(piece.value)); box.setAttribute('data-index', String(piece.index));
        li.appendChild(box);
      }
      var dot = doc.createElement('span'); dot.className = 'calm-meter__dot'; dot.setAttribute('aria-hidden', 'true'); if (c) dot.style.setProperty('--_c', c);
      var nm = doc.createElement('span'); nm.className = 'calm-meter__name'; nm.textContent = name;
      var v = doc.createElement('b'); v.className = 'calm-num'; v.textContent = value;
      box.append(dot, nm, v);
      if (sub) {
        var sn = doc.createElement('span'); sn.className = 'calm-meter__note'; sn.textContent = sub.text;
        if (sub.over) sn.setAttribute('data-over', ''); else if (sub.left) sn.setAttribute('data-left', '');
        box.appendChild(sn); li.setAttribute('data-has-note', '');
      }
      leg.appendChild(li);
    };
    m.pieces.forEach(function (p) { row({ 'data-index': String(p.index) }, p.name, f(p.value), p.color, p, note(p)); });
    if (m.rest && o.rest) row({ 'data-rest': '' }, o.rest, f(m.rest));
    if (m.over) row({ 'data-over': '' }, 'Over by', f(m.over));
    if (Calm.init) Calm.init(el); // privacy masks the new text and label
    return this;
  };
  Meter.prototype.update = function (o) { return this.render(o); };
  Meter.prototype.destroy = function () { this.el.innerHTML = ''; this.el.classList.remove('calm-meter-wrap'); delete this.el._calmMeter; };
  function meter(el, o) {
    el = typeof el === 'string' ? doc.querySelector(el) : el; if (!el) return null;
    if (el._calmMeter) return el._calmMeter.update(o);
    el._calmMeter = new Meter(el, o); return el._calmMeter;
  }
  if (doc) {
    // A piece or legend row with data-id fires calm:select { id, name, value, index }, from Calm.meter or hand-written markup.
    doc.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.calm-meter__piece[data-id], .calm-meter__item[data-id]'); if (!t) return;
      t.dispatchEvent(new CustomEvent('calm:select', { bubbles: true, detail: {
        id: t.getAttribute('data-id'), name: t.getAttribute('data-name') || t.textContent.trim(),
        value: t.hasAttribute('data-value') ? +t.getAttribute('data-value') : null, index: t.hasAttribute('data-index') ? +t.getAttribute('data-index') : null } }));
    });
    // Pointing at a legend row brings its piece forward.
    var hover = function (e, on) {
      var it = e.target.closest && e.target.closest('.calm-meter__legend [data-index]'); if (!it) return;
      var wrap = it.closest('.calm-meter-wrap'); if (!wrap) return;
      var i = it.getAttribute('data-index');
      [].forEach.call(wrap.querySelectorAll('.calm-meter__piece'), function (p) { p.toggleAttribute('data-on', on && p.getAttribute('data-index') === i); });
      wrap.toggleAttribute('data-focus', on && !!wrap.querySelector('.calm-meter__piece[data-on]'));
    };
    doc.addEventListener('pointerover', function (e) { hover(e, true); });
    doc.addEventListener('pointerout', function (e) { hover(e, false); });
    doc.addEventListener('focusin', function (e) { hover(e, true); });
    doc.addEventListener('focusout', function (e) { hover(e, false); });
  }
  Calm.meter = meter;
  Calm.chart = chart;
  Calm.Chart = Chart;
  Calm.format = fmt;
  Calm.use(initCharts);
})(typeof window !== 'undefined' ? window : this);
