// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { atomicScore, createAtomicState, submitAtomicToken } from '@/engine/atomicEngine';
import { lessonState, type Attempt } from '@/engine/learner';
import { traceQuestions } from '@/engine/traceQuiz';
import { CodePanel } from '@/components/stage';
import sumToN from '../../data/lessons/01-sum-to-n';
import lesson from '../../data/lessons/09-two-sum';
import { GuidedStageView, StageDone } from '../GuidedStageView';
import { PreHardStageView } from '../PreHardStageView';
import { TraceQuiz } from '../TraceQuiz';

beforeEach(() => {
  vi.useFakeTimers();
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const panel = () => within(screen.getByRole('region', { name: 'Jawaban' }));
const button = (name: string | RegExp) => panel().getByRole('button', { name });
const pick = (name: string | RegExp) => {
  fireEvent.click(button(name));
  act(() => vi.advanceTimersByTime(200));
};

it('Easy: hint, struck out option, reveal, retry round, one finish', () => {
  const onFinish = vi.fn();
  render(<GuidedStageView lesson={lesson} tier="easy" attempts={[]} before={[]} onFinish={onFinish} next={<p>lanjut</p>} />);
  const { blanks } = lesson.tiers.easy;

  pick('1');
  expect(panel().getByRole('alert').textContent).toContain('melewatkan elemen pertama');
  expect(button('1').getAttribute('aria-disabled')).toBe('true');
  expect(button('1').hasAttribute('disabled')).toBe(false);
  pick('1');
  expect(panel().queryByText('Jawaban')).toBeNull();

  pick('arr.length');
  expect(button(/Jawaban/).textContent).toContain(blanks[0].answer);

  button(/Jawaban/).focus();
  pick(/Jawaban/);
  // Focus was in the deck, so it follows to the next question.
  expect(panel().getAllByRole('button')).toContain(document.activeElement);
  expect(screen.getByRole('img', { name: 'Slot 2, sedang diisi' })).toBeTruthy();

  pick(blanks[1].answer);
  pick(blanks[2].answer);
  expect(screen.getByText(/Ulangan/)).toBeTruthy();
  expect(screen.getByRole('img', { name: 'Slot 1, sedang diisi' })).toBeTruthy();
  expect(onFinish).not.toHaveBeenCalled();

  // Digit key picks; a second press during the flash is ignored.
  const digit = String(panel().getAllByRole('button').findIndex((b) => b.textContent!.endsWith(blanks[0].answer)) + 1);
  fireEvent.keyDown(document.body, { key: digit });
  fireEvent.keyDown(document.body, { key: digit });
  act(() => vi.advanceTimersByTime(200));

  expect(onFinish).toHaveBeenCalledTimes(1);
  expect(onFinish).toHaveBeenCalledWith({ variant: 'main', passed: true, firstTry: 2, total: 3, help: false });
  expect(document.activeElement!.textContent).toBe('2 dari 3 benar di percobaan pertama');
  expect(panel().getByText('lanjut')).toBeTruthy();
});

const passedBefore: Attempt = { lessonId: 'x', tier: 'prehard', variant: 'main', kind: 'learn', passed: true, firstTry: 1, total: 1, help: false, at: 0 };

it.each([false, true])('Pre-Hard to the end, automatic punctuation %s', (auto) => {
  const stage = lesson.tiers.prehard;
  const onFinish = vi.fn();
  render(<PreHardStageView lesson={lesson} attempts={auto ? [passedBefore] : []} before={[]} onFinish={onFinish} next={null} />);
  expect(!!panel().queryByText(/diketik otomatis/)).toBe(auto);
  expect(button('Urungkan').getAttribute('aria-disabled')).toBe('true');

  let state = createAtomicState(stage, auto);
  const accepted = () => Object.keys(stage.steps[state.currentStepId!].accept)[0];
  const advance = () => {
    const token = accepted();
    pick(token);
    state = submitAtomicToken(stage, state, token, { autoPunctuation: auto }).state;
  };

  advance();
  fireEvent.click(button('Urungkan'));
  state = createAtomicState(stage, auto);
  expect(screen.getByText('Token ke-1')).toBeTruthy();

  while (state.currentStepId !== null) advance();

  const score = atomicScore(state);
  expect(score.total).toBeLessThanOrEqual(Object.keys(stage.steps).length);
  expect(onFinish).toHaveBeenCalledTimes(1);
  expect(onFinish).toHaveBeenCalledWith({ variant: 'map', passed: true, ...score, help: false });
});

it('Pre-Hard records the second path when that one was asked', () => {
  const stage = lesson.tiers.prehard;
  const onFinish = vi.fn();
  render(<PreHardStageView lesson={lesson} attempts={[{ ...passedBefore, lessonId: lesson.id, variant: 'map' }]} before={[]} onFinish={onFinish} next={null} />);
  let state = createAtomicState(stage, true);
  while (state.currentStepId !== null) {
    const { accept, branchOn } = stage.steps[state.currentStepId];
    const token = Object.keys(accept).find((t) => branchOn?.[t] === 'nested') ?? Object.keys(accept)[0];
    pick(token);
    state = submitAtomicToken(stage, state, token, { autoPunctuation: true }).state;
  }
  expect(onFinish.mock.calls[0][0]).toMatchObject({ variant: 'nested' });
});

it('Pre-Hard asks for the path that was not used last time', () => {
  const last: Attempt = { ...passedBefore, lessonId: 'sum-to-n', variant: 'for' };
  render(<PreHardStageView lesson={sumToN} attempts={[last]} before={[]} onFinish={vi.fn()} next={null} />);
  const stage = sumToN.tiers.prehard;
  let state = createAtomicState(stage, true);
  while (!('for' in stage.steps[state.currentStepId!].accept)) {
    const token = Object.keys(stage.steps[state.currentStepId!].accept)[0];
    pick(token);
    state = submitAtomicToken(stage, state, token, { autoPunctuation: true }).state;
  }
  // The question says in words which way is meant, before anything goes wrong.
  expect(screen.getByText(/dikurangi sampai habis/)).toBeTruthy();
  pick('for');
  expect(panel().getByRole('status').textContent).toContain('while');
});

it('a step up asks for other code than the last stage', () => {
  const easy: Attempt = { ...passedBefore, lessonId: lesson.id, tier: 'easy' };
  const onFinish = vi.fn();
  render(<GuidedStageView lesson={lesson} tier="medium" attempts={[easy]} before={[]} onFinish={onFinish} next={null} />);
  const [other] = lesson.altTiers.medium;
  expect(screen.getByText(other.blanks[0].question)).toBeTruthy();
  for (const blank of other.blanks) pick(blank.answer);
  expect(onFinish.mock.calls[0][0]).toMatchObject({ variant: 'alt0', firstTry: other.blanks.length });
});

it('Easy shows the example calls, and no trace when the lesson has practice', () => {
  const stage = lesson.tiers.easy;
  render(<GuidedStageView lesson={{ ...lesson, practice: {} as never }} tier="easy" attempts={[]} before={[]} onFinish={vi.fn()} next={null} />);
  expect(within(screen.getByRole('list', { name: 'Contoh' })).getAllByRole('listitem')[0].textContent).toMatch(/^duaAngka\(.+\) → /);
  for (const blank of stage.blanks) pick(blank.answer);
  expect(panel().getByRole('heading', { level: 2 }).textContent).toBe('Semua benar di percobaan pertama');
  expect(panel().queryByText(/Langkah 1 dari/)).toBeNull();
});

it('Easy still ends with the run-through in a lesson without practice', () => {
  render(<GuidedStageView lesson={lesson} tier="easy" attempts={[]} before={[]} onFinish={vi.fn()} next={null} />);
  for (const blank of lesson.tiers.easy.blanks) pick(blank.answer);
  expect(panel().getByText(/Langkah 1 dari/)).toBeTruthy();
});

it('a tappable CodePanel makes lines with text buttons and reports the 1-based line', () => {
  const source = ['function f(n) {', '  if (n) {', '  }', '  return 0;', '});'];
  const onLine = vi.fn();
  render(<CodePanel lines={source} source={source} onLine={onLine} />);
  expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([
    'Baris 1: function f(n) {',
    'Baris 2: if (n) {',
    'Baris 4: return 0;',
  ]);
  fireEvent.click(screen.getByRole('button', { name: 'Baris 4: return 0;' }));
  expect(onLine.mock.calls).toEqual([[4]]);
});

it('TraceQuiz reports each step, and the score once at the last one', () => {
  const frames = lesson.tiers.easy.trace;
  const questions = traceQuestions(frames);
  const onFrame = vi.fn();
  const onDone = vi.fn();
  render(<TraceQuiz frames={frames} onFrame={onFrame} onDone={onDone} />);
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  let asked = 0;
  for (let i = 1; i < frames.length; i++) {
    const question = questions.find((q) => q.frame === i);
    if (!question) click('Maju');
    // Only the first question is answered wrongly.
    else click(asked++ ? question.answer : question.options.find((o) => o !== question.answer)!);
    expect(onFrame).toHaveBeenLastCalledWith(i);
  }
  click('Mundur');
  click('Maju');
  expect(onDone.mock.calls).toEqual([[questions.length - 1, questions.length]]);
});

it('TraceQuiz asks before showing the value, and only once', () => {
  const frames = lesson.tiers.easy.trace;
  const [question] = traceQuestions(frames);
  const { container } = render(<TraceQuiz frames={frames} />);
  const maju = () => screen.queryByRole('button', { name: 'Maju' });
  while (maju()) fireEvent.click(maju()!);

  expect(screen.getByText(`Langkah ${question.frame} dari ${frames.length}`)).toBeTruthy();
  expect(container.textContent).toContain(`berapa nilai ${question.variable}?`);
  /** The box of the variable that was asked about. */
  const box = () => [...container.querySelectorAll('dt')].find((dt) => dt.textContent === question.variable)!.nextElementSibling!.textContent;
  expect(box()).not.toContain(question.answer);

  fireEvent.click(screen.getByRole('button', { name: question.answer }));
  expect(screen.getByRole('status').textContent).toContain('Benar');
  expect(box()).toBe(`${question.answer}, baru berubah`);

  fireEvent.click(screen.getByRole('button', { name: 'Mundur' }));
  fireEvent.click(maju()!);
  expect(screen.getByText(`Langkah ${question.frame + 1} dari ${frames.length}`)).toBeTruthy();
});

it('the stairs climb only on the way up', () => {
  const log = (['easy', 'advanced', 'advanced'] as const).map(
    (tier, at): Attempt => ({ lessonId: 'two-sum', tier, variant: 'main', kind: 'learn', passed: true, firstTry: at === 0 ? 1 : 0, total: 1, help: false, at }),
  );
  const climbs = (before: Attempt[], attempts: Attempt[]) => {
    const view = render(<StageDone lesson={{ id: 'two-sum' }} attempts={attempts} before={before} results={[true]} />);
    const steps = view.container.querySelectorAll('.animate-climb').length;
    view.unmount();
    return steps;
  };
  expect(climbs([], log.slice(0, 1))).toBe(1);
  expect(lessonState(log, 'two-sum').tier).not.toBe(lessonState(log.slice(0, 2), 'two-sum').tier);
  expect(climbs(log.slice(0, 2), log)).toBe(0); // sent back to an easier stage
  expect(climbs(log.slice(0, 1), log.slice(0, 1))).toBe(0);
});
