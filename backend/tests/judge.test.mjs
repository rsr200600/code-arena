import test from 'node:test';
import assert from 'node:assert/strict';
import { availableLanguages, runJudge } from '../judge.mjs';

test('judge exposes output only for explicitly requested examples', async (t) => {
  const previousUrl = process.env.JUDGE0_URL,
    previousFetch = globalThis.fetch;
  process.env.JUDGE0_URL = 'http://judge.example.test';
  globalThis.fetch = async (url, options) => ({
    ok: true,
    json: async () =>
      options?.method === 'POST'
        ? { token: 'job' }
        : {
            status: { id: 3 },
            stdout: Buffer.from('incorrect').toString('base64'),
            time: '0.01',
            memory: 100,
          },
  });
  t.after(() => {
    globalThis.fetch = previousFetch;
    if (previousUrl === undefined) delete process.env.JUDGE0_URL;
    else process.env.JUDGE0_URL = previousUrl;
  });
  const tests = [{ input: 'secret', expected: 'answer' }];
  const ranked = await runJudge({ source: 'x', language: 'python', tests });
  assert.equal(ranked.status, 'Wrong Answer');
  assert.equal('examples' in ranked, false);
  assert.equal(JSON.stringify(ranked).includes('secret'), false);
  const preview = await runJudge({ source: 'x', language: 'python', tests, showOutput: true });
  assert.equal(preview.examples[0].output, 'incorrect');
  assert.equal(preview.examples[0].expected, 'answer');
});

test('Judge0 uses advertised languages, isolated execution limits and regional polling', async (t) => {
  const previous = process.env.JUDGE0_URL,
    oldFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = oldFetch;
    if (previous === undefined) delete process.env.JUDGE0_URL;
    else process.env.JUDGE0_URL = previous;
  });
  process.env.JUDGE0_URL = 'http://judge.example.test/';
  let polled = false,
    jobs = 0;
  globalThis.fetch = async (url, opts) => {
    assert.equal(opts.redirect, 'error');
    if (url.endsWith('/languages')) return Response.json([{ id: 62 }, { id: 71 }]);
    if (opts.method === 'POST') {
      jobs++;
      const job = JSON.parse(opts.body);
      assert.equal(job.language_id, 62);
      assert.equal(job.max_processes_and_or_threads, 64);
      assert.equal(job.enable_network, false);
      assert.equal(Buffer.from(job.stdin, 'base64').toString(), '8 9');
      assert.equal(job.expected_output, undefined);
      return Response.json({ token: 'sample' }, { headers: { 'X-Judge0-Region': 'test-region' } });
    }
    assert.equal(opts.headers['X-Judge0-Region'], 'test-region');
    if (jobs === 1)
      return Response.json({
        status: { id: 6 },
        compile_output: Buffer.from('Compilation time limit exceeded.').toString('base64'),
      });
    polled = true;
    return Response.json({ status: { id: 3 }, stdout: Buffer.from('17').toString('base64') });
  };
  assert.deepEqual(await availableLanguages(), ['javascript', 'typescript', 'python', 'java']);
  const r = await runJudge({
    source: 'example',
    language: 'java',
    tests: [{ input: '8 9', expected: '17' }],
  });
  assert.equal(r.status, 'Accepted');
  assert.equal(polled, true);
  assert.equal(jobs, 2);
});
