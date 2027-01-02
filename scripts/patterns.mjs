// Background patterns. Each is one or more one-colour SVG layers used as masks, so they take the app's accent and theme by themselves.
// Every layer either repeats sideways without a seam or is round, so it can move one way for ever and never turn back.
// Drawn here, not by hand: change a number and run `npm run build`.
const f = (n) => String(Math.round(n * 10) / 10), r0 = (n) => String(Math.round(n));
const TAU = Math.PI * 2;
const random = (s) => () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646);
/** A smooth path through points. */
function through(p, fmt = f) {
  let d = `M${fmt(p[0][0])} ${fmt(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) d += `Q${fmt(p[i][0])} ${fmt(p[i][1])} ${fmt((p[i][0] + p[i + 1][0]) / 2)} ${fmt((p[i][1] + p[i + 1][1]) / 2)}`;
  return d;
}
/** The same for y = fn(x), a little past both edges. fn must repeat every w. */
const along = (w, step, fn) => { const p = []; for (let x = -2 * step; x <= w + 2 * step; x += step) p.push([x, fn(x)]); return through(p, r0); };
/** Hills and swells: whole waves per tile, so the edges meet. */
const swell = (w, seed, sizes) => { const r = random(seed), parts = sizes.map(([n, a]) => [n, a, r() * TAU]); return (x) => parts.reduce((y, [n, a, p]) => y + a * Math.sin((x / w) * TAU * n + p), 0); };
const lines = (d, w) => `<path fill='none' stroke='#000' stroke-width='${w}' d='${d}'/>`;
const svg = (w, h, body, attrs = '') => `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'${attrs}>${body}</svg>`.replace(/[%#<>]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())}")`;

// Clouds: heaps of circles on a flat base, solid on top and thinning below. Three sizes for three distances.
function clouds(w, h, seed, list, blur) {
  const r = random(seed); let out = '';
  for (const [x, y, s] of list) {
    const puffs = []; const n = 5 + Math.floor(r() * 3);
    const lean = 0.35 + r() * 0.3;
    for (let i = 0; i < n; i++) { const k = i / (n - 1), lift = Math.sin(Math.PI * k ** (Math.log(0.5) / Math.log(lean))), q = s * (0.26 + lift * (0.3 + r() * 0.26)); puffs.push([(k - 0.5) * 2.6 * s, -q * 0.72 - lift * s * 0.12, q]); }
    for (const dx of [0, -w, w]) {
      if (x + dx < -2.5 * s || x + dx > w + 2.5 * s) continue;
      out += `<g fill='url(#g)' transform='translate(${r0(x + dx)} ${y})'><path d='${puffs.map(([a, b, q]) => `M${r0(a - q)} ${r0(b)}a${r0(q)} ${r0(q)} 0 1 1 ${r0(2 * q)} 0a${r0(q)} ${r0(q)} 0 1 1 ${r0(-2 * q)} 0`).join('')}M${r0(-1.45 * s)} ${r0(-0.3 * s)}h${r0(2.9 * s)}a${r0(0.16 * s)} ${r0(0.16 * s)} 0 0 1 0 ${r0(0.32 * s)}h${r0(-2.9 * s)}a${r0(0.16 * s)} ${r0(0.16 * s)} 0 0 1 0 ${r0(-0.32 * s)}'/></g>`;
    }
  }
  return svg(w, h, `<linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='.35'/><stop offset='1' stop-opacity='.45'/></linearGradient><filter id='b' x='-10%' y='-10%' width='120%' height='120%'><feGaussianBlur stdDeviation='${blur}'/></filter><g filter='url(#b)'>${out}</g>`);
}
// Ranges: solid at the crest, fading into mist below.
function range(w, seed, y, sizes) {
  const s = swell(w, seed, sizes);
  return svg(w, 800, `<linearGradient id='m' x1='0' y1='${y - 60}' x2='0' y2='${Math.min(800, y + 330)}' gradientUnits='userSpaceOnUse'><stop offset='0'/><stop offset='1' stop-opacity='.25'/></linearGradient><path fill='url(#m)' d='${along(w, 36, (x) => y + s(x))}V800H-90Z'/>`, " preserveAspectRatio='none'");
}
// A real contour map: level lines of a height field that repeats on all sides.
function map() {
  const W = 960, H = 760, c = 20, nx = W / c, ny = H / c, r = random(29);
  const parts = Array.from({ length: 9 }, () => [Math.round((r() - 0.5) * 6), Math.round((r() - 0.5) * 6), 0.5 + r(), r() * TAU]).filter(([a, b]) => a || b);
  const z = (i, j) => parts.reduce((s, [a, b, m, p]) => s + m / Math.hypot(a, b) ** 0.9 * Math.sin((i / nx * a + j / ny * b) * TAU + p), 0);
  const g = []; for (let j = -2; j <= ny + 2; j++) { g[j] = []; for (let i = -2; i <= nx + 2; i++) g[j][i] = z(i, j); }
  let d = '';
  for (let lv = -2; lv <= 2; lv += 0.36) {
    const seg = new Map(), add = (a, b) => { for (const [k, v] of [[a, b], [b, a]]) { const key = k.join(); if (!seg.has(key)) seg.set(key, { at: k, to: [] }); seg.get(key).to.push(v.join()); } };
    for (let j = -2; j < ny + 2; j++) for (let i = -2; i < nx + 2; i++) {
      const v = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]].map((q) => q - lv), t = (a, b) => a / (a - b), P = [];
      if (v[0] * v[1] < 0) P.push([(i + t(v[0], v[1])) * c, j * c]); if (v[1] * v[2] < 0) P.push([(i + 1) * c, (j + t(v[1], v[2])) * c]);
      if (v[3] * v[2] < 0) P.push([(i + t(v[3], v[2])) * c, (j + 1) * c]); if (v[0] * v[3] < 0) P.push([i * c, (j + t(v[0], v[3])) * c]);
      const q = P.map((p) => p.map((n) => +n.toFixed(2))); if (q.length === 2) add(q[0], q[1]); else if (q.length === 4) { add(q[0], q[1]); add(q[2], q[3]); }
    }
    while (seg.size) {
      const ends = [...seg.values()].find((n) => n.to.length === 1) || seg.values().next().value, chain = []; let key = ends.at.join(), from = null;
      while (key && seg.has(key)) { const n = seg.get(key); chain.push(n.at); seg.delete(key); const next = n.to.find((k) => k !== from && seg.has(k)); from = key; key = next; }
      const closed = ends.to.length > 1; if (chain.length < 4) continue;
      // Thin by where a point is, not by its place in the line, so both edges of the tile draw the same curve.
      const keep = ([x, y]) => { const onV = Math.abs(x / c - Math.round(x / c)) < 1e-6, i = Math.floor(x / c + 1e-6) + 2 * nx, j = Math.floor(y / c + 1e-6) + 2 * ny; return onV ? i % 2 === 0 : j % 2 === 1; };
      // Ease the corners: each point moves towards its neighbours, the same way wherever it is.
      const raw = chain; let soft = chain;
      for (let n = 0; n < 3; n++) soft = soft.map((q, i) => { const A = closed ? soft[(i - 1 + soft.length) % soft.length] : soft[i - 1], B = closed ? soft[(i + 1) % soft.length] : soft[i + 1]; return A && B ? [(A[0] + 2 * q[0] + B[0]) / 4, (A[1] + 2 * q[1] + B[1]) / 4] : q; });
      const thin = soft.filter((_, i) => keep(raw[i]) || (!closed && (i === 0 || i === raw.length - 1))); if (thin.length < 4) continue;
      if (closed) { const p = thin, m = (a, b) => `${r0((a[0] + b[0]) / 2)} ${r0((a[1] + b[1]) / 2)}`; d += `M${m(p[p.length - 1], p[0])}` + p.map((q, i) => `Q${r0(q[0])} ${r0(q[1])} ${m(q, p[(i + 1) % p.length])}`).join('') + 'Z'; } else d += through(thin, r0);
    }
  }
  return svg(W, H, lines(d, 1.25));
}
const strands = (w, n, seed, mid) => { const a = swell(w, seed, [[1, 90], [2, 40]]), b = swell(w, seed + 5, [[1, 1], [2, 0.6]]); let d = ''; for (let i = 0; i < n; i++) { const k = i / (n - 1) - 0.5; d += along(w, 72, (x) => mid + a(x) + k * (60 + 130 * Math.abs(1 + b(x))) + 16 * Math.sin((x / w) * TAU * 2 + k * 5)); } return svg(w, 760, lines(d, 1)); };
const ripples = () => { const w = 1080, n = 24, gap = 27; let d = ''; for (let i = -2; i < n + 2; i++) { const t = (i / n) * TAU; d += along(w, 60, (x) => i * gap + 20 * Math.sin((x / w) * TAU + t) + 10 * Math.sin((x / w) * TAU * 2 - t)); } return svg(w, 648, lines(d, 1.25)); };
// Seigaiha, the traditional Japanese waves. Each scale hides the ones behind it, so only the visible part of each arc is drawn.
function seigaiha() {
  const R = 40, later = [];
  for (let r = 1; r < 5; r++) for (let c = -4; c < 5; c++) if ((c + r) % 2 === 0) later.push([c * R, r * R / 2]);
  let d = '';
  for (const k of [1, 0.74, 0.48, 0.22]) {
    const q = R * k, N = 180; let from = null; const seen = [];
    for (let i = 0; i <= N; i++) {
      const a = Math.PI + Math.PI * i / N, x = q * Math.cos(a), y = q * Math.sin(a);
      const shown = !later.some(([X, Y]) => Math.hypot(x - X, y - Y) < R - 0.3);
      if (shown && from === null) from = a;
      if ((!shown || i === N) && from !== null) { seen.push([from, a]); from = null; }
    }
    for (let r = -1; r < 5; r++) for (let c = -1; c < 4; c++) if ((c + r) % 2 === 0) for (const [u, v] of seen)
      d += `M${f(c * R + q * Math.cos(u))} ${f(r * R / 2 + q * Math.sin(u))}A${f(q)} ${f(q)} 0 0 1 ${f(c * R + q * Math.cos(v))} ${f(r * R / 2 + q * Math.sin(v))}`;
  }
  return svg(80, 40, lines(d, 1.25));
}
// Star trails: arcs round one point, so the sky can turn for ever.
function sky() {
  const r = random(7), C = 1300; let out = '';
  for (let i = 0; i < 72; i++) { const q = 20 + i * 17.6 + r() * 10, n = i < 8 || i % 2 ? 1 : 2; for (let k = 0; k < n; k++) { const a = r() * TAU, l = 0.35 + r() * 0.8, p = (t) => `${r0(C + q * Math.cos(t))} ${r0(C + q * Math.sin(t))}`; out += `<path stroke-width='${f(0.9 + r() * 1.4)}' stroke-opacity='${f(0.35 + r() * 0.65)}' d='M${p(a)}A${r0(q)} ${r0(q)} 0 0 1 ${p(a + l)}'/>`; } }
  return svg(2 * C, 2 * C, `<g fill='none' stroke='#000' stroke-linecap='round'>${out}</g>`);
}

// Money, in line: a coin and a note, no real currency. The script scatters them; the stylesheet lets them fall the way each one would.
const ink = (d, w = 2) => `<path fill='none' stroke='#000' stroke-width='${w}' stroke-linecap='round' stroke-linejoin='round' d='${d}'/>`;
const ring = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;
const coin = svg(64, 64, ink(ring(32, 32, 30), 2.6) + ink(ring(32, 32, 24.5), 1.6) + ink('M39 25c-1.5-4-13-5-14 .5c-1 7 14 5 14 12.5c0 6.5-13 5.5-15 .5M32 16.5v31', 2.6));
const rim = svg(64, 64, ink(ring(32, 32, 30), 2.6));
const note = svg(128, 64, ink('M6 3H122a3 3 0 0 1 3 3V58a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z', 2.2) + ink('M17 10H111a7 7 0 0 0 7 7V47a7 7 0 0 0-7 7H17a7 7 0 0 0-7-7V17a7 7 0 0 0 7-7Z', 1.3) + ink(ring(64, 32, 13), 2) + ink('M68 28.5c-1-2.5-7.5-2.5-8 .5c-.5 4 8 2.5 8 6.5c0 3.5-7.5 3-8.5 .3M64 23.5v17', 1.8) + ink('M22 32h12M94 32h12', 1.6));

// Meadow, in line. Every plant is one straight stem, 60 x 240, drawn so nothing crosses y = 80 or y = 160: the stylesheet cuts it there into
// three lengths, each hinged on the one below, so it bends more towards the tip, as a real stem does.
const leaf = (x, y, side, l, up) => { const tx = x + side * l, ty = y - up; return `M${x} ${y}Q${f(x + side * l * 0.25)} ${f(y - up * 1.25)} ${f(tx)} ${f(ty)}Q${f(x + side * l * 0.8)} ${f(y + 1)} ${x} ${y}M${x} ${y}L${f(x + side * l * 0.72)} ${f(y - up * 0.72)}`; };
const herb = svg(60, 240, ink('M30 240V14') + ink([[228, 23, 12], [196, 25, 14], [146, 23, 13], [116, 21, 13], [66, 18, 12], [40, 14, 11]].map(([y, l, up]) => leaf(30, y, 1, l, up) + leaf(30, y - 3, -1, l, up)).join('') + 'M30 18Q23 9 30 2Q37 9 30 18', 1.7));
const ears = () => { let d = 'M30 12Q26 6 30 1Q34 6 30 12'; for (let i = 0; i < 6; i++) { const y = 19 + i * 8.6; for (const q of [-1, 1]) d += `M30 ${f(y + 5)}Q${30 + q * 10} ${f(y + 1)} ${30 + q * 7} ${f(y - 8)}Q${30 + q * 1} ${f(y - 4)} 30 ${f(y + 5)}M${30 + q * 7} ${f(y - 8)}l${q * 5} -11`; } return d; };
const wheat = svg(60, 240, ink('M30 240V12') + ink(ears(), 1.5) + ink('M30 150Q34 112 56 104Q42 120 30 150M30 226Q24 186 5 178Q17 196 30 226', 1.7));
const clock = () => { let d = ''; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, c = Math.cos(a), q = Math.sin(a), R = i % 2 ? 24 : 19, x = 30 + c * R, y = 30 + q * R; d += `M${f(30 + c * 4)} ${f(30 + q * 4)}L${f(x)} ${f(y)}`; for (const t of [-0.55, 0, 0.55]) d += `M${f(x)} ${f(y)}l${f(Math.cos(a + t) * 4.5)} ${f(Math.sin(a + t) * 4.5)}`; } return d; };
const dandelion = svg(60, 240, ink('M30 240V35') + ink(ring(30, 30, 3.5) + clock(), 1.2) + ink('M30 236Q22 214 6 206l5 9l-7 2l9 5l-4 4Q22 229 30 236', 1.6));
const blade = svg(60, 240, ink('M25 240C24 170 27 80 30 6C33 80 36 170 35 240M30 232V60', 1.8));
function tuft() { const r = random(8); let d = ''; for (let i = 0; i < 15; i++) { const x = 14 + i * 10.8, h = 42 + r() * 62, lean = (r() - 0.4) * 34; d += `M${r0(x)} 120Q${r0(x + lean * 0.15)} ${r0(120 - h * 0.6)} ${r0(x + lean)} ${r0(120 - h)}`; } return svg(180, 120, ink(d, 1.7)); }
const seeds = () => { const r = random(41); let d = ''; for (let i = 0; i < 9; i++) { const x = 60 + i * 130 + r() * 50, y = 40 + r() * 430, z = 0.7 + r() * 0.6; d += `M${r0(x)} ${r0(y)}l${f(-5 * z)} ${f(16 * z)}l${f(-1.5 * z)} ${f(5 * z)}`; for (const a of [-1.05, -0.55, 0, 0.55, 1.05]) d += `M${r0(x)} ${r0(y)}l${f(Math.sin(a + 0.3) * 12 * z)} ${f(-Math.cos(a + 0.3) * 12 * z)}`; } return svg(1200, 760, ink(d, 1.3)); };

/** name, label, layers (back to front), strength in light and dark, what it is for */
export const PATTERNS = [
  ['clouds', 'Clouds', [
    clouds(1300, 760, 3, [[120, 110, 34], [420, 190, 26], [700, 80, 38], [980, 230, 30], [1190, 130, 24], [560, 330, 28]], 3.5),
    clouds(1500, 760, 11, [[200, 250, 62], [720, 150, 54], [1180, 330, 66], [520, 470, 50]], 6),
    clouds(1900, 760, 23, [[380, 420, 120], [1240, 560, 140], [1700, 260, 96]], 9)], 0.9, 0.42, 'Soft clouds at three distances, drifting one way.'],
  ['ridges', 'Mountain ridges', [
    range(1900, 4, 150, [[2, 26], [5, 13], [9, 6]]), range(1700, 9, 270, [[2, 34], [4, 16], [9, 8]]),
    range(1500, 15, 410, [[1, 30], [3, 24], [7, 10]]), range(1300, 22, 570, [[1, 34], [3, 18], [6, 9]])], 0.17, 0.24, 'Misty ranges; the near ones pass faster. The quietest behind text.'],
  ['money', 'Falling money', [coin, rim, note], 0.85, 0.75, 'Coins that flip and notes that flutter on their way down. Made for Fintuition.'],
  ['meadow', 'Meadow', [herb, wheat, dandelion, blade, tuft(), seeds()], 0.85, 0.75, 'Herbs, wheat and dandelions bending as gusts cross the field, and seeds on the wind. Made for Sous.'],
  ['waves', 'Waves', [ripples()], 0.5, 0.6, 'Loose flowing lines. Calm, and even across any screen.'],
  ['ribbon', 'Silk ribbon', [strands(1600, 13, 5, 190), strands(1250, 11, 17, 250)], 0.45, 0.6, 'Two sheets of fine lines sliding past each other, so the shape keeps changing. The most striking.'],
  ['contours', 'Contours', [map()], 0.5, 0.6, 'A map you drift across.'],
  ['startrails', 'Star trails', [sky()], 0.65, 0.85, 'A long exposure of the night sky, turning. Best in dark.'],
  ['seigaiha', 'Seigaiha', [seigaiha()], 0.5, 0.55, 'Traditional Japanese wave scales with a swell of light passing through.'],
  ['dots', 'Dot wave', [svg(18, 18, "<circle cx='9' cy='9' r='1.9'/>")], 0.6, 0.7, 'A grid of dots with a swell of light passing through. Subtle.'],
];
