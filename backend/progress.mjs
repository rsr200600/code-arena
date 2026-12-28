import { randomInt, createHash } from 'node:crypto';
export const day = (t) => new Date(+t).toISOString().slice(0, 10);
export async function startClock(db, user, id) {
  const now = Date.now();
  const q = await db.get('SELECT id FROM questions WHERE id=?', [id]);
  if (!q) return null;
  await db.run(
    'INSERT INTO practice_clock(user_id,question_id,started,deadline) VALUES(?,?,?,?) ON CONFLICT DO NOTHING',
    [user, id, now, now + randomInt(8, 16) * 60000],
  );
  const t = await db.get('SELECT * FROM practice_clock WHERE user_id=? AND question_id=?', [user, id]);
  const hintAt = +t.started + 60000;
  return {
    now,
    deadline: +t.deadline,
    hintAt,
    ...(now >= hintAt ? await db.get('SELECT hint FROM questions WHERE id=?', [id]) : {}),
  };
}
export async function speedAward(db, user, id, submitted) {
  const t = await db.get('SELECT * FROM practice_clock WHERE user_id=? AND question_id=?', [user, id]);
  if (!t || submitted >= +t.deadline) return 0;
  const amount = Math.ceil((3 * (t.deadline - submitted)) / (t.deadline - t.started)) * 5;
  const r = await db.run(
    'INSERT INTO rewards(user_id,reason,xp,created_at) VALUES(?,?,?,?) ON CONFLICT DO NOTHING',
    [user, 'speed:' + id, amount, submitted],
  );
  return r.changes ? amount : 0;
}
export async function progress(db, user, solves, checks, drafts) {
  const uid = user.id,
    today = day(Date.now());
  const [subs, sessions, quiz, duels, starts] = await Promise.all([
    db.all(
      "SELECT created_at,status,elapsed_ms FROM submissions WHERE user_id=? AND status NOT IN ('Pending','Judge Unavailable')",
      [uid],
    ),
    db.get('SELECT COUNT(*) AS times FROM player_sessions WHERE user_id=?', [uid]),
    db.all(
      "SELECT winner,ended,CASE WHEN host=? THEN host_score ELSE guest_score END AS points FROM quiz_matches WHERE (guest=? OR host=?) AND phase='finished'",
      [uid, uid, uid],
    ),
    db.all("SELECT winner_id FROM battles WHERE (guest_id=? OR host_id=?) AND status='finished'", [uid, uid]),
    db.all('SELECT started FROM player_sessions WHERE user_id=? ORDER BY started DESC LIMIT 5', [uid]),
  ]);
  const calendar = {};
  for (const t of [
    ...subs.map((s) => s.created_at),
    ...checks.map((q) => q.answered_at),
    ...quiz.map((q) => q.ended),
  ])
    calendar[day(t)] = (calendar[day(t)] || 0) + 1;
  const accepted = subs.filter((s) => s.status === 'Accepted');
  const dailySolves = new Set(solves.filter((s) => day(s.solved_at) === today).map((s) => s.question_id));
  const missions = [
    [
      'target',
      'Practice checks',
      'Pass checks on three different challenges.',
      3,
      checks.filter((q) => day(q.answered_at) === today).length,
      20,
    ],
    [
      'code',
      'Save a draft',
      'Save a solution in the editor.',
      1,
      Number(drafts.some((d) => day(d.updated_at) === today)),
      10,
    ],
    [
      'globe',
      'Language switch',
      'Pass practice checks in two languages.',
      2,
      new Set(checks.filter((q) => day(q.answered_at) === today).map((q) => q.language)).size,
      25,
    ],
    ['bolt', 'First clear', 'Solve one new challenge today.', 1, dailySolves.size, 25],
    [
      'swords',
      'Quiz night',
      'Finish a quiz match.',
      1,
      quiz.filter((q) => day(q.ended) === today).length,
      20,
    ],
    ['flame', 'Double clear', 'Solve two distinct challenges today.', 2, dailySolves.size, 40],
  ];
  const hash = (v) =>
    createHash('sha256')
      .update(uid + today + v[0])
      .digest('hex');
  const starter = day(user.created_at) === today;
  const choices = starter
    ? [
        ['user', 'Join the arena', 'Create a player account.', 1, 1, 10],
        missions[1],
        ...missions
          .filter((m) => !['code', 'flame'].includes(m[0]))
          .sort((a, b) => hash(a).localeCompare(hash(b)))
          .slice(0, 1),
      ]
    : missions.sort((a, b) => hash(a).localeCompare(hash(b))).slice(0, 3);
  const tasks = [];
  for (const [ic, name, desc, goal, value, reward] of choices) {
    const key = today + ':' + ic;
    if (value >= goal)
      await db.run(
        'INSERT INTO rewards(user_id,reason,xp,created_at) VALUES(?,?,?,?) ON CONFLICT DO NOTHING',
        [uid, key, reward, Date.now()],
      );
    tasks.push({ ic, name, desc, goal, done: Math.min(goal, value), reward, color: '#64dfad' });
  }
  const bonuses = await db.get('SELECT COALESCE(SUM(xp),0) AS total FROM rewards WHERE user_id=?', [uid]);
  const times = accepted.filter((s) => s.elapsed_ms != null).map((s) => +s.elapsed_ms);
  // Attribute activity to the most recent sign-in window, even with overlapping devices.
  const recent = starts.map(({ started }, index) => {
    const inside = (t) =>
      Number(t) >= Number(started) && (!index || Number(t) < Number(starts[index - 1].started));
    return {
      started: Number(started),
      attempts: subs.filter((v) => inside(v.created_at)).length,
      clears: solves.filter((v) => inside(v.solved_at)).length,
      checks: checks.filter((v) => inside(v.answered_at)).length,
      points: quiz.filter((v) => inside(v.ended)).reduce((sum, v) => sum + Number(v.points), 0),
    };
  });
  return {
    tasks,
    recent,
    bonus: +bonuses.total,
    calendar,
    attempts: subs.length,
    acceptedCount: accepted.length,
    sessions: +sessions.times,
    quizGames: quiz.length,
    quizWins: quiz.filter((q) => q.winner === uid).length,
    quizPoints: quiz.reduce((a, q) => a + Number(q.points), 0),
    duels: duels.length,
    duelWins: duels.filter((d) => d.winner_id === uid).length,
    avgMs: times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null,
  };
}
