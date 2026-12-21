import { formatHex, clampChroma, wcagContrast } from 'culori';

// Lightness ladders (OKLCH L) modelled on Radix's 12-step roles.
const L_LIGHT = [0.993, 0.982, 0.958, 0.932, 0.903, 0.866, 0.815, 0.745, null, null, null, 0.27];
const L_DARK  = [0.175, 0.205, 0.245, 0.278, 0.312, 0.352, 0.41, 0.48, null, null, null, 0.945];
// chroma multipliers relative to the base chroma for each step
const C_LIGHT = [0.06, 0.12, 0.25, 0.36, 0.46, 0.55, 0.65, 0.8, 1, 1, 0.95, 0.6];
const C_DARK  = [0.15, 0.2, 0.35, 0.45, 0.5, 0.55, 0.62, 0.75, 1, 1, 0.75, 0.3];

const hex = (l, c, h) => formatHex(clampChroma({ mode: 'oklch', l, c, h }, 'oklch'));

function scale({ h, c, base, baseDark, text11, text11Dark }) {
  const light = L_LIGHT.map((l, i) => {
    if (i === 8) return hex(base, c, h);
    if (i === 9) return hex(base - 0.045, c * 1.02, h);
    if (i === 10) return hex(text11, c * C_LIGHT[10], h);
    return hex(l, c * C_LIGHT[i], h);
  });
  const dark = L_DARK.map((l, i) => {
    if (i === 8) return hex(baseDark, c, h);
    if (i === 9) return hex(baseDark + 0.045, c * 1.02, h);
    if (i === 10) return hex(text11Dark, c * C_DARK[10], h);
    return hex(l, c * C_DARK[i], h);
  });
  return { light, dark };
}

export const SCALES = {
  // default system accent: indigo, quiet and trustworthy
  indigo: scale({ h: 272, c: 0.135, base: 0.545, baseDark: 0.6, text11: 0.5, text11Dark: 0.8 }),
  // Fintuition: tide, a deep sea-teal (trust + calm energy)
  tide: scale({ h: 205, c: 0.1, base: 0.53, baseDark: 0.6, text11: 0.48, text11Dark: 0.8 }),
  // Groceries (Sous): sage, fresh and grounded
  sage: scale({ h: 155, c: 0.065, base: 0.56, baseDark: 0.62, text11: 0.46, text11Dark: 0.8 }),
  // Pip / home: ember, a warm night-friendly amber
  ember: scale({ h: 62, c: 0.15, base: 0.74, baseDark: 0.74, text11: 0.5, text11Dark: 0.82 }),
  // Extra accent themes (selectable with data-accent)
  iris: scale({ h: 290, c: 0.15, base: 0.52, baseDark: 0.6, text11: 0.48, text11Dark: 0.8 }),
  tangerine: scale({ h: 50, c: 0.17, base: 0.68, baseDark: 0.7, text11: 0.5, text11Dark: 0.82 }),
  // semantics
  green: scale({ h: 150, c: 0.13, base: 0.55, baseDark: 0.62, text11: 0.47, text11Dark: 0.8 }),
  amber: scale({ h: 80, c: 0.15, base: 0.8, baseDark: 0.8, text11: 0.5, text11Dark: 0.84 }),
  red: scale({ h: 25, c: 0.17, base: 0.57, baseDark: 0.63, text11: 0.5, text11Dark: 0.8 }),
};

// Radix slate (MIT) — cool neutral
SCALES.slate = {
  light: ['#fcfcfd','#f9f9fb','#f0f0f3','#e8e8ec','#e0e1e6','#d9d9e0','#cdced6','#b9bbc6','#8b8d98','#80838d','#60646c','#1c2024'],
  dark:  ['#111113','#18191b','#212225','#272a2d','#2e3135','#363a3f','#43484e','#5a6169','#696e77','#777b84','#b0b4ba','#edeef0'],
};

export const ON = {}; // ink to use on step 9 of each scale
for (const [name, s] of Object.entries(SCALES)) {
  const pick = (bg) => (wcagContrast(bg, '#ffffff') >= wcagContrast(bg, '#111113') ? '#ffffff' : '#111113');
  ON[name] = { light: pick(s.light[8]), dark: pick(s.dark[8]) };
}

if (process.argv[2] === 'report') {
  for (const [name, s] of Object.entries(SCALES)) {
    for (const mode of ['light', 'dark']) {
      const v = s[mode];
      const r = (a, b) => wcagContrast(v[a], v[b]).toFixed(2);
      console.log(name.padEnd(7), mode.padEnd(5), v.join(' '));
      console.log('        11/2', r(10, 1), ' 12/2', r(11, 1), ' 11/3', r(10, 2), ' on9', ON[name][mode], wcagContrast(v[8], ON[name][mode]).toFixed(2));
    }
  }
}
