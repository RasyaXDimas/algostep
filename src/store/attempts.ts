import type { Attempt } from '../engine/learner';
import { TIER_ORDER, WRITE_TIERS, type TierKey } from '../types/curriculum';

/** The guest log, from before accounts were required; signing in moves it. Each account has its own, see logKey. */
export const ATTEMPTS_KEY = 'algostep_attempts_v2';
export const logKey = (account?: string | null) => (account ? `${ATTEMPTS_KEY}:${account}` : ATTEMPTS_KEY);
/** Holds the signed-in user name as plain text. */
export const ACCOUNT_KEY = 'algostep_account';
export const V1_KEY = 'algostep_progress_v1';
const DRAFT = 'algostep_draft_';
/** Each account has its own drafts. Names cannot contain a colon. */
const draftKey = (problemId: string, account = loadAccount()) => `${DRAFT}${account ? `${account}:` : ''}${problemId}`;

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null; // corrupt or blocked storage must never stop the app from opening
  }
}

/** false = storage full or blocked: the session keeps working, it is just not saved. */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function isAttempt(value: unknown): value is Attempt {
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
    Number.isFinite(a.at) &&
    (a.lang === undefined || a.lang === 'py' || a.lang === 'ts')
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

export function loadAttempts(account?: string | null): Attempt[] {
  const saved = read(logKey(account));
  if (Array.isArray(saved)) return saved.filter(isAttempt);
  if (account) return [];
  const imported = importV1();
  if (imported.length > 0) write(ATTEMPTS_KEY, imported);
  return imported;
}

export function saveAttempts(attempts: Attempt[], account?: string | null): boolean {
  return write(logKey(account), attempts);
}

export function addAttempt(attempts: Attempt[], attempt: Attempt, account?: string | null): Attempt[] {
  const next = [...attempts, attempt];
  saveAttempts(next, account);
  return next;
}

/** What makes two entries the same one. The server uses the same key. */
export const attemptKey = (a: Attempt) => `${a.at}|${a.lessonId}|${a.tier}|${a.variant}|${a.kind}`;

/** Union of two logs, oldest first. Entries with the same time keep their order, `a` before `b`. */
export function mergeAttempts(a: Attempt[], b: Attempt[]): Attempt[] {
  const all = new Map<string, Attempt>();
  for (const entry of [...a, ...b]) {
    const key = attemptKey(entry);
    if (!all.has(key)) all.set(key, entry);
  }
  return [...all.values()].sort((x, y) => x.at - y.at);
}

export function loadAccount(): string | null {
  try {
    return localStorage.getItem(ACCOUNT_KEY) || null;
  } catch {
    return null;
  }
}

export function saveAccount(account: string | null): void {
  try {
    if (account) localStorage.setItem(ACCOUNT_KEY, account);
    else localStorage.removeItem(ACCOUNT_KEY);
  } catch {
    // Same as write(): signed in until the page closes.
  }
}

const understoodKey = () => `algostep_understood:${loadAccount() ?? ''}`;

/** Lessons whose explanation this account has confirmed on this device. */
export function loadUnderstood(): unknown[] {
  const saved = read(understoodKey());
  return Array.isArray(saved) ? saved : [];
}

export const saveUnderstood = (lessonId: string) => write(understoodKey(), [...new Set([...loadUnderstood(), lessonId])]);

export interface Draft {
  /** null = nothing typed yet. */
  code: string | null;
  /** Pseudocode or the worked example was opened. Never goes back to false. */
  help: boolean;
}

/** Drafts are per Hard problem: `<lessonId>` for the main one, the sibling id otherwise, after `py/` or `ts/` in those languages. */
export function loadDraft(problemId: string, account?: string | null): Draft {
  const saved = read(draftKey(problemId, account)) as Partial<Draft> | null;
  return { code: typeof saved?.code === 'string' ? saved.code : null, help: saved?.help === true };
}

export function saveDraft(problemId: string, patch: Partial<Draft>, account?: string | null): boolean {
  const old = loadDraft(problemId, account);
  return write(draftKey(problemId, account), { ...old, ...patch, help: old.help || patch.help === true });
}

/** Signing in takes the guest's drafts along: the code typed last wins, and help once used stays used. */
export function moveDraftsTo(account: string): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(DRAFT) || key.includes(':')) continue;
      const problemId = key.slice(DRAFT.length);
      const { code, help } = loadDraft(problemId, null);
      if (saveDraft(problemId, code === null ? { help } : { code, help }, account)) localStorage.removeItem(key);
    }
  } catch {
    // Blocked storage has no drafts.
  }
}
