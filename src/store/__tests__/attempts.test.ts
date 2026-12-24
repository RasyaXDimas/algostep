// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { lessonState } from '../../engine/learner';
import { ATTEMPTS_KEY, V1_KEY, addAttempt, loadAccount, loadAttempts, loadDraft, mergeAttempts, saveAccount, saveAttempts, saveDraft } from '../attempts';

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

describe('accounts', () => {
  it('keeps each log apart, and only the guest log imports v1', () => {
    localStorage.setItem(V1_KEY, JSON.stringify({ 'sum-to-n': { easy: { completed: true, bestAccuracy: 100 } } }));
    expect(loadAttempts('rasya')).toEqual([]);
    addAttempt(loadAttempts('rasya'), one, 'rasya');
    expect(loadAttempts('rasya')).toEqual([one]);
    expect(loadAttempts('budi')).toEqual([]);
    expect(loadAttempts()).toHaveLength(1);
    expect(loadAttempts()[0].at).toBe(0);
    saveAttempts([]); // emptied, not removed: v1 must not come back
    expect(loadAttempts()).toEqual([]);
  });

  it('remembers who is signed in', () => {
    expect(loadAccount()).toBeNull();
    saveAccount('rasya');
    expect(loadAccount()).toBe('rasya');
    saveAccount(null);
    expect(loadAccount()).toBeNull();
  });

  it('merges two logs in time order without doubles, and equal times keep their order', () => {
    const at = (time: number, variant = 'main') => ({ ...one, at: time, variant });
    const merged = mergeAttempts([at(0, 'b'), at(0, 'a'), at(5)], [at(3), at(0, 'c'), at(5), at(0, 'a')]);
    expect(merged.map((a) => `${a.at}${a.variant}`)).toEqual(['0b', '0a', '0c', '3main', '5main']);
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
