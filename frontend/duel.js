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
function modeSwitch() {
  return `<div class="modes"><button data-duel="coding" aria-pressed="${!quizMode}">${icon('code')} Coding duel</button><button data-duel="quiz" aria-pressed="${quizMode}">${icon('bolt')} Quiz fight</button></div>`;
}
function quizPage() {
  const m = match;
  const top = title(
    'Battle Zone',
    '15 questions · 30 seconds each · +15 correct / −15 wrong or missed',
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
  return matchView(m);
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
    if (m.phase === 'playing' && !m.locked.some(Boolean)) soundEffect('start');
    if (m.phase === 'reveal') soundEffect(m.delta[m.side] > 0 ? 'hit' : 'miss');
    if (m.phase === 'finished') soundEffect(m.winner === user().id ? 'victory' : 'end');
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
}, 400);
async function playMatch(action, body) {
  if (syncing && action !== 'answer' && action !== 'cancel') return;
  enableAudio();
  if (action === 'answer') soundEffect('lock');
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
  if (a === 'clock') {
    toggleClock();
    return;
  }
  if (a === 'audio') {
    sound = !sound;
    savePreference('sound', sound);
    b.textContent = sound ? 'Sound on' : 'Sound off';
    b.setAttribute('aria-pressed', String(sound));
    if (sound) {
      enableAudio();
      soundEffect('lock');
    }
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

let hideClock = false,
  lastTick = '';
try {
  sound = localStorage.getItem('arena-sound') !== 'false';
  hideClock = localStorage.getItem('arena-hideClock') === 'true';
} catch {}
function savePreference(k, v) {
  try {
    localStorage.setItem('arena-' + k, String(v));
  } catch {}
}
function enableAudio() {
  if (!sound || !window.AudioContext) return;
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  } catch {}
}
function soundEffect(event) {
  const ctx = audioContext;
  if (!sound || !ctx || document.hidden) return;
  // Short synthesized interface effects, with distinct envelopes for success and error.
  const [from, to, duration, level, wave] = {
    lock: [640, 440, 0.075, 0.05, 'sine'],
    tick: [720, 600, 0.056, 0.035, 'sine'],
    hit: [400, 1300, 0.24, 0.08, 'sine'],
    miss: [230, 74, 0.34, 0.095, 'triangle'],
    victory: [180, 1070, 0.62, 0.1, 'triangle'],
    end: [250, 112, 0.45, 0.07, 'sine'],
    start: [330, 600, 0.13, 0.05, 'sine'],
  }[event];
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    now = ctx.currentTime;
  o.type = wave;
  o.frequency.setValueAtTime(from, now);
  o.frequency.exponentialRampToValueAtTime(to, now + duration);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(level, now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(now + duration + 0.01);
}
function clockSwitch() {
  return `<button class="text-btn clock-toggle" data-duel="clock" aria-pressed="${hideClock}">${icon('clock')} ${hideClock ? 'Show' : 'Hide'} timer</button>`;
}
function toggleClock() {
  hideClock = !hideClock;
  savePreference('hideClock', hideClock);
  document.querySelectorAll('.clock-toggle').forEach((b) => (b.outerHTML = clockSwitch()));
  showQuizTime();
  updateClock();
}
function dial(id, label) {
  return `<div class="dial" id="${id}" role="timer" aria-label="${label}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="100"/><circle cx="50" cy="50" r="46" pathLength="100"/></svg><div>${icon('clock')}<b></b><small>${label}</small></div></div>`;
}
function drawDial(el, left, total) {
  const sec = Math.ceil(Math.max(0, left) / 1000);
  el.classList.toggle('hidden-time', hideClock);
  el.classList.toggle('urgent', !hideClock && sec <= 5);
  el.style.setProperty('--left', Math.max(0, Math.min(100, (100 * left) / total)));
  const text = hideClock ? 'Hidden' : total > 60000 ? timeFmt(sec) : String(sec);
  if (el.querySelector('b').textContent !== text) el.querySelector('b').textContent = text;
}
function showQuizTime() {
  const el = document.querySelector('#quizClock');
  if (!el || !match) return;
  const left = match.deadline - Date.now() - quizOffset;
  drawDial(el, left, match.duration);
  const tick = match.id + ':' + match.round + ':' + Math.ceil(left / 1000);
  if (
    !hideClock &&
    match.phase === 'playing' &&
    match.mine == null &&
    left > 0 &&
    left <= 5000 &&
    tick !== lastTick
  ) {
    lastTick = tick;
    soundEffect('tick');
  }
}
function pickLabel(name, letter, value, delta) {
  const correct = delta == null || delta > 0;
  return `<div class="pick-row ${delta == null ? 'key' : correct ? 'right' : 'miss'}"><div>${name}</div><b>${letter ? '<i>' + E(letter) + '</i>' : ''}${E(value)}</b><span>${icon(correct ? 'check' : 'close')} ${delta == null ? 'Correct' : delta > 0 ? '+15' : '−15'}</span></div>`;
}
function compareAnswers(h, side) {
  return `<div class="comparison">
 ${pickLabel('Your answer', h.letters?.[side], h.picks[side], h.delta[side])}
 ${pickLabel('Opponent’s answer', h.letters?.[1 - side], h.picks[1 - side], h.delta[1 - side])}
 ${pickLabel('Correct answer', h.correctLetter, h.answer)}
 </div>`;
}
function matchView(m) {
  const waiting = m.phase === 'waiting',
    end = m.phase === 'finished',
    show = m.phase === 'reveal',
    locked = m.mine != null;
  const sides = [m.side, 1 - m.side].map((i) => {
    const p = m.players[i],
      me = i === m.side;
    const hit = show ? m.delta[i] > 0 : end && m.winner === p.id;
    const mood = show || (end && m.winner) ? (hit ? 'strike' : 'droop') : '';
    const status = waiting
      ? p
        ? 'Ready'
        : 'Searching…'
      : end
        ? hit
          ? 'Winner'
          : m.winner
            ? 'Runner-up'
            : 'Draw'
        : show
          ? hit
            ? 'Correct'
            : m.picks[i] === null
              ? 'Time up'
              : 'Incorrect'
          : m.locked[i]
            ? 'Locked in'
            : 'Choosing…';
    return `<div class="contender ${mood}"><div class="fighter-stage">${p ? portrait(p, 'duelist') : '?'}</div>
 <div class="score-info"><small>${me ? 'You' : 'Opponent'}</small><b>${p ? E(p.id === 'arena-bot' ? 'Circuit Bot' : p.handle) : 'Waiting'}</b><strong>${m.score[i]}</strong>
 <span>${mood ? icon(hit ? 'check' : 'close') : ''}${status}</span></div></div>`;
  });
  const center = end
    ? '<em>VS</em>'
    : dial(
        'quizClock',
        waiting ? (m.quick ? 'Match' : 'Room') : show ? (m.round === 14 ? 'Results' : 'Next') : 'Sec',
      );
  const stage = `<div class="ring">${sides[0]}${center}${sides[1]}</div>`;
  const tools = `<div class="ring-tools"><b>${icon('swords')} Quiz fight</b>${!end ? clockSwitch() : ''}<button data-duel="audio" class="text-btn" aria-pressed="${sound}">Sound ${sound ? 'on' : 'off'}</button></div>`;
  let body;
  if (waiting)
    body = `<h2>${m.quick ? 'Searching for a rival' : 'Share your quiz code'}</h2>${m.quick ? 'Circuit Bot joins after 12 seconds.' : `<div class="battle-code">${E(m.code)}</div>Send this code to a friend. The quiz starts when they join.`}<p><button class="secondary" data-duel="cancel">Cancel</button></p>`;
  else if (end)
    body = `<h2>${m.winner ? (m.winner === user().id ? 'Victory! +30 XP' : E(m.players[1 - m.side].handle) + ' wins') : 'Match drawn'}</h2>
 <p>You answered ${m.history.filter((h) => h.delta[m.side] > 0).length} of 15 correctly.</p><button class="primary" data-duel="reset">Play again</button> <button class="secondary" data-duel="ranks">Quiz leaderboard</button>
 <h3>Round recap</h3>${m.history.map((h, i) => `<details><summary>${i + 1}. ${E(h.prompt)} · ${h.delta[m.side] > 0 ? '+15' : '−15'}</summary>${compareAnswers(h, m.side)}</details>`).join('')}`;
  else {
    const markers = Array.from(
      { length: 15 },
      (_, i) => `<i class="${i === m.round ? 'now' : i < m.round ? 'past' : ''}"></i>`,
    ).join('');
    body = `<div class="round-meta"><b>${m.round + 1} / 15</b><div>${markers}</div>${E(m.topic)}</div><h2>${E(m.prompt)}</h2>`;
    if (show) {
      const right = m.delta[m.side] > 0;
      body +=
        `<div class="response ${right ? 'good' : 'bad'}" role="status">${icon(right ? 'checkcircle' : 'close')} ${right ? 'Correct!' : m.mine === null ? 'Time’s up' : 'Incorrect'} ${right ? '+15' : '−15'} points</div>` +
        compareAnswers(
          {
            picks: m.picks.map((i) => m.choices[i] ?? 'No answer'),
            letters: m.picks.map((i) => 'ABCD'[i]),
            answer: m.choices[m.correct],
            correctLetter: 'ABCD'[m.correct],
            delta: m.delta,
          },
          m.side,
        );
    } else {
      body += `<div class="answers">${m.choices.map((v, i) => `<button data-duel="answer" data-index="${i}" ${locked ? 'disabled' : ''} class="${m.mine === i ? 'picked' : ''}"><b>${'ABCD'[i]}</b>${E(v)}${m.mine === i ? icon('lock') : ''}</button>`).join('')}</div>
 <p role="status">${locked ? `Your answer is locked · ${'ABCD'[m.mine]}. Waiting for your opponent…` : 'Choose once to lock in · +15 correct / −15 wrong or missed'}</p>`;
    }
  }
  return `<section class="card fight ${m.phase}">${tools}${stage}${body}</section>`;
}
