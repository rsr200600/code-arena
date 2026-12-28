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
    const { runnable } = await result.json();
    const names = runnable.map((slug) => languages[slug]);
    statusText.textContent =
      'Available in the editor · ' + names.join(', ') + '. Run examples before submitting.';
  } catch {
    statusText.textContent = 'Server unreachable. Check your connection and try again.';
  } finally {
    button.disabled = false;
  }
}
button.addEventListener('click', checkCatalog);
checkCatalog();
