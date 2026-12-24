import type { Attempt } from '../engine/learner';
import { TIER_ORDER, WRITE_TIERS, type TierKey } from '../types/curriculum';

export const ATTEMPTS_KEY = 'algostep_attempts_v2';
export const V1_KEY = 'algostep_progress_v1';
const draftKey = (problemId: string) => `algostep_draft_${problemId}`;

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null; // corrupt or blocked storage must never stop the app from opening
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the session keeps working, it is just not saved.
  }
}

function isAttempt(value: unknown): value is Attempt {
  const a = value as Attempt | null;
  return (
    typeof a === 'object' &&
    a !== null &&
    typeof a.lessonId === 'string' &&
    TIER_ORDER.includes(a.tier) &&
    typeof a.variant === 'string' &&
    (a.kind === 'learn' || a.kind === 'review') &&
    typeof a.passed === 'boolean' &&
    Number.isFinite(a.firstTry) &&
    Number.isFinite(a.total) &&
    typeof a.help === 'boolean' &&
    Number.isFinite(a.at)
  );
}

/** v1 only kept `completed` and `bestAccuracy` per tier. Hard counts as helped because v1 never recorded hints. */
function importV1(): Attempt[] {
  const v1 = read(V1_KEY);
  if (typeof v1 !== 'object' || v1 === null) return [];
  return Object.entries(v1).flatMap(([lessonId, tiers]) =>
    WRITE_TIERS.flatMap((tier): Attempt[] => {
      const old = (tiers as Partial<Record<TierKey, { completed?: boolean; bestAccuracy?: number }>> | null)?.[tier];
      if (!old?.completed) return [];
      const hard = tier === 'hard';
      return [
        { lessonId, tier, variant: 'main', kind: 'learn', passed: true, firstTry: hard ? 1 : (old.bestAccuracy ?? 0), total: hard ? 1 : 100, help: hard, at: 0 },
      ];
    }),
  );
}

export function loadAttempts(): Attempt[] {
  const saved = read(ATTEMPTS_KEY);
  if (Array.isArray(saved)) return saved.filter(isAttempt);
  const imported = importV1();
  if (imported.length > 0) write(ATTEMPTS_KEY, imported);
  return imported;
}

export function addAttempt(attempts: Attempt[], attempt: Attempt): Attempt[] {
  const next = [...attempts, attempt];
  write(ATTEMPTS_KEY, next);
  return next;
}

export interface Draft {
  /** null = nothing typed yet. */
  code: string | null;
  /** Pseudocode or the worked example was opened. Never goes back to false. */
  help: boolean;
}

/** Drafts are per Hard problem: `<lessonId>` for the main one, the sibling id otherwise. */
export function loadDraft(problemId: string): Draft {
  const saved = read(draftKey(problemId)) as Partial<Draft> | null;
  return { code: typeof saved?.code === 'string' ? saved.code : null, help: saved?.help === true };
}

export function saveDraft(problemId: string, patch: Partial<Draft>): void {
  const old = loadDraft(problemId);
  write(draftKey(problemId), { ...old, ...patch, help: old.help || patch.help === true });
}
