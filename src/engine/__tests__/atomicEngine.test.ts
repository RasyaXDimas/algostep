import { describe, it, expect } from 'vitest';
import {
  atomicScore,
  createAtomicState,
  submitAtomicToken,
  undoAtomicToken,
  formatAtomicLines,
  classifyToken,
  pathCode,
} from '../atomicEngine';
import { addPath, chain } from '../../data/lessons/helpers';
import type { PreHardStage } from '../../types/curriculum';

const branchingStage: PreHardStage = {
  mission: 'Test branching',
  headerLine: 'function test(n) {',
  footerLine: '}',
  startStep: 's1',
  traceByBranch: { while: [], for: [] },
  pool: [],
  steps: {
    s1: {
      prompt: 'Pick loop',
      options: ['if', 'while', 'for'],
      accept: { while: 'w1', for: 'f1' },
      branchOn: { while: 'while', for: 'for' },
      wrongHints: { if: 'Use a loop!' },
    },
    w1: {
      prompt: 'Open paren',
      options: ['(', '{'],
      accept: { '(': 'w2' },
      wrongHints: { '{': 'Need ( first' },
    },
    w2: {
      prompt: 'Close',
      options: [')'],
      accept: { ')': null },
      wrongHints: {},
    },
    f1: {
      prompt: 'Open for paren',
      options: ['('],
      accept: { '(': null },
      wrongHints: {},
    },
  },
};

describe('atomicEngine', () => {
  it('supports branching between while and for, plus undo back to branch point', () => {
    let state = createAtomicState(branchingStage);
    const r1 = submitAtomicToken(branchingStage, state, 'while');
    expect(r1.ok).toBe(true);
    expect(r1.state.currentStepId).toBe('w1');

    // Undo goes back to the parting step.
    const undone = undoAtomicToken(r1.state);
    expect(undone.currentStepId).toBe('s1');
    expect(undone.history).toHaveLength(0);

    // Choose alternative branch: for
    const rFor = submitAtomicToken(branchingStage, undone, 'for');
    expect(rFor.ok).toBe(true);
    const rDone = submitAtomicToken(branchingStage, rFor.state, '(');
    expect(rDone.isComplete).toBe(true);
  });

  it('formats tokens with smart spacing, indentation, and syntax classification', () => {
    const lines = formatAtomicLines([
      { stepId: '1', token: 'let', newlineAfter: false, indentDelta: 0 },
      { stepId: '2', token: 'max', newlineAfter: false, indentDelta: 0 },
      { stepId: '3', token: '=', newlineAfter: false, indentDelta: 0 },
      { stepId: '4', token: 'arr', newlineAfter: false, indentDelta: 0 },
      { stepId: '5', token: '[', newlineAfter: false, indentDelta: 0 },
      { stepId: '6', token: '0', newlineAfter: false, indentDelta: 0 },
      { stepId: '7', token: ']', newlineAfter: false, indentDelta: 0 },
      { stepId: '8', token: ';', newlineAfter: true, indentDelta: 0 },
      { stepId: '9', token: 'while', newlineAfter: false, indentDelta: 0 },
      { stepId: '10', token: '(', newlineAfter: false, indentDelta: 0 },
    ]);

    expect(lines).toHaveLength(2);
    expect(lines[0].text).toBe('  let max = arr[0];');
    expect(lines[1].text).toBe('  while (');
    expect(classifyToken('while')).toBe('kw');
    expect(classifyToken('0')).toBe('num');
    expect(classifyToken('[')).toBe('punc');
  });
});

describe('requiredBranch', () => {
  it('redirects to the wanted branch without counting a miss', () => {
    const s = createAtomicState(branchingStage);
    const r = submitAtomicToken(branchingStage, s, 'while', { requiredBranch: 'for' });
    expect(r.ok).toBe(false);
    expect(r.state.missed).toEqual([]);
    expect(r.feedback).toContain('`for`');
    expect(submitAtomicToken(branchingStage, s, 'for', { requiredBranch: 'for' }).ok).toBe(true);
  });
});

describe('automatic punctuation', () => {
  const step = (token: string, next: string | null) => ({ prompt: '', options: [token], accept: { [token]: next }, wrongHints: {} });
  const stage: PreHardStage = {
    ...branchingStage,
    startStep: 'a',
    steps: { a: step('if', 'b'), b: step('(', 'c'), c: step('x', 'd'), d: step(')', 'e'), e: step('{', 'f'), f: step('return', 'g'), g: step(';', null) },
  };
  const auto = { autoPunctuation: true };
  const text = (s: ReturnType<typeof createAtomicState>) => s.history.map((h) => h.token).join(' ');

  it('types single-choice punctuation, and undo steps back over it', () => {
    const one = submitAtomicToken(stage, createAtomicState(stage, true), 'if', auto).state;
    expect(text(one)).toBe('if (');
    const two = submitAtomicToken(stage, one, 'x', auto).state;
    expect(text(two)).toBe('if ( x ) {');
    expect(undoAtomicToken(two)).toMatchObject({ currentStepId: 'c', history: one.history });
    const done = submitAtomicToken(stage, two, 'return', auto);
    expect(done.isComplete).toBe(true);
    expect(atomicScore(done.state)).toEqual({ firstTry: 3, total: 3 });
  });

  it('scores only what the learner picked', () => {
    const missed = submitAtomicToken(stage, createAtomicState(stage, true), 'while', auto).state;
    expect(atomicScore(submitAtomicToken(stage, missed, 'if', auto).state)).toEqual({ firstTry: 0, total: 1 });
  });
});

describe('spacing', () => {
  it('separates brackets from keywords and operators but not from names', () => {
    const line = (...tokens: string[]) =>
      formatAtomicLines(tokens.map((token, i) => ({ stepId: String(i), token, newlineAfter: false, indentDelta: 0 })))[0].text.trim();
    expect(line('return', '[', 'i', ',', 'j', ']', ';')).toBe('return [i, j];');
    expect(line('if', '(', '!', 'seen', '.', 'has', '(', 'arr', '[', 'i', ']', ')', '&&', '(', 'a', ')', ')')).toBe('if (!seen.has(arr[i]) && (a))');
  });
});

it('addPath: paths that part inside a loop header keep their line breaks', () => {
  const t = (token: string): [string, string, Record<string, string>] => [token, '', {}];
  const header = [t('for'), '(', t('let'), t('i'), t('='), t('9'), ';', t('i'), ';', t('i--'), ')', '{', '}'];
  const steps = addPath(chain(header), 's6', { down: 'x', up: 'y' }, '0', {}, [
    ';', t('i'), ';', t('i++'), ')', '{', t('go'), '(', ')', ';', '}', t('return'), ';',
  ]);
  const stage: PreHardStage = { mission: '', headerLine: 'H', footerLine: 'F', startStep: 's1', steps, pool: [], traceByBranch: { down: [], up: [] } };
  expect(pathCode(stage, 'up')).toBe('H\n  for (let i = 0; i; i++) {\n    go();\n  }\n  return;\nF');
  expect(pathCode(stage, 'down')).toBe('H\n  for (let i = 9; i; i--) {\n  }\nF');
});
