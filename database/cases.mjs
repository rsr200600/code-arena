// Additional independent fixtures for the original catalog.
export function moreCases(id) {
  const list = [];
  for (let k = 1; k <= 12; k++) {
    const a = k + 20;
    const pairs = {
      'js-sum': [`${-a} ${k * k}`, k * k - a],
      'java-sum': [`${k * k} ${-a}`, k * k - a],
      'py-sum': [`5 ${2 * a}\n${a - 1} 0 -2 ${a + 1} 5`, '0 3'],
      'py-freq': [`4 ${a}\n${a} 0 ${k % 2 ? a : 1} ${k % 3 ? a : 0}`, 1 + (k % 2) + Number(k % 3 !== 0)],
      'py-bin': [`5 ${k % 2 ? a : 11}\n-2 0 4 ${a} 90`, k % 2 ? 3 : -1],
      'py-pal': ['a'.repeat(k) + 'b' + 'a'.repeat(k + (k % 2)), k % 2 ? 'NO' : 'YES'],
      'c-prime': [String(a), [23, 29, 31].includes(a) ? 'YES' : 'NO'],
      'c-gcd': [`${a * 3} ${a * 7}`, a],
      'c-rev': [String(a * 100), Number([...String(a)].reverse().join(''))],
      'c-matrix': [`3\n${a} 1 2\n3 -4 5\n6 7 ${k}`, a - 4 + k],
      'cpp-stack': ['('.repeat(k) + '[]' + ')'.repeat(k - (k % 2)), k % 2 ? 'NO' : 'YES'],
      'cpp-max': [`5\n-40 ${a} -3 ${k} -80`, a + Math.max(0, k - 3)],
      'cpp-sort': [`5\n${a} -1 ${a} ${k} 0`, `-1 0 ${k} ${a} ${a}`],
      'cpp-path': [`4 4\n1 2 ${k}\n2 4 1\n1 4 7\n3 1 0`, Math.min(k + 1, 7)],
      'ts-window': ['a'.repeat(k) + 'bcdef'.slice(0, k % 6), 1 + (k % 6)],
      'js-water': [`5\n${a} 1 ${k} 0 ${a}`, 3 * a - 1 - k],
      'tree-view': [`${a} 4 8 ${k} -1 -1 -1`, `${a} 8 ${k}`],
      'list-cycle': [
        [...Array.from({ length: k + 4 }, (_, i) => i + 1), k % 2 ? -1 : 0].join(' '),
        k % 2 ? 'NO' : 'YES',
      ],
      range: [`3 2\n${a} -1 ${k}\n0 1\n1 2`, `${a - 1}\n${k - 1}`],
      meetings: [`3\n0 ${k}\n5 7\n7 20`, k <= 5 ? 3 : 2],
    };
    if (pairs[id]) list.push([pairs[id][0] + '\n', String(pairs[id][1])]);
  }
  return list;
}
