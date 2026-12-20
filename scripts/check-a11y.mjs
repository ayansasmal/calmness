// Accessibility check for CALMness pages: every control must be speakable.
//   1. Every interactive element has an accessible name   (ARIA rule 5; voice and screen readers need it)
//   2. The name contains the visible label                (WCAG 2.5.3 Label in Name: "say what you see" works)
//   3. Icon-only controls carry a name AND a visible hint  (title or data-calm-tip), so people know what to say
//   node scripts/check-a11y.mjs [files...]   (default: demo/*.html and the design-system component previews)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { computeAccessibleName } from 'dom-accessibility-api';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SELECTOR = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], [role="switch"], [role="checkbox"], [role="radio"]';

let files = process.argv.slice(2);
if (!files.length) {
  files = fs.readdirSync(path.join(root, 'demo')).filter((f) => f.endsWith('.html')).map((f) => path.join(root, 'demo', f));
  const ds = process.env.CALM_DS_COMPONENTS;
  if (ds && fs.existsSync(ds)) for (const c of fs.readdirSync(ds)) { const f = path.join(ds, c, 'preview.html'); if (fs.existsSync(f)) files.push(f); }
}

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const norm = (s) => clean(s).toLowerCase().replace(/[“”"’'\s]/g, ''); // whitespace-blind: no layout here
function visibleText(el) {
  let s = '';
  (function walk(n) {
    for (let c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) s += c.nodeValue;
      else if (c.nodeType === 1 && c.getAttribute('aria-hidden') !== 'true' && !c.hidden && !/^(script|style|svg|template)$/i.test(c.tagName)) walk(c);
    }
  })(el);
  return clean(s);
}

// A control whose name is printed right next to it (a switch beside its label, a mic above "Hold to talk") is fine.
function nearbyLabel(el, name) {
  for (let p = el.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) if (norm(visibleText(p)).includes(norm(name))) return true;
  return false;
}
let problems = 0, checked = 0;
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''); // static markup only
  const { document } = new JSDOM(html).window;
  const out = [];
  for (const el of document.querySelectorAll(SELECTOR)) {
    if (el.closest('[hidden], [aria-hidden="true"], template, [data-calm-voice="off"], [style*="display:none"], [style*="display: none"]')) continue;
    checked++;
    const name = clean(computeAccessibleName(el));
    const label = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? '' : visibleText(el);
    const where = el.outerHTML.slice(0, 110).replace(/\s+/g, ' ');
    if (!name) out.push(`no name        ${where}`);
    else if (label && !norm(name).includes(norm(label))) out.push(`label not in name  "${label}" vs "${name}"  ${where}`);
    else if (!label && el.tagName === 'BUTTON' && !el.closest('[data-calm-chart]') && !el.hasAttribute('title') && !el.hasAttribute('data-calm-tip') && !el.closest('.calm-sidenav, .calm-carousel, .calm-calendar')
      && !nearbyLabel(el, name))
      out.push(`icon-only, no visible hint (add title or data-calm-tip)  "${name}"  ${where}`);
  }
  if (out.length) { problems += out.length; console.log(`\n${path.relative(root, file)}`); out.forEach((o) => console.log('  ' + o)); }
}
console.log(`\n${checked} controls checked in ${files.length} files, ${problems} problem${problems === 1 ? '' : 's'}.`);
process.exit(problems ? 1 : 0);
