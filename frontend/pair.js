// The dashboard and the public guide use the same playable first example.
customElements.define(
  'sum-puzzle',
  class extends HTMLElement {
    connectedCallback() {
      if (this.childElementCount) return;
      const values = [2, 7, 11, 15],
        target = 9;
      let picked = [];
      this.innerHTML = `<div class="pair-goal">Target <b>${target}</b></div>
     <div class="pair-keys">${values.map((n, i) => `<button type="button" aria-pressed="false" aria-label="Value ${n}, index ${i}"><span>${n}</span><small>[${i}]</small></button>`).join('')}</div>
     <div class="pair-result" role="status"></div>`;
      const keys = Array.from(this.querySelectorAll('button'));
      const result = this.querySelector('.pair-result');
      function update() {
        const [a, b] = picked;
        const total = values[a] + values[b];
        keys.forEach((k, i) => k.setAttribute('aria-pressed', String(picked.includes(i))));
        result.classList.toggle('matched', total === target);
        result.textContent =
          picked.length === 0
            ? 'Pick two values that add up to ' + target
            : picked.length === 1
              ? `${values[a]} + ? = ${target}`
              : total === target
                ? `✓ Match · Indices ${a} and ${b}`
                : `${values[a]} + ${values[b]} = ${total} · Try again`;
      }
      keys.forEach((key, i) =>
        key.addEventListener('click', () => {
          if (picked.length === 2) picked = [];
          picked = picked.includes(i) ? picked.filter((n) => n !== i) : [...picked, i].sort((a, b) => a - b);
          update();
        }),
      );
      update();
    }
  },
);
