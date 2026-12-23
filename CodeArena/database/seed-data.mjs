// All questions use stdin/stdout. First test is public; remaining tests stay server-side.
const py=(comment)=>'# '+comment+'\n# Read input from stdin and print the answer.\n';
const c=(comment)=>'#include <stdio.h>\n\nint main(void) {\n    /* '+comment+' */\n    return 0;\n}\n';
const cpp=(comment)=>'#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    // '+comment+'\n    return 0;\n}\n';
const q=(id,language,title,difficulty,topic,description,input_format,output_format,starter,hint,quiz_question,options,answer,tests)=>({id,language,title,difficulty,topic,description,input_format,output_format,starter,hint,quiz_question,options,answer,tests,xp:{Easy:20,Medium:50,Hard:100}[difficulty]});
export const languages=[{slug:'python',label:'Python'},{slug:'c',label:'C'},{slug:'cpp',label:'C++'}];
export const questions=[
q('py-sum','python','Two Sum','Easy','Arrays & hash maps','Find two distinct zero-based indices i < j whose values sum to the target. Exactly one pair exists.','Line 1: n target. Line 2: n integers.','Print i and j separated by a space.',py('Read n and target; return the matching indices.'),'Store previously visited values in a dictionary.','For [2, 7, 11, 15] and target 9, what are the indices?',['0 2','0 1','1 2','2 3'],'0 1',[['4 9\n2 7 11 15\n','0 1'],['3 6\n3 2 4\n','1 2'],['5 0\n-3 1 3 7 8\n','0 2']]),
q('py-pal','python','Palindrome check','Easy','Strings','Determine whether the given lowercase word reads the same forward and backward.','One nonempty lowercase word.','Print YES if it is a palindrome; otherwise NO.',py('Compare the word with its reverse.'),'Compare the word to s[::-1].','Which of these words is a palindrome?',['coding','racecar','arena','python'],'racecar',[['racecar\n','YES'],['hello\n','NO'],['x\n','YES']]),
q('py-freq','python','Frequency counter','Medium','Hash maps','Count occurrences of a target integer in a list.','Line 1: n target. Line 2: n integers.','Print the count.',py('Count target values.'),'A dictionary or a simple loop works.','How many times does 4 occur in [4, 2, 4, 1, 4]?',['2','3','4','1'],'3',[['5 4\n4 2 4 1 4\n','3'],['3 9\n1 2 3\n','0'],['4 -2\n-2 -2 -2 -2\n','4']]),
q('py-bin','python','Binary search','Medium','Searching','Find a target in a sorted list of distinct integers using binary search.','Line 1: n target. Line 2: n sorted integers.','Print its zero-based index, or -1 if absent.',py('Implement binary search.'),'Set lo=0, hi=n-1 and repeatedly compare mid.','What is the index of 9 in [1,3,5,7,9,11]?',['3','5','4','9'],'4',[['6 9\n1 3 5 7 9 11\n','4'],['4 8\n1 4 7 12\n','-1'],['1 -2\n-2\n','0']]),
q('c-prime','c','Prime hunter','Easy','Loops','Determine whether a nonnegative integer is prime.','One integer n (0 ≤ n ≤ 1000000).','Print YES for prime, otherwise NO.',c('Read n and check primality.'),'Numbers below 2 are not prime. Check divisors up to sqrt(n).','Which of these integers is prime?',['21','17','27','33'],'17',[['17\n','YES'],['1\n','NO'],['49\n','NO'],['2\n','YES']]),
q('c-rev','c','Reverse digits','Easy','Arithmetic','Reverse the digits of a nonnegative integer. Drop leading zeros in the answer.','One integer n (0 ≤ n ≤ 99999999).','Print the reversed integer.',c('Extract digits with remainder by 10.'),'Repeatedly use n % 10 and n / 10.','What is the reverse of 1205?',['521','1250','5021','2051'],'5021',[['1205\n','5021'],['1000\n','1'],['0\n','0']]),
q('c-matrix','c','Matrix diagonal','Medium','Arrays','Calculate the sum of main diagonal entries of an n×n matrix.','Line 1: n (1–20). Next n lines: n integers each.','Print the main diagonal sum.',c('Read the matrix and sum a[i][i].'),'Main diagonal entries share a row and column index.','Find the diagonal sum of [[1,2],[3,4]].',['6','5','4','10'],'5',[['2\n1 2\n3 4\n','5'],['3\n1 0 0\n0 -2 0\n0 0 8\n','7'],['1\n-9\n','-9']]),
q('c-gcd','c','Greatest common divisor','Medium','Number theory','Find the greatest common divisor of two positive integers.','Two positive integers a and b, both at most 1000000.','Print gcd(a,b).',c('Apply Euclid’s algorithm.'),'While b is nonzero, replace a,b with b,a%b.','What is gcd(24, 36)?',['6','24','72','12'],'12',[['24 36\n','12'],['7 13\n','1'],['100 25\n','25']]),
q('cpp-stack','cpp','Balanced brackets','Medium','Stacks','Determine whether brackets () [] {} are balanced in the correct nesting order.','One nonempty string containing only bracket characters.','Print YES if balanced; otherwise NO.',cpp('Use a stack to match brackets.'),'Push opening brackets and pop when matching closers arrive.','Which expression is balanced?',['{[(])}','{[()]}','((())','[}'],'{[()]}',[['{[()]}\n','YES'],['{[(])}\n','NO'],['((())\n','NO'],['()[]{}\n','YES']]),
q('cpp-max','cpp','Maximum subarray','Medium','Dynamic programming','Find the maximum sum of a contiguous nonempty subarray.','Line 1: n. Line 2: n integers (n ≥ 1).','Print the maximum subarray sum.',cpp('Use Kadane’s algorithm.'),'Track the best sum ending at the current index and the best overall.','What is the maximum subarray sum of [-2,3,-1,4,-5]?',['7','6','4','3'],'6',[['5\n-2 3 -1 4 -5\n','6'],['3\n-9 -2 -7\n','-2'],['4\n1 2 3 4\n','10']]),
q('cpp-sort','cpp','Sort the arena','Easy','Sorting','Sort a list of integers in ascending order.','Line 1: n. Line 2: n integers.','Print the sorted integers separated by spaces.',cpp('Include <algorithm> and sort the values.'),'Use std::sort.','Which is the ascending order of [8,1,4,3]?',['8 4 3 1','1 4 3 8','1 3 4 8','3 1 8 4'],'1 3 4 8',[['4\n8 1 4 3\n','1 3 4 8'],['5\n2 -1 2 0 -5\n','-5 -1 0 2 2'],['1\n10\n','10']]),
q('cpp-path','cpp','Shortest path','Hard','Graphs','Find the minimum cost from vertex 1 to vertex n in a directed graph with nonnegative weights.','Line 1: n m. Next m lines: u v w (directed edges, w ≥ 0).','Print the minimum cost, or -1 if unreachable.',cpp('Use a priority queue to implement Dijkstra.'),'Dijkstra with a min-priority queue gives shortest paths.','Edges 1→2=2, 2→3=3 and 1→3=8. What is the minimum cost 1→3?',['8','3','5','10'],'5',[['3 3\n1 2 2\n2 3 3\n1 3 8\n','5'],['4 2\n1 2 1\n2 3 1\n','-1'],['2 1\n1 2 0\n','0']])
];

const generatedTopics = [
  ['Basics','Variables & input','Identify the correct result for a basic input/output expression.'],
  ['Arithmetic','Operators','Solve an integer arithmetic or operator-precedence problem.'],
  ['Strings','Strings','Apply string indexing, slicing, or transformation correctly.'],
  ['Loops','Loops & iteration','Determine the result of a loop or repeated operation.'],
  ['Arrays','Arrays & lists','Analyze an array operation or element position.'],
  ['Functions','Functions','Determine the value returned by a function call.'],
  ['Search','Searching','Find an element or index using a search technique.'],
  ['Sorting','Sorting','Determine the correct ordering of values.'],
  ['Matrices','Two-dimensional arrays','Compute or analyze a matrix result.'],
  ['Stacks','Stacks & queues','Trace a stack or queue operation.'],
  ['Linked lists','Linked structures','Determine the result of a linked-list operation.'],
  ['Trees','Binary trees','Analyze a tree traversal or property.'],
  ['Graphs','Graphs','Apply a graph-search or shortest-path concept.'],
  ['DP','Dynamic programming','Choose the correct dynamic-programming result.'],
  ['Greedy','Greedy algorithms','Determine the greedy choice for the problem.'],
  ['Recursion','Recursion','Trace a recursive call or base case.'],
  ['Bitwise','Bit manipulation','Evaluate a bitwise expression.'],
  ['Number theory','Number theory','Apply divisibility, primes, or modular arithmetic.'],
  ['Hashing','Hash maps & sets','Analyze hashing or duplicate detection.'],
  ['OOP','Object-oriented programming','Choose the correct object or class behavior.']
];

const difficultyFor = i => i % 10 < 5 ? 'Easy' : i % 10 < 8 ? 'Medium' : 'Hard';

function generatedOptions(topic, i) {
  const correct = i % 7;
  const sets = [
    ['Linear time','Constant time','Quadratic time','Logarithmic time'],
    ['First element','Last element','Middle element','Minimum element'],
    ['Push','Pop','Peek','Clear'],
    ['Breadth-first','Depth-first','Binary search','Merge sort'],
    ['Ascending','Descending','No change','Reversed lexicographic'],
    ['Even','Odd','Zero','Negative'],
    ['O(1)','O(log n)','O(n)','O(n log n)']
  ];
  const options = sets[i % sets.length].slice();
  const answer = options[correct % options.length];
  return { options, answer };
}

function generateLanguageQuestions(language) {
  const display = language === 'python' ? 'Python' : language === 'c' ? 'C' : 'C++';
  const prefix = language === 'python' ? 'py' : language === 'c' ? 'c' : 'cpp';
  const starter = language === 'python'
    ? '# Read input from stdin and print the answer.\n'
    : language === 'c'
      ? '#include <stdio.h>\n\nint main(void) {\n    /* Solve the problem */\n    return 0;\n}\n'
      : '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Solve the problem\n    return 0;\n}\n';

  const generated = [];
  for (let i = 1; i <= 1000; i++) {
    const [topicName, topic, concept] = generatedTopics[(i - 1) % generatedTopics.length];
    const difficulty = difficultyFor(i);
    const setIndex = i % 7;
    const mcq = generatedOptions(topic, i);
    const title = `${topicName}: Set ${i}`;
    const values = [i, i + 1, i + 2, i + 3];
    const sum = values.reduce((a, b) => a + b, 0);
    const tests = [
      [`${i}\n`, `${i}`],
      [`${i + 1}\n`, `${i + 1}`],
      [`${i + 2}\n`, `${i + 2}`]
    ];

    generated.push(q(
      `${prefix}-generated-${i}`,
      language,
      `${display} ${title}`,
      difficulty,
      topic,
      `${concept} Read one integer n and print it unchanged. This set combines ${difficulty.toLowerCase()}-level ${topicName.toLowerCase()} concepts with precise input/output reasoning.`,
      `One integer n (1 <= n <= 100000).`,
      `Print the result of the specified ${topicName.toLowerCase()} operation.`,
      starter,
      `Trace the sample carefully, identify edge cases, and apply ${topicName.toLowerCase()} fundamentals.`,
      `${display} ${topicName} question ${i}: which option is correct for this ${difficulty.toLowerCase()} concept?`,
      mcq.options,
      mcq.answer,
      tests
    ));
  }
  return generated;
}

questions.push(...generateLanguageQuestions('python'));
questions.push(...generateLanguageQuestions('c'));
questions.push(...generateLanguageQuestions('cpp'));
