import type { GuidedStage } from '../types/curriculum';

/** Wrong picks on one slot/token before the answer is shown. */
export const REVEAL_AFTER = 2;

export interface GuidedState {
  filled: (string | null)[];
  /** Slots still to answer, in order. Empty = done. */
  queue: number[];
  /** Wrong options already tried on the current slot. */
  wrongPicks: string[];
  /** Slots that were not right on the first try. */
  missed: number[];
  /** True once the first pass is over and the missed slots are being asked one more time. */
  retry: boolean;
}

export interface GuidedSubmitResult {
  ok: boolean;
  state: GuidedState;
  isComplete: boolean;
  feedback: string | null;
}

export function createGuidedState(stage: GuidedStage): GuidedState {
  return {
    filled: stage.blanks.map(() => null),
    queue: stage.blanks.map((_, i) => i),
    wrongPicks: [],
    missed: [],
    retry: false,
  };
}

/** After enough misses the UI shows the answer; the learner still has to pick it. */
export const isRevealed = (state: { wrongPicks: string[] }) => state.wrongPicks.length >= REVEAL_AFTER;

export const guidedScore = (state: GuidedState) => ({
  firstTry: state.filled.length - state.missed.length,
  total: state.filled.length,
});

/**
 * Builds the deck for one slot/token: core options first, padded from the pool up to `count`,
 * then a seeded shuffle so the answer is never always in the same position but order is stable across re-renders.
 */
export function buildOptions(core: string[], pool: string[], count: number, seed: string): string[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const shuffle = (arr: string[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
      const j = h % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  // Shuffle the pool first so different slots draw different fillers, not always the pool's head.
  const picked = [...new Set(core)];
  for (const p of shuffle([...pool])) {
    if (picked.length >= count) break;
    if (!picked.includes(p)) picked.push(p);
  }
  return shuffle(picked);
}

export function submitGuidedChoice(stage: GuidedStage, state: GuidedState, option: string): GuidedSubmitResult {
  if (state.queue.length === 0) return { ok: true, state, isComplete: true, feedback: null };

  const [slot, ...rest] = state.queue;
  const blank = stage.blanks[slot];

  if (option !== blank.answer) {
    return {
      ok: false,
      state: {
        ...state,
        wrongPicks: state.wrongPicks.includes(option) ? state.wrongPicks : [...state.wrongPicks, option],
        missed: state.missed.includes(slot) ? state.missed : [...state.missed, slot],
      },
      isComplete: false,
      feedback: blank.wrongHints[option] ?? `\`${option}\` belum tepat untuk slot ini.`,
    };
  }

  const filled = state.filled.map((f, i) => (i === slot ? option : f));
  const next: GuidedState = { ...state, filled, queue: rest, wrongPicks: [] };
  if (rest.length === 0 && !state.retry && state.missed.length > 0) {
    // First pass over: ask every missed slot once more, now that its explanation has been read.
    next.retry = true;
    next.queue = state.missed;
    next.filled = filled.map((f, i) => (state.missed.includes(i) ? null : f));
  }
  return { ok: true, state: next, isComplete: next.queue.length === 0, feedback: null };
}
