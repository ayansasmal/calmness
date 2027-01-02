// Builds CALMness tokens in every format from one definition.
//   node build-tokens.mjs <repoDir> <dsProjectDir>
import fs from 'node:fs';
import path from 'node:path';
import { SCALES, ON } from './scales.mjs';
import { PATTERNS } from './patterns.mjs';

const [repo, ds] = process.argv.slice(2);
const P = 'calm-';

// ---------- colour ----------
const colors = []; // {name, light, dark, usage}
const scaleUsage = {
  slate: 'Neutral',
  indigo: 'Default accent (system, shared tools)',
  tide: 'Fintuition accent',
  sage: 'Groceries app accent',
  ember: 'Pip and home-control accent',
  iris: 'Purple accent theme (data-accent="purple")',
  tangerine: 'Orange accent theme (data-accent="orange")',
  green: 'Success and money in',
  amber: 'Warning',
  red: 'Danger and money out',
};
const stepRole = [
  'app background', 'subtle background', 'element background', 'hovered element', 'pressed / selected element',
  'subtle border', 'element border', 'strong border, focus ring', 'solid fill', 'hovered solid fill',
  'low-contrast text (≥4.5:1 on steps 1–3)', 'high-contrast text',
];
for (const [name, s] of Object.entries(SCALES)) {
  s.light.forEach((v, i) => colors.push({
    name: `${P}${name}-${i + 1}`, light: v, dark: s.dark[i],
    usage: `${scaleUsage[name]} scale, step ${i + 1}: ${stepRole[i]}.`,
  }));
  colors.push({
    name: `${P}on-${name}`, light: ON[name].light, dark: ON[name].dark,
    usage: `Text and icons on ${name}-9 / ${name}-10 fills (≥4.5:1 in both themes).`,
  });
}
const alias = (n) => `{${P}${n}}`;
// default accent = indigo; apps re-point these via data-app in calmness.css
for (let i = 1; i <= 12; i++) {
  colors.push({ name: `${P}accent-${i}`, light: alias(`indigo-${i}`), dark: alias(`indigo-${i}`),
    usage: `The current app's accent, step ${i} (${stepRole[i - 1]}). Re-pointed per app with data-app.` });
}
const sem = [
  ['page', 'slate-2', 'slate-1', 'Page background behind everything.'],
  ['surface-1', 'slate-1', 'slate-2', 'Cards and in-flow panels; ink and ink-muted read on it.'],
  ['surface-2', '#ffffff', 'slate-3', 'Raised chrome: popovers, sheets, dialogs, toasts.'],
  ['surface-sunken', 'slate-3', '#0b0b0d', 'Wells, inputs, track backgrounds.'],
  ['fill-hover', 'slate-3', 'slate-3', 'Ghost button and row hover.'],
  ['fill-pressed', 'slate-4', 'slate-4', 'Ghost button and row pressed / selected.'],
  ['line-subtle', 'slate-4', 'slate-4', 'Dividers inside cards.'],
  ['line', 'slate-6', 'slate-6', 'Default 1px borders on cards and controls.'],
  ['line-strong', 'slate-7', 'slate-7', 'Hovered control borders.'],
  ['line-control', 'slate-9', 'slate-10', 'Borders of fields and search boxes: at least 3:1 on page and cards, so you can see where to type.'],
  ['ink', 'slate-12', 'slate-12', 'Primary text and icons on page / surface-*.'],
  ['ink-muted', 'slate-11', 'slate-11', 'Secondary text on page / surface-* (≥4.5:1).'],
  ['ink-faint', '#696c76', '#9397a0', 'The quietest text: placeholders, section labels, hints (≥4.5:1 on page / surface-*).'],
  ['focus', 'accent-11', 'accent-11', 'Keyboard focus ring and focused field borders (≥3:1).'],
  ['success', 'green-9', 'green-9', 'Success fills (on-green for text on it).'],
  ['success-soft', 'green-3', 'green-3', 'Success tint behind success-ink.'],
  ['success-ink', 'green-11', 'green-11', 'Success text on page, surfaces and success-soft.'],
  ['warning', 'amber-9', 'amber-9', 'Warning fills (on-amber for text on it).'],
  ['warning-soft', 'amber-3', 'amber-3', 'Warning tint behind warning-ink.'],
  ['warning-ink', 'amber-11', 'amber-11', 'Warning text on page, surfaces and warning-soft.'],
  ['danger', 'red-9', 'red-9', 'Danger fills (on-red for text on it).'],
  ['danger-soft', 'red-3', 'red-3', 'Danger tint behind danger-ink.'],
  ['danger-ink', 'red-11', 'red-11', 'Danger text on page, surfaces and danger-soft.'],
  ['gain', 'green-11', 'green-11', 'Money in / value up. Always paired with ▲ or +.'],
  ['loss', 'red-11', 'red-11', 'Money out / value down. Always paired with ▼ or −.'],
];
for (const [n, l, d, u] of sem) {
  const v = (x) => (x.startsWith('#') ? x : alias(x));
  colors.push({ name: P + n, light: v(l), dark: v(d), usage: u });
}
// Chart palette for categories (Fintuition spending). Checked with culori: CIEDE2000 >= 10.8 between
// every pair under protan, deutan and tritan simulation; >= 3:1 against surface-1; >= 12 from warning, gain and loss. Re-check: node scripts/check-chart.mjs.
const CHART = [
  ['#6593cc', '#a4ceff', 'Blue'], ['#008089', '#009a99', 'Teal'], ['#00a38a', '#00d1b0', 'Mint'],
  ['#7858db', '#9b61ea', 'Violet'], ['#6f22aa', '#cc84ff', 'Purple'], ['#b00262', '#d84c7d', 'Magenta'],
  ['#4b5361', '#b0baca', 'Slate — use for "Other"'],
];
CHART.forEach(([l, d, n], i) => colors.push({ name: `${P}chart-${i + 1}`, light: l, dark: d, usage: `Chart category ${i + 1} (${n}). Use in order; always label series, never colour alone.` }));
colors.push({ name: `${P}scrim`, light: 'rgba(17, 17, 19, 0.36)', dark: 'rgba(0, 0, 0, 0.6)', usage: 'Backdrop behind dialogs and sheets.' });
// keep the exceptions honest: re-point on-accent to the default accent
colors.push({ name: `${P}on-accent`, light: alias('on-indigo'), dark: alias('on-indigo'), usage: 'Text and icons on accent-9 / accent-10.' });

// ---------- other families ----------
const space = [
  ['0_5', 2], ['1', 4], ['2', 8], ['3', 12], ['4', 16], ['5', 20], ['6', 24], ['8', 32], ['10', 40], ['12', 48], ['16', 64],
].map(([k, v]) => ({ name: `${P}space-${k}`, value: `${v}px`, usage: {
  '0_5': 'Hairline gaps: icon to badge dot.', '1': 'Tight gaps inside chips.', '2': 'Icon to label; stacked labels.',
  '3': 'Gaps between related controls.', '4': 'Card padding (compact); default stack gap.', '5': 'Card padding (comfortable).',
  '6': 'Section gaps inside a card; kiosk card padding.', '8': 'Between cards.', '10': 'Between page sections.',
  '12': 'Page gutters on iPad / MacBook.', '16': 'Hero spacing; ambient screen margins.' }[k] }));
const radius = [
  ['xs', 4, 'Badges, focus-ring offset, tiny chips.'], ['sm', 8, 'Inputs, buttons, tabs (the "soft" default).'],
  ['md', 12, 'Cards, tiles, menus.'], ['lg', 16, 'Dialogs, sheets, carousel slides.'], ['xl', 24, 'Ambient panels on the Pi.'],
  ['full', 9999, 'Pills, switches, avatars, progress rings.'],
].map(([k, v, u]) => ({ name: `${P}radius-${k}`, value: `${v}px`, usage: u }));
const shadow = [
  ['shadow-1', '0 1px 2px rgba(17, 17, 19, 0.06), 0 1px 1px rgba(17, 17, 19, 0.04)', '0 1px 2px rgba(0, 0, 0, 0.5)', 'Resting cards that need lift off the page.'],
  ['shadow-2', '0 4px 12px rgba(17, 17, 19, 0.08), 0 1px 3px rgba(17, 17, 19, 0.06)', '0 6px 16px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.04)', 'Hovered cards, popovers, toasts.'],
  ['shadow-3', '0 16px 40px rgba(17, 17, 19, 0.14), 0 4px 10px rgba(17, 17, 19, 0.06)', '0 20px 48px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.05)', 'Dialogs and sheets.'],
].map(([k, l, d, u]) => ({ name: P + k, value: { light: l, dark: d }, usage: u }));
// Patterns are masks: --calm-pattern-<name>-1, -2... are its layers, back to front, and -strength is how visible it is.
const pattern = PATTERNS.map(([k, label, layers, light, dark, u]) => ({ key: k, name: `${P}pattern-${k}`, label, layers, light, dark, usage: u }));
const glass = [
  ['glass-fill', '62%', '68%', 'How solid a data-glass surface is. Lower shows more of the pattern.'],
  ['glass-line', '30%', '30%', 'How much accent is in the border of a data-glass surface.'],
].map(([k, l, d, u]) => ({ name: P + k, value: { light: l, dark: d }, usage: u }));
const modal = (mode, pad) => [...pattern.map((t) => `${pad}--${t.name}-strength: ${t[mode]};\n`), ...glass.map((t) => `${pad}--${t.name}: ${t.value[mode]};\n`)].join('');
const duration = [
  ['instant', '90ms', 'Hover and press feedback.'], ['fast', '150ms', 'Toggles, switches, tab indicator.'],
  ['base', '220ms', 'Popovers, accordions, toasts in.'], ['slow', '360ms', 'Dialogs, sheets, carousel slides.'],
  ['reveal', '600ms', 'Scroll reveals and ambient cross-fades.'],
].map(([k, v, u]) => ({ name: `${P}dur-${k}`, value: v, usage: u }));
const easing = [
  ['out', 'cubic-bezier(0.2, 0.8, 0.2, 1)', 'Things arriving: reveals, popovers, sheets.'],
  ['in', 'cubic-bezier(0.4, 0, 1, 1)', 'Things leaving: dismissals.'],
  ['in-out', 'cubic-bezier(0.65, 0, 0.35, 1)', 'Things moving across: carousel, tab indicator.'],
  ['spring', 'cubic-bezier(0.34, 1.32, 0.64, 1)', 'A gentle overshoot for toggles and success ticks only.'],
].map(([k, v, u]) => ({ name: `${P}ease-${k}`, value: v, usage: u }));

const layer = [
  ['raised', 20, 'A card while it is being dragged; the docked menu.'], ['bar', 50, 'Header, bottom bar, floating mic, save bar.'],
  ['menu', 60, 'A docked menu that folds.'], ['drawer', 90, 'A side nav opened over the page.'], ['over', 120, 'The folded menu while it is slid out.'],
  ['toast', 1000, 'Toasts and the skip link. Dialogs, sheets and popovers are in the browser\'s top layer, above all of these.'],
].map(([k, v, u]) => ({ name: `${P}layer-${k}`, value: String(v), usage: u }));

const FAMILY = '"Atkinson Hyperlegible Next", "Source Sans 3", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const styles = [
  ['display', 40, 44, 600, '-0.02em', 'Ambient clock, hero numbers.', 'Good evening'],
  ['title-1', 28, 34, 600, '-0.01em', 'Page titles.', 'Spending this month'],
  ['title-2', 22, 28, 600, '-0.005em', 'Section titles.', 'Subscriptions'],
  ['title-3', 18, 24, 600, '0', 'Card titles.', 'Next train'],
  ['body', 16, 26, 400, '0', 'Default reading text (16px floor; kiosk 18px).', 'Your train leaves in 12 minutes.'],
  ['body-strong', 16, 26, 600, '0', 'Emphasis inside body.', 'Groceries are 8% under budget.'],
  ['callout', 15, 22, 400, '0', 'Dense rows on MacBook.', 'Netflix · renews 3 Jan'],
  ['label', 13, 16, 600, '0.01em', 'Control labels, tabs, badges.', 'Category'],
  ['caption', 13, 18, 400, '0', 'Metadata and helper text.', 'Updated 2 min ago'],
  ['numeral', 32, 36, 600, '-0.01em', 'Money and KPIs — tabular figures.', '$1,284.50'],
];

// ---------- DS artifact tokens.json ----------
const dsTokens = {
  name: 'CALMness', version: 1,
  meta: { prefix: P, source: 'github.com/ayansasmal/calmness · packages/tokens' },
  color: {
    themes: [{ id: 'light', name: 'Light' }, { id: 'dark', name: 'Dark' }],
    tokens: colors.map((c) => ({ name: c.name, value: { light: c.light, dark: c.dark }, usage: c.usage })),
  },
  type: {
    fonts: [
      { family: 'Atkinson Hyperlegible Next', file: 'fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2', weight: '200 800', style: 'normal' },
      { family: 'Atkinson Hyperlegible Next', file: 'fonts/atkinson-hyperlegible-next-latin-wght-italic.woff2', weight: '200 800', style: 'italic' },
      { family: 'Source Sans 3', file: 'fonts/source-sans-3-latin-wght-normal.woff2', weight: '200 900', style: 'normal' },
      { family: 'Nunito', file: 'fonts/nunito-latin-wght-normal.woff2', weight: '200 1000', style: 'normal' },
    ],
    families: { sans: FAMILY, mono: MONO },
    groups: [{
      name: 'CALMness', family: 'sans',
      styles: styles.map(([n, fs, lh, fw, ls, u, s]) => ({ name: `${P}${n}`, fontSize: `${fs}px`, lineHeight: `${lh}px`, fontWeight: fw, letterSpacing: ls, usage: u, sample: s })),
    }],
  },
  spacing: { tokens: space },
  radius: { tokens: radius },
  shadow: { tokens: shadow },
  duration: { note: 'Motion timings. Under prefers-reduced-motion every one collapses to 0.01ms in calmness.css.', tokens: duration },
  easing: { note: 'Motion curves.', tokens: easing },
  pattern: { note: 'How visible each background pattern is. The shapes are in tokens.css (--calm-pattern-<name>-1, -2...).', tokens: pattern.map((t) => ({ name: `${t.name}-strength`, value: { light: String(t.light), dark: String(t.dark) }, usage: `${t.label}. ${t.usage}` })) },
  glass: { note: 'For data-glass surfaces.', tokens: glass },
  layer: { note: 'What sits on top of what (z-index).', tokens: layer },
};
fs.mkdirSync(ds, { recursive: true });
fs.writeFileSync(path.join(ds, 'tokens.json'), JSON.stringify(dsTokens, null, 2) + '\n');

// ---------- repo: DTCG source + CSS + TS ----------
const resolve = (v, mode) => {
  let x = v;
  for (let i = 0; i < 16 && typeof x === 'string' && x.startsWith('{'); i++) {
    const t = colors.find((c) => `{${c.name}}` === x); x = t[mode];
  }
  return x;
};
const dtcg = { $description: 'CALMness design tokens (W3C DTCG format). Source of truth; run `npm run build:tokens`.', color: {}, space: {}, radius: {}, shadow: {}, duration: {}, easing: {}, font: {} };
for (const c of colors) {
  const key = c.name.slice(P.length);
  const toRef = (v) => (v.startsWith('{') ? `{color.${v.slice(P.length + 1, -1)}}` : v);
  dtcg.color[key] = { $type: 'color', $value: toRef(c.light), $description: c.usage, $extensions: { 'calmness.modes': { dark: toRef(c.dark) } } };
}
for (const s of space) dtcg.space[s.name.slice(P.length + 6)] = { $type: 'dimension', $value: s.value, $description: s.usage };
for (const r of radius) dtcg.radius[r.name.slice(P.length + 7)] = { $type: 'dimension', $value: r.value, $description: r.usage };
for (const s of shadow) dtcg.shadow[s.name.slice(P.length + 7)] = { $type: 'shadow', $value: s.value.light, $description: s.usage, $extensions: { 'calmness.modes': { dark: s.value.dark } } };
for (const d of duration) dtcg.duration[d.name.slice(P.length + 4)] = { $type: 'duration', $value: d.value, $description: d.usage };
for (const e of easing) dtcg.easing[e.name.slice(P.length + 5)] = { $type: 'cubicBezier', $value: e.value.match(/[\d.]+/g).map(Number), $description: e.usage };
dtcg.pattern = { $description: 'Background patterns (data-pattern). Each shape is a mask, painted with the current accent.' };
for (const t of pattern) dtcg.pattern[t.key] = {
  ...Object.fromEntries(t.layers.map((l, i) => [`layer-${i + 1}`, { $type: 'string', $value: l, $description: `${t.label}, layer ${i + 1} of ${t.layers.length}, back to front. ${t.usage}` }])),
  strength: { $type: 'number', $value: t.light, $description: 'Opacity of the pattern.', $extensions: { 'calmness.modes': { dark: t.dark } } },
};
dtcg.pattern.pace = { $type: 'number', $value: 1, $description: 'How slowly patterns drift: 2 is half the speed.' };
dtcg.glass = {};
for (const g of glass) dtcg.glass[g.name.slice(P.length + 6)] = { $type: 'string', $value: g.value.light, $description: g.usage, $extensions: { 'calmness.modes': { dark: g.value.dark } } };
dtcg.layer = Object.fromEntries(layer.map((l) => [l.name.slice(P.length + 6), { $type: 'number', $value: +l.value, $description: l.usage }]));
dtcg.font.sans = { $type: 'fontFamily', $value: FAMILY.split(', ').map((f) => f.replace(/"/g, '')) };
dtcg.font.mono = { $type: 'fontFamily', $value: MONO.split(', ').map((f) => f.replace(/"/g, '')) };
dtcg.typography = {};
for (const [n, fs, lh, fw, ls, u] of styles) dtcg.typography[n] = { $type: 'typography', $value: { fontFamily: '{font.sans}', fontSize: `${fs}px`, lineHeight: `${lh}px`, fontWeight: fw, letterSpacing: ls }, $description: u };

const tokDir = path.join(repo, 'packages/tokens');
fs.mkdirSync(path.join(tokDir, 'dist'), { recursive: true });
fs.writeFileSync(path.join(tokDir, 'tokens.json'), JSON.stringify(dtcg, null, 2) + '\n');

const cssVal = (v) => (v.startsWith('{') ? `var(--${v.slice(1, -1)})` : v);
let css = `/* CALMness tokens — generated from packages/tokens/tokens.json. Do not edit. */\n`;
css += `:root, [data-theme="light"] {\n  color-scheme: light;\n`;
for (const c of colors) css += `  --${c.name}: ${cssVal(c.light)};\n`;
for (const s of shadow) css += `  --${s.name}: ${s.value.light};\n`;
css += modal('light', '  ');
css += `}\n[data-theme="dark"] {\n  color-scheme: dark;\n`;
for (const c of colors) if (c.dark !== c.light || c.light.startsWith('{')) css += `  --${c.name}: ${cssVal(c.dark)};\n`;
for (const s of shadow) css += `  --${s.name}: ${s.value.dark};\n`;
css += modal('dark', '  ');
css += `}\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="light"]) {\n    color-scheme: dark;\n`;
for (const c of colors) if (c.dark !== c.light || c.light.startsWith('{')) css += `    --${c.name}: ${cssVal(c.dark)};\n`;
for (const s of shadow) css += `    --${s.name}: ${s.value.dark};\n`;
css += modal('dark', '    ');
css += `  }\n}\n:root {\n`;
// Space and type grow a little on wide screens: --calm-wide is 1 normally, about 1.06 past 2000px and 1.12 past 2600px (calmness.css).
const wide = (px) => `calc(${px} * var(--${P}wide, 1))`;
for (const t of space) css += `  --${t.name}: ${wide(t.value)};\n`;
css += `  --${P}pattern-pace: 1;\n`; // 2 = half the speed
for (const t of pattern) t.layers.forEach((l, i) => { css += `  --${t.name}-${i + 1}: ${l};\n`; });
for (const t of [...radius, ...duration, ...easing, ...layer]) css += `  --${t.name}: ${t.value};\n`;
css += `  --${P}font-sans: ${FAMILY};\n  --${P}font-mono: ${MONO};\n`;
for (const [n, fs, lh, fw, ls] of styles) css += `  --${P}${n}: ${fw} ${wide(fs + 'px')}/${wide(lh + 'px')} var(--${P}font-sans);\n  --${P}${n}-tracking: ${ls};\n`;
css += `}\n`;
fs.writeFileSync(path.join(tokDir, 'dist/tokens.css'), css);

const flat = {};
for (const c of colors) flat[c.name.slice(P.length)] = { light: resolve(c.light, 'light'), dark: resolve(c.dark, 'dark') };
let ts = `// CALMness tokens — generated from packages/tokens/tokens.json. Do not edit.\n`;
ts += `export const color = ${JSON.stringify(flat, null, 2)} as const;\n`;
ts += `export const space = ${JSON.stringify(Object.fromEntries(space.map((s) => [s.name.slice(P.length + 6), s.value])), null, 2)} as const;\n`;
ts += `export const radius = ${JSON.stringify(Object.fromEntries(radius.map((s) => [s.name.slice(P.length + 7), s.value])), null, 2)} as const;\n`;
ts += `export const duration = ${JSON.stringify(Object.fromEntries(duration.map((s) => [s.name.slice(P.length + 4), s.value])), null, 2)} as const;\n`;
ts += `export const easing = ${JSON.stringify(Object.fromEntries(easing.map((s) => [s.name.slice(P.length + 5), s.value])), null, 2)} as const;\n`;
ts += `/** Background patterns: mask layers, back to front, and strength (opacity) per theme. */\nexport const pattern = ${JSON.stringify(Object.fromEntries(pattern.map((t) => [t.key, { label: t.label, layers: t.layers, strength: { light: t.light, dark: t.dark } }])), null, 2)} as const;\n`;
ts += `export const glass = ${JSON.stringify(Object.fromEntries(glass.map((g) => [g.name.slice(P.length + 6), g.value])), null, 2)} as const;\n`;
ts += `/** z-index, low to high. */\nexport const layer = ${JSON.stringify(Object.fromEntries(layer.map((l) => [l.name.slice(P.length + 6), +l.value])), null, 2)} as const;\n`;
ts += `export const fontFamily = { sans: ${JSON.stringify(FAMILY)}, mono: ${JSON.stringify(MONO)} } as const;\n`;
ts += `export type CalmColor = keyof typeof color;\nexport type CalmPatternName = keyof typeof pattern;\n`;
fs.writeFileSync(path.join(tokDir, 'dist/tokens.ts'), ts);

console.log('colors', colors.length, 'css bytes', css.length);
