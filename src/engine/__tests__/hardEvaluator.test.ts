import { describe, it, expect } from 'vitest';
import {
  allTests,
  stripComments,
  injectLoopGuard,
  deepEqual,
  evaluateHardCodeSync,
  analyzeHardCode,
} from '../hardEvaluator';
import type { HardStage } from '../../types/curriculum';

const sumHard: HardStage = {
  mission: 'Sum 1..n',
  starterCode: '',
  hints: ['concept', 'pseudo'],
  samples: [],
  hiddenTests: [{ label: 'n=7', args: [7], expected: 28 }],
  tests: [
    { label: 'n=3', args: [3], expected: 6 },
    { label: 'n=0', args: [0], expected: 0, isEdgeCase: true },
  ],
  approaches: [
    { id: 'gauss', label: 'Rumus Gauss', complexity: 'O(1)', pattern: /\*\s*\(?n\s*\+\s*1\)?/ },
    { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
  ],
  bestPracticeRules: [
    { id: 'no-var', pattern: /\bvar\b/, message: 'Gunakan let/const, hindari var.', severity: 'warn' },
  ],
};

describe('hardEvaluator', () => {
  it('accepts multiple distinct valid algorithms (for loop and Gauss O(1))', () => {
    const forCode = `function jumlahkan(n){ let t=0; for(let i=1;i<=n;i++){ t+=i; } return t; }`;
    const gaussCode = `function jumlahkan(n){ return n<=0 ? 0 : (n*(n+1))/2; }`;

    const r1 = evaluateHardCodeSync(forCode, 'jumlahkan', sumHard.tests);
    const r2 = evaluateHardCodeSync(gaussCode, 'jumlahkan', sumHard.tests);

    expect(r1.allPassed).toBe(true);
    expect(r2.allPassed).toBe(true);
    expect(analyzeHardCode(forCode, sumHard).detectedApproach?.id).toBe('for');
    expect(analyzeHardCode(gaussCode, sumHard).detectedApproach?.id).toBe('gauss');
  });

  it('catches infinite loops cleanly via loop guard', () => {
    const infCode = `function jumlahkan(n){ while(true){ n++; } }`;
    const res = evaluateHardCodeSync(infCode, 'jumlahkan', sumHard.tests);
    expect(res.allPassed).toBe(false);
    expect(res.infiniteLoopDetected).toBe(true);
  });

  it('resets the loop guard step counter for every test case', () => {
    const code = `function hitung(x){ let t=0; for(let i=0;i<20000;i++){ t++; } return t+x; }`;
    const res = evaluateHardCodeSync(code, 'hitung', [
      { label: 'a', args: [1], expected: 20001 },
      { label: 'b', args: [2], expected: 20002 },
      { label: 'c', args: [3], expected: 20003 },
    ]);
    expect(res.infiniteLoopDetected).toBe(false);
    expect(res.passCount).toBe(3);
    expect(res.allPassed).toBe(true);
  });

  it('deepEqual handles arrays, primitives, and -0 === 0', () => {
    expect(deepEqual([1, 2, 3], [1, 2, 3])).toBe(true);
    expect(deepEqual([1, 2], [1, 3])).toBe(false);
    expect(deepEqual(-0, 0)).toBe(true);
    expect(deepEqual([], {})).toBe(false);
    expect(deepEqual(new Array(2), [1, 2])).toBe(false);
    expect(stripComments('let x = 1; // var y = 2')).not.toContain('var');
    expect(injectLoopGuard('while (n > 0) { n--; }')).toContain('__INFINITE_LOOP__');
  });

  it('explains a missing call and an endless loop below the function', () => {
    const one = [{ label: 'x', args: ['ab'], expected: 'ba' }];
    const uncalled = evaluateHardCodeSync("function f(s) { return s.split('').reverse().join; }", 'f', one);
    expect(uncalled.results[0].error).toContain('masih berupa fungsi');
    const looping = evaluateHardCodeSync('function f(n) { while (true) n++; }\nf(1);', 'f', one);
    expect(looping).toMatchObject({ infiniteLoopDetected: true, compileError: null, allPassed: false });
  });

  it('stops runaway loops of every shape', () => {
    const bodies = [
      'while (Math.max(n, 1) > 0) { n++; }',
      'while (true) n++;',
      'do { n++; } while (n !== 0.5);',
      'for (;;) { n++; }',
      'for (let i = 0; (i + 1) * 2 > 0; i++) n++;',
      'const a = [1]; for (const x of a) a.push(x);',
    ];
    for (const body of bodies) {
      const res = evaluateHardCodeSync(`function f(n) { ${body} return n; }`, 'f', [{ label: 'x', args: [1], expected: 0 }]);
      expect(res.infiniteLoopDetected, body).toBe(true);
    }
  });

  it('leaves working code alone, including loop words inside strings and comments', () => {
    const code = `
      function f(list) {
        // while (true) { for (;;) {} }
        const seen = new Map();
        for (const [key, value] of Object.entries({ a: 1, b: 2 })) seen.set(key, value);
        let out = "for (x; y";
        for (let i = 0, j = 1; i < list.length && (j > 0); i++) { if (list[i] === ';') continue; out += list[i]; }
        return out + seen.size;
      }`;
    const res = evaluateHardCodeSync(code, 'f', [{ label: 'x', args: [['1', ';', '2']], expected: 'for (x; y122' }]);
    expect(res.results[0]).toMatchObject({ passed: true, error: null });
  });

  it('hidden tests reject hard-coded answers', () => {
    const table = 'function jumlahkan(n) { return { 3: 6, 0: 0 }[n]; }';
    expect(evaluateHardCodeSync(table, 'jumlahkan', sumHard.tests).allPassed).toBe(true);
    const res = evaluateHardCodeSync(table, 'jumlahkan', allTests(sumHard));
    expect(res.allPassed).toBe(false);
    expect(res.results.at(-1)).toMatchObject({ hidden: true, passed: false });
  });
});
