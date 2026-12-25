import type { ApproachRule, HardStage, HardTestCase, Lang } from '../types/curriculum';

/** A test as sent to the runner; hidden ones only reveal their label when they fail. */
export type RunnableTest = HardTestCase & { hidden?: boolean };

export const allTests = (stage: HardStage): RunnableTest[] => [
  ...stage.tests,
  ...stage.hiddenTests.map((t) => ({ ...t, hidden: true })),
];

export interface TestCaseResult {
  label: string;
  expected: unknown;
  actual: unknown;
  /** `actual` as the language itself writes it; Python only. */
  shown?: string;
  /** What probably went wrong. */
  tip?: string;
  passed: boolean;
  error: string | null;
  isEdgeCase?: boolean;
  hidden?: boolean;
}

export interface HardEvaluationResult {
  /** The checker itself could not be downloaded; says nothing about the learner's code. */
  loadFailed?: boolean;
  compileError: string | null;
  missingFunction: boolean;
  infiniteLoopDetected: boolean;
  allPassed: boolean;
  passCount: number;
  results: TestCaseResult[];
}

export interface HardCodeAnalysis {
  detectedApproach: ApproachRule | null;
  notes: { id: string; message: string; severity: 'warn' | 'bug' }[];
}

export function stripComments(code: string, lang: Lang = 'js'): string {
  if (lang === 'py') return code.replace(/#.*$/gm, '');
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

/** Index just past the bracket that closes the one at `open`, skipping strings and comments. -1 if unbalanced. */
function closingParen(code: string, open: number): number {
  let depth = 0;
  for (let i = open; i < code.length; i++) {
    const skipped = skipQuoted(code, i);
    if (skipped > i) i = skipped - 1;
    else if (code[i] === '(') depth++;
    else if (code[i] === ')' && --depth === 0) return i + 1;
  }
  return -1;
}

/** End of the string or comment starting at `i`, or `i` when there is none. */
function skipQuoted(code: string, i: number): number {
  const rest = code.slice(i, i + 2);
  if (rest === '//') return (code.indexOf('\n', i) + 1 || code.length + 1) - 1;
  if (rest === '/*') return code.indexOf('*/', i + 2) + 2 || code.length;
  if (!`'"\``.includes(code[i])) return i;
  let j = i + 1;
  while (j < code.length && code[j] !== code[i]) j += code[j] === '\\' ? 2 : 1;
  return j + 1;
}

/**
 * Counts every loop turn and stops runaway loops. The counter goes into the loop header, so it also covers
 * loops without braces, `do … while` and conditions with nested brackets.
 */
export function injectLoopGuard(code: string, maxSteps = 25000): string {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const skipped = skipQuoted(code, i);
    if (skipped > i) {
      out += code.slice(i, skipped);
      i = skipped;
      continue;
    }
    const loop = /^(while|for)\s*\(/.exec(code.slice(i, i + 40));
    const end = loop && !/[\w$.]/.test(code[i - 1] ?? '') ? closingParen(code, i + loop[0].length - 1) : -1;
    if (!loop || end === -1) {
      out += code[i++];
      continue;
    }
    const header = code.slice(i + loop[0].length, end - 1);
    out += `${loop[0]}${guardHeader(loop[1], header)})`;
    i = end;
  }
  return `let __steps = 0;
function __tick() { if (++__steps > ${maxSteps}) throw new Error("__INFINITE_LOOP__"); return true; }
function* __each(items) { for (const item of items) { __tick(); yield item; } }
${out}`;
}

function guardHeader(kind: string, header: string): string {
  if (kind === 'while') return `__tick() && (${header})`;
  const parts: string[] = [''];
  let depth = 0;
  for (let i = 0; i < header.length; i++) {
    const skipped = skipQuoted(header, i);
    if (skipped > i) {
      parts[parts.length - 1] += header.slice(i, skipped);
      i = skipped - 1;
      continue;
    }
    if ('([{'.includes(header[i])) depth++;
    if (')]}'.includes(header[i])) depth--;
    if (header[i] === ';' && depth === 0) parts.push('');
    else parts[parts.length - 1] += header[i];
  }
  if (parts.length === 3) return `${parts[0]}; __tick() && (${parts[1].trim() || 'true'});${parts[2]}`;
  const each = /^(\s*(?:(?:const|let|var)\s+)?(?:[\w$]+|\[[^\]]*\]|\{[^}]*\})\s+of\s)([\s\S]+)$/.exec(header);
  return each ? `${each[1]}__each(${each[2]})` : header;
}

/** Walks the expected side, because `every` would skip the holes of `new Array(n)` in the learner's result. */
export function deepEqual(actual: unknown, expected: unknown): boolean {
  if (actual === expected || Object.is(actual, expected)) return true;
  if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
  return actual.length === expected.length && expected.every((v, i) => deepEqual(actual[i], v));
}

const cloneArg = (arg: unknown): unknown => (Array.isArray(arg) ? arg.map(cloneArg) : arg);

export function evaluateHardCodeSync(
  userCode: string,
  fnName: string,
  tests: RunnableTest[]
): HardEvaluationResult {
  let fn: ((...args: unknown[]) => unknown) | null = null;
  try {
    const body = `${injectLoopGuard(userCode)}\nreturn (typeof ${fnName} === 'function') ? (...args) => { __steps = 0; return ${fnName}(...args); } : null;`;
    fn = new Function(body)() as ((...args: unknown[]) => unknown) | null;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    // The learner's own call below the function can loop forever too.
    const looped = message === '__INFINITE_LOOP__';
    return {
      compileError: looped ? null : message,
      missingFunction: false,
      infiniteLoopDetected: looped,
      allPassed: false,
      passCount: 0,
      results: [],
    };
  }

  if (typeof fn !== 'function') {
    return {
      compileError: null,
      missingFunction: true,
      infiniteLoopDetected: false,
      allPassed: false,
      passCount: 0,
      results: [],
    };
  }

  let infiniteLoopDetected = false;
  const results: TestCaseResult[] = tests.map((tc) => {
    try {
      const actual = fn!(...tc.args.map(cloneArg));
      if (typeof actual === 'function') throw new Error('hasilnya masih berupa fungsi, mungkin kurang `()`');
      const passed = deepEqual(actual, tc.expected);
      return {
        label: tc.label,
        expected: tc.expected,
        actual,
        passed,
        error: null,
        isEdgeCase: tc.isEdgeCase,
        hidden: tc.hidden,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === '__INFINITE_LOOP__') infiniteLoopDetected = true;
      return {
        label: tc.label,
        expected: tc.expected,
        actual: undefined,
        passed: false,
        error: msg,
        isEdgeCase: tc.isEdgeCase,
        hidden: tc.hidden,
      };
    }
  });

  const passCount = results.filter((r) => r.passed).length;
  return {
    compileError: null,
    missingFunction: false,
    infiniteLoopDetected,
    allPassed: passCount === results.length && results.length > 0,
    passCount,
    results,
  };
}

export function analyzeHardCode(userCode: string, stage: HardStage, lang?: Lang): HardCodeAnalysis {
  const clean = stripComments(userCode, lang);
  const detectedApproach = stage.approaches.find((ap) => ap.pattern.test(clean)) ?? null;
  const notes = stage.bestPracticeRules
    .filter((rule) => rule.pattern.test(clean))
    .map((rule) => ({ id: rule.id, message: rule.message, severity: rule.severity }));
  return { detectedApproach, notes };
}
