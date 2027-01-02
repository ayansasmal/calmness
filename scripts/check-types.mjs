// Every Calm* type the declarations use must be declared, and every public Calm.* function must be typed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'packages/css/src');
const dts = fs.readFileSync(path.join(src, 'calmness.d.ts'), 'utf8');
const declared = new Set([...dts.matchAll(/(?:type|interface)\s+(Calm\w+|Toast\w+)/g)].map((m) => m[1]));
const used = new Set([...dts.matchAll(/\b(Calm[A-Z]\w*|Toast[A-Z]\w*)\b/g)].map((m) => m[1]));
const problems = [...used].filter((n) => !declared.has(n)).map((n) => `${n} is used but never declared`);
const api = dts.slice(dts.indexOf('interface CalmApi'));
const js = ['calmness.js', 'calmness-charts.js', 'calmness-voice.js', 'calmness-pick.js', 'calmness-talk.js', 'calmness-pins.js', 'calmness-side.js', 'calmness-form.js'].map((f) => fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
for (const [, name] of js.matchAll(/\bCalm\.([A-Za-z]\w*)\s*=/g))
  if (!new RegExp('\\n\\s*' + name + '\\??[:(<]').test(api)) problems.push(`Calm.${name} is not in CalmApi`);
const block = (name) => { const i = dts.search(new RegExp('interface ' + name + '\\b')); return dts.slice(i, dts.indexOf('\n}', i)); };
const members = (b) => new Set([...b.matchAll(/\n\s*(\w+)\??[:(<]/g)].map((m) => m[1]));
const objKeys = (src, start) => { const i = src.indexOf(start); const body = src.slice(i, src.indexOf('};', i)); return [...body.matchAll(/[{,]\s*(\w+):/g)].map((m) => m[1]); };
const charts = fs.readFileSync(path.join(src, 'calmness-charts.js'), 'utf8');
const core = fs.readFileSync(path.join(src, 'calmness.js'), 'utf8');
const voice = fs.readFileSync(path.join(src, 'calmness-voice.js'), 'utf8');
const arcLocals = new Set(['x0', 'x1', 'y0', 'y1', 'large']); // fields of the local arc() result, also named o
const chartOpts = members(block('CalmChartOptions'));
const chartsOnly = charts.slice(0, charts.indexOf('// ---------- meter')) + charts.slice(charts.indexOf('Calm.meter = meter'));
for (const name of new Set([...chartsOnly.matchAll(/\bo\.(\w+)/g)].map((m) => m[1])))
  if (!arcLocals.has(name) && !chartOpts.has(name)) problems.push(`chart option ${name} is not in CalmChartOptions`);
const apiKeys = members(block('CalmApi'));
for (const k of objKeys(core, 'var Calm = {')) if (!apiKeys.has(k)) problems.push(`Calm.${k} is not in CalmApi`);
const voiceKeys = members(block('CalmVoice'));
for (const k of objKeys(voice, 'Calm.voice = {')) if (k !== 'webSpeech' && !voiceKeys.has(k)) problems.push(`Calm.voice.${k} is not in CalmVoice`);
const pick = fs.readFileSync(path.join(src, 'calmness-pick.js'), 'utf8');
const suggestKeys = members(block('CalmSuggest'));
const pinSrc = fs.readFileSync(path.join(src, 'calmness-pins.js'), 'utf8'), pinKeys = members(block('CalmPins'));
for (const [, k] of pinSrc.slice(pinSrc.indexOf('Calm.pins = {')).matchAll(/\n {4}(\w+):/g)) if (!pinKeys.has(k)) problems.push(`Calm.pins.${k} is not in CalmPins`);
const suggestSrc = pick.slice(pick.indexOf('Calm.suggest = {'), pick.indexOf('\n  };', pick.indexOf('Calm.suggest = {')));
for (const [, k] of suggestSrc.matchAll(/\n {4}(\w+): function/g)) if (!suggestKeys.has(k)) problems.push(`Calm.suggest.${k} is not in CalmSuggest`);
const toastSrc = core.slice(core.indexOf('function toast(opts)'), core.indexOf('toast.promise'));
const toastOpts = members(block('ToastOptions'));
for (const name of new Set([...toastSrc.matchAll(/\bo(?:pts)?\.(\w+)/g)].map((m) => m[1]))) if (!toastOpts.has(name)) problems.push(`toast option ${name} is not in ToastOptions`);
const meterSrc = charts.slice(charts.indexOf('// ---------- meter'), charts.indexOf('Calm.meter = meter'));
const meterOpts = members(block('CalmMeterOptions'));
for (const name of new Set([...meterSrc.matchAll(/\bo\.(\w+)/g)].map((m) => m[1]))) if (!meterOpts.has(name)) problems.push(`meter option ${name} is not in CalmMeterOptions`);
const talk = fs.readFileSync(path.join(src, 'calmness-talk.js'), 'utf8');
const talkOpts = members(block('CalmTalkOptions'));
for (const name of new Set([...talk.matchAll(/this\.o\.(\w+)/g)].map((m) => m[1]))) if (!talkOpts.has(name)) problems.push(`talk option ${name} is not in CalmTalkOptions`);
for (const [, name] of talk.matchAll(/(?:fire|end)\('(\w+)'/g)) if (!dts.includes(`'calm:${name}'`)) problems.push(`event calm:${name} is not typed`);
const words = new Set([...block('CalmTalkWords').matchAll(/(\w+): string;/g)].map((m) => m[1])); // several on a line
for (const k of objKeys(talk, 'var WORDS = {')) if (!words.has(k)) problems.push(`word ${k} is not in CalmTalkWords`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`types: ${declared.size} declared, all used names resolve`);
