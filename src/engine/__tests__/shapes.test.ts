import { describe, expect, it } from 'vitest';
import { loadLesson } from '../../data/lessons';
import { CASES } from '../../data/lessons/__tests__/languages';
import lesson from '../../data/lessons/09-two-sum';
import type { AlgorithmLesson, TierKey } from '../../types/curriculum';
import type { Attempt } from '../learner';
import { pickVariant, similarity, versions } from '../shapes';

type Shaped = Parameters<typeof pickVariant>[1];

/** Plays stages in order with a score each and returns the version every one of them got. */
function play(lesson: AlgorithmLesson, stages: [tier: Shaped, score?: number][], before: Attempt[] = []): string[] {
  const attempts = [...before];
  return stages.map(([tier, score = 1]) => {
    const variant = pickVariant(lesson, tier, attempts);
    attempts.push(attempt(lesson.id, tier, variant, score));
    return variant;
  });
}
const attempt = (lessonId: string, tier: TierKey, variant: string, score = 1): Attempt => ({
  lessonId, tier, variant, kind: 'learn', passed: true, firstTry: score * 100, total: 100, help: false, at: 1,
});

describe('similarity', () => {
  it('ignores white space and counts tokens in the same order', () => {
    expect(similarity('let a = 1;', 'let  a=1 ;\n')).toBe(1);
    expect(similarity('a b c d', 'a x c d')).toBe(0.75);
    expect(similarity('a b', 'c d')).toBe(0);
  });
});

describe('pickVariant', () => {
  const [first, second] = Object.keys(lesson.tiers.prehard.traceByBranch);

  it('changes the code at every step up', () => {
    expect(play(lesson, [['easy'], ['medium'], ['advanced'], ['challenge'], ['prehard']])).toEqual(['main', 'alt0', 'main', 'alt0', first]);
  });

  it('counts from the last stage that was played, not from the ladder', () => {
    expect(play(lesson, [['easy'], ['advanced'], ['prehard']])).toEqual(['main', 'alt0', first]);
    expect(play(lesson, [['easy'], ['medium'], ['challenge'], ['prehard']])).toEqual(['main', 'alt0', 'main', second]);
  });

  it('keeps the code after a low result, also in Pre-Hard', () => {
    expect(play(lesson, [['easy'], ['medium', 0.5], ['medium', 0.5], ['medium', 0.6], ['medium']])).toEqual(['main', 'alt0', 'alt0', 'alt0', 'main']);
    expect(play(lesson, [['easy'], ['prehard', 0.5], ['prehard'], ['prehard']])).toEqual(['main', second, second, first]);
  });

  it('starts with the main version when nothing was written yet', () => {
    expect(pickVariant(lesson, 'challenge', [])).toBe('main');
    expect(pickVariant(lesson, 'prehard', [attempt('fizzbuzz', 'challenge', 'main')])).toBe(first);
  });

  it('ignores the practice stages and Hard, which have no code of their own to compare', () => {
    const between = (['read', 'test', 'change', 'hard'] as const).map((tier) => attempt(lesson.id, tier, 'main', 0));
    expect(play(lesson, [['challenge']], [attempt(lesson.id, 'medium', 'alt0'), ...between])).toEqual(['main']);
  });

  it('understands progress saved before Pre-Hard had two paths', () => {
    expect(pickVariant(lesson, 'prehard', [attempt(lesson.id, 'prehard', 'main')])).toBe(second);
    expect(pickVariant(lesson, 'prehard', [attempt(lesson.id, 'prehard', 'main', 0.2)])).toBe(first);
  });

  it('does not take a near twin for a different version', async () => {
    const brackets = await loadLesson('valid-parentheses');
    const [mediumAlt, challengeAlt] = [versions(brackets, 'medium')[1], versions(brackets, 'challenge')[1]];
    expect(similarity(mediumAlt.code, challengeAlt.code)).toBeGreaterThan(0.9);
    expect(play(brackets, [['easy'], ['medium'], ['challenge']])).toEqual(['main', 'alt0', 'main']);
  });

  it('with equally different versions, takes the one played longest ago', () => {
    const stage = lesson.tiers.medium;
    const twins = { ...lesson, altTiers: { ...lesson.altTiers, medium: [stage, stage] } };
    const easy = attempt(lesson.id, 'easy', 'main');
    const seen = (...names: string[]) => [...names.map((name) => attempt(lesson.id, 'medium', name)), easy];
    expect(pickVariant(twins, 'medium', seen('main'))).toBe('alt0');
    expect(pickVariant(twins, 'medium', seen('main', 'alt0'))).toBe('alt1');
    expect(pickVariant(twins, 'medium', seen('main', 'alt0', 'alt1'))).toBe('main');
  });
});

it.each(CASES)('%s %s: no two neighbouring stages show the same code', async (id, lang) => {
  const lesson = await loadLesson(id, lang);
  const ladders: Shaped[][] = [
    ['easy', 'medium', 'advanced', 'challenge', 'prehard', 'prehard'],
    ['easy', 'advanced', 'prehard'],
    ['easy', 'medium', 'challenge', 'prehard'],
  ];
  for (const ladder of ladders) {
    const picked = play(lesson, ladder.map((tier) => [tier]));
    const codes = ladder.map((tier, i) => versions(lesson, tier).find((v) => v.variant === picked[i])!.code);
    codes.slice(1).forEach((code, i) => expect(similarity(codes[i], code), `${ladder[i]} ${picked[i]} -> ${ladder[i + 1]} ${picked[i + 1]}`).toBeLessThan(0.97));
  }
});
