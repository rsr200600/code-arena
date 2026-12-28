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
let offset = 0;
const app = await createApp({
  db,
  quizClock: () => Date.now() + offset,
  chooseProblem: (rows) => rows.find((q) => q.id === 'js-sum'),
  judgeReady: liveJudge ? undefined : false,
});
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
const errors = [];
const snap = (p, name) =>
  p.screenshot({ animations: 'disabled', path: join(tmpdir(), 'arena-' + name + '.png') });
async function page(name, device) {
  const p = await browser.newPage({ ...device, deviceScaleFactor: 1 });
  p.setDefaultTimeout(11000);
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
  await guide.click('a[href="#quiz"]');
  assert.doesNotMatch(await guide.innerText('body'), /Judge0/);
  await guide.click('#recheck');
  await guide.waitForSelector('#service:has-text("Available in the editor")');
  if (liveJudge) assert.match(await guide.innerText('#service'), /Python, C, C\+\+, Java/);
  await guide.evaluate(async () =>
    Promise.all(
      [...document.images].map((el) => {
        el.loading = 'eager';
        return el.decode();
      }),
    ),
  );
  assert.equal(await guide.locator('figure img').count(), 5);
  await guide.close();
  await p.click('[data-action=auth-toggle]');
  await p.fill('#name', name);
  await p.fill('#handle', name);
  await p.fill('#email', name + '@example.test');
  await p.fill('#password', 'Browser-test-1234');
  await p.fill('#confirmPassword', 'mismatch');
  await p.click('#authForm button');
  await p.waitForSelector('.auth-error');
  await p.fill('#confirmPassword', 'Browser-test-1234');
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
  const seen = await a.evaluate(() => {
    const ids = [];
    for (let i = 0; i < 60; i++) {
      const sample = document.querySelector('.sample');
      ids.push(sample.dataset.problem);
      if (sample.dataset.problem !== 'py-sum') sample.querySelector('[data-action=sample-step]').click();
      if (document.querySelector('.hero .fighter')) throw Error('Unexpected player art');
      document.querySelector('.next-problem').click();
    }
    return ids;
  });
  assert.equal(new Set(seen).size, 60);
  await a.click('.next-problem');
  await a.click('.back-problem');
  await a.waitForSelector('sum-puzzle');
  await a.click('.avatar-button');
  await snap(a, 'roster');
  assert.equal(await a.locator('.lineup button').count(), 20);
  await a.fill('#profileForm input[name=name]', 'In progress');
  for (const id of ['jet', 'volt', 'tide', 'ember', 'echo', 'ronin', 'blaze', 'rush']) {
    await a.click('.lineup [data-value=' + id + ']');
    await a.waitForSelector('.showcase .model.' + id);
    if (id === 'jet') await snap(a, 'jet');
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
  await visit(a, 'dashboard');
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
  for (const w of [320, 375, 768, 900]) {
    await b.setViewportSize({ width: w, height: 700 });
    for (const id of ['dashboard', 'battles', 'analytics', 'challenges', 'leaderboard', 'profile'])
      await visit(b, id);
  }
  await b.setViewportSize(devices['Pixel 7'].viewport);
  await visit(b, 'battles');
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
  assert.equal(await a.locator('#createBattle select').count(), 0);
  await snap(a, 'battles');
  await a
    .locator('.duel-banner')
    .screenshot({ path: join(tmpdir(), 'arena-guide-duel.png'), animations: 'disabled' });
  const lookup = a.waitForResponse((r) => r.url().endsWith('/api/battles/current'));
  finishLookup();
  await (await lookup).finished();
  await a.click('#createBattle button');
  assert.match(await a.innerText('.battle-room'), /Waiting for your opponent/);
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
  await a
    .locator('.workspace')
    .screenshot({ path: join(tmpdir(), 'arena-guide-solve.png'), animations: 'disabled' });
  await a
    .locator('#trace')
    .screenshot({ path: join(tmpdir(), 'arena-guide-trace.png'), animations: 'disabled' });
  await a.click('#bonusTimer .clock-toggle');
  await a.waitForSelector('#practiceClock.hidden-time');
  await a.click('#bonusTimer .clock-toggle');
  await a.click('.prefs summary');
  await a.selectOption('[data-pref=font]', '18');
  assert.equal(await a.locator('.cm-scroller').evaluate((el) => getComputedStyle(el).fontSize), '18px');
  assert.equal(await b.locator('#tip details').count(), 0);
  await b.click('[data-action=run-examples]');
  await b.waitForSelector('.failure .learn a');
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
  await snap(a, 'ranks');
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
  await a.click('[data-frame="1"]');
  await a.selectOption('#traceRate', '5100');
  await a.locator('#trace').screenshot({ path: join(tmpdir(), 'arena-tree.png'), animations: 'disabled' });
  await a.locator('[data-action=quiz]:not([data-value="5 6"])').first().click();
  await a.waitForSelector('.quiz-options .wrong');
  await a.click('[data-action=quiz][data-value="5 6"]');
  await a.waitForSelector('.quiz-options .correct');
  await a.waitForSelector('.quiz-result:has-text("Substitute")');
  await a.locator('.quiz').screenshot({ path: join(tmpdir(), 'arena-practice.png'), animations: 'disabled' });
  await visit(a, 'missions');
  assert.match(await a.innerText('.mission-expanded'), /Join the arena/);
  await a.click('[data-action=mission][data-value=code]');
  await a.waitForSelector('.prefs');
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
  await a.click('.modal .primary');
  await visit(a, 'battles');
  await visit(b, 'battles');
  await b.click('#mobileToggle');
  await snap(b, 'drawer');
  await b.click('[data-page=battles]');
  await Promise.all([a.click('[data-duel=quiz]'), b.click('[data-duel=quiz]')]);
  await a
    .locator('.duel-banner')
    .screenshot({ path: join(tmpdir(), 'arena-guide-quiz.png'), animations: 'disabled' });
  await a.click('[data-duel=create]');
  await b.fill('#quizCode', await a.innerText('.battle-code'));
  await b.click('#quizJoin button');
  await a.waitForSelector('.answers button');
  await b.waitForSelector('.answers button');
  assert.equal(await a.innerText('.fight h2'), await b.innerText('.fight h2'));
  await b.click('[data-duel=clock]');
  await b.waitForSelector('.dial.hidden-time');
  await b.click('[data-duel=clock]');
  await b.click('[data-duel=audio]');
  await b.click('[data-duel=audio]');
  await snap(a, 'quiz');
  await snap(b, 'phone-quiz');
  const key = JSON.parse((await db.get('SELECT state FROM quiz_matches')).state).cards[0].key;
  await a.locator('.answers button').nth(key).click();
  await b.waitForSelector('.contender:has-text("Locked in")');
  await b
    .locator('.answers button')
    .nth((key + 1) % 4)
    .click();
  await Promise.all([a.waitForSelector('.pick-row.right'), b.waitForSelector('.pick-row.miss')]);
  assert.match(await b.innerText('.pick-row:first-child'), /Your answer/);
  assert.match(await b.innerText('.pick-row:nth-child(2)'), /Opponent/);
  assert.equal(await a.innerText('.pick-row.key b'), await b.innerText('.pick-row.key b'));
  assert.equal(await a.innerText('.pick-row:first-child b'), await b.innerText('.pick-row:nth-child(2) b'));
  await snap(b, 'phone-reveal');
  await snap(a, 'reveal');
  await a
    .locator('.fight')
    .screenshot({ path: join(tmpdir(), 'arena-guide-result.png'), animations: 'disabled' });
  assert.deepEqual(await b.locator('.contender strong').allInnerTexts(), ['-15', '15']);
  await a.waitForSelector('.round-meta:has-text("2 / 15")');
  offset = 15 * 38000 + 5000;
  await Promise.all([a.waitForSelector('.fight details'), b.waitForSelector('.fight details')]);
  assert.equal(await a.locator('.fight details').count(), 15);
  assert.match(await a.innerText('.fight'), /Victory/);
  await b.click('[data-duel=ranks]');
  await b.waitForSelector('.standing.podium-card');
  await snap(b, 'quiz-board');
  await visit(a, 'analytics');
  await snap(a, 'progress');
  await visit(b, 'battles');
  await b.click('[data-duel=reset]');
  await b.click('[data-duel=quick]');
  await b.waitForSelector('.fight:has-text("Searching for a rival")');
  offset += 12000;
  await b.waitForSelector('.contender:has-text("Circuit Bot")');
  await b.reload();
  await b.waitForSelector('.answers button');
  assert.match(await b.innerText('.fight'), /Circuit Bot/);
  await b.setViewportSize({ width: 320, height: 640 });
  assert.ok(await b.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await snap(b, 'small-quiz');
  offset += 15 * 38000 + 5000;
  await b.waitForSelector('.fight details');
  if (liveJudge) {
    await visit(a, 'challenges');
    await a.selectOption('#topic', 'Arithmetic');
    await a.click('[data-value=js-sum]');
    for (const [lang, program] of Object.entries(programs)) {
      await a.selectOption('#language', lang);
      assert.equal(await a.isEnabled('[data-action=run-examples]'), true, lang + ' disabled');
      await a.locator('.cm-content').focus();
      await a.keyboard.press('Control+a');
      await a.keyboard.insertText(program);
      await a.waitForFunction((source) => document.querySelector('#codeEditor').value === source, program);
      const run = a.waitForResponse((r) => r.url().endsWith('/api/run'), { timeout: 90000 });
      await a.click('[data-action=run-examples]');
      const preview = await (await run).json();
      assert.equal(preview.status, 'Accepted', lang + ': ' + JSON.stringify(preview));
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
