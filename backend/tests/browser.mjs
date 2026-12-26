import { chromium, devices } from 'playwright';
import { createApp } from '../server.mjs';
import { openDatabase } from '../db.mjs';
import { strict as assert } from 'node:assert';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const host = process.env.TEST_HOST || '127.0.0.1';
const db = await openDatabase({ url: '', sqlitePath: ':memory:' });
const app = await createApp({ db, judgeReady: false });
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
const errors = [];
const snap = (p, name) => p.screenshot({ path: join(tmpdir(), 'arena-' + name + '.png') });
async function page(name, device) {
  const p = await browser.newPage({ ...device, deviceScaleFactor: 1 });
  p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await p.goto('http://' + host + ':' + app.server.address().port);
  await p.waitForSelector('#authForm');
  await snap(p, name + '-auth');
  await p.click('[data-action=auth-toggle]');
  await p.fill('#name', name);
  await p.fill('#handle', name);
  await p.fill('#email', name + '@example.test');
  await p.fill('#password', 'Browser-test-1234');
  await p.click('#authForm button');
  await p.waitForSelector('.hero');
  await snap(p, name);
  await p.selectOption('#quickRanks', 'typescript');
  await p.getByText('Your TypeScript rank', { exact: true }).waitFor();
  return p;
}
async function visit(p, id) {
  if (await p.isVisible('#mobileToggle')) await p.click('#mobileToggle');
  await p.click('[data-page=' + id + ']');
  await p.waitForFunction((id) => document.querySelector('.nav-item.active')?.dataset.page === id, id);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, id + ' overflow ' + overflow);
}
try {
  await new Promise((ok, fail) => app.server.once('error', fail).listen(0, host, ok));
  const a = await page('Nova', { viewport: { width: 1366, height: 850 } });
  const b = await page('Echo', devices['Pixel 7']);
  for (const id of [
    'challenges',
    'achievements',
    'missions',
    'profile',
    'settings',
    'analytics',
    'leaderboard',
    'battles',
  ])
    await visit(b, id);
  await a.click('.lang-card[data-value=javascript]');
  await a.click('[data-value=py-sum]');
  assert.equal(await a.inputValue('#language'), 'javascript');
  await visit(a, 'dashboard');
  await a.click('[data-action=open-language][data-value=all]');
  await a.selectOption('#difficulty', 'Hard');
  assert.ok((await a.locator('.challenge-card').count()) > 0);
  assert.equal(await a.locator('.challenge-card .difficulty:not(.hard)').count(), 0);
  await a.selectOption('#difficulty', 'All');
  // Simulate a slow empty room lookup arriving after the host picks a problem.
  let finishLookup;
  const holdLookup = new Promise((resolve) => {
    finishLookup = resolve;
  });
  await a.route(
    '**/api/battles/current',
    async (route) => {
      const response = await route.fetch();
      await holdLookup;
      await route.fulfill({ response });
    },
    { times: 1 },
  );
  await visit(a, 'battles');
  await a.selectOption('#createBattle select', 'js-sum');
  await snap(a, 'battles');
  const lookup = a.waitForResponse((r) => r.url().endsWith('/api/battles/current'));
  finishLookup();
  await (await lookup).finished();
  await a.click('#createBattle button');
  assert.match(await a.innerText('.battle-room'), /Sum of two numbers/);
  const code = await a.innerText('.battle-code');
  await b.goto(await a.inputValue('.invite'));
  assert.equal(await b.inputValue('#joinBattle input'), code);
  await b.click('#joinBattle button');
  await b.click('[data-action=open-challenge]');
  await a.waitForSelector('#roomTimer');
  await a.reload();
  await a.waitForSelector('#topSprint');
  await a.click('#topSprint');
  await a.click('[data-action=open-challenge]');
  assert.equal(await a.innerText('.page-head h1'), 'Sum of two numbers');
  await snap(a, 'workspace');
  assert.equal(await b.innerText('.page-head h1'), 'Sum of two numbers');
  await b.selectOption('#language', 'typescript');
  const source =
    'const nums: number[] = input.trim().split(/\\s+/).map(Number); console.log(nums[0]+nums[1]);';
  await b.locator('.cm-content').focus();
  await b.keyboard.press('Control+a');
  await b.keyboard.insertText(source);
  await b.click('[data-action=save-draft]');
  await b.getByText('Draft saved.', { exact: true }).waitFor();
  await b.click('#customCheck');
  await b.fill('#stdin', '8 9');
  await b.click('[data-action=run-examples]');
  await b.getByText('17', { exact: true }).waitFor();
  const submitted = b.waitForResponse((response) => response.url().endsWith('/api/submissions'));
  await b.click('[data-action=submit-code]');
  const result = await (await submitted).json();
  assert.equal(result.status, 'Accepted', JSON.stringify(result));
  await b.waitForSelector('.result-panel.success');
  await b.waitForSelector('#trace .cell.lit');
  await snap(b, 'lesson');
  await a.waitForSelector('.modal');
  assert.match(await a.innerText('.modal'), /echo won/i);
  await a.click('.modal .primary');
  await a.waitForSelector('.podium-card');
  assert.match(await a.innerText('.podium-card'), /echo/i);
  await a.click('[data-value=duels]');
  await a.locator('.podium-card').filter({ hasText: '1 win' }).waitFor();
  assert.match(await a.innerText('.podium-card'), /echo\s+1 win/i);
  await b.click('[data-action=close-modal]');
  await b.click('.solution summary');
  assert.match(await b.innerText('.solution pre'), /const solve/);
  await b.locator('[data-action=play]').click();
  await b.reload();
  await visit(b, 'challenges');
  await b.click('[data-value=js-sum]');
  assert.equal(await b.inputValue('#codeEditor'), source);
  assert.equal(await b.inputValue('#language'), 'typescript');
  await visit(a, 'battles');
  await a.click('#createBattle button');
  await a.click('[data-action=leave-room]');
  await a.waitForSelector('#createBattle');
  await a.click('[data-action=duel-ranks]');
  await a.locator('.podium-card').filter({ hasText: '1 win' }).waitFor();
  await visit(a, 'challenges');
  await a.selectOption('#topic', 'Binary trees');
  assert.equal(await a.locator('.challenge-card').count(), 1);
  await a.click('.challenge-card button');
  await a.click('[data-action=next]');
  assert.match(await a.innerText('.trace-stage'), /depth 1/);
  assert.equal(await a.locator('.network .current text').textContent(), '9');
  await a.click('[data-action=prev]');
  await a.click('[data-action=quiz][data-value="5 6"]');
  await a.waitForSelector('.quiz-options .correct');
  await visit(a, 'missions');
  assert.match(await a.innerText('.mission-expanded'), /1 of 3 completed/);
  await a.click('[data-action=mission][data-value=globe]');
  assert.equal(await a.inputValue('#language'), 'typescript');
  assert.equal(await a.locator('.quiz-options button:enabled').count(), 4);
  await visit(b, 'missions');
  assert.match(await b.innerText('.mission-expanded'), /1 of 1 completed/);
  await visit(b, 'achievements');
  assert.match(await b.innerText('.achievements-grid'), /Unlocked/);
  assert.deepEqual(errors, []);
  console.log('Desktop and phone browser sessions passed via ' + host);
} finally {
  await browser.close();
  await app.close();
  await db.close();
}
