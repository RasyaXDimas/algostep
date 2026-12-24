import { describe, it, expect } from 'vitest';
import { buildOptions, createGuidedState, guidedScore, isRevealed, submitGuidedChoice } from '../guidedEngine';
import type { GuidedStage } from '../../types/curriculum';

const sampleStage: GuidedStage = {
  mission: 'Fill blanks',
  lines: [],
  trace: [],
  blanks: [
    {
      question: 'Pick loop keyword',
      answer: 'while',
      options: ['if', 'while', 'for'],
      wrongHints: {
        if: 'if hanya jalan sekali, gunakan while!',
      },
    },
    {
      question: 'Pick condition',
      answer: 'n > 0',
      options: ['n > 0', 'n == 0'],
      wrongHints: {},
    },
  ],
};

describe('guidedEngine', () => {
  const answer = (state = createGuidedState(sampleStage), ...picks: string[]) =>
    picks.reduce((s, pick) => submitGuidedChoice(sampleStage, s, pick).state, state);

  it('fills slots in order and completes on the last one', () => {
    const first = submitGuidedChoice(sampleStage, createGuidedState(sampleStage), 'while');
    expect(first).toMatchObject({ ok: true, isComplete: false, state: { filled: ['while', null], queue: [1] } });
    const last = submitGuidedChoice(sampleStage, first.state, 'n > 0');
    expect(last.isComplete).toBe(true);
    expect(guidedScore(last.state)).toEqual({ firstTry: 2, total: 2 });
  });

  it('explains a wrong pick and reveals the answer after the second one', () => {
    const one = submitGuidedChoice(sampleStage, createGuidedState(sampleStage), 'if');
    expect(one.ok).toBe(false);
    expect(one.feedback).toContain('if hanya jalan sekali');
    expect(isRevealed(one.state)).toBe(false);
    expect(isRevealed(answer(one.state, 'if'))).toBe(false); // the same option twice is one mistake
    expect(isRevealed(answer(one.state, 'for'))).toBe(true);
  });

  it('asks a missed slot exactly once more and keeps the first-try score', () => {
    const afterPass = answer(undefined, 'if', 'while', 'n > 0');
    expect(afterPass).toMatchObject({ retry: true, queue: [0], filled: [null, 'n > 0'] });
    const missedAgain = answer(afterPass, 'for');
    const end = submitGuidedChoice(sampleStage, missedAgain, 'while');
    expect(end.isComplete).toBe(true);
    expect(guidedScore(end.state)).toEqual({ firstTry: 1, total: 2 });
  });

  it('buildOptions pads from pool to the exact count, dedupes, keeps the answer, and is stable per seed', () => {
    const core = ['while', 'if'];
    const pool = ['for', 'if', 'do', 'switch', 'return', 'break'];
    const a = buildOptions(core, pool, 5, 'sum-to-n:medium:0');
    expect(a).toHaveLength(5);
    expect(new Set(a).size).toBe(5);
    expect(a).toContain('while');
    expect(buildOptions(core, pool, 5, 'sum-to-n:medium:0')).toEqual(a);
    expect(buildOptions(core, ['for'], 5, 'x')).toHaveLength(3); // pool too small -> integrity test will catch it
  });
});
