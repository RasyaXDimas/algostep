/** Stored in saved progress and in addresses, so a key never changes. */
export type Lang = 'js' | 'py' | 'ts';
export const LANGS: Record<Lang, string> = { js: 'JavaScript', py: 'Python', ts: 'TypeScript' };
/** One level of indentation. */
export const INDENT: Record<Lang, string> = { js: '  ', py: '    ', ts: '  ' };

export type GuidedTierKey = 'easy' | 'medium' | 'advanced' | 'challenge';
export type WriteTierKey = GuidedTierKey | 'prehard' | 'hard';
export type PracticeKey = 'read' | 'test' | 'change';
export type TierKey = WriteTierKey | PracticeKey;
export type SkillKey = 'read' | 'write' | 'test' | 'change';

export const GUIDED_TIERS: GuidedTierKey[] = ['easy', 'medium', 'advanced', 'challenge'];
/** The adaptive ladder. The practice stages sit beside it, see lessonState(). */
export const WRITE_TIERS: WriteTierKey[] = [...GUIDED_TIERS, 'prehard', 'hard'];
export const TIER_ORDER: TierKey[] = ['read', ...GUIDED_TIERS, 'test', 'change', 'prehard', 'hard'];

export interface TierConfig {
  label: string;
  focus: string;
  skill: SkillKey;
  /** Exact number of buttons shown per slot/token. null = free typing (Hard). */
  optionCount: number | null;
}

/** Single source of truth for the difficulty ladder. */
export const TIER_CONFIG: Record<TierKey, TierConfig> = {
  read:      { label: 'Baca',      focus: 'Tebak hasil, ikuti jalannya', skill: 'read',   optionCount: 3 },
  easy:      { label: 'Easy',      focus: 'Variabel & nilai',            skill: 'write',  optionCount: 3 },
  medium:    { label: 'Medium',    focus: 'Keyword & kondisi',           skill: 'write',  optionCount: 4 },
  advanced:  { label: 'Advanced',  focus: 'Ekspresi & statement',        skill: 'write',  optionCount: 4 },
  challenge: { label: 'Challenge', focus: 'Satu baris utuh',             skill: 'write',  optionCount: 4 },
  test:      { label: 'Uji',       focus: 'Cari input yang merusak',     skill: 'test',   optionCount: 3 },
  change:    { label: 'Ubah',      focus: 'Ganti bagian yang perlu',     skill: 'change', optionCount: 3 },
  prehard:   { label: 'Pre-Hard',  focus: 'Susun token satu-satu',       skill: 'write',  optionCount: 4 },
  hard:      { label: 'Hard',      focus: 'Ketik bebas',                 skill: 'write',  optionCount: null },
};

export const SKILLS: Record<SkillKey, { label: string; question: string }> = {
  read: { label: 'Baca', question: 'Kode ini menghasilkan apa?' },
  write: { label: 'Tulis', question: 'Apa isi bagian ini?' },
  test: { label: 'Uji', question: 'Input mana yang membuatnya salah?' },
  change: { label: 'Ubah', question: 'Bagian mana yang perlu diganti?' },
};

/** The stages as the learner sees them grouped, in learning order. */
export const STAGE_GROUPS: { label: string; skill: SkillKey; tiers: TierKey[] }[] = [
  { label: 'Baca', skill: 'read', tiers: ['read'] },
  { label: 'Tulis', skill: 'write', tiers: GUIDED_TIERS },
  { label: 'Uji', skill: 'test', tiers: ['test'] },
  { label: 'Ubah', skill: 'change', tiers: ['change'] },
  { label: 'Tulis sendiri', skill: 'write', tiers: ['prehard', 'hard'] },
];

export type SyntaxKind = 'kw' | 'fn' | 'str' | 'num' | 'op' | 'punc' | 'var' | 'cm';

export interface CodeSpanPart {
  kind: 'code';
  syn: SyntaxKind;
  text: string;
}

export interface BlankSlotPart {
  kind: 'blank';
  blankIndex: number;
  // No size/width hint on purpose: every empty slot renders identically so its size never leaks the answer length.
}

export type CodeLinePart = CodeSpanPart | BlankSlotPart;

export interface TraceFrame {
  stepLabel: string;
  /** Values AFTER this step ran. Keep the same names across frames so the quiz can ask about them. */
  variables: Record<string, string | number | boolean>;
  note: string;
  /** Array or characters being processed, drawn as a row of boxes. */
  array?: (string | number)[];
  /** Pointer name -> index into `array`, drawn under the boxes. */
  pointers?: Record<string, number>;
}

export interface GuidedBlank {
  question: string;
  answer: string;
  /** Exactly TIER_CONFIG[tier].optionCount entries: the answer + distractors that each have a wrongHint. */
  options: string[];
  wrongHints: Record<string, string>;
}

export interface GuidedStage {
  mission: string;
  lines: CodeLinePart[][];
  blanks: GuidedBlank[];
  trace: TraceFrame[];
}

export interface AtomicStep {
  prompt: string;
  /** Core tokens (accepted + meaningful distractors); padded from stage.pool to the deck size by buildOptions(). */
  options: string[];
  /** Maps accepted token -> next StepId (or null when the body is complete) */
  accept: Record<string, string | null>;
  /** Where two paths part: accepted token -> path name. */
  branchOn?: Record<string, string>;
  /** Where two paths part: path name -> the question that says in plain words which way is meant this time. */
  promptFor?: Record<string, string>;
  newlineAfter?: boolean;
  indentDelta?: number;
  wrongHints: Record<string, string>;
}

export interface PreHardStage {
  /** Decides line ends, spaces and which marks are typed automatically. */
  lang?: Lang;
  mission: string;
  headerLine: string;
  /** Empty in Python: nothing closes the function. */
  footerLine: string;
  startStep: string;
  steps: Record<string, AtomicStep>;
  /** Tokens that are wrong at EVERY step; pads decks that have only 3 core tokens. */
  pool: string[];
  /** Path name -> its run-through. The original path stays first: old saved attempts may not name it. */
  traceByBranch: Record<string, TraceFrame[]>;
}

export interface HardTestCase {
  label: string;
  args: unknown[];
  expected: unknown;
  isEdgeCase?: boolean;
}

export interface ApproachRule {
  id: string;
  label: string;
  complexity: string;
  pattern: RegExp;
  note?: string;
}

export interface StaticBestPracticeRule {
  id: string;
  pattern: RegExp;
  message: string;
  severity: 'warn' | 'bug';
}

export interface HardSampleSolution {
  name: string;
  code: string;
  expectPass: boolean;
}

export interface HardStage {
  mission: string;
  starterCode: string;
  hints: [string, string]; // [conceptHint, pseudocodeHint]
  tests: HardTestCase[];
  /** Run together with `tests`; the label is only shown when one fails, so answers cannot be hard-coded. */
  hiddenTests: HardTestCase[];
  approaches: ApproachRule[];
  bestPracticeRules: StaticBestPracticeRule[];
  samples: HardSampleSolution[];
}

/** A different problem that needs the same pattern. Served on spaced reviews, so it tests the skill, not memory. */
export interface SiblingProblem extends HardStage {
  id: string;
  title: string;
  fnName: string;
  leetcode?: LeetCodeRef;
}

export interface LeetCodeRef {
  number: number;
  slug: string;
}

/** Light data for lists and navigation; the lesson body is loaded on demand. */
export interface LessonMeta {
  id: string;
  chapter: 1 | 2 | 3;
  title: string;
  pattern: string;
  leetcode?: LeetCodeRef;
  /** What the problem asks for, in one plain sentence. */
  goal: string;
  /** Has the stages Baca, Uji and Ubah. */
  practice?: true;
  /** Languages besides JavaScript. */
  langs?: Lang[];
}

/** How a cell of a picture stands out: being looked at, part of the answer, wrong, not needed any more, or sea. */
export type Tone = 'look' | 'yes' | 'no' | 'off' | 'water';

export interface PictureRow {
  name?: string;
  /** null = still empty. All rows of a scene share the same columns. */
  cells: (string | number | null)[];
  /** Cell index -> look. */
  marks?: Record<number, Tone>;
  /** Draw the numbers (0 or more) as heights. */
  bars?: boolean;
  /** Curves above the row that join two cells: a pair that fits, or with 'no' one that does not. */
  links?: [from: number, to: number, tone?: 'no'][];
  /** Small text below each cell. */
  under?: string[];
}

export interface Scene {
  /** What happens in this picture, in everyday words. */
  say: string;
  rows: PictureRow[];
  /** One line under the picture, such as `2 + 7 = 9`. */
  sum?: string;
}

/** The problem in everyday words and pictures, before any code. The same for every language. */
export interface Intro {
  text: string;
  /** What the learner gets, and what has to come out. */
  given: string;
  wanted: string;
  /** The example the scenes draw. The last scene shows `result` in the notation of the language. */
  args: unknown[];
  result: unknown;
  scenes: Scene[];
}

/** Stage "Baca": the main Easy code with every slot filled, run on the input of `tiers.easy.trace`. */
export interface ReadTask {
  args: unknown[];
  /** Wrong results a beginner could believe: one or two wrong results; one when the answer is a boolean. */
  predict: { answer: unknown; wrong: unknown[] };
  /** Purpose of the most important variable, made with slot(). Exactly 3 options. */
  purpose: GuidedBlank;
  /** For each frame of `tiers.easy.trace`: the 1-based code lines that run in that step. */
  frameLines: number[][];
}

/** Stage "Uji": the main Challenge code with one slot answered wrongly. */
export interface TestTask {
  tier: GuidedTierKey;
  blank: number;
  /** An existing wrong option; its wrongHint is the explanation. */
  option: string;
  /** 3; exactly one has got ≠ expected. */
  inputs: { args: unknown[]; got: unknown; expected: unknown }[];
}

export interface ChangeEdit {
  /** 1-based line of the main Challenge code. */
  line: number;
  /** The whole new line without indentation. */
  answer: string;
  /** Exactly 2 wrong whole lines, each explained. */
  wrongHints: Record<string, string>;
}

/** Stage "Ubah". `edits: []` = nothing has to change. */
export interface ChangeTask {
  request: string;
  /** At least 3, results AFTER the change; tests[0] is shown as the example. */
  tests: { args: unknown[]; expected: unknown }[];
  /** 0–3 */
  edits: ChangeEdit[];
  /** At least 2 tempting wrong lines, explained. */
  lineHints: Record<number, string>;
  /** Lines that could work too: information, never a mistake. */
  alsoOk?: Record<number, string>;
  /** Shown when the learner stops too early; required when edits.length > 0. */
  missed?: string;
  /** Shown when the task is done. */
  why: string;
}

export interface Practice {
  read: ReadTask;
  test: [TestTask, TestTask];
  change: [ChangeTask, ChangeTask];
}

export interface AlgorithmLesson {
  id: string;
  /** Set by loadLesson(). */
  lang?: Lang;
  /** Set by loadLesson(). */
  intro?: Intro;
  /** 1–3 things that look like another language here but mean something else. */
  langNotes?: string[];
  fnName: string;
  tiers: {
    easy: GuidedStage;
    medium: GuidedStage;
    advanced: GuidedStage;
    challenge: GuidedStage;
    prehard: PreHardStage;
    hard: HardStage;
  };
  /** A second solution of the same problem, rotated in when a tier is repeated. */
  altTiers: Record<'medium' | 'advanced' | 'challenge', GuidedStage[]>;
  siblings: SiblingProblem[];
  practice?: Practice;
}

/** Variants of a slot-fill tier: the main stage first, then each alt. */
export function guidedVariants(lesson: AlgorithmLesson, tier: GuidedTierKey): GuidedStage[] {
  return [lesson.tiers[tier], ...(tier === 'easy' ? [] : lesson.altTiers[tier])];
}
