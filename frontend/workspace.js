let language = 'javascript',
  step = 0,
  playTimer,
  custom = '',
  useCustom = false;
const scratch = new Map();
const key = () => activeChallenge.id + ':' + language;
const starter = (c, l) => {
  if (l === 'javascript' || l === 'typescript')
    return `// Standard input is available as the string input
const values${l === 'typescript' ? ': string[]' : ''} = input.trim().split(/\\s+/);
// Write your solution here
console.log(values[0]);
`;
  if (l === c.language) return c.starter;
  return {
    python: '# Read standard input and print your answer.\n',
    c: '#include <stdio.h>\nint main(void) {\n    return 0;\n}',
    cpp: '#include <iostream>\nusing namespace std;\nint main() {\n    return 0;\n}',
    java: 'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n    }\n}',
  }[l];
};
function remember() {
  if (page === 'workspace' && editorCode() !== undefined) scratch.set(key(), editorCode());
}
function openChallenge(id, preferred) {
  remember();
  activeChallenge = challenges().find((c) => c.id === id);
  if (!activeChallenge) return;
  const previous =
    Object.keys(stats().sources[id] || {}).at(-1) ||
    (stats().legacyDrafts[id] !== undefined ? activeChallenge.language : null);
  language =
    preferred ||
    (challengeLang !== 'all' &&
    !(room?.status === 'active' && room.question_id === id && !data.runnable.includes(challengeLang))
      ? challengeLang
      : previous ||
        (data.runnable.includes(activeChallenge.language) ? activeChallenge.language : 'javascript'));
  quizChoice = null;
  verdict = null;
  custom = '';
  useCustom = false;
  step = 0;
  page = 'workspace';
  timing = null;
  getTiming(id);
  closeOverlay();
  closeMobile();
  render();
  window.scrollTo(0, 0);
}

function diagram(id, current, lit, frame = step) {
  if (id === 'tree-view' || id === 'cpp-path') {
    const tree = id === 'tree-view';
    const points = tree
      ? [
          [160, 23],
          [80, 90],
          [240, 90],
          [40, 157],
          [120, 157],
          [200, 157],
          [280, 157],
        ]
      : [
          [48, 144],
          [160, 30],
          [272, 144],
        ];
    const edges = tree
      ? points.slice(1).map((_, i) => [Math.floor(i / 2), i + 1])
      : [
          [0, 1, 2],
          [1, 2, 3],
          [0, 2, 8],
        ];
    return `<svg class="network" viewBox="0 0 320 186" role="img" aria-label="${tree ? 'Tree by level' : 'Costs from node 1'}">
   ${edges
     .map(([a, b, w]) => {
       const [x, y] = points[a],
         [u, v] = points[b];
       return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" class="${(tree ? lit.includes(b) : frame === 3 ? w !== 8 : frame > 0 && a === 0) ? 'chosen' : ''}"/>
     ${tree ? '' : `<text x="${(x + u) / 2}" y="${(y + v) / 2 - 10}">${w}</text>`}`;
     })
     .join('')}
   ${points.map(([x, y], i) => `<g class="${lit.includes(i) ? 'current' : ''}"><rect x="${x - (tree ? 18 : 33)}" y="${y - 18}" width="${tree ? 36 : 66}" height="36" rx="18"/><text x="${x}" y="${y + 5}">${E(current[i])}</text></g>`).join('')}
  </svg>`;
  }
  if (id === 'js-water')
    return `<div class="towers">${current.map((height, i) => `<div class="tower" style="--height:${height * 32}px;--water:${i <= frame ? 96 - height * 32 : 0}px"><b>${height}</b></div>`).join('')}</div>`;
  const stack =
    id === 'cpp-stack'
      ? `<div class="stack">${
          current
            .slice(0, Math.min(frame + 1, 5 - frame))
            .map((v) => `<span>${E(v)}</span>`)
            .join('') || 'Empty'
        }</div>`
      : '';
  return (
    stack +
    `<div class="cells ${id === 'c-matrix' ? 'square' : ''}">
 ${current.map((value, i) => `<div class="cell ${lit.includes(i) ? 'lit' : ''}"><small>${String(i).padStart(2, '0')}</small>${E(value)}</div>`).join('')}</div>`
  );
}
function practiceCard(c, s, done) {
  const feedback = challenges().find((q) => q.id === c.id)?.checkResult;
  const choice = done ? feedback?.answer : quizChoice;
  const result = done
    ? `<b>${icon('checkcircle')} Correct · ${E(choice ?? 'Complete')}</b> ${E(feedback?.why || '')}${lessons[c.id] ? '<button class="text-btn" data-action="reveal">Watch example →</button>' : ''}`
    : choice
      ? `<b>${icon('close')} Try again · You chose ${E(choice)}</b>${learn(c)}`
      : 'Choose one answer. You can retry without losing XP.';
  return `<section class="card wide-card quiz"><div class="practice-banner"><h2>${icon('target')} Practice check</h2><span class="pill">${s.quizIds.includes(c.id) ? 'XP earned' : '+20 practice XP'}</span></div><p>${E(c.quiz_question)}</p>
 <div class="quiz-options">${c.quiz_options.map((v, i) => `<button ${done ? 'disabled' : ''} data-action="quiz" data-value="${E(v)}" class="${choice === v ? (done ? 'correct' : 'wrong') : ''}"><b>${'ABCD'[i]}</b>${E(v)}${choice === v ? icon(done ? 'check' : 'close') : ''}</button>`).join('')}</div>
 <div role="status" class="quiz-result ${choice ? (done ? 'good' : 'bad') : ''}">${result}</div></section>`;
}
let playbackDelay = 3400;
function lesson() {
  const lesson = lessons[activeChallenge.id];
  if (!lesson) return '';
  const [name, time, space, idea, values, frames] = lesson;
  const [lit, caption, current = values] = frames[step];
  const last = step === frames.length - 1;
  const solution = challenges().find((c) => c.id === activeChallenge.id)?.solution;
  const completed =
    stats().solvedIds.includes(activeChallenge.id) || stats().quizIds.includes(activeChallenge.id);
  return `<div class="trace-heading"><div><div class="kicker">${completed ? 'Solution replay' : 'Visual guide'} &nbsp; / &nbsp; Example 01</div><h2>${E(name)}</h2></div>
 <span class="pill">${step + 1} / ${frames.length}</span></div>
 <div class="trace-stage"><div class="trace-visual">${diagram(activeChallenge.id, current, lit)}
 <div class="trace-legend"><i></i> Active step</div></div>
 <aside class="trace-note" aria-live="polite"><small>${last ? 'Final step' : step === 0 ? 'Start here' : 'Step ' + (step + 1)}</small>
 <p>${E(caption)}</p>${last ? `<div class="trace-output">Output <code>${E(activeChallenge.examples[0]?.expected ?? '')}</code></div>` : ''}</aside></div>
 <div class="trace-timeline">${frames.map((f, n) => `<button data-frame="${n}" aria-label="Step ${n + 1}" aria-current="${step === n ? 'step' : 'false'}" class="${step > n ? 'past' : ''}">${n + 1}</button>`).join('')}</div>
 <input type="range" id="scrub" aria-label="Guide step" min="0" max="${frames.length - 1}" value="${step}"><div class="trace-controls"><button class="secondary" data-action="prev" ${step ? '' : 'disabled'}>Back</button>
 <button class="primary" data-action="play">${playTimer ? 'Pause' : last ? 'Replay' : 'Play'}</button>
 <button class="secondary" data-action="next" ${last ? 'disabled' : ''}>Next</button>
 <select aria-label="Playback speed" id="traceRate">${[
   [5100, 'Slow'],
   [3400, 'Normal'],
   [1700, 'Fast'],
 ]
   .map(([ms, v]) => `<option value="${ms}" ${ms === playbackDelay ? 'selected' : ''}>${v}</option>`)
   .join('')}</select>
 <span class="muted">Time ${E(time)} · Space ${E(space)}</span></div>
 <p>${E(idea)}</p>
 ${solution ? '<details class="solution"><summary>Reference solution · JavaScript</summary><pre>' + E(solution) + '</pre></details>' : '<small class="muted">Pass all tests to unlock the reference solution.</small>'}`;
}
function stopTrace() {
  clearInterval(playTimer);
  playTimer = null;
}
function replay(action) {
  const last = lessons[activeChallenge.id][5].length - 1;
  const draw = () => {
    const trace = document.querySelector('#trace');
    const expanded = trace.querySelector('.solution')?.open;
    trace.innerHTML = lesson();
    if (expanded && trace.querySelector('.solution')) trace.querySelector('.solution').open = true;
  };
  const playing = !!playTimer;
  stopTrace();
  if (action === 'next' || action === 'prev')
    step = Math.max(0, Math.min(last, step + (action === 'next' ? 1 : -1)));
  else if (!playing || action === 'reveal') {
    if (last === step || action === 'reveal') step = 0;
    if (action === 'play' || (!reducedMotion && !matchMedia('(prefers-reduced-motion: reduce)').matches))
      playTimer = setInterval(() => {
        if (++step >= last) stopTrace();
        draw();
      }, playbackDelay);
  }
  draw();
  if (action === 'reveal') document.querySelector('#trace').scrollIntoView({ block: 'center' });
}
function results() {
  if (!verdict) return '';
  const success = ['Accepted', 'Executed', 'Examples passed'].includes(verdict.status);
  return `<div role="status" class="result-panel ${success ? 'success' : 'failure'}">
 <strong>${E(verdict.status)}${verdict.awarded ? ' · +' + verdict.awarded + ' XP' : ''}</strong>
 ${verdict.total != null ? ` · ${verdict.passed}/${verdict.total} tests` : ''}${verdict.elapsedMs != null ? ' · ' + verdict.elapsedMs + ' ms' : ''}
 <div>${E(verdict.details)}</div>${verdict.bonus ? `<b class="speed">+${verdict.bonus} speed XP</b>` : ''}${success ? '' : learn(activeChallenge)}
 ${(verdict.examples || []).map((ex) => `<div class="example-output">Your output<pre>${E(ex.output || '(empty)')}</pre>${ex.expected !== undefined ? 'Expected<pre>' + E(ex.expected) + '</pre>' : ''}${ex.diagnostic ? '<pre>' + E(ex.diagnostic) + '</pre>' : ''}</div>`).join('')}
 ${verdict.status === 'Accepted' && lessons[activeChallenge.id] ? '<button class="secondary" data-action="reveal">Watch solution</button>' : ''}</div>`;
}
function workspacePage() {
  const c = activeChallenge,
    s = stats(),
    done = s.checkedToday.includes(c.id),
    guide = lessons[c.id];
  const canRun = data.runnable.includes(language);
  const source =
    scratch.get(key()) ??
    s.sources[c.id]?.[language] ??
    (language === c.language ? s.legacyDrafts[c.id] : undefined) ??
    starter(c, language);
  const battle = room?.question_id === c.id && room.status === 'active';
  const options = langs
    .map(
      (l) =>
        `<option value="${l.slug}" ${language === l.slug ? 'selected' : ''}>${l.name}${data.runnable.includes(l.slug) ? '' : ' · draft only'}</option>`,
    )
    .join('');
  return (
    title(
      E(c.title),
      E(c.topic) + ' · ' + c.difficulty + ' · ' + c.xp + ' XP',
      battle
        ? '<button class="primary" data-go="battles">Battle active</button>'
        : '<button class="secondary" data-go="challenges">All challenges</button>',
    ) +
    `
 <div class="workspace"><section class="card problem"><div class="kicker">Challenge brief</div>
 <div class="speed" id="bonusTimer"></div><p>${E(c.description)}</p><h3>Input</h3><p>${E(c.input_format)}</p><h3>Output</h3><p>${E(c.output_format)}</p>
 ${c.examples
   .slice(0, guide ? 1 : undefined)
   .map(
     (ex, i) =>
       `<h3>Example ${i + 1}</h3><pre>Input\n${E(ex.input.trim())}\n\nOutput\n${E(ex.expected)}</pre>`,
   )
   .join('')}
 ${guide ? `<details><summary>Example 2</summary><pre>Input\n${E(guide[6])}\n\nOutput\n${E(guide[7])}</pre><p>${E(guide[8])}</p></details>` : ''}
 <div id="tip" class="muted"></div></section>
 <section class="card editor-card"><div class="editor-toolbar"><select class="control" aria-label="Solution language" id="language">${options}</select><button class="text-btn" data-action="reset-editor">Reset</button></div>
 ${controls()}<textarea class="editor" id="codeEditor" aria-label="Code editor" spellcheck="false" autocomplete="off" maxlength="30000">${E(source)}</textarea>
 <div class="stdin"><label><input id="customCheck" type="checkbox" ${useCustom ? 'checked' : ''}> Custom input</label>
 <textarea class="control" id="stdin" aria-label="Custom input" maxlength="4000" ${useCustom ? '' : 'hidden'}>${E(custom)}</textarea></div>
 <div class="editor-actions">
 <button class="text-btn" data-action="save-draft">Save draft</button>
 <button class="secondary" data-action="run-examples" ${!canRun || submitting ? 'disabled' : ''}>${useCustom ? 'Run input' : 'Run examples'}</button>
 <button class="primary" data-action="submit-code" ${!canRun || submitting ? 'disabled' : ''}>${submitting ? 'Running…' : 'Submit code'}</button></div>
 <div class="editor-note">${canRun ? (['javascript', 'typescript'].includes(language) ? 'Read input as a string with input. Print with console.log().' : 'Read standard input and print your answer.') : 'Draft only. Switch to a ready language to run your code.'} ${s.accepted.includes(key()) ? '✓ Solved in ' + label(language) : ''}</div>
 ${results()}</section></div>
 ${practiceCard(c, s, done)}
 ${guide ? '<section class="card wide-card trace" id="trace">' + lesson() + '</section>' : ''}`
  );
}
async function executeCode(preview) {
  if (submitting) return;
  remember();
  const source = editorCode(),
    questionId = activeChallenge.id,
    submittedKey = key(),
    player = user().id;
  if (!source.trim()) return toast('Write your solution first.');
  const battleId = room?.status === 'active' && room.question_id === questionId ? room.id : undefined;
  submitting = true;
  verdict = null;
  render();
  try {
    const r = await api(preview ? '/run' : '/submissions', {
      method: 'POST',
      body: { questionId, language, source, battleId, input: preview && useCustom ? custom : undefined },
    });
    if (data?.user.id !== player) return;
    if (!preview) await refresh();
    if (data?.user.id === player && page === 'workspace' && key() === submittedKey)
      verdict = preview && r.status === 'Accepted' ? { ...r, status: 'Examples passed' } : r;
    toast((preview ? 'Run · ' : '') + r.status + (r.awarded ? ' · +' + r.awarded + ' XP' : ''));
  } catch (e) {
    if (data?.user.id === player && page === 'workspace' && key() === submittedKey)
      verdict = { status: 'Execution error', details: e.message };
  } finally {
    submitting = false;
    if (data?.user.id === player && page === 'workspace') {
      remember();
      render();
      if (key() === submittedKey) {
        document.querySelector('.result-panel')?.scrollIntoView({ block: 'nearest' });
        if (!preview && verdict?.status === 'Accepted' && lessons[questionId]) replay('reveal');
      }
    }
  }
}
