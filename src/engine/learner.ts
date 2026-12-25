import { TIER_CONFIG, WRITE_TIERS, type Lang, type SkillKey, type TierKey, type WriteTierKey } from '../types/curriculum';
import { hasPractice } from '../data/lessons';

/** One finished (or given up) stage. The whole ladder is computed from the list of these. */
export interface Attempt {
  lessonId: string;
  tier: TierKey;
  /** 'main', 'alt0', a Pre-Hard branch, or a sibling problem id. */
  variant: string;
  kind: 'learn' | 'review';
  /** false = gave up. */
  passed: boolean;
  /** Slots right on the first try. Hard: 1 when passed. */
  firstTry: number;
  total: number;
  /** Hard only: pseudocode or the worked example was opened for this problem. */
  help: boolean;
  /** Date.now(); 0 = unknown (imported from v1). */
  at: number;
  /** Absent = JavaScript. */
  lang?: Exclude<Lang, 'js'>;
}

/** The entries of one language, plus what matters here from the others. */
export type Log = Attempt[] & {
  /** Lessons whose Hard was passed in another language: only the syntax is new. */
  known?: ReadonlySet<string>;
  /** There are entries in another language. */
  others?: boolean;
};

export function attemptsIn(all: Attempt[], lang: Lang): Log {
  const others = all.filter((a) => (a.lang ?? 'js') !== lang);
  return Object.assign(
    all.filter((a) => (a.lang ?? 'js') === lang),
    { known: new Set(others.filter((a) => a.tier === 'hard' && a.passed).map((a) => a.lessonId)), others: others.length > 0 },
  );
}

/** Tuning knobs. Only the ideas come from research; see docs/PLAN-V2.md for where each value comes from. */
export const LADDER = {
  up: 0.6,
  skip: 1,
  lowsToDrop: 2,
  lowsToPark: 6,
  stuckToPark: 2,
  parkDays: 2,
  reviewDays: [2, 7, 21, 60],
  reviewsPerDay: 2,
};

const DAY = 24 * 60 * 60 * 1000;
const HARD = WRITE_TIERS.indexOf('hard');
const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

const scoreOf = (a: Attempt) => (a.total > 0 ? a.firstTry / a.total : 0);

/** Not passed, or too few answers right on the first try to move on. */
export const isLow = (a: Attempt): boolean => !a.passed || scoreOf(a) < LADDER.up;

export interface LessonState {
  /** Suggested stage, practice stages included. */
  tier: TierKey;
  /** Position on the write ladder. */
  ladder: WriteTierKey;
  /** done = Hard passed, but only with help. mastered = a Hard problem passed without help. */
  status: 'new' | 'active' | 'done' | 'mastered';
  /** Show the worked example before the next stage. */
  showExample: boolean;
  /** Put aside until this time after too many low results; 0 = not parked. */
  parkedUntil: number;
  /** When the next spaced review is due; null = Hard not passed yet. */
  reviewDue: number | null;
}

export function lessonState(attempts: Log, lessonId: string): LessonState {
  const log = attempts.filter((a) => a.lessonId === lessonId);
  const known = attempts.known?.has(lessonId) ?? false;
  let pos = known ? 1 : 0;
  let peak = pos;
  let lowsInRow = 0;
  let lowsSincePeak = 0;
  let stuck = 0;
  let parkedUntil = 0;
  let showExample = false;
  let mastered = false;
  const helped = new Set<string>(); // Hard problems solved with help never count as mastered
  let box = -1; // index into reviewDays; -1 = Hard not passed yet
  let lastSeen = 0;

  for (const a of log) {
    const tier = (WRITE_TIERS as TierKey[]).indexOf(a.tier);
    if (tier < 0) continue; // practice stages never move the ladder
    const low = isLow(a);
    if (tier === HARD && a.help) helped.add(a.variant);
    if (tier === HARD && a.passed && !helped.has(a.variant)) mastered = true;

    if (a.kind === 'review') {
      box = low || a.help ? 0 : Math.min(box + 1, LADDER.reviewDays.length - 1);
      lastSeen = a.at;
      continue;
    }
    // Free practice below the current tier, or a failed jump ahead, never moves the learner.
    if (tier < pos || (tier > pos && low)) continue;

    parkedUntil = 0;
    showExample = false;
    if (tier > pos) {
      pos = tier;
      lowsInRow = 0;
    }

    if (tier === HARD && a.passed) {
      if (box < 0) {
        box = 0;
        lastSeen = a.at;
      }
      continue;
    }

    if (low) {
      lowsSincePeak++;
      lowsInRow++;
      if (tier === HARD) {
        stuck++;
        pos = HARD - 1;
      } else if (lowsInRow >= LADDER.lowsToDrop) {
        pos = pos === 0 ? 1 : pos - 1;
      }
      if (pos !== tier) {
        lowsInRow = 0;
        showExample = true;
      }
      if (lowsSincePeak >= LADDER.lowsToPark || stuck >= LADDER.stuckToPark) {
        parkedUntil = a.at + LADDER.parkDays * DAY;
        lowsSincePeak = lowsInRow = stuck = 0;
      }
    } else {
      pos = Math.min(pos + (scoreOf(a) >= LADDER.skip ? 2 : 1), HARD);
      lowsInRow = 0;
    }

    if (pos > peak) {
      peak = pos;
      lowsSincePeak = 0;
    }
  }

  const ladder = WRITE_TIERS[pos];
  let tier: TierKey = ladder;
  if (box < 0 && hasPractice(lessonId)) {
    const todo = (key: TierKey) => !log.some((a) => a.tier === key);
    if ((ladder === 'easy' || (known && ladder === 'medium')) && todo('read')) tier = 'read';
    else if (!known && (ladder === 'prehard' || ladder === 'hard')) tier = (['test', 'change'] as const).find(todo) ?? ladder;
  }

  return {
    tier,
    ladder,
    status: mastered ? 'mastered' : box >= 0 ? 'done' : log.length > 0 ? 'active' : 'new',
    showExample,
    parkedUntil,
    reviewDue: box < 0 ? null : lastSeen + LADDER.reviewDays[box] * DAY,
  };
}

export type NextStep =
  | { type: 'review'; lessonId: string }
  | { type: 'learn'; lessonId: string; tier: TierKey }
  /** Nothing to do now; `until` is when the next activity opens. */
  | { type: 'rest'; until: number };

/** Lessons whose review is due, oldest first, capped by what is left of today's allowance. */
export function dueReviews(attempts: Log, lessonIds: string[], now: number): string[] {
  const doneToday = attempts.filter((a) => a.kind === 'review' && sameDay(a.at, now)).length;
  return lessonIds
    .map((id) => ({ id, due: lessonState(attempts, id).reviewDue }))
    .filter((l): l is { id: string; due: number } => l.due !== null && l.due <= now)
    .sort((a, b) => a.due - b.due)
    .slice(0, Math.max(0, LADDER.reviewsPerDay - doneToday))
    .map((l) => l.id);
}

/** What to do now. Always a suggestion: every tier stays open. */
export function nextStep(attempts: Log, lessonIds: string[], now: number): NextStep {
  const [review] = dueReviews(attempts, lessonIds, now);
  if (review) return { type: 'review', lessonId: review };

  const lessons = lessonIds.map((id) => ({ id, ...lessonState(attempts, id) }));
  const free = lessons.filter((l) => l.reviewDue === null && l.parkedUntil <= now);
  const current = attempts.findLast((a) => a.kind === 'learn' && free.some((l) => l.id === a.lessonId))?.lessonId;
  // Someone who jumped ahead continues from there instead of going back to the first lesson.
  const last = lessonIds.indexOf(attempts.at(-1)?.lessonId ?? '');
  const lesson =
    free.find((l) => l.id === current) ??
    free.find((l) => l.status === 'active') ??
    free.find((l) => lessonIds.indexOf(l.id) > last) ??
    free[0];
  if (lesson) return { type: 'learn', lessonId: lesson.id, tier: lesson.tier };

  const tomorrow = new Date(now).setHours(24, 0, 0, 0);
  const opens = lessons.map((l) => (l.reviewDue === null ? l.parkedUntil : Math.max(l.reviewDue, tomorrow)));
  return { type: 'rest', until: Math.min(...opens) };
}

/** Share of first-try answers over the last 10 finished (or given up) stages of each skill; null = none yet. */
export function skillScores(attempts: Attempt[]): Record<SkillKey, number | null> {
  const score = (skill: SkillKey) => {
    const last = attempts.filter((a) => TIER_CONFIG[a.tier].skill === skill && a.total > 0).slice(-10);
    return last.length ? last.reduce((sum, a) => sum + a.firstTry / a.total, 0) / last.length : null;
  };
  return { read: score('read'), write: score('write'), test: score('test'), change: score('change') };
}

/** How often a stage was finished; changes the order of the options each time. */
export const timesPlayed = (attempts: Attempt[], lessonId: string, tier: TierKey) =>
  attempts.filter((a) => a.lessonId === lessonId && a.tier === tier).length;

/** Review problem: an unseen sibling first, otherwise the Hard problem played longest ago. */
export function reviewProblem(attempts: Attempt[], lessonId: string, siblingIds: string[]): string {
  const lastPlayed = (id: string) => attempts.findLast((a) => a.lessonId === lessonId && a.tier === 'hard' && a.variant === id)?.at ?? -1;
  return [...siblingIds, 'main'].reduce((best, id) => (lastPlayed(id) < lastPlayed(best) ? id : best));
}
