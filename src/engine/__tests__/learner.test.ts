import { describe, expect, it } from 'vitest';
import { LADDER, lessonState, nextStep, reviewProblem, skillScores, type Attempt } from '../learner';
import { WRITE_TIERS, type TierKey } from '../../types/curriculum';

const DAY = 24 * 60 * 60 * 1000;
const START = new Date(2027, 0, 4, 9).getTime();
const IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const SLOTS: Record<TierKey, number> = { easy: 3, medium: 4, advanced: 6, challenge: 4, prehard: 20, hard: 1, read: 5, test: 2, change: 2 };

const attempt = (tier: TierKey, score: number, extra: Partial<Attempt> = {}): Attempt => ({
  lessonId: 'a', tier, variant: 'main', kind: 'learn', passed: true, firstTry: score * 100, total: 100, help: false, at: START, ...extra,
});

type Result = Pick<Attempt, 'passed' | 'help'> & { score: number };
type Learner = (tier: TierKey, playedBefore: number) => Result;

const pass = (score: number): Result => ({ score, passed: true, help: false });

/** Follows every suggestion for `days` days, at most `perDay` activities a day. */
function simulate(learner: Learner, days = 40, perDay = 12) {
  let log: Attempt[] = [];
  const played: Record<string, number> = {};
  const hardAt: Record<string, number> = {};
  let longestRun = 0;
  let stuckDays = 0;
  let maxReviews = 0;

  for (let d = 0; d < days; d++) {
    let now = START + d * DAY;
    let run = 0;
    let last = '';
    let reviews = 0;
    for (let k = 0; k < perDay; k++) {
      const next = nextStep(log, IDS, now);
      if (next.type === 'rest') {
        if (k === 0 && next.until <= now) stuckDays++;
        break;
      }
      const tier = next.type === 'review' ? 'hard' : next.tier;
      const key = `${next.lessonId}:${tier}`;
      const { score, ...result } = learner(tier, played[key] ?? 0);
      played[key] = (played[key] ?? 0) + 1;
      if (next.type === 'review') reviews++;
      else {
        run = next.lessonId === last ? run + 1 : 1;
        last = next.lessonId;
        longestRun = Math.max(longestRun, run);
        if (tier === 'hard') hardAt[next.lessonId] ??= log.filter((a) => a.lessonId === next.lessonId).length + 1;
      }
      log = [...log, attempt(tier, score, { ...result, lessonId: next.lessonId, kind: next.type, at: now })];
      now += 5 * 60 * 1000;
    }
    maxReviews = Math.max(maxReviews, reviews);
  }
  const states = IDS.map((id) => lessonState(log, id));
  return {
    mastered: states.filter((s) => s.status === 'mastered').length,
    finished: states.filter((s) => s.reviewDue !== null).length,
    hardAt: Object.values(hardAt),
    longestRun,
    stuckDays,
    maxReviews,
  };
}

/** Deterministic pseudo-random numbers so a failure can be reproduced. */
function random(seed: number) {
  let s = seed;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

describe('ladder simulation', () => {
  it('a strong learner reaches Hard on activity 4 and masters everything', () => {
    const r = simulate(() => pass(1));
    expect(r.hardAt).toEqual(IDS.map(() => 4));
    expect(r.mastered).toBe(8);
    expect(r.maxReviews).toBeLessThanOrEqual(LADDER.reviewsPerDay);
  });

  it('failing once on every tier still leads to mastery', () => {
    const r = simulate((_, n) => pass(n % 2 ? 0.8 : 0.4));
    expect(r.hardAt).toEqual(IDS.map(() => 11));
    expect(r.mastered).toBe(8);
  });

  it('random guessing never counts as mastery', () => {
    const rnd = random(7);
    const r = simulate((tier) => {
      if (tier === 'hard') return { score: 0, passed: false, help: true };
      const options = tier === 'easy' ? 3 : 4;
      const right = Array.from({ length: SLOTS[tier] }, () => rnd() < 1 / options).filter(Boolean).length;
      return pass(right / SLOTS[tier]);
    });
    expect(r.mastered).toBe(0);
  });

  it('a learner who always fails, or always gives up on Hard, is moved to another lesson after 8 activities', () => {
    expect(simulate(() => ({ score: 0, passed: false, help: false })).longestRun).toBeLessThanOrEqual(8);
    const stuck = simulate((tier) => (tier === 'hard' ? { score: 0, passed: false, help: true } : pass(0.8)));
    expect(stuck.longestRun).toBeLessThanOrEqual(8);
    expect(stuck.mastered).toBe(0);
  });

  it('always opening the pseudocode finishes lessons without mastering them', () => {
    const r = simulate((tier) => ({ score: 1, passed: true, help: tier === 'hard' }));
    expect(r.finished).toBe(8);
    expect(r.mastered).toBe(0);
  });

  it('never leaves 100 random learners without a next step', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const rnd = random(seed * 7919);
      const skill = rnd();
      const r = simulate(
        (tier) => {
          if (tier === 'hard') return rnd() < skill ? pass(1) : { score: 0, passed: false, help: true };
          const right = Array.from({ length: SLOTS[tier] }, () => rnd() < 0.25 + 0.75 * skill).filter(Boolean).length;
          return pass(right / SLOTS[tier]);
        },
        20,
        60,
      );
      expect(r.stuckDays, `seed ${seed}`).toBe(0);
      expect(r.longestRun, `seed ${seed}`).toBeLessThanOrEqual(30);
    }
  });
});

describe('ladder rules', () => {
  it('free practice below, or a failed jump ahead, does not move the learner', () => {
    const base = [attempt('easy', 0.8), attempt('medium', 0.8)];
    expect(lessonState(base, 'a').tier).toBe('advanced');
    expect(lessonState([...base, attempt('easy', 0), attempt('challenge', 0.2)], 'a').tier).toBe('advanced');
  });

  it('a successful jump ahead moves the learner there', () => {
    expect(lessonState([attempt('challenge', 0.8)], 'a').tier).toBe('prehard');
  });

  it('two low results in a row show the example and step down', () => {
    const log = [attempt('easy', 0.8), attempt('medium', 0.2)];
    expect(lessonState(log, 'a')).toMatchObject({ tier: 'medium', showExample: false });
    expect(lessonState([...log, attempt('medium', 0.2)], 'a')).toMatchObject({ tier: 'easy', showExample: true });
  });

  it('help on the original problem blocks mastery until a sibling is solved without help', () => {
    const helped = attempt('hard', 1, { help: true });
    expect(lessonState([helped, attempt('hard', 1, { help: true })], 'a').status).toBe('done');
    expect(lessonState([helped, attempt('hard', 1, { variant: 'sib', kind: 'review' })], 'a').status).toBe('mastered');
    // A clean review of the helped problem counts for the interval, not for mastery.
    const review = attempt('hard', 1, { kind: 'review' });
    expect(lessonState([helped, review], 'a')).toMatchObject({ status: 'done', reviewDue: START + 7 * DAY });
  });

  it('after a month away: at most two reviews, then learning continues', () => {
    let log = ['a', 'b', 'c'].map((lessonId) => attempt('hard', 1, { lessonId }));
    let now = START + 30 * DAY;
    const steps: string[] = [];
    for (let i = 0; i < 4; i++) {
      const next = nextStep(log, IDS, now);
      steps.push(next.type);
      if (next.type === 'rest') break;
      log = [...log, attempt(next.type === 'review' ? 'hard' : next.tier, 0.8, { lessonId: next.lessonId, kind: next.type, at: now })];
      now += 60_000;
    }
    expect(steps).toEqual(['review', 'review', 'learn', 'learn']);
  });

  it('continues after the lesson just finished, then goes back to skipped ones', () => {
    const done = (lessonId: string) => attempt('hard', 1, { lessonId });
    expect(nextStep([done('c')], IDS, START)).toMatchObject({ lessonId: 'd' });
    expect(nextStep([done('c'), done('h')], IDS, START)).toMatchObject({ lessonId: 'a' });
  });

  it('rests with a future date when everything is finished', () => {
    const log = IDS.map((lessonId) => attempt('hard', 1, { lessonId }));
    expect(nextStep(log, IDS, START)).toEqual({ type: 'rest', until: START + 2 * DAY });
  });

  it('reviews serve unseen siblings first, then the problem played longest ago', () => {
    const hard = (variant: string, at: number) => attempt('hard', 1, { variant, at });
    expect(reviewProblem([hard('main', 1)], 'a', ['s1', 's2'])).toBe('s1');
    expect(reviewProblem([hard('main', 1), hard('s1', 2)], 'a', ['s1', 's2'])).toBe('s2');
    expect(reviewProblem([hard('main', 1), hard('s1', 2), hard('s2', 3)], 'a', ['s1', 's2'])).toBe('main');
  });

});

describe('practice stages', () => {
  const fizz = (tier: TierKey, score: number, extra: Partial<Attempt> = {}) => attempt(tier, score, { lessonId: 'fizzbuzz', ...extra });
  const state = (...log: Attempt[]) => lessonState(log, 'fizzbuzz');
  const toPrehard = [fizz('easy', 1), fizz('advanced', 1)];
  const practised = [...toPrehard, fizz('test', 1), fizz('change', 1)];

  it('a new lesson starts with Baca only when it has practice', () => {
    expect(state()).toMatchObject({ tier: 'read', ladder: 'easy' });
    expect(lessonState([], 'sum-to-n')).toMatchObject({ tier: 'easy', ladder: 'easy' });
  });

  it('a finished Baca is not suggested again, however low', () => {
    expect(state(fizz('read', 0)).tier).toBe('easy');
  });

  it('Uji and Ubah come before writing alone', () => {
    expect(state(...toPrehard)).toMatchObject({ ladder: 'prehard', tier: 'test' });
    expect(state(...toPrehard, fizz('test', 0)).tier).toBe('change');
    expect(state(...toPrehard, fizz('test', 0), fizz('change', 0)).tier).toBe('prehard');
    const skipped = [fizz('medium', 1), fizz('challenge', 1)];
    expect(state(...skipped)).toMatchObject({ ladder: 'hard', tier: 'test' });
    expect(state(...skipped, fizz('test', 1), fizz('change', 1)).tier).toBe('hard');
  });

  it('a learner sent back keeps the ladder, not the finished practice stages', () => {
    const down = [...practised, fizz('prehard', 0.2), fizz('prehard', 0.2)];
    expect(state(...down).tier).toBe('challenge');
    expect(state(...down, fizz('challenge', 0.8)).tier).toBe('prehard');
  });

  it('opening a later stage first only records it', () => {
    expect(state(fizz('change', 0))).toMatchObject({ ladder: 'easy', tier: 'read', parkedUntil: 0, status: 'active' });
    expect(state(fizz('easy', 0.2)).tier).toBe('read');
  });

  it('once Hard is passed the suggestion is Hard', () => {
    expect(state(fizz('hard', 1)).tier).toBe('hard');
    expect(state(...practised, fizz('hard', 1)).tier).toBe('hard');
  });

  it('practice attempts anywhere in a log never move the ladder', () => {
    const rnd = random(11);
    const pick = <T,>(list: T[]) => list[Math.floor(rnd() * list.length)];
    for (let run = 0; run < 300; run++) {
      const log = Array.from({ length: Math.floor(rnd() * 12) }, (_, i) => {
        const tier = pick(WRITE_TIERS);
        return fizz(tier, pick([0, 0.4, 0.8, 1]), {
          passed: rnd() < 0.8,
          help: rnd() < 0.2,
          kind: tier === 'hard' && rnd() < 0.2 ? 'review' : 'learn',
          at: START + i * DAY,
        });
      });
      const mixed = [...log];
      for (let k = 0; k < 4; k++)
        mixed.splice(Math.floor(rnd() * (mixed.length + 1)), 0, fizz(pick<TierKey>(['read', 'test', 'change']), pick([0, 1]), { at: START + 40 * DAY }));
      const { tier: _, status: before, ...same } = state(...log);
      const after = state(...mixed);
      expect(after, `run ${run}`).toMatchObject({ ...same, status: before === 'new' ? 'active' : before });
      // A log from before the new stages gives the same ladder as a lesson without them.
      const old = lessonState(log.map((a) => ({ ...a, lessonId: 'sum-to-n' })), 'sum-to-n');
      expect(old.tier, `run ${run}`).toBe(same.ladder);
      expect(old).toMatchObject({ ...same, status: before });
    }
  });
});

describe('skillScores', () => {
  it('is null without attempts, and counts only the last 10 stages of a skill', () => {
    expect(skillScores([])).toEqual({ read: null, write: null, test: null, change: null });
    const log = [attempt('easy', 0), ...Array.from({ length: 9 }, () => attempt('hard', 1)), attempt('medium', 0.5), attempt('test', 0.5)];
    expect(skillScores(log)).toEqual({ read: null, write: 0.95, test: 0.5, change: null });
  });
});
