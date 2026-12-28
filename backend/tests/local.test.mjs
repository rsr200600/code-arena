import { explanation } from '../../database/practice.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { grade } from '../judge.mjs';
import { questions } from '../../database/seed-data.mjs';
import { reference } from '../../database/solutions.mjs';
import { lessons } from '../../database/lessons.mjs';
import { openDatabase } from '../db.mjs';
import { seed } from '../seed.mjs';

test('reference programs match every public example and private test', async (t) => {
  const db = await openDatabase({ url: '', sqlitePath: ':memory:' });
  t.after(() => db.close());
  await seed(db);
  assert.equal(questions.length, 60);
  for (const q of questions) {
    const tests = await db.all('SELECT input,expected,hidden FROM test_cases WHERE question_id=?', [q.id]);
    assert.equal(tests.filter((t) => !t.hidden).length, 2);
    assert.ok(tests.filter((t) => t.hidden).length >= 10);
    assert.ok(lessons[q.id][5].length >= 3);
    assert.ok(explanation(q.id));
    const result = await grade({ source: reference(q.id), language: 'javascript', tests });
    assert.equal(result.status, 'Accepted', q.id + ' after ' + result.passed + ' tests: ' + result.details);
    assert.equal(result.examples, undefined);
  }
});
test('limited execution, diagnostics, independent cases and typed submissions', async () => {
  const evaluate = (source, language = 'javascript') =>
    grade({
      language,
      source,
      tests: [
        { input: '2', expected: '4' },
        { input: '6', expected: '12' },
      ],
      showOutput: true,
    });
  assert.equal((await evaluate('let x: number = +input; console.log(x*2)', 'typescript')).status, 'Accepted');
  assert.equal(
    (await evaluate('console.log(typeof process, typeof fetch)')).examples[0].output.trim(),
    'undefined undefined',
  );
  assert.equal((await evaluate('console.log(4)')).status, 'Wrong Answer');
  assert.equal((await evaluate('let = ;')).status, 'Compilation Error');
  assert.equal((await evaluate('while(true){}')).status, 'Time Limit Exceeded');
});
