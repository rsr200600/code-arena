import { parentPort, workerData } from 'node:worker_threads';
import { getQuickJS } from 'quickjs-emscripten';

// Only QuickJS bytecode executes player code. No host callbacks, module loader or WASI.
const engine = await getQuickJS();
let { source, language, tests, showOutput } = workerData;
let passed = 0,
  elapsedMs = 0;
const examples = [];
function finish(status, details) {
  parentPort.postMessage({
    status,
    details,
    passed,
    total: tests.length,
    elapsedMs,
    ...(showOutput ? { examples } : {}),
  });
}

function execute(input) {
  const vm = engine.newContext();
  vm.runtime.setMemoryLimit(16 * 1024 * 1024);
  vm.runtime.setMaxStackSize(512 * 1024);
  const deadline = Date.now() + 1200;
  vm.runtime.setInterruptHandler(() => Date.now() >= deadline);
  try {
    const collect = vm.unwrapResult(
      vm.evalCode('(' + bootstrap.toString() + ')(' + JSON.stringify(input) + ')'),
    );
    try {
      const result = vm.evalCode(source, 'solution.js', { type: 'global' });
      if (result.error) {
        const error = result.error;
        try {
          if (Date.now() >= deadline) return { status: 'Time Limit Exceeded' };
          const diagnostic = vm
            .getProp(error, 'message')
            .consume((h) =>
              vm.typeof(h) === 'string' ? vm.getString(h).slice(0, 1500) : 'Program threw an exception',
            );
          const name = vm
            .getProp(error, 'name')
            .consume((h) => (vm.typeof(h) === 'string' ? vm.getString(h) : 'Error'));
          return { status: name === 'SyntaxError' ? 'Compilation Error' : 'Runtime Error', diagnostic };
        } finally {
          error.dispose();
        }
      }
      result.value.dispose();
      return {
        output: vm.unwrapResult(vm.callFunction(collect, vm.undefined)).consume((h) => vm.getString(h)),
      };
    } finally {
      collect.dispose();
    }
  } finally {
    vm.dispose();
  }
}

// This function is compiled inside each fresh guest VM.
function bootstrap(stdin) {
  let out = '';
  function log(...values) {
    out += values.join(' ') + '\n';
    if (out.length > 262144) throw Error('Output limit exceeded');
  }
  globalThis.console = { log };
  globalThis.print = log;
  globalThis.input = stdin;
  globalThis.require = (name) => {
    if (name === 'fs' || name === 'node:fs') return { readFileSync: () => stdin };
    throw Error('Only stdin is available');
  };
  return () => out;
}
const normalize = (s) =>
  s
    .trim()
    .split('\n')
    .map((l) => l.trim().replace(/\s+/g, ' '))
    .join('\n');
async function grade() {
  if (language === 'typescript') {
    const { default: ts } = await import('typescript');
    const result = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
      reportDiagnostics: true,
    });
    if (result.diagnostics.length)
      return finish(
        'Compilation Error',
        ts.flattenDiagnosticMessageText(result.diagnostics[0].messageText, '\n').slice(0, 1500),
      );
    source = result.outputText;
  }
  for (const { input, expected } of tests) {
    const start = performance.now();
    const { output = '', status, diagnostic = '' } = execute(input);
    elapsedMs = Math.max(elapsedMs, Math.ceil(performance.now() - start));
    if (showOutput) examples.push({ input, expected, output: output.slice(0, 4000), diagnostic });
    if (status)
      return finish(
        status,
        showOutput ? diagnostic || status : `Test ${passed + 1} failed. Run examples to inspect diagnostics.`,
      );
    if (normalize(output) !== normalize(expected))
      return finish(
        'Wrong Answer',
        `Test ${passed + 1} differs from the expected result. Check boundaries and output format.`,
      );
    passed++;
  }
  finish('Accepted', 'All test cases passed.');
}
await grade();
