import assert from 'node:assert/strict';
import { availableLanguages, remoteLanguages, runJudge } from '../backend/judge.mjs';
import { createApp } from '../backend/server.mjs';
import { openDatabase } from '../backend/db.mjs';

import { programs } from './programs.mjs';
const available = await availableLanguages();
for (const lang of remoteLanguages)
  assert(available.includes(lang), 'Missing ' + lang + ' in Judge0. Check JUDGE0_URL and language IDs.');
const db = await openDatabase({ url: '', sqlitePath: ':memory:' });
const app = await createApp({
  db,
  judge: async (job) => {
    try {
      return await runJudge(job);
    } catch (e) {
      console.error(job.language, e.message);
      throw e;
    }
  },
});
let cookie = '';
try {
  await new Promise((resolve, reject) => app.server.once('error', reject).listen(0, '127.0.0.1', resolve));
  async function post(path, body) {
    const r = await fetch('http://127.0.0.1:' + app.server.address().port + '/api/' + path, {
      method: 'POST',
      headers: { Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const value = await r.json();
    assert.equal(r.status, 200, value.error);
    cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie;
    return value;
  }
  await post('auth/register', {
    name: 'Tester',
    handle: 'smoke',
    email: 'runner@example.test',
    password: 'Temporary-test1',
  });
  const failed = [];
  for (const [language, source] of Object.entries(programs)) {
    try {
      const payload = { questionId: 'js-sum', language, source };
      const preview = await post('run', { ...payload, input: '-13 55\n' });
      assert.equal(preview.status, 'Executed', preview.examples?.[0]?.diagnostic || preview.status);
      assert.equal(preview.examples[0].output.trim(), '42');
      const verdict = await post('submissions', payload);
      assert.equal(verdict.status, 'Accepted', verdict.details);
      assert.equal(verdict.passed, verdict.total);
      assert.equal(verdict.awarded, 20);
      assert.equal('examples' in verdict, false);
      console.log(language, 'stdout 42, accepted', verdict.passed + '/' + verdict.total, '+20 XP');
    } catch (error) {
      console.error(language, error.message);
      failed.push(language);
    }
  }
  assert.deepEqual(failed, [], 'Runner failures in ' + failed.join(', '));
  const bad = await post('run', { questionId: 'js-sum', language: 'c', source: 'int main( {' });
  assert.equal(bad.status, 'Compilation Error');
  assert.ok(bad.examples[0].diagnostic);
  const wrong = await post('submissions', { questionId: 'js-sum', language: 'python', source: 'print(0)' });
  assert.equal(wrong.status, 'Wrong Answer');
  assert.equal(wrong.awarded, 0);
  console.log('Compilation diagnostics and wrong-answer scoring passed.');
} finally {
  await app.close();
  await db.close();
}
