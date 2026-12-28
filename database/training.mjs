// Original exercises. Each trace runs trusted, built-in logic on the growing example prefix.
const numbers = [
  '3 -1 4 0 2',
  '5 5 -2',
  '0',
  '-6',
  '1 2',
  '-3 -2 -1',
  '7 0 0 7',
  '6 2 6 2 6',
  '-9 0 8 -4',
  '5 4 3 2 1',
  '-1 1 -1 1',
  '2 2 2 2',
  '9 -9 9 -9 0',
  '0 1 0 2 0',
];
const words = [
  'banana',
  'level',
  'a',
  'abc',
  'zxy',
  'zzzz',
  'abracadabra',
  'kayak',
  'sky',
  'letter',
  'codearena',
  'aaaaab',
  'ababa',
  'aeiou',
];
const specs = [
  [
    'gain',
    'Best trade',
    'Greedy',
    'Find the largest later value minus an earlier value. Return 0 if no trade makes a profit.',
    'Keep the lowest entry so far and compare each later exit.',
    (a) => {
      let low = a[0],
        best = 0;
      for (const v of a) {
        best = Math.max(best, v - low);
        low = Math.min(low, v);
      }
      return best;
    },
  ],
  [
    'pivot',
    'Balance point',
    'Prefix sums',
    'Return the first zero-based index with equal sums strictly to its left and right. Return -1 if absent.',
    'Subtract the current value from the total before comparing sides.',
    (a) => {
      let right = a.reduce((x, y) => x + y, 0),
        left = 0;
      for (let i = 0; i < a.length; i++) {
        right -= a[i];
        if (left === right) return i;
        left += a[i];
      }
      return -1;
    },
  ],
  [
    'peak',
    'Record breakers',
    'Arrays',
    'Count values strictly greater than all previous values. Include the first.',
    'Track the running maximum and count each new record.',
    (a) => {
      let best = -Infinity,
        n = 0;
      for (const x of a)
        if (x > best) {
          best = x;
          n++;
        }
      return n;
    },
  ],
  [
    'zeros',
    'Move empty slots',
    'Two pointers',
    'Move zeros to the end while preserving the order of the other values. Print the resulting list.',
    'Compact nonzero values at a write pointer and fill the tail with zeros.',
    (a) => {
      let w = 0;
      for (const v of a) if (v !== 0) a[w++] = v;
      return a.fill(0, w).join(' ');
    },
  ],
  [
    'except',
    'Product without me',
    'Prefix sums',
    'At each position print the product of all other entries. An empty product is 1. Do not use division.',
    'Multiply a left prefix product by a right suffix product.',
    (a) => {
      let p = 1,
        r = a.map((x) => {
          const v = p;
          p *= x;
          return v;
        });
      p = 1;
      for (let i = a.length - 1; i >= 0; i--) {
        r[i] *= p;
        p *= a[i];
      }
      return r.join(' ');
    },
  ],
  [
    'distinct',
    'Unique signals',
    'Hash sets',
    'Count the number of distinct integers.',
    'A set keeps one entry per value.',
    (a) => new Set(a).size,
  ],
  [
    'repeat',
    'First repeat',
    'Hash sets',
    'Print the first value encountered a second time, or NONE if every value is unique.',
    'Check the set before inserting each value.',
    (a) => {
      let seen = new Set();
      for (const x of a) {
        if (seen.has(x)) return x;
        seen.add(x);
      }
      return 'NONE';
    },
  ],
  [
    'pairs',
    'Twin count',
    'Hash maps',
    'Count index pairs i < j with equal values.',
    'Each occurrence pairs with all earlier copies.',
    (a) => {
      const m = new Map();
      let n = 0;
      for (const x of a) {
        let c = m.get(x) || 0;
        n += c;
        m.set(x, c + 1);
      }
      return n;
    },
  ],
  [
    'subzero',
    'Zero-sum segments',
    'Prefix sums',
    'Count nonempty contiguous segments with sum zero.',
    'Equal prefix totals enclose a zero-sum segment. Start with one empty prefix.',
    (a) => {
      let p = 0,
        n = 0;
      const m = new Map([[0, 1]]);
      for (const x of a) {
        p += x;
        n += m.get(p) || 0;
        m.set(p, (m.get(p) || 0) + 1);
      }
      return n;
    },
  ],
  [
    'longrun',
    'Rising streak',
    'Arrays',
    'Print the longest strictly increasing contiguous length.',
    'Reset to length one when the next value fails to increase.',
    (a) => {
      let n = 1,
        b = 1;
      for (let i = 1; i < a.length; i++) {
        n = a[i] > a[i - 1] ? n + 1 : 1;
        b = Math.max(b, n);
      }
      return b;
    },
  ],
  [
    'window3',
    'Three-day high',
    'Sliding window',
    'Find the maximum sum of exactly three consecutive entries. If fewer exist use their sum.',
    'Add the incoming value and remove the value three steps behind.',
    (a) => {
      let s = 0,
        b = -Infinity;
      for (let i = 0; i < a.length; i++) {
        s += a[i] - (a[i - 3] || 0);
        if (i >= 2) b = Math.max(b, s);
      }
      return a.length < 3 ? s : b;
    },
  ],
  [
    'window2',
    'Two flavors',
    'Sliding window',
    'Find the longest contiguous length containing at most two distinct values.',
    'Expand right, shrink left until at most two keys remain.',
    (a) => {
      const m = new Map();
      let l = 0,
        b = 0;
      for (let i = 0; i < a.length; i++) {
        m.set(a[i], (m.get(a[i]) || 0) + 1);
        while (m.size > 2) {
          const v = a[l++];
          m.set(v, m.get(v) - 1);
          if (!m.get(v)) m.delete(v);
        }
        b = Math.max(b, i - l + 1);
      }
      return b;
    },
  ],
  [
    'next',
    'Next taller tower',
    'Monotonic stack',
    'For each value print the first strictly larger value to its right, or NONE.',
    'Keep unresolved indices on a stack. A taller value resolves smaller tops.',
    (a) => {
      const r = a.map(() => 'NONE'),
        s = [];
      a.forEach((v, i) => {
        while (s.length && a[s.at(-1)] < v) r[s.pop()] = v;
        s.push(i);
      });
      return r.join(' ');
    },
  ],
  [
    'span',
    'Signal span',
    'Monotonic stack',
    'For each position count consecutive values ending there no greater than its value, including itself.',
    'Pop smaller or equal entries to find the last strictly greater value.',
    (a) => {
      let s = [];
      return a
        .map((v, i) => {
          while (s.length && a[s.at(-1)] <= v) s.pop();
          const n = i - (s.at(-1) ?? -1);
          s.push(i);
          return n;
        })
        .join(' ');
    },
  ],
  [
    'skip',
    'Vault route',
    'Dynamic programming',
    'Maximize the sum of selected values with no adjacent selections. You may select none.',
    'Compare skipping this item to taking it with the best result two positions back.',
    (a) => {
      let p = 0,
        q = 0;
      for (const v of a) [p, q] = [q, Math.max(q, p + v)];
      return q;
    },
  ],
  [
    'lis',
    'Rising subsequence',
    'Dynamic programming',
    'Find the length of a longest strictly increasing subsequence. Gaps are allowed.',
    'Extend each earlier smaller endpoint by one.',
    (a) => {
      const d = a.map(() => 1);
      for (let i = 0; i < a.length; i++)
        for (let j = 0; j < i; j++) if (a[j] < a[i]) d[i] = Math.max(d[i], d[j] + 1);
      return Math.max(...d);
    },
    'O(n²)',
  ],
  [
    'product',
    'Maximum segment product',
    'Dynamic programming',
    'Find the maximum product of a nonempty contiguous segment.',
    'Track both extremes. A negative factor can turn the smallest into the largest.',
    (a) => {
      let lo = 1,
        hi = 1,
        b = -Infinity;
      for (const x of a) {
        [lo, hi] = [Math.min(x, x * lo, x * hi), Math.max(x, x * lo, x * hi)];
        b = Math.max(b, hi);
      }
      return b;
    },
  ],
  [
    'inversions',
    'Out of order',
    'Sorting',
    'Count pairs i < j for which the earlier number is larger.',
    'Compare each item with later positions, excluding ties.',
    (a) => a.reduce((s, x, i) => s + a.slice(i + 1).filter((y) => x > y).length, 0),
    'O(n²)',
  ],
  [
    'median',
    'Lower median',
    'Sorting',
    'Sort ascending and print the middle value, choosing the lower middle for even lengths.',
    'The lower middle has index floor((n − 1) / 2).',
    (a) => a.sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)],
    'O(n log n)',
  ],
  [
    'rank',
    'Dense ranks',
    'Sorting',
    'Assign rank 1 to the smallest distinct value, then rank 2 to the next. Print ranks in input order.',
    'Map sorted unique values to consecutive ranks.',
    (a) => {
      let m = new Map([...new Set(a)].sort((x, y) => x - y).map((x, i) => [x, i + 1]));
      return a.map((v) => m.get(v)).join(' ');
    },
    'O(n log n)',
  ],
  [
    'streak',
    'Consecutive set',
    'Hash sets',
    'Return the longest run of consecutive integers present, regardless of order or duplicates.',
    'Only start counting when the preceding integer is absent.',
    (a) => {
      let s = new Set(a),
        b = 0;
      for (let x of s)
        if (!s.has(x - 1)) {
          let y = x;
          while (s.has(y)) y++;
          b = Math.max(b, y - x);
        }
      return b;
    },
  ],
  [
    'missing',
    'Missing positive',
    'Hash sets',
    'Print the smallest strictly positive integer missing from the input.',
    'Search upwards from 1 until the set lacks a value.',
    (a) => {
      const s = new Set(a);
      let i = 1;
      while (s.has(i)) i++;
      return i;
    },
  ],
  [
    'leaders',
    'Visible from the right',
    'Arrays',
    'Print values strictly larger than every value to their right in original order. Include the last one.',
    'Read backwards and keep each new maximum.',
    (a) => {
      let m = -Infinity;
      return a
        .reverse()
        .filter((v) => {
          if (v <= m) return false;
          m = v;
          return true;
        })
        .reverse()
        .join(' ');
    },
  ],
  [
    'alt',
    'Alternating parity',
    'Arrays',
    'Find the longest contiguous length alternating even and odd values.',
    'Compare absolute remainders so negative odd values behave like positive ones.',
    (a) => {
      let b = 1,
        k = 1;
      for (let i = 1; i < a.length; i++) {
        k = Math.abs(a[i] % 2) !== Math.abs(a[i - 1] % 2) ? k + 1 : 1;
        b = Math.max(k, b);
      }
      return b;
    },
  ],
  [
    'circular',
    'Round trip',
    'Arrays',
    'Print the largest absolute difference between neighbors, including the last and first pair.',
    'Wrap the next index using the remainder by the length.',
    (a) => Math.max(...a.map((v, i) => Math.abs(v - a[(i + 1) % a.length]))),
  ],
  [
    'signs',
    'Product sign',
    'Math',
    'Return NEG, ZERO or POS for the sign of the product.',
    'Any zero wins. Otherwise only the parity of the negative count matters.',
    (a) => (a.includes(0) ? 'ZERO' : a.filter((v) => v < 0).length % 2 ? 'NEG' : 'POS'),
  ],
  [
    'unique',
    'First unique letter',
    'Strings',
    'Return the first letter occurring exactly once or NONE.',
    'Count each letter, then scan in original order.',
    (a) => {
      const m = new Map();
      for (const c of a) m.set(c, (m.get(c) || 0) + 1);
      return a.find((c) => m.get(c) === 1) || 'NONE';
    },
  ],
  [
    'compress',
    'Pack runs',
    'Strings',
    'Replace each maximal run by the letter and its length, including singleton counts. Join without spaces.',
    'Flush the count whenever the letter changes.',
    (a) => {
      let ans = [],
        n = 0;
      a.forEach((v, i) => {
        n++;
        if (a[i + 1] !== v) {
          ans.push(v + n);
          n = 0;
        }
      });
      return ans.join('');
    },
  ],
  [
    'cancel',
    'Cancel neighbors',
    'Stack',
    'Repeatedly delete adjacent equal pairs from left to right. Print the remainder or EMPTY.',
    'Compare the incoming letter to the stack top before pushing.',
    (a) => {
      let s = [];
      for (const c of a)
        if (s.at(-1) === c) s.pop();
        else s.push(c);
      return s.join('') || 'EMPTY';
    },
  ],
  [
    'vowels',
    'Mirror vowels',
    'Two pointers',
    'Reverse only the vowels a e i o u. Leave all other letters in place.',
    'Read the vowels in reverse when filling vowel positions.',
    (a) => {
      const v = a.filter((c) => 'aeiou'.includes(c));
      return a.map((c) => ('aeiou'.includes(c) ? v.pop() : c)).join('');
    },
  ],
  [
    'palcount',
    'Palindrome centers',
    'Strings',
    'Count all nonempty palindromic substrings by position, including single letters.',
    'Expand around each possible odd and even center.',
    (a) => {
      let n = 0;
      for (let k = 0; k < 2 * a.length - 1; k++)
        for (let i = k >> 1, j = k - i; i >= 0 && j < a.length && a[i] === a[j]; i--, j++) n++;
      return n;
    },
    'O(n²)',
  ],
  [
    'palbuild',
    'Longest rebuild',
    'Hash maps',
    'Print the maximum palindrome length obtainable by rearranging any subset of letters.',
    'Use all pairs and at most one unmatched letter.',
    (a) => {
      let s = new Set();
      for (const c of a) s.has(c) ? s.delete(c) : s.add(c);
      return a.length - Math.max(0, s.size - 1);
    },
  ],
  [
    'dedup',
    'Keep the first',
    'Strings',
    'Remove later occurrences of each letter while preserving first appearance order.',
    'Use an insertion-ordered set.',
    (a) => [...new Set(a)].join(''),
  ],
  [
    'border',
    'Matching ends',
    'Strings',
    'Find the length of the longest proper prefix that is also a suffix. Overlap is allowed. Print 0 if none.',
    'Try shorter matching ends until both slices agree.',
    (a) => {
      for (let n = a.length - 1; n > 0; n--) if (a.slice(0, n).join('') === a.slice(-n).join('')) return n;
      return 0;
    },
    'O(n²)',
  ],
  [
    'rot',
    'Smallest rotation',
    'Strings',
    'Print the lexicographically smallest cyclic rotation, including the original word.',
    'Each rotation is a length-n slice of the doubled word.',
    (a) => {
      let s = a.join(''),
        best = s;
      for (let i = 1; i < s.length; i++) {
        let t = (s + s).slice(i, i + s.length);
        if (t < best) best = t;
      }
      return best;
    },
    'O(n²)',
  ],
  [
    'lex',
    'Alphabet breaks',
    'Strings',
    'Count adjacent pairs where the second letter comes earlier in the alphabet.',
    'Compare each letter to its immediate predecessor.',
    (a) => a.filter((x, i) => i > 0 && x < a[i - 1]).length,
  ],
  [
    'vowelrun',
    'Vowel streak',
    'Strings',
    'Print the longest contiguous sequence of vowels a e i o u, or 0 if absent.',
    'Restart the streak after each consonant.',
    (a) => {
      let n = 0,
        b = 0;
      for (const c of a) {
        n = 'aeiou'.includes(c) ? n + 1 : 0;
        b = Math.max(b, n);
      }
      return b;
    },
  ],
  [
    'almost',
    'One deletion',
    'Two pointers',
    'Print YES if deleting at most one character can make the word a palindrome, otherwise NO.',
    'At the first mismatch try removing the left or right endpoint.',
    (a) => {
      function ok(i, j, skip) {
        while (i < j) {
          if (a[i] !== a[j]) return skip && (ok(i + 1, j, false) || ok(i, j - 1, false));
          i++;
          j--;
        }
        return true;
      }
      return ok(0, a.length - 1, true) ? 'YES' : 'NO';
    },
  ],
  [
    'repeatunit',
    'Repeat unit',
    'Strings',
    'Print the length of the shortest block whose whole repetitions form the word. One copy is allowed.',
    'Only block sizes dividing the total length can work.',
    (a) => {
      for (let n = 1; n <= a.length; n++)
        if (a.length % n === 0 && a.every((c, i) => c === a[i % n])) return n;
    },
    'O(n²)',
  ],
  [
    'distance',
    'Letter travel',
    'Strings',
    'Starting at the first letter, sum absolute alphabet gaps between consecutive letters. There is no wraparound.',
    'Subtract neighboring character codes and take absolute values.',
    (a) => a.slice(1).reduce((s, c, i) => s + Math.abs(c.charCodeAt(0) - a[i].charCodeAt(0)), 0),
  ],
];
// Example snapshots explain the state that changes at each step. The display
// always uses a fresh copy because some reference implementations sort in place.
function snapshot(id, a) {
  const v = a.at(-1),
    before = a.slice(0, -1),
    freq = new Map();
  for (const x of a) freq.set(x, (freq.get(x) || 0) + 1);
  const sum = (values) => values.reduce((s, n) => s + n, 0);
  const counts = [...freq].map(([x, n]) => x + ' × ' + n).join(', ');
  const sorted = [...a].sort((x, y) => x - y);
  const vowel = (c) => 'aeiou'.includes(c);
  switch (id) {
    case 'gain':
      return 'Lowest price ' + Math.min(...a) + '. Selling now yields ' + (v - Math.min(...a)) + '.';
    case 'pivot':
      return 'The new total is ' + sum(a) + '. Compare the sum before each position with the remaining sum.';
    case 'peak':
      return !before.length || v > Math.max(...before)
        ? v + ' sets a record.'
        : v + ' does not beat ' + Math.max(...before) + '.';
    case 'zeros':
      return 'Next write position after compaction: ' + a.filter(Boolean).length + '.';
    case 'except':
      return (
        'All earlier factors multiply to ' +
        before.reduce((p, x) => p * x, 1) +
        '. This is the newest output slot.'
      );
    case 'distinct':
    case 'repeat':
    case 'pairs':
    case 'dedup':
    case 'palbuild':
    case 'unique':
      return 'Frequency table: ' + counts + '.';
    case 'subzero':
      return 'Running total ' + sum(a) + '. Compare with prior prefix sums, including zero.';
    case 'longrun':
    case 'alt':
    case 'lex':
      return before.length ? 'Compare ' + before.at(-1) + ' with ' + v + '.' : 'No neighbor yet.';
    case 'window3':
      return 'Current window [' + a.slice(-3).join(', ') + '] sums to ' + sum(a.slice(-3)) + '.';
    case 'window2': {
      let l = 0;
      while (new Set(a.slice(l)).size > 2) l++;
      return 'Keep indices ' + l + ' through ' + (a.length - 1) + ' for at most two flavors.';
    }
    case 'next':
    case 'span': {
      const stack = [];
      for (const x of a) {
        while (stack.length && (id === 'next' ? stack.at(-1) < x : stack.at(-1) <= x)) stack.pop();
        stack.push(x);
      }
      return 'Remaining stack, bottom to top: ' + stack.join(' → ') + '.';
    }
    case 'skip': {
      let p = 0,
        q = 0;
      for (const x of before) [p, q] = [q, Math.max(q, p + x)];
      return 'Skip for ' + q + ' or take for ' + (p + v) + '.';
    }
    case 'lis':
      return 'Possible earlier values to extend: ' + (before.filter((x) => x < v).join(', ') || 'none') + '.';
    case 'product': {
      const products = a.map((_, i) => a.slice(i).reduce((p, x) => p * x, 1));
      return (
        'Products ending here range from ' + Math.min(...products) + ' to ' + Math.max(...products) + '.'
      );
    }
    case 'inversions':
      return 'Earlier values greater than ' + v + ': ' + before.filter((x) => x > v).length + '.';
    case 'median':
    case 'rank':
    case 'streak':
    case 'missing':
      return 'Sorted values: ' + sorted.join(', ') + '.';
    case 'leaders':
      return 'A new right edge removes all earlier leaders ≤ ' + v + '.';
    case 'circular':
      return 'The closing edge from ' + v + ' to ' + a[0] + ' has gap ' + Math.abs(v - a[0]) + '.';
    case 'signs':
      return 'Negative factors: ' + a.filter((x) => x < 0).length + '. Zeros: ' + (freq.get(0) || 0) + '.';
    case 'compress':
    case 'cancel':
      return before.at(-1) === v
        ? 'Adjacent pair of ' + v + ' letters.'
        : 'Read ' + v + ' after ' + (before.at(-1) || 'the start') + '.';
    case 'vowels':
    case 'vowelrun':
      return 'Vowels seen: ' + (a.filter(vowel).join(', ') || 'none') + '.';
    case 'palcount':
      return (
        'New palindromes ending here: ' +
        a
          .map((_, i) => a.slice(i))
          .filter((t) => t.join('') === [...t].reverse().join(''))
          .map((t) => t.join(''))
          .join(', ') +
        '.'
      );
    case 'border':
    case 'almost':
      return 'Compare the ends: ' + a[0] + ' and ' + v + '.';
    case 'rot':
      return 'Rotate the first letter to the end: ' + [...a.slice(1), a[0]].join('') + '.';
    case 'repeatunit':
      return (
        'Possible block lengths: ' +
        a
          .map((_, i) => i + 1)
          .filter((n) => a.length % n === 0)
          .join(', ') +
        '.'
      );
    case 'distance':
      return before.length
        ? 'This step travels ' + Math.abs(v.charCodeAt(0) - before.at(-1).charCodeAt(0)) + '.'
        : 'Start at ' + v + '.';
    default:
      throw Error('Missing snapshot for ' + id);
  }
}
const examples = {
  pivot: '1 3 2 2',
  pairs: '2 1 2 2 3',
  repeat: '1 2 3 2 1',
  distinct: '1 2 1 3 1',
  subzero: '2 -2 1 0 -1',
  window2: '2 1 2 3 3',
  rank: '4 2 4 7 2',
  compress: 'abbccc',
  cancel: 'abbaca',
  almost: 'abcca',
  repeatunit: 'ababab',
  vowels: 'tomato',
  vowelrun: 'ocean',
};
export const extra = [],
  guides = {},
  programs = {};
for (const [i, [id, title, topic, description, hint, solve, cost = 'O(n)']] of specs.entries()) {
  const word = i >= 26,
    inputs = [...(word ? words : numbers)];
  if (examples[id]) inputs[0] = examples[id];
  const read = (s) => (word ? [...s] : s.split(' ').map(Number));
  const output = (s) => String(solve(read(s)));
  const tests = inputs.map((s) => [s + '\n', output(s)]);
  const second = tests.splice(1, 1)[0];
  const values = read(inputs[0]);
  const frames = values.map((v, j) => {
    const prefix = values.slice(0, j + 1);
    return [[j], `${snapshot(id, prefix)} Result so far: ${solve([...prefix])}.`, prefix];
  });
  guides[id] = [
    topic + ' · ' + title,
    cost,
    'O(n) including input',
    'The highlighted cell extends the input by one. Compare the new result with the previous step.',
    values,
    frames,
    inputs[1],
    second[1],
    'For ' + inputs[1] + ', applying the rule gives ' + second[1] + '.',
  ];
  const check = word ? 'cocoa' : '2 0 5 -3 2';
  const options = [...new Set([output(check), ...tests.map((t) => t[1]), 'NONE', '0', '1', '2', '3'])].slice(
    0,
    4,
  );
  options.push(...options.splice(0, i % 4));
  extra.push({
    id,
    title,
    topic,
    description,
    language: 'javascript',
    difficulty: i % 3 === 0 ? 'Easy' : 'Medium',
    xp: i % 3 === 0 ? 20 : 50,
    input_format: word
      ? 'One lowercase English word of 1–100 letters.'
      : 'One line of 1–9 space-separated integers between −9 and 9.',
    output_format: 'Print the result on one line. Separate list entries with one space.',
    starter: '// Read input and print the answer.',
    hint,
    quiz_question: 'What is the output for ' + check + '?',
    options,
    answer: output(check),
    explanation: hint + ' ' + snapshot(id, read(check)) + ' Final result: ' + output(check) + '.',
    tests,
  });
  programs[id] =
    'const solve = ' +
    solve.toString() +
    '\nconsole.log(solve(' +
    (word ? '[...input.trim()]' : 'input.trim().split(/\\s+/).map(Number)') +
    '));';
}
