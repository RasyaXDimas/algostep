import type { ChangeTask } from '../types/curriculum';
import { REVEAL_AFTER } from './guidedEngine';

export interface ChangeState {
  /** Indexes into task.edits, in the order they were made. */
  done: number[];
  /** The edit whose replacement is being chosen. */
  open: number | null;
  wrongLines: number[];
  wrongPicks: string[];
  /** Wrong answers in the current step (finding a line, or choosing its replacement). */
  misses: number;
  /** No mistake so far in this task. */
  clean: boolean;
  finished: boolean;
}

export const createChangeState = (): ChangeState => ({
  done: [],
  open: null,
  wrongLines: [],
  wrongPicks: [],
  misses: 0,
  clean: true,
  finished: false,
});

/** An unchanged `state` object with no feedback means the tap did nothing. */
export type ChangeResult = { state: ChangeState; feedback: { text: string; error: boolean } | null };

const mistake = (state: ChangeState, text: string, more?: Partial<ChangeState>): ChangeResult => ({
  state: { ...state, misses: state.misses + 1, clean: false, ...more },
  feedback: { text, error: true },
});

export function pickLine(task: ChangeTask, state: ChangeState, line: number): ChangeResult {
  const same = { state, feedback: null };
  if (state.finished || state.open !== null) return same;
  const edit = task.edits.findIndex((e) => e.line === line);
  if (edit >= 0) {
    return state.done.includes(edit) ? same : { state: { ...state, open: edit, wrongPicks: [], misses: 0 }, feedback: null };
  }
  const alsoOk = task.alsoOk?.[line];
  if (alsoOk) return { state, feedback: { text: alsoOk, error: false } };
  const hint = task.lineHints[line] ?? 'Baris ini tetap benar untuk permintaan baru.';
  if (state.wrongLines.includes(line)) return { state, feedback: { text: hint, error: true } };
  return mistake(state, hint, { wrongLines: [...state.wrongLines, line] });
}

export function pickAnswer(task: ChangeTask, state: ChangeState, option: string): ChangeResult {
  if (state.open === null || state.wrongPicks.includes(option)) return { state, feedback: null };
  const edit = task.edits[state.open];
  // Never finishes by itself: that would tell how many lines had to change.
  if (option === edit.answer) {
    return { state: { ...state, done: [...state.done, state.open], open: null, wrongPicks: [], misses: 0 }, feedback: null };
  }
  return mistake(state, edit.wrongHints[option] ?? `\`${option}\` belum tepat.`, { wrongPicks: [...state.wrongPicks, option] });
}

export function stop(task: ChangeTask, state: ChangeState): ChangeResult {
  if (state.finished || state.open !== null) return { state, feedback: null };
  if (state.done.length === task.edits.length) return { state: { ...state, finished: true }, feedback: null };
  return mistake(state, task.missed ?? 'Masih ada yang perlu diganti.');
}

/** After two misses in a step: the line, option or 'stop' button to mark. */
export function reveal(task: ChangeTask, state: ChangeState): { line?: number; option?: string; stop?: true } | null {
  if (state.finished || state.misses < REVEAL_AFTER) return null;
  if (state.open !== null) return { option: task.edits[state.open].answer };
  const next = task.edits.find((_, i) => !state.done.includes(i));
  return next ? { line: next.line } : { stop: true };
}

/** The current code, one entry per line, keeping each line's indentation. */
export function changedLines(code: string, task: ChangeTask, state: ChangeState): string[] {
  return code.split('\n').map((text, i) => {
    const edit = state.done.map((j) => task.edits[j]).find((e) => e.line === i + 1);
    return edit ? text.match(/^\s*/)![0] + edit.answer : text;
  });
}
