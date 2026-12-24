import { stageCode } from '../data/lessons/helpers';
import { guidedVariants, type AlgorithmLesson, type WriteTierKey } from '../types/curriculum';
import { pathCode } from './atomicEngine';
import { isLow, type Attempt } from './learner';

/** Stages whose finished code is known beforehand. In Hard the learner writes anything. */
type ShapedTier = Exclude<WriteTierKey, 'hard'>;
const isShaped = (tier: string): tier is ShapedTier => ['easy', 'medium', 'advanced', 'challenge', 'prehard'].includes(tier);

/** How alike two pieces of code are, 0 to 1: the share of tokens they have in the same order. White space does not count. */
export function similarity(a: string, b: string): number {
  const [x, y] = [a, b].map((code) => code.match(/[\w$]+|'[^']*'|"[^"]*"|[^\s\w$]/g) ?? []);
  // Longest common subsequence, one row at a time.
  let row = new Array<number>(y.length + 1).fill(0);
  for (const token of x) {
    const next = [0];
    for (let j = 1; j <= y.length; j++) next[j] = token === y[j - 1] ? row[j - 1] + 1 : Math.max(row[j], next[j - 1]);
    row = next;
  }
  return (2 * row[y.length]) / (x.length + y.length);
}

/** Every version of a stage under the name saved in Attempt.variant; the main one first. */
export function versions(lesson: AlgorithmLesson, tier: ShapedTier): { variant: string; code: string }[] {
  if (tier !== 'prehard') {
    return guidedVariants(lesson, tier).map((stage, i) => ({ variant: i === 0 ? 'main' : `alt${i - 1}`, code: stageCode(stage) }));
  }
  const stage = lesson.tiers.prehard;
  return Object.keys(stage.traceByBranch).map((branch) => ({ variant: branch, code: pathCode(stage, branch) }));
}

/**
 * The version to play now: the one least like the code the learner wrote last, so a step up never repeats an
 * arrangement that can be recited. After a low result the same code comes back until it is understood.
 */
export function pickVariant(lesson: AlgorithmLesson, tier: ShapedTier, attempts: Attempt[]): string {
  const options = versions(lesson, tier);
  const log = attempts.filter((a) => a.lessonId === lesson.id && isShaped(a.tier));
  const last = log.at(-1);
  if (!last) return options[0].variant;

  // Older versions saved a Pre-Hard with one path as 'main'.
  const known = versions(lesson, last.tier as ShapedTier);
  const { variant, code } = known.find((v) => v.variant === last.variant) ?? known[0];
  if (last.tier === tier && isLow(last)) return variant;

  const lastPlayed = (name: string) => log.findLastIndex((a) => a.tier === tier && a.variant === name);
  const ranked = options.map((o) => ({ ...o, alike: similarity(o.code, code), played: lastPlayed(o.variant) }));
  return ranked.reduce((best, o) => (o.alike < best.alike || (o.alike === best.alike && o.played < best.played) ? o : best)).variant;
}
