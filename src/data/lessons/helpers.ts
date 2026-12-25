import { classifyToken, OUT } from '../../engine/atomicEngine';
import type { AtomicStep, CodeLinePart, GuidedBlank, GuidedStage, Lang } from '../../types/curriculum';

/**
 * Turns plain code into highlighted lines. `{{0}}`, `{{1}}`… mark the blanks.
 * codeLines(`function f(n) {\n  let total = {{0}};\n}`)
 */
export function codeLines(template: string, lang: Lang = 'js'): CodeLinePart[][] {
  // The first part differs: `//` divides in Python.
  const TOKEN = lang === 'py'
    ? /\{\{(\d+)\}\}|#.*|'[^']*'|"[^"]*"|\d+|[A-Za-z_$][\w$]*|\s+|[(){}[\];,.:]|[^\s\w(){}[\];,.:'"]+/g
    : /\{\{(\d+)\}\}|\/\/.*|'[^']*'|"[^"]*"|\d+|[A-Za-z_$][\w$]*|\s+|[(){}[\];,.:]|[^\s\w(){}[\];,.:'"]+/g;
  return template.split('\n').map((line) =>
    [...line.matchAll(TOKEN)].map((m): CodeLinePart => {
      if (m[1] !== undefined) return { kind: 'blank', blankIndex: Number(m[1]) };
      const text = m[0];
      const callee = /^[A-Za-z_$]/.test(text) && line[m.index + text.length] === '(';
      const syn = text.startsWith(lang === 'py' ? '#' : '//') ? 'cm' : classifyToken(text, lang);
      return { kind: 'code', syn: callee && syn === 'var' ? 'fn' : syn, text };
    }),
  );
}

/** A blank whose options are the answer plus every key of `wrongHints`. */
export const slot = (
  question: string,
  answer: string,
  wrongHints: Record<string, string>,
): GuidedBlank => ({ question, answer, options: [answer, ...Object.keys(wrongHints)], wrongHints });

/** The stage's code with every slot answered; `override` puts one (wrong) option in one slot. One line per `stage.lines` entry. */
export function stageCode(stage: GuidedStage, override?: { blank: number; option: string }): string {
  const fill = (i: number) => (i === override?.blank ? override.option : stage.blanks[i].answer);
  return stage.lines.map((parts) => parts.map((p) => (p.kind === 'code' ? p.text : fill(p.blankIndex))).join('')).join('\n');
}

/** One Pre-Hard token. Punctuation can be a bare string; its prompt and hints are filled in. */
export type Link = string | [token: string, prompt: string, wrongHints: Record<string, string>];

const PUNCTUATION: Record<string, [prompt: string, wrongHints: Record<string, string>]> = {
  ';': ['Akhiri statement.', { ',': 'Statement diakhiri `;`, bukan `,`.', ')': 'Tidak ada `(` yang perlu ditutup.', ':': '`:` bukan akhir statement.' }],
  '(': ['Buka kurung.', { '{': 'Di sini dipakai kurung biasa.', '[': '`[` untuk array atau indeks.', '<': '`<` adalah pembanding, bukan kurung.' }],
  ')': ['Tutup kurung.', { ']': 'Pasangan `(` adalah `)`.', '}': '`}` menutup blok, bukan kurung.', ';': 'Tutup dulu kurungnya.' }],
  '[': ['Buka kurung siku.', { '(': 'Array dan indeks memakai `[`.', '{': '`{` membuka blok atau object.', '<': '`<` adalah pembanding.' }],
  ']': ['Tutup kurung siku.', { ')': 'Pasangan `[` adalah `]`.', '}': '`}` menutup blok.', ';': 'Tutup dulu kurung sikunya.' }],
  '{': ['Buka blok.', { ';': '`;` di sini membuat blok kosong.', '(': 'Blok memakai `{`.', '[': '`[` untuk array.' }],
  '}': ['Tutup blok.', { ')': 'Blok ditutup dengan `}`.', ']': 'Blok ditutup dengan `}`.', ';': 'Statement sudah selesai, sekarang tutup bloknya.' }],
  '.': ['Akses method atau properti.', { ',': '`,` memisahkan argumen.', ':': 'Properti diakses dengan titik.', ';': 'Statement belum selesai.' }],
  ',': ['Pisahkan dengan koma.', { ';': '`;` mengakhiri statement.', '.': '`.` mengakses properti.', ':': 'Pemisahnya koma.' }],
};

/**
 * Builds a single-path Pre-Hard graph. Step ids are s1, s2, …; line breaks and indentation follow the tokens.
 * `depth`: how many brackets are already open before the first token.
 */
export function chain(links: Link[], prefix = 's', depth = 0): Record<string, AtomicStep> {
  const tokens = links.map((l) => (typeof l === 'string' ? l : l[0]));
  return Object.fromEntries(
    links.map((link, i) => {
      const token = tokens[i];
      const next = tokens[i + 1];
      const known = typeof link === 'string' ? PUNCTUATION[link] : undefined;
      if (typeof link === 'string' && !known) throw new Error(`Token "${link}" butuh prompt dan wrongHints`);
      const [prompt, wrongHints] = known ?? [link[1], link[2] as Record<string, string>];

      if (token === '(' || token === '[') depth++;
      if (token === ')' || token === ']') depth--;
      const breaks = next !== undefined && depth === 0 && (token === '{' || token === ';' || (token === '}' && next !== 'else'));
      const indentDelta = (token === '{' ? 1 : 0) - (next === '}' ? 1 : 0);

      const step: AtomicStep = {
        prompt,
        options: [token, ...Object.keys(wrongHints)],
        accept: { [token]: next === undefined ? null : `${prefix}${i + 2}` },
        wrongHints,
        ...(breaks && { newlineAfter: true, indentDelta }),
      };
      return [`${prefix}${i + 1}`, step];
    }),
  );
}

const PY_PUNCTUATION: typeof PUNCTUATION = {
  '(': ['Buka kurung.', { '{': 'Di sini dipakai kurung biasa.', '[': '`[` untuk list atau posisi.', '<': '`<` adalah pembanding, bukan kurung.' }],
  ')': ['Tutup kurung.', { ']': 'Pasangan `(` adalah `)`.', '}': '`}` menutup dict atau set.', ':': 'Tutup dulu kurungnya.' }],
  '[': ['Buka kurung siku.', { '(': 'List dan posisi memakai `[`.', '{': '`{` membuka dict atau set.', '<': '`<` adalah pembanding.' }],
  ']': ['Tutup kurung siku.', { ')': 'Pasangan `[` adalah `]`.', '}': '`}` menutup dict atau set.', ':': 'Tutup dulu kurung sikunya.' }],
  '.': ['Pakai method miliknya.', { ',': '`,` memisahkan nilai.', ':': '`:` membuka blok.', '=': '`=` mengisi nilai.' }],
  ',': ['Pisahkan dengan apa?', { ';': 'Pemisahnya koma.', '.': '`.` mengakses method.', ':': 'Pemisahnya koma.' }],
  ':': ['Baris ini membuka blok. Akhiri dengan apa?', { ';': 'Python tidak memakai `;`.', '{': 'Di Python blok ditandai indentasi, bukan `{`.', '=': '`=` mengisi nilai.' }],
};

/** Ends a line that does not open a block. */
export const NL = '\n';

/**
 * chain() for Python. A `:` outside brackets ends the line and opens a block, NL ends any other line, and the token
 * OUT leaves a block. Leaving is a choice: nothing on screen says when it is time.
 */
export function pyChain(links: Link[], prefix = 's', depth = 0): Record<string, AtomicStep> {
  const steps: AtomicStep[] = [];
  links.forEach((link, i) => {
    if (link === NL) {
      steps.at(-1)!.newlineAfter = true;
      return;
    }
    const known = typeof link === 'string' ? PY_PUNCTUATION[link] : undefined;
    if (typeof link === 'string' && !known) throw new Error(`Token "${link}" butuh prompt dan wrongHints`);
    const token = typeof link === 'string' ? link : link[0];
    const [prompt, wrongHints] = known ?? [link[1], link[2] as Record<string, string>];
    if (token === '(' || token === '[') depth++;
    if (token === ')' || token === ']') depth--;
    const last = links.slice(i + 1).every((l) => l === NL);
    steps.push({
      prompt,
      options: [token, ...Object.keys(wrongHints)],
      accept: { [token]: last ? null : `${prefix}${steps.length + 2}` },
      wrongHints,
      ...(token === ':' && depth === 0 && { newlineAfter: true, indentDelta: 1 }),
    });
  });
  return Object.fromEntries(steps.map((step, i) => [`${prefix}${i + 1}`, step]));
}

/** The token that leaves a block, as a Pre-Hard step. */
export const leave = (prompt: string, wrongHints: Record<string, string>): Link => [OUT, prompt, wrongHints];

/**
 * Adds a second path to a finished single-path graph. Both share every step before `at`.
 * `prompts`: path name -> question at the parting step, the original path first.
 * `token`: what the new path types there; `rest`: everything after it.
 * `wrongHints`: the two wrong tokens left at the parting step, wrong for both paths.
 */
export function addPath(
  steps: Record<string, AtomicStep>,
  at: string,
  prompts: Record<string, string>,
  token: string,
  wrongHints: Record<string, string>,
  rest: Link[],
  /** chain, or pyChain for Python. */
  make = chain,
): Record<string, AtomicStep> {
  const [oldPath, newPath] = Object.keys(prompts);
  const tokenOf = (id: string) => Object.keys(steps[id].accept)[0];
  if (/^[;{}]$/.test(token) || steps[at].newlineAfter) throw new Error('Kedua jalur tidak bisa berpisah di akhir baris');

  // The paths may part inside a loop header, where `;` does not end the line.
  let depth = 0;
  for (let id = Object.keys(steps)[0]; id !== at; id = steps[id].accept[tokenOf(id)]!) {
    if (/^[([]$/.test(tokenOf(id))) depth++;
    if (/^[)\]]$/.test(tokenOf(id))) depth--;
  }

  const old = tokenOf(at);
  return {
    ...steps,
    [at]: {
      prompt: prompts[oldPath],
      promptFor: prompts,
      options: [old, token, ...Object.keys(wrongHints)],
      accept: { [old]: steps[at].accept[old], [token]: `${newPath}1` },
      branchOn: { [old]: oldPath, [token]: newPath },
      wrongHints,
    },
    ...make(rest, newPath, depth),
  };
}

/**
 * A JavaScript stage with types added. `swap` replaces code in the lines or in an answer; `{{name}}` in it becomes a new
 * slot, taken from `extra`. A slot whose answer changes needs its whole new text in `slots`, under the old answer.
 */
export function typed(
  stage: GuidedStage,
  swap: Record<string, string>,
  extra: Record<string, GuidedBlank> = {},
  slots: Record<string, GuidedBlank> = {},
): GuidedStage {
  let code = stage.lines.map((parts) => parts.map((p) => (p.kind === 'code' ? p.text : `{{${p.blankIndex}}}`)).join('')).join('\n');
  for (const [from, to] of Object.entries(swap)) {
    if (!code.includes(from)) throw new Error(`"${from}" tidak ada di kode`);
    code = code.replace(from, to);
  }
  for (const answer of Object.keys(slots)) if (!stage.blanks.some((b) => b.answer === answer)) throw new Error(`Tidak ada slot "${answer}"`);
  const blanks: GuidedBlank[] = [];
  const template = code.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    const old = stage.blanks[Number(name)];
    const blank = extra[name] ?? slots[old?.answer] ?? old;
    if (!blank) throw new Error(`Slot "${name}" belum dibuat`);
    return `{{${blanks.push(blank) - 1}}}`;
  });
  return { ...stage, lines: codeLines(template, 'ts'), blanks };
}

/** Where the slots of a JavaScript stage are after typed(). */
export const slotOf = (stage: GuidedStage, answer: string): number => {
  const at = stage.blanks.findIndex((b) => b.answer === answer);
  if (at < 0) throw new Error(`Tidak ada slot "${answer}"`);
  return at;
};

type Problem = { starterCode: string; samples: { name: string; code: string; expectPass: boolean }[] };

/** Adds types to a problem's starter code and sample solutions. A sample keeps the parts of `swap` it does not contain. */
export function typedProblem<T extends Problem>(problem: T, swap: Record<string, string>): T {
  const add = (code: string) => Object.entries(swap).reduce((text, [from, to]) => text.replace(from, to), code);
  return { ...problem, starterCode: add(problem.starterCode), samples: problem.samples.map((s) => ({ ...s, code: add(s.code) })) };
}

/** One Pre-Hard step that gives a name, with the type behind every option: a type behind the answer alone would give it away. */
export const typedName = (steps: Record<string, AtomicStep>, id: string, type: string): Record<string, AtomicStep> =>
  retoken({ [id]: steps[id] }, Object.fromEntries(steps[id].options.map((name) => [name, `${name}: ${type}`])));

/** Pre-Hard steps with other token texts, for example a name with its type. */
export function retoken(steps: Record<string, AtomicStep>, swap: Record<string, string>): Record<string, AtomicStep> {
  const of = (token: string) => swap[token] ?? token;
  const keys = <V>(map: Record<string, V>) => Object.fromEntries(Object.entries(map).map(([token, v]) => [of(token), v]));
  return Object.fromEntries(
    Object.entries(steps).map(([id, step]) => [
      id,
      { ...step, options: step.options.map(of), accept: keys(step.accept), wrongHints: keys(step.wrongHints), ...(step.branchOn && { branchOn: keys(step.branchOn) }) },
    ]),
  );
}
