// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { lessonState } from '../../engine/learner';
import { ATTEMPTS_KEY, V1_KEY, addAttempt, loadAttempts, loadDraft, saveDraft } from '../attempts';

beforeEach(() => localStorage.clear());

const one = { lessonId: 'sum-to-n', tier: 'easy', variant: 'main', kind: 'learn', passed: true, firstTry: 3, total: 3, help: false, at: 5 } as const;

describe('attempts', () => {
  it('saves and reloads', () => {
    addAttempt(loadAttempts(), one);
    expect(loadAttempts()).toEqual([one]);
  });

  it('keeps practice stages', () => {
    const change = { ...one, lessonId: 'fizzbuzz', tier: 'change' } as const;
    addAttempt(loadAttempts(), change);
    expect(loadAttempts()).toEqual([change]);
  });

  it('survives corrupt storage and drops broken entries', () => {
    localStorage.setItem(ATTEMPTS_KEY, '{oops');
    expect(loadAttempts()).toEqual([]);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify([one, null, { lessonId: 1 }, { ...one, tier: 'nope' }]));
    expect(loadAttempts()).toEqual([one]);
  });

  it('imports v1 progress once, keeps the old key, and never claims mastery', () => {
    const v1 = { 'sum-to-n': { easy: { completed: true, bestAccuracy: 100 }, hard: { completed: true, bestAccuracy: 50 } }, 'find-max': { medium: { completed: true, bestAccuracy: 80 } } };
    localStorage.setItem(V1_KEY, JSON.stringify(v1));
    const attempts = loadAttempts();
    expect(attempts.map((a) => `${a.lessonId}:${a.tier}`)).toEqual(['sum-to-n:easy', 'sum-to-n:hard', 'find-max:medium']);
    expect(lessonState(attempts, 'sum-to-n').status).toBe('done');
    expect(lessonState(attempts, 'find-max').tier).toBe('advanced');
    expect(localStorage.getItem(V1_KEY)).toBe(JSON.stringify(v1));
    localStorage.removeItem(V1_KEY);
    expect(loadAttempts()).toEqual(attempts);
  });
});

describe('drafts', () => {
  it('keeps code and help separately, and help never resets', () => {
    expect(loadDraft('x')).toEqual({ code: null, help: false });
    saveDraft('x', { help: true });
    saveDraft('x', { code: 'let a;' });
    saveDraft('x', { help: false });
    expect(loadDraft('x')).toEqual({ code: 'let a;', help: true });
  });
});
