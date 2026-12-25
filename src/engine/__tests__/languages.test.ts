import { beforeAll, describe, expect, it } from 'vitest';
import { engineOf } from '../../data/lessons/__tests__/languages';
import { showCall, showValue } from '../../lib/show';
import { attemptsIn, dueReviews, lessonState, nextStep, type Attempt } from '../learner';
import type { Evaluate } from '../serve';

const one = (expected: unknown, ...args: unknown[]) => [{ label: 'x', args, expected }];

describe('Python', () => {
  let run: Evaluate;
  beforeAll(async () => {
    run = await engineOf('py');
  }, 60_000);
  const result = (body: string, expected: unknown, ...args: unknown[]) => run(`def f(n=None):\n    ${body}`, 'f', one(expected, ...args)).results[0];

  it.each([
    ['return (0, 2)', [0, 2], true, '(0, 2)'],
    ['return 10.0', 10, true, '10.0'],
    ['return 1', true, false, '1'],
    ['return True', 1, false, 'True'],
    ['return {1, 2}', [1, 2], false, '{1, 2}'],
    ["return ['1', None]", ['1', null], true, "['1', None]"],
    ['return "1"', 1, false, "'1'"],
  ])('%s against %j', (body, expected, passed, shown) => {
    expect(result(body, expected)).toMatchObject({ passed, shown, error: null });
  });

  it('says what probably went wrong', () => {
    expect(result('pass', 3).tip).toMatch(/return/);
    expect(result('return range(3)', [0, 1, 2]).tip).toMatch(/list/);
    expect(result('return print', 3).tip).toMatch(/fungsi/);
    expect(result('return [][0]', 3)).toMatchObject({ passed: false, error: 'IndexError: list index out of range (baris 2)' });
    expect(run('def f(n)\n    return 1', 'f', one(1, 1)).compileError).toMatch(/^SyntaxError: .*\(baris 1\)$/);
    expect(run('x = 1', 'f', one(1)).missingFunction).toBe(true);
  });

  it('stops endless loops, also one that swallows errors, and starts clean every time', () => {
    expect(run('def f(n):\n    while True:\n        n += 1', 'f', one(1, 1)).infiniteLoopDetected).toBe(true);
    expect(run('while True:\n    pass', 'f', one(1)).infiniteLoopDetected).toBe(true);
    expect(run('def f(n):\n    while True:\n        try:\n            n += 1\n        except Exception:\n            pass', 'f', one(1, 1)).infiniteLoopDetected).toBe(true);
    run('sisa = 5\ndef f():\n    return sisa', 'f', one(5));
    expect(run('def f():\n    return sisa', 'f', one(5)).results[0].error).toMatch(/^NameError/);
    expect(run('def f(a):\n    a.append(1)\n    return a', 'f', [...one([1], []), ...one([1], [])]).allPassed).toBe(true);
  });
});

describe('TypeScript', () => {
  let run: Evaluate;
  beforeAll(async () => {
    run = await engineOf('ts');
  }, 60_000);

  it('runs typed code and refuses wrong types with the line, in Indonesian', () => {
    expect(run('function f(n: number): string[] {\n  const h: string[] = [];\n  h.push(String(n));\n  return h;\n}', 'f', one(['3'], 3)).allPassed).toBe(true);
    const wrong = (code: string) => run(code, 'f', one(1, 1)).compileError;
    expect(wrong('function f(n: number): number {\n  return String(n);\n}')).toBe('Baris 2: Nilai bertipe string tidak bisa disimpan di tempat bertipe number.');
    expect(wrong('function f(n) { return n; }')).toBe('Baris 1: Tuliskan tipe untuk parameter n.');
    expect(wrong('function f(n: number): number {\n  return m;\n}')).toMatch(/^Baris 2: m belum dibuat/);
    expect(wrong('function f(n: number): number {\n  const h: string[] = [];\n  h.push(n);\n  return n;\n}')).toMatch(/^Baris 3: Yang diberikan bertipe number, padahal yang diminta string/);
    expect(wrong('function f(n: number): number {\n  if (n > 0) return 1\n')).toMatch(/^Baris \d: /);
    expect(run('function f(n: number): number { console.log(n); while (true) n++; }', 'f', one(1, 1)).infiniteLoopDetected).toBe(true);
  });
});

it('shows values the way the language writes them', () => {
  expect(showCall('f', [[1, 'a'], true, null], 'py')).toBe("f([1, 'a'], True, None)");
  expect(showValue("it's", 'py')).toBe('"it\'s"');
  expect(showValue(["a'b\"c"], 'py')).toBe("['a\\'b\"c']");
  expect(showCall('f', [[1, 'a'], true, null])).toBe('f([1, "a"], true, null)');
});

describe('progress per language', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const entry = (tier: Attempt['tier'], lang?: 'py' | 'ts', score = 1, at = 1): Attempt => ({
    lessonId: 'fizzbuzz', tier, variant: 'main', kind: 'learn', passed: true, firstTry: score * 10, total: 10, help: false, at, ...(lang && { lang }),
  });
  /** The suggestions while playing whatever is suggested with this score. */
  const path = (all: Attempt[], score: number) => {
    const seen: string[] = [];
    for (let i = 0; i < 12; i++) {
      const { tier, status } = lessonState(attemptsIn(all, 'py'), 'fizzbuzz');
      if (status === 'mastered') break;
      seen.push(tier);
      all = [...all, entry(tier, 'py', score)];
    }
    return seen;
  };

  it('keeps the ladder of each language apart', () => {
    const all = [entry('easy'), entry('easy', 'py', 0.7)];
    expect(lessonState(attemptsIn(all, 'js'), 'fizzbuzz').ladder).toBe('advanced');
    expect(lessonState(attemptsIn(all, 'py'), 'fizzbuzz').ladder).toBe('medium');
    expect(lessonState(attemptsIn(all, 'ts'), 'fizzbuzz').status).toBe('new');
    expect(attemptsIn([entry('easy')], 'js').others).toBe(false);
  });

  it('a second language starts at Medium, without Uji and Ubah', () => {
    const js = [entry('hard')];
    expect(path(js, 0.7)).toEqual(['read', 'medium', 'advanced', 'challenge', 'prehard', 'hard']);
    expect(path(js, 1)).toEqual(['read', 'medium', 'challenge', 'hard']);
    expect(path([], 0.7).slice(0, 2)).toEqual(['read', 'easy']);
    const low = lessonState(attemptsIn([...js, entry('read', 'py'), entry('medium', 'py', 0.1), entry('medium', 'py', 0.1)], 'py'), 'fizzbuzz');
    expect(low).toMatchObject({ tier: 'easy', showExample: true });
    // A lesson known from elsewhere is still new here.
    expect(nextStep(attemptsIn(js, 'py'), ['fizzbuzz'], DAY)).toEqual({ type: 'learn', lessonId: 'fizzbuzz', tier: 'read' });
  });

  it('two reviews a day count per language', () => {
    const all = [entry('hard'), entry('hard', 'py'), { ...entry('hard', undefined, 1, 5 * DAY), kind: 'review' as const, lessonId: 'a' }, { ...entry('hard', undefined, 1, 5 * DAY + 1), kind: 'review' as const, lessonId: 'b' }];
    expect(dueReviews(attemptsIn(all, 'js'), ['fizzbuzz'], 5 * DAY + 2)).toEqual([]);
    expect(dueReviews(attemptsIn(all, 'py'), ['fizzbuzz'], 5 * DAY + 2)).toEqual(['fizzbuzz']);
  });
});
