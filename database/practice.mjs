import { extra } from './training.mjs';

// Sent only for a check the player has already passed today.
const why = {
  'py-sum': '2 + 7 = 9. Counting from zero puts those values at indices 0 and 1.',
  'py-pal': 'Compare the ends of racecar. The r, a and c pairs match, leaving e in the middle.',
  'py-freq': 'The matches are at indices 0, 2 and 4. Count each once.',
  'py-bin': 'Four smaller items come before 9, so its zero-based position is 4.',
  'c-prime': '17 has no factor among 2, 3 or 4. Larger factor pairs would need a smaller partner.',
  'c-rev': 'Read the digits from the right. Keep the zero between 5 and 2.',
  'c-matrix': 'The main diagonal goes from the top left to the bottom right. Add 1 and 4.',
  'c-gcd': '36 leaves remainder 12 when divided by 24. Both 24 and 36 divide evenly by 12.',
  'cpp-stack':
    'The closing brackets match the openings in reverse order. Parentheses close first, then square brackets, then braces.',
  'cpp-max': 'The best contiguous slice is [3, −1, 4]. Adding either edge would reduce the total.',
  'cpp-sort': 'Take the smallest remaining value each time. Start at 1, then take 3, 4 and 8.',
  'cpp-path': 'Going through node 2 costs 2 + 3. The direct edge costs 8.',
  'js-sum': 'Move three places left from eight on the number line.',
  'java-sum': 'Move three places left from eight on the number line.',
  'ts-window': 'Both ab and ba have distinct letters. Every longer substring contains both b characters.',
  'js-water': 'The two walls are height 3. The middle slots hold 3 and 2 units.',
  'tree-view': 'In a zero-based tree array, the children of i are at 2i + 1 and 2i + 2. Substitute 2.',
  'list-cycle': 'Node 1 appears a second time on the path. The next step leads back to node 2.',
  range: 'The inclusive range contains 6 and 1. The value at index 0 is outside the range.',
  meetings: 'The event that ends first leaves the largest possible time window for the next meeting.',
};
for (const q of extra) why[q.id] = q.explanation;
export function explanation(id) {
  return Object.hasOwn(why, id) ? why[id] : '';
}
