// Background patterns. Each is a one-colour SVG used as a mask, so it takes the app's accent and the theme by itself.
// Drawn here, not by hand: change a number and run `npm run build`.
const f = (n) => String(Math.round(n * 10) / 10);
const TAU = Math.PI * 2;
/** A smooth path through fn(x) from a to z. */
function smooth(fn, a, z, step) {
  const p = [];
  for (let x = a; x <= z; x += step) p.push([x, fn(x)]);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + p[i + 1][0]) / 2)} ${f((p[i][1] + p[i + 1][1]) / 2)}`;
  return d;
}
const lines = (d, w) => `<path fill='none' stroke='#000' stroke-width='${w}' d='${d}'/>`;
const W = 1440, H = 760;

function contours() {
  const blob = 'M100 0C104 38 72 74 30 92C-12 110-66 96-92 58C-116 22-104-38-70-70C-38-100 18-106 56-82C84-64 97-34 100 0Z';
  return [0.5, 0.95, 1.45, 2, 2.6, 3.25, 3.95, 4.7, 5.5, 6.4, 7.4].map((s, i) =>
    `<path transform='translate(${470 + i * 16} ${150 + i * 10})rotate(${i * 5})scale(${s})' fill='none' stroke='#000' stroke-width='${f(125 / s) / 100}' d='${blob}'/>`).join('');
}
// Tiles: every sine fits the tile a whole number of times, both ways, so the edges meet.
function waves() {
  const w = 1080, n = 24, gap = 27; let d = '';
  for (let i = -2; i < n + 2; i++) { const t = (i / n) * TAU; d += smooth((x) => i * gap + 20 * Math.sin((x / w) * TAU + t) + 10 * Math.sin((x / w) * TAU * 2 - t), -120, w + 120, 60); }
  return lines(d, 1.25);
}
function ribbon() {
  let d = '';
  for (let i = 0; i < 24; i++) { const k = i / 23; d += smooth((x) => { const u = x / W; return 150 + 150 * Math.sin(u * 4.2 + 0.4) + (k - 0.5) * (70 + 230 * Math.abs(Math.sin(u * 3.3 + 0.9))) + 40 * Math.sin(u * 9 + k * 2.4); }, -80, W + 160, 80); }
  return lines(d, 1);
}
function ridges() {
  return [[120, 46], [190, 54], [275, 58], [390, 60], [540, 52], [690, 34]].map(([y, a], i) => {
    const p = i * 1.9;
    return `<path fill='#000' fill-opacity='.17' d='${smooth((x) => y - a * (0.6 * Math.sin(x / 190 + p) + 0.35 * Math.sin(x / 71 + p * 2.3) + 0.18 * Math.sin(x / 33 + p * 3)), -60, W + 60, 30)}V${H}H-45Z'/>`;
  }).join('');
}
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
  return lines(d, 1.25);
}
function startrails() {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646);
  let out = ''; const cx = 470, cy = 70;
  for (let i = 0; i < 62; i++) {
    const r = 18 + i * 17 + rnd() * 6, n = 1 + Math.floor(rnd() * 2);
    for (let k = 0; k < n; k++) {
      const a = rnd() * TAU, l = 0.45 + rnd() * 0.75, p = (q) => `${f(cx + r * Math.cos(q))} ${f(cy + r * Math.sin(q))}`;
      out += `<path stroke-width='${f(0.8 + rnd() * 1.3)}' stroke-opacity='${f(0.4 + rnd() * 0.6)}' d='M${p(a)}A${f(r)} ${f(r)} 0 0 1 ${p(a + l)}'/>`;
    }
  }
  return `<g fill='none' stroke='#000' stroke-linecap='round'>${out}</g>`;
}
function dots() {
  const w = 360, h = 252, by = {};
  for (let y = 9; y < h; y += 18) for (let x = 9; x < w; x += 18) {
    const v = Math.sin((x / w + y / h) * TAU) + Math.sin((x / w - y / h) * TAU + 1), r = Math.round(Math.max(0, v + 1.1) * 2.4) / 2;
    if (r >= 0.5) (by[r] ??= []).push(`M${x} ${y}h0`);
  }
  return `<g stroke='#000' stroke-linecap='round'>${Object.entries(by).map(([r, d]) => `<path stroke-width='${r}' d='${d.join('')}'/>`).join('')}</g>`;
}

const uri = (w, h, body, attrs = '') => `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'${attrs}>${body}</svg>`.replace(/[%#<>]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())}")`;
const wide = 'cover';
/** name, label, image, mask-size, strength in light and dark, what it is for */
export const PATTERNS = [
  ['contours', 'Contours', uri(W, H, contours()), wide, 0.5, 0.6, 'Map lines around one point. Draws the eye to the card in front of it.'],
  ['waves', 'Waves', uri(1080, 648, waves()), '1080px 648px', 0.5, 0.6, 'Loose flowing lines. Calm, and even across any screen.'],
  ['ribbon', 'Silk ribbon', uri(W, H, ribbon()), wide, 0.45, 0.6, 'Fine lines that bunch and fan out. The most striking; best on a page with few cards.'],
  ['ridges', 'Mountain ridges', uri(W, H, ridges(), " preserveAspectRatio='none'"), 'max(100%, 1440px) 100%', 0.28, 0.38, 'Layered silhouettes with no lines. The quietest behind text.'],
  ['seigaiha', 'Seigaiha', uri(80, 40, seigaiha()), '80px 40px', 0.45, 0.5, 'Traditional Japanese wave scales. Strong character; the busiest.'],
  ['startrails', 'Star trails', uri(W, H, startrails()), wide, 0.65, 0.85, 'Broken arcs like a long exposure of the night sky. Best in dark.'],
  ['dots', 'Dot wave', uri(360, 252, dots()), '360px 252px', 0.6, 0.75, 'Dots that swell and fade. Subtle.'],
];
