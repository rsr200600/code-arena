function routeToPage() {
  const next =
    '#' +
    page +
    (page === 'workspace' ? '/' + activeChallenge.id : page === 'battles' && quizMode ? '/quiz' : '');
  if (location.hash !== next)
    history[location.hash ? 'pushState' : 'replaceState'](null, '', location.pathname + next);
}
function routeFromHash() {
  if (!data) return;
  const [name, key] = location.hash.slice(1).split('/');
  if (name === 'workspace' && challenges().some((c) => c.id === key)) return openChallenge(key);
  if (name === 'battles') quizMode = key === 'quiz' || (!!match && match.phase !== 'finished');
  const valid =
    Object.hasOwn(renderers, name) && name !== 'workspace' && (name !== 'admin' || user().role === 'admin');
  const dest = valid ? name : /^[a-f0-9]{8}$/i.test(invite) ? 'battles' : 'dashboard';
  if (!location.hash) {
    page = dest;
    render();
  } else navigate(dest);
}
window.addEventListener('hashchange', routeFromHash);

function leaderboardPage() {
  const quiz = duelBoard === 'quiz',
    list = duelBoard ? duelRanks : rankData(),
    me = list.find((p) => p.id === user().id);
  const metric = (p) =>
    quiz
      ? p.points + ' pts'
      : duelBoard
        ? p.wins + (Number(p.wins) === 1 ? ' win' : ' wins')
        : p.solved + ' solved';
  const rows = (players, demo = false) =>
    players
      .map(
        (p, i) =>
          `<div class="standing ${!demo && i === 0 ? 'podium-card' : ''} ${p.id === user().id ? 'self' : ''}"><strong>${demo ? '—' : '#' + p.rank}</strong>${portrait(p)}<b>${E(p.handle)}${p.id === user().id ? ' · You' : ''}</b> <strong>${metric(p)}</strong>${!demo && !duelBoard ? `<small>${nf(p.xp)} XP</small>` : !demo && quiz ? `<small>${p.wins}/${p.played} won</small>` : ''}</div>`,
      )
      .join('');
  const copy = quiz
    ? 'Total points from finished quizzes. Each answer adds or costs 15 points.'
    : duelBoard
      ? 'Most coding duels won, including forfeits.'
      : 'Each accepted problem counts once per language. Ranked XP breaks ties.';
  return (
    title('Leaderboard', copy, '<button class="secondary" data-action="refresh-rank">Refresh</button>') +
    `<div class="board-controls"><div class="modes">${[
      [false, 'code', 'Solutions'],
      [true, 'duels', 'Duel wins'],
      ['quiz', 'quiz', 'Quiz points'],
    ]
      .map(
        ([state, key, text]) =>
          `<button data-action="board" data-value="${key}" aria-pressed="${duelBoard === state}">${text}</button>`,
      )
      .join('')}</div>
 <div class="modes">${[
   ['all', 'All time'],
   ['week', 'Last 7 days'],
 ]
   .map(
     ([v, t]) =>
       `<button aria-pressed="${rankPeriod === v}" data-action="rank-period" data-value="${v}">${t}</button>`,
   )
   .join('')}</div>
 ${duelBoard ? '' : `<select class="control" aria-label="Ranking language" id="quickRanks">${['all', ...langs.map((l) => l.slug)].map((l) => `<option value="${l}" ${rankLang === l ? 'selected' : ''}>${label(l)}</option>`).join('')}</select>`}</div>
 <section class="card standings"><h2>${me ? 'Your rank · #' + me.rank + ' · ' + metric(me) : 'Top players'}</h2>${rows(list) || `<p class="muted">No results here yet. ${duelBoard ? 'Finish a match' : 'Submit a solution'} to join the board.</p>`}</section>
 ${data.demo.length && rankPeriod === 'all' && (duelBoard || rankLang === 'all') ? `<details class="card standings" ${list.length < 3 ? 'open' : ''}><summary>Demo players · excluded from ranks</summary>${rows(data.demo, true)}</details>` : ''}`
  );
}
function insightPanel() {
  const s = stats(),
    i = s.insight,
    solved = new Set(s.solvedIds);
  const days = Array.from({ length: 84 }, (_, n) =>
    new Date(Date.now() - (83 - n) * 86400000).toISOString().slice(0, 10),
  );
  const count = days.filter((d) => i.calendar[d]).length;
  const meters = (key, names) =>
    names
      .map((name) => {
        const pool = challenges().filter((c) => c[key] === name),
          n = pool.filter((c) => solved.has(c.id)).length;
        return `<div class="mastery"><span>${E(name)}</span><meter min="0" max="${pool.length}" value="${n}"></meter><b>${n}/${pool.length}</b></div>`;
      })
      .join('');
  return `<section class="card insight"><div><div class="kicker">Level ${s.level} &nbsp; · &nbsp; ${250 - (s.totalXP % 250)} XP to level ${s.level + 1}</div>
 <h2>${solved.size} / ${challenges().length} problems solved</h2>${meters('difficulty', ['Easy', 'Medium', 'Hard'])}</div>
 <div><div class="kicker">Last 12 weeks &nbsp; · &nbsp; UTC</div><h2>${count} active day${count === 1 ? '' : 's'}</h2><div class="heat">${days.map((d) => `<span title="${d} · ${i.calendar[d] || 0} activities" style="--level:${Math.min(1, (i.calendar[d] || 0) * 0.22)}"></span>`).join('')}</div><small>Submissions, practice checks and quizzes</small></div>
 <div class="numbers">${[
   ['Sign-in sessions', i.sessions],
   ['Acceptance', i.attempts ? Math.round((i.acceptedCount / i.attempts) * 100) + '%' : '—'],
   ['Submissions', i.attempts],
   ['Avg. accepted run', i.avgMs == null ? '—' : i.avgMs + ' ms'],
   ['Reward XP', '+' + i.bonus],
   ['Duels won', i.duelWins + '/' + i.duels],
   ['Quizzes won', i.quizWins + '/' + i.quizGames],
   ['Quiz points', i.quizPoints],
 ]
   .map(([k, v]) => `<div><strong>${v}</strong>${k}</div>`)
   .join('')}</div>
 <details><summary>Progress by topic</summary>${meters('topic', [...new Set(challenges().map((c) => c.topic))].sort())}</details>
 <details><summary>Last five sign-ins</summary><p class="muted">Activity between sign-ins across all devices</p>${i.recent.map((r) => `<div class="sign-in"><b>${E(new Date(r.started).toLocaleString())}</b><span>${r.attempts} submissions · ${r.clears} new solutions · ${r.checks} checks · ${r.points} quiz pts</span></div>`).join('')}</details></section>`;
}

let timing = null,
  clockRetry = 0;
async function getTiming(id) {
  const uid = user().id;
  clockRetry = Date.now() + 5000;
  try {
    const r = await api('/clock', { method: 'POST', body: { id } });
    if (data?.user.id === uid && activeChallenge?.id === id) {
      timing = { ...r, offset: r.now - Date.now(), id };
      updateClock();
    }
  } catch (e) {
    toast(e.message);
  }
}
function updateClock() {
  const el = document.querySelector('#bonusTimer'),
    hint = document.querySelector('#tip');
  if (!el || !data || !timing || timing.id !== activeChallenge?.id) return;
  const now = Date.now() + timing.offset,
    left = timing.deadline - now,
    wait = timing.hintAt - now;
  const got = stats().solvedIds.includes(timing.id);
  const amount = Math.ceil((3 * left) / (timing.deadline - timing.hintAt + 60000)) * 5;
  if (got || left <= 0)
    el.textContent = got ? 'Solved · keep practicing' : 'Speed window closed · base XP still available';
  else {
    if (!el.querySelector('.dial'))
      el.innerHTML = `<div class="bonus-box">${dial('practiceClock', 'Left')}<b></b>${clockSwitch()}</div>`;
    drawDial(el.querySelector('.dial'), left, timing.deadline - timing.hintAt + 60000);
    el.querySelector('.bonus-box>b').textContent = '+' + amount + ' speed XP';
  }
  if (!hint) return;
  if (wait > 0) hint.textContent = hideClock ? '' : 'Hint unlocks in ' + Math.ceil(wait / 1000) + 's';
  else if (timing.hint != null) {
    if (!hint.querySelector('details'))
      hint.innerHTML = `<details><summary>Reveal hint</summary><p>${E(timing.hint)}</p></details>`;
  } else if (Date.now() > clockRetry) getTiming(timing.id);
}
setInterval(updateClock, 500);

const editorPrefs = { font: 14, indent: 2, wrap: true };
try {
  const p = JSON.parse(localStorage.getItem('arena-editor'));
  if ([12, 14, 16, 18, 20].includes(p?.font) && [2, 4, 8].includes(p.indent) && typeof p.wrap === 'boolean')
    Object.assign(editorPrefs, { font: p.font, indent: p.indent, wrap: p.wrap });
} catch {}
function controls() {
  const select = (label, k, values) =>
    `<label>${label} <select data-pref="${k}">${values.map((v) => `<option ${editorPrefs[k] === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
  return `<details class="prefs"><summary>Editor settings</summary>${select('Font size', 'font', [12, 14, 16, 18, 20])}${select('Indent', 'indent', [2, 4, 8])}<label><input type="checkbox" data-pref="wrap" ${editorPrefs.wrap ? 'checked' : ''}> Wrap lines</label><small>Ctrl / ⌘ + Enter runs examples or custom input</small></details>`;
}
document.addEventListener('change', (e) => {
  const k = e.target.dataset.pref;
  if (k) {
    remember();
    editorPrefs[k] = k === 'wrap' ? e.target.checked : Number(e.target.value);
    try {
      localStorage.setItem('arena-editor', JSON.stringify(editorPrefs));
    } catch {}
    render();
    document.querySelector('.prefs').open = true;
  }
  if (e.target.id === 'traceRate') {
    playbackDelay = Number(e.target.value);
    if (playTimer) {
      stopTrace();
      replay('play');
    }
  }
  if (e.target.id === 'scrub') {
    stopTrace();
    step = Number(e.target.value);
    document.querySelector('#trace').innerHTML = lesson();
  }
});
document.addEventListener('keydown', (e) => {
  if (
    page === 'workspace' &&
    (e.ctrlKey || e.metaKey) &&
    e.key === 'Enter' &&
    e.target.closest('.editor-card')
  ) {
    e.preventDefault();
    document.querySelector('[data-action=run-examples]')?.click();
  }
});
function learn(c) {
  const topic = c.topic;
  const [id, video] = /Prefix/.test(topic)
    ? ['prefix', '8hly31xKli0']
    : /Greedy/.test(topic)
      ? ['greedy', '8hly31xKli0']
      : /Two pointers/.test(topic)
        ? ['pointers', '8hly31xKli0']
        : /Math|Arithmetic|Number/.test(topic)
          ? ['math', '8hly31xKli0']
          : /Graph/.test(topic)
            ? ['path', 'RBSGKlAvoiM']
            : /Dynamic/.test(topic)
              ? ['dp', 'oBt53YbR9Kk']
              : /tree|Stack|Linked|Hash/i.test(topic)
                ? ['structures', 'RBSGKlAvoiM']
                : /Sorting|Searching/.test(topic)
                  ? ['search', '8hly31xKli0']
                  : ['scan', '8hly31xKli0'];
  return `<div class="learn">Learn while you solve · ${E(topic)}<br><a target="_blank" rel="noopener" href="patterns.html#${id}">Read the pattern ↗</a> &nbsp; <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${video}">Watch a lesson ↗</a>${lessons[c.id] ? ' &nbsp; <button class="text-btn" data-action="reveal">Replay example</button>' : ''}</div>`;
}

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-frame]');
  if (!target) return;
  stopTrace();
  step = Number(target.dataset.frame);
  document.querySelector('#trace').innerHTML = lesson();
  document.querySelector('[data-frame="' + step + '"]').focus({ preventScroll: true });
});
