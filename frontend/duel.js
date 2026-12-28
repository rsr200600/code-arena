const recruits = {
  jet: 'Jet',
  pixel: 'Pixel',
  onyx: 'Onyx',
  luna: 'Luna',
  spark: 'Spark',
  ash: 'Ash',
  reef: 'Reef',
  sol: 'Sol',
  neo: 'Neo',
  jade: 'Jade',
  cobalt: 'Cobalt',
  flare: 'Flare',
};
const paints = [
  '#ffbf39',
  '#ff78ae',
  '#91ceff',
  '#ffda72',
  '#c6f95a',
  '#55e4de',
  '#ff7770',
  '#cfdeef',
  '#7bd6ff',
  '#fc84b4',
  '#b6becb',
  '#d4f9ff',
  '#fbea42',
  '#e9a577',
  '#43dacc',
  '#ffa34d',
  '#b4f14e',
  '#59fbaa',
  '#489dff',
  '#fa5664',
];
function fighterBody(id, mood = '') {
  const n = Object.keys(fighters).indexOf(id);
  return `<span class="unit chassis-${n % 5} visor-${n % 4} ${mood}" aria-hidden="true" style="--paint:${paints[n]}"><i class="boots"></i><i class="vest"></i><i class="helm"><i class="mask"></i></i><i class="glove"></i><i class="glove front"></i></span>`;
}
let quizMode = false,
  match = null,
  quizOffset = 0,
  revision = 0,
  syncing = false,
  audioContext,
  sound = true;
function resetQuiz() {
  revision++;
  quizMode = false;
  match = null;
}
function tone(hit) {
  if (!sound || !audioContext) return;
  const a = audioContext,
    o = a.createOscillator(),
    g = a.createGain(),
    t = a.currentTime;
  o.type = hit ? 'sine' : 'triangle';
  o.frequency.setValueAtTime(hit ? 480 : 180, t);
  o.frequency.exponentialRampToValueAtTime(hit ? 930 : 55, t + 0.18);
  g.gain.setValueAtTime(0.09, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(t + 0.24);
}
function modeSwitch() {
  return `<div class="modes"><button data-duel="coding" aria-pressed="${!quizMode}">${icon('code')} Coding duel</button><button data-duel="quiz" aria-pressed="${quizMode}">${icon('bolt')} Quiz fight</button></div>`;
}
function quizPage() {
  const m = match;
  const top = title(
    'Battle Zone',
    '15 questions · 15 seconds each · +15 correct / −15 wrong or missed',
    `<button data-duel="audio" class="secondary">Sound ${sound ? 'on' : 'off'}</button>`,
  );
  if (!m)
    return (
      top +
      modeSwitch() +
      `<section class="duel-banner"><button class="battle-look" data-go="profile" aria-label="Choose fighter">${portrait(user(), 'model')}<span>${fighters[fighterId(user())]} ›</span></button>
 <div class="eyebrow">100 questions &nbsp; / &nbsp; 10 topics</div><h2>QUIZ <em>VS</em></h2>
 <button class="primary" data-duel="quick">${icon('bolt')} Quick match</button> <button class="text-btn" data-duel="ranks">Quiz leaderboard ›</button></section>
 <p class="muted">Find another player in 12 seconds or face Circuit Bot. Win for 30 bonus XP.</p>
 <div class="profile-layout match-forms"><section class="card"><h2>Host a quiz</h2><p>Share a private code with a friend. Round one starts when they join.</p><button class="primary" data-duel="create">Create quiz room</button></section>
 <form id="quizJoin" class="card"><h2>Join a friend</h2><label class="form-label" for="quizCode">Room code</label><input id="quizCode" class="control form-field" required maxlength="8" pattern="[A-Fa-f0-9]{8}" placeholder="8-character code"><button class="primary">Join quiz</button></form></div>`
    );
  const waiting = m.phase === 'waiting',
    end = m.phase === 'finished',
    show = m.phase === 'reveal',
    locked = m.mine != null;
  const sides = m.players
    .map((p, i) => {
      const hit = show ? m.delta[i] > 0 : end ? m.winner === p.id : false;
      const mood = show || (end && m.winner) ? (hit ? 'strike' : 'droop') : '';
      const status = waiting
        ? p
          ? 'Ready'
          : 'Searching…'
        : end
          ? hit
            ? p.id === 'arena-bot'
              ? 'Winner'
              : 'Winner · +30 XP'
            : m.winner
              ? 'Runner-up'
              : 'Draw'
          : show
            ? (hit ? '+15' : '−15') + ' · ' + E(m.choices[m.picks[i]] ?? 'Time up')
            : m.locked[i]
              ? 'Locked in'
              : 'Thinking…';
      return `<div class="contender ${mood}"><b>${p ? E(p.id === 'arena-bot' ? 'Circuit Bot' : p.handle) + (m.side === i ? ' · You' : '') : 'Player 2'}</b><div class="fighter-stage">${p ? fighterBody(fighterId(p), mood) : '?'}</div><strong>${m.score[i]}</strong><span>${status}</span></div>`;
    })
    .join('<em>VS</em>');
  const stage = `<div class="ring">${sides}</div>`;
  if (waiting)
    return (
      top +
      `<section class="card fight">${stage}<h2>${m.quick ? 'Searching for a rival' : 'Share your quiz code'}</h2>${m.quick ? 'Circuit Bot joins in' : `<div class="battle-code">${E(m.code)}</div>Room expires in`} <b id="quizClock"></b><p><button class="secondary" data-duel="cancel">Cancel</button></p></section>`
    );
  if (end)
    return (
      top +
      `<section class="card fight">${stage}<h2>${m.winner ? (m.winner === user().id ? 'Victory! +30 XP' : E(m.players[1 - m.side].handle) + ' wins') : 'Match drawn'}</h2>
 <p>You answered ${m.history.filter((h) => h.delta[m.side] > 0).length} of 15 correctly.</p><button class="primary" data-duel="reset">Play again</button> <button class="secondary" data-duel="ranks">Quiz leaderboard</button>
 <h3>Round recap</h3>${m.history.map((h, i) => `<details><summary>${i + 1}. ${E(h.prompt)} · ${h.delta[m.side] > 0 ? '+15' : '−15'}</summary>Answer: ${E(h.answer)}<p>${h.picks.map((v, j) => E(m.players[j].handle) + ' → ' + E(v)).join(' · ')}</p></details>`).join('')}</section>`
    );
  return (
    top +
    `<section class="card fight">${stage}<div class="round-meta"><b>${m.round + 1} / 15 &nbsp; · &nbsp; ${E(m.topic)}</b><strong id="quizClock"></strong></div><div class="progress"><span id="timeBar"></span></div>
 <h2>${E(m.prompt)}</h2><div class="answers">${m.choices.map((v, i) => `<button data-duel="answer" data-index="${i}" ${locked || show ? 'disabled' : ''} class="${show && i === m.correct ? 'right' : m.mine === i ? (show ? 'miss' : 'picked') : ''}"><b>${'ABCD'[i]}</b>${E(v)}</button>`).join('')}</div>
 <p role="status">${show ? 'Correct answer · ' + E(m.choices[m.correct]) : locked ? 'Locked in. Waiting for your rival…' : 'Pick one answer. You can’t change it once locked.'}</p></section>`
  );
}
function showQuizTime() {
  const el = document.getElementById('quizClock');
  if (!el || !match) return;
  const left = Math.max(0, match.deadline - (Date.now() + quizOffset));
  el.textContent =
    match.phase === 'reveal' ? 'Next in ' + Math.ceil(left / 1000) : timeFmt(Math.ceil(left / 1000));
  const bar = document.getElementById('timeBar');
  if (bar) bar.style.width = Math.min(100, (100 * left) / (match.phase === 'playing' ? 15000 : 2600)) + '%';
}
async function sendMatch(action, body = {}) {
  const version = ++revision;
  const state = action === 'state',
    read = state || action === 'current';
  try {
    const { match: m } = await api(
      '/match/' + action + (state ? '?id=' + match.id : ''),
      read ? {} : { method: 'POST', body },
    );
    if (!data || version !== revision || !m) return;
    quizOffset = m.now - Date.now();
    const changed =
      !match ||
      m.id !== match.id ||
      m.phase !== match.phase ||
      m.round !== match.round ||
      String(m.locked) !== String(match.locked);
    match = m.phase === 'cancelled' ? null : m;
    if (!changed) return;
    if (m.phase === 'playing' && m.round === 0 && !m.locked.some(Boolean) && page !== 'battles')
      toast('Quiz started · return to Battle Zone');
    quizMode = true;
    if (m.phase === 'reveal') tone(m.delta[m.side] > 0);
    if (page === 'battles') {
      render();
      showQuizTime();
      if (m.phase === 'playing' && !m.locked.some(Boolean)) window.scrollTo(0, 0);
    }
    if (m.phase === 'finished') {
      await refresh();
      if (data && ['dashboard', 'missions', 'analytics', 'profile', 'achievements'].includes(page)) render();
      if (data && page === 'leaderboard') await loadRank();
      toast(m.winner === user().id ? 'Quiz won · +30 XP' : 'Quiz complete · scores updated');
    }
  } catch (e) {
    if (!state) {
      toast(e.message);
      if (page === 'battles' && data) render();
    }
  }
}
setInterval(showQuizTime, 150);
setInterval(async () => {
  if (!data || !match || match.phase === 'finished' || syncing) return;
  syncing = true;
  try {
    await sendMatch('state');
  } finally {
    syncing = false;
  }
}, 550);
async function playMatch(action, body) {
  if (syncing && action !== 'answer' && action !== 'cancel') return;
  if (window.AudioContext && sound) {
    audioContext ??= new AudioContext();
    audioContext.resume().catch(() => {});
  }
  syncing = true;
  try {
    await sendMatch(action, body);
  } finally {
    syncing = false;
  }
}
document.addEventListener('submit', (event) => {
  if (event.target.id !== 'quizJoin') return;
  event.preventDefault();
  playMatch('join', { code: document.querySelector('#quizCode').value.trim() });
});
document.addEventListener('click', (event) => {
  const b = event.target.closest('[data-duel]');
  if (!b) return;
  const a = b.dataset.duel;
  if (a === 'audio') {
    sound = !sound;
    b.textContent = sound ? 'Sound on' : 'Sound off';
    return;
  }
  if (a === 'quiz' || a === 'coding' || a === 'reset') {
    quizMode = a !== 'coding';
    if (a === 'reset') match = null;
    render();
    return;
  }
  if (a === 'ranks') {
    duelBoard = 'quiz';
    duelRanks = [];
    navigate('leaderboard');
    return;
  }
  if (a === 'answer') document.querySelectorAll('[data-duel=answer]').forEach((btn) => (btn.disabled = true));
  playMatch(a, { id: match?.id, round: match?.round, choice: Number(b.dataset.index) });
});
