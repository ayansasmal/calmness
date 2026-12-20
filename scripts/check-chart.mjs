// Verify the chart palette: pairwise CIEDE2000 under normal, protan, deutan and tritan vision,
// contrast against surface-1, and distance from the warning / gain / loss colours.
//   node scripts/check-chart.mjs
import fs from 'node:fs';
import { wcagContrast, differenceCiede2000, filterDeficiencyProt, filterDeficiencyDeuter, filterDeficiencyTrit } from 'culori';
const de = differenceCiede2000();
const t = JSON.parse(fs.readFileSync(new URL('../packages/tokens/tokens.json', import.meta.url))).color;
const val = (k, m) => { let v = t[k]; v = m === 'dark' && v.$extensions ? v.$extensions['calmness.modes'].dark : v.$value; while (v.startsWith('{')) v = val(v.slice(7, -1), m); return v; };
const sims = { normal: (x) => x, protan: filterDeficiencyProt(1), deutan: filterDeficiencyDeuter(1), tritan: filterDeficiencyTrit(1) };
let ok = true;
for (const m of ['light', 'dark']) {
  const set = [1, 2, 3, 4, 5, 6, 7].map((i) => val(`chart-${i}`, m));
  const surf = val('surface-1', m), avoid = ['warning', 'gain', 'loss'].map((k) => val(k, m));
  const out = {};
  for (const [k, f] of Object.entries(sims)) { const s = set.map(f); let min = 1e9; for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) min = Math.min(min, de(s[i], s[j])); out[k] = +min.toFixed(1); if (min < 10) ok = false; }
  const contrast = Math.min(...set.map((c) => wcagContrast(c, surf))); if (contrast < 3) ok = false;
  let clear = 1e9; for (const c of set) for (const a of avoid) clear = Math.min(clear, de(c, a)); if (clear < 12) ok = false;
  console.log(m, 'min ΔE00', out, 'min contrast', contrast.toFixed(2), 'clear of status', clear.toFixed(1));
}
if (!ok) { console.error('chart palette check failed'); process.exit(1); }
