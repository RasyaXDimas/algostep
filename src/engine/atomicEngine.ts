import type { PreHardStage, SyntaxKind } from '../types/curriculum';

export interface AtomicHistoryItem {
  stepId: string;
  token: string;
  newlineAfter: boolean;
  indentDelta: number;
  /** Punctuation the engine typed for the learner. */
  auto?: boolean;
}

export interface AtomicState {
  currentStepId: string | null;
  history: AtomicHistoryItem[];
  /** Wrong tokens already tried at the current step. */
  wrongPicks: string[];
  /** Steps that were not right on the first try. */
  missed: string[];
}

export interface AtomicSubmitResult {
  ok: boolean;
  state: AtomicState;
  isComplete: boolean;
  feedback: string | null;
}

export interface FormattedAtomicToken {
  text: string;
  syn: SyntaxKind;
  spaceBefore: boolean;
}

export interface FormattedAtomicLine {
  indent: number;
  tokens: FormattedAtomicToken[];
  text: string;
}

const PUNCTUATION = /^[(){}[\];,.]$/;

function pushToken(stage: PreHardStage, state: AtomicState, token: string, auto: boolean): AtomicState {
  const stepId = state.currentStepId!;
  const step = stage.steps[stepId];
  return {
    ...state,
    currentStepId: step.accept[token],
    history: [
      ...state.history,
      { stepId, token, newlineAfter: Boolean(step.newlineAfter), indentDelta: step.indentDelta ?? 0, auto },
    ],
    wrongPicks: [],
  };
}

/** Types every following token that can only be one punctuation mark. */
function skipPunctuation(stage: PreHardStage, state: AtomicState): AtomicState {
  while (state.currentStepId !== null) {
    const accepted = Object.keys(stage.steps[state.currentStepId].accept);
    if (accepted.length !== 1 || !PUNCTUATION.test(accepted[0])) break;
    state = pushToken(stage, state, accepted[0], true);
  }
  return state;
}

/** `autoPunctuation` is on once the learner has finished one Pre-Hard by hand. */
export function createAtomicState(stage: PreHardStage, autoPunctuation = false): AtomicState {
  const state: AtomicState = { currentStepId: stage.startStep, history: [], wrongPicks: [], missed: [] };
  return autoPunctuation ? skipPunctuation(stage, state) : state;
}

export function atomicScore(state: AtomicState) {
  const typed = state.history.filter((h) => !h.auto);
  return { firstTry: typed.filter((h) => !state.missed.includes(h.stepId)).length, total: typed.length };
}

export function submitAtomicToken(
  stage: PreHardStage,
  state: AtomicState,
  token: string,
  { autoPunctuation = false, requiredBranch = null }: { autoPunctuation?: boolean; requiredBranch?: string | null } = {}
): AtomicSubmitResult {
  if (state.currentStepId === null) return { ok: true, state, isComplete: true, feedback: null };

  const step = stage.steps[state.currentStepId];
  const branch = step.branchOn?.[token];
  if (requiredBranch && branch && branch !== requiredBranch) {
    // A valid path, just not the one this run practises, so it does not count as a miss.
    const wanted = Object.keys(step.branchOn!).find((t) => step.branchOn![t] === requiredBranch);
    return { ok: false, state, isComplete: false, feedback: `Itu juga benar, tapi kali ini pakai cara lain: \`${wanted}\`.` };
  }

  if (!Object.hasOwn(step.accept, token)) {
    return {
      ok: false,
      state: {
        ...state,
        wrongPicks: state.wrongPicks.includes(token) ? state.wrongPicks : [...state.wrongPicks, token],
        missed: state.missed.includes(state.currentStepId) ? state.missed : [...state.missed, state.currentStepId],
      },
      isComplete: false,
      feedback: step.wrongHints[token] ?? `Token \`${token}\` belum tepat di posisi kursor saat ini.`,
    };
  }

  let next = pushToken(stage, state, token, false);
  if (autoPunctuation) next = skipPunctuation(stage, next);
  return { ok: true, state: next, isComplete: next.currentStepId === null, feedback: null };
}

/** Removes the last token the learner picked, plus the punctuation typed after it. */
export function undoAtomicToken(state: AtomicState): AtomicState {
  const last = state.history.findLastIndex((h) => !h.auto);
  if (last === -1) return state;
  const history = state.history.slice(0, last);
  return {
    ...state,
    currentStepId: state.history[last].stepId,
    history,
    wrongPicks: [],
  };
}

export function classifyToken(token: string): SyntaxKind {
  if (/^(let|const|var|while|for|if|else|return|of|in|switch|function|new|break|continue|do|true|false|null|undefined)$/.test(token)) return 'kw';
  if (/^-?\d+$/.test(token)) return 'num';
  if (/^["'].*["']$/.test(token)) return 'str';
  if (PUNCTUATION.test(token)) return 'punc';
  if (/^[^\s\w'"(){}[\];,.]+$/.test(token)) return 'op';
  return 'var';
}

export function needsSpaceBetween(prev: string | null, curr: string): boolean {
  if (!prev) return false;
  if (prev === '(' || prev === '[' || prev === '!' || prev === '.') return false;
  if (curr === ')' || curr === ']' || curr === ';' || curr === ',' || curr === '++' || curr === '--' || curr === '.') return false;
  // `arr[i]` but `return [i]` and `= [i]`.
  if (curr === '[') return classifyToken(prev) === 'kw' || classifyToken(prev) === 'op' || prev === ',';
  // `f(x)` but `if (`, `&& (` and `return (`.
  if (curr === '(') return ['kw', 'op'].includes(classifyToken(prev)) || prev === ',';
  return true;
}

/** The whole function as one path builds it. */
export function pathCode(stage: PreHardStage, branch: string): string {
  let state = createAtomicState(stage);
  while (state.currentStepId !== null) {
    const { accept, branchOn } = stage.steps[state.currentStepId];
    const accepted = Object.keys(accept);
    state = pushToken(stage, state, accepted.find((t) => branchOn?.[t] === branch) ?? accepted[0], false);
  }
  return [stage.headerLine, ...formatAtomicLines(state.history).map((l) => l.text), stage.footerLine].join('\n');
}

export function formatAtomicLines(history: AtomicHistoryItem[]): FormattedAtomicLine[] {
  const lines: FormattedAtomicLine[] = [{ indent: 1, tokens: [], text: '  ' }];
  let curIndent = 1;

  for (const item of history) {
    const currentLine = lines[lines.length - 1];
    const prev = currentLine.tokens.length > 0 ? currentLine.tokens[currentLine.tokens.length - 1].text : null;
    const spaceBefore = needsSpaceBetween(prev, item.token);
    currentLine.tokens.push({
      text: item.token,
      syn: classifyToken(item.token),
      spaceBefore,
    });
    currentLine.text += (spaceBefore ? ' ' : '') + item.token;

    if (item.newlineAfter) {
      curIndent = Math.max(1, curIndent + item.indentDelta);
      lines.push({ indent: curIndent, tokens: [], text: '  '.repeat(curIndent) });
    }
  }

  return lines;
}
