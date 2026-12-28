import { programs } from '../../judge/programs.mjs';
import { chromium, devices } from 'playwright';
import { createApp } from '../server.mjs';
import { openDatabase } from '../db.mjs';
import { strict as assert } from 'node:assert';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const host = process.env.TEST_HOST || '127.0.0.1';
const db = await openDatabase({ url: '', sqlitePath: ':memory:' });
const liveJudge = process.argv.includes('--judge');
const app = await createApp({ db, judgeReady: liveJudge ? undefined : false });
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
const errors = [];
const snap = (p, name) =>
  p.screenshot({ animations: 'disabled', path: join(tmpdir(), 'arena-' + name + '.png') });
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
  const [guide] = await Promise.all([p.waitForEvent('popup'), p.click('.auth-card .guide-link')]);
  await guide.waitForSelector('#service:has-text("Available in the editor")');
  assert.equal(await guide.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  await snap(guide, name + '-guide');
  await guide.click('a[href="#judge"]');
  await guide.click('details summary');
  await guide.getByText('npm run judge:check', { exact: true }).waitFor();
  assert.equal(await guide.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  await guide.click('#recheck');
  await guide.waitForSelector('#service:has-text("Available in the editor")');
  if (liveJudge) assert.match(await guide.innerText('#service'), /Python, C, C\+\+, Java/);
  await guide.close();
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
  await p.waitForSelector('#appShell:not([hidden])');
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
  const pair = a.locator('sum-puzzle button');
  assert.equal(await a.locator('.hero .fighter').count(), 0);
  await pair.nth(2).click();
  await pair.nth(3).click();
  assert.match(await a.innerText('.pair-result'), /Try again/);
  await pair.nth(1).click();
  await pair.nth(0).click();
  assert.match(await a.innerText('.pair-result'), /Indices 0 and 1/);
  const seen = new Set();
  for (let i = 0; i < 20; i++) {
    const id = await a.getAttribute('.sample', 'data-problem');
    seen.add(id);
    if (id !== 'py-sum') await a.click('[data-action=sample-step]');
    assert.equal(await a.locator('.hero .fighter').count(), 0);
    await a.click('.next-problem');
  }
  assert.equal(seen.size, 20);
  await a.click('.next-problem');
  await a.click('.back-problem');
  await a.waitForSelector('sum-puzzle');
  await a.click('.avatar-button');
  await snap(a, 'roster');
  assert.equal(await a.locator('.lineup button').count(), 8);
  await a.fill('#profileForm input[name=name]', 'In progress');
  for (const id of ['volt', 'tide', 'ember', 'echo', 'ronin', 'blaze', 'rush']) {
    await a.click('.lineup [data-value=' + id + ']');
    await a.waitForSelector('.showcase .model.' + id);
    if (id === 'echo') {
      await snap(a, 'echo-roster');
      await a.click('[data-action=equip]');
      await a.waitForSelector('.avatar.mini.echo');
    }
  }
  assert.equal(await a.inputValue('#profileForm input[name=name]'), 'In progress');
  await a.click('[data-action=equip][data-value=rush]');
  await a.waitForSelector('.avatar.mini.rush');
  await a.reload();
  await a.waitForSelector('.avatar.mini.rush');
  assert.equal(await a.locator('.hero .fighter').count(), 0);
  await snap(a, 'rush');
  await visit(b, 'profile');
  await b.click('.lineup [data-value=frost]');
  await snap(b, 'mobile-roster');
  await b.click('[data-action=equip][data-value=frost]');
  await b.waitForSelector('.avatar.mini.frost');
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
  await a.waitForSelector('.versus .face.frost');
  await a.waitForSelector('.versus .face.rush');
  await snap(a, 'versus');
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
  await visit(a, 'battles');
  await visit(b, 'battles');
  await Promise.all([a.click('[data-action=quick-match]'), b.click('[data-action=quick-match]')]);
  await Promise.all([a.waitForSelector('.timer#roomTimer'), b.waitForSelector('.timer#roomTimer')]);
  const problem = '.battle-room [data-action=open-challenge]';
  assert.equal(await a.getAttribute(problem, 'data-value'), await b.getAttribute(problem, 'data-value'));
  await snap(b, 'phone-match');
  assert.equal(await b.locator('.invite').count(), 0);
  b.once('dialog', (dialog) => dialog.accept());
  await b.click('[data-action=leave-room]');
  await a.waitForSelector('.modal');
  assert.match(await a.innerText('.modal'), /nova won/i);
  if (liveJudge) {
    await a.click('.modal .primary');
    await visit(a, 'challenges');
    await a.selectOption('#topic', 'Arithmetic');
    await a.click('[data-value=js-sum]');
    for (const [lang, program] of Object.entries(programs)) {
      await a.selectOption('#language', lang);
      assert.equal(await a.isEnabled('[data-action=run-examples]'), true, lang + ' disabled');
      await a.locator('.cm-content').focus();
      await a.keyboard.press('Control+a');
      await a.keyboard.insertText(program);
      const run = a.waitForResponse((r) => r.url().endsWith('/api/run'), { timeout: 90000 });
      await a.click('[data-action=run-examples]');
      const preview = await (await run).json();
      assert.equal(preview.status, 'Accepted', lang + ': ' + (preview.status || preview.error));
      await a.waitForSelector('.result-panel.success');
      assert.equal(preview.examples[0].output.trim(), '5');
      console.log(lang, 'passed in the desktop editor');
    }
  }
  assert.deepEqual(errors, []);
  console.log('Desktop and phone browser sessions passed via ' + host);
} finally {
  await browser.close();
  await app.close();
  await db.close();
}
