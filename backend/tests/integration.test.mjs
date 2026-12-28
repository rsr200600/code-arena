import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../db.mjs';
import { createApp } from '../server.mjs';

test('accounts, real persisted practice, rankings, drafts, and private battles', async (t) => {
  const db = await openDatabase({ url: '', sqlitePath: ':memory:' });
  // Test double only: never executes source code. Production uses Judge0.
  let lastRun;
  const judge = async ({ source, tests, showOutput }) => {
    lastRun = { tests, showOutput };
    return {
      status: source === 'test-valid' ? 'Accepted' : 'Wrong Answer',
      passed: source === 'test-valid' ? tests.length : 0,
      total: tests.length,
      elapsedMs: 12,
      memoryKb: 1024,
      details: 'Integration test stub',
      ...(showOutput ? { examples: tests.map((t) => ({ ...t, output: '0 1', diagnostic: '' })) } : {}),
    };
  };
  const app = await createApp({
    db,
    judge,
    chooseProblem: (rows) => rows.find((q) => q.id === 'c-prime'),
    judgeReady: true,
  });
  await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => {
    await app.close();
    await db.close();
  });
  const base = 'http://127.0.0.1:' + app.server.address().port;
  async function request(path, method = 'GET', body, cookie) {
    const headers = {};
    if (cookie) headers.Cookie = cookie;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(base + '/api' + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return {
      status: res.status,
      data: await res.json(),
      cookie: res.headers.get('set-cookie')?.split(';')[0],
    };
  }
  const register = (name, handle, email) =>
    request('/auth/register', 'POST', { name, handle, email, password: 'TestPass_123' });
  assert.equal((await request('/bootstrap')).status, 401);
  assert.equal((await request('/health')).data.database, 'sqlite');
  const a = await register('Rohit', 'rohit', 'rohit@example.test'),
    b = await register('Other', 'other', 'other@example.test');
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.ok(a.cookie);
  assert.equal((await request('/fighter', 'PUT', { fighter: 'bogus' }, a.cookie)).status, 400);
  assert.equal((await request('/fighter', 'PUT', { fighter: 'rush' }, a.cookie)).status, 200);
  assert.equal((await request('/fighter', 'PUT', { fighter: 'frost' }, b.cookie)).status, 200);
  assert.equal(a.data.user.role, 'player');
  assert.equal((await register('Again', 'rohit', 'x@example.test')).status, 409);
  const login = await request('/auth/login', 'POST', {
    email: 'rohit@example.test',
    password: 'TestPass_123',
  });
  assert.equal(login.status, 200);
  const bad = await request('/auth/login', 'POST', { email: 'rohit@example.test', password: 'wrong' });
  assert.equal(bad.status, 401);
  let boot = (await request('/bootstrap', 'GET', undefined, a.cookie)).data;
  assert.equal(boot.user.fighter, 'rush');
  assert.equal(boot.questions.length, 60);
  assert.ok(boot.questions.every((q) => !('hint' in q)));
  assert.equal(
    (
      await request('/auth/register', 'POST', {
        name: 'Weak',
        handle: 'weak',
        email: 'weak@example.test',
        password: 'abcdefgh',
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await request('/auth/register', 'POST', {
        name: 'Weak',
        handle: 'weak',
        email: 'weak@example.test',
        password: '12345678',
      })
    ).status,
    400,
  );
  assert.equal((await request('/clock', 'POST', { id: 'py-sum' }, a.cookie)).data.hint, undefined);
  assert.ok(boot.questions.every((q) => !q.checkResult));
  assert.equal(boot.stats.solved, 0);
  assert.ok(boot.questions.every((q) => !q.solution));
  assert.ok(boot.questions.some((q) => q.language === 'javascript'));
  assert.ok(boot.questions.some((q) => q.language === 'java'));
  assert.equal((await request('/leaderboard?language=java', 'GET', undefined, a.cookie)).status, 200);
  // Existing databases may still contain placeholder rows; they must not be playable.
  await db.run(
    "INSERT INTO questions SELECT 'py-generated-1',language,title,difficulty,topic,description,input_format,output_format,starter,hint,quiz_question,quiz_options,quiz_answer,xp,created_at FROM questions WHERE id='py-sum'",
  );
  assert.equal(
    (await request('/bootstrap', 'GET', undefined, a.cookie)).data.questions.some(
      (q) => q.id === 'py-generated-1',
    ),
    false,
  );
  assert.equal(
    (await request('/quiz', 'POST', { questionId: 'py-generated-1', answer: '0 1' }, a.cookie)).status,
    400,
  );
  assert.equal((await request('/battles', 'POST', { questionId: 'py-generated-1' }, a.cookie)).status, 400);
  assert.equal(boot.questions.find((q) => q.id === 'py-sum').examples.length, 2);
  assert.equal('quiz_answer' in boot.questions[0], false);
  assert.equal(
    (await request('/quiz', 'POST', { questionId: 'py-sum', answer: 'wrong' }, a.cookie)).data.correct,
    false,
  );
  assert.equal(
    (await request('/quiz', 'POST', { questionId: 'py-sum', answer: '0 1' }, a.cookie)).data.awarded,
    20,
  );
  assert.equal(
    (await request('/quiz', 'POST', { questionId: 'py-sum', answer: '0 1' }, a.cookie)).data.awarded,
    0,
  );
  assert.equal(
    (await request('/drafts', 'PUT', { questionId: 'py-sum', source: 'my draft' }, a.cookie)).status,
    200,
  );
  boot = (await request('/bootstrap', 'GET', undefined, a.cookie)).data;
  assert.equal(boot.stats.practiceXP, 20);
  assert.equal(boot.questions.find((q) => q.id === 'py-sum').checkResult.answer, '0 1');
  assert.equal(boot.stats.missions.checks, 1);
  // Simulate a returning player who already earned XP yesterday.
  const yesterday = Date.now() - 86400000;
  await db.run('UPDATE quiz_attempts SET answered_at=? WHERE user_id=?', [yesterday, a.data.user.id]);
  await db.run('UPDATE daily_checks SET day=?,answered_at=? WHERE user_id=?', [
    new Date(yesterday).toISOString().slice(0, 10),
    yesterday,
    a.data.user.id,
  ]);
  assert.equal((await request('/bootstrap', 'GET', undefined, a.cookie)).data.stats.missions.checks, 0);
  const retry = await request(
    '/quiz',
    'POST',
    { questionId: 'py-sum', answer: '0 1', language: 'typescript' },
    a.cookie,
  );
  assert.equal(retry.data.awarded, 0);
  const returning = (await request('/bootstrap', 'GET', undefined, a.cookie)).data.stats;
  assert.equal(returning.missions.checks, 1);
  assert.equal(returning.streak, 2);
  assert.deepEqual(returning.languagesToday, ['typescript']);
  assert.equal(boot.stats.xp, 0);
  assert.equal(boot.stats.missions.draft, 1);
  assert.equal(boot.stats.drafts['py-sum'], 'my draft');
  assert.equal(
    (await request('/bootstrap', 'GET', undefined, b.cookie)).data.stats.drafts['py-sum'],
    undefined,
  );
  const preview = await request('/run', 'POST', { questionId: 'py-sum', source: 'test-valid' }, a.cookie);
  assert.equal(preview.status, 200);
  assert.equal(preview.data.examples.length, 2);
  assert.equal(lastRun.tests.length, 2);
  assert.equal(lastRun.showOutput, true);
  assert.equal((await request('/bootstrap', 'GET', undefined, a.cookie)).data.stats.solved, 0);
  assert.equal(
    (await request('/run', 'POST', { questionId: 'py-generated-1', source: 'test-valid' }, a.cookie)).status,
    400,
  );
  const wrong = await request('/submissions', 'POST', { questionId: 'py-sum', source: 'bad' }, a.cookie);
  assert.equal(wrong.data.status, 'Wrong Answer');
  assert.equal(wrong.data.awarded, 0);
  const solved = await request(
    '/submissions',
    'POST',
    { questionId: 'py-sum', source: 'test-valid' },
    a.cookie,
  );
  assert.equal(solved.data.status, 'Accepted');
  assert.equal(solved.data.awarded, 20);
  assert.equal(solved.data.bonus, 15);
  assert.match(
    (await request('/bootstrap', 'GET', undefined, a.cookie)).data.questions.find((q) => q.id === 'py-sum')
      .solution,
    /const solve/,
  );
  const duplicate = await request(
    '/submissions',
    'POST',
    { questionId: 'py-sum', source: 'test-valid' },
    a.cookie,
  );
  assert.equal(duplicate.data.awarded, 0);
  const rankings = await request('/leaderboard?language=python&period=week', 'GET', undefined, a.cookie);
  assert.equal(rankings.data.players[0].id, a.data.user.id);
  assert.equal(rankings.data.players[0].solved, 1);
  assert.equal(rankings.data.players[0].fighter, 'rush');
  assert.deepEqual((await request('/leaderboard?language=c', 'GET', undefined, a.cookie)).data.players, []);
  assert.equal(
    rankings.data.players.some((p) => p.id === b.data.user.id),
    false,
  );
  let room = (await request('/battles', 'POST', {}, a.cookie)).data.room;
  assert.equal(room.status, 'waiting');
  const queue = async (cookie) => (await request('/battles/quick', 'POST', {}, cookie)).data.room;
  const isolated = await queue(b.cookie);
  assert.equal(isolated.status, 'waiting');
  assert.notEqual(isolated.id, room.id);
  assert.equal(isolated.quick, true);
  assert.equal((await queue(b.cookie)).id, isolated.id);
  assert.equal((await request('/battles/join', 'POST', { code: isolated.code }, a.cookie)).status, 404);
  assert.equal((await request('/battles/' + isolated.id, 'GET', undefined, a.cookie)).status, 403);
  await db.run('UPDATE battles SET created_at=? WHERE id=?', [Date.now() - 61000, isolated.id]);
  assert.equal(
    (await request('/battles/' + isolated.id, 'GET', undefined, b.cookie)).data.room.status,
    'expired',
  );
  room = (await request('/battles/join', 'POST', { code: room.code }, b.cookie)).data.room;
  assert.equal(room.status, 'active');
  const battle = await request(
    '/submissions',
    'POST',
    { questionId: 'c-prime', source: 'test-valid', battleId: room.id },
    b.cookie,
  );
  assert.equal(battle.data.awarded, 20);
  const ended = (await request('/battles/' + room.id, 'GET', undefined, a.cookie)).data.room;
  assert.equal(ended.winner_id, b.data.user.id);
  assert.equal(ended.status, 'finished');
  assert.equal(
    (await request('/duels?period=week', 'GET', undefined, a.cookie)).data.players[0].id,
    b.data.user.id,
  );
  const rematch = (await request('/battles', 'POST', {}, b.cookie)).data.room;
  await request('/battles/join', 'POST', { code: rematch.code }, a.cookie);
  const forfeited = (await request('/battles/' + rematch.id + '/leave', 'POST', {}, a.cookie)).data.room;
  assert.equal(forfeited.winner_id, b.data.user.id);
  assert.equal((await request('/duels', 'GET', undefined, b.cookie)).data.players[0].wins, 2);
  assert.equal((await request('/duels', 'GET', undefined, b.cookie)).data.players[0].fighter, 'frost');
  const [left, right] = await Promise.all([queue(a.cookie), queue(b.cookie)]);
  assert.equal(left.id, right.id);
  const active = (await request('/battles/current', 'GET', undefined, b.cookie)).data.room;
  assert.equal(active.status, 'active');
  assert.deepEqual(active.players.map((p) => p.fighter).sort(), ['frost', 'rush']);
  assert.ok(active.players.every((p) => !('email' in p)));
  assert.equal((await queue(b.cookie)).id, active.id);
  await request('/battles/' + active.id + '/leave', 'POST', {}, a.cookie);
  const solo = await queue(a.cookie);
  await db.run('UPDATE battles SET created_at=? WHERE id=?', [Date.now() - 13000, solo.id]);
  assert.equal(
    (await request('/battles/' + solo.id, 'GET', undefined, a.cookie)).data.room.guest_id,
    'arena-bot',
  );
  await db.run('UPDATE sparring SET finish=0 WHERE room_id=?', [solo.id]);
  assert.equal(
    (await request('/battles/' + solo.id, 'GET', undefined, a.cookie)).data.room.winner_id,
    'arena-bot',
  );
  assert.equal((await request('/admin/questions', 'POST', {}, a.cookie)).status, 403);
  assert.equal(
    (await request('/profile', 'PUT', { name: 'Rohit Singh', handle: 'rohit' }, a.cookie)).status,
    200,
  );
  assert.equal((await request('/auth/me', 'GET', undefined, a.cookie)).data.user.name, 'Rohit Singh');
  assert.equal((await request('/auth/logout', 'POST', {}, a.cookie)).status, 200);
  assert.equal((await request('/bootstrap', 'GET', undefined, a.cookie)).status, 401);
  const index = await fetch(base + '/');
  assert.equal(index.status, 200);
  assert.ok((await index.text()).includes('CodeArena'));
});
test('judge unavailable disables submissions; SQLite persists across connections', async (t) => {
  const { mkdtemp, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const dir = await mkdtemp(join(tmpdir(), 'codearena-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  let db = await openDatabase({ url: '', sqlitePath: join(dir, 'test.sqlite') });
  let app = await createApp({ db, judgeReady: false });
  await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
  let base = 'http://127.0.0.1:' + app.server.address().port;
  const signup = await fetch(base + '/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Tester',
      handle: 'persisted',
      email: 'persisted@example.test',
      password: 'SafePass123',
    }),
  });
  const cookie = signup.headers.get('set-cookie').split(';')[0];
  const submitted = await fetch(base + '/api/submissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ questionId: 'py-sum', source: 'pass' }),
  });
  assert.equal(submitted.status, 503);
  await app.close();
  await db.close();
  db = await openDatabase({ url: '', sqlitePath: join(dir, 'test.sqlite') });
  assert.equal((await db.get('SELECT handle FROM users WHERE handle=?', ['persisted'])).handle, 'persisted');
  await db.close();
});
