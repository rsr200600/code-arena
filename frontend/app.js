'use strict';
const icons = {
  layout:
    '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16"/>',
  swords:
    '<path d="m4 4 3.5 1L20 17.5 17.5 20 5 7.5 4 4Zm16 0-3.5 1L13 8.5M11 15l-4.5 5M4 17l3 3m10-3 3 3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  trophy:
    '<path d="M7 3h10v5a5 5 0 0 1-10 0V3ZM7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 2v5m-4 3h8m-9 0 1-3h6l1 3"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
  chart: '<path d="M3 3v18h18M7 16v-4m5 4V7m5 9V5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  settings:
    '<path d="M10 3h4l.7 2.6 2.1.9 2.4-1.3 2.6 2.6-1.3 2.4.9 2.1 2.6.7v3.7l-2.6.7-.9 2.1 1.3 2.4-2.6 2.6-2.4-1.3-2.1.9-.7 2.6h-4l-.7-2.6-2.1-.9-2.4 1.3-2.6-2.6 1.3-2.4-.9-2.1L0 16.7v-3.7l2.6-.7.9-2.1-1.3-2.4 2.6-2.6 2.4 1.3 2.1-.9z" transform="scale(.82) translate(2 -1)"/><circle cx="12" cy="12" r="3"/>',
  gem: '<path d="m3 8 4-5h10l4 5-9 13L3 8ZM3 8h18M7 3l5 18 5-18"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  chevrondown: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  play: '<path d="m8 5 12 7-12 7V5Z" fill="currentColor" stroke="none"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>',
  flame: '<path d="M13 2c1 5-2 6-2 10 0 1 1 2 2 2 2-1 2-4 2-6 4 4 5 6 5 9a8 8 0 0 1-16 0c0-5 4-9 9-15Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  checkcircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 4-5 14 0 18M12 3c5 4 5 14 0 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z"/>',
  shield: '<path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6l9-4Z"/><path d="m8 12 3 3 5-6"/>',
  book: '<path d="M12 5C8 2 3 3 3 5v14c4-2 6-2 9 1 3-3 5-3 9-1V5c0-2-5-3-9 0v15"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  save: '<path d="M4 3h13l4 4v14H3V3h1Z"/><path d="M7 3v6h9V3M7 21v-8h10v8"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  rocket:
    '<path d="M9 15c-3-2-2-7 2-10 4-3 10-3 10-3s0 6-3 10c-3 4-8 5-10 2Zm1-6-5 1-3 4 5 1m8 0-1 5-4 2-1-5"/><circle cx="16" cy="7" r="2"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  filter: '<path d="M4 7h16M7 12h10m-7 5h4"/>',
};
function icon(n) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (icons[n] || icons.info) +
    '</svg>'
  );
}
function initIcons(el = document) {
  el.querySelectorAll('[data-icon]').forEach((n) => {
    n.innerHTML = icon(n.dataset.icon);
  });
}
const E = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m],
  );
const nf = (x) => Number(x || 0).toLocaleString('en-IN');
const langs = [
  { slug: 'typescript', name: 'TypeScript', abbr: 'TS', class: '', color: '#65bfff' },
  { slug: 'python', name: 'Python', abbr: 'Py', class: 'py', color: '#e9c968' },
  { slug: 'c', name: 'C', abbr: 'C', class: '', color: '#7cafff' },
  { slug: 'cpp', name: 'C++', abbr: 'C++', class: 'cpp', color: '#66e3c8' },
  { slug: 'javascript', name: 'JavaScript', abbr: 'JS', class: '', color: '#f0d96a' },
  { slug: 'java', name: 'Java', abbr: 'Java', class: '', color: '#faab7a' },
];
const label = (l) => langs.find((x) => x.slug === l)?.name || 'Global';
const pages = {
  dashboard: 'Dashboard',
  challenges: 'Challenges',
  workspace: 'Challenge workspace',
  battles: 'Battle Zone',
  missions: 'Missions',
  leaderboard: 'Leaderboard',
  achievements: 'Achievements',
  analytics: 'Analytics',
  profile: 'My Profile',
  settings: 'Settings',
  admin: 'Admin',
};
let topic = '',
  duelBoard = false,
  duelRanks = [];
const invite = new URLSearchParams(location.search).get('join') || '';
let challengePageNumber = 0;
const challengePageSize = 24;
let data = null,
  page = 'dashboard',
  authMode = location.search.includes('admin=1') ? 'signup' : 'login',
  challengeLang = 'all',
  difficulty = 'All',
  query = '',
  rankLang = 'all',
  rankPeriod = 'all',
  weeklyRanks = [],
  activeChallenge = null,
  quizChoice = null,
  verdict = null,
  submitting = false,
  room = null,
  roomTimer = null,
  chartPeriod = 'This week',
  reducedMotion = false;
try {
  reducedMotion = localStorage.getItem('codearena-motion') === 'true';
} catch {}
const content = () => document.querySelector('#content');
const user = () => data.user,
  stats = () => data.stats;
const challenges = () => data.questions;
const rankData = () => (rankPeriod === 'week' ? weeklyRanks : data.rankings[rankLang] || []);

const fighters = {
  blaze: 'Blaze',
  rush: 'Rush',
  frost: 'Frost',
  ronin: 'Ronin',
  volt: 'Volt',
  tide: 'Tide',
  ember: 'Ember',
  echo: 'Echo',
  ...recruits,
};
const fighterId = (p) => (Object.hasOwn(fighters, p?.fighter) ? p.fighter : 'blaze');
function portrait(player, cls = 'rank-avatar') {
  const id = fighterId(player);
  const n = Object.keys(recruits).indexOf(id);
  // Rectangles in the 1122 × 1402 recruit atlas, shared across the roster and HUD.
  let crop = '';
  if (n >= 0) {
    const row = Math.floor(n / 4),
      full = cls === 'model';
    const x = full
      ? [143, 417, 696, 976][n % 4]
      : [146, 423, 701, 984, 144, 426, 701, 978, 145, 428, 696, 978][n];
    const y = [0, 423, 875][row],
      h = full ? [421, 447, 482][row] : [129, 135, 142][row],
      w = full ? h * 0.54 : h;
    crop = `--slice:${(100 * (x - w / 2)) / (1122 - w)}% ${(100 * y) / (1402 - h)}%;--zoom:${112200 / w}% auto;--accent:${paints[n + 8]}`;
  }
  return `<div class="${cls} fighter ${id} ${n >= 0 ? 'recruit' : ''}" style="${crop}" title="${fighters[id]}"></div>`;
}
function roster(selected = fighterId(user())) {
  const current = fighterId(user());
  const ids = Object.keys(fighters);
  const index = ids.indexOf(selected);
  const name = fighters[selected];
  return `<section class="roster card" aria-label="Fighter selection" data-fighter-preview="${selected}">
  <div class="showcase ${selected}">
   <span class="serial">FIGHTER &nbsp; ${String(index + 1).padStart(2, '0')} / ${ids.length}</span>
   ${portrait({ fighter: selected }, 'model')}
   <button data-action="preview" data-value="${ids[(index + ids.length - 1) % ids.length]}" aria-label="Previous fighter">${icon('chevron')}</button>
   <button data-action="preview" data-value="${ids[(index + 1) % ids.length]}" aria-label="Next fighter">${icon('chevron')}</button>
  </div>
  <div class="locker">
   <div class="section-title"><h2>Choose your fighter</h2><span class="current-fighter">${icon('check')} ${fighters[current]} equipped</span></div>
   <p class="muted">Your fighter sets your avatar, battle look and theme color.</p>
   <div class="lineup">${Object.entries(fighters)
     .map(
       ([id, label]) =>
         `<button data-action="preview" class="${id}" data-value="${id}" aria-pressed="${id === selected}" aria-label="Preview ${label}">
     ${portrait({ fighter: id }, 'portrait')}<strong>${label}</strong></button>`,
     )
     .join('')}
   </div>
   <div class="loadout ${selected}">
    <strong aria-live="polite">${name}</strong>
    <button class="primary" data-action="equip" data-value="${selected}" ${current === selected ? 'disabled' : ''}>${current === selected ? 'Equipped' : 'Equip ' + name}</button>
   </div>
  </div>
 </section>`;
}
function setHeader() {
  const u = user(),
    s = stats();
  document.querySelector('#headerName').textContent = u.name;
  document.body.dataset.fighter = fighterId(u);
  if (Object.hasOwn(recruits, fighterId(u)))
    document.body.style.setProperty('--accent', paints[Object.keys(fighters).indexOf(fighterId(u))]);
  else document.body.style.removeProperty('--accent');
  document.querySelector('.avatar.mini').outerHTML = portrait(u, 'avatar mini');
  document.querySelector('#headerTier').textContent = s.tier;
  document.querySelector('#sideTier').textContent = s.tier + ' League';
  document.querySelector('#sideXP').textContent = nf(s.totalXP) + ' XP';
  document.querySelector('#sideXPNext').textContent = nf(s.level * 250);
  document.querySelector('#sideProgress').style.width = ((s.totalXP % 250) / 250) * 100 + '%';
  document.querySelector('#sideLevel').textContent = s.level;
  document.querySelector('#navCount').textContent = challenges().length;
  document.querySelector('#adminNav').hidden = u.role !== 'admin';
  document.body.classList.toggle('no-motion', reducedMotion);
  document.querySelector('.notice-dot').hidden = true;
}
async function api(path, { method = 'GET', body } = {}) {
  const opts = { method, credentials: 'same-origin', headers: { Accept: 'application/json' } };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const response = await fetch('/api' + path, opts);
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 && data) {
      data = null;
      showAuth();
    }
    throw new Error(result.error || 'Request failed.');
  }
  return result;
}
let lessons = {},
  editor;
async function refresh() {
  const before = data;
  data = await api('/bootstrap');
  if (before?.user.id === user().id) {
    const newlyDone = stats().insight.tasks.filter(
      (t) => t.goal === t.done && before.stats.insight.tasks.some((b) => t.ic === b.ic && b.done < b.goal),
    );
    if (newlyDone.length)
      setTimeout(() => {
        if (data?.user.id === before.user.id)
          toast(newlyDone.map((t) => t.name + ' · +' + t.reward + ' XP').join(' / '));
      }, 1700);
  }
  lessons = Object.fromEntries(data.questions.map((c) => [c.id, c.guide]));
  setHeader();
}
let toastTimer;
function toast(msg) {
  const el = document.querySelector('#toast');
  el.textContent = msg;
  el.classList.add('toast-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('toast-show'), 3300);
}
function authForm(error = '') {
  const signup = authMode === 'signup';
  return (
    '<div class="auth-screen"><section class="auth-hero"><div class="brand"><div class="brand-mark">&lt;/&gt;</div><div><strong>CODE<span>ARENA</span></strong><small>THE CODING BATTLE</small></div></div><h1>ENTER THE <span>CODE ARENA</span></h1><p>Practice solo, race a friend in code or test your reflexes in a quiz fight.</p></section><section class="auth-panel"><div class="card auth-card"><h2>' +
    (signup ? 'Create an account' : 'Welcome back') +
    '</h2><p>' +
    (signup ? 'Choose the name your opponents will see.' : 'Sign in to continue practicing or join a duel.') +
    '</p>' +
    (error ? '<div class="auth-error" role="alert">' + E(error) + '</div>' : '') +
    '<form id="authForm">' +
    (signup
      ? '<label class="form-label" for="name">Display name</label><input class="control" id="name" name="name" maxlength="40" required><label class="form-label" for="handle">Player handle</label><input class="control" id="handle" name="handle" pattern="[A-Za-z0-9_]{3,24}" maxlength="24" required>'
      : '') +
    '<label class="form-label" for="email">Email</label><input class="control" id="email" name="email" type="email" maxlength="254" autocomplete="email" required><label class="form-label" for="password">Password</label><input class="control" id="password" name="password" type="password" minlength="' +
    (signup ? 8 : 1) +
    '" maxlength="128" autocomplete="' +
    (signup ? 'new-password' : 'current-password') +
    '" required>' +
    (signup
      ? '<small class="muted">8–128 characters, including a letter and a number.</small><label class="form-label" for="confirmPassword">Confirm password</label><input type="password" id="confirmPassword" autocomplete="new-password" class="control" required maxlength="128">' +
        (location.search.includes('admin=1')
          ? '<label class="form-label" for="adminKey">Setup key</label><input class="control" id="adminKey" name="adminKey" type="password" autocomplete="off" required>'
          : '')
      : '') +
    '<button type="submit" class="primary">' +
    (signup ? 'Create account' : 'Sign in') +
    '</button></form><p>' +
    (signup ? 'Already a player?' : 'New to CodeArena?') +
    ' <button class="text-btn" data-action="auth-toggle">' +
    (signup ? 'Sign in' : 'Create account') +
    '</button></p><a class="guide-link text-btn" href="guide.html" target="_blank" rel="noopener">' +
    icon('book') +
    ' How to play</a> <a class="admin-link" href="admin.html">Administrator setup</a></div></section></div>'
  );
}
function showAuth(error = '') {
  resetQuiz();
  document.body.style.removeProperty('--accent');
  closeMobile();
  delete document.body.dataset.fighter;
  stopTrace();
  editor?.destroy();
  editor = null;
  content().replaceChildren();
  scratch.clear();
  activeChallenge = null;
  verdict = null;
  weeklyRanks = [];
  clearInterval(roomTimer);
  roomTimer = null;
  room = null;
  duelBoard = false;
  duelRanks = [];
  document.querySelector('#appShell').hidden = true;
  document.querySelector('#authRoot').innerHTML = authForm(error);
  closeOverlay();
  initIcons();
}
function enterApp() {
  document.querySelector('#authRoot').innerHTML = '';
  document.querySelector('#appShell').hidden = false;
  window.scrollTo(0, 0);
  routeFromHash();
  sendMatch('current');
  api('/battles/current')
    .then((r) => {
      if (data && r.room && !room) {
        setRoom(r.room);
        renderTimer();
        if (page === 'battles' || page === 'dashboard') render();
      }
    })
    .catch((e) => toast(e.message));
}
function title(name, sub, action = '') {
  return '<div class="page-head"><div><h1>' + name + '</h1><p>' + sub + '</p></div>' + action + '</div>';
}
function stat(label, val, ic, col) {
  return (
    '<div class="card stat-card" style="--stat:' +
    col +
    '"><div class="stat-icon">' +
    icon(ic) +
    '</div><div class="stat-val"><strong>' +
    val +
    '</strong><small>' +
    label +
    '</small></div></div>'
  );
}
function tabs(current, action, allLabel = 'Global') {
  return ['all', ...langs.map((l) => l.slug)]
    .map(
      (l) =>
        '<button class="tab ' +
        (l === current ? 'active' : '') +
        '" data-action="' +
        action +
        '" data-value="' +
        l +
        '">' +
        (l === 'all' ? allLabel : label(l)) +
        '</button>',
    )
    .join('');
}
function rankRow(p) {
  return (
    '<div class="rank-row ' +
    (p.id === user().id ? 'me' : '') +
    '"><span class="rank-no">' +
    (p.id ? String(p.rank).padStart(2, '0') : '—') +
    '</span>' +
    portrait(p) +
    '<div class="rank-info"><strong>' +
    E(p.handle) +
    (p.id === user().id ? ' (You)' : '') +
    '</strong><small>' +
    E(p.name) +
    '</small></div><div class="rank-score">' +
    p.solved +
    '<small>solved</small></div></div>'
  );
}
function rankWidget() {
  const list = data.rankings[rankLang] || [],
    me = list.find((p) => p.id === user().id);
  const display = list.slice(0, 3);
  if (me && !display.some((p) => p.id === me.id)) display.push(me);
  return (
    '<section class="card rank-card"><div class="card-head"><h2>' +
    icon('trophy') +
    ' Rankings</h2><button class="text-btn" data-go="leaderboard">Full leaderboard</button></div><div class="tab-row">' +
    '<select id="quickRanks" aria-label="Dashboard ranking language">' +
    ['all', ...langs.map((l) => l.slug)]
      .map(
        (l) =>
          '<option value="' + l + '" ' + (l === rankLang ? 'selected' : '') + '>' + label(l) + '</option>',
      )
      .join('') +
    '</select>' +
    '</div><div class="ranking-list">' +
    display.map(rankRow).join('') +
    (!list.length && rankLang === 'all'
      ? data.demo
          .slice(0, 3)
          .map((p) => rankRow({ ...p, name: 'Demo player', rank: '—' }))
          .join('')
      : '') +
    (!list.length
      ? '<div class="empty">' +
        icon('trophy') +
        '<span>Pass all tests on a challenge to claim a spot.</span></div>'
      : '') +
    '</div><div class="rank-footer"><span>Your ' +
    label(rankLang) +
    ' rank</span><strong>' +
    (me ? '#' + me.rank : '—') +
    '</strong></div></section>'
  );
}
function missionData() {
  return stats().insight.tasks;
}
function missionWidget() {
  return (
    '<section class="card quest-card"><div class="card-head"><h2>' +
    icon('target') +
    ' Daily missions</h2><button class="text-btn" data-go="missions">View all</button></div><div class="quest-list">' +
    missionData()
      .map(
        (m) =>
          '<button class="quest-line" data-action="mission" data-value="' +
          m.ic +
          '"><div class="quest-icon">' +
          icon(m.done === m.goal ? 'check' : m.ic) +
          '</div><div class="quest-info"><div class="quest-title"><span>' +
          m.name +
          ' · +' +
          m.reward +
          ' XP' +
          '</span><span>' +
          m.done +
          '/' +
          m.goal +
          '</span></div><div class="progress"><span style="width:' +
          (m.done / m.goal) * 100 +
          '%;background:' +
          m.color +
          '"></span></div></div><span class="quest-reward">' +
          (m.done === m.goal ? 'Done' : 'Active') +
          '</span></button>',
      )
      .join('') +
    '</div></section>'
  );
}
function chart() {
  const days = chartPeriod === 'This week' ? stats().activity.slice(7) : stats().activity.slice(0, 7),
    max = Math.max(1, ...days.map((d) => d.count));
  return (
    '<section class="card activity-card"><div class="card-head"><h2>' +
    icon('chart') +
    ' Coding activity</h2><button class="text-btn" data-action="chart-period">' +
    chartPeriod +
    ' ' +
    icon('chevrondown') +
    '</button></div><div class="activity-body"><div class="chart-summary"><strong>' +
    days.reduce((a, b) => a + b.count, 0) +
    ' <span style="font-size:12px;color:#9aa3b9;font-weight:500">activities</span></strong><small>Accepted + practice</small></div><div class="chart-area" aria-label="Coding activity chart">' +
    days
      .map(
        (d) =>
          '<div class="chart-day" title="' +
          E(d.date) +
          ': ' +
          d.count +
          ' activities"><div class="bar" style="height:' +
          (d.count / max) * 100 +
          '%;opacity:' +
          (d.count ? 1 : 0.18) +
          '"></div><span>' +
          d.label +
          '</span></div>',
      )
      .join('') +
    '</div><div class="chart-bottom"></div></div></section>'
  );
}
function badges() {
  const s = stats();
  return [
    {
      name: 'First Blood',
      desc: 'First accepted solution',
      ic: 'bolt',
      color: '#66d9ff',
      unlocked: s.solved >= 1,
    },
    { name: 'On Fire', desc: 'Seven-day streak', ic: 'flame', color: '#ffba61', unlocked: s.streak >= 7 },
    {
      name: 'Logic Master',
      desc: '100 accepted solutions',
      ic: 'cpu',
      color: '#60df99',
      unlocked: s.solved >= 100,
    },
    { name: 'Diamond', desc: 'Reach 5,000 XP', ic: 'gem', color: '#f1c16d', unlocked: s.totalXP >= 5000 },
    {
      name: 'Quick Thinker',
      desc: '3 correct practice checks',
      ic: 'target',
      color: '#e8ce6b',
      unlocked: s.quizIds.length >= 3,
    },
    {
      name: 'Draft Builder',
      desc: 'Save a code draft',
      ic: 'terminal',
      color: '#73afed',
      unlocked: Object.keys(s.drafts).length >= 1,
    },
    {
      name: 'Polyglot',
      desc: 'Practice three languages',
      ic: 'globe',
      color: '#59d5c8',
      unlocked: s.practiceLanguages >= 3,
    },
    {
      name: 'Code Legend',
      desc: 'Reach 10,000 XP',
      ic: 'trophy',
      color: '#eebc7b',
      unlocked: s.totalXP >= 10000,
    },
  ];
}
function medal(b) {
  return (
    '<div class="badge-medal" style="--bc:' +
    b.color +
    ';opacity:' +
    (b.unlocked ? 1 : 0.38) +
    '">' +
    icon(b.ic) +
    '</div>'
  );
}
function recentBadges() {
  const list = badges()
    .sort((a, b) => Number(b.unlocked) - Number(a.unlocked))
    .slice(0, 4);
  return (
    '<section class="card badge-card"><div class="card-head"><h2>' +
    icon('award') +
    ' Achievements</h2><button class="text-btn" data-go="achievements">View all</button></div><div class="badge-list">' +
    list
      .map(
        (b) =>
          '<button class="badge-item" data-go="achievements" title="' +
          E(b.desc) +
          '">' +
          medal(b) +
          '<strong>' +
          b.name +
          '</strong><small>' +
          (b.unlocked ? 'Unlocked' : 'Locked') +
          '</small></button>',
      )
      .join('') +
    '</div></section>'
  );
}

function languageCard(l) {
  const count = stats().languageSolves[l.slug] || 0;
  const total = challenges().length;
  const rank = data.rankings[l.slug]?.find((p) => p.id === user().id)?.rank;
  const enabled = data.runnable.includes(l.slug);
  return `<button class="lang-card" style="--lc:${l.color}" data-action="open-language" data-value="${l.slug}">
    <div class="lang-head"><span class="lang-symbol ${l.class}">${l.abbr}</span>
    <span class="lang-rank">${enabled ? (rank ? '#' + rank : 'Ready') : 'Draft only'}</span></div>
    <div class="lang-name">${l.name}</div>
    <div class="lang-meta"><span>${count} / ${total} solved</span>${icon('chevron')}</div>
    <div class="progress"><span style="width:${Math.min(100, (count / total) * 100)}%"></span></div></button>`;
}
function sampleView(id, frame = 0) {
  const q = challenges().find((c) => c.id === id);
  if (id === 'py-sum') return '<sum-puzzle></sum-puzzle>';
  const guide = lessons[id];
  if (!guide)
    return `<div class="sample-io"><small>Example input</small><pre>${E(q.examples[0]?.input || '')}</pre><small>Output</small><pre>${E(q.examples[0]?.expected || '')}</pre></div>`;
  const [name, , , , values, frames] = guide;
  const [lit, caption, current = values] = frames[frame];
  return `<div class="sample-head"><strong>${E(name)}</strong><span>${frame + 1} / ${frames.length}</span></div>
  <div class="sample-stage">${diagram(id, current, lit, frame)}</div>
  <div class="sample-foot"><span aria-live="polite">${E(caption)}</span>
  <button class="icon-btn" data-action="sample-step" data-value="${(frame + 1) % frames.length}" aria-label="${frame === frames.length - 1 ? 'Restart example' : 'Next example step'}">${frame === frames.length - 1 ? '↻' : icon('chevron')}</button></div>`;
}
function featuredCard(list, index) {
  const q = list[index];
  const draft = stats().drafts[q.id] !== undefined;
  const solved = stats().solvedIds.includes(q.id);
  return `<div class="hero-content">
  <div class="eyebrow">${solved ? 'Practice again' : draft ? 'In progress' : 'Up next'} &nbsp; / &nbsp; +${q.xp} XP</div>
  <h2>${E(q.title)}</h2><p>${E(q.topic)} · ${E(q.difficulty)}</p>
  <button class="primary" data-action="open-challenge" data-value="${E(q.id)}">${icon('play')} ${draft ? 'Resume draft' : 'Start challenge'}</button>
  ${
    list.length > 1
      ? `<div class="problem-nav">
  ${index ? `<button class="text-btn cycle-problem back-problem" aria-label="Previous problem" data-action="cycle" data-value="${index - 1}">${icon('chevron')} Back</button>` : ''}
  <button class="text-btn cycle-problem next-problem" data-action="cycle" data-value="${(index + 1) % list.length}">${index ? 'Next' : 'Next problem'} ${icon('chevron')}</button></div>`
      : ''
  }
 </div><div class="sample" data-problem="${E(q.id)}">${sampleView(q.id)}</div>`;
}
function featuredList() {
  const s = stats();
  const priority = (q) =>
    s.solvedIds.includes(q.id) ? 3 : s.drafts[q.id] !== undefined ? 0 : q.id === 'py-sum' ? 1 : 2;
  return [...challenges()].sort((a, b) => priority(a) - priority(b));
}
function dashboard() {
  const s = stats(),
    global = data.rankings.all.find((p) => p.id === user().id)?.rank;
  const live = room && ['active', 'waiting'].includes(room.status);
  const progress = new Set(s.solvedIds.filter((id) => challenges().some((c) => c.id === id))).size;
  return (
    title(
      'Welcome back, ' + E(user().name) + '.',
      'Level ' + s.level + ' · ' + (250 - (s.totalXP % 250)) + ' XP to your next level',
      '<button class="secondary" data-go="battles">' +
        icon('swords') +
        (match && match.phase !== 'finished'
          ? 'Return to quiz'
          : live
            ? 'Return to duel'
            : 'Challenge a friend') +
        '</button>',
    ) +
    `<div class="upper-grid"><section class="hero" aria-label="Featured problem">${featuredCard(featuredList(), 0)}</section>${rankWidget()}</div>
 <div class="stats-grid">${stat('Total XP', nf(s.totalXP), 'bolt', '#ffbd48')}${stat('Problems cleared', progress + ' / ' + challenges().length, 'checkcircle', '#62e0ae')}${stat('Day streak', s.streak, 'flame', '#ffb865')}${stat('Global rank', global ? '#' + global : '—', 'trophy', '#74b7fa')}</div>
 <div class="mid-grid"><section class="arena-group">
 <div class="section-title"><h2>${icon('code')} Programming arenas</h2><button class="text-btn" data-action="open-language" data-value="all">All challenges ${icon('chevron')}</button></div>
 <div class="language-grid">${[...langs]
   .sort((a, b) => Number(data.runnable.includes(b.slug)) - Number(data.runnable.includes(a.slug)))
   .map(languageCard)
   .join('')}</div></section>${missionWidget()}</div>
 <div class="bottom-grid">${chart()}${recentBadges()}</div>`
  );
}
function listQuestions() {
  return challenges().filter(
    (c) =>
      (!topic || c.topic === topic) &&
      (difficulty === 'All' || c.difficulty === difficulty) &&
      [c.title, c.topic, c.description, label(c.language)]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
}
function challengeCard(c) {
  const s = stats();
  let status = (
    challengeLang === 'all' ? s.solvedIds.includes(c.id) : s.accepted.includes(c.id + ':' + challengeLang)
  )
    ? 'Accepted'
    : s.quizIds.includes(c.id)
      ? 'Practice completed'
      : s.drafts[c.id] !== undefined
        ? 'Draft saved'
        : c.topic;
  return (
    '<article class="card challenge-card"><div class="challenge-top"><span class="pill">' +
    label(
      challengeLang === 'all'
        ? data.runnable.includes(c.language)
          ? c.language
          : 'javascript'
        : challengeLang,
    ) +
    '</span><span class="pill difficulty ' +
    c.difficulty.toLowerCase() +
    '">' +
    c.difficulty +
    '</span></div><h3>' +
    E(c.title) +
    '</h3><p>' +
    E(c.description) +
    '</p><div class="challenge-foot"><span class="muted" style="font-size:12px">' +
    E(status) +
    '</span><button class="primary" data-action="open-challenge" data-value="' +
    E(c.id) +
    '">Open ' +
    icon('code') +
    '</button></div></article>'
  );
}
function challengeListHtml() {
  const l = listQuestions(),
    pages = Math.ceil(l.length / challengePageSize);
  challengePageNumber = Math.max(0, Math.min(challengePageNumber, pages - 1));
  if (!l.length) return '<div class="card empty">No challenges match your filters.</div>';
  return (
    l
      .slice(challengePageNumber * challengePageSize, (challengePageNumber + 1) * challengePageSize)
      .map(challengeCard)
      .join('') +
    '<nav class="challenge-pagination" aria-label="Challenge pages"><button class="secondary" data-action="challenge-prev" ' +
    (challengePageNumber === 0 ? 'disabled' : '') +
    '>Previous</button><span>Page ' +
    (challengePageNumber + 1) +
    ' of ' +
    pages +
    '</span><button class="secondary" data-action="challenge-next" ' +
    (challengePageNumber >= pages - 1 ? 'disabled' : '') +
    '>Next</button></nav>'
  );
}
function challengePage() {
  return (
    title('Challenges', 'Choose a problem. Run it in ' + data.runnable.map(label).join(', ') + '.') +
    '<div class="page-toolbar"><div class="segment">' +
    tabs(challengeLang, 'challenge-lang', 'Auto') +
    '</div><select class="control" id="topic" aria-label="Topic"><option value="">All topics</option>' +
    [...new Set(challenges().map((c) => c.topic))]
      .sort()
      .map((t) => '<option ' + (t === topic ? 'selected' : '') + '>' + E(t) + '</option>')
      .join('') +
    '</select><select class="control" id="difficulty"  aria-label="Difficulty">' +
    ['All', 'Easy', 'Medium', 'Hard']
      .map((d) => '<option ' + (d === difficulty ? 'selected' : '') + '>' + d + '</option>')
      .join('') +
    '</select><input class="control" id="challengeSearch" placeholder="Filter challenges" value="' +
    E(query) +
    '" aria-label="Filter challenges"><div class="flex-spacer"></div><span class="muted" style="font-size:13px" id="challengeCount">' +
    listQuestions().length +
    ' challenges</span></div><div class="challenge-list" id="challengeList">' +
    challengeListHtml() +
    '</div>'
  );
}
function missionsPage() {
  return (
    title('Daily missions', 'Rewards apply automatically. New missions arrive at midnight UTC.') +
    '<div class="mission-expanded">' +
    missionData()
      .map(
        (m) =>
          '<section class="card" style="--stat:' +
          m.color +
          '"><div class="stat-icon">' +
          icon(m.done === m.goal ? 'checkcircle' : m.ic) +
          '</div><h3>' +
          m.name +
          ' · +' +
          m.reward +
          ' XP' +
          '</h3><p>' +
          m.desc +
          '</p><div class="progress"><span style="width:' +
          (100 * m.done) / m.goal +
          '%;background:' +
          m.color +
          '"></span></div><p>' +
          m.done +
          ' of ' +
          m.goal +
          ' completed</p><button class="primary" ' +
          (m.done === m.goal ? 'disabled' : 'data-action="mission" data-value="' + m.ic + '"') +
          '>' +
          (m.done === m.goal ? 'Completed' : 'Continue mission') +
          '</button></section>',
      )
      .join('') +
    '</div>'
  );
}
function achievementsPage() {
  return (
    title('Achievements', 'Unlock badges by practicing and solving challenges.') +
    '<div class="achievements-grid">' +
    badges()
      .map(
        (b) =>
          '<div class="card achievement-big ' +
          (b.unlocked ? '' : 'locked') +
          '">' +
          medal(b) +
          '<h3>' +
          b.name +
          '</h3><p>' +
          b.desc +
          '</p><span class="pill">' +
          (b.unlocked ? 'Unlocked' : 'Locked') +
          '</span></div>',
      )
      .join('') +
    '</div>'
  );
}
function analyticsPage() {
  let s = stats();
  return (
    title('Performance analytics', 'Your results across practice, submissions and matches.') +
    insightPanel() +
    '<div class="stats-grid">' +
    stat('Ranked XP', nf(s.xp), 'bolt', '#ffbd48') +
    stat('Practice XP', nf(s.practiceXP), 'target', '#62e0ae') +
    stat('Practice checks', s.quizIds.length, 'checkcircle', '#ffb865') +
    stat('Saved drafts', Object.keys(s.drafts).length, 'save', '#74b7fa') +
    '</div><div class="bottom-grid" style="margin-top:0">' +
    chart() +
    '<section class="card wide-card"><h2>Language progress</h2>' +
    langs
      .map((l) => {
        let t = challenges().length,
          n = s.languageSolves[l.slug] || 0;
        return (
          '<div style="margin:20px 0"><div class="lang-meta" style="font-size:14px"><strong>' +
          l.name +
          '</strong><span>' +
          n +
          '/' +
          t +
          ' solved</span></div><div class="progress"><span style="width:' +
          (t ? (n / t) * 100 : 0) +
          '%;background:' +
          l.color +
          '"></span></div></div>'
        );
      })
      .join('') +
    '</section></div><section class="card wide-card table-wrap"><h2>Recent submissions</h2>' +
    (s.submissions.length
      ? '<table class="leader-table"><thead><tr><th>Challenge</th><th>Status</th><th>Tests</th><th>Date</th></tr></thead><tbody>' +
        s.submissions
          .map(
            (v) =>
              '<tr><td>' +
              E(challenges().find((c) => c.id === v.question_id)?.title || v.question_id) +
              '</td><td>' +
              E(v.status) +
              '</td><td>' +
              v.passed +
              '/' +
              v.total +
              '</td><td>' +
              new Date(Number(v.created_at)).toLocaleString() +
              '</td></tr>',
          )
          .join('') +
        '</tbody></table>'
      : '<p>No graded submissions yet.</p>') +
    '</section>'
  );
}
function profilePage() {
  const u = user(),
    s = stats();
  return (
    title('Player profile', 'Choose a fighter and track your season.') +
    roster() +
    insightPanel() +
    '<div class="profile-layout"><section class="card"><div class="profile-intro">' +
    portrait(u, 'avatar') +
    '<div><h3>' +
    E(u.name) +
    '</h3><p>@' +
    E(u.handle) +
    '</p><span class="pill">' +
    E(s.tier) +
    ' League</span></div></div><h2>Edit profile</h2><form id="profileForm"><label class="form-label">Display name</label><input class="control form-field" name="name" maxlength="40" required value="' +
    E(u.name) +
    '"><label class="form-label">Player handle</label><input class="control form-field" name="handle" pattern="[A-Za-z0-9_]{3,24}" maxlength="24" required value="' +
    E(u.handle) +
    '"><button class="primary" style="margin-top:18px" type="submit">' +
    icon('save') +
    ' Save profile</button></form></section><section class="card"><h2>Account details</h2><div class="setting-row"><div><h3>Email</h3><p>' +
    E(u.email) +
    '</p></div></div><div class="setting-row"><div><h3>Experience</h3><p>Ranked, practice and bonus XP</p></div><strong>' +
    nf(s.totalXP) +
    ' XP</strong></div><div class="setting-row"><div><h3>Problems solved</h3></div><strong>' +
    new Set(s.solvedIds).size +
    '</strong></div><div class="setting-row"><div><h3>Role</h3></div><strong>' +
    E(u.role) +
    '</strong></div></section></div>'
  );
}
function settingsPage() {
  return (
    title('Settings', 'Configure your local coding workspace.') +
    '<section class="card wide-card"><h2>Preferences</h2><div class="setting-row"><div><h3>Reduced motion</h3><p>Disable decorative animation and transitions.</p></div><button class="toggle" aria-pressed="' +
    reducedMotion +
    '" data-action="motion" aria-label="Reduce motion"><span></span></button></div><div class="setting-row"><div><h3>Database</h3><p>Persistent application data</p></div><span class="pill">' +
    E(data.database) +
    '</span></div><div class="setting-row"><div><h3>Code execution</h3><p>Available languages</p></div><span class="pill">' +
    data.runnable.map(label).join(', ') +
    '</span></div><div class="setting-row"><div><h3>Account</h3><p>End your current server session.</p></div><button class="secondary" data-action="logout">Sign out</button></div></section>'
  );
}
let serverOffset = 0;
function setRoom(value) {
  room = value;
  if (value?.serverTime) serverOffset = Number(value.serverTime) - Date.now();
}
function countdown() {
  const deadline = room?.ends_at || room?.searchDeadline;
  return deadline ? Math.max(0, Math.ceil((Number(deadline) - (Date.now() + serverOffset)) / 1000)) : 0;
}
function timeFmt(s) {
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
function battlePage() {
  if (quizMode) return quizPage();
  const q = challenges().find((c) => c.id === room?.question_id);
  let roomHtml = '';
  if (room) {
    roomHtml =
      '<section class="card battle-room"><h2>' +
      (room.quick ? 'Quick match' : 'Private battle room') +
      '</h2>' +
      (!room.quick && room.status === 'waiting'
        ? '<div class="battle-code">' + E(room.code) + '</div>'
        : '') +
      (room.status === 'waiting' && !room.quick
        ? '<p class="muted">Share this link with your opponent on the same network.</p><input readonly aria-label="Room link" class="control invite" value="' +
          E(location.origin + '/?join=' + room.code) +
          '">'
        : '') +
      '<p>' +
      E(q?.title || (room.quick ? 'Random challenge' : 'Challenge')) +
      ' · ' +
      'Any available language' +
      '</p><div class="versus">' +
      [room.host_id, room.guest_id]
        .map((id) => {
          const player = room.players.find((p) => p.id === id);
          return player
            ? `<div>${portrait(player, 'face')}<strong>${E(player.id === 'arena-bot' ? 'Circuit Bot' : player.handle)}</strong></div>`
            : '<div><div class="face seeking">?</div><strong>Searching</strong></div>';
        })
        .join('<em>VS</em>') +
      '</div><span class="pill">' +
      E(room.status) +
      '</span>' +
      (room.status === 'active'
        ? '<div class="timer" id="roomTimer">' +
          timeFmt(countdown()) +
          '</div><button class="primary" data-action="open-challenge" data-value="' +
          E(room.question_id) +
          '">' +
          icon('code') +
          ' Open battle challenge</button>'
        : room.status === 'finished'
          ? '<p>Winner: ' + E(room.players.find((p) => p.id === room.winner_id)?.handle || 'Unknown') + '</p>'
          : room.status === 'expired'
            ? room.quick && !room.guest_id
              ? '<p>No match found. Queue again or invite a friend.</p>'
              : '<p>Time expired. No accepted winner.</p>'
            : room.quick
              ? '<p>Searching for a rival. Circuit Bot joins after 12s. <strong id="roomTimer">' +
                timeFmt(countdown()) +
                '</strong></p>'
              : '<p>Waiting for your opponent to join.</p>') +
      '</section>';
  }
  const heading = title(
    'Battle Zone',
    'First accepted solution in ten minutes wins. Quick match adds Circuit Bot after 12 seconds.',
  );
  if (room && ['waiting', 'active'].includes(room.status))
    return (
      heading +
      roomHtml +
      '<button class="secondary leave" data-action="leave-room">' +
      (room.status === 'waiting' ? 'Cancel room' : 'Forfeit duel') +
      '</button>'
    );
  return (
    heading +
    modeSwitch() +
    roomHtml +
    '<section class="duel-banner">' +
    '<button class="battle-look ' +
    fighterId(user()) +
    '" aria-label="Change fighter" data-go="profile">' +
    portrait(user(), 'model') +
    '<span>' +
    fighters[fighterId(user())] +
    icon('chevron') +
    '</span></button>' +
    '<div class="eyebrow">Random challenge &nbsp; / &nbsp; 10 min</div><h2>1 <em>VS</em> 1</h2><button class="primary" data-action="quick-match">' +
    icon('swords') +
    ' Quick match</button> <button class="text-btn" data-action="duel-ranks">Duel leaderboard ' +
    icon('chevron') +
    '</button></section><div class="profile-layout match-forms" style="margin-top:16px"><section class="card"><h2>Create a private room</h2><p class="muted">' +
    ('Play in ' + data.runnable.map(label).join(', ') + '.') +
    '</p><form id="createBattle"><p>Both players see the same random problem when the duel starts.</p><button class="primary" style="margin-top:15px" type="submit">Create room</button></form></section><section class="card"><h2>Join a friend</h2><p class="muted">Enter the code from your opponent’s room.</p><form id="joinBattle"><label class="form-label">Room code</label><input name="code" class="control form-field" maxlength="8" required value="' +
    E(/^[a-f0-9]{8}$/i.test(invite) ? invite : '') +
    '" placeholder="8-character code"><button class="primary" style="margin-top:15px" type="submit">Join room</button></form></section></div>'
  );
}
function adminPage() {
  if (user().role !== 'admin') return title('Administrator only', 'Access is restricted.');
  return (
    title('Challenge administration', 'Add a new problem and its public and hidden tests.') +
    '<section class="card wide-card"><form id="adminForm" class="admin-form"><div><label class="form-label">Title</label><input class="control form-field" name="title" required></div><div><label class="form-label">Topic</label><input class="control form-field" name="topic" required></div><div><label class="form-label">Language</label><select name="language" class="control form-field">' +
    langs.map((l) => '<option value="' + l.slug + '">' + l.name + '</option>').join('') +
    '</select></div><div><label class="form-label">Difficulty</label><select name="difficulty" class="control form-field"><option>Easy</option><option>Medium</option><option>Hard</option></select></div>' +
    [
      ['description', 'Problem statement'],
      ['input_format', 'Input format'],
      ['output_format', 'Output format'],
      ['starter', 'Starter code'],
      ['hint', 'Hint'],
      ['quiz_question', 'Practice question'],
      ['quiz_options', 'Four quiz options (JSON array)'],
      ['tests', '11–24 tests in a JSON array (first public, rest hidden)'],
    ]
      .map(
        ([k, t]) =>
          '<div class="full"><label class="form-label">' +
          t +
          '</label><textarea name="' +
          k +
          '" class="control form-field" ' +
          (k === 'starter' ? '' : 'required') +
          ' placeholder="' +
          (k === 'tests'
            ? E('[{"input":"1","expected":"1"},{"input":"2","expected":"2"}]')
            : k === 'quiz_options'
              ? E('["A","B","C","D"]')
              : '') +
          '"></textarea></div>',
      )
      .join('') +
    '<div class="full"><label class="form-label">Correct quiz answer (exactly one of the options)</label><input name="quiz_answer" class="control form-field" required></div><button type="submit" class="primary">Publish challenge locally</button></form></section>'
  );
}
const renderers = {
  dashboard,
  leaderboard: leaderboardPage,
  challenges: challengePage,
  workspace: workspacePage,
  missions: missionsPage,
  achievements: achievementsPage,
  analytics: analyticsPage,
  profile: profilePage,
  settings: settingsPage,
  battles: battlePage,
  admin: adminPage,
};
function render() {
  stopTrace();
  if (
    content().dataset.view !== page &&
    !reducedMotion &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    content().animate(
      [
        { opacity: 0.4, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 200, easing: 'ease-out' },
    );
  }
  editor?.destroy();
  editor = null;
  if (!data) return;
  routeToPage();
  setHeader();
  document.querySelector('#breadcrumb').textContent = pages[page] || 'Dashboard';
  content().innerHTML = (renderers[page] || dashboard)();
  content().dataset.view = page;
  document.querySelectorAll('.nav-item').forEach((b) => {
    const active = b.dataset.page === page || (page === 'workspace' && b.dataset.page === 'challenges');
    b.classList.toggle('active', active);
    b.setAttribute('aria-current', active ? 'page' : 'false');
  });
  initIcons();
  renderTimer();
  if (page === 'workspace' && window.mountEditor)
    editor = window.mountEditor(document.querySelector('#codeEditor'), language, editorPrefs);
  if (page === 'workspace') updateClock();
}
function navigate(p) {
  remember();
  if (!renderers[p]) p = 'dashboard';
  page = p;
  closeOverlay();
  closeMobile();
  if (page === 'battles' && !room)
    api('/battles/current')
      .then((r) => {
        if (!data || room || !r.room) return;
        setRoom(r.room);
        if (page === 'battles' || page === 'dashboard') render();
      })
      .catch((e) => toast(e.message));
  if (page === 'leaderboard') loadRank().catch((e) => toast(e.message));
  render();
  window.scrollTo(0, 0);
}
function editorCode() {
  return document.querySelector('#codeEditor')?.value;
}

function closeOverlay() {
  document.querySelector('#overlayRoot').innerHTML = '';
}
function modal(title, body, cls = '') {
  document.querySelector('#overlayRoot').innerHTML =
    '<div class="modal-backdrop"><section class="modal ' +
    cls +
    '" role="dialog" aria-modal="true" aria-label="' +
    E(title) +
    '"><div class="modal-header"><h2>' +
    E(title) +
    '</h2><button class="icon-btn" data-action="close-modal" aria-label="Close">' +
    icon('close') +
    '</button></div>' +
    body +
    '</section></div>';
}
function searchResults(q) {
  return (
    challenges()
      .filter((c) => [c.title, label(c.language), c.topic].join(' ').toLowerCase().includes(q.toLowerCase()))
      .slice(0, 30)
      .map(
        (c) =>
          '<button class="search-result" data-action="open-challenge" data-value="' +
          E(c.id) +
          '"><span>' +
          E(c.title) +
          '</span><small>' +
          label(c.language) +
          ' · ' +
          c.difficulty +
          '</small></button>',
      )
      .join('') || '<div class="empty">No matching challenges</div>'
  );
}
function openSearch() {
  modal(
    'Search challenges',
    '<input class="control search-input" id="modalSearch" placeholder="Search problem, topic or language..." aria-label="Search challenges"><div class="search-results" id="searchResults">' +
      searchResults('') +
      '</div>',
  );
  document.querySelector('#modalSearch').focus();
}
function closeMobile() {
  document.querySelector('#sidebar').classList.remove('open');
  document.querySelector('.sidebar-scrim')?.remove();
}
function mobileMenu() {
  if (document.querySelector('#sidebar').classList.contains('open')) return closeMobile();
  document.querySelector('#sidebar').classList.add('open');
  const div = document.createElement('div');
  div.className = 'sidebar-scrim';
  div.onclick = closeMobile;
  document.body.append(div);
}
async function loadRank() {
  const l = rankLang,
    p = rankPeriod,
    player = user().id,
    duels = duelBoard;
  const r = await api(
    duels
      ? (duels === 'quiz' ? '/quiz-board?period=' : '/duels?period=') + p
      : '/leaderboard?language=' + l + '&period=' + p,
  );
  if (
    data?.user.id !== player ||
    duels !== duelBoard ||
    rankLang !== l ||
    rankPeriod !== p ||
    page !== 'leaderboard'
  )
    return;
  if (duels) duelRanks = r.players;
  else if (p === 'week') weeklyRanks = r.players;
  else data.rankings[l] = r.players;
  render();
}
function renderTimer() {
  const active = room?.status === 'active',
    top = document.querySelector('#topSprint');
  top.hidden = !active;
  if (active) top.querySelector('span').textContent = timeFmt(countdown());
  const timer = document.querySelector('#roomTimer');
  if (timer) timer.textContent = timeFmt(countdown());
  if (room && !roomTimer && ['waiting', 'active'].includes(room.status)) {
    let pollingRoom = false;
    roomTimer = setInterval(async () => {
      if (!data || !room) {
        clearInterval(roomTimer);
        roomTimer = null;
        return;
      }
      const active = room.status === 'active';
      document.querySelector('#topSprint').hidden = !active;
      if (active) document.querySelector('#topSprint span').textContent = timeFmt(countdown());
      const t = document.querySelector('#roomTimer');
      if (t) t.textContent = timeFmt(countdown());
      if (!pollingRoom) {
        pollingRoom = true;
        try {
          const previousFighters = room.players.map(fighterId).join(','),
            prev = room.status,
            newRoom = (await api('/battles/' + room.id)).room;
          if (room?.id !== newRoom.id || room.status !== prev) return;
          setRoom(newRoom);
          if (
            page === 'battles' &&
            prev === room.status &&
            previousFighters !== room.players.map(fighterId).join(',')
          )
            render();
          if (prev !== room.status) {
            const winner = room.players.find((p) => p.id === room.winner_id);
            if (['expired', 'finished'].includes(room.status)) {
              await refresh();
              if (!data) return;
              if (['profile', 'analytics', 'missions', 'leaderboard'].includes(page)) render();
            }
            if (winner) {
              modal(
                winner.id === user().id ? 'Victory!' : 'Duel complete',
                '<p>' +
                  E(winner.handle) +
                  ' won the duel.</p><button class="primary" data-go="leaderboard">View rankings</button>',
              );
            } else toast('Battle status: ' + room.status);
            if (page === 'battles' || page === 'dashboard') render();
            if (page === 'workspace' && activeChallenge.id === room.question_id) {
              const link = document.querySelector('.page-head [data-go="battles"]');
              if (link) link.textContent = room.status === 'active' ? 'Battle active' : 'View result';
            }
          }
          if (!['waiting', 'active'].includes(room.status)) {
            clearInterval(roomTimer);
            roomTimer = null;
            document.querySelector('#topSprint').hidden = true;
          }
        } catch (e) {
          toast('Reconnecting to battle…');
        } finally {
          pollingRoom = false;
        }
      }
    }, 1000);
  }
}
document.addEventListener('click', async (e) => {
  try {
    if (e.target.matches('.invite')) e.target.select();
    const b = e.target.closest('button');
    if (e.target.classList.contains('modal-backdrop')) closeOverlay();
    if (!b) return;
    if (b.dataset.action === 'auth-toggle') {
      authMode = authMode === 'login' ? 'signup' : 'login';
      showAuth();
      return;
    }
    if (!data) return;
    if (b.dataset.page) return navigate(b.dataset.page);
    if (b.dataset.go) return navigate(b.dataset.go);
    if (b.id === 'searchTrigger') return openSearch();
    if (b.id === 'notifications')
      return modal(
        'System status',
        '<div class="notification-item">Database: ' +
          E(data.database) +
          '</div><div class="notification-item">Code execution: ' +
          data.runnable.map(label).join(', ') +
          '<small>All challenges support local JavaScript and TypeScript runs.</small></div>',
        'notice-wrap',
      );
    if (b.id === 'mobileToggle') return mobileMenu();
    const a = b.dataset.action,
      v = b.dataset.value;
    switch (a) {
      case 'mission': {
        const m = missionData().find((m) => m.ic === v);
        if (m.done === m.goal) return navigate('missions');
        if (v === 'swords') {
          quizMode = true;
          return navigate('battles');
        }
        if (v === 'bolt' || v === 'flame') {
          const next = challenges().find((c) => !stats().solvedIds.includes(c.id));
          return next ? openChallenge(next.id) : navigate('challenges');
        }
        const q = challenges().find((c) => v === 'code' || !stats().checkedToday.includes(c.id));
        if (!q) return toast('All available checks are complete today.');
        const target =
          v === 'globe' ? data.runnable.find((l) => !stats().languagesToday.includes(l)) : undefined;
        openChallenge(q.id, target || 'javascript');
        document.querySelector(v === 'code' ? '.editor-card' : '.quiz').scrollIntoView({ block: 'center' });
        break;
      }
      case 'open-language':
        challengePageNumber = 0;
        challengeLang = v;
        topic = '';
        difficulty = 'All';
        query = '';
        navigate('challenges');
        break;
      case 'challenge-prev':
        challengePageNumber--;
        render();
        break;
      case 'challenge-next':
        challengePageNumber++;
        render();
        break;
      case 'challenge-lang':
        challengePageNumber = 0;
        challengeLang = v;
        query = '';
        render();
        break;
      case 'duel-ranks':
        duelBoard = true;
        duelRanks = [];
        navigate('leaderboard');
        break;
      case 'board':
        duelBoard = v === 'quiz' ? 'quiz' : v === 'duels';
        duelRanks = [];
        render();
        await loadRank();
        break;
      case 'refresh-rank':
        await loadRank();
        break;
      case 'rank-lang':
        rankLang = v;
        if (page === 'leaderboard') await loadRank();
        else render();
        break;
      case 'rank-period':
        rankPeriod = v;
        await loadRank();
        break;
      case 'open-challenge':
        if (b.closest('.hero')) challengeLang = 'all';
        openChallenge(v);
        break;
      case 'next':
      case 'prev':
      case 'play':
      case 'reveal':
        replay(a);
        break;
      case 'reset-editor':
        scratch.set(key(), starter(activeChallenge, language));
        verdict = null;
        render();
        break;
      case 'save-draft': {
        remember();
        await api('/drafts', {
          method: 'PUT',
          body: { questionId: activeChallenge.id, language, source: editorCode() },
        });
        await refresh();
        toast('Draft saved.');
        break;
      }
      case 'quiz': {
        const id = activeChallenge.id;
        enableAudio();
        quizChoice = v;
        const r = await api('/quiz', { method: 'POST', body: { questionId: id, language, answer: v } });
        if (r.correct) {
          await refresh();
          toast(r.awarded ? '+' + r.awarded + ' practice XP earned!' : 'Daily practice recorded.');
        }
        if (data && page === 'workspace' && activeChallenge?.id === id) {
          remember();
          render();
          soundEffect(r.correct ? 'hit' : 'miss');
          document.querySelector('.quiz-result')?.scrollIntoView({ block: 'nearest' });
        }
        break;
      }
      case 'run-examples':
      case 'submit-code':
        await executeCode(a === 'run-examples');
        break;
      case 'cycle': {
        const hero = b.closest('.hero');
        hero.innerHTML = featuredCard(featuredList(), Number(v));
        const target = b.classList.contains('back-problem') ? hero.querySelector('.back-problem') : null;
        (target || hero.querySelector('.next-problem'))?.focus({ preventScroll: true });
        break;
      }
      case 'sample-step': {
        const sample = b.closest('.sample');
        sample.innerHTML = sampleView(sample.dataset.problem, Number(v));
        sample.querySelector('button')?.focus({ preventScroll: true });
        break;
      }
      case 'preview': {
        const area = b.closest('.roster');
        if (!area || !Object.hasOwn(fighters, v)) break;
        const slot = [...area.querySelectorAll('[data-action=preview]')].indexOf(b);
        area.outerHTML = roster(v);
        document.querySelectorAll('.roster [data-action=preview]')[slot]?.focus({ preventScroll: true });
        break;
      }
      case 'equip': {
        const area = b.closest('.roster');
        area.inert = true;
        try {
          const player = user();
          const result = await api('/fighter', { method: 'PUT', body: { fighter: v } });
          if (!data || player.id !== user().id) break;
          user().fighter = result.fighter;
          for (const list of [...Object.values(data.rankings), weeklyRanks, duelRanks, room?.players || []]) {
            const me = list.find((p) => p.id === player.id);
            if (me) me.fighter = v;
          }
          setHeader();
          if (area.isConnected) {
            area.outerHTML = roster();
            document.querySelector('.profile-intro .avatar').outerHTML = portrait(user(), 'avatar');
            document.querySelector('.lineup [aria-pressed=true]').focus({ preventScroll: true });
          }
          toast(fighters[v] + ' equipped.');
        } finally {
          area.inert = false;
        }
        break;
      }
      case 'quick-match': {
        b.disabled = true;
        try {
          setRoom((await api('/battles/quick', { method: 'POST', body: {} })).room);
          navigate('battles');
        } finally {
          b.disabled = false;
        }
        break;
      }
      case 'leave-room': {
        if (room.status === 'active' && !confirm('Forfeit this duel? Your opponent will win.')) break;
        const r = await api('/battles/' + room.id + '/leave', { method: 'POST', body: {} });
        clearInterval(roomTimer);
        roomTimer = null;
        setRoom(r.room.status === 'expired' ? null : r.room);
        render();
        break;
      }
      case 'chart-period':
        chartPeriod = chartPeriod === 'This week' ? 'Last week' : 'This week';
        render();
        break;
      case 'close-modal':
        closeOverlay();
        break;
      case 'motion':
        reducedMotion = !reducedMotion;
        try {
          localStorage.setItem('codearena-motion', String(reducedMotion));
        } catch {}
        render();
        break;
      case 'logout':
        await api('/auth/logout', { method: 'POST', body: {} });
        data = null;
        showAuth();
        break;
    }
  } catch (err) {
    toast(err.message);
  }
});
document.addEventListener('submit', async (e) => {
  if (!['authForm', 'profileForm', 'createBattle', 'joinBattle', 'adminForm'].includes(e.target.id)) return;
  e.preventDefault();
  const form = e.target,
    fd = Object.fromEntries(new FormData(form)),
    button = form.querySelector('button[type=submit]');
  if (button) button.disabled = true;
  try {
    if (form.id === 'authForm') {
      if (authMode === 'signup') {
        if (fd.password.trim().length < 8 || !/\p{L}/u.test(fd.password) || !/\d/.test(fd.password))
          throw Error('Use at least 8 characters with a letter and a number.');
        if (fd.password !== form.querySelector('#confirmPassword').value)
          throw Error('Passwords do not match.');
      }
      await api(authMode === 'signup' ? '/auth/register' : '/auth/login', { method: 'POST', body: fd });
      await refresh();
      enterApp();
      return;
    }
    if (form.id === 'profileForm') {
      await api('/profile', { method: 'PUT', body: fd });
      await refresh();
      render();
      toast('Profile saved.');
    }
    if (form.id === 'createBattle' || form.id === 'joinBattle') {
      setRoom(
        (await api(form.id === 'createBattle' ? '/battles' : '/battles/join', { method: 'POST', body: fd }))
          .room,
      );
      history.replaceState(null, '', location.pathname);
      render();
      toast('Room ready.');
    }
    if (form.id === 'adminForm') {
      fd.quiz_options = JSON.parse(fd.quiz_options);
      fd.tests = JSON.parse(fd.tests);
      await api('/admin/questions', { method: 'POST', body: fd });
      await refresh();
      render();
      toast('Challenge added.');
    }
  } catch (e) {
    if (form.id === 'authForm') {
      form.parentNode.querySelector('.auth-error')?.remove();
      const alert = document.createElement('div');
      alert.className = 'auth-error';
      alert.setAttribute('role', 'alert');
      alert.textContent = e.message;
      form.before(alert);
      alert.scrollIntoView({ block: 'nearest' });
    } else toast(e.message);
  } finally {
    if (button?.isConnected) button.disabled = false;
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'stdin') custom = e.target.value;
  if (e.target.id === 'modalSearch')
    document.querySelector('#searchResults').innerHTML = searchResults(e.target.value);
  if (e.target.id === 'challengeSearch') {
    query = e.target.value;
    challengePageNumber = 0;
    document.querySelector('#challengeList').innerHTML = challengeListHtml();
    document.querySelector('#challengeCount').textContent = listQuestions().length + ' challenges';
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'quickRanks') {
    rankLang = e.target.value;
    if (page === 'leaderboard') loadRank().catch((e) => toast(e.message));
    else render();
  }
  if (e.target.id === 'language') {
    remember();
    language = e.target.value;
    verdict = null;
    render();
  }
  if (e.target.id === 'customCheck') {
    remember();
    useCustom = e.target.checked;
    render();
    if (useCustom) document.querySelector('#stdin').focus();
  }
  if (e.target.id === 'topic') {
    topic = e.target.value;
    challengePageNumber = 0;
    render();
  }
  if (e.target.id === 'difficulty') {
    difficulty = e.target.value;
    challengePageNumber = 0;
    render();
  }
});
document.addEventListener('keydown', (e) => {
  if (data && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearch();
  }
  if (e.key === 'Escape') {
    closeOverlay();
    closeMobile();
  }
  if (e.target.id === 'codeEditor' && e.key === 'Tab') {
    e.preventDefault();
    const t = e.target;
    t.setRangeText('    ', t.selectionStart, t.selectionEnd, 'end');
  }
});
document.querySelector('.brand').addEventListener('click', (e) => {
  e.preventDefault();
  if (data) navigate('dashboard');
});
(async () => {
  try {
    const r = await api('/auth/me');
    if (!r.user) return showAuth();
    await refresh();
    enterApp();
  } catch (e) {
    showAuth('Connection interrupted. Refresh to reconnect.');
  }
})();
