// Build every CALMness output: tokens (DTCG source -> CSS/TS), the stylesheet and the behaviours script.
//   node scripts/build.mjs [designSystemProjectDir]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dsDir = process.argv[2] || path.join(root, '.ds-out');
execFileSync(process.execPath, [path.join(root, 'scripts/build-tokens.mjs'), root, dsDir], { stdio: 'inherit' });

const css = path.join(root, 'packages/css');
fs.mkdirSync(path.join(css, 'dist'), { recursive: true });
const fonts = [
  ['Atkinson Hyperlegible Next', 'atkinson-hyperlegible-next-latin-wght-normal.woff2', '200 800', 'normal'],
  ['Atkinson Hyperlegible Next', 'atkinson-hyperlegible-next-latin-wght-italic.woff2', '200 800', 'italic'],
  ['Source Sans 3', 'source-sans-3-latin-wght-normal.woff2', '200 900', 'normal'],
  ['Nunito', 'nunito-latin-wght-normal.woff2', '200 1000', 'normal'],
];
const fontCss = '/* CALMness fonts — all SIL Open Font License 1.1 (see fonts/OFL.md) */\n' + fonts.map(([f, file, w, s]) =>
  `@font-face { font-family: "${f}"; src: url("../fonts/${file}") format("woff2"); font-weight: ${w}; font-style: ${s}; font-display: swap; }`).join('\n') +
  '\n/* Fallback tuned to Atkinson\'s width so the swap does not shift layout. */\n@font-face { font-family: "Atkinson Fallback"; src: local("Arial"); size-adjust: 104%; ascent-override: 92%; descent-override: 24%; }\n';
fs.writeFileSync(path.join(css, 'dist/fonts.css'), fontCss);

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const banner = '/*! CALMness v' + pkg.version + ' — Common App Language & Motion · github.com/ayansasmal/calmness */\n';
const DS_BUNDLE_HEADER = '/* @ds-bundle: {"format":4,"namespace":"Calm","components":[]} */\n';
const tokens = fs.readFileSync(path.join(root, 'packages/tokens/dist/tokens.css'), 'utf8');
const parts = ['calmness.css', 'calmness-layout.css', 'calmness-charts.css', 'calmness-talk.css', 'calmness-pattern.css', 'calmness-form.css'].map((f) => fs.readFileSync(path.join(css, 'src', f), 'utf8'));
const order = '@layer calm.tokens, calm.base, calm.density, calm.components, calm.motion;\n';
const candidates = fs.readFileSync(path.join(css, 'src/candidates.css'), 'utf8');
const layered = '@layer calm.tokens {\n' + tokens + '}\n';
fs.writeFileSync(path.join(css, 'dist/calmness.css'), banner + order + fontCss + layered + parts.join('\n'));
fs.writeFileSync(path.join(css, 'dist/calmness.components.css'), banner + parts.join('\n'));
fs.writeFileSync(path.join(css, 'dist/calmness.candidates.css'), banner + candidates);

// Design-system project: tokens.css (fonts + every token, light/dark/system) and a self-contained bundle.css.
if (process.argv[2]) {
  const dsFonts = fontCss.replaceAll('url("../fonts/', 'url("fonts/');
  fs.writeFileSync(path.join(dsDir, 'tokens.css'), '/* CALMness — generated from tokens.json */\n' + dsFonts + tokens);
  fs.mkdirSync(path.join(dsDir, 'components'), { recursive: true });
  fs.writeFileSync(path.join(dsDir, 'components/bundle.css'),
    banner + '/* Self-contained: fonts, tokens (light, dark, follow-system), core components, then candidates. */\n' +
    order + fontCss + layered + parts.join('\n') + '\n' + candidates);
}

const icons = JSON.parse(fs.readFileSync(path.join(root, 'scripts/icons.json'), 'utf8'));
const js = fs.readFileSync(path.join(css, 'src/calmness.js'), 'utf8').replace('/*@@ICONS@@*/', 'var ICONS = ' + JSON.stringify(icons) + ';') +
  '\n' + fs.readFileSync(path.join(css, 'src/calmness-charts.js'), 'utf8') +
  '\n' + fs.readFileSync(path.join(css, 'src/calmness-voice.js'), 'utf8') +
  '\n' + fs.readFileSync(path.join(css, 'src/calmness-pins.js'), 'utf8') +
  '\n' + fs.readFileSync(path.join(css, 'src/calmness-side.js'), 'utf8') +
  '\n' + fs.readFileSync(path.join(css, 'src/calmness-pick.js'), 'utf8') +
  '\n' + fs.readFileSync(path.join(css, 'src/calmness-talk.js'), 'utf8') +
  '\n' + fs.readFileSync(path.join(css, 'src/calmness-board.js'), 'utf8') +
  '\n' + fs.readFileSync(path.join(css, 'src/calmness-form.js'), 'utf8');
const built = banner + js.replace("version: '@@VERSION@@'", "version: '" + pkg.version + "'");
fs.writeFileSync(path.join(css, 'dist/calmness.js'), built);
// The design system's components/bundle.js is this same build behind its @ds-bundle header.
// (It was once copied by hand and went stale for a day; check-bundle.mjs now fails if the two differ.)
if (process.argv[2]) fs.writeFileSync(path.join(dsDir, 'components/bundle.js'), DS_BUNDLE_HEADER + built);
// Types: one source, copied to the package and the design-system project.
const dts = fs.readFileSync(path.join(css, 'src/calmness.d.ts'), 'utf8');
fs.writeFileSync(path.join(css, 'dist/calmness.d.ts'), dts);
if (process.argv[2]) fs.writeFileSync(path.join(dsDir, 'components/index.d.ts'), dts);
console.log('built', fs.statSync(path.join(css, 'dist/calmness.css')).size, 'bytes css,', fs.statSync(path.join(css, 'dist/calmness.js')).size, 'bytes js');
