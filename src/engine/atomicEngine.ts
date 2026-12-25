import { INDENT, type Lang, type PreHardStage, type SyntaxKind } from '../types/curriculum';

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
const PY_PUNCTUATION = /^[(){}[\],.:]$/;

/** Python has no `}`: this token ends a block, so the learner decides when, as in a real editor. */
export const OUT = '⇤ keluar blok';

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
  const punctuation = stage.lang === 'py' ? PY_PUNCTUATION : PUNCTUATION;
  while (state.currentStepId !== null) {
    const accepted = Object.keys(stage.steps[state.currentStepId].accept);
    if (accepted.length !== 1 || !punctuation.test(accepted[0])) break;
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

const JS_WORDS = /^(let|const|var|while|for|if|else|return|of|in|switch|function|new|break|continue|do|true|false|null|undefined)$/;
const PY_WORDS = /^(def|return|if|elif|else|for|while|in|not|and|or|is|break|continue|pass|lambda|import|from|as|try|except|raise|with|del|yield|True|False|None)$/;
const TS_TYPES = /^(string|number|boolean|void|unknown|any|Record|Array)$/;

export function classifyToken(token: string, lang: Lang = 'js'): SyntaxKind {
  if ((lang === 'py' ? PY_WORDS : JS_WORDS).test(token)) return 'kw';
  if (lang === 'ts' && TS_TYPES.test(token)) return 'fn';
  if (/^-?\d+$/.test(token)) return 'num';
  if (/^["'].*["']$/.test(token)) return 'str';
  if (PUNCTUATION.test(token)) return 'punc';
  if (/^[^\s\w'"(){}[\];,.]+$/.test(token)) return 'op';
  return 'var';
}

export function needsSpaceBetween(prev: string | null, curr: string, lang: Lang = 'js'): boolean {
  if (!prev) return false;
  if (curr === ':' && lang === 'py') return false;
  const kind = classifyToken(prev, lang);
  if (prev === '(' || prev === '[' || prev === '!' || prev === '.') return false;
  if (curr === ')' || curr === ']' || curr === ';' || curr === ',' || curr === '++' || curr === '--' || curr === '.') return false;
  // `arr[i]` but `return [i]` and `= [i]`.
  if (curr === '[') return kind === 'kw' || kind === 'op' || prev === ',';
  // `f(x)` but `if (`, `&& (` and `return (`.
  if (curr === '(') return kind === 'kw' || kind === 'op' || prev === ',';
  return true;
}

/** The whole function for these tokens. */
export const withHeader = (stage: PreHardStage, history: AtomicHistoryItem[]): string =>
  [stage.headerLine, ...formatAtomicLines(history, stage.lang).map((l) => l.text), ...(stage.footerLine ? [stage.footerLine] : [])].join('\n');

/** The whole function as one path builds it. */
export function pathCode(stage: PreHardStage, branch: string): string {
  let state = createAtomicState(stage);
  while (state.currentStepId !== null) {
    const { accept, branchOn } = stage.steps[state.currentStepId];
    const accepted = Object.keys(accept);
    state = pushToken(stage, state, accepted.find((t) => branchOn?.[t] === branch) ?? accepted[0], false);
  }
  return withHeader(stage, state.history);
}

export function formatAtomicLines(history: AtomicHistoryItem[], lang: Lang = 'js'): FormattedAtomicLine[] {
  const lines: FormattedAtomicLine[] = [{ indent: 1, tokens: [], text: INDENT[lang] }];
  let curIndent = 1;

  for (const item of history) {
    const currentLine = lines[lines.length - 1];
    if (item.token === OUT) {
      curIndent = currentLine.indent = Math.max(0, curIndent - 1);
      currentLine.text = INDENT[lang].repeat(curIndent);
      continue;
    }
    const prev = currentLine.tokens.length > 0 ? currentLine.tokens[currentLine.tokens.length - 1].text : null;
    const spaceBefore = needsSpaceBetween(prev, item.token, lang);
    currentLine.tokens.push({
      text: item.token,
      syn: classifyToken(item.token, lang),
      spaceBefore,
    });
    currentLine.text += (spaceBefore ? ' ' : '') + item.token;

    if (item.newlineAfter) {
      curIndent = Math.max(1, curIndent + item.indentDelta);
      lines.push({ indent: curIndent, tokens: [], text: INDENT[lang].repeat(curIndent) });
    }
  }

  return lines;
}
