import { explanation } from '../database/practice.mjs';
import { quizService, quizBoard, botId } from './quiz.mjs';
import { progress, startClock, speedAward } from './progress.mjs';
import { randomInt } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { reference } from '../database/solutions.mjs';
import { build } from 'esbuild';
import { lessons } from '../database/lessons.mjs';
import http from 'node:http';
import { randomUUID, randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, dirname, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openDatabase } from './db.mjs';
import { seed } from './seed.mjs';
import { languages as catalog } from '../database/seed-data.mjs';
const slugs = catalog.map((l) => l.slug);
import { grade, localLanguages, judgeConfigured, availableLanguages } from './judge.mjs';
const scryptAsync = promisify(scrypt);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DAY = 86400000,
  COOKIE = 'codearena_session';
const hashToken = (t) => createHash('sha256').update(t).digest('hex');
const err = (status, message) => Object.assign(new Error(message), { status });
const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  handle: u.handle,
  email: u.email,
  role: u.role,
  fighter: u.fighter || 'blaze',
});
const clean = (v, max = 100) => (typeof v === 'string' && v.trim().length <= max ? v.trim() : '');
const tokenValue = (req) =>
  req.headers.cookie
    ?.split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith(COOKIE + '='))
    ?.slice(COOKIE.length + 1);
const cookie = (token, maxAge) =>
  COOKIE +
  '=' +
  token +
  '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' +
  maxAge +
  (process.env.SESSION_COOKIE_SECURE === 'true' ? '; Secure' : '');
async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scryptAsync(password, salt, 64);
  return salt + ':' + hash.toString('hex');
}
async function verifyPassword(password, stored) {
  try {
    const [salt, h] = stored.split(':');
    const expected = Buffer.from(h, 'hex');
    const got = await scryptAsync(password, salt, 64);
    return expected.length === got.length && timingSafeEqual(expected, got);
  } catch {
    return false;
  }
}
function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  };
}
function json(res, status, data, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...securityHeaders(),
    ...headers,
  });
  res.end(JSON.stringify(data));
}
async function body(req) {
  if (!req.headers['content-type']?.includes('application/json')) throw err(415, 'Use application/json');
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65536) throw err(413, 'Request too large');
    chunks.push(chunk);
  }
  try {
    const b = JSON.parse(Buffer.concat(chunks).toString());
    if (!b || typeof b !== 'object' || Array.isArray(b)) throw 0;
    return b;
  } catch {
    throw err(400, 'Invalid JSON body');
  }
}
function safeOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return;
  try {
    if (new URL(origin).host === req.headers.host && ['http:', 'https:'].includes(new URL(origin).protocol))
      return;
  } catch {}
  throw err(403, 'Cross-site requests are not allowed');
}
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
};
let editorBundle;
async function staticFile(req, res, pathname) {
  if (!['GET', 'HEAD'].includes(req.method)) throw err(405, 'Method not allowed');
  let path;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    throw err(400, 'Invalid path');
  }
  if (path === '/') path = '/index.html';
  if (path === '/editor.bundle.js') {
    editorBundle ??= build({
      entryPoints: [resolve(root, 'frontend/editor.js')],
      bundle: true,
      write: false,
      minify: true,
    }).then((b) => b.outputFiles[0].contents);
    const bytes = await editorBundle;
    res.writeHead(200, { ...securityHeaders(), 'Content-Type': mime['.js'], 'Cache-Control': 'no-cache' });
    return res.end(req.method === 'HEAD' ? undefined : bytes);
  }
  const dir = resolve(root, 'frontend'),
    file = resolve(dir, '.' + path);
  if (!file.startsWith(dir + sep) || !mime[extname(file)]) throw err(404, 'Not found');
  try {
    if (!(await stat(file)).isFile()) throw 0;
    const bytes = await readFile(file);
    res.writeHead(200, {
      'Content-Type': mime[extname(file)],
      'Content-Length': bytes.length,
      'Cache-Control': /\.(html|css|js)$/.test(path) ? 'no-cache' : 'public, max-age=3600',
      ...securityHeaders(),
    });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    throw err(404, 'Not found');
  }
}
function limitStore() {
  const map = new Map();
  return (key, limit, window) => {
    const now = Date.now();
    if (map.size > 10000) for (const [k, v] of map) if (v.until < now) map.delete(k);
    let v = map.get(key);
    if (!v || v.until <= now) {
      v = { count: 0, until: now + window };
      map.set(key, v);
    }
    if (++v.count > limit) throw err(429, 'Too many requests; try again shortly.');
  };
}
const toNum = (v) => Number(v) || 0;
// Old versions seeded placeholder questions with arbitrary answers. Keep their records
// for existing users, but do not offer them as playable challenges.
const isPlaceholder = (id) => /^(py|c|cpp)-generated-\d+$/.test(id);
function utcDay(ms) {
  return new Date(Number(ms)).toISOString().slice(0, 10);
}
function streak(days) {
  let n = 0,
    now = Date.now(),
    base = days.has(utcDay(now)) ? now : now - DAY;
  while (days.has(utcDay(base - n * DAY))) n++;
  return n;
}
function tier(xp) {
  return xp >= 10000
    ? 'Code Legend'
    : xp >= 5000
      ? 'Diamond'
      : xp >= 3000
        ? 'Platinum'
        : xp >= 1500
          ? 'Gold'
          : xp >= 500
            ? 'Silver'
            : 'Bronze';
}
async function rank(db, lang = 'all', period = 'all') {
  if (!['all', ...slugs].includes(lang) || !['all', 'week'].includes(period))
    throw err(400, 'Invalid leaderboard filter');
  let conditions = [],
    args = [];
  if (lang !== 'all') {
    conditions.push('s.language=?');
    args.push(lang);
  }
  if (period === 'week') {
    conditions.push('s.solved_at>=?');
    args.push(Date.now() - 7 * DAY);
  }
  const extra = conditions.length ? ' AND ' + conditions.join(' AND ') : '';
  const rows = await db.all(
    'SELECT u.id,u.handle,u.name,p.fighter,COUNT(s.question_id) AS solved,COALESCE(SUM(s.xp),0) AS xp,MAX(s.solved_at) AS achieved FROM users u LEFT JOIN player_style p ON p.user_id=u.id LEFT JOIN solves s ON s.user_id=u.id' +
      extra +
      ' GROUP BY u.id,u.handle,u.name,p.fighter HAVING COUNT(s.question_id)>0 ORDER BY COUNT(s.question_id) DESC,COALESCE(SUM(s.xp),0) DESC,COALESCE(MAX(s.solved_at),9223372036854775807) ASC,u.handle ASC LIMIT 200',
    args,
  );
  return rows.map((p, i) => ({
    id: p.id,
    handle: p.handle,
    name: p.name,
    fighter: p.fighter,
    solved: toNum(p.solved),
    xp: toNum(p.xp),
    rank: i + 1,
  }));
}
async function safeQuestions(db) {
  const rows = await db.all(
    "SELECT id,language,title,difficulty,topic,description,input_format,output_format,starter,quiz_question,quiz_options,xp FROM questions ORDER BY CASE difficulty WHEN 'Easy' THEN 0 WHEN 'Medium' THEN 1 ELSE 2 END,created_at,id",
  );
  const cases = await db.all('SELECT question_id,input,expected FROM test_cases WHERE hidden=0 ORDER BY id');
  const examples = new Map();
  for (const { question_id, input, expected } of cases) {
    if (!examples.has(question_id)) examples.set(question_id, []);
    examples.get(question_id).push({ input, expected });
  }
  return rows
    .filter((q) => !isPlaceholder(q.id))
    .map((q) => ({
      ...q,
      guide: lessons[q.id],
      quiz_options: JSON.parse(q.quiz_options),
      examples: examples.get(q.id) || [],
    }));
}
async function getStats(db, user) {
  const solves = await db.all('SELECT question_id,language,xp,solved_at FROM solves WHERE user_id=?', [
    user.id,
  ]);
  const quizzes = await db.all(
    'SELECT a.question_id,a.xp,a.answered_at,COALESCE(p.language,q.language) AS language FROM quiz_attempts a JOIN questions q ON q.id=a.question_id LEFT JOIN practice_languages p ON p.user_id=a.user_id AND p.question_id=a.question_id WHERE a.user_id=?',
    [user.id],
  );
  const drafts = await db.all('SELECT question_id,source,updated_at FROM drafts WHERE user_id=?', [user.id]);
  const variants = await db.all(
    'SELECT question_id,language,source,updated_at FROM language_drafts WHERE user_id=? ORDER BY updated_at',
    [user.id],
  );
  const sources = {};
  for (const d of variants) (sources[d.question_id] ??= {})[d.language] = d.source;
  const legacyDrafts = Object.fromEntries(drafts.map((d) => [d.question_id, d.source]));
  drafts.push(...variants);
  const submissions = await db.all(
    'SELECT id,question_id,language,status,passed,total,created_at FROM submissions WHERE user_id=? ORDER BY created_at DESC LIMIT 12',
    [user.id],
  );
  const today = utcDay(Date.now());
  const daily = await db.all(
    'SELECT day,question_id,language,answered_at FROM daily_checks WHERE user_id=?',
    [user.id],
  );
  // Include historical attempts from before daily checks existed, without double-counting first solves.
  const checks = new Map();
  for (const q of [...quizzes, ...daily]) checks.set(utcDay(q.answered_at) + ':' + q.question_id, q);
  const history = [...checks.values()];
  const activity = [...solves.map((s) => s.solved_at), ...history.map((s) => s.answered_at)];
  const xp = solves.reduce((a, b) => a + toNum(b.xp), 0),
    practiceXP = quizzes.reduce((a, b) => a + toNum(b.xp), 0);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * DAY);
    return {
      date: utcDay(+d),
      label: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
      count: activity.filter((x) => utcDay(x) === utcDay(+d)).length,
    };
  });
  const insight = await progress(db, user, solves, history, drafts);
  const todayQuizzes = history.filter((q) => utcDay(q.answered_at) === today);
  return {
    xp,
    practiceXP,
    insight,
    totalXP: xp + practiceXP + insight.bonus,
    level: 1 + Math.floor((xp + practiceXP + insight.bonus) / 250),
    tier: tier(xp + practiceXP + insight.bonus),
    legacyDrafts,
    sources,
    accepted: solves.map((s) => s.question_id + ':' + s.language),
    solved: solves.length,
    streak: streak(new Set(activity.map(utcDay))),
    solvedIds: solves.map((s) => s.question_id),
    quizIds: quizzes.map((q) => q.question_id),
    drafts: Object.fromEntries(drafts.map((d) => [d.question_id, d.source])),
    languageSolves: Object.fromEntries(slugs.map((l) => [l, solves.filter((s) => s.language === l).length])),
    checkedToday: todayQuizzes.map((q) => q.question_id),
    languagesToday: [...new Set(todayQuizzes.map((q) => q.language))],
    missions: {
      checks: Math.min(3, todayQuizzes.length),
      draft: Math.min(1, drafts.filter((d) => utcDay(d.updated_at) === today).length),
      languages: Math.min(2, new Set(todayQuizzes.map((q) => q.language)).size),
    },
    practiceLanguages: new Set(history.map((q) => q.language)).size,
    activity: days,
    submissions,
  };
}
// Private codes are hexadecimal. A separate prefix keeps quick matches out of code-based joins.
const queueTTL = 60000;
async function quickMatch(db, user) {
  const now = Date.now();
  await db.run(
    "UPDATE battles SET status='expired' WHERE status='waiting' AND code LIKE 'Q%' AND created_at<=?",
    [now - queueTTL],
  );
  const current = await db.get(
    "SELECT * FROM battles WHERE (host_id=? OR guest_id=?) AND (status='waiting' OR (status='active' AND ends_at>?)) ORDER BY created_at DESC LIMIT 1",
    [user.id, user.id, now],
  );
  if (current) return roomInfo(db, current, user);
  const waiting = await db.get(
    "SELECT id FROM battles WHERE status='waiting' AND code LIKE 'Q%' AND host_id<>? AND created_at>? ORDER BY created_at LIMIT 1",
    [user.id, now - 12000],
  );
  if (waiting) {
    const claim = await db.run(
      "UPDATE battles SET guest_id=?,status='active',started_at=?,ends_at=? WHERE id=? AND status='waiting' AND guest_id IS NULL",
      [user.id, now, now + 600000, waiting.id],
    );
    if (claim.changes)
      return roomInfo(db, await db.get('SELECT * FROM battles WHERE id=?', [waiting.id]), user);
  }
  const choices = (await db.all("SELECT id FROM questions WHERE difficulty='Easy' ORDER BY RANDOM()")).filter(
    (q) => !isPlaceholder(q.id),
  );
  if (!choices.length) throw err(409, 'No matchmaking challenges available.');
  const id = randomUUID();
  await db.run(
    "INSERT INTO battles(id,code,question_id,host_id,status,created_at) VALUES(?,?,?,?,'waiting',?)",
    [id, 'Q' + randomBytes(4).toString('hex').slice(0, 7).toUpperCase(), choices[0].id, user.id, now],
  );
  return roomInfo(db, await db.get('SELECT * FROM battles WHERE id=?', [id]), user);
}
async function roomInfo(db, room, user) {
  let b = room;
  const quick = b.code.startsWith('Q');
  if (
    quick &&
    b.status === 'waiting' &&
    Number(b.created_at) + 12000 <= Date.now() &&
    Number(b.created_at) + queueTTL > Date.now()
  ) {
    const start = Date.now();
    const claimed = await db.run(
      "UPDATE battles SET status='active',guest_id=?,started_at=?,ends_at=? WHERE id=? AND status='waiting'",
      [botId, start, start + 600000, b.id],
    );
    if (claimed.changes)
      await db.run('INSERT INTO sparring(room_id,finish) VALUES(?,?)', [
        b.id,
        start + randomInt(90, 510) * 1000,
      ]);
    b = await db.get('SELECT * FROM battles WHERE id=?', [b.id]);
  }
  if (b.guest_id === botId && b.status === 'active') {
    const opp = await db.get('SELECT finish FROM sparring WHERE room_id=?', [b.id]);
    if (opp && Number(opp.finish) <= Date.now()) {
      await db.run("UPDATE battles SET status='finished',winner_id=? WHERE id=? AND status='active'", [
        botId,
        b.id,
      ]);
      b = await db.get('SELECT * FROM battles WHERE id=?', [b.id]);
    }
  }
  if (quick && b.status === 'waiting' && Number(b.created_at) + queueTTL <= Date.now()) {
    await db.run("UPDATE battles SET status='expired' WHERE id=? AND status='waiting'", [b.id]);
    b = await db.get('SELECT * FROM battles WHERE id=?', [b.id]);
  }
  if (b.status === 'active' && Number(b.ends_at) <= Date.now()) {
    await db.run("UPDATE battles SET status='expired' WHERE id=? AND status='active' AND winner_id IS NULL", [
      b.id,
    ]);
    b = await db.get('SELECT * FROM battles WHERE id=?', [b.id]);
  }
  if (b.host_id !== user.id && b.guest_id !== user.id) throw err(403, 'Not a battle member');
  const players = await db.all(
    'SELECT u.id,u.handle,p.fighter FROM users u LEFT JOIN player_style p ON p.user_id=u.id WHERE u.id=? OR u.id=?',
    [b.host_id, b.guest_id],
  );
  return {
    ...b,
    quick,
    ...(b.status === 'waiting'
      ? { question_id: null, searchDeadline: quick ? Number(b.created_at) + 12000 : null }
      : {}),
    players,
    serverTime: Date.now(),
  };
}
export async function createApp({
  db: provided,
  judge = grade,
  judgeReady,
  chooseProblem = (choices) => choices[randomInt(choices.length)],
  quizClock = Date.now,
} = {}) {
  const db = provided || (await openDatabase());
  await seed(db);
  const quiz = quizService(db, quizClock);
  const cleanup = setInterval(() => quiz.sweep().catch(() => console.warn('Quiz update deferred')), 3000);
  cleanup.unref();
  const limit = limitStore(),
    inFlight = new Set();
  // Serialize simultaneous arrivals on this server. The conditional UPDATE protects the room across processes.
  let matchmaking = Promise.resolve();
  let expires = 0,
    catalogRequest;
  function runnableLanguages() {
    if (judgeReady !== undefined) return judgeReady ? slugs : localLanguages;
    if (!catalogRequest || Date.now() >= expires) {
      expires = Date.now() + 30000;
      catalogRequest = availableLanguages().catch(() => {
        expires = Date.now() + 5000;
        return localLanguages;
      });
    }
    return catalogRequest;
  }
  async function current(req) {
    const token = tokenValue(req);
    if (!token || !/^\w{64}$/.test(token)) return null;
    return await db.get(
      'SELECT u.*,p.fighter FROM sessions s JOIN users u ON u.id=s.user_id LEFT JOIN player_style p ON p.user_id=u.id WHERE s.token_hash=? AND s.expires_at>?',
      [hashToken(token), Date.now()],
    );
  }
  async function session(res, u) {
    const t = randomBytes(32).toString('hex');
    await db.run('DELETE FROM sessions WHERE expires_at<=?', [Date.now()]);
    await db.run('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)', [
      hashToken(t),
      u.id,
      Date.now() + 7 * DAY,
    ]);
    await db.run('INSERT INTO player_sessions(id,user_id,started) VALUES(?,?,?)', [
      randomUUID(),
      u.id,
      Date.now(),
    ]);
    json(res, 200, { user: publicUser(u) }, { 'Set-Cookie': cookie(t, 7 * 86400) });
  }
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost'),
        path = url.pathname,
        method = req.method;
      if (!path.startsWith('/api/')) return await staticFile(req, res, path);
      if (!['GET', 'POST', 'PUT', 'DELETE'].includes(method)) throw err(405, 'Method not allowed');
      if (method !== 'GET') safeOrigin(req);
      const ip = req.socket.remoteAddress || 'local';
      if (!path.startsWith('/api/match/')) limit('ip:' + ip, 250, 60000);
      else limit('sync:' + ip, 2400, 60000);
      if (path === '/api/health' && method === 'GET')
        return json(res, 200, {
          ok: true,
          database: db.kind,
          runnable: await runnableLanguages(),
          judgeConfigured: judgeReady ?? judgeConfigured(),
        });
      if (path === '/api/auth/register' && method === 'POST') {
        limit('auth:' + ip, 12, 10 * 60000);
        const b = await body(req);
        const name = clean(b.name, 40),
          handle = clean(b.handle, 24).toLowerCase(),
          email = clean(b.email, 254).toLowerCase(),
          password = b.password;
        if (
          !name ||
          !/^[a-z0-9_]{3,24}$/.test(handle) ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
          typeof password !== 'string' ||
          password.trim().length < 8 ||
          !/\p{L}/u.test(password) ||
          !/\d/.test(password) ||
          password.length > 128
        )
          throw err(
            400,
            'Use a name, valid email, 3–24 character handle (letters, numbers, underscore), and 8–128 character password with a letter and a number.',
          );
        const ex = await db.get('SELECT id FROM users WHERE email=? OR handle=?', [email, handle]);
        if (ex) throw err(409, 'Email or handle is already registered.');
        const role =
          process.env.ADMIN_EMAIL?.toLowerCase() === email &&
          process.env.ADMIN_SETUP_KEY &&
          b.adminKey === process.env.ADMIN_SETUP_KEY
            ? 'admin'
            : 'player';
        if ((b.adminKey || process.env.ADMIN_EMAIL?.toLowerCase() === email) && role !== 'admin')
          throw err(403, 'Administrator setup could not be verified.');
        const u = { id: randomUUID(), name, handle, email, role };
        const pw = await hashPassword(password);
        try {
          await db.run(
            'INSERT INTO users(id,name,handle,email,password_hash,role,created_at) VALUES(?,?,?,?,?,?,?)',
            [u.id, name, handle, email, pw, role, Date.now()],
          );
        } catch (e) {
          if (/unique|duplicate/i.test(e.message)) throw err(409, 'Email or handle is already registered.');
          throw e;
        }
        return await session(res, u);
      }
      if (path === '/api/auth/login' && method === 'POST') {
        limit('auth:' + ip, 12, 10 * 60000);
        const b = await body(req),
          email = clean(b.email, 254).toLowerCase(),
          password = b.password;
        if (typeof password !== 'string' || password.length > 128) throw err(400, 'Invalid credentials.');
        const u = await db.get('SELECT * FROM users WHERE email=?', [email]);
        const valid = await verifyPassword(
          password,
          u?.password_hash || '00000000000000000000000000000000:' + '0'.repeat(128),
        );
        if (!u || !valid) throw err(401, 'Invalid email or password.');
        return await session(res, u);
      }
      if (path === '/api/auth/logout' && method === 'POST') {
        const t = tokenValue(req);
        if (t) await db.run('DELETE FROM sessions WHERE token_hash=?', [hashToken(t)]);
        return json(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) });
      }
      const user = await current(req);
      if (path === '/api/auth/me' && method === 'GET')
        return json(res, 200, { user: user ? publicUser(user) : null });
      if (!user) throw err(401, 'Sign in to continue.');
      if (method !== 'GET') limit('user:' + user.id, 100, 60000);
      if (path === '/api/clock' && method === 'POST') {
        const b = await body(req),
          timing = await startClock(db, user.id, String(b.id));
        if (!timing) throw err(404, 'Unknown challenge.');
        return json(res, 200, timing);
      }
      if (path === '/api/quiz-board' && method === 'GET') {
        return json(res, 200, {
          players: await quizBoard(db, url.searchParams.get('period') === 'week' ? Date.now() - 7 * DAY : 0),
        });
      }
      if (path.startsWith('/api/match/')) {
        const action = path.slice(11);
        if (method === 'GET' && ['current', 'state'].includes(action)) {
          limit('poll:' + user.id, 300, 60000);
          return json(res, 200, { match: await quiz.run(user, action, { id: url.searchParams.get('id') }) });
        }
        if (method === 'POST' && ['answer', 'cancel', 'quick', 'join', 'create'].includes(action))
          return json(res, 200, { match: await quiz.run(user, action, await body(req)) });
        throw err(404, 'Unknown match action.');
      }
      if (path === '/api/bootstrap' && method === 'GET') {
        const [questions, stats, entries] = await Promise.all([
          safeQuestions(db),
          getStats(db, user),
          Promise.all(['all', ...slugs].map(async (l) => [l, await rank(db, l)])),
        ]);
        const answered = await db.all(
          'SELECT q.id,q.quiz_answer FROM daily_checks d JOIN questions q ON q.id=d.question_id WHERE d.user_id=? AND d.day=?',
          [user.id, utcDay(Date.now())],
        );
        const solutions = new Map(answered.map((q) => [q.id, q.quiz_answer]));
        for (const q of questions) {
          if (stats.solvedIds.includes(q.id)) q.solution = reference(q.id);
          if (solutions.has(q.id)) q.checkResult = { answer: solutions.get(q.id), why: explanation(q.id) };
        }
        return json(res, 200, {
          user: publicUser(user),
          questions,
          languages: catalog,
          stats,
          demo:
            process.env.DEMO_PLAYERS === 'false'
              ? []
              : await db.all('SELECT * FROM demo_scores ORDER BY solved DESC'),
          rankings: Object.fromEntries(entries),
          judgeConfigured: judgeReady ?? judgeConfigured(),
          runnable: await runnableLanguages(),
          database: db.kind,
        });
      }

      if (path === '/api/duels' && method === 'GET') {
        const period = url.searchParams.get('period') || 'all';
        if (!['all', 'week'].includes(period)) throw err(400, 'Invalid period');
        const rows = await db.all(
          "SELECT u.handle,u.id,p.fighter,COUNT(*) AS wins FROM battles b JOIN users u ON b.winner_id=u.id LEFT JOIN player_style p ON p.user_id=u.id WHERE b.status='finished' AND b.winner_id<>'arena-bot' AND b.started_at>=? GROUP BY u.id,u.handle,p.fighter ORDER BY COUNT(*) DESC,u.handle ASC LIMIT 200",
          [period === 'week' ? Date.now() - 7 * DAY : 0],
        );
        return json(res, 200, { players: rows.map((p, i) => ({ ...p, rank: i + 1, wins: Number(p.wins) })) });
      }
      if (path === '/api/leaderboard' && method === 'GET')
        return json(res, 200, {
          players: await rank(
            db,
            url.searchParams.get('language') || 'all',
            url.searchParams.get('period') || 'all',
          ),
        });
      if (path === '/api/fighter' && method === 'PUT') {
        const { fighter } = await body(req);
        if (
          ![
            'blaze',
            'rush',
            'frost',
            'ronin',
            'volt',
            'tide',
            'ember',
            'echo',
            'jet',
            'pixel',
            'onyx',
            'luna',
            'spark',
            'ash',
            'reef',
            'sol',
            'neo',
            'jade',
            'cobalt',
            'flare',
          ].includes(fighter)
        )
          throw err(400, 'Unknown fighter.');
        await db.run(
          'INSERT INTO player_style(user_id,fighter) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET fighter=excluded.fighter',
          [user.id, fighter],
        );
        return json(res, 200, { fighter });
      }
      if (path === '/api/profile' && method === 'PUT') {
        const b = await body(req),
          name = clean(b.name, 40),
          handle = clean(b.handle, 24).toLowerCase();
        if (!name || !/^[a-z0-9_]{3,24}$/.test(handle)) throw err(400, 'Invalid name or handle.');
        const exists = await db.get('SELECT id FROM users WHERE handle=? AND id<>?', [handle, user.id]);
        if (exists) throw err(409, 'Handle already taken.');
        try {
          await db.run('UPDATE users SET name=?,handle=? WHERE id=?', [name, handle, user.id]);
        } catch (e) {
          if (/unique|duplicate/i.test(e.message)) throw err(409, 'Handle already taken.');
          throw e;
        }
        return json(res, 200, { ok: true });
      }
      if (path === '/api/drafts' && method === 'PUT') {
        const b = await body(req),
          q = await db.get('SELECT id FROM questions WHERE id=?', [String(b.questionId || '')]);
        if (!q || isPlaceholder(q.id) || typeof b.source !== 'string' || b.source.length > 30000)
          throw err(400, 'Invalid question or draft.');
        if (b.language !== undefined) {
          if (!slugs.includes(b.language)) throw err(400, 'Unknown language');
          await db.run(
            'INSERT INTO language_drafts(user_id,question_id,language,source,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,question_id,language) DO UPDATE SET source=excluded.source,updated_at=excluded.updated_at',
            [user.id, q.id, b.language, b.source, Date.now()],
          );
          return json(res, 200, { ok: true });
        }
        await db.run(
          'INSERT INTO drafts(user_id,question_id,source,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id,question_id) DO UPDATE SET source=excluded.source,updated_at=excluded.updated_at',
          [user.id, q.id, b.source, Date.now()],
        );
        return json(res, 200, { ok: true });
      }
      if (path === '/api/quiz' && method === 'POST') {
        const b = await body(req),
          q = await db.get('SELECT id,language,quiz_answer FROM questions WHERE id=?', [
            String(b.questionId || ''),
          ]);
        if (!q || isPlaceholder(q.id) || typeof b.answer !== 'string')
          throw err(400, 'Invalid practice check.');
        if (b.language !== undefined && !slugs.includes(b.language)) throw err(400, 'Unknown language');
        if (q.quiz_answer !== b.answer) return json(res, 200, { correct: false, awarded: 0 });
        const now = Date.now();
        const result = await db.run(
          'INSERT INTO quiz_attempts(user_id,question_id,xp,answered_at) VALUES(?,?,20,?) ON CONFLICT(user_id,question_id) DO NOTHING',
          [user.id, q.id, now],
        );
        if (result.changes && b.language)
          await db.run('INSERT INTO practice_languages(user_id,question_id,language) VALUES(?,?,?)', [
            user.id,
            q.id,
            b.language,
          ]);
        await db.run(
          'INSERT INTO daily_checks(user_id,day,question_id,language,answered_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,day,question_id) DO NOTHING',
          [user.id, utcDay(now), q.id, b.language || q.language, now],
        );
        return json(res, 200, { correct: true, awarded: result.changes ? 20 : 0 });
      }
      if (path === '/api/run' && method === 'POST') {
        limit('submit:' + user.id, 12, 60000);
        const b = await body(req),
          q = await db.get('SELECT id,language FROM questions WHERE id=?', [String(b.questionId || '')]);
        if (
          !q ||
          isPlaceholder(q.id) ||
          typeof b.source !== 'string' ||
          !b.source.trim() ||
          b.source.length > 30000
        )
          throw err(400, 'Invalid problem or source (max 30,000 characters).');
        if (b.language !== undefined) q.language = b.language;
        if (!slugs.includes(q.language)) throw err(400, 'Unknown language');
        if (!(await runnableLanguages()).includes(q.language))
          throw err(503, 'Choose JavaScript or TypeScript to run locally.');
        const tests = await db.all(
          'SELECT input,expected FROM test_cases WHERE question_id=? AND hidden=0 ORDER BY id',
          [q.id],
        );
        if (b.input !== undefined) {
          if (typeof b.input !== 'string' || b.input.length > 4000)
            throw err(400, 'Use at most 4000 characters of custom input.');
          tests.splice(0, tests.length, { input: b.input, expected: '' });
        }
        if (!tests.length) throw err(409, 'No public examples for this question.');
        if (inFlight.has(user.id)) throw err(409, 'A submission is already running.');
        inFlight.add(user.id);
        try {
          let result;
          try {
            result = await judge({ source: b.source, language: q.language, tests, showOutput: true });
          } catch {
            throw err(503, 'The execution service is unavailable. Try again later.');
          }
          if (b.input !== undefined && ['Wrong Answer', 'Accepted'].includes(result.status)) {
            result.status = 'Executed';
            result.details = 'Custom input · ungraded';
            delete result.total;
            delete result.passed;
            delete result.examples[0].expected;
          }
          return json(res, 200, result);
        } finally {
          inFlight.delete(user.id);
        }
      }
      if (path === '/api/submissions' && method === 'POST') {
        limit('submit:' + user.id, 12, 60000);
        const b = await body(req),
          q = await db.get('SELECT id,language,xp FROM questions WHERE id=?', [String(b.questionId || '')]);
        if (
          !q ||
          isPlaceholder(q.id) ||
          typeof b.source !== 'string' ||
          !b.source.trim() ||
          b.source.length > 30000
        )
          throw err(400, 'Invalid problem or source (max 30,000 characters).');
        if (b.language !== undefined) q.language = b.language;
        if (!slugs.includes(q.language)) throw err(400, 'Unknown language');
        if (!(await runnableLanguages()).includes(q.language))
          throw err(503, 'Choose JavaScript or TypeScript to run locally.');
        let battle = null;
        if (b.battleId) {
          battle = await db.get('SELECT * FROM battles WHERE id=?', [String(b.battleId)]);
          if (
            !battle ||
            battle.question_id !== q.id ||
            ![battle.host_id, battle.guest_id].includes(user.id) ||
            battle.status !== 'active' ||
            Number(battle.ends_at) <= Date.now()
          )
            throw err(409, 'Battle is not active for this question.');
        }
        const tests = await db.all(
          'SELECT input,expected,hidden FROM test_cases WHERE question_id=? ORDER BY id',
          [q.id],
        );
        if (!tests.length) throw err(409, 'No tests for this question.');
        const submitted = Date.now(),
          id = randomUUID();
        if (inFlight.has(user.id)) throw err(409, 'A submission is already running.');
        inFlight.add(user.id);
        try {
          await db.run(
            'INSERT INTO submissions(id,user_id,question_id,language,battle_id,source,status,total,created_at) VALUES(?,?,?,?,?,?,?, ?,?)',
            [
              id,
              user.id,
              q.id,
              q.language,
              battle?.id || null,
              b.source,
              'Pending',
              tests.length,
              Date.now(),
            ],
          );
          let r;
          try {
            r = await judge({ source: b.source, language: q.language, tests });
          } catch {
            r = {
              status: 'Judge Unavailable',
              passed: 0,
              total: tests.length,
              elapsedMs: null,
              memoryKb: null,
              details: 'The execution service could not complete the request. Try again later.',
            };
          }
          await db.run(
            'UPDATE submissions SET status=?,passed=?,total=?,elapsed_ms=?,memory_kb=?,details=? WHERE id=?',
            [r.status, r.passed, r.total, r.elapsedMs ?? null, r.memoryKb ?? null, r.details || '', id],
          );
          let award = 0,
            bonus = 0;
          if (r.status === 'Accepted' && r.passed === tests.length && r.total === tests.length) {
            const result = await db.run(
              'INSERT INTO solves(user_id,question_id,language,submission_id,xp,solved_at) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,question_id,language) DO NOTHING',
              [user.id, q.id, q.language, id, q.xp, Date.now()],
            );
            award = result.changes ? q.xp : 0;
            if (result.changes) bonus = await speedAward(db, user.id, q.id, submitted);
            if (battle)
              await roomInfo(db, await db.get('SELECT * FROM battles WHERE id=?', [battle.id]), user);
            if (battle)
              await db.run(
                "UPDATE battles SET status='finished',winner_id=? WHERE id=? AND status='active' AND winner_id IS NULL AND ends_at>=?",
                [user.id, battle.id, Date.now()],
              );
          }
          return json(res, 200, { id, ...r, bonus, awarded: award });
        } finally {
          inFlight.delete(user.id);
        }
      }
      if (path === '/api/battles/quick' && method === 'POST') {
        await body(req);
        const pairing = matchmaking.then(() => quickMatch(db, user));
        matchmaking = pairing.catch(() => {});
        return json(res, 200, { room: await pairing });
      }
      if (path === '/api/battles' && method === 'POST') {
        const b = await body(req);
        if (b.questionId !== undefined) throw err(400, 'Battle problems are assigned automatically.');
        const choices = (
          await db.all("SELECT id FROM questions WHERE difficulty IN ('Easy','Medium')")
        ).filter((q) => !isPlaceholder(q.id));
        const q = chooseProblem(choices);
        const id = randomUUID(),
          code = randomBytes(4).toString('hex').toUpperCase();
        await db.run(
          "INSERT INTO battles(id,code,question_id,host_id,status,created_at) VALUES(?,?,?,?,'waiting',?)",
          [id, code, q.id, user.id, Date.now()],
        );
        return json(res, 200, {
          room: await roomInfo(db, await db.get('SELECT * FROM battles WHERE id=?', [id]), user),
        });
      }
      if (path === '/api/battles/join' && method === 'POST') {
        const b = await body(req),
          code = clean(b.code, 8).toUpperCase(),
          room = await db.get('SELECT * FROM battles WHERE code=?', [code]);
        if (!room || room.code.startsWith('Q')) throw err(404, 'Room not found.');
        if (isPlaceholder(room.question_id)) throw err(409, 'This challenge is retired.');
        if (room.host_id === user.id || room.guest_id === user.id)
          return json(res, 200, { room: await roomInfo(db, room, user) });
        const now = Date.now(),
          result = await db.run(
            "UPDATE battles SET guest_id=?,status='active',started_at=?,ends_at=? WHERE id=? AND status='waiting' AND guest_id IS NULL",
            [user.id, now, now + 10 * 60000, room.id],
          );
        if (!result.changes) throw err(409, 'Room is full or closed.');
        return json(res, 200, {
          room: await roomInfo(db, await db.get('SELECT * FROM battles WHERE id=?', [room.id]), user),
        });
      }
      if (/^\/api\/battles\/[\w-]+\/leave$/.test(path) && method === 'POST') {
        const id = path.split('/')[3],
          b = await db.get('SELECT * FROM battles WHERE id=?', [id]);
        if (!b) throw err(404, 'Room not found.');
        const room = await roomInfo(db, b, user);
        if (room.status === 'waiting')
          await db.run("UPDATE battles SET status='expired' WHERE id=? AND status='waiting'", [id]);
        if (room.status === 'active')
          await db.run(
            "UPDATE battles SET status='finished',winner_id=? WHERE id=? AND status='active' AND ends_at>?",
            [user.id === room.host_id ? room.guest_id : room.host_id, id, Date.now()],
          );
        return json(res, 200, {
          room: await roomInfo(db, await db.get('SELECT * FROM battles WHERE id=?', [id]), user),
        });
      }
      if (path === '/api/battles/current' && method === 'GET') {
        const room = await db.get(
          "SELECT * FROM battles WHERE (host_id=? OR guest_id=?) AND status IN ('waiting','active') ORDER BY created_at DESC LIMIT 1",
          [user.id, user.id],
        );
        return json(res, 200, { room: room ? await roomInfo(db, room, user) : null });
      }
      if (/^\/api\/battles\/[\w-]+$/.test(path) && method === 'GET') {
        const room = await db.get('SELECT * FROM battles WHERE id=?', [path.split('/').pop()]);
        if (!room) throw err(404, 'Room not found.');
        return json(res, 200, { room: await roomInfo(db, room, user) });
      }
      if (path === '/api/admin/questions' && method === 'POST') {
        if (user.role !== 'admin') throw err(403, 'Administrator required.');
        const b = await body(req),
          lang = clean(b.language, 10),
          title = clean(b.title, 100),
          difficulty = clean(b.difficulty, 10),
          topic = clean(b.topic, 80),
          description = clean(b.description, 3000),
          input = clean(b.input_format, 500),
          output = clean(b.output_format, 500),
          starter = clean(b.starter, 10000),
          hint = clean(b.hint, 500),
          quiz = clean(b.quiz_question, 500),
          options = b.quiz_options,
          answer = b.quiz_answer,
          tests = b.tests;
        if (
          !slugs.includes(lang) ||
          !['Easy', 'Medium', 'Hard'].includes(difficulty) ||
          ![title, topic, description, input, output, hint, quiz].every(Boolean) ||
          !Array.isArray(options) ||
          options.length !== 4 ||
          options.some((x) => typeof x !== 'string' || !x.trim() || x.length > 300) ||
          new Set(options).size !== 4 ||
          !options.includes(answer) ||
          !Array.isArray(tests) ||
          tests.length < 11 ||
          tests.length > 24 ||
          tests.some(
            (t) =>
              !t ||
              typeof t.input !== 'string' ||
              typeof t.expected !== 'string' ||
              t.input.length > 2000 ||
              t.expected.length > 2000,
          )
        )
          throw err(400, 'Provide required problem, quiz and 11–24 tests (at least ten hidden).');
        const id = randomUUID();
        await db.run(
          'INSERT INTO questions(id,language,title,difficulty,topic,description,input_format,output_format,starter,hint,quiz_question,quiz_options,quiz_answer,xp,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
          [
            id,
            lang,
            title,
            difficulty,
            topic,
            description,
            input,
            output,
            starter,
            hint,
            quiz,
            JSON.stringify(options),
            answer,
            { Easy: 20, Medium: 50, Hard: 100 }[difficulty],
            Date.now(),
          ],
        );
        for (let i = 0; i < tests.length; i++)
          await db.run('INSERT INTO test_cases(id,question_id,input,expected,hidden) VALUES(?,?,?,?,?)', [
            id + '-' + i,
            id,
            tests[i].input,
            tests[i].expected,
            i ? 1 : 0,
          ]);
        return json(res, 201, { id });
      }
      throw err(404, 'Endpoint not found.');
    } catch (e) {
      if (!res.headersSent)
        json(res, e.status || 500, { error: e.status ? e.message : 'Unexpected server error.' });
      if (!e.status) console.error(e.message);
    }
  });
  server.requestTimeout = 180000;
  return {
    server,
    db,
    close: async () => {
      clearInterval(cleanup);
      await new Promise((r) => server.close(r));
      if (!provided) await db.close();
    },
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { server, db, close } = await createApp();
  const lan = process.argv.includes('--lan');
  const addresses = Object.values(networkInterfaces())
    .flat()
    .filter(
      (x) =>
        x.family === 'IPv4' && !x.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address),
    )
    .map((x) => x.address);
  const host = lan
    ? addresses.includes(process.env.HOST)
      ? process.env.HOST
      : addresses[0]
    : process.env.HOST || '127.0.0.1';
  if (!host) throw Error('Connect to a private network before starting LAN mode.');
  const port = Number(process.env.PORT || 3000);
  server.listen(port, host, () =>
    console.log(
      'CodeArena: http://' +
        host +
        ':' +
        port +
        ' | database: ' +
        db.kind +
        ' | judge: ' +
        (judgeConfigured() ? 'local + Judge0' : 'local JS / TS'),
    ),
  );
  for (const sig of ['SIGINT', 'SIGTERM']) process.once(sig, () => close().then(() => process.exit(0)));
}
