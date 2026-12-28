import { programs } from './training.mjs';
// Functions are printed as readable JavaScript for players after an accepted solve.
const addition = ([a, b]) => console.log(a + b);
const solutions = {
  'js-sum': addition,
  'java-sum': addition,
  'py-sum': ([n, target, ...values]) => {
    const index = new Map();
    for (let j = 0; j < n; j++) {
      const need = target - values[j];
      if (index.has(need)) return console.log(index.get(need), j);
      index.set(values[j], j);
    }
  },
  'py-bin': ([n, target, ...values]) => {
    let low = 0,
      high = n - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (values[mid] === target) return console.log(mid);
      if (values[mid] < target) low = mid + 1;
      else high = mid - 1;
    }
    console.log(-1);
  },
  'py-pal': (word) => {
    for (let i = 0, j = word.length - 1; i < j; i++, j--) {
      if (word[i] !== word[j]) return console.log('NO');
    }
    console.log('YES');
  },
  'py-freq': ([n, target, ...values]) => {
    let count = 0;
    for (const value of values) if (value === target) count++;
    console.log(count);
  },
  'c-prime': ([n]) => {
    if (n < 2) return console.log('NO');
    for (let d = 2; d * d <= n; d++) if (n % d === 0) return console.log('NO');
    console.log('YES');
  },
  'c-rev': ([n]) => {
    let result = 0;
    while (n > 0) {
      result = result * 10 + (n % 10);
      n = Math.floor(n / 10);
    }
    console.log(result);
  },
  'c-gcd': ([a, b]) => {
    while (b !== 0) [a, b] = [b, a % b];
    console.log(a);
  },
  'c-matrix': ([n, ...values]) => {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += values[i * n + i];
    console.log(sum);
  },
  'cpp-stack': (text) => {
    const pairs = { ')': '(', ']': '[', '}': '{' };
    const stack = [];
    for (const ch of text) {
      if ('([{'.includes(ch)) stack.push(ch);
      else if (stack.pop() !== pairs[ch]) return console.log('NO');
    }
    console.log(stack.length === 0 ? 'YES' : 'NO');
  },
  'cpp-max': ([n, ...values]) => {
    let best = values[0],
      ending = best;
    for (let i = 1; i < n; i++) {
      ending = Math.max(values[i], ending + values[i]);
      best = Math.max(best, ending);
    }
    console.log(best);
  },
  'cpp-sort': ([n, ...values]) => {
    for (let i = 1; i < n; i++) {
      const v = values[i];
      let j = i;
      while (j > 0 && values[j - 1] > v) {
        values[j] = values[j - 1];
        j--;
      }
      values[j] = v;
    }
    console.log(values.join(' '));
  },
  'cpp-path': ([n, m, ...edges]) => {
    const graph = Array.from({ length: n + 1 }, () => []);
    for (let i = 0; i < edges.length; i += 3) graph[edges[i]].push([edges[i + 1], edges[i + 2]]);
    const dist = Array(n + 1).fill(Infinity);
    dist[1] = 0;
    const heap = [[0, 1]];
    function push(entry) {
      let i = heap.length;
      while (i > 0) {
        const parent = (i - 1) >> 1;
        if (heap[parent][0] <= entry[0]) break;
        heap[i] = heap[parent];
        i = parent;
      }
      heap[i] = entry;
    }
    function pop() {
      const first = heap[0],
        last = heap.pop();
      if (!heap.length) return first;
      let i = 0;
      while (2 * i + 1 < heap.length) {
        let child = 2 * i + 1;
        if (child + 1 < heap.length && heap[child + 1][0] < heap[child][0]) child++;
        if (heap[child][0] >= last[0]) break;
        heap[i] = heap[child];
        i = child;
      }
      heap[i] = last;
      return first;
    }
    while (heap.length) {
      const [d, u] = pop();
      if (d !== dist[u]) continue;
      for (const [v, cost] of graph[u]) {
        if (d + cost < dist[v]) {
          dist[v] = d + cost;
          push([dist[v], v]);
        }
      }
    }
    console.log(dist[n] === Infinity ? -1 : dist[n]);
  },
  'ts-window': (word) => {
    const last = new Map();
    let start = 0,
      best = 0;
    for (let i = 0; i < word.length; i++) {
      if (last.has(word[i])) start = Math.max(start, last.get(word[i]) + 1);
      best = Math.max(best, i - start + 1);
      last.set(word[i], i);
    }
    console.log(best);
  },
  'js-water': ([n, ...heights]) => {
    let l = 0,
      r = n - 1,
      left = 0,
      right = 0,
      total = 0;
    while (l <= r) {
      left = Math.max(left, heights[l]);
      right = Math.max(right, heights[r]);
      if (left <= right) total += left - heights[l++];
      else total += right - heights[r--];
    }
    console.log(total);
  },
  'tree-view': (nodes) => {
    const view = [];
    for (let width = 1; width <= nodes.length; width *= 2) {
      for (let i = Math.min(width * 2 - 2, nodes.length - 1); i >= width - 1; i--) {
        if (nodes[i] !== -1) {
          view.push(nodes[i]);
          break;
        }
      }
    }
    console.log(view.join(' '));
  },
  'list-cycle': (next) => {
    let slow = 0,
      fast = 0;
    while (fast !== -1 && next[fast] !== -1) {
      slow = next[slow];
      fast = next[next[fast]];
      if (fast === slow) return console.log('YES');
    }
    console.log('NO');
  },
  range: ([n, q, ...values]) => {
    const prefix = [0];
    for (let i = 0; i < n; i++) prefix.push(prefix[i] + values[i]);
    for (let i = n; i < n + 2 * q; i += 2) console.log(prefix[values[i + 1] + 1] - prefix[values[i]]);
  },
  meetings: ([n, ...times]) => {
    const events = [];
    for (let i = 0; i < times.length; i += 2) events.push([times[i], times[i + 1]]);
    events.sort((a, b) => a[1] - b[1]);
    let count = 0,
      free = 0;
    for (const [start, end] of events) {
      if (start >= free) {
        count++;
        free = end;
      }
    }
    console.log(count);
  },
};
export function reference(id) {
  if (Object.hasOwn(programs, id)) return programs[id];
  if (!Object.hasOwn(solutions, id)) return;
  const argument = ['py-pal', 'cpp-stack', 'ts-window'].includes(id)
    ? 'input.trim()'
    : 'input.trim().split(/\\s+/).map(Number)';
  return 'const solve = ' + solutions[id].toString() + '\n\nsolve(' + argument + ')';
}
