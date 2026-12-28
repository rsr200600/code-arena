import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { bank } from '../database/quiz-bank.mjs';
export const botId = 'arena-bot';
export const roundMs = 30000,
  revealMs = 8000;
const fail = (status, message) => {
  throw Object.assign(Error(message), { status });
};
function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function deck() {
  // Decide the bot's skill and picks before play. Never read its rival's answers.
  const accuracy = randomInt(65, 86);
  const speed = randomInt(3500, 7000);
  return shuffle(bank)
    .slice(0, 15)
    .map(({ topic, prompt, options }) => {
      const choices = shuffle(options),
        key = choices.indexOf(options[0]);
      return {
        topic,
        prompt,
        choices,
        key,
        delay: Math.min(
          roundMs - 2500,
          speed + prompt.length * 55 + randomInt(0, 8500) + (randomInt(5) === 0 ? 5500 : 0),
        ),
        pick: randomInt(100) < accuracy ? key : (key + randomInt(1, 4)) % 4,
      };
    });
}
export async function quizBoard(db, since) {
  const scores = await db.all(
    `SELECT u.id,u.handle,p.fighter,SUM(g.points) AS points,COUNT(*) AS played,SUM(CASE WHEN g.winner=u.id THEN 1 ELSE 0 END) AS wins FROM
 (SELECT host AS player,host_score AS points,winner FROM quiz_matches WHERE phase='finished' AND ended>=?
 UNION ALL SELECT guest AS player,guest_score AS points,winner FROM quiz_matches WHERE phase='finished' AND ended>=?) g
 JOIN users u ON g.player=u.id LEFT JOIN player_style p ON p.user_id=u.id WHERE u.id<>? GROUP BY u.id,u.handle,p.fighter ORDER BY SUM(g.points) DESC,u.handle LIMIT 200`,
    [since, since, botId],
  );
  return scores.map((p, i) => ({ ...p, rank: i + 1, points: +p.points, played: +p.played, wins: +p.wins }));
}
export function quizService(db, clock = Date.now) {
  // One Node host sequences joins, answers and deadline transitions. Matches survive restarts.
  let tail = Promise.resolve();
  const serial = (fn) => {
    const r = tail.then(fn);
    tail = r.catch(() => {});
    return r;
  };
  const byId = (id) => db.get('SELECT * FROM quiz_matches WHERE id=?', [id]);
  async function save(m, s) {
    m.state = JSON.stringify(s);
    await db.run(
      'UPDATE quiz_matches SET guest=?,phase=?,state=?,ended=?,winner=?,host_score=?,guest_score=? WHERE id=?',
      [m.guest, m.phase, m.state, m.ended, m.winner, ...s.score, m.id],
    );
    if (m.phase === 'finished' && m.winner && m.winner !== botId)
      await db.run(
        'INSERT INTO rewards(user_id,reason,xp,created_at) VALUES(?,?,30,?) ON CONFLICT DO NOTHING',
        [m.winner, 'quiz:' + m.id, m.ended],
      );
  }
  function begin(m, s, guest, at) {
    m.guest = guest;
    m.phase = 'playing';
    s.at = at;
    s.cards = deck();
    s.picks = [null, null];
  }
  async function tick(m, at = clock()) {
    const s = JSON.parse(m.state),
      old = m.phase;
    if (m.phase === 'waiting') {
      if (s.quick && at >= s.at + 12000) begin(m, s, botId, s.at + 12000);
      else if (at > s.at + 600000) m.phase = 'cancelled';
    }
    while (m.phase === 'playing' || m.phase === 'reveal') {
      const q = s.cards[s.round];
      if (m.phase === 'playing') {
        if (m.guest === botId && at >= s.at + q.delay) s.picks[1] = q.pick;
        const end = s.at + roundMs;
        if (at < end && s.picks.includes(null)) break;
        s.delta = s.picks.map((v, i) => {
          const d = v === q.key ? 15 : -15;
          s.score[i] += d;
          return d;
        });
        s.history.push({
          prompt: q.prompt,
          answer: q.choices[q.key],
          letters: s.picks.map((x) => (x === null ? null : 'ABCD'[x])),
          correctLetter: 'ABCD'[q.key],
          picks: s.picks.map((x) => q.choices[x] ?? 'Timeout'),
          delta: s.delta,
        });
        m.phase = 'reveal';
        s.at = Math.min(end, at);
      }
      if (at < s.at + revealMs) break;
      s.at += revealMs;
      if (s.round === 14) {
        m.phase = 'finished';
        m.ended = s.at;
        m.winner = s.score[0] === s.score[1] ? null : s.score[0] > s.score[1] ? m.host : m.guest;
        break;
      }
      s.round++;
      s.picks = [null, null];
      m.phase = 'playing';
    }
    if (old !== m.phase || JSON.stringify(s) !== m.state) await save(m, s);
    return s;
  }
  async function view(m, user) {
    if (!m) return null;
    const side = [m.host, m.guest].indexOf(user.id);
    if (side < 0) fail(403, 'Private match.');
    const s = await tick(m);
    const players = await db.all(
      'SELECT u.id,u.handle,p.fighter FROM users u LEFT JOIN player_style p ON p.user_id=u.id WHERE u.id=? OR u.id=?',
      [m.host, m.guest],
    );
    const q = s.cards?.[s.round],
      reveal = ['reveal', 'finished'].includes(m.phase);
    return {
      id: m.id,
      code: s.quick ? null : m.code,
      phase: m.phase,
      side,
      quick: s.quick,
      round: s.round,
      score: s.score,
      winner: m.winner,
      now: clock(),
      duration: m.phase === 'playing' ? roundMs : m.phase === 'reveal' ? revealMs : s.quick ? 12000 : 600000,
      deadline:
        s.at +
        (m.phase === 'waiting' ? (s.quick ? 12000 : 600000) : m.phase === 'playing' ? roundMs : revealMs),
      players: [m.host, m.guest].map((id) => players.find((p) => p.id === id) || null),
      ...(q
        ? {
            prompt: q.prompt,
            choices: q.choices,
            topic: q.topic,
            locked: s.picks.map((v) => v !== null),
            mine: s.picks[side],
          }
        : {}),
      ...(reveal ? { correct: q.key, picks: s.picks, delta: s.delta } : {}),
      ...(m.phase === 'finished' ? { history: s.history } : {}),
    };
  }
  async function handle(user, action, b) {
    let m;
    if (['current', 'quick', 'create', 'join'].includes(action)) {
      m = await db.get(
        "SELECT * FROM quiz_matches WHERE (host=? OR guest=?) AND phase IN ('waiting','playing','reveal') ORDER BY started DESC LIMIT 1",
        [user.id, user.id],
      );
      if (m) await tick(m);
      if (action === 'current' || (m && !['finished', 'cancelled'].includes(m.phase))) return view(m, user);
      const quick = action === 'quick';
      if (quick || action === 'join') {
        m = quick
          ? await db.get(
              "SELECT * FROM quiz_matches WHERE phase='waiting' AND code LIKE 'Z%' AND started>? ORDER BY started LIMIT 1",
              [clock() - 12000],
            )
          : await db.get("SELECT * FROM quiz_matches WHERE code=? AND code NOT LIKE 'Z%'", [
              String(b.code || '').toUpperCase(),
            ]);
        if (m) {
          const s = await tick(m);
          if (m.phase !== 'waiting' || m.host === user.id) fail(409, 'Room closed.');
          begin(m, s, user.id, clock());
          await save(m, s);
          return view(m, user);
        }
        if (!quick) fail(404, 'Check your quiz room code.');
      }
      const id = randomUUID(),
        code = (quick ? 'Z' : '') + randomBytes(4).toString('hex').toUpperCase(),
        at = clock();
      await db.run("INSERT INTO quiz_matches(id,code,host,phase,state,started) VALUES(?,?,?,'waiting',?,?)", [
        id,
        code,
        user.id,
        JSON.stringify({ quick, round: 0, score: [0, 0], history: [], at }),
        at,
      ]);
      return view(await byId(id), user);
    }
    m = await byId(String(b.id || ''));
    if (!m) fail(404, 'Match not found.');
    const i = [m.host, m.guest].indexOf(user.id);
    if (i < 0) fail(403, 'Private match.');
    if (action === 'answer') {
      const at = clock(),
        s = await tick(m, at);
      if (
        m.phase !== 'playing' ||
        b.round !== s.round ||
        s.picks[i] !== null ||
        ![0, 1, 2, 3].includes(b.choice)
      )
        fail(409, 'This round is already locked.');
      s.picks[i] = b.choice;
      await save(m, s);
    } else if (action === 'cancel' && m.phase === 'waiting') {
      m.phase = 'cancelled';
      await save(m, JSON.parse(m.state));
    }
    return view(m, user);
  }
  return {
    run: (...args) => serial(() => handle(...args)),
    sweep: () =>
      serial(async () => {
        for (const m of await db.all(
          "SELECT * FROM quiz_matches WHERE phase IN ('waiting','playing','reveal')",
        ))
          await tick(m);
      }),
  };
}
