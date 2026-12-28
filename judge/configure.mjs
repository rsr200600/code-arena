import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

const conf = new URL('./judge0.conf', import.meta.url);
const env = new URL('../.env', import.meta.url);
const original = existsSync(env) ? readFileSync(env, 'utf8') : '';
const previous = parseEnv(original);
const port = Number(process.env.JUDGE_LOCAL_PORT || 2358);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid local Judge0 port');
const endpoint = 'http://127.0.0.1:' + port;
const secret = () => randomBytes(32).toString('hex');
const token = existsSync(conf) ? parseEnv(readFileSync(conf, 'utf8')).AUTHN_TOKEN : secret();
if (
  !token ||
  (previous.JUDGE0_URL && previous.JUDGE0_URL !== endpoint) ||
  (previous.JUDGE0_API_KEY && previous.JUDGE0_API_KEY !== token)
) {
  throw Error(
    'Existing Judge0 configuration differs. Keep the current configuration or back it up and clear its Judge0 settings before setup.',
  );
}
if (!existsSync(conf)) {
  const settings = {
    JUDGE0_TELEMETRY_ENABLE: false,
    AUTHN_HEADER: 'X-Auth-Token',
    AUTHN_TOKEN: token,
    AUTHZ_TOKEN: secret(),
    SECRET_KEY_BASE: secret() + secret(),
    POSTGRES_HOST: 'db',
    POSTGRES_DB: 'judge0',
    POSTGRES_USER: 'judge0',
    POSTGRES_PASSWORD: secret(),
    REDIS_HOST: 'redis',
    REDIS_PASSWORD: secret(),
    COUNT: 1,
    RAILS_SERVER_PROCESSES: 1,
    MAX_QUEUE_SIZE: 32,
    ENABLE_NETWORK: false,
    ALLOW_ENABLE_NETWORK: false,
    ENABLE_CALLBACKS: false,
    ENABLE_ADDITIONAL_FILES: false,
    ENABLE_COMPILER_OPTIONS: false,
    ENABLE_COMMAND_LINE_ARGUMENTS: false,
    ENABLE_BATCHED_SUBMISSIONS: false,
    ENABLE_WAIT_RESULT: false,
    MAX_CPU_TIME_LIMIT: 3,
    MAX_WALL_TIME_LIMIT: 10,
    MAX_MEMORY_LIMIT: 262144,
    MAX_MAX_PROCESSES_AND_OR_THREADS: 64,
    MAX_MAX_FILE_SIZE: 1024,
  };
  writeFileSync(
    conf,
    Object.entries(settings)
      .map(([k, v]) => k + '=' + v + '\n')
      .join(''),
    { mode: 0o600, flag: 'wx' },
  );
}
let next = original;
for (const [key, value] of Object.entries({
  JUDGE0_URL: endpoint,
  JUDGE0_API_KEY: token,
  JUDGE0_KEY_HEADER: 'X-Auth-Token',
})) {
  const line = new RegExp('^[ \t]*(?:export[ \t]+)?' + key + '\\s*=.*$', 'm');
  next = line.test(next)
    ? next.replace(line, key + '=' + value)
    : next.trimEnd() + '\n' + key + '=' + value + '\n';
}
writeFileSync(env, next, { mode: 0o600 });
console.log(
  'Private Judge0 config prepared. Start the stack in your isolated Linux VM, then run npm run judge:check.',
);
