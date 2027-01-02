// Examples in the docs must work when copied: every component page has one, and every calm-* class, icon and token in it exists.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const css = read('packages/css/dist/calmness.css') + read('packages/css/dist/calmness.candidates.css'), js = read('packages/css/dist/calmness.js');
const icons = new Set(Object.keys(JSON.parse(read('scripts/icons.json'))));
const pages = fs.readdirSync(path.join(root, 'docs/components')).filter((f) => f !== 'README.md').map((f) => 'docs/components/' + f);
const index = read('docs/components/README.md'), problems = [];
for (const p of [...pages, 'docs/getting-started.md', 'README.md', 'docs/README-design-system.md']) {
  const text = read(p), code = [...text.matchAll(/```\w*\n([\s\S]*?)```/g)].map((m) => m[1]).join('\n');
  if (pages.includes(p)) {
    if (!code) problems.push(`${p} has no example`);
    if (!index.includes(`(${path.basename(p)})`)) problems.push(`${p} is not in docs/components/README.md`);
  }
  for (const [, list] of code.matchAll(/class="([^"]*)"/g)) for (const c of list.split(/\s+/)) if (/^calm-/.test(c) && !css.includes('.' + c) && !js.includes(c)) problems.push(`${p}: no such class ${c}`);
  for (const [, i] of code.matchAll(/data-icon="([\w-]+)"/g)) if (!icons.has(i)) problems.push(`${p}: no such icon ${i}`);
  for (const [, t] of text.matchAll(/var\((--calm-[\w-]+)/g)) if (!css.includes(t + ':')) problems.push(`${p}: no such token ${t}`);
  for (const [, link] of text.matchAll(/\]\((?!https?:|#)([^)#\s]+)/g)) if (!fs.existsSync(path.join(root, path.dirname(p), link))) problems.push(`${p}: broken link ${link}`);
}
if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); }
console.log(`docs: ${pages.length} component pages, every one with an example that exists`);
