const languages = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  c: 'C',
  cpp: 'C++',
  java: 'Java',
};
const button = document.querySelector('#recheck');
const statusText = document.querySelector('#service');
async function checkCatalog() {
  button.disabled = true;
  statusText.textContent = 'Checking the language catalog…';
  try {
    const result = await fetch('/api/health', { cache: 'no-store', signal: AbortSignal.timeout(6000) });
    if (!result.ok) throw Error();
    const { runnable, judgeConfigured } = await result.json();
    const names = runnable.map((slug) => languages[slug]);
    statusText.textContent =
      'Available in the editor · ' +
      names.join(', ') +
      '. ' +
      (runnable.length > 2
        ? 'Use Run in the editor to check a program.'
        : judgeConfigured
          ? 'The Judge0 languages are currently unavailable.'
          : 'Judge0 is optional and has not been set up here.');
  } catch {
    statusText.textContent = 'Server unreachable. Start CodeArena and check again.';
  } finally {
    button.disabled = false;
  }
}
button.addEventListener('click', checkCatalog);
checkCatalog();
