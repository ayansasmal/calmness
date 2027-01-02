// Checks that a design-system project carries this exact build, so a stale copy can never be published again.
//   node scripts/check-bundle.mjs <design-system project folder>
// With no folder, it checks only that the build itself contains every behaviour.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'packages/css/dist');
const js = fs.readFileSync(path.join(dist, 'calmness.js'), 'utf8');
const dts = fs.readFileSync(path.join(dist, 'calmness.d.ts'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const problems = [];

/** Markers of each behaviour; if one is missing, that behaviour is missing from the bundle. */
const MARKERS = {
  'smart dropdown': ['data-calm-combo', "'create'", "'pick'", 'aria-activedescendant'],
  'All menu': ['data-section-max', 'data-search', "'ask'", 'calm-menu__more', 'calm-menu__back'],
  'search field': ['calm-search__mode', 'capture('],
  privacy: ['calm-privacy', 'data-calm-sensitive', 'data-calm-private', 'privacy: privacy', 'MONEY', 'COINS'],
  'horizontal bar labels': ['* 13 / 12', '0.45', 'gap = 16'],
  'finding things': ['data-calm-also', 'data-calm-new', 'data-dock-at', 'Calm.suggest', 'calm-toast__route'],
  meter: ['Calm.meter', 'calm-meter__piece', 'hideShares', "'calm:select'"],
  'talk button': ['Calm.talk = talk', "'listenstart'", "'talkcancel'", 'LOCK_PX = 60', 'data-talk-keep', '"mic-off"', '"lock-open"'],
  pins: ['Calm.pins = {', 'data-pin-copy', 'calm-menu__offer', 'calm-pin__menu', "'pinhome'"],
  sidebar: ['Calm.__sideMenu = ', 'calm-menu__find', 'calm-menu__edge', "'calm:fold'", 'Calm.fold = ', 'calm-menu__grip'],
  board: ['Calm.board = board', 'calm-board__tools', 'calm-board__pick', "'layout'", 'data-board-arrange', "=== 'fill'"],
  patterns: ['setPattern: setPattern', "'seigaiha'", 'setPatternMotion: setPatternMotion', 'setPatternSpeed: setPatternSpeed', 'patterns: patternList'],
  forms: ['Calm.form = form', 'data-calm-offline', 'calm-form__summary', 'calm-upload__file', 'calm-field__reveal'],
  version: ["version: '" + pkg.version + "'"],
};
const changelog = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
if (!changelog.includes(`## [${pkg.version}]`)) problems.push(`CHANGELOG.md has no entry for ${pkg.version}`);
for (const f of ['packages/css/package.json', 'packages/tokens/package.json']) {
  const v = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')).version;
  if (v !== pkg.version) problems.push(`${f} is ${v}, not ${pkg.version}`);
}
for (const [what, marks] of Object.entries(MARKERS))
  for (const m of marks) if (!js.includes(m)) problems.push(`build is missing ${what} (${m})`);
for (const t of ['CalmChartType', 'CalmChartSeries', 'CalmChartFormat', 'CalmChartColor', 'CalmCombo', 'privacy(on?: boolean)', 'CalmMeterOptions', 'CalmSuggest', 'CalmTalkOptions', 'CalmPins', 'CalmSideEvents', 'CalmBoardEvents', 'CalmForm', "'calm:listenstart'"])
  if (!dts.includes(t)) problems.push(`types are missing ${t}`);

const ds = process.argv[2];
if (ds) {
  const read = (p) => fs.readFileSync(path.join(ds, p), 'utf8');
  const bundle = read('components/bundle.js');
  if (!bundle.startsWith('/* @ds-bundle:')) problems.push('bundle.js has no @ds-bundle header');
  if (bundle.slice(bundle.indexOf('\n') + 1) !== js) problems.push('components/bundle.js is not this build (run: node scripts/build.mjs <folder>)');
  if (read('components/index.d.ts') !== dts) problems.push('components/index.d.ts is not this build');
  for (const c of ['.calm-combo__opt', '.calm-meter__piece', '.calm-suggest__item', '.calm-talk__rail', '.calm-ask__panel', '.calm-menu__pinhead', '.calm-menu__find', '.calm-menu__grip', '.calm-board__tools', '.calm-board__pick']) if (!read('components/bundle.css').includes(c)) problems.push(`components/bundle.css is missing ${c}`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`bundle: v${pkg.version}, in the changelog, every behaviour present${ds ? ', design-system copy matches the build' : ''}`);
