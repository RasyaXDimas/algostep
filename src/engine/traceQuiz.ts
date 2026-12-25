import { showValue } from '../lib/show';
import type { Lang, TraceFrame } from '../types/curriculum';

export interface TraceQuestion {
  /** The question is asked before this frame is shown. */
  frame: number;
  variable: string;
  answer: string;
  options: string[];
}

const MAX_QUESTIONS = 3;
/** Shown for a variable that does not exist yet. */
export const NOT_YET = '-';

/** An empty string needs quotes, otherwise there is nothing to see. */
export const shownValue = (value: string | number | boolean, lang?: Lang) =>
  value === '' || typeof value === 'boolean' ? showValue(value, lang) : String(value);

/**
 * How many parts of the answer the run has made by this step. An array grows inside one of the variables; anything
 * else is one part that is known at the last step only.
 */
export function outputAt(answer: unknown, frames: TraceFrame[], index: number, lang?: Lang): number {
  const parts: unknown[] = Array.isArray(answer) ? answer : [answer];
  if (index === frames.length - 1) return parts.length;
  if (!Array.isArray(answer)) return 0;
  const flat = (text: string) => text.replace(/\s/g, '');
  const shown = Object.values(frames[index].variables).map((value) => flat(String(value)));
  let made = parts.length;
  while (made > 0 && !shown.includes(flat(showValue(parts.slice(0, made), lang)))) made--;
  return made;
}

/** "Setelah i = 2, berapa nilai i?" answers itself. */
const givesAway = (stepLabel: string, variable: string, value: string | number | boolean) =>
  stepLabel.split(/[\s=]+/).includes(variable) && stepLabel.includes(String(value));

/** Picks up to three steps where a value changes and asks for the new value. Wrong options come from the same trace. */
export function traceQuestions(frames: TraceFrame[], lang?: Lang): TraceQuestion[] {
  const shown = (value: string | number | boolean) => shownValue(value, lang);
  const candidates = frames.flatMap((frame, i): TraceQuestion[] => {
    if (i === 0) return [];
    // The last changing variable is usually the result, which is the interesting one.
    for (const [variable, value] of Object.entries(frame.variables).reverse()) {
      const before = frames[i - 1].variables[variable];
      if (before === undefined || before === value || value === NOT_YET) continue;
      if (givesAway(frame.stepLabel, variable, value)) continue;
      const seen = [before, ...frames.map((f) => f.variables[variable])].filter((v) => v !== undefined && v !== NOT_YET).map(shown);
      const wrong = [...new Set(seen)].filter((v) => v !== shown(value)).slice(0, 2);
      if (wrong.length < 2) continue;
      const options = [shown(value), ...wrong].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      return [{ frame: i, variable, answer: shown(value), options }];
    }
    return [];
  });
  // Spread over the run instead of asking three times in a row at the start.
  const count = Math.min(MAX_QUESTIONS, candidates.length);
  return Array.from({ length: count }, (_, i) => candidates[Math.floor((i * candidates.length) / count)]);
}
