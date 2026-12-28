import { Worker } from 'node:worker_threads';
const ids = {
  python: () => Number(process.env.JUDGE0_PYTHON_ID || 71),
  c: () => Number(process.env.JUDGE0_C_ID || 50),
  cpp: () => Number(process.env.JUDGE0_CPP_ID || 54),
  java: () => Number(process.env.JUDGE0_JAVA_ID || 62),
};
const normalize = (s) =>
  String(s ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .split('\n')
    .map((x) => x.trim().replace(/\s+/g, ' '))
    .join('\n');
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
const unb64 = (s) => Buffer.from(s || '', 'base64').toString('utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const judgeConfigured = () => Boolean(process.env.JUDGE0_URL);
function judgeClient() {
  const base = (process.env.JUDGE0_URL || '').replace(/\/+$/, '');
  if (!base) throw Error('Set JUDGE0_URL or run npm run judge:setup first.');
  const url = new URL(base);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid Judge0 URL');
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.JUDGE0_API_KEY)
    headers[process.env.JUDGE0_KEY_HEADER || 'X-Auth-Token'] = process.env.JUDGE0_API_KEY;
  if (url.hostname.endsWith('.p.rapidapi.com')) headers['X-RapidAPI-Host'] = url.hostname;
  return async (path, options = {}) => {
    const res = await fetch(base + path, {
      ...options,
      headers,
      signal: AbortSignal.timeout(path === '/languages' ? 2500 : 12000),
      redirect: 'error',
    });
    if (!res.ok) throw new Error('Judge0 returned HTTP ' + res.status);
    // Multi-region Judge0 endpoints require polling in the region that owns the job.
    const region = res.headers?.get('X-Judge0-Region');
    if (region) headers['X-Judge0-Region'] = region;
    return res.json();
  };
}

export const remoteLanguages = ['python', 'c', 'cpp', 'java'];
export async function availableLanguages() {
  if (!judgeConfigured()) return localLanguages;
  const list = await judgeClient()('/languages');
  if (!Array.isArray(list)) throw Error('Unexpected Judge0 language catalog');
  return [...localLanguages, ...remoteLanguages.filter((l) => list.some((entry) => entry.id === ids[l]()))];
}

export async function runJudge({ source, language, tests, showOutput = false }) {
  if (!remoteLanguages.includes(language)) throw new Error('Unsupported Judge0 language');
  const request = judgeClient();
  let passed = 0,
    elapsedMs = 0,
    memoryKb = 0;
  const total = tests.length,
    examples = [];
  const answer = (status, details) => ({
    status,
    passed,
    total,
    elapsedMs,
    memoryKb,
    details,
    ...(showOutput ? { examples } : {}),
  });
  for (const test of tests) {
    // Limits also MUST be enforced on Judge0 itself. Network must be disabled at runner level.
    let status, result;
    // Slow VMs can time out javac before the program starts. Retry only that
    // infrastructure diagnostic, never a failed program or a syntax error.
    for (let attempt = 0; attempt < 3; attempt++) {
      const job = await request('/submissions?base64_encoded=true&wait=false', {
        method: 'POST',
        body: JSON.stringify({
          source_code: b64(source),
          language_id: ids[language](),
          stdin: b64(test.input),
          cpu_time_limit: language === 'java' ? 3 : 2,
          wall_time_limit: language === 'java' ? 10 : 5,
          memory_limit: language === 'java' ? 262144 : 128000,
          max_processes_and_or_threads: language === 'java' ? 64 : 8,
          max_file_size: 1024,
          enable_network: false,
        }),
      });
      if (typeof job.token !== 'string' || !job.token) throw new Error('Invalid judge response');
      const end = Date.now() + 25000;
      do {
        await sleep(450);
        result = await request(
          '/submissions/' +
            encodeURIComponent(job.token) +
            '?base64_encoded=true&fields=status,stdout,stderr,compile_output,time,memory',
        );
      } while ([1, 2].includes(Number(result.status?.id)) && Date.now() < end);
      status = Number(result.status?.id);
      if (
        language !== 'java' ||
        status !== 6 ||
        unb64(result.compile_output).trim() !== 'Compilation time limit exceeded.'
      )
        break;
      if (attempt === 2)
        return answer(
          'Judge Unavailable',
          'The Java compiler timed out before running your program. Try again shortly.',
        );
      await sleep(500 * (attempt + 1));
    }
    if ([1, 2].includes(status)) throw new Error('Judge polling timed out');
    if (!Number.isInteger(status) || status < 3 || status === 13)
      throw new Error('Judge returned an infrastructure error');
    if (result.time) elapsedMs = Math.max(elapsedMs, Math.round(Number(result.time) * 1000) || 0);
    memoryKb = Math.max(memoryKb, Number(result.memory) || 0);
    const output = unb64(result.stdout);
    const diagnostic = unb64(result.compile_output || result.stderr).slice(0, 4000);
    if (showOutput)
      examples.push({
        input: test.input,
        expected: test.expected,
        output: output.slice(0, 4000),
        diagnostic,
      });
    if (status !== 3)
      return answer(
        status === 5
          ? 'Time Limit Exceeded'
          : status === 6
            ? 'Compilation Error'
            : status === 4
              ? 'Wrong Answer'
              : 'Runtime Error',
        status === 6 && result.compile_output
          ? unb64(result.compile_output).slice(0, 1500)
          : `Test ${passed + 1} failed. Run examples to inspect diagnostics.`,
      );
    if (normalize(output) !== normalize(test.expected))
      return answer(
        'Wrong Answer',
        `Test ${passed + 1} produced unexpected output. Check boundary cases and whitespace.`,
      );
    passed++;
  }
  return answer('Accepted', 'All test cases passed.');
}

export const localLanguages = ['javascript', 'typescript'];
let running = 0;
export async function grade(job) {
  if (!localLanguages.includes(job.language)) return runJudge(job);
  if (running >= 4) throw Error('Runner busy');
  running++;
  try {
    const worker = new Worker(new URL('./sandbox.mjs', import.meta.url), {
      workerData: job,
      execArgv: [],
      env: {},
      resourceLimits: { maxOldGenerationSizeMb: 96 },
    });
    let timer;
    try {
      return await new Promise((resolve, reject) => {
        timer = setTimeout(
          () =>
            resolve({
              status: 'Time Limit Exceeded',
              passed: 0,
              total: job.tests.length,
              details: 'Execution timed out.',
            }),
          8000,
        );
        worker.once('message', resolve);
        worker.once('error', reject);
        worker.once('exit', () => reject(Error('Worker stopped')));
      });
    } finally {
      clearTimeout(timer);
      await worker.terminate();
    }
  } finally {
    running--;
  }
}
