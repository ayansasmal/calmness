// Behaviour tests for the CALMness bundle, in real Chrome.
//   npm test            (uses CHROME_PATH, or the usual Chrome/Chromium locations)
// Each test writes a small page that loads packages/css/dist and drives it like a person would.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = pathToFileURL(path.join(root, 'packages/css/dist')).href;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'calm-test-'));
const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && fs.existsSync(p));
let browser;
before(async () => { browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] }); });
after(async () => { await browser?.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

/** A page with CALMness loaded: `body` goes in <body>, `html` is extra attributes for <html>. Script at the end of <body>, like apps do. */
async function open(body, { html = '', mobile = false, before: setup } = {}) {
  const file = path.join(tmp, `p${Math.random().toString(36).slice(2)}.html`);
  fs.writeFileSync(file, `<!doctype html><html lang="en" ${html}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="${dist}/calmness.css"></head>
<body>${body}<script src="${dist}/calmness.js"></script></body></html>`);
  const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  if (setup) await setup(page);
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => window.Calm);
  page.errors = errors;
  page.file = pathToFileURL(file).href;
  return page;
}
const done = async (page) => { assert.deepEqual(page.errors, []); await page.context().close(); };
/** A scripted speech engine: hears `phrase`. */
const fakeVoice = (phrase) => `Calm.voice.setEngine({ start(h) { setTimeout(() => h.partial(${JSON.stringify(phrase)}.slice(0, 3)), 20); setTimeout(() => h.final(${JSON.stringify(phrase)}), 60); }, stop() {} });`;

const ACCOUNTS = `<label class="calm-field"><span class="calm-field__label">Account</span>
  <select data-calm-combo name="account">
    <option value="north" data-icon="landmark" data-hint="Everyday">Northbank Everyday</option>
    <option value="harbour" selected>Harbour Savings</option>
    <option value="pocket">Pocket Spend</option>
  </select></label><button id="after">after</button>`;
const CATEGORIES = `<label class="calm-field"><span class="calm-field__label">Category</span>
  <select data-calm-combo="create" name="category" id="cat">
    <optgroup label="Everyday"><option value="groceries">Groceries</option><option value="cafe">Café</option><option value="coffee">Coffee</option></optgroup>
    <optgroup label="Home"><option value="bills">Bills</option></optgroup>
  </select></label>`;
const comboInput = (page, i = 0) => page.locator('.calm-combo input').nth(i);
const visibleOptions = (page) => page.evaluate(() => [...document.querySelectorAll('[role=listbox] .calm-combo__opt')].filter((r) => !r.hidden)
  .sort((a, b) => (+getComputedStyle(a).order) - (+getComputedStyle(b).order)).map((r) => r.textContent.trim()));

// ---------- Combobox ----------
test('combobox: ARIA combobox, search, ranked results with bold matches', async () => {
  const page = await open(ACCOUNTS);
  const input = comboInput(page);
  assert.equal(await input.getAttribute('role'), 'combobox');
  assert.equal(await input.inputValue(), 'Harbour Savings');
  assert.equal(await page.locator('select[name=account]').isHidden(), true);
  await input.click();
  assert.equal(await input.getAttribute('aria-expanded'), 'true');
  await input.fill('');
  await page.keyboard.type('sp');
  assert.deepEqual(await visibleOptions(page), ['Pocket Spend']);
  assert.match(await page.locator('.calm-combo__opt:not([hidden]) mark.calm-hit').first().textContent(), /^Sp$/);
  const active = await input.getAttribute('aria-activedescendant');
  assert.ok(active && (await page.locator('#' + active).textContent()).includes('Pocket'));
  await done(page);
});

test('combobox: Enter picks and fires change and calm:pick; Escape and Tab keep the old value', async () => {
  const page = await open(ACCOUNTS);
  await page.evaluate(() => { window.events = []; const s = document.querySelector('select'); s.addEventListener('change', () => events.push('change:' + s.value)); s.addEventListener('calm:pick', (e) => events.push('pick:' + e.detail.label)); });
  const input = comboInput(page);
  await input.click(); await page.keyboard.type('north'); await page.keyboard.press('Enter');
  assert.equal(await page.locator('select').inputValue(), 'north');
  assert.equal(await input.inputValue(), 'Northbank Everyday');
  assert.deepEqual(await page.evaluate(() => events), ['change:north', 'pick:Northbank Everyday']);
  await input.click(); await page.keyboard.type('zzz'); await page.keyboard.press('Escape');
  assert.equal(await input.inputValue(), 'Northbank Everyday');
  assert.equal(await input.getAttribute('aria-expanded'), 'false');
  await input.click(); await page.keyboard.type('poc'); await page.keyboard.press('Tab');
  assert.equal(await input.inputValue(), 'Northbank Everyday');
  assert.equal(await page.locator('select').inputValue(), 'north');
  assert.equal(await page.locator('.calm-combo__opt[data-create]').count(), 0, 'pick-only never offers Add');
  await done(page);
});

test('combobox: arrow keys move, and Calm.combo(select).refresh() picks up new options', async () => {
  const page = await open(ACCOUNTS);
  const input = comboInput(page);
  await input.focus(); await page.keyboard.press('ArrowDown');
  assert.equal(await input.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
  assert.equal(await page.locator('select').inputValue(), 'pocket');
  await page.evaluate(() => { document.querySelector('select').append(new Option('Orbit Card', 'orbit')); Calm.combo('select').refresh(); });
  await input.click(); await page.keyboard.type('orbit'); await page.keyboard.press('Enter');
  assert.equal(await page.locator('select').inputValue(), 'orbit');
  await done(page);
});

test('combobox: close spellings rank after real matches', async () => {
  const page = await open(CATEGORIES);
  await comboInput(page).click(); await page.keyboard.type('grocery');
  const opts = await visibleOptions(page);
  assert.equal(opts[0], 'Groceries');
  assert.match(opts.at(-1), /Add “grocery”/);
  await done(page);
});

test('combobox: on a phone it opens a sheet with the voice search, and a spoken exact name picks it', async () => {
  const page = await open(CATEGORIES, { mobile: true });
  await page.evaluate(fakeVoice('bills'));
  await comboInput(page).tap();
  await page.waitForSelector('dialog.calm-combo__sheet[open] .calm-search');
  await page.waitForFunction(() => document.querySelector('#cat').value === 'bills');
  assert.equal(await page.locator('dialog.calm-combo__sheet[open]').count(), 0);
  await done(page);
});

// ---------- ComboboxCreate ----------
test('create: Add row only when nothing matches exactly, ignoring case, accents and spaces', async () => {
  const page = await open(CATEGORIES);
  const input = comboInput(page);
  const addShown = async (text) => { await input.fill(text); return !(await page.locator('.calm-combo__opt[data-create]').evaluate((r) => r.hidden)); };
  await input.click();
  assert.equal(await addShown('  GROCERIES  '), false);
  assert.equal(await addShown('cafe'), false, 'accents are ignored');
  assert.equal(await addShown('Coffee beans'), true);
  assert.match(await page.locator('.calm-combo__opt[data-create]').textContent(), /Add “Coffee beans”/);
  await done(page);
});

test('create: calm:create waits for the save, shows a spinner, then adds and selects', async () => {
  const page = await open(CATEGORIES);
  await page.evaluate(() => {
    window.picked = null;
    document.addEventListener('calm:create', (e) => e.detail.waitUntil(new Promise((r) => { window.finish = () => r({ value: 'beans', label: e.detail.label, group: 'Everyday' }); })));
    document.addEventListener('calm:pick', (e) => { window.picked = e.detail; });
  });
  await comboInput(page).click(); await page.keyboard.type('Coffee beans');
  await page.locator('.calm-combo__opt[data-create]').click();
  assert.equal(await page.locator('.calm-combo__opt[data-create][data-busy]').count(), 1);
  await page.evaluate(() => finish());
  await page.waitForFunction(() => window.picked);
  assert.deepEqual(await page.evaluate(() => picked), { value: 'beans', label: 'Coffee beans', created: true });
  assert.equal(await page.locator('#cat').inputValue(), 'beans');
  assert.equal(await page.evaluate(() => document.querySelector('#cat option[value=beans]').parentElement.label), 'Everyday');
  await done(page);
});

test('create: a cancelled calm:create adds nothing; a failed save says so and can be retried', async () => {
  const page = await open(CATEGORIES);
  await page.evaluate(() => { window.mode = 'cancel'; window.tries = 0;
    document.addEventListener('calm:create', (e) => { tries++; if (mode === 'cancel') e.preventDefault(); else if (mode === 'fail') e.detail.waitUntil(Promise.reject(new Error('offline'))); else e.detail.waitUntil(Promise.resolve('tea')); }); });
  await comboInput(page).click(); await page.keyboard.type('Tea');
  const add = page.locator('.calm-combo__opt[data-create]');
  await add.click();
  assert.equal(await page.locator('#cat option[value=tea]').count(), 0);
  await page.evaluate(() => { mode = 'fail'; });
  await add.click();
  await page.waitForSelector('.calm-combo__opt[data-create][data-failed]');
  assert.match(await add.textContent(), /Couldn’t add “Tea”/);
  await page.evaluate(() => { mode = 'ok'; });
  await add.click();
  await page.waitForFunction(() => document.querySelector('#cat').value === 'tea');
  assert.equal(await page.evaluate(() => tries), 3);
  await done(page);
});

test('create: voice never adds on its own', async () => {
  const page = await open(CATEGORIES, { mobile: true });
  await page.evaluate(fakeVoice('coffee beans'));
  await comboInput(page).tap();
  await page.waitForFunction(() => document.querySelector('dialog[open] .calm-combo__opt[data-create]:not([hidden])'));
  await page.waitForTimeout(700);
  assert.equal(await page.locator('#cat option').count(), 4);
  assert.notEqual(await page.locator('#cat').inputValue(), 'coffee-beans');
  await done(page);
});

// ---------- AllMenu ----------
const ALL = `<button id="all-btn" popovertarget="all">All</button>
<div class="calm-menu" data-pointed data-search="Find a place" data-section-max="3" popover id="all" role="menu" aria-label="All places">
  <div class="calm-menu__sep" data-max="0">Pinned</div>
  <a class="calm-menu__item" role="menuitem" href="#weekend">Weekend eating</a>
  <div class="calm-menu__sep">Money</div>
  <a class="calm-menu__item" role="menuitem" href="#tx">Transactions</a><a class="calm-menu__item" role="menuitem" href="#budgets">Budgets</a>
  <a class="calm-menu__item" role="menuitem" href="#forecast">Forecast</a><a class="calm-menu__item" role="menuitem" href="#accounts">Accounts</a>
  <div class="calm-menu__sep" data-more="All 6 categories">Categories</div>
  <a class="calm-menu__item" role="menuitem" href="#groceries">Groceries</a><a class="calm-menu__item" role="menuitem" href="#eating">Eating out</a>
  <a class="calm-menu__item" role="menuitem" href="#coffee">Coffee</a><a class="calm-menu__item" role="menuitem" href="#transport">Transport</a>
  <a class="calm-menu__item" role="menuitem" href="#bills">Bills</a><a class="calm-menu__item" role="menuitem" href="#gifts">Gifts</a>
  <div class="calm-menu__sep"></div>
  <a class="calm-menu__item" role="menuitem" href="#settings">Settings</a>
</div>`;
const shown = (page) => page.evaluate(() => [...document.querySelectorAll('#all .calm-menu__item')].filter((i) => i.offsetParent)
  .sort((a, b) => (+getComputedStyle(a).order) - (+getComputedStyle(b).order)).map((i) => i.querySelector('.calm-menu__label')?.textContent ?? i.textContent.trim()));

test('All: three per section, "All 6 categories" drills in, back returns; keyboard first focuses search', async () => {
  const page = await open(ALL);
  await page.click('#all-btn');
  await page.waitForFunction(() => document.activeElement.classList.contains('calm-search__input'));
  const top = await shown(page);
  assert.deepEqual(top.slice(0, 9), ['Weekend eating', 'Transactions', 'Budgets', 'Forecast', 'Accounts', 'Groceries', 'Eating out', 'Coffee', 'All 6 categories']);
  assert.ok(!top.includes('Gifts'));
  assert.ok(top.includes('Settings'));
  await page.locator('.calm-menu__more').click();
  assert.deepEqual(await shown(page), ['Categories', 'Groceries', 'Eating out', 'Coffee', 'Transport', 'Bills', 'Gifts']);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.evaluate(() => document.getElementById('all').hasAttribute('data-level')), false);
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => document.getElementById('all').dataset.level), 's2');
  await page.locator('.calm-menu__back').click();
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'All 6 categories');
  await done(page);
});

test('All: search finds places across levels, ranked, with their section; no match offers Ask instead', async () => {
  const page = await open(ALL);
  await page.evaluate(() => { window.asked = null; document.addEventListener('calm:ask', (e) => { asked = e.detail.text; }); });
  await page.click('#all-btn');
  await page.waitForFunction(() => document.activeElement.classList.contains('calm-search__input'));
  await page.keyboard.type('gi');
  assert.deepEqual(await shown(page), ['Gifts']);
  assert.equal(await page.locator('#all [data-hit] .calm-menu__in').first().textContent(), 'Categories');
  assert.equal(await page.locator('#all [data-hit] mark.calm-hit').first().textContent(), 'Gi');
  await page.fill('#all .calm-search__input', 'b');
  assert.deepEqual((await shown(page)).slice(0, 2), ['Budgets', 'Bills']);
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#budgets');
  await page.click('#all-btn');
  await page.waitForFunction(() => document.activeElement.classList.contains('calm-search__input'));
  await page.keyboard.type('xylophone');
  await page.locator('#all .calm-menu__empty button').click();
  assert.equal(await page.evaluate(() => asked), 'xylophone');
  assert.equal(await page.evaluate(() => document.getElementById('all').matches(':popover-open')), false);
  await done(page);
});

test('All: on touch the search is voice-first, and one clear spoken answer opens after a pause', async () => {
  const page = await open(ALL, { mobile: true });
  await page.evaluate(fakeVoice('groceries'));
  await page.tap('#all-btn');
  const search = page.locator('#all .calm-search');
  assert.equal(await search.getAttribute('data-voice-first'), '');
  assert.equal(await page.locator('#all .calm-search__mode').getAttribute('aria-label'), 'Say it');
  await page.locator('#all .calm-search__input').tap();
  await page.waitForSelector('#all .calm-menu__going[data-show]');
  assert.match(await page.locator('#all .calm-menu__going').textContent(), /Opening Groceries/);
  await page.waitForFunction(() => location.hash === '#groceries', null, { timeout: 4000 });
  await done(page);
});

test('All: with no speech engine, touch falls back to typing', async () => {
  const page = await open(ALL, { mobile: true });
  await page.tap('#all-btn');
  assert.equal(await page.locator('#all .calm-search').getAttribute('data-voice-first'), null);
  assert.equal(await page.locator('#all .calm-search__input').evaluate((i) => i.readOnly), false);
  await done(page);
});

// ---------- Privacy ----------
const MONEY_PAGE = `<button class="calm-btn calm-privacy" data-variant="ghost" data-icon-only aria-label="Hide amounts"><i data-icon="eye"></i></button>
  <p id="a">Safe to spend $2,720 · Up $708 · 12% · 8:34 am</p><p id="c">0.0111 BTC and 25 USDT, back at 10 PM</p>
  <span id="s" data-calm-sensitive>4417</span><input id="i" data-calm-sensitive value="secret">`;

// ---------- finding things: other names, closest, not-opened dots, docked All, suggestions, toast route ----------
const FIND = ALL.replace('href="#bills">Bills', 'href="#bills" data-calm-also="subscriptions, renewals">Bills')
  .replace('href="#gifts">Gifts', 'href="#gifts" data-calm-new="gifts">Gifts')
  .replace('href="#forecast">Forecast', 'href="#forecast" data-calm-new="forecast">Forecast');

test('All: other names find a place and say which name matched; nothing found offers the closest three', async () => {
  const page = await open(FIND);
  await page.click('#all-btn');
  await page.waitForFunction(() => document.activeElement.classList.contains('calm-search__input'));
  await page.keyboard.type('subscr');
  assert.deepEqual(await shown(page), ['Bills']);
  assert.equal(await page.locator('#all [data-hit] .calm-menu__why').textContent(), 'subscriptions');
  await page.fill('#all .calm-search__input', 'trnsport');
  assert.deepEqual(await shown(page), []);
  const near = await page.locator('#all .calm-menu__near button').allTextContents();
  assert.equal(near[0], 'Transport');
  assert.ok(near.length <= 3);
  await page.locator('#all .calm-menu__near button').first().click();
  assert.equal(new URL(page.url()).hash, '#transport');
  // voice hears the other names too
  const heard = await page.evaluate(() => Calm.voice.match('renewals', document.getElementById('all')).map((m) => m.name)[0]);
  assert.equal(heard, undefined); // the menu is closed, so nothing in it can be said
  await done(page);
});

test('not opened yet: dots on the item, its "All…" row and the All button; opening clears and fires calm:seen', async () => {
  const page = await open(FIND);
  await page.evaluate(() => { window.seen = []; document.addEventListener('calm:seen', (e) => seen.push(e.detail.id)); });
  await page.waitForFunction(() => document.getElementById('all-btn').hasAttribute('data-has-new'));
  assert.equal(await page.locator('#all .calm-menu__more').getAttribute('data-has-new'), ''); // Gifts is past the first three
  assert.equal(await page.locator('#all [href="#gifts"]').getAttribute('aria-description'), 'Not opened yet');
  await page.click('#all-btn');
  await page.locator('#all [href="#forecast"]').click();
  assert.deepEqual(await page.evaluate(() => seen), ['forecast']);
  await page.evaluate(() => Calm.seen('gifts'));
  await page.waitForFunction(() => !document.getElementById('all-btn').hasAttribute('data-has-new'));
  assert.deepEqual(await page.evaluate(() => seen), ['forecast', 'gifts']);
  assert.equal(await page.locator('#all .calm-menu__more').getAttribute('data-has-new'), null);
  assert.equal(await page.locator('#all [href="#gifts"]').getAttribute('aria-description'), null);
  await done(page);
});

test('docked All: a sidebar from data-dock-at wide, the button hides; narrower it is the bubble again', async () => {
  const page = await open(FIND.replace('data-section-max="3"', 'data-section-max="3" data-dock-at="1600"'));
  await page.setViewportSize({ width: 1700, height: 900 });
  await page.waitForFunction(() => document.getElementById('all').hasAttribute('data-docked'));
  const st = await page.evaluate(() => {
    const m = document.getElementById('all'), r = m.getBoundingClientRect();
    return { role: m.getAttribute('role'), pop: m.hasAttribute('popover'), left: r.left, w: r.width, visible: !!m.offsetParent || getComputedStyle(m).display !== 'none',
      btn: getComputedStyle(document.getElementById('all-btn')).display, pad: getComputedStyle(document.body).paddingLeft,
      itemRole: m.querySelector('a.calm-menu__item').getAttribute('role') };
  });
  assert.deepEqual([st.role, st.pop, st.left, st.btn, st.itemRole], ['navigation', false, 0, 'none', null]);
  assert.ok(st.w >= 260 && st.pad === `${st.w}px`, `sidebar ${st.w}px, page padding ${st.pad}`);
  await page.locator('#all [href="#coffee"]').click(); // no popover to close: must not throw
  await page.fill('#all .calm-search__input', 'gi');
  assert.deepEqual(await shown(page), ['Gifts']);
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.waitForFunction(() => !document.getElementById('all').hasAttribute('data-docked'));
  assert.equal(await page.evaluate(() => document.getElementById('all').getAttribute('role')), 'menu');
  await page.click('#all-btn');
  assert.equal(await page.evaluate(() => document.getElementById('all').matches(':popover-open')), true);
  assert.equal(await page.locator('#all a.calm-menu__item').first().getAttribute('role'), 'menuitem');
  await done(page);
});

test('suggestions: open fires calm:suggest, "not now" fires calm:dismiss and removes it; empty hides', async () => {
  const page = await open(`<div class="calm-suggest" id="s" data-label="Try asking"><button data-id="up" data-feature="recurring">3 subscriptions went up</button></div>`);
  await page.evaluate(() => { window.got = []; const s = document.getElementById('s');
    s.addEventListener('calm:suggest', (e) => got.push(['open', e.detail.id, e.detail.feature]));
    s.addEventListener('calm:dismiss', (e) => got.push(['not now', e.detail.id])); });
  await page.getByRole('button', { name: '3 subscriptions went up', exact: true }).click();
  await page.getByRole('button', { name: 'Not now: 3 subscriptions went up' }).click();
  await page.waitForFunction(() => document.getElementById('s').hasAttribute('data-empty'));
  assert.deepEqual(await page.evaluate(() => got), [['open', 'up', 'recurring'], ['not now', 'up']]);
  assert.equal(await page.locator('#s').isVisible(), false);
  await page.evaluate(() => Calm.suggest.render('#s', [{ id: 'pay', text: 'Safe until payday?', icon: 'calendar' }, { id: 'buy', text: 'Plan a purchase' }]));
  assert.deepEqual((await page.locator('#s .calm-suggest__go').allTextContents()).map((t) => t.trim()), ['Safe until payday?', 'Plan a purchase']);
  assert.equal(await page.locator('#s').isVisible(), true);
  await done(page);
});

test('suggestions: rank puts relevant and unfamiliar first, rests dismissed ones, gives up after three, one per feature', async () => {
  const page = await open('');
  const r = await page.evaluate(() => {
    const now = Date.parse('2026-12-22'), day = 864e5;
    const c = [
      { id: 'a', text: 'A', feature: 'recurring', relevance: 0.9 },
      { id: 'b', text: 'B', feature: 'plan', relevance: 0.6 },
      { id: 'c', text: 'C', feature: 'plan', relevance: 0.5 },
      { id: 'd', text: 'D', feature: 'tags', relevance: 0.6 },
      { id: 'e', text: 'E', feature: 'crypto' },
    ];
    let h = Calm.suggest.opened({}, 'tags'); h = Calm.suggest.opened(h, 'tags');
    const first = Calm.suggest.rank(c, h, { now }).map((x) => x.id);
    h = Calm.suggest.dismissed(h, 'a', now - 2 * day);
    const rested = Calm.suggest.rank(c, h, { now }).map((x) => x.id);
    const later = Calm.suggest.rank(c, h, { now: now + 40 * day }).map((x) => x.id);
    h = Calm.suggest.dismissed(Calm.suggest.dismissed(h, 'a', now - 90 * day), 'a', now - 60 * day);
    const gone = Calm.suggest.rank(c, h, { now: now + 400 * day, max: 9 }).map((x) => x.id);
    return { first, rested, later, gone };
  });
  assert.deepEqual(r.first, ['a', 'b', 'e']);     // one per feature (b beats c); tags, opened twice, drops below a new one
  assert.deepEqual(r.rested, ['b', 'e', 'd']);    // a rests for 30 days
  assert.deepEqual(r.later, ['a', 'b', 'e']);
  assert.ok(!r.gone.includes('a'));
  await done(page);
});

test('toast: a route line says where the opened screen lives', async () => {
  const page = await open('');
  await page.evaluate(() => Calm.toast({ title: 'Opened Recurring', route: ['All', 'Money', 'Recurring'] }));
  const route = page.locator('.calm-toast__route');
  assert.equal(await route.isVisible(), true);
  assert.equal(await route.textContent(), 'AllMoneyRecurring');
  assert.equal(await route.getAttribute('aria-label'), 'Lives in All, then Money, then Recurring');
  assert.equal(await route.locator('.calm-icon').count(), 2);
  await page.evaluate(() => Calm.toast({ title: 'Plain' }));
  assert.equal(await page.locator('.calm-toast__route').nth(1).isVisible(), false);
  await done(page);
});

// ---------- Meter ----------
const pieceWidths = (page, sel = '#m') => page.evaluate((sel) => [...document.querySelectorAll(`${sel} .calm-meter__piece`)].map((p) => Math.round(p.getBoundingClientRect().width)), sel);

test('meter markup: pieces as wide as their shares with 2px gaps, a tiny share stays visible, the rest is empty', async () => {
  const page = await open(`<div style="width:402px"><div class="calm-meter" id="m" role="img" aria-label="Rent $200, Food $100, Fees $1, Left $99">
    <span class="calm-meter__piece" style="--_v:0.5;--_c:var(--calm-chart-1)"></span><span class="calm-meter__piece" style="--_v:0.25;--_c:var(--calm-chart-2)"></span>
    <span class="calm-meter__piece" style="--_v:0.0025;--_c:var(--calm-chart-3)"></span></div></div>`);
  const w = await pieceWidths(page);
  assert.deepEqual(w, [201, 101, 3]);
  const st = await page.evaluate(() => { const m = document.getElementById('m'), cs = getComputedStyle(m), ps = [...m.children].map((p) => p.getBoundingClientRect());
    return { h: m.getBoundingClientRect().height, gap: Math.round(ps[1].left - ps[0].right), r: cs.borderRadius, c1: getComputedStyle(m.children[0]).backgroundColor, t1: getComputedStyle(document.documentElement).getPropertyValue('--calm-chart-1').trim() }; });
  assert.equal(st.h, 20);
  assert.equal(st.gap, 2);
  assert.ok(parseFloat(st.r) >= 10);
  await done(page);
});

test('Calm.meter: chart colours in order, "Other" neutral, the rest listed as Left, a full spoken label; two legend columns on a phone', async () => {
  const page = await open('<div id="w"></div>', { mobile: true });
  await page.evaluate(() => Calm.meter('#w', { label: 'Spent against budget', format: 'currency', total: 2081,
    pieces: [{ name: 'Rent', value: 1160 }, { name: 'Groceries', value: 633 }, { name: 'Other', value: 0 }] }));
  const r = await page.evaluate(() => {
    const bar = document.querySelector('#w .calm-meter'), cols = getComputedStyle(document.querySelector('#w .calm-meter__legend')).gridTemplateColumns.split(' ').length;
    return { label: bar.getAttribute('aria-label'), role: bar.getAttribute('role'), pieces: [...bar.children].map((p) => p.style.getPropertyValue('--_c')),
      legend: [...document.querySelectorAll('#w .calm-meter__legend li')].map((li) => li.textContent), rest: !!document.querySelector('#w li[data-rest]'), cols };
  });
  assert.equal(r.role, 'img');
  assert.equal(r.label, 'Spent against budget: Rent $1,160, Groceries $633, Other $0, Left $288');
  assert.deepEqual(r.pieces, ['var(--calm-chart-1)', 'var(--calm-chart-2)']); // a zero piece is left out of the bar
  assert.deepEqual(r.legend, ['Rent$1,160', 'Groceries$633', 'Other$0', 'Left$288']);
  assert.equal(await page.locator('#w li').nth(2).locator('.calm-meter__dot').evaluate((d) => d.style.getPropertyValue('--_c')), 'var(--calm-chart-7)');
  assert.ok(r.rest);
  assert.equal(r.cols, 2);
  const w = await pieceWidths(page, '#w');
  const bar = await page.locator('#w .calm-meter').evaluate((b) => b.getBoundingClientRect().width);
  assert.ok(Math.abs(w[0] - bar * 1160 / 2081) <= 1 && Math.abs(w[1] - bar * 633 / 2081) <= 1, `${w} of ${bar}`);
  await done(page);
});

test('Calm.meter: over the total the bar is full and the legend says by how much; updating slides the same pieces', async () => {
  const page = await open('<div id="w" style="width:500px"></div>');
  await page.evaluate(() => Calm.meter('#w', { format: 'currency', total: 1000, pieces: [{ name: 'Rent', value: 900 }, { name: 'Food', value: 300 }] }));
  const r = await page.evaluate(() => ({ over: document.querySelector('#w .calm-meter').hasAttribute('data-over'), last: document.querySelector('#w li:last-child').textContent,
    label: document.querySelector('#w .calm-meter').getAttribute('aria-label') }));
  assert.ok(r.over);
  assert.equal(r.last, 'Over by$200');
  assert.match(r.label, /over by \$200$/);
  const sum = (await pieceWidths(page, '#w')).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum + 2 - 500) <= 1, `pieces fill the bar: ${sum} + gap`);
  const first = await page.evaluate(() => { window.firstPiece = document.querySelector('#w .calm-meter__piece'); return true; });
  await page.evaluate(() => Calm.meter('#w', { pieces: [{ name: 'Rent', value: 500 }, { name: 'Food', value: 300 }] }));
  assert.ok(first && await page.evaluate(() => document.querySelector('#w .calm-meter__piece') === window.firstPiece));
  assert.equal(await page.locator('#w li[data-over]').count(), 0);
  await done(page);
});

test('Calm.meter: with select, legend rows are buttons and pieces are pressable; both fire calm:select', async () => {
  const page = await open('<div id="w" style="width:500px"></div>');
  await page.evaluate(() => { window.got = []; document.addEventListener('calm:select', (e) => got.push(e.detail));
    Calm.meter('#w', { select: true, total: 100, pieces: [{ name: 'Rent', value: 60, id: 'rent' }, { name: 'Food', value: 30 }] }); });
  await page.getByRole('button', { name: /Food/ }).click();
  await page.locator('#w .calm-meter__piece').first().click();
  assert.deepEqual(await page.evaluate(() => got), [{ id: 'Food', name: 'Food', value: 30, index: 1 }, { id: 'rent', name: 'Rent', value: 60, index: 0 }]);
  assert.equal(await page.locator('#w li[data-rest] button').count(), 0);
  await page.evaluate(() => Calm.meter('#w', { select: false }));
  assert.equal(await page.locator('#w button').count(), 0);
  await page.evaluate(() => Calm.meter('#w', { legend: false }));
  assert.equal(await page.locator('#w .calm-meter__legend').count(), 0);
  await done(page);
});

test('Calm.meter: hidden amounts mask the legend and the spoken label; hideShares draws equal pieces; showing restores', async () => {
  const page = await open('<button class="calm-privacy"></button><div id="w" style="width:500px"></div>', { html: 'data-calm-privacy' });
  await page.evaluate(() => Calm.meter('#w', { label: 'Budget', format: 'currency', total: 2000, pieces: [{ name: 'Rent', value: 1500 }, { name: 'Food', value: 300 }] }));
  await page.waitForFunction(() => document.querySelector('#w li b').textContent === '$•••');
  assert.equal(await page.locator('#w .calm-meter').getAttribute('aria-label'), 'Budget: Rent $•••, Food $•••, Left $•••');
  const [a, b] = await pieceWidths(page, '#w');
  assert.ok(a > b * 4, 'shares still show');
  await page.evaluate(() => Calm.meter('#w', { hideShares: true }));
  await page.waitForTimeout(400); // widths slide
  const [c, d] = await pieceWidths(page, '#w');
  assert.ok(Math.abs(c - d) <= 1, `equal pieces: ${c}, ${d}`);
  await page.evaluate(() => Calm.privacy(false));
  assert.equal(await page.locator('#w .calm-meter').getAttribute('aria-label'), 'Budget: Rent $1,500, Food $300, Left $200');
  assert.equal(await page.locator('#w li b').first().textContent(), '$1,500');
  await page.waitForTimeout(400);
  const [e2, f2] = await pieceWidths(page, '#w');
  assert.ok(e2 > f2 * 4, 'shares back once amounts show');
  await done(page);
});

test('Calm.meter: a piece with its own limit says what is left or over, in the legend, the label and the bar', async () => {
  const page = await open('<div id="w" style="width:600px"></div>');
  await page.evaluate(() => Calm.meter('#w', { format: 'currency', total: 2500, select: true, pieces: [
    { name: 'Rent', value: 1160, limit: 1200 }, { name: 'Eating out', value: 318, limit: 300 }, { name: 'Bills', value: 212, limit: 212 }, { name: 'Other', value: 90 }] }));
  const notes = await page.locator('#w .calm-meter__legend li').evaluateAll((lis) => lis.map((li) => li.querySelector('.calm-meter__note')?.textContent ?? null));
  assert.deepEqual(notes, ['$40 left', '$18 over', 'All used', null, null]);
  assert.equal(await page.locator('#w .calm-meter__note[data-over]').count(), 1);
  assert.equal(await page.locator('#w .calm-meter__note[data-left]').count(), 1); // green for left, red for over, plain for all used
  assert.match(await page.locator('#w .calm-meter').getAttribute('aria-label'), /Rent \$1,160 \(\$40 left\), Eating out \$318 \(\$18 over\)/);
  assert.deepEqual(await page.locator('#w .calm-meter__piece').evaluateAll((ps) => ps.map((p) => p.hasAttribute('data-over'))), [false, true, false, false]);
  // the note sits under the name, inside the row's button
  const box = await page.evaluate(() => { const b = document.querySelector('#w li .calm-meter__item'), n = b.querySelector('.calm-meter__name').getBoundingClientRect(), t = b.querySelector('.calm-meter__note').getBoundingClientRect(); return { below: t.top >= n.bottom - 1, left: Math.abs(t.left - n.left) < 1 }; });
  assert.deepEqual(box, { below: true, left: true });
  await done(page);
});

test('meter: pieces grow in from the left, and not at all with reduced motion', async () => {
  const page = await open('<div id="w"></div>');
  await page.evaluate(() => Calm.meter('#w', { pieces: [{ name: 'A', value: 1 }, { name: 'B', value: 2 }] }));
  const anim = await page.locator('#w .calm-meter__piece').nth(1).evaluate((p) => { const cs = getComputedStyle(p); return [cs.animationName, cs.animationDelay]; });
  assert.deepEqual(anim, ['calm-meter-in', '0.07s']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const dur = await page.locator('#w .calm-meter__piece').first().evaluate((p) => parseFloat(getComputedStyle(p).animationDuration));
  assert.ok(dur < 0.001);
  await done(page);
});

// ---------- Bars that read without tapping ----------
const WEEKS = ['9–15 Nov', '16–22 Nov', '23–29 Nov', '30 Nov–6 Dec', '7–13 Dec', '14–20 Dec', '21–27 Dec', '28 Dec–3 Jan'];
const drawBars = (page, sel, series, options, labels = WEEKS) => page.evaluate(([sel, series, options, labels]) => {
  Calm.chart(sel, { type: 'bar', data: { labels, series }, options: { format: 'currency', animate: false, ...options } });
}, [sel, series, options, labels]);
// Every printed text stays inside the chart and off every other one.
const collisions = (page, sel) => page.evaluate((sel) => {
  const svg = document.querySelector(`${sel} svg`).getBoundingClientRect(), bad = [];
  const ts = [...document.querySelectorAll(`${sel} .calm-chart__svg text`)].map((t) => [t.textContent, t.getBoundingClientRect()]);
  ts.forEach(([a, r], i) => {
    if (r.left < svg.left - 1 || r.right > svg.right + 1 || r.top < svg.top - 1 || r.bottom > svg.bottom + 1) bad.push(`clipped ${a}`);
    ts.slice(i + 1).forEach(([b, q]) => { if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 3 && q.top < r.bottom - 3) bad.push(`${a} over ${b}`); });
  });
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page scrolls sideways');
  return bad;
}, sel);
const texts = (page, sel) => page.locator(sel).allTextContents();

test('bars on a phone: rows print values that start after the bar and labels that end before it, a labelled average line, tones and a hatch', async () => {
  const page = await open('<div id="c"></div>', { mobile: true });
  const over = (value) => ({ value, tone: 'warning', note: 'over average' });
  await drawBars(page, '#c', [{ name: 'Eating out', values: [212, 198, 340, 265, 236, over(12345), over(402), { value: 96, partial: true }] }], { horizontal: true, lines: [{ value: 374, label: 'Avg $374' }] });
  assert.deepEqual(await texts(page, '#c .calm-chart__hval'), ['$212', '$198', '$340', '$265', '$236', '$12,345', '$402', '$96']);
  const r = await page.evaluate(() => ({
    starts: [...new Set([...document.querySelectorAll('#c .calm-chart__hval')].map((t) => t.getAttribute('x') + (t.getAttribute('text-anchor') || 'start')))],
    ends: [...new Set([...document.querySelectorAll('#c .calm-chart__hlabel')].map((t) => t.getAttribute('x') + t.getAttribute('text-anchor')))],
    nodes: [...document.querySelectorAll('#c .calm-chart__hval')].every((t) => t.childNodes.length === 1),
    tones: [...document.querySelectorAll('#c .calm-chart__hrow')].map((g) => g.style.getPropertyValue('--c')),
    hatched: [...document.querySelectorAll('#c .calm-chart__hrow .calm-chart__bar')].map((b) => /url\(/.test(b.style.fill)),
    line: document.querySelectorAll('#c .calm-chart__ref line').length, label: document.querySelector('#c .calm-chart__ref text').textContent }));
  assert.equal(r.starts.length, 1); assert.match(r.starts[0], /start$/);
  assert.equal(r.ends.length, 1); assert.match(r.ends[0], /end$/);
  assert.ok(r.nodes, 'each amount is one text node');
  assert.deepEqual(r.tones.map((t) => t === 'var(--calm-warning)'), [false, false, false, false, false, true, true, false]);
  assert.deepEqual(r.hatched, [false, false, false, false, false, false, false, true]);
  assert.deepEqual([r.line, r.label], [1, 'Avg $374']);
  assert.deepEqual(await collisions(page, '#c'), []);
  await drawBars(page, '#c', [{ name: 'Eating out', values: [1, 2] }], { horizontal: true, lines: [{ value: 1 }] }, ['A', 'B']);
  assert.equal(await page.locator('#c .calm-chart__ref text').count(), 0);
  await done(page);
});

test('bars on a phone: no chart is left without numbers, whatever fits', async () => {
  const page = await open('<div id="a"></div><div id="b"></div><div id="c"></div><div id="d"></div>', { mobile: true });
  const M = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], Y = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', ...M];
  // above each bar, and the axis steps aside
  await drawBars(page, '#a', [{ name: 'Spent', values: [980, 1120, 860, 12345, 1010, 640] }], { lines: [{ value: 1000, label: 'Average' }] }, M);
  assert.equal(await page.locator('#a .calm-chart__vval').count(), 6);
  assert.equal(await page.locator('#a [data-y]').count(), 0);
  // side by side: a row per series under the months
  await drawBars(page, '#b', [{ name: 'In', values: [8450, 8450, 8450, 8450, 8450, 8450] }, { name: 'Out', values: [6200, 5900, 7100, 6650, 6010, 4200] }], {}, M);
  assert.equal(await page.locator('#b .calm-chart__vrow').count(), 12);
  const rows = await texts(page, '#b .calm-chart__vrow');
  assert.equal(new Set(rows.map((t) => /K$/.test(t))).size, 1, `all exact or all short: ${rows}`);
  // too many: the highest and the latest, and the axis stays
  await drawBars(page, '#c', [{ name: 'Spent', values: [4980, 5120, 4860, 12345, 5010, 2640, 980, 1200, 4500, 4200, 3900, 800] }], {}, Y);
  assert.deepEqual(await texts(page, '#c .calm-chart__vval'), ['$12.3K', '$800']);
  assert.equal(await page.locator('#c [data-y] text').count() > 2, true);
  // stacked: the total
  await drawBars(page, '#d', [{ name: 'A', values: [1, 2, 3, 4, 5, 6] }, { name: 'B', values: [1, 1, 1, 1, 1, 1] }], { stacked: true }, M);
  assert.deepEqual(await texts(page, '#d .calm-chart__vval'), ['$2', '$3', '$4', '$5', '$6', '$7']);
  for (const id of ['#a', '#b', '#c', '#d']) assert.deepEqual(await collisions(page, id), [], id);
  await done(page);
});

test('bars on a wide screen look as before; values true or false decides it', async () => {
  const page = await open('<div id="c" style="width:900px"></div>');
  const M = ['Jul', 'Aug', 'Sep'], S = [{ name: 'Spent', values: [980, 1120, 860] }];
  await page.setViewportSize({ width: 1200, height: 800 });
  await drawBars(page, '#c', S, {}, M);
  assert.equal(await page.locator('#c .calm-chart__vval').count(), 0);
  assert.ok(await page.locator('#c [data-y] text').count() > 2);
  await drawBars(page, '#c', S, { values: true }, M);
  assert.equal(await page.locator('#c .calm-chart__vval').count(), 3);
  await page.evaluate(() => { document.getElementById('c').style.width = '340px'; });
  await drawBars(page, '#c', S, { values: false }, M);
  await page.waitForTimeout(100);
  assert.equal(await page.locator('#c .calm-chart__vval').count(), 0);
  await done(page);
});

test('bars: one screen reader entry per bar with its words, arrow keys read it, hidden amounts are masked everywhere', async () => {
  const page = await open('<div id="c"></div>', { mobile: true, html: 'data-calm-privacy="shown"' });
  await drawBars(page, '#c', [{ name: 'Eating out', values: [212, { value: 340, tone: 'warning', note: 'over average' }, { value: 96, partial: true }] }], { horizontal: true, label: 'Eating out by week' }, ['1–7 Dec', '8–14 Dec', '15–21 Dec']);
  assert.deepEqual(await texts(page, '#c .calm-chart__sr li'), ['1–7 Dec, $212', '8–14 Dec, $340, over average', '15–21 Dec, $96, not finished']);
  await page.focus('#c .calm-chart__plot');
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  assert.equal(await page.locator('#c .calm-chart__live').textContent(), '8–14 Dec, $340, over average');
  assert.equal(await page.locator('#c .calm-chart__tip-note').textContent(), 'over average');
  await page.evaluate(() => Calm.privacy(true));
  await page.waitForFunction(() => document.querySelector('#c .calm-chart__hval').textContent === '$•••');
  assert.equal(await page.evaluate(() => /\$\d/.test(document.getElementById('c').textContent)), false);
  assert.equal(await page.locator('#c .calm-chart__sr li').nth(1).textContent(), '8–14 Dec, $•••, over average');
  await done(page);
});

// ---------- Lines, heatmap, touch and header on a phone ----------
test('lines on a phone: the latest value ends each line, a forecast also prints where it starts, nothing collides', async () => {
  const page = await open('<div id="a"></div><div id="b"></div>', { mobile: true });
  await page.evaluate(() => {
    const labels = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], options = { format: 'currency', animate: false };
    Calm.chart('#a', { type: 'line', data: { labels, series: [{ name: 'This year', values: [100, 300, 500, 900, 1200, 1500] }, { name: 'Last year', values: [90, 310, 480, 870, 1210, null] }] }, options });
    Calm.chart('#b', { type: 'area', data: { labels, series: [{ name: 'Balance', values: [16500, 14300, 18200, 17100, 15900, 19680], forecastFrom: 3 }] }, options: { ...options, marks: [{ at: 3, label: 'Today' }] } });
  });
  assert.deepEqual(await texts(page, '#a .calm-chart__vval'), ['$1,500', '$1,210']);
  assert.equal(await page.locator('#a .calm-chart__vkey').count(), 2); // colour keys tell them apart
  assert.deepEqual(await texts(page, '#b .calm-chart__vval'), ['$17,100', '$19,680']);
  for (const id of ['#a', '#b']) assert.deepEqual(await collisions(page, id), [], id);
  assert.deepEqual(await texts(page, '#b .calm-chart__sr li'), ['Balance, $17,100 on Oct, forecast $19,680 by Dec, highest $19,680, lowest $14,300']);
  await done(page);
});

test('headline: the latest value and its forecast, or your own words; hidden amounts mask it', async () => {
  const page = await open('<div id="a"></div>', { html: 'data-calm-privacy="shown"' });
  await page.evaluate(() => { window.c = Calm.chart('#a', { type: 'area', data: { labels: ['2026-12-01', '2026-12-21', '2026-12-30'], series: [{ name: 'Balance', values: [16500, 17100, 19680], forecastFrom: 1 }] }, options: { format: 'currency', headline: true, animate: false } }); });
  const read = () => page.locator('#a .calm-chart__headline').evaluate((h) => [...h.children].map((c) => c.textContent));
  assert.deepEqual(await read(), ['$17,100', '21 Dec · $19,680 forecast by 30 Dec']);
  await page.evaluate(() => Calm.privacy(true));
  assert.deepEqual(await read(), ['$•••', '21 Dec · $••• forecast by 30 Dec']);
  await page.evaluate(() => { Calm.privacy(false); c.update(null, { headline: { value: 'Safe', note: 'until payday' } }); });
  assert.deepEqual(await read(), ['Safe', 'until payday']);
  await page.evaluate(() => c.update(null, { headline: false }));
  assert.equal(await page.locator('#a .calm-chart__headline').count(), 0);
  await done(page);
});

test('heatmap on a phone: the latest weeks in bigger cells, with a line that says the busiest day', async () => {
  const page = await open('<div id="a"></div>', { mobile: true });
  await page.evaluate(() => {
    const labels = [], values = []; // Monday 3 Aug 2026, 20 weeks; Saturdays 80, the last one 95
    for (let i = 0; i < 140; i++) { const d = new Date(Date.UTC(2026, 7, 3 + i)); labels.push(d.toISOString().slice(0, 10)); values.push(d.getUTCDay() === 6 ? (i > 133 ? 95 : 80) : 20); }
    Calm.chart('#a', { type: 'heatmap', data: { labels, values }, options: { format: 'currency', animate: false } });
  });
  const cells = await page.evaluate(() => [...document.querySelectorAll('#a .calm-chart__cell[data-i]')].map((c) => [+c.dataset.i, c.getBoundingClientRect().width])); // in one go: a redraw may swap the cells
  assert.ok(cells[0][1] >= 20, `cells ${cells[0][1]}px`);
  assert.equal(cells.length % 7, 0);
  assert.equal(cells.at(-1)[0], 139); // ends on the last day
  assert.match(await page.locator('#a .calm-chart__summary').textContent(), new RegExp(`^Last ${cells.length / 7} weeks · most on Saturdays, \\$81 on average · highest \\$95 on 19 Dec$`));
  await page.locator('#a .calm-chart__cell[data-i="138"]').click();
  assert.match(await page.locator('#a .calm-chart__tip').textContent(), /Sat 19 Dec 2026.*\$95/);
  await page.focus('#a .calm-chart__plot'); await page.keyboard.press('Home');
  assert.equal(await page.locator('#a .calm-chart__cell[data-active]').getAttribute('data-i'), String(cells[0][0]));
  await done(page);
});

test('touch: small controls answer to a 44px area; the header puts its ask field on its own line on a phone', async () => {
  const page = await open(`<header class="calm-header"><button class="calm-btn">Home</button><div class="calm-search calm-header__ask" data-standalone data-placeholder="Ask"></div><div class="calm-header__actions"><button class="calm-btn">All</button></div></header>
    <div style="height:60px"></div><button class="calm-btn" data-size="sm" id="sm">Small</button><div style="height:60px"></div>
    <div class="calm-seg" id="seg"><button class="calm-seg__opt" aria-pressed="true">Week</button><button class="calm-seg__opt" aria-pressed="false">Month</button></div>`, { mobile: true });
  const r = await page.evaluate(() => {
    const reach = (el) => { const b = el.getBoundingClientRect(), x = b.left + b.width / 2; let t = b.top, u = b.bottom; while (document.elementFromPoint(x, t - 1) === el) t--; while (document.elementFromPoint(x, u) === el) u++; return u - t; };
    const box = (q) => document.querySelector(q).getBoundingClientRect();
    return { sm: reach(document.getElementById('sm')), seg: reach(document.querySelector('.calm-seg__opt')), askBelow: box('.calm-header__ask').top >= box('.calm-header__actions').bottom, askW: box('.calm-header__ask').width, scroll: document.documentElement.scrollWidth <= innerWidth };
  });
  assert.ok(r.sm >= 43 && r.seg >= 43, `reach ${r.sm} and ${r.seg}`);
  assert.ok(r.askBelow && r.askW > 300 && r.scroll);
  await page.setViewportSize({ width: 1024, height: 800 });
  assert.equal(await page.evaluate(() => Math.abs(document.querySelector('.calm-header__ask').getBoundingClientRect().top - document.querySelector('.calm-header__actions').getBoundingClientRect().top) < 12), true);
  await done(page);
});

// ---------- Pins ----------
const place = (id, label) => `<a class="calm-menu__item" role="menuitem" href="#${id}" data-pin-id="${id}">${label}</a>`;
const PINS = (attr = '') => `<h1>Recurring <button class="calm-pin" id="pin" data-pin-id="recurring" data-pin-label="Recurring"></button></h1><button id="all-btn" popovertarget="all">All</button>
<div class="calm-menu" data-pointed data-search="Find a place" data-section-max="3" data-pins ${attr} popover id="all" role="menu" aria-label="All places">
  <div class="calm-menu__sep">Money</div>${place('tx', 'Transactions')}${place('recurring', 'Recurring')}${place('budgets', 'Budgets')}
  <div class="calm-menu__sep" data-more="All 6 categories">Categories</div>${['groceries:Groceries', 'eating:Eating out', 'coffee:Coffee', 'transport:Transport', 'bills:Bills', 'gifts:Gifts'].map((x) => place(...x.split(':'))).join('')}
  <div class="calm-menu__sep"></div><button class="calm-menu__item" role="menuitem" id="settings">Settings</button>
</div>`;
const pinnedRows = (page) => page.evaluate(() => [...document.querySelectorAll('#all [data-pin-copy]')].filter((i) => i.offsetParent).map((i) => [...i.querySelectorAll('.calm-menu__label, .calm-menu__from')].map((x) => x.textContent).join(' · ')));
const recordPins = (page) => page.evaluate(() => { window.saved = []; document.addEventListener('calm:pin', (e) => saved.push(e.detail)); });

test('pins: one tap on the page pins it to the top of All, with Undo', async () => {
  const page = await open(PINS(), { mobile: true }); await recordPins(page);
  const pin = page.locator('#pin');
  assert.equal(await pin.getAttribute('aria-label'), 'Pin Recurring'); assert.equal(await pin.getAttribute('aria-pressed'), 'false');
  const box = await pin.boundingBox(); assert.ok(box.width >= 44 && box.height >= 44);
  await pin.tap();
  assert.equal(await pin.getAttribute('aria-pressed'), 'true');
  assert.deepEqual(await page.evaluate(() => saved), [{ id: 'recurring', label: 'Recurring', pinned: true, pins: ['recurring'] }]);
  await page.click('#all-btn'); assert.deepEqual(await pinnedRows(page), ['Recurring']);
  assert.equal((await shown(page)).filter((x) => x === 'Recurring').length, 2, 'it keeps its own place too');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Undo' }).click();
  assert.equal(await pin.getAttribute('aria-pressed'), 'false');
  assert.deepEqual(await page.evaluate(() => Calm.pins.get()), []);
  await done(page);
});

test('pins: Edit pins from any level, nothing moves or opens until Done, order is the order pinned', async () => {
  const page = await open(PINS().replace('data-pins ', 'data-pins="budgets" '), { mobile: true }); await recordPins(page);
  await page.click('#all-btn'); assert.deepEqual(await pinnedRows(page), ['Budgets']);
  assert.equal(await page.locator('#all .calm-menu__pinbtn').first().isVisible(), false, 'the menu is clean until Edit');
  await page.getByRole('button', { name: 'Edit pins' }).click();
  await page.locator('#all .calm-menu__more', { hasText: 'All 6' }).click();
  const gifts = page.locator('#all .calm-menu__item[href="#gifts"]:visible');
  assert.equal(await gifts.getAttribute('role'), 'menuitemcheckbox'); await gifts.click();
  assert.equal(await gifts.getAttribute('aria-checked'), 'true');
  await page.locator('#all .calm-menu__back').click();
  await page.locator('#all .calm-menu__item[href="#tx"]:visible').click();
  await page.locator('#all #settings').click({ force: true }); // has no place to pin: nothing happens
  assert.deepEqual(await pinnedRows(page), ['Budgets'], 'rows wait for Done');
  assert.equal(new URL(page.url()).hash, ''); assert.equal(await page.locator('#all').isVisible(), true);
  await page.getByRole('button', { name: 'Done' }).click();
  assert.deepEqual(await pinnedRows(page), ['Budgets', 'Gifts · Categories', 'Transactions']);
  assert.deepEqual(await page.evaluate(() => saved.at(-1).pins), ['budgets', 'gifts', 'tx']);
  assert.equal(await page.locator('#all .calm-menu__item[href="#tx"]').first().getAttribute('role'), 'menuitem');
  assert.equal(await page.locator('#all [aria-checked], #all [aria-disabled]').count(), 0);
  await page.evaluate(() => Calm.pins.offer('coffee')); assert.equal(await page.locator('.calm-menu__offer').isVisible(), true, 'a tap is not a resting pointer');
  await done(page);
});

test('pins: a pinned row runs what the app attached to the real one, and search lists each place once', async () => {
  const page = await open(PINS());
  await page.evaluate(() => { window.opened = []; document.querySelector('#all [href="#gifts"]').addEventListener('click', (e) => { e.preventDefault(); opened.push('gifts'); }); Calm.pins.set(['gifts', 'recurring', 'gone']); });
  await page.click('#all-btn');
  assert.deepEqual(await pinnedRows(page), ['Gifts · Categories', 'Recurring'], 'an id with no page is skipped');
  await page.fill('#all .calm-search__input', 'gi'); assert.deepEqual(await shown(page), ['Gifts']);
  await page.fill('#all .calm-search__input', '');
  await page.locator('#all [data-pin-copy]').first().click();
  assert.deepEqual(await page.evaluate(() => opened), ['gifts']); assert.equal(await page.evaluate(() => document.getElementById('all').matches(':popover-open')), false);
  await page.click('#all-btn'); await page.locator('#all [data-pin-copy]').nth(1).click();
  assert.equal(new URL(page.url()).hash, '#recurring');
  await done(page);
});

test('pins: five show, the rest are one level in', async () => {
  const page = await open(PINS());
  await page.evaluate(() => Calm.pins.set(['tx', 'recurring', 'budgets', 'groceries', 'eating', 'coffee']));
  await page.click('#all-btn'); assert.equal((await pinnedRows(page)).length, 6, 'hiding just one is not worth a level');
  await page.evaluate(() => Calm.pins.set(['tx', 'recurring', 'budgets', 'groceries', 'eating', 'coffee', 'bills'])); await page.mouse.move(0, 0);
  assert.equal((await pinnedRows(page)).length, 5);
  await page.getByText('All 7 pins').click(); assert.equal((await pinnedRows(page)).length, 7);
  await page.locator('#all .calm-menu__back').click(); assert.equal((await pinnedRows(page)).length, 5);
  assert.equal(await page.locator('#all .calm-menu__item[href="#bills"]:visible').count(), 0);
  await done(page);
});

test('pins: with a mouse the row under it offers a pin; none pinned shows one quiet hint', async () => {
  const page = await open(PINS()); await recordPins(page);
  await page.click('#all-btn');
  assert.equal(await page.locator('.calm-menu__pinhint').isVisible(), true); assert.equal(await page.locator('.calm-menu__pinhead').isVisible(), false);
  const row = page.locator('#all .calm-menu__item[href="#tx"]'); await row.first().hover();
  await row.first().locator('.calm-menu__pinbtn').click();
  assert.deepEqual(await page.evaluate(() => saved.map((s) => s.id)), ['tx']); assert.equal(new URL(page.url()).hash, '');
  assert.deepEqual(await pinnedRows(page), [], 'nothing shifts under the pointer');
  await page.mouse.move(5, 700); await page.waitForTimeout(50);
  assert.deepEqual(await pinnedRows(page), ['Transactions']);
  await done(page);
});

test('pins: the most opened page is offered once, and a dismissed offer stays away', async () => {
  const page = await open(PINS()); await recordPins(page);
  const r = await page.evaluate(() => { Calm.pins.set(['tx']); const h = { opened: { tx: 40, budgets: 9, coffee: 6, gifts: 2 } };
    return [Calm.pins.often(h), Calm.pins.often({ ...h, dismissed: { 'pin:budgets': { count: 1, last: 0 } } }), Calm.pins.often({ opened: { gifts: 2 } }), Calm.pins.often()]; });
  assert.deepEqual(r, ['budgets', 'coffee', null, null]);
  await page.evaluate(() => { window.no = []; document.addEventListener('calm:dismiss', (e) => no.push(e.detail)); Calm.pins.offer('budgets'); });
  await page.click('#all-btn');
  assert.equal(await page.locator('.calm-menu__offer > span').textContent(), 'You open Budgets often');
  await page.locator('.calm-menu__offer-no').click();
  assert.deepEqual(await page.evaluate(() => no), [{ id: 'pin:budgets', feature: 'budgets' }]); assert.equal(await page.locator('.calm-menu__offer').isVisible(), false);
  await page.evaluate(() => Calm.pins.offer('coffee')); await page.mouse.move(5, 700); await page.getByRole('button', { name: 'Pin Coffee' }).click();
  assert.deepEqual(await pinnedRows(page), ['Transactions', 'Coffee · Categories']);
  await done(page);
});

test('pins: a page that can also be on Home asks where; managed DOM is attached by hand', async () => {
  const page = await open(PINS().replace('data-pin-label="Recurring"', 'data-pin-label="Recurring" data-pin-home="off"') + '<div data-calm-managed><button class="calm-pin" id="mine"></button></div>'); await recordPins(page);
  await page.evaluate(() => { window.home = []; document.addEventListener('calm:pinhome', (e) => home.push(e.detail.on)); });
  await page.click('#pin'); await page.getByRole('menuitemcheckbox', { name: 'On Home' }).click(); await page.getByRole('menuitemcheckbox', { name: 'In the All menu' }).click();
  assert.deepEqual(await page.evaluate(() => [home, saved.map((s) => s.pins)]), [[true], [['recurring']]]);
  assert.equal(await page.getByRole('menuitemcheckbox', { name: 'On Home' }).getAttribute('aria-checked'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#mine').innerHTML(), '');
  const html = await page.evaluate(() => { const b = Calm.pins.button('#mine', { id: 'budgets', label: 'Budgets' }); document.getElementById('mine').click(); const p = Calm.pins.get(); b.destroy(); return [p, document.getElementById('mine').outerHTML]; });
  assert.deepEqual(html, [['recurring', 'budgets'], '<button class="calm-pin" id="mine"></button>']);
  await done(page);
});

test('pins: docked, the sidebar redraws at once and keeps the current page marked', async () => {
  const page = await open(PINS('data-dock-at="1100"')); await recordPins(page);
  await page.waitForFunction(() => document.getElementById('all').hasAttribute('data-docked'));
  await page.click('#pin'); assert.deepEqual(await pinnedRows(page), ['Recurring']);
  await page.evaluate(() => document.querySelector('#all [href="#recurring"]:not([data-pin-copy])').setAttribute('aria-current', 'page'));
  await page.waitForTimeout(30);
  assert.equal(await page.locator('#all [data-pin-copy]').getAttribute('aria-current'), 'page');
  await page.getByRole('button', { name: 'Edit pins' }).click();
  assert.equal(await page.locator('#all .calm-menu__item[href="#tx"]').getAttribute('role'), 'checkbox');
  await page.getByRole('button', { name: 'Done' }).click();
  assert.equal(await page.locator('#all .calm-menu__item[href="#tx"]').getAttribute('role'), null);
  await done(page);
});

// ---------- Sidebar ----------
const SIDE = (attr = '', pins = 'tx groceries recurring') => PINS(`data-dock-at="1100" data-brand="Ledger" data-brand-href="#home" ${attr}`).replace('data-pins ', `data-pins="${pins}" `) +
  `<main style="height:2000px"><h2 id="here">Page</h2></main><script>addEventListener('DOMContentLoaded', () => { window.folds = []; window.went = []; const m = document.getElementById('all');
  m.addEventListener('calm:fold', (e) => folds.push(e.detail.folded));
  m.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); went.push(a.getAttribute('href')); m.querySelectorAll('[aria-current]').forEach((x) => x.removeAttribute('aria-current')); const it = m.querySelector('.calm-menu__item[href="' + a.getAttribute('href') + '"]:not([data-pin-copy])'); if (it) it.setAttribute('aria-current', 'page'); }); });</script>`;
const menuState = (page) => page.evaluate(() => { const m = document.getElementById('all'); return [m.hasAttribute('data-folded'), m.hasAttribute('data-over'), m.offsetWidth, parseFloat(getComputedStyle(document.body).paddingLeft)]; });
const spots = (page) => page.evaluate(() => [...document.querySelectorAll('#all .calm-menu__body > .calm-menu__item')].filter((p) => p.offsetParent && (p.hasAttribute('data-pin-copy') || p.hasAttribute('data-here'))).map((p) => (p.querySelector('.calm-menu__at') || p.querySelector('.calm-menu__label')).textContent.trim() + (p.hasAttribute('aria-current') || p.hasAttribute('data-here') ? '*' : '')));
const isState = (page, folded, over = false) => page.waitForFunction(([f, o]) => { const m = document.getElementById('all'); return m.hasAttribute('data-folded') === f && m.hasAttribute('data-over') === o && !document.documentElement.hasAttribute('data-calm-folding'); }, [folded, over]);

test('sidebar: the app icon and name go Home; the arrow folds and opens it and says so once', async () => {
  const page = await open(SIDE('data-fold'));
  assert.deepEqual(await menuState(page), [false, false, 272, 272]);
  assert.equal(await page.locator('#all .calm-menu__brand').innerText(), 'L\nLedger');
  await page.getByRole('link', { name: 'Ledger, Home' }).click(); assert.deepEqual(await page.evaluate(() => went), ['#home']);
  await page.getByRole('button', { name: 'Fold sidebar' }).click(); await isState(page, true);
  assert.deepEqual(await menuState(page), [true, false, 80, 80]); assert.equal(await page.locator('#all').getAttribute('data-fold'), 'folded');
  assert.equal(await page.evaluate(() => document.activeElement.className), 'calm-menu__edge');
  const edge = await page.locator('.calm-menu__edge').boundingBox(); assert.ok(Math.abs(edge.y + 14 - 450) < 2 && Math.abs(edge.x + 14 - 80) < 2, 'halfway down the edge');
  await page.keyboard.press('Enter'); await isState(page, false);
  const arrow = await page.getByRole('button', { name: 'Fold sidebar' }).boundingBox(); assert.ok(arrow.y < 20, 'at the top when open');
  assert.deepEqual(await page.evaluate(() => folds), [true, false]);
  assert.equal(await page.evaluate(() => Calm.fold('#all', true)), true); assert.equal(await page.evaluate(() => Calm.fold('#all')), true); assert.deepEqual(await page.evaluate(() => folds), [true, false], 'code does not report itself');
  await done(page);
});

test('sidebar: left alone it is folded below data-open-at and open above; a choice wins; narrower it is the bubble', async () => {
  const page = await open(SIDE('data-fold data-open-at="1600"'));
  assert.equal((await menuState(page))[0], true);
  await page.setViewportSize({ width: 1700, height: 900 }); await isState(page, false);
  await page.setViewportSize({ width: 1200, height: 900 }); await isState(page, true);
  await page.evaluate(() => document.getElementById('all').setAttribute('data-fold', 'open')); await isState(page, false);
  await page.setViewportSize({ width: 800, height: 900 }); await page.waitForFunction(() => !document.getElementById('all').hasAttribute('data-docked'));
  assert.equal(await page.evaluate(() => document.documentElement.hasAttribute('data-calm-folded')), false);
  await page.click('#all-btn'); assert.equal(await page.locator('.calm-menu__brand').isVisible(), false); assert.equal(await page.locator('.calm-menu__edge').isVisible(), false);
  await done(page);
});

test('sidebar: folded, every icon keeps its place and its name; a place opens once; the All row names where you are', async () => {
  const page = await open(SIDE('data-fold="folded"').replace('data-pin-id="tx">', 'data-pin-id="tx"><i data-icon="receipt"></i>'));
  assert.deepEqual(await spots(page), ['Transactions', 'Groceries', 'Recurring']);
const icons = () => page.evaluate(() => [...document.querySelectorAll('#all .calm-menu__home > :first-child, #all .calm-menu__body > .calm-menu__item > svg:first-child')].filter((i) => i.getBoundingClientRect().width).map((i) => { const r = i.getBoundingClientRect(); return [Math.round((r.left + r.width / 2) * 10) / 10, Math.round((r.top + r.height / 2) * 10) / 10]; }));
  const search = () => page.evaluate(() => { const r = [...document.querySelectorAll('#all .calm-menu__find svg, #all .calm-search > svg')].find((i) => getComputedStyle(i).visibility !== 'hidden' && i.getBoundingClientRect().width).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  for (const size of ['compact', 'comfortable']) {
    await page.evaluate((d) => { document.documentElement.dataset.density = d; Calm.fold('#all', true); }, size); const shut = [await icons(), await search()];
    await page.evaluate(() => Calm.fold('#all', false)); assert.deepEqual([await icons(), await search()], shut, size); assert.ok(shut[0].length > 3 && shut[0].every((p) => p[0] === 40), 'one line of icons');
    await page.evaluate(() => Calm.fold('#all', true));
  }
  assert.equal(await page.locator('#all [data-pin-copy][href="#tx"]').getAttribute('title'), 'Transactions'); assert.equal(await page.getByRole('button', { name: 'All 6 categories' }).count(), 1, 'the dots keep their full name');
  await page.locator('#all [data-pin-copy][href="#groceries"]').click(); await page.waitForTimeout(40);
  assert.deepEqual(await page.evaluate(() => went), ['#groceries']); assert.deepEqual(await spots(page), ['Transactions', 'Groceries*', 'Recurring']);
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '#groceries', 'focus stays');
  await page.evaluate(() => { const m = document.getElementById('all'); m.querySelectorAll('[aria-current]').forEach((x) => x.removeAttribute('aria-current')); m.querySelector('[href="#gifts"]').setAttribute('aria-current', 'page'); }); await page.waitForTimeout(40);
  assert.deepEqual(await spots(page), ['Transactions', 'Groceries', 'Recurring', 'Gifts*']);
  await page.locator('#all .calm-menu__more[data-here]').click(); await isState(page, false, true); assert.notEqual(await page.locator('#all').getAttribute('data-level'), null, 'slides out at that section');
  await page.keyboard.press('Escape'); if (await page.evaluate(() => document.getElementById('all').hasAttribute('data-over'))) await page.keyboard.press('Escape'); await isState(page, true);
  await page.locator('#all [data-pin-copy][href="#tx"]').focus(); await page.keyboard.type('cof'); await isState(page, false, true); assert.equal(await page.inputValue('#all .calm-search__input'), 'cof', 'typing searches');
  await done(page);
});

test('sidebar: search while folded slides over, the page does not move, and it folds away after', async () => {
  const page = await open(SIDE('data-fold="folded"'));
  const left = () => page.evaluate(() => document.getElementById('here').getBoundingClientRect().left), at = await left();
  const find = page.locator('.calm-menu__find'); await find.click(); await isState(page, false, true);
  assert.equal(await left(), at); assert.equal(await find.getAttribute('aria-expanded'), 'true');
  await page.keyboard.type('cof'); await page.keyboard.press('Enter'); await isState(page, true);
  assert.deepEqual(await page.evaluate(() => went), ['#coffee']); assert.equal(await page.locator('#all .calm-menu__item[href="#coffee"]:visible').getAttribute('aria-current'), 'page'); assert.equal(await page.inputValue('#all .calm-search__input'), '');
  await find.click(); await page.keyboard.press('Escape'); await isState(page, true); assert.equal(await page.evaluate(() => document.activeElement.classList.contains('calm-menu__find')), true);
  await find.click(); await page.mouse.click(700, 500); await isState(page, true);
  assert.deepEqual(await page.evaluate(() => folds), [], 'looking something up is not a choice to remember');
  await done(page);
});

test('sidebar: it returns to the first level after a place opens, and the All row names where you are', async () => {
  const page = await open(SIDE('data-fold'));
  await page.locator('#all .calm-menu__more', { hasText: 'All 6' }).click(); await page.locator('#all [href="#gifts"]:visible').click();
  await page.waitForFunction(() => !document.getElementById('all').hasAttribute('data-level'));
  const more = page.locator('#all .calm-menu__more[data-here]'); assert.equal(await more.locator('.calm-menu__at').innerText(), 'Gifts');
  await more.click(); await page.locator('#all [href="#gifts"]:visible').click({ modifiers: ['ControlOrMeta'] }); await page.waitForTimeout(60);
  assert.notEqual(await page.locator('#all').getAttribute('data-level'), null, 'a new tab leaves the menu alone');
  for (const p of page.context().pages()) if (p !== page) await p.close();
  await page.evaluate(() => document.querySelector('#all [href="#gifts"]').removeAttribute('aria-current')); await page.waitForTimeout(40);
  assert.equal(await page.locator('#all .calm-menu__at').count(), 0);
  await done(page);
});

const dragBy = async (page, loc, rows) => { const b = await loc.boundingBox(); const x = b.x + Math.min(60, b.width / 2), y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + 8); await page.mouse.move(x, y + rows * 44, { steps: 8 }); await page.waitForTimeout(50); await page.mouse.up(); await page.waitForTimeout(260); };

test('pins: a mouse drags a pin to a new place, it does not open, and Undo puts it back', async () => {
  const page = await open(SIDE('data-fold')); await recordPins(page);
  await dragBy(page, page.locator('#all [data-pin-copy][href="#tx"]'), 2);
  assert.deepEqual(await pinnedRows(page), ['Groceries · Categories', 'Recurring', 'Transactions']);
  assert.deepEqual(await page.evaluate(() => [went, saved.map((s) => [s.id, s.pinned, s.moved, s.pins.join()])]), [[], [['tx', true, true, 'groceries,recurring,tx']]]);
  assert.equal(await page.locator('#all [style*="transform"]').count(), 0, 'nothing is left displaced');
  await page.getByRole('button', { name: 'Undo' }).click(); assert.deepEqual(await page.evaluate(() => Calm.pins.get()), ['tx', 'groceries', 'recurring']);
  await page.locator('#all [data-pin-copy][href="#tx"]').click(); assert.deepEqual(await page.evaluate(() => went), ['#tx'], 'the next click works');
  await done(page);
});

test('pins: Edit shows a handle: tap it for arrows, or use the keys; ids without a page keep their place', async () => {
  const page = await open(PINS().replace('data-pins ', 'data-pins="tx gone groceries recurring" '), { mobile: true }); await recordPins(page);
  await page.click('#all-btn'); assert.equal(await page.locator('.calm-menu__grip').count(), 0);
  await page.getByRole('button', { name: 'Edit pins' }).tap();
  const grip = page.getByRole('button', { name: 'Move Transactions', exact: true }); const gb = await grip.evaluate((b) => [b.offsetWidth, b.offsetHeight]); assert.ok(gb[0] >= 44 && gb[1] >= 44, String(gb));
  await grip.tap(); assert.equal(await page.getByRole('button', { name: 'Move Transactions up' }).isDisabled(), true);
  await page.getByRole('button', { name: 'Move Transactions down' }).tap();
  assert.deepEqual(await page.evaluate(() => saved.at(-1).pins), ['groceries', 'gone', 'tx', 'recurring']);
  await grip.focus(); await page.keyboard.press('ArrowDown'); assert.deepEqual(await page.evaluate(() => Calm.pins.get()), ['groceries', 'gone', 'recurring', 'tx']);
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Move Transactions');
  await page.getByRole('button', { name: 'Done' }).tap(); assert.deepEqual(await pinnedRows(page), ['Groceries · Categories', 'Recurring', 'Transactions']); assert.equal(await page.locator('.calm-menu__sort').count(), 0);
  await done(page);
});

test('pins: on touch a row scrolls and never drags; Alt and an arrow moves the focused pin', async () => {
  const page = await open(SIDE('data-fold')); await recordPins(page);
  await page.evaluate(() => { const c = document.querySelector('#all [data-pin-copy]'), b = c.getBoundingClientRect(), o = (y) => ({ bubbles: true, pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: 40, clientY: y }); c.dispatchEvent(new PointerEvent('pointerdown', o(b.top + 5))); document.dispatchEvent(new PointerEvent('pointermove', o(b.top + 90))); document.dispatchEvent(new PointerEvent('pointerup', o(b.top + 90))); });
  assert.deepEqual(await page.evaluate(() => saved), []);
  await page.locator('#all [data-pin-copy][href="#groceries"]').focus(); await page.keyboard.press('Alt+ArrowUp');
  assert.deepEqual(await page.evaluate(() => Calm.pins.get()), ['groceries', 'tx', 'recurring']); assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '#groceries');
  await done(page);
});

test('motion: folding lays the page out once, and nothing moves with reduced motion', async () => {
  const page = await open(SIDE('data-fold'));
  await page.evaluate(() => { window.widths = []; new ResizeObserver((e) => widths.push(Math.round(e[0].contentRect.width))).observe(document.querySelector('main')); }); await page.waitForTimeout(60);
  await page.getByRole('button', { name: 'Fold sidebar' }).click(); await isState(page, true); await page.waitForTimeout(100);
  const seen = await page.evaluate(() => widths); assert.equal(seen.length, 2, `widths ${seen}`);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const now = await page.evaluate(() => { document.querySelector('.calm-menu__find').click(); const m = document.getElementById('all'); return [m.getAnimations().length, m.hasAttribute('data-over')]; }); assert.deepEqual(now, [0, true]);
  await page.keyboard.press('Escape'); await isState(page, true);
  await done(page);
});

test('sidebar: a long name takes two lines, then an ellipsis, and the icons still line up folded', async () => {
  const page = await open(SIDE('data-fold').replace('Budgets', 'Household budgets and everything else that we agreed to keep an eye on').replaceAll('data-pin-id="tx">', 'data-pin-id="tx"><i data-icon="receipt"></i>').replace('data-pin-id="budgets">', 'data-pin-id="budgets"><i data-icon="tag"></i>'));
  const look = () => page.evaluate(() => { const r = document.querySelector('#all .calm-menu__item[href="#budgets"]'), l = r.querySelector('.calm-menu__label'), i = r.querySelector('svg').getBoundingClientRect(), n = r.nextElementSibling.getBoundingClientRect(); return { lines: Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight)), cut: l.scrollHeight > l.clientHeight, x: i.left, y: i.top, next: n.top }; });
  const openAt = await look(); assert.equal(openAt.lines, 2); assert.equal(openAt.cut, true);
  await page.evaluate(() => Calm.fold('#all', true)); const shut = await look(); assert.equal(shut.lines, 2); assert.deepEqual([shut.x, shut.y], [openAt.x, openAt.y]);
  await done(page);
});

// ---------- Cards people can move and size ----------
const CARD = (id, size = '1x1', more = '') => `<a class="calm-card" data-card="${id}" data-size="${size}" ${more} href="#${id}"><span class="calm-card__head"><span class="calm-card__title">${id[0].toUpperCase() + id.slice(1)}</span><i data-icon="chevron-right"></i></span><span class="calm-board__figure"><b>$1</b><span>note</span></span><div class="calm-board__chart" data-when="small"><div class="sm" data-calm-chart="sparkline" data-label="s"><script type="application/json">{"data":{"values":[1,3,2]}}</script></div></div><div class="calm-board__chart" data-when="Bars"><div class="bars" data-calm-chart="bar" data-horizontal data-label="b"><script type="application/json">{"data":{"labels":["a","b","c","d","e","f","g","h"],"series":[{"name":"n","values":[8,7,6,5,4,3,2,1]}]}}</script></div></div><div class="calm-board__chart" data-when="Lines"><div class="lines" data-calm-chart="line" data-label="l"><script type="application/json">{"data":{"labels":["a","b"],"series":[{"name":"n","values":[1,2]},{"name":"m","values":[2,1]}]}}</script></div></div></a>`;
const CARDS = (wrap = '') => `<main class="calm-content" data-width="full" ${wrap}><button data-board-reset="#bd"></button><button id="go" data-board-arrange="#bd"></button><div class="calm-board" data-sizes id="bd">${CARD('alpha', '2x2', 'data-kinds="Bars, Lines"')}${CARD('beta', '1x1', 'data-max="2x1"')}${CARD('gamma')}${CARD('delta')}${CARD('echo', '2x1', 'data-kinds="Bars"')}</div></main>
  <script>addEventListener('DOMContentLoaded', () => { window.saved = []; window.opened = []; document.addEventListener('calm:layout', (e) => saved.push(e.detail)); document.addEventListener('click', (e) => { const a = e.target.closest('a[data-card]'); if (a) { e.preventDefault(); opened.push(a.dataset.card); } }); });</script>`;
const openCards = async (o) => { const page = await open(CARDS(o && o.wrap), o); if (!(o && o.mobile)) await page.setViewportSize({ width: 1200, height: 900 }); await page.waitForTimeout(100); return page; };
const laid = (page) => page.evaluate(() => Calm.board('#bd').layout().map((c) => c.id + c.w + c.h).join(' '));
const settle = (page) => page.waitForTimeout(280);

test('cards: sizes set columns and rows, charts fill their card and show less when it is small', async () => {
  const page = await openCards();
  const r = await page.evaluate(() => { const b = (q) => document.querySelector(q).getBoundingClientRect(); const a = b('[data-card=alpha]'), g = b('[data-card=gamma]'), e = b('[data-card=echo]'), bars = b('[data-card=alpha] .bars svg'), low = document.querySelector('[data-card=echo] .bars'); return { wide: a.width / g.width, high: a.height / g.height, inside: bars.bottom <= a.bottom && bars.height > 150, low: low.querySelector('svg').getBoundingClientRect().bottom <= e.bottom, more: low.textContent.match(/\+\d more/)?.[0], rows: low.querySelectorAll('.calm-chart__hrow').length, small: document.querySelector('[data-card=alpha] .sm').offsetParent === null }; });
  assert.ok(r.wide > 1.95 && r.high > 1.95 && r.inside && r.low && r.small, JSON.stringify(r)); assert.equal(r.more, `+${8 - r.rows} more`);
  const cols = []; for (const w of [500, 800, 1400, 1900, 3400]) { await page.setViewportSize({ width: w, height: 900 }); cols.push(await page.evaluate(() => getComputedStyle(document.getElementById('bd')).gridTemplateColumns.split(' ').length)); } assert.deepEqual(cols, [2, 4, 6, 8, 8]);
  await done(page);
});

test('cards: outside Arrange a card opens; inside it never does; Done puts everything back', async () => {
  const page = await openCards(); await page.click('[data-card=gamma]'); assert.deepEqual(await page.evaluate(() => opened), ['gamma']);
  assert.equal(await page.locator('[data-board-reset]').isVisible(), false); assert.equal(await page.locator('#go').innerText(), 'Arrange'); await page.click('#go');
  assert.equal(await page.locator('#go').innerText(), 'Done'); assert.equal(await page.locator('.calm-board__hint').count(), 1);
  const g = await page.locator('[data-card=gamma]').boundingBox(); await page.mouse.click(g.x + 40, g.y + 100); assert.deepEqual(await page.evaluate(() => opened), ['gamma']); assert.equal(await page.locator('[data-card=gamma]').evaluate((c) => c.inert), true);
  await page.click('#go'); assert.equal(await page.locator('.calm-board__tools, .calm-board__hint').count(), 0); await page.click('[data-card=delta]'); assert.deepEqual(await page.evaluate(() => opened), ['gamma', 'delta']);
  await done(page);
});

test('cards: a mouse drags one to a new place, with Undo; Escape while dragging changes nothing', async () => {
  const page = await openCards(); await page.click('#go'); const was = await laid(page);
  const box = (id) => page.locator(`[data-card=${id}]`).boundingBox(), drag = async (a, b) => { const p = await box(a), q = await box(b); await page.mouse.move(p.x + 40, p.y + 110); await page.mouse.down(); await page.mouse.move(p.x + 60, p.y + 115); await page.mouse.move(q.x + 42, q.y + 112, { steps: 12 }); await page.waitForTimeout(60); };
  await drag('delta', 'beta'); await page.mouse.up(); await settle(page);
  assert.equal(await laid(page), 'alpha22 delta11 beta11 gamma11 echo21'); const s = await page.evaluate(() => saved); assert.equal(s.length, 1); assert.equal(s[0].change, 'move'); assert.equal(s[0].id, 'delta');
  assert.equal(await page.locator('#bd [style*="translate"], #bd [data-lift]').count(), 0); assert.equal(await page.locator('.calm-board__hint').count(), 0);
  const off = await page.evaluate(() => [...document.querySelectorAll('.calm-board__tools')].every((t) => { const c = t.previousElementSibling, a = t.getBoundingClientRect(), b = c.getBoundingClientRect(); return Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1 && Math.abs(a.width - b.width) < 1; })); assert.equal(off, true, 'tools stay on their card');
  await page.getByRole('button', { name: 'Undo' }).click(); await settle(page); assert.equal(await laid(page), was); assert.equal(await page.evaluate(() => saved.at(-1).change), 'undo');
  await drag('delta', 'beta'); await page.keyboard.press('Escape'); await page.mouse.up(); await settle(page); assert.equal(await laid(page), was); assert.equal(await page.evaluate(() => saved.length), 2);
  await done(page);
});

test('cards: the picker sizes a card and changes its chart; sizes that add nothing are off', async () => {
  const page = await openCards(); await page.click('#go');
  await page.getByRole('button', { name: /^Size of Alpha/ }).click(); await page.getByRole('button', { name: '3 wide, 1 high' }).click(); await settle(page); assert.match(await laid(page), /^alpha31/);
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), '3 wide, 1 high', 'focus stays in the picker');
  await page.locator('.calm-board__kinds button', { hasText: 'Lines' }).click(); await settle(page); assert.deepEqual(await page.evaluate(() => [document.querySelector('[data-card=alpha] .lines').offsetParent !== null, document.querySelector('[data-card=alpha] .bars').offsetParent !== null, saved.map((s) => s.change).join(), saved.at(-1).layout[0].kind]), [true, false, 'size,kind', 'Lines']);
  await page.keyboard.press('Escape'); assert.equal(await page.locator('.calm-board__pick').isVisible(), false); assert.equal(await page.evaluate(() => Calm.board('#bd').arrange()), true, 'Escape closes the picker first');
  await page.getByRole('button', { name: /^Size of Beta/ }).click(); assert.equal(await page.locator('.calm-board__cells button[disabled]').count(), 7); await page.keyboard.press('Escape');
  await page.click('[data-board-reset]'); await settle(page); assert.equal(await laid(page), 'alpha22 beta11 gamma11 delta11 echo21'); assert.equal(await page.evaluate(() => Calm.board('#bd').layout()[0].kind), 'Bars');
  await done(page);
});

test('cards: everything works from the keyboard, and Escape ends arranging where it began', async () => {
  const page = await openCards(); await page.focus('#go'); await page.keyboard.press('Enter');
  const move = page.getByRole('button', { name: 'Move Gamma', exact: true }); await move.focus(); await page.keyboard.press('ArrowLeft'); await settle(page); assert.equal(await laid(page), 'alpha22 gamma11 beta11 delta11 echo21'); assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Move Gamma');
  await page.keyboard.press('Enter'); await page.getByRole('button', { name: 'Move Gamma later' }).press('Enter'); await settle(page); assert.equal(await laid(page), 'alpha22 beta11 gamma11 delta11 echo21'); assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Move Gamma later');
  await page.keyboard.press('Escape'); const size = page.getByRole('button', { name: /^Size of Beta/ }); await size.focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown'); await settle(page); assert.match(await laid(page), /beta21/, 'not past its largest size');
  await page.keyboard.press('Escape'); assert.equal(await page.evaluate(() => document.activeElement.id), 'go'); assert.equal(await page.locator('.calm-board__tools').count(), 0);
  await done(page);
});

test('cards: on a phone they keep one order, a handle drags, and a finger elsewhere scrolls', async () => {
  const page = await openCards({ mobile: true }); await page.tap('#go'); assert.equal(await page.locator('.calm-board__size:visible').count(), 0);
  const w = await page.evaluate(() => ['alpha', 'beta', 'gamma'].map((i) => Math.round(document.querySelector(`[data-card=${i}]`).offsetWidth / document.getElementById('bd').offsetWidth * 10) / 10)); assert.deepEqual(w, [1, .5, .5]);
  const cdp = await page.context().newCDPSession(page), send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const grip = page.getByRole('button', { name: 'Move Gamma', exact: true }); await grip.scrollIntoViewIfNeeded(); const a = await grip.boundingBox(), b = await page.getByRole('button', { name: 'Move Beta', exact: true }).boundingBox(); assert.ok(a.width >= 44); assert.equal(await page.evaluate(([x, y]) => [-21, 21].every((d) => !!document.elementFromPoint(x, y + d).closest('.calm-board__grip')), [a.x + 22, a.y + a.height / 2]), true, '44px to touch');
  await send('touchStart', a.x + 20, a.y + 20); for (let i = 1; i <= 8; i++) { await send('touchMove', a.x + 20 + (b.x - a.x) * i / 8, a.y + 20 + (b.y - a.y) * i / 8); await page.waitForTimeout(16); } await send('touchEnd'); await settle(page);
  assert.equal(await laid(page), 'alpha22 gamma11 beta11 delta11 echo21');
  const c = await page.locator('[data-card=alpha]').boundingBox(); await send('touchStart', c.x + 60, c.y + 150); for (let i = 1; i <= 6; i++) await send('touchMove', c.x + 60, c.y + 150 - i * 15); await send('touchEnd'); await settle(page); assert.equal(await page.evaluate(() => saved.length), 1);
  await done(page);
});

test('cards: a framework can own them: a saved layout, cards it adds, and sizes it sets', async () => {
  const page = await openCards({ wrap: 'data-calm-managed' }); assert.equal(await page.evaluate(() => !!document.getElementById('bd').__calmBoard), false);
  const r = await page.evaluate(() => { window.heard = []; const el = document.getElementById('bd'); el.addEventListener('calm:card', (e) => heard.push(e.detail.id + e.detail.w + e.detail.h)); const b = Calm.board(el, { hint: false, layout: [{ id: 'delta', w: 2, h: 1 }, { id: 'gone', w: 1, h: 1 }, { id: 'beta', w: 3, h: 3 }] }); return [b.layout().map((c) => c.id + c.w + c.h).join(' '), saved.length, Calm.board(el) === b]; });
  assert.deepEqual(r, ['delta21 gone11 beta21 alpha22 gamma11 echo21', 0, true]);
  await page.evaluate(() => { Calm.board('#bd').arrange(true); const el = document.getElementById('bd'), n = document.querySelector('[data-card=gamma]').cloneNode(true); n.inert = false; n.dataset.card = 'gone'; n.querySelector('.calm-card__title').textContent = 'Gone'; el.insertBefore(n, el.firstChild); document.querySelector('[data-card=gamma]').setAttribute('data-size', '2x2'); document.querySelector('[data-card=echo]').remove(); }); await page.waitForTimeout(80);
  assert.equal(await page.locator('.calm-board__hint').count(), 0); assert.equal(await page.getByRole('button', { name: 'Move Gone', exact: true }).count(), 1); assert.equal(await page.getByRole('button', { name: 'Move Echo', exact: true }).count(), 0); assert.equal(await page.getByRole('button', { name: 'Size of Gamma, 2 wide, 2 high' }).count(), 1); assert.ok((await page.evaluate(() => heard)).includes('gamma22'));
  await page.evaluate(() => Calm.board('#bd').destroy()); assert.equal(await page.locator('.calm-board__tools, [inert]').count(), 0);
  await done(page);
});

test('cards: reduced motion changes places at once', async () => {
  const page = await openCards(); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.click('#go'); await page.getByRole('button', { name: 'Move Gamma', exact: true }).focus(); await page.keyboard.press('ArrowLeft');
  assert.equal(await page.evaluate(() => document.getElementById('bd').getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && !(a instanceof CSSTransition)).length), 0);
  await done(page);
});

test('talk: beside a sidebar the bottom bar keeps only its mic, the same one, floating clear of the last card', async () => {
  const page = await open(`<div class="calm-menu" id="all" popover data-dock-at="1100" data-fold="folded" aria-label="All"><a class="calm-menu__item" href="#a"><i data-icon="tag"></i>A</a></div><main style="height:1600px" id="m">page</main><nav class="calm-bottomnav" data-float><button class="calm-bottomnav__item">Home</button><div class="calm-talk" id="t"></div><button class="calm-bottomnav__item">All</button></nav>`);
  await page.setViewportSize({ width: 1000, height: 800 }); await page.waitForTimeout(80); assert.equal(await page.locator('.calm-bottomnav__item:visible').count(), 2); await page.evaluate(() => { window.same = document.querySelector('#t .calm-talk__button'); Calm.talk('#t').lock(); });
  await page.setViewportSize({ width: 1366, height: 900 }); await page.waitForTimeout(150); assert.equal(await page.locator('.calm-bottomnav__item:visible').count(), 0);
  const d = await page.locator('.calm-talk__disc').boundingBox(); assert.ok(Math.abs(d.x + d.width / 2 - (80 + 1366) / 2) < 1, 'in the middle of the page beside the sidebar'); assert.ok(900 - d.y - d.height >= 20);
  assert.equal(await page.evaluate(() => same === document.querySelector('#t .calm-talk__button') && ['starting', 'listening'].includes(document.getElementById('t').dataset.state)), true, 'still listening');
  await page.evaluate(() => scrollTo(0, 1e5)); assert.ok(await page.evaluate(() => document.getElementById('m').getBoundingClientRect().bottom) <= d.y); const edge = await page.evaluate(() => document.elementFromPoint(300, 850).closest('.calm-bottomnav')); assert.equal(edge, null, 'only the mic is in the way');
  await done(page);
});

// ---------- Talk button ----------
const TALK = `<button data-talk-keep="#t"></button><main style="height:1600px">page</main><input id="box"><nav class="calm-bottomnav"><button class="calm-bottomnav__item"><i data-icon="house"></i>Home</button><div class="calm-talk" id="t"></div><button class="calm-bottomnav__item"><i data-icon="layers"></i>All</button></nav>`;
const TALK_TOP = `<header style="display:flex;justify-content:flex-end;gap:8px;padding:10px"><input id="box"><button id="other">Other</button><div class="calm-talk" data-placement="top" id="t"></div><button data-talk-keep="#t"></button></header><main style="height:1600px">page</main>`;
/** Record every talk event, whether the browser counted it as the person's own action, and which DOM event it came from. */
const recordTalk = (page) => page.evaluate(() => {
  window.log = []; let cur = null;
  for (const t of ['pointerdown', 'pointerup', 'click', 'keydown', 'keyup']) window.addEventListener(t, () => { cur = t; setTimeout(() => { if (cur === t) cur = null; }, 0); }, true);
  for (const n of ['talkstart', 'talkend', 'talkcancel', 'tap', 'listenstart', 'listenstop'])
    document.addEventListener('calm:' + n, (e) => log.push({ n, ...e.detail, inside: cur }));
});
const talkNames = (page) => page.evaluate(() => log.map((l) => l.n + (l.reason ? ':' + l.reason : '')));
const talkState = (page) => page.getAttribute('#t', 'data-state');
/** A real finger, through Chrome's own touch input. */
async function finger(page) {
  const cdp = await page.context().newCDPSession(page);
  const b = await page.locator('.calm-talk__disc').boundingBox();
  const at = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  const send = (type, dx, dy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x: at.x + dx, y: at.y + dy }] });
  return { down: () => send('touchStart', 0, 0), move: (dx, dy) => send('touchMove', dx, dy), up: () => send('touchEnd'), lost: () => send('touchCancel') };
}

test('talk: hold and release sends one command; a short press is a tap', async () => {
  const page = await open(TALK, { mobile: true }); await recordTalk(page);
  const f = await finger(page);
  await f.down(); assert.equal(await talkState(page), 'holding');
  assert.match(await page.locator('.calm-talk__note').textContent(), /Release to send.*Swipe up to keep listening/);
  await page.waitForTimeout(400); await f.up();
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkend:release']);
  await page.evaluate(() => { log.length = 0; });
  await f.down(); await f.up(); await page.waitForTimeout(80);
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:tap', 'tap']);
  assert.equal(await talkState(page), 'idle');
  await done(page);
});

test('talk: swipe up arms, coming back disarms, releasing armed locks inside the pointerup', async () => {
  const page = await open(TALK, { mobile: true }); await recordTalk(page);
  const f = await finger(page);
  await f.down(); await page.waitForTimeout(400);
  await f.move(0, -55); assert.equal(await talkState(page), 'holding');
  await f.move(5, -65); assert.equal(await talkState(page), 'armed');
  assert.match(await page.locator('.calm-talk__note').textContent(), /Release to keep listening/);
  await f.move(0, -30); assert.equal(await talkState(page), 'holding');
  await f.move(5, -90); await f.up(); await page.waitForTimeout(80);
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:lock', 'listenstart']);
  assert.equal(await page.evaluate(() => log[2].inside), 'pointerup');
  assert.equal(await talkState(page), 'starting');
  assert.equal(await page.evaluate(() => scrollY), 0, 'the swipe did not scroll');
  await done(page);
});

test('talk: a fast flick up locks too; more sideways than up cancels; sliding back keeps talking', async () => {
  const page = await open(TALK, { mobile: true }); await recordTalk(page);
  const f = await finger(page);
  await f.down(); await f.move(0, -80); await f.up();
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:lock', 'listenstart']);
  await page.evaluate(() => { Calm.talk('#t').stop(); log.length = 0; });
  await f.down(); await f.move(-90, -70); assert.equal(await talkState(page), 'cancelling');
  await f.move(-20, 0); assert.equal(await talkState(page), 'holding');
  await f.move(-90, 0); await f.up(); await page.waitForTimeout(80);
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:away']);
  await done(page);
});

test('talk: one tap turns listening off, with no command and no typing', async () => {
  const page = await open(TALK, { mobile: true }); await recordTalk(page);
  await page.locator('.calm-talk-keep').tap();
  assert.equal(await page.evaluate(() => log[0].n + log[0].inside), 'listenstartclick');
  await page.evaluate(() => Calm.talk('#t').listening());
  assert.equal(await talkState(page), 'listening');
  assert.equal(await page.locator('.calm-talk__name').textContent(), 'Listening');
  assert.equal(await page.locator('.calm-talk__button').getAttribute('aria-label'), 'Stop listening');
  assert.equal(await page.locator('.calm-talk-keep').textContent(), 'Stop listening');
  await page.locator('.calm-talk__button').tap(); await page.waitForTimeout(80);
  assert.deepEqual(await talkNames(page), ['listenstart', 'listenstop:person']);
  assert.equal(await page.locator('.calm-talk__note').textContent(), 'Listening is off');
  await done(page);
});

test('talk: the time limit sends the command, and never starts listening, even when armed', async () => {
  const page = await open(TALK, { mobile: true }); await recordTalk(page);
  await page.evaluate(() => Calm.talk('#t', { maxHold: 500 }));
  const f = await finger(page);
  await f.down(); await f.move(0, -80); assert.equal(await talkState(page), 'armed');
  await page.waitForTimeout(600); await f.up(); await page.waitForTimeout(80);
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkend:limit']);
  assert.equal(await talkState(page), 'idle');
  await done(page);
});

test('talk: an interrupted touch, a hidden page or lost focus drops the hold', async () => {
  const page = await open(TALK, { mobile: true }); await recordTalk(page);
  const f = await finger(page);
  await f.down(); await f.move(0, -80); await f.lost();
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:interrupted']);
  await page.evaluate(() => { log.length = 0; });
  await f.down(); await page.evaluate(() => window.dispatchEvent(new Event('blur'))); await f.up(); await page.waitForTimeout(80);
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:interrupted']);
  await done(page);
});

test('talk: unavailable means no Keep listening, no rail, no hint, and up is just away', async () => {
  const page = await open(TALK, { mobile: true }); await recordTalk(page);
  await page.evaluate(() => Calm.talk('#t', { lock: false }));
  assert.equal(await page.locator('.calm-talk-keep').isVisible(), false);
  const f = await finger(page);
  await f.down();
  assert.equal(await page.locator('.calm-talk__note').textContent(), 'Release to send');
  assert.equal(await page.locator('.calm-talk__rail').isVisible(), false);
  await f.move(0, -90); assert.equal(await talkState(page), 'cancelling');
  await f.up();
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:away']);
  await done(page);
});

test('talk: hold Space for one command, L locks, Escape turns off', async () => {
  const page = await open(TALK_TOP); await recordTalk(page);
  await page.keyboard.down('Space'); assert.equal(await talkState(page), 'holding');
  assert.match(await page.locator('.calm-talk__note').textContent(), /Release to send.*L.*keep listening.*Esc.*cancel/);
  await page.keyboard.down('Space'); // a repeat
  await page.waitForTimeout(400); await page.keyboard.up('Space');
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkend:release']);
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.evaluate(() => { log.length = 0; });
  await page.keyboard.down('Space'); await page.keyboard.press('l'); await page.keyboard.down('Space'); await page.keyboard.up('Space');
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:lock', 'listenstart']);
  assert.equal(await page.evaluate(() => log[2].inside), 'keydown');
  await page.keyboard.press('Escape');
  assert.equal((await talkNames(page)).at(-1), 'listenstop:person');
  await page.evaluate(() => { log.length = 0; });
  await page.keyboard.down('Space'); await page.keyboard.press('Escape'); await page.keyboard.up('Space');
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:escape']);
  await page.evaluate(() => { log.length = 0; });
  await page.keyboard.press('Space'); // too short: nothing opens
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:tap']);
  await done(page);
});

test('talk: Space and L stay with inputs, buttons and dialogs; Escape closes a dialog first', async () => {
  const page = await open(TALK_TOP + '<dialog class="calm-dialog" id="dlg"><p>Hi</p></dialog>'); await recordTalk(page);
  await page.focus('#box'); await page.keyboard.type('a l');
  assert.equal(await page.inputValue('#box'), 'a l');
  await page.focus('#other'); await page.keyboard.press('Space');
  await page.evaluate(() => { document.activeElement.blur(); document.getElementById('dlg').showModal(); });
  await page.keyboard.press('Space');
  assert.deepEqual(await talkNames(page), []);
  await page.evaluate(() => Calm.talk('#t').show('listening'));
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  assert.equal(await talkState(page), 'listening');
  await page.keyboard.press('Escape');
  assert.equal(await talkState(page), 'off');
  await done(page);
});

test('talk: works from the keyboard alone: Enter types, Space held talks, Keep listening is a button', async () => {
  const page = await open(TALK_TOP); await recordTalk(page);
  await page.focus('.calm-talk__button'); await page.keyboard.press('Enter');
  await page.keyboard.down('Space'); await page.waitForTimeout(400); await page.keyboard.up('Space');
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  assert.deepEqual(await talkNames(page), ['tap', 'talkstart', 'talkend:release', 'listenstart']);
  await page.focus('.calm-talk__button'); await page.keyboard.press('Space');
  assert.equal((await talkNames(page)).at(-1), 'listenstop:person');
  assert.equal((await talkNames(page)).length, 5);
  await done(page);
});

test('talk: a mouse holds and cancels, locks only with Keep listening; touch in a top bar swipes down', async () => {
  const page = await open(TALK_TOP); await recordTalk(page);
  const b = await page.locator('.calm-talk__button').boundingBox(), x = b.x + 20, y = b.y + 20;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + 75); await page.waitForTimeout(400);
  assert.equal(await talkState(page), 'holding');
  await page.mouse.move(x, y + 90); assert.equal(await talkState(page), 'cancelling'); await page.mouse.up();
  await page.locator('.calm-talk-keep').click(); await page.locator('.calm-talk-keep').click();
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:away', 'listenstart', 'listenstop:person']);
  await done(page);
  const phone = await open(TALK_TOP, { mobile: true }); await recordTalk(phone);
  const f = await finger(phone);
  await f.down(); await f.move(0, 70); assert.equal(await talkState(phone), 'armed'); await f.up();
  assert.equal((await talkNames(phone)).at(-1), 'listenstart');
  await done(phone);
});

test('talk: starting, listening, a recognised command and every reason for off are shown and announced', async () => {
  const page = await open(TALK); await recordTalk(page);
  const note = page.locator('.calm-talk__note'), said = () => page.waitForTimeout(60).then(() => page.locator('.calm-sr-only[aria-live]').textContent());
  await page.locator('.calm-talk-keep').click();
  assert.match(await note.textContent(), /Not hearing you yet/); assert.match(await said(), /Starting/);
  await page.evaluate(() => Calm.talk('#t').listening()); assert.match(await said(), /^Listening/);
  await page.evaluate(() => Calm.talk('#t').recognised('Groceries <this> month'));
  assert.match(await note.textContent(), /Groceries <this> month/); assert.match(await said(), /Groceries/);
  assert.equal(await page.locator('.calm-talk__name').textContent(), 'Listening');
  await page.waitForTimeout(1600); assert.equal(await note.isVisible(), false); assert.equal(await talkState(page), 'listening');
  for (const [reason, words, action] of [['quiet', 'Off after 2 quiet minutes', 'Listen again'], ['hidden', 'Off while you were away', 'Listen again'], ['lost', 'Connection lost', 'Try again'], ['failed', 'Couldn’t start listening', 'Try again']]) {
    await page.evaluate((r) => { log.length = 0; Calm.talk('#t').stop(r); }, reason);
    assert.deepEqual(await talkNames(page), ['listenstop:' + reason]);
    assert.equal(await page.locator('.calm-talk__text').textContent(), words); assert.equal(await said(), words);
    assert.equal(await page.locator('.calm-talk__again').textContent(), action);
    await page.locator('.calm-talk__again').click();
    assert.equal((await talkNames(page)).at(-1), 'listenstart');
  }
  // The person stops while it is still starting: a late "I can hear" from the app must not turn it back on.
  await page.locator('.calm-talk__button').click();
  await page.evaluate(() => Calm.talk('#t').listening());
  assert.equal(await talkState(page), 'off');
  await done(page);
});

test('talk: 44px targets, centred at 320px, no sideways scroll', async () => {
  const page = await open(TALK, { mobile: true });
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 700 });
    await page.evaluate(() => Calm.talk('#t').stop('failed'));
    const r = await page.evaluate(() => { const b = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return { w: r.width, h: r.height, l: r.left, r: r.right, mid: r.left + r.width / 2 }; };
      return { button: b('.calm-talk__button'), keep: b('.calm-talk-keep'), again: b('.calm-talk__again'), note: b('.calm-talk__note'), all: b('.calm-bottomnav__item:last-child'), wide: document.documentElement.scrollWidth }; });
    for (const k of ['button', 'keep', 'again']) assert.ok(r[k].w >= 44 && r[k].h >= 43.9, k + ' ' + JSON.stringify(r[k]));
    assert.ok(Math.abs(r.button.mid - width / 2) < 1); assert.ok(r.button.r <= r.all.l + 1, 'the button is clear of All');
    assert.ok(r.note.l >= 0 && r.note.r <= width); assert.equal(r.wide, width);
  }
  await done(page);
});

test('talk: Keep listening leads the panel under an ask box, and choosing it closes the panel', async () => {
  const page = await open(`<header style="display:flex;gap:8px;padding:10px"><div class="calm-ask"><input id="ask" aria-label="Ask"><div class="calm-ask__panel"><button data-talk-keep="#t"></button><button id="recent">Groceries this month</button></div></div><div class="calm-talk" data-placement="top" id="t"></div></header>`);
  await recordTalk(page);
  const panel = page.locator('.calm-ask__panel'), keep = page.locator('.calm-talk-keep');
  assert.equal(await panel.isVisible(), false);
  await page.click('#ask'); assert.equal(await panel.isVisible(), true);
  await page.keyboard.press('Escape'); assert.equal(await panel.isVisible(), false);
  await page.click('#ask'); await keep.click();
  assert.deepEqual(await page.evaluate(() => log.map((l) => [l.n, l.by, l.inside])), [['listenstart', 'lock', 'click']]);
  assert.equal(await panel.isVisible(), false);
  await page.keyboard.press('Escape'); assert.equal((await talkNames(page)).at(-1), 'listenstop:person');
  await page.click('#ask'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  assert.equal((await talkNames(page)).at(-1), 'listenstart');
  await page.click('#ask'); assert.match(await keep.textContent(), /^Stop listening$/); await keep.click();
  assert.equal(await talkState(page), 'off');
  await page.evaluate(() => Calm.talk('#t', { lock: false })); await page.click('#ask'); assert.equal(await keep.isVisible(), false);
  await done(page);
});

test('talk: removed mid-hold or while listening, it says so before going quiet', async () => {
  const page = await open(TALK_TOP); await recordTalk(page);
  const run = (state, detach) => page.evaluate(([state, detach]) => {
    const host = document.createElement('div'); host.className = 'calm-talk'; document.body.append(host);
    const heard = [], t = Calm.talk(host, { keys: false });
    for (const n of ['talkcancel', 'talkend', 'tap', 'listenstart', 'listenstop']) host.addEventListener('calm:' + n, (e) => { heard.push(n + ':' + e.detail.reason); if (n === 'listenstop') t.lock(); });
    if (state === 'holding') host.querySelector('button').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7, isPrimary: true, pointerType: 'touch' }));
    else if (state !== 'idle') t.show(state);
    if (detach) host.remove(); // React takes the element off the page before its effects are cleaned up
    t.destroy(); t.destroy(); t.listening(); t.stop('failed'); t.update({ lock: false }); t.recognised('late'); // late answers change nothing
    const left = host.innerHTML + host.getAttributeNames().join(); host.remove();
    return [heard.join(), left];
  }, [state, detach]);
  for (const detach of [false, true]) {
    assert.deepEqual(await run('holding', detach), ['talkcancel:interrupted', 'class']);
    assert.deepEqual(await run('starting', detach), ['listenstop:removed', 'class']);
    assert.deepEqual(await run('listening', detach), ['listenstop:removed', 'class']);
    assert.deepEqual(await run('idle', detach), ['', 'class']); assert.deepEqual(await run('off', detach), ['', 'class']);
  }
  await page.keyboard.down('Space'); await page.waitForTimeout(400); await page.evaluate(() => { log.length = 0; Calm.talk('#t').destroy(); }); await page.keyboard.up('Space');
  assert.deepEqual(await talkNames(page), ['talkcancel:interrupted']);
  await done(page);
});

test('talk: in a top bar it is as tall as the field beside it, and never under 44px for a finger', async () => {
  const bar = '<header style="display:flex;gap:8px;padding:10px"><input class="calm-input" id="f"><button class="calm-btn" id="b">Go</button><div class="calm-talk" data-placement="top" id="t"></div></header>';
  for (const [mobile, density, want] of [[false, 'compact', 34], [false, 'comfortable', 44], [false, 'kiosk', 72], [true, 'compact', 44], [true, null, 44], [true, 'kiosk', 72]]) {
    const page = await open(bar, { mobile });
    const r = await page.evaluate((d) => {
      if (d) document.documentElement.setAttribute('data-density', d);
      const size = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.width, b.height]; };
      return { talk: size('#t'), button: size('.calm-talk__button'), other: size('#b')[1] };
    }, density);
    assert.deepEqual([r.talk, r.button], [[want, want], [want, want]], `${mobile ? 'touch' : 'mouse'} ${density}`);
    if (!mobile) assert.equal(r.other, want);
    await done(page);
  }
});

test('talk: in DOM a framework manages: attach by hand, remove cleanly, or draw it yourself', async () => {
  const page = await open(`<div data-calm-managed style="padding-top:90px"><div class="calm-talk" id="t"></div><div class="calm-talk" id="mine"><button class="calm-talk__button">Speak</button></div></div>`);
  await recordTalk(page);
  assert.equal(await page.locator('#t').innerHTML(), '');
  const r = await page.evaluate(() => {
    const t = document.getElementById('t'), a = Calm.talk(t), same = Calm.talk(t) === a, drew = !!t.querySelector('.calm-talk__disc');
    a.destroy(); const clean = t.outerHTML; const again = Calm.talk(t); again.destroy();
    const mine = document.getElementById('mine'); let view; mine.addEventListener('calm:talkstate', (e) => { view = e.detail; });
    Calm.talk(mine); return { same, drew, clean, view, html: mine.innerHTML };
  });
  assert.ok(r.same && r.drew); assert.equal(r.clean, '<div class="calm-talk" id="t"></div>');
  assert.equal(r.view.state, 'idle'); assert.equal(r.html, '<button class="calm-talk__button">Speak</button>');
  await page.locator('#mine button').click();
  assert.deepEqual(await talkNames(page), ['talkstart', 'talkcancel:tap', 'tap']);
  await page.keyboard.down('Space'); await page.keyboard.up('Space');
  assert.equal((await talkNames(page)).filter((n) => n === 'talkstart').length, 2, 'the removed one no longer hears Space');
  await done(page);
});

test('privacy: hidden by default, by text pattern and by attribute, and the page waits for it', async () => {
  const page = await open(MONEY_PAGE, { html: 'data-calm-privacy' });
  assert.equal(await page.locator('#a').textContent(), 'Safe to spend $••• · Up $••• · 12% · 8:34 am');
  assert.equal(await page.locator('#c').textContent(), '••• BTC and ••• USDT, back at 10 PM');
  assert.equal(await page.evaluate(() => Calm.privacy()), true);
  assert.equal(await page.evaluate(() => document.documentElement.hasAttribute('data-calm-private')), true);
  assert.equal(await page.locator('#s').getAttribute('role'), 'img');
  assert.equal(await page.locator('#s').getAttribute('aria-label'), 'Hidden');
  assert.equal(await page.locator('.calm-privacy').getAttribute('aria-label'), 'Show amounts');
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).visibility), 'visible');
  await done(page);
});

test('privacy: nothing shows before masking starts', async () => {
  // The same page with the script held back: CSS alone must keep the body blank.
  const file = path.join(tmp, 'blank.html');
  fs.writeFileSync(file, `<!doctype html><html data-calm-privacy><head><link rel="stylesheet" href="${dist}/calmness.css"></head><body><p>$9,999</p></body></html>`);
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await page.goto(pathToFileURL(file).href);
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).visibility), 'hidden');
  await ctx.close();
});

test('privacy: the eye shows and hides, masks text added or changed later, and remembers', async () => {
  const page = await open(MONEY_PAGE, { html: 'data-calm-privacy' });
  await page.evaluate(() => { window.flips = []; document.addEventListener('calm:private', (e) => flips.push(e.detail.private)); });
  await page.evaluate(() => { const p = document.createElement('p'); p.id = 'late'; p.textContent = 'Tooltip \u2212$45.00'; document.body.append(p); document.getElementById('a').firstChild.nodeValue = 'Now $10'; });
  await page.waitForFunction(() => document.getElementById('late').textContent === 'Tooltip $•••' && document.getElementById('a').textContent === 'Now $•••');
  await page.click('.calm-privacy');
  assert.equal(await page.locator('#a').textContent(), 'Now $10');
  assert.equal(await page.locator('#late').textContent(), 'Tooltip \u2212$45.00');
  assert.equal(await page.locator('#s').getAttribute('role'), null);
  assert.equal(await page.locator('.calm-privacy').getAttribute('aria-label'), 'Hide amounts');
  assert.deepEqual(await page.evaluate(() => flips), [false]);
  await page.reload(); await page.waitForFunction(() => window.Calm);
  assert.equal(await page.evaluate(() => Calm.privacy()), false, 'remembered after reload');
  assert.equal(await page.locator('#a').textContent(), 'Safe to spend $2,720 · Up $708 · 12% · 8:34 am');
  await page.evaluate(() => Calm.privacy(true));
  assert.equal(await page.locator('#a').textContent(), 'Safe to spend $••• · Up $••• · 12% · 8:34 am');
  await done(page);
});

test('privacy: data-calm-privacy="shown" starts shown; inputs show discs and chart numbers blur', async () => {
  const page = await open(MONEY_PAGE + '<div id="ch" data-calm-sensitive style="width:400px"></div>', { html: 'data-calm-privacy="shown"' });
  assert.equal(await page.evaluate(() => Calm.privacy()), false);
  assert.equal(await page.locator('#a').textContent(), 'Safe to spend $2,720 · Up $708 · 12% · 8:34 am');
  await page.evaluate(() => { Calm.chart('#ch', { type: 'bar', data: { labels: ['A', 'B'], series: [{ values: [1200, 900] }] }, options: { format: 'currency', horizontal: true, animate: false } }); Calm.privacy(true); });
  assert.equal(await page.locator('#i').evaluate((i) => getComputedStyle(i).webkitTextSecurity), 'disc');
  assert.match(await page.locator('#ch .calm-chart__hval').first().evaluate((t) => getComputedStyle(t).filter), /blur/);
  await done(page);
});

// ---------- Charts ----------
test('horizontal bars: a long label is shortened with an ellipsis, keeps its full name, and leaves a 16px gap', async () => {
  const page = await open('<div id="h" style="width:360px"></div>');
  await page.evaluate(() => Calm.chart('#h', { type: 'bar', data: { labels: ['Supermarkets and grocery stores near home', 'Rent'], series: [{ values: [500, 300] }] }, options: { horizontal: true, animate: false } }));
  const r = await page.evaluate(() => {
    const t = document.querySelector('#h .calm-chart__hlabel'), bar = document.querySelector('#h .calm-chart__track');
    return { text: [...t.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(''), title: t.querySelector('title')?.textContent,
      right: t.getBBox().x + t.getBBox().width, barX: +bar.getAttribute('x'), width: document.querySelector('#h svg').viewBox.baseVal.width || 360 };
  });
  assert.match(r.text, /…$/);
  assert.equal(r.title, 'Supermarkets and grocery stores near home');
  assert.ok(r.barX - r.right >= 12, `gap before the bar: ${r.barX - r.right}px`);
  assert.ok(r.barX <= r.width * 0.45 + 1, 'label column at most 45% of the width');
  await done(page);
});

test('types keep the chart declarations', () => {
  const dts = fs.readFileSync(path.join(root, 'packages/css/dist/calmness.d.ts'), 'utf8');
  for (const t of ['CalmChartType', 'CalmChartSeries', 'CalmChartFormat', 'CalmChartColor', 'CalmChartOptions', 'CalmCombo', 'privacy(on?: boolean)']) assert.ok(dts.includes(t), t);
});

// ---------- Wide screens ----------
const BOARD = `<main class="calm-content" data-width="full"><div class="calm-board">${Array.from({ length: 10 }, (_, i) =>
  `<div class="calm-card"><span>Tile ${i}</span><div class="sp" data-calm-chart="sparkline"><script type="application/json">{"data":{"values":[1,3,2,5,4,6]}}</script></div></div>`).join('')}</div></main>
  <div id="fixed" style="width:300px"></div>`;
async function atWidth(width, html = '') {
  const page = await open(BOARD, { html });
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(250);
  return page;
}

test('board: adds columns and grows its tiles and charts as the window widens', async () => {
  const seen = [];
  for (const w of [1280, 1720, 2576, 3440]) {
    const page = await atWidth(w);
    seen.push(await page.evaluate(() => ({
      cols: getComputedStyle(document.querySelector('.calm-board')).gridTemplateColumns.split(' ').length,
      tile: document.querySelector('.calm-card').getBoundingClientRect().width,
      spark: document.querySelector('.sp svg').getBoundingClientRect().height,
    })));
    await done(page);
  }
  assert.deepEqual(seen.map((s) => s.cols), [3, 4, 5, 6]);
  for (let i = 1; i < seen.length; i++) {
    assert.ok(seen[i].tile >= seen[i - 1].tile - 12, 'tiles never shrink much as the window widens');
    assert.ok(seen[i].spark > seen[i - 1].spark, 'charts in tiles grow');
  }
});

test('board: reading pages keep 1200px; an explicit chart height still wins', async () => {
  const page = await open('<main class="calm-content" id="m"><div class="calm-board"><div class="calm-card"><div id="c"></div></div></div></main>');
  await page.setViewportSize({ width: 2576, height: 900 });
  assert.equal(await page.evaluate(() => document.getElementById('m').getBoundingClientRect().width), 1200);
  await page.evaluate(() => Calm.chart('#c', { type: 'sparkline', data: { values: [1, 2, 3] }, options: { height: 40, animate: false } }));
  assert.equal(await page.evaluate(() => Math.round(document.querySelector('#c svg').getBoundingClientRect().height)), 40);
  await done(page);
});

test('wide screens: type and spacing grow a little past 2000px and 2600px, and can be turned off', async () => {
  const factor = async (w, html) => { const p = await atWidth(w, html); const f = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--calm-wide').trim() || '1'); await done(p); return f; };
  assert.equal(await factor(1720), '1');
  assert.equal(await factor(2200), '1.0625');
  assert.equal(await factor(3440), '1.125');
  assert.equal(await factor(3440, 'data-calm-wide="off"'), '1');
});

// ---------- patterns, glass and contrast ----------
const PATTERN_NAMES = ['wash', 'clouds', 'ridges', 'money', 'meadow', 'waves', 'ribbon', 'contours', 'startrails', 'seigaiha', 'dots'];
/** In the page: the luminance of any CSS colour, and the contrast of two. */
const COLOUR = `window.lum = (c) => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); const v = [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => { n /= 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
window.ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
window.ink = (name, el) => { const s = document.createElement('i'); s.style.color = 'var(--calm-' + name + ')'; (el || document.body).append(s); const c = getComputedStyle(s).color; s.remove(); return lum(c); };`;

test('patterns: the list, the attribute and a wrong name', async () => {
  const page = await open('<p>Hi</p>');
  const r = await page.evaluate(() => {
    const html = document.documentElement, out = { names: Calm.patterns.map((p) => p.name), labels: Calm.patterns.every((p) => p.label) };
    const box = () => document.querySelector('body > .calm-backdrop');
    out.painted = Calm.patterns.filter((p) => p.name !== 'wash').every((p) => { Calm.setPattern(p.name); return [...box().querySelectorAll('i, b, s')].some((e) => [null, '::before'].some((q) => { const c = getComputedStyle(e, q); return c.maskImage.includes('data:image/svg+xml') && +c.opacity > 0; })); });
    out.fixed = getComputedStyle(box()).position; out.one = document.querySelectorAll('.calm-backdrop').length; out.hidden = box().getAttribute('aria-hidden');
    Calm.setPattern('tartan'); out.wrong = html.hasAttribute('data-pattern') || !!box();
    Calm.setPattern('waves'); Calm.setPattern(null); out.off = html.hasAttribute('data-pattern') || !!box();
    return out;
  });
  assert.deepEqual(r.names, PATTERN_NAMES);
  assert.ok(r.labels && r.painted);
  assert.deepEqual([r.fixed, r.one, r.hidden, r.wrong, r.off], ['fixed', 1, 'true', false, false]);
  // written in the page, or changed by someone else's script
  await page.evaluate(() => { document.documentElement.dataset.pattern = 'ridges'; document.body.insertAdjacentHTML('beforeend', '<div class="calm-card" data-pattern="clouds" id="c">Hi</div>'); });
  await page.waitForFunction(() => document.querySelectorAll('body > .calm-backdrop > i').length === 4 && document.querySelectorAll('#c > .calm-backdrop > i').length === 3);
  await done(page);
});

test('patterns: muted text holds 4.5:1 on the page and on glass, for every pattern, app and theme', async () => {
  const page = await open('<div style="height:380px"></div><div class="calm-card" data-glass style="height:420px;width:60%"></div>');
  await page.evaluate(COLOUR);
  const worst = [];
  for (const theme of ['light', 'dark']) for (const app of ['calm', 'fintuition', 'sous', 'pip']) for (const name of PATTERN_NAMES) {
    await page.evaluate(([t, a, n]) => { const h = document.documentElement; h.dataset.theme = t; h.dataset.app = a; Calm.setPattern(n); }, [theme, app, name]);
    const shot = (await page.screenshot()).toString('base64');
    worst.push([await page.evaluate(async (b64) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data, L = (n) => { n /= 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; };
      let lo = 1, hi = 0; for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * L(d[i]) + 0.7152 * L(d[i + 1]) + 0.0722 * L(d[i + 2]); if (l < lo) lo = l; if (l > hi) hi = l; }
      const m = ink('ink-muted');
      return ratio(m, m < 0.3 ? lo : hi);
    }, shot), `${name} ${app} ${theme}`]);
  }
  const bad = worst.filter(([m]) => m < 4.5);
  assert.deepEqual(bad, []);
  await done(page);
});

test('fields have a 3:1 border and quiet text is 4.5:1, in both themes', async () => {
  const page = await open('<label class="calm-field"><span class="calm-field__control"><input aria-label="Name"></span></label><div class="calm-search" data-standalone></div>');
  await page.evaluate(COLOUR);
  for (const theme of ['light', 'dark']) {
    const r = await page.evaluate((t) => {
      document.documentElement.dataset.theme = t;
      document.querySelectorAll('.calm-field__control, .calm-search').forEach((e) => { e.style.transition = 'none'; });
      const on = ['page', 'surface-1'].map((n) => ink(n));
      const line = [...document.querySelectorAll('.calm-field__control, .calm-search')].flatMap((e) => on.map((b) => ratio(lum(getComputedStyle(e).borderTopColor), b)));
      return { line: Math.min(...line), faint: Math.min(...[...on, ink('surface-2')].map((b) => ratio(ink('ink-faint'), b))) };
    }, theme);
    assert.ok(r.line >= 3, `${theme} field border ${r.line}`);
    assert.ok(r.faint >= 4.5, `${theme} faint text ${r.faint}`);
    for (const app of ['calm', 'fintuition', 'sous', 'pip']) {
      const s = await page.evaluate((a) => { document.documentElement.dataset.app = a; return Math.min(...['focus', 'danger-ink'].flatMap((n) => ['page', 'surface-1', 'surface-2'].map((b) => ratio(ink(n), ink(b))))); }, app);
      assert.ok(s >= 3, `${theme} ${app} focus or error ${s}`);
    }
  }
  await done(page);
});

test('glass needs a pattern, and turns solid when people ask for more contrast', async () => {
  const page = await open('<div class="calm-card" data-glass>1</div><div class="calm-card">2</div>');
  const alpha = () => page.evaluate(() => [...document.querySelectorAll('.calm-card')].map((c) => { const m = getComputedStyle(c).backgroundColor.match(/\/ ([\d.]+)\)|rgba\(.*, ([\d.]+)\)/); return m ? +(m[1] || m[2]) : 1; }));
  assert.deepEqual(await alpha(), [1, 1]);
  await page.evaluate(() => Calm.setPattern('waves'));
  const [glass, solid] = await alpha();
  assert.ok(glass < 0.9 && glass > 0.4, `glass ${glass}`);
  assert.equal(solid, 1);
  await page.emulateMedia({ contrast: 'more' });
  assert.deepEqual(await alpha(), [1, 1]);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.calm-backdrop')).display), 'none');
  await done(page);
});

test('cards on the Pi have a clearer edge', async () => {
  const page = await open('<div class="calm-card">1</div><div data-density="kiosk"><div class="calm-card">2</div></div>', { html: 'data-theme="dark"' });
  await page.evaluate(COLOUR);
  const [normal, pi] = await page.evaluate(() => [...document.querySelectorAll('.calm-card')].map((c) => ratio(lum(getComputedStyle(c).borderTopColor), ink('page'))));
  assert.ok(pi > 2.5 && pi > normal * 1.5, `pi ${pi}, elsewhere ${normal}`);
  await done(page);
});

const MOVING = "document.getAnimations().filter((a) => /^calm-pattern/.test(a.animationName) && a.playState === 'running').length";
test('patterns move one way for ever, can be stopped in place, and never move with Reduce Motion', async () => {
  const page = await open('<p>Hi</p>');
  const r = await page.evaluate(() => Calm.patterns.map((p) => {
    Calm.setPattern(p.name);
    const a = document.getAnimations().filter((x) => /^calm-pattern/.test(x.animationName)), t = a.map((x) => x.effect.getTiming());
    return [p.name, a.length, a.every((x) => x.effect.getKeyframes().every((k) => Object.keys(k).every((n) => ['offset', 'computedOffset', 'easing', 'composite', 'transform'].includes(n)))),
      t.every((x) => x.iterations === Infinity && x.direction === 'normal') && (a.every((x) => x.effect.getKeyframes().every((k) => k.easing === 'linear') || /bend|press|flutter/.test(x.animationName))), Math.min(...a.filter((x) => /drift|turn|fall|bend/.test(x.animationName)).map((x) => x.effect.getTiming().duration)) >= 7000, document.documentElement.scrollWidth <= innerWidth];
  }));
  for (const [name, count, cheap, forever, slow, fits] of r) { assert.ok(count >= 1, name); assert.ok(cheap && forever && slow && fits, `${name} ${[cheap, forever, slow, fits]}`); }
  await page.evaluate(() => Calm.setPattern('clouds'));
  assert.equal(await page.evaluate(MOVING), 3);
  const where = () => page.evaluate(() => getComputedStyle(document.querySelector('.calm-backdrop i')).transform);
  await page.evaluate(() => Calm.setPatternMotion(false));
  const a = await where(); await page.waitForTimeout(120);
  assert.equal(await page.evaluate(MOVING), 0); assert.equal(await where(), a); assert.notEqual(a, 'none');
  await page.evaluate(() => Calm.setPatternMotion(true));
  assert.equal(await page.evaluate(MOVING), 3);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.evaluate(MOVING), 0);
  await done(page);
});

test('no pattern shows where it starts again', async () => {
  const page = await open('<p></p>');
  for (const name of PATTERN_NAMES) {
    const layers = await page.evaluate((n) => { Calm.setPattern(n); return document.getAnimations().filter((a) => /^calm-pattern/.test(a.animationName)).length; }, name);
    const pieces = name === 'money' || name === 'meadow'; // many small ones: a few stand for all
    for (let layer = 0; layer < (pieces ? 4 : layers); layer++) {
      const at = async (share) => { await page.evaluate(([l, s]) => document.getAnimations().filter((a) => /^calm-pattern/.test(a.animationName)).forEach((a, i) => { a.pause(); const t = a.effect.getTiming(); a.currentTime = t.delay + t.duration * (1 + (i === l ? s : 0)); /* the second round: the first may begin before zero */ }), [layer, share]); return (await page.screenshot()).toString('base64'); };
      const [a, mid, z] = [await at(0), await at(0.37), await at(0.9999999)];
      const diff = (x, y) => page.evaluate(async ([p, q]) => { const g = async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const t = c.getContext('2d'); t.drawImage(i, 0, 0); return t.getImageData(0, 0, c.width, c.height).data; }; const [m, n] = [await g(p), await g(q)]; let s = 0; for (let i = 0; i < m.length; i += 4) s += Math.abs(m[i] - n[i]); return s / (m.length / 4); }, [x, y]);
      const seam = await diff(a, z), moved = await diff(a, mid);
      if (!pieces) assert.ok(moved > 0.05, `${name} ${layer} moves (${moved})`);
      assert.ok(seam < Math.max(moved / 8, 0.002), `${name} ${layer} seam ${seam}, moved ${moved}`);
    }
  }
  await done(page);
});

test('pattern speed changes without a jump', async () => {
  const page = await open('<p>Hi</p>');
  const r = await page.evaluate(async () => {
    Calm.setPattern('waves');
    const slide = () => document.getAnimations().find((a) => a.animationName === 'calm-pattern-drift'), read = () => { const a = slide(), d = a.effect.getTiming().duration; return [d, (a.currentTime % d) / d]; };
    slide().currentTime = 15000; const before = read(); Calm.setPatternSpeed(3); const fast = read(); Calm.setPatternSpeed(1); const back = read();
    return { before, fast, back };
  });
  assert.equal(Math.round(r.before[0] / r.fast[0]), 3);
  assert.ok(Math.abs(r.fast[1] - r.before[1]) < 0.01, 'same place when it speeds up');
  assert.equal(r.back[0], r.before[0]);
  await done(page);
});

// ---------- 0.15 basics ----------
test('fields: the label is the name, the hint and error describe it, and an error marks it invalid', async () => {
  const page = await open('<label class="calm-field" id="f"><span class="calm-field__label">Due date</span><span class="calm-field__control"><input id="i"></span><span class="calm-field__hint">Day first.</span></label>');
  const read = () => page.evaluate(() => { const i = document.getElementById('i'), t = (a) => (i.getAttribute(a) || '').split(' ').filter(Boolean).map((x) => document.getElementById(x).textContent).join(' '); return [t('aria-labelledby'), t('aria-describedby'), i.getAttribute('aria-invalid')]; });
  assert.deepEqual(await read(), ['Due date', 'Day first.', null]);
  await page.evaluate(() => { const f = document.getElementById('f'); f.setAttribute('data-invalid', ''); f.insertAdjacentHTML('beforeend', '<span class="calm-field__error">February has 28 days.</span>'); });
  await page.waitForFunction(() => document.getElementById('i').getAttribute('aria-invalid') === 'true');
  assert.deepEqual(await read(), ['Due date', 'Day first. February has 28 days.', 'true']);
  assert.equal(await page.evaluate(() => document.querySelector('.calm-field__error').getAttribute('role')), 'alert');
  await page.evaluate(() => { const f = document.getElementById('f'); f.removeAttribute('data-invalid'); f.querySelector('.calm-field__error').remove(); });
  await page.waitForFunction(() => !document.getElementById('i').hasAttribute('aria-invalid'));
  assert.deepEqual(await read(), ['Due date', 'Day first.', null]);
  await done(page);
});

test('stepper: buttons, limits, typing and voice', async () => {
  const page = await open('<div class="calm-stepper" id="s"><input type="number" aria-label="Eggs" min="0" max="3" value="2"></div>');
  await page.evaluate(() => { window.seen = []; document.getElementById('s').addEventListener('calm:change', (e) => seen.push(e.detail.value)); });
  const more = page.getByRole('button', { name: 'More Eggs' }), less = page.getByRole('button', { name: 'Less Eggs' });
  await more.click(); assert.ok(await more.isDisabled());
  await less.click(); assert.ok(await more.isEnabled());
  await page.getByLabel('Eggs', { exact: true }).fill('99'); await page.keyboard.press('Tab');
  assert.equal(await page.getByLabel('Eggs', { exact: true }).inputValue(), '3');
  await page.evaluate(() => Calm.voice.run('less eggs'));
  assert.deepEqual(await page.evaluate(() => seen), [3, 2, 3, 2]);
  await done(page);
});

test('slider prints its value with the unit; a checkbox ticks by voice', async () => {
  const page = await open('<div class="calm-slider" data-suffix="%"><div class="calm-slider__head"><label for="d">Dimmer</label><span class="calm-slider__value"></span></div><input id="d" type="range" min="0" max="200" value="50"></div><label class="calm-check"><input type="checkbox" id="m">Milk</label>');
  const r = () => page.evaluate(() => { const i = document.getElementById('d'); return [document.querySelector('.calm-slider__value').textContent, i.getAttribute('aria-valuetext'), i.style.getPropertyValue('--_p')]; });
  assert.deepEqual(await r(), ['50%', '50%', '25%']);
  await page.focus('#d'); await page.keyboard.press('End');
  assert.deepEqual(await r(), ['200%', '200%', '100%']);
  await page.evaluate(() => Calm.voice.run('milk'));
  assert.ok(await page.isChecked('#m'));
  await done(page);
});

test('table: sorts from the keyboard, once per press', async () => {
  const page = await open('<table class="calm-table"><thead><tr><th data-sort="text">Name</th><th data-sort="number">Cost</th></tr></thead><tbody><tr><td>B</td><td>1</td></tr><tr><td>A</td><td>2</td></tr></tbody></table>');
  await page.evaluate(() => { window.n = 0; document.querySelector('table').addEventListener('calm:sort', () => n++); });
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  assert.deepEqual(await page.evaluate(() => [document.querySelector('td').textContent, document.querySelector('th').getAttribute('aria-sort'), n, document.activeElement.textContent.trim()]), ['A', 'ascending', 1, 'Name']);
  await done(page);
});

test('the All menu stays on screen at every phone width', async () => {
  for (const width of [360, 390, 430, 720]) {
    const page = await open('<div style="display:flex;justify-content:flex-end;padding:8px"><button class="calm-btn" popovertarget="m">All</button></div><div class="calm-menu" id="m" popover role="menu" data-pointed><a class="calm-menu__item" href="#a">A fairly long place name</a></div>');
    await page.setViewportSize({ width, height: 800 });
    await page.click('button'); await page.waitForTimeout(500);
    const r = await page.evaluate(() => { const b = document.getElementById('m').getBoundingClientRect(); return [b.left, innerWidth - b.right]; });
    assert.ok(r[0] >= 7.5 && r[1] >= 7.5, `${width}: ${r}`);
    await done(page);
  }
});

test('a switch that is off, and a good fall, can be read', async () => {
  const page = await open('<label class="calm-switch"><button class="calm-switch__track" aria-checked="false" aria-label="A"></button></label><span class="calm-stat__delta" data-dir="down" data-good="down">-8%</span>');
  await page.evaluate(COLOUR);
  for (const theme of ['light', 'dark']) {
    const r = await page.evaluate((t) => { document.documentElement.dataset.theme = t; const s = document.querySelector('.calm-switch__track'); return [ratio(ink('line-control'), ink('surface-1')), getComputedStyle(s).boxShadow.includes('inset'), lum(getComputedStyle(document.querySelector('.calm-stat__delta')).color) === ink('gain')]; }, theme);
    assert.ok(r[0] >= 3 && r[1] && r[2], `${theme} ${r}`);
  }
  await done(page);
});

test('on the Pi nothing is under 18px and controls are finger sized', async () => {
  const page = await open('<button class="calm-btn">Go</button><span class="calm-caption">a</span><span class="calm-label">b</span><div class="calm-tile"><span class="calm-tile__state">Off</span></div><nav class="calm-bottomnav"><button class="calm-bottomnav__item">Home</button></nav>', { html: 'data-density="kiosk"' });
  const r = await page.evaluate(() => [Math.min(...[...document.querySelectorAll('body *')].filter((e) => e.textContent.trim() && e.tagName !== 'SCRIPT').map((e) => parseFloat(getComputedStyle(e).fontSize))), document.querySelector('.calm-btn').offsetHeight, document.querySelector('.calm-bottomnav__item').offsetHeight]);
  assert.ok(r[0] >= 18 && r[1] >= 72 && r[2] >= 72, String(r));
  await done(page);
});

// ---------- 0.16: notices, forms, password, upload ----------
test('notice: an icon, a role, and it can be dismissed; the offline one follows the connection', async () => {
  const page = await open('<div class="calm-notice" data-tone="danger" id="n"><div class="calm-notice__text">Sync failed</div><button class="calm-btn" data-calm-dismiss>Dismiss</button></div><div class="calm-notice" data-tone="warning" data-calm-offline hidden id="o"><div class="calm-notice__text">Offline</div></div>');
  assert.deepEqual(await page.evaluate(() => [n.getAttribute('role'), !!n.querySelector('svg'), o.getAttribute('role'), o.hidden]), ['alert', true, 'status', true]);
  await page.context().setOffline(true); await page.waitForFunction(() => !document.getElementById('o').hidden);
  await page.context().setOffline(false); await page.waitForFunction(() => document.getElementById('o').hidden);
  await page.click('[data-calm-dismiss]'); assert.ok(await page.evaluate(() => n.hidden));
  await done(page);
});

const FORM = `<form class="calm-form" id="f">
  <label class="calm-field"><span class="calm-field__label">Name</span><span class="calm-field__control"><input name="name" required></span></label>
  <label class="calm-field"><span class="calm-field__label">Email <span class="calm-field__optional">(optional)</span></span><span class="calm-field__control"><input name="email" type="email"></span></label>
  <fieldset class="calm-checks"><legend>Remind me</legend><label class="calm-check"><input type="radio" name="when" value="day" required>On the day</label><label class="calm-check"><input type="radio" name="when" value="before">The day before</label></fieldset>
  <button class="calm-btn" id="go">Save</button><div class="calm-savebar"><span>Unsaved changes</span></div></form>`;
test('form: says what to fix once, clears as it is fixed, then hands over the values', async () => {
  const page = await open(FORM);
  await page.evaluate(() => { window.got = []; f.addEventListener('calm:submit', (e) => got.push(e.detail.values)); });
  assert.equal(await page.locator('[data-invalid]').count(), 0, 'nothing is wrong before the first try');
  await page.fill('[name=email]', 'nope'); await page.click('#go');
  assert.equal(await page.locator('.calm-form__summary strong').textContent(), '3 things to fix');
  assert.deepEqual(await page.locator('.calm-form__summary li').allTextContents(), ['Name: Enter the name.', 'Email: Check the email address, for example name@example.com.', 'Remind me: Choose one.']);
  assert.ok(await page.evaluate(() => document.activeElement.classList.contains('calm-form__summary')));
  await page.click('.calm-form__summary li button'); assert.equal(await page.evaluate(() => document.activeElement.name), 'name');
  await page.keyboard.type('Milk'); assert.equal(await page.locator('.calm-form__summary li').count(), 2);
  await page.fill('[name=email]', 'a@b.co'); await page.check('[value=day]');
  assert.equal(await page.locator('.calm-form__summary').count(), 0); assert.equal(await page.locator('.calm-field__error').count(), 0);
  await page.click('#go');
  assert.deepEqual(await page.evaluate(() => got), [{ name: 'Milk', email: 'a@b.co', when: 'day' }]);
  await page.evaluate(() => Calm.form('#f').errors({ email: 'That address is already used.' }));
  assert.equal(await page.locator('.calm-field__error').textContent(), 'That address is already used.');
  assert.equal(await page.evaluate(() => document.activeElement.name), 'email');
  await done(page);
});
test('form: unsaved changes show a bar, and saving or undoing them hides it', async () => {
  const page = await open(FORM), bar = page.locator('.calm-savebar');
  assert.ok(await bar.isHidden());
  await page.fill('[name=name]', 'A'); assert.ok(await bar.isVisible());
  await page.fill('[name=name]', ''); assert.ok(await bar.isHidden());
  await page.fill('[name=name]', 'A'); await page.evaluate(() => Calm.form('#f').saved()); assert.ok(await bar.isHidden());
  assert.equal(await page.evaluate(() => Calm.form('#f').dirty()), false);
  await done(page);
});
test('password: shown on request, and hidden again when sent', async () => {
  const page = await open('<form class="calm-form"><label class="calm-field"><span class="calm-field__label">Password</span><span class="calm-field__control"><input type="password" name="p" autocomplete="current-password" value="abc"></span></label><button class="calm-btn" id="go">Sign in</button></form>');
  const type = () => page.evaluate(() => document.querySelector('[name=p]').type);
  await page.getByRole('button', { name: 'Show password' }).click(); assert.equal(await type(), 'text');
  await page.click('#go'); assert.equal(await type(), 'password');
  assert.ok(await page.getByLabel('Password', { exact: true }).isVisible(), 'the button does not change the name of the field');
  await done(page);
});
test('upload: takes, lists and removes files; refuses the wrong type and size in words', async () => {
  const page = await open('<div class="calm-upload" id="u" data-max-mb="1"><label class="calm-upload__drop"><span class="calm-upload__title">Add receipts</span><input type="file" accept="image/*,.pdf" multiple></label></div>');
  await page.evaluate(() => { window.got = []; u.addEventListener('calm:change', (e) => got.push(e.detail.files.map((f) => f.name))); });
  const file = (name, mimeType, size = 2000) => ({ name, mimeType, buffer: Buffer.alloc(size) });
  await page.setInputFiles('input', [file('a.png', 'image/png'), file('b.pdf', 'application/pdf')]);
  assert.deepEqual(await page.locator('.calm-upload__name').allTextContents(), ['a.png', 'b.pdf']);
  await page.setInputFiles('input', [file('c.zip', 'application/zip')]);
  assert.match(await page.locator('.calm-field__error').textContent(), /c\.zip isn't a type this takes/);
  await page.setInputFiles('input', [file('d.png', 'image/png', 2e6)]);
  assert.match(await page.locator('.calm-field__error').textContent(), /d\.png is 2\.0 MB\. The limit is 1 MB/);
  await page.getByRole('button', { name: 'Remove a.png' }).click();
  assert.deepEqual(await page.evaluate(() => [got.at(-1), document.querySelector('input').files.length, document.activeElement.getAttribute('aria-label')]), [['b.pdf'], 1, 'Remove b.pdf']);
  await done(page);
});
