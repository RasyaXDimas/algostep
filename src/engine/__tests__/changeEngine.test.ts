import { describe, expect, it } from 'vitest';
import type { ChangeTask } from '../../types/curriculum';
import { changedLines, createChangeState, pickAnswer, pickLine, reveal, stop, type ChangeState } from '../changeEngine';

const task: ChangeTask = {
  request: 'Ubah dua baris.',
  tests: [],
  edits: [
    { line: 2, answer: 'const a = 1;', wrongHints: { 'const a = 2;': 'dua', 'const a = 3;': 'tiga' } },
    { line: 4, answer: 'return b;', wrongHints: { 'return a;': 'a', 'return 0;': 'nol' } },
  ],
  lineHints: { 1: 'nama fungsi tetap', 3: 'b tetap' },
  alsoOk: { 5: 'bisa juga' },
  missed: 'coba lagi angka 2',
  why: 'karena',
};
const none: ChangeTask = { ...task, edits: [] };

const play = (steps: ((s: ChangeState) => { state: ChangeState })[], t = createChangeState()) =>
  steps.reduce((state, step) => step(state).state, t);
const line = (n: number, t = task) => (s: ChangeState) => pickLine(t, s, n);
const answer = (a: string) => (s: ChangeState) => pickAnswer(task, s, a);
const enough = (t = task) => (s: ChangeState) => stop(t, s);

describe('changeEngine', () => {
  it('a right line opens it', () => {
    expect(pickLine(task, createChangeState(), 4)).toEqual({ state: { ...createChangeState(), open: 1 }, feedback: null });
  });

  it('a wrong line explains, counts once', () => {
    const first = pickLine(task, createChangeState(), 3);
    expect(first.feedback).toEqual({ text: 'b tetap', error: true });
    expect(first.state).toMatchObject({ wrongLines: [3], misses: 1, clean: false });
    const again = pickLine(task, first.state, 3);
    expect(again.state).toBe(first.state);
    expect(again.feedback).toEqual(first.feedback);
    expect(pickLine(task, createChangeState(), 6).feedback!.text).toBe('Baris ini tetap benar untuk permintaan baru.');
  });

  it('an alsoOk line is information only', () => {
    const start = createChangeState();
    const result = pickLine(task, start, 5);
    expect(result.feedback).toEqual({ text: 'bisa juga', error: false });
    expect(result.state).toBe(start);
  });

  it('wrong answers explain; two misses reveal the answer', () => {
    let state = play([line(2), answer('const a = 2;')]);
    expect(reveal(task, state)).toBeNull();
    const second = pickAnswer(task, state, 'const a = 3;');
    expect(second.feedback).toEqual({ text: 'tiga', error: true });
    state = second.state;
    expect(reveal(task, state)).toEqual({ option: 'const a = 1;' });
    expect(play([answer('const a = 1;')], state)).toMatchObject({ done: [0], open: null, misses: 0, wrongPicks: [], clean: false });
  });

  it('two misses in the line step reveal the next undone line, then stop', () => {
    expect(reveal(task, play([line(1), line(3)]))).toEqual({ line: 2 });
    expect(reveal(task, play([line(2), answer('const a = 1;'), line(1), enough()]))).toEqual({ line: 4 });
    expect(reveal(task, play([line(4), answer('return b;'), line(2), answer('const a = 1;'), line(1), line(3)]))).toEqual({ stop: true });
  });

  it('misses start at 0 again in every step', () => {
    expect(play([line(1), line(2)])).toMatchObject({ misses: 0, open: 0 });
  });

  it('edits work in any order, and only stop finishes', () => {
    const state = play([line(4), answer('return b;'), line(2), answer('const a = 1;')]);
    expect(state).toMatchObject({ done: [1, 0], clean: true, finished: false });
    expect(stop(task, state).state.finished).toBe(true);
  });

  it('a changed line, or any line while one is open, changes nothing', () => {
    const changed = play([line(2), answer('const a = 1;')]);
    expect(pickLine(task, changed, 2)).toEqual({ state: changed, feedback: null });
    const open = play([line(2)]);
    expect(pickLine(task, open, 1).state).toBe(open);
    expect(stop(task, open).state).toBe(open);
  });

  it('stopping too early explains and counts', () => {
    const early = stop(task, play([line(2), answer('const a = 1;')]));
    expect(early.feedback).toEqual({ text: 'coba lagi angka 2', error: true });
    expect(early.state).toMatchObject({ finished: false, clean: false, misses: 1 });
    expect(play([line(4), answer('return b;'), enough()], early.state).finished).toBe(true);
  });

  it('nothing to change: the first stop finishes cleanly, and nothing counts after that', () => {
    const state = play([enough(none)]);
    expect(state).toMatchObject({ finished: true, clean: true });
    expect(pickLine(none, state, 1).state).toBe(state);
  });

  it('changedLines keeps indentation', () => {
    const code = 'function f() {\n  const a = 0;\n  const b = 2;\n  return a;\n}';
    expect(changedLines(code, task, play([line(4), answer('return b;')]))).toEqual([
      'function f() {',
      '  const a = 0;',
      '  const b = 2;',
      '  return b;',
      '}',
    ]);
  });
});
