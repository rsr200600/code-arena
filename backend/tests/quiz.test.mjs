import test from 'node:test';
import assert from 'node:assert/strict';
import { quizBoard, quizService, botId } from '../quiz.mjs';
import { bank } from '../../database/quiz-bank.mjs';
import { openDatabase } from '../db.mjs';
import { seed } from '../seed.mjs';
import { startClock, speedAward, progress } from '../progress.mjs';

async function fixture(t) {
  const db = await openDatabase({ url: '', sqlitePath: ':memory:' });
  t.after(() => db.close());
  await seed(db);
  const players = ['host', 'rival', 'outsider'].map((id) => ({ id, created_at: Date.now() }));
  for (const { id, created_at } of players)
    await db.run('INSERT INTO users(id,name,handle,email,password_hash,created_at) VALUES(?,?,?,?,?,?)', [
      id,
      id,
      id,
      id + '@example.test',
      'disabled',
      created_at,
    ]);
  return [db, ...players];
}
test('15 synchronized reveals, hidden answers, locked choices, replay and rankings', async (t) => {
  assert.equal(new Set(bank.map((q) => q.prompt)).size, 100);
  const [db, a, b, c] = await fixture(t);
  let now = Date.now();
  const { run } = quizService(db, () => now);
  const { id, code } = await run(a, 'create', {});
  let m = await run(b, 'join', { code });
  await assert.rejects(run(c, 'state', { id }), { status: 403 });
  await assert.rejects(run(c, 'join', { code }), { status: 409 });
  const prompts = new Set();
  for (let round = 0; round < 15; round++) {
    assert.equal(m.phase, 'playing');
    assert.equal(m.round, round);
    assert.equal(m.deadline - now, 30000);
    prompts.add(m.prompt);
    const choice = m.choices.indexOf(bank.find((q) => q.prompt === m.prompt).options[0]);
    const first = await run(a, 'answer', { id, round, choice });
    assert.equal(first.correct, undefined);
    await assert.rejects(run(a, 'answer', { id, round, choice }), { status: 409 });
    const rival = await run(b, 'state', { id });
    assert.deepEqual(rival.locked, [true, false]);
    assert.equal(rival.picks, undefined);
    assert.equal(rival.mine, null);
    const reveal = await run(b, 'answer', { id, round, choice: (choice + 1) % 4 });
    assert.deepEqual(reveal.delta, [15, -15]);
    assert.equal(reveal.correct, choice);
    assert.equal((await run(a, 'state', { id })).phase, 'reveal');
    now += 8000;
    m = await run(a, 'state', { id });
  }
  assert.equal(prompts.size, 15);
  assert.equal(m.winner, a.id);
  assert.equal(m.history.length, 15);
  assert.deepEqual(m.score, [225, -225]);
  await run(a, 'state', { id });
  assert.equal((await db.get('SELECT sum(xp) AS xp FROM rewards')).xp, 30);
  assert.deepEqual(
    (await quizBoard(db, 0)).map((p) => [p.id, p.points, p.wins]),
    [
      ['host', 225, 1],
      ['rival', -225, 0],
    ],
  );
  assert.deepEqual(await quizBoard(db, now + 1), []);
});
test('Quick pairing, both timeouts, tie, bot fallback, persisted round and cancellation', async (t) => {
  const [db, a, b] = await fixture(t);
  let now = Date.now();
  const clock = () => now;
  const { run, sweep } = quizService(db, clock);
  const { id } = await run(a, 'quick', {});
  assert.equal((await run(b, 'quick', {})).id, id);
  now += 30000;
  await sweep();
  assert.deepEqual((await run(a, 'state', { id })).score, [-15, -15]);
  now += 15 * 38000;
  await sweep();
  assert.equal((await run(b, 'state', { id })).winner, null);
  const quick = await run(a, 'quick', {});
  now += 12000;
  await sweep();
  now += 28000;
  const bot = await quizService(db, clock).run(a, 'current', {});
  assert.equal(bot.players[1].id, botId);
  assert.deepEqual(bot.locked, [false, true]);
  now += 15 * 38000;
  await sweep();
  assert.equal((await run(a, 'state', quick)).phase, 'finished');
  assert.ok((await quizBoard(db, 0)).every((p) => p.id !== botId));
  const privateRoom = await run(a, 'create', {});
  assert.equal((await run(a, 'cancel', privateRoom)).phase, 'cancelled');
});
test('Daily rewards, persistent speed window, delayed hint and single payout', async (t) => {
  const [db, a] = await fixture(t);
  const info = () => progress(db, a, [], [], []);
  assert.equal((await info()).bonus, 10);
  assert.equal((await info()).bonus, 10);
  const t0 = await startClock(db, a.id, 'js-sum');
  assert.equal(t0.hint, undefined);
  assert.ok(t0.deadline - t0.now >= 480000 && t0.deadline - t0.now <= 900000);
  assert.equal((await startClock(db, a.id, 'js-sum')).deadline, t0.deadline);
  assert.equal(await speedAward(db, a.id, 'js-sum', t0.now), 15);
  assert.equal(await speedAward(db, a.id, 'js-sum', t0.now + 1), 0);
  await db.run('UPDATE practice_clock SET started=started-61000');
  assert.ok((await startClock(db, a.id, 'js-sum')).hint);
  assert.equal((await info()).bonus, 25);
});
