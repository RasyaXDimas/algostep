import { expect, it } from 'vitest';
import { traceQuestions } from '../traceQuiz';

const frame = (total: number, i: number) => ({ stepLabel: `i = ${i}`, variables: { i, total }, note: '' });

it('asks about changing values with three distinct options, spread over the run', () => {
  const frames = [frame(0, 0), frame(1, 1), frame(3, 2), frame(6, 3), frame(10, 4), frame(15, 5), frame(21, 6)];
  const questions = traceQuestions(frames);
  expect(questions.map((q) => q.frame)).toEqual([1, 3, 5]);
  for (const q of questions) {
    expect(q.variable).toBe('total');
    expect(new Set(q.options).size).toBe(3);
    expect(q.options).toContain(q.answer);
  }
});

it('asks nothing when values never change', () => {
  expect(traceQuestions([frame(1, 1), frame(1, 1)])).toEqual([]);
});

it('skips questions whose label gives the answer and shows an empty string as quotes', () => {
  const f = (stepLabel: string, i: number, hasil: string) => ({ stepLabel, variables: { hasil, i }, note: '' });
  const questions = traceQuestions([f('Awal', 0, 'x'), f('i = 1', 1, ''), f('i = 2', 2, 'a'), f('i = 3', 3, 'ab')]);
  expect(questions.map((q) => q.variable)).toEqual(['hasil', 'hasil', 'hasil']);
  expect(questions[0].answer).toBe('""');
});
