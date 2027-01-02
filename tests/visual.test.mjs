// What CALMness looks like, compared with the pictures in tests/pictures.
//   npm run test:visual               fails when something looks different, and writes *.new.png beside the old one
//   npm run test:visual:update        accepts how it looks now
// Shapes and colours are compared, not every pixel: letters are drawn slightly differently on each system.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), shots = path.join(root, 'tests/pictures');
const update = process.env.CALM_UPDATE === '1', dist = pathToFileURL(path.join(root, 'packages/css/dist')).href;
const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && fs.existsSync(p));
const field = (label, control, rest = '', attrs = '') => `<label class="calm-field" ${attrs}><span class="calm-field__label">${label}</span><span class="calm-field__control">${control}</span>${rest}</label>`;
const SCENES = {
  buttons: '<div class="calm-row"><button class="calm-btn" data-variant="primary">Save</button><button class="calm-btn" data-variant="soft">Add</button><button class="calm-btn">Export</button><button class="calm-btn" data-variant="ghost">Cancel</button><button class="calm-btn" data-variant="danger">Delete</button><button class="calm-btn" disabled>Off</button></div>',
  fields: `<div class="calm-stack">${field('Amount', '<input value="12.50">', '<span class="calm-field__hint">Rounded.</span>')}${field('Due date', '<input value="31/02">', '<span class="calm-field__error">February has 28 days.</span>', 'data-invalid')}${field('Account', '<input value="Everyday" disabled>')}${field('Password', '<input type="password" value="secret">')}</div>`,
  choices: '<div class="calm-stack"><label class="calm-check"><input type="checkbox" checked>Milk</label><label class="calm-check"><input type="checkbox">Rice</label><label class="calm-check"><input type="radio" checked>Today</label><label class="calm-switch"><button class="calm-switch__track" aria-checked="true" aria-label="a"></button>On</label><label class="calm-switch"><button class="calm-switch__track" aria-checked="false" aria-label="b"></button>Off</label><div class="calm-slider" data-suffix="%"><div class="calm-slider__head"><label for="s">Light</label><span class="calm-slider__value"></span></div><input id="s" type="range" value="70"></div><div class="calm-stepper"><input type="number" aria-label="Eggs" value="6"></div><div class="calm-seg"><button class="calm-seg__opt" aria-pressed="true">Month</button><button class="calm-seg__opt" aria-pressed="false">Year</button></div></div>',
  messages: '<div class="calm-stack"><div class="calm-notice"><div class="calm-notice__text"><strong class="calm-notice__title">New version</strong></div></div><div class="calm-notice" data-tone="warning"><div class="calm-notice__text">Offline</div></div><div class="calm-notice" data-tone="danger"><div class="calm-notice__text">Sync failed</div><div class="calm-notice__actions"><button class="calm-btn" data-size="sm">Try again</button></div></div><div class="calm-row"><span class="calm-badge" data-tone="success">On time</span><span class="calm-badge" data-tone="danger">Late</span></div></div>',
  cards: '<div class="calm-grid" style="--_min:180px"><div class="calm-card"><div class="calm-stat"><span class="calm-stat__label">Spent</span><span class="calm-stat__value">$2,140</span><span class="calm-stat__delta" data-dir="down" data-good="down"><i data-icon="arrow-down"></i>−8%</span></div></div><button class="calm-tile" aria-pressed="true"><span class="calm-tile__icon"><i data-icon="lightbulb"></i></span><span class="calm-tile__name">Lights</span></button><button class="calm-tile"><span class="calm-tile__icon"><i data-icon="fan"></i></span><span class="calm-tile__name">Fan</span></button></div>',
  table: '<div class="calm-table-wrap"><table class="calm-table"><thead><tr><th data-sort="text">Merchant</th><th data-sort="number" data-num>Amount</th></tr></thead><tbody><tr><td>Opal</td><td data-num>−$40.00</td></tr><tr><td>Grocer</td><td data-num>−$56.30</td></tr></tbody></table></div>',
};
for (const p of ['clouds', 'ridges', 'money', 'meadow', 'waves', 'ribbon', 'contours', 'startrails', 'seigaiha', 'dots']) SCENES['pattern-' + p] = { pattern: p, html: '<div style="height:330px"><div class="calm-card" data-glass style="width:200px">Glass</div></div>' };
let browser, tmp;
before(async () => { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'calm-look-')); fs.mkdirSync(shots, { recursive: true }); browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox', '--force-color-profile=srgb', '--disable-lcd-text', '--font-render-hinting=none'] }); });
after(async () => { await browser?.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

for (const [name, scene] of Object.entries(SCENES)) for (const theme of ['light', 'dark']) test(`looks the same: ${name}, ${theme}`, async () => {
  const s = typeof scene === 'string' ? { html: scene } : scene, file = path.join(tmp, 'p.html'), app = s.pattern === 'meadow' ? 'sous' : 'fintuition';
  fs.writeFileSync(file, `<!doctype html><html lang="en" data-theme="${theme}" data-app="${app}" ${s.pattern ? `data-pattern="${s.pattern}"` : ''}><head><meta charset="utf-8"><link rel="stylesheet" href="${dist}/calmness.css"></head><body style="padding:20px">${s.html}<script src="${dist}/calmness.js"></script></body></html>`);
  const page = await browser.newPage({ viewport: { width: 560, height: 370 } });
  await page.goto(pathToFileURL(file).href); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(450);
  await page.evaluate(() => document.getAnimations().forEach((a) => { const t = a.effect.getTiming(); if (/^calm-pattern/.test(a.animationName)) { a.pause(); a.currentTime = 9000; } else if (t.iterations !== Infinity) a.finish(); }));
  await page.waitForTimeout(60);
  const now = await page.screenshot(), at = path.join(shots, `${name}-${theme}.png`);
  if (update || !fs.existsSync(at)) { fs.writeFileSync(at, now); await page.close(); if (!update) assert.fail(`${path.relative(root, at)} was missing. It is there now: look at it, then commit it.`); return; }
  // Average 4 x 4 blocks, so the edges of letters don't count, then ask how much of the picture changed and by how much.
  const changed = await page.evaluate(async ([a, b]) => {
    const px = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width / 4; c.height = i.height / 4; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return x.getImageData(0, 0, c.width, c.height).data; };
    const [m, n] = [await px(a), await px(b)]; if (m.length !== n.length) return 1;
    let bad = 0; for (let i = 0; i < m.length; i += 4) if (Math.max(Math.abs(m[i] - n[i]), Math.abs(m[i + 1] - n[i + 1]), Math.abs(m[i + 2] - n[i + 2])) > 14) bad++; return bad / (m.length / 4);
  }, [fs.readFileSync(at).toString('base64'), now.toString('base64')]);
  await page.close();
  if (changed > 0.008) fs.writeFileSync(at.replace('.png', '.new.png'), now);
  assert.ok(changed <= 0.008, `${(changed * 100).toFixed(1)}% of ${name} (${theme}) looks different. Compare tests/pictures/${name}-${theme}.new.png`);
});
