import { classifyToken } from '../../engine/atomicEngine';
import type { AtomicStep, CodeLinePart, GuidedBlank, GuidedStage } from '../../types/curriculum';

/**
 * Turns plain code into highlighted lines. `{{0}}`, `{{1}}`… mark the blanks.
 * codeLines(`function f(n) {\n  let total = {{0}};\n}`)
 */
export function codeLines(template: string): CodeLinePart[][] {
  const TOKEN = /\{\{(\d+)\}\}|\/\/.*|'[^']*'|"[^"]*"|\d+|[A-Za-z_$][\w$]*|\s+|[(){}[\];,.:]|[^\s\w(){}[\];,.:'"]+/g;
  return template.split('\n').map((line) =>
    [...line.matchAll(TOKEN)].map((m): CodeLinePart => {
      if (m[1] !== undefined) return { kind: 'blank', blankIndex: Number(m[1]) };
      const text = m[0];
      const callee = /^[A-Za-z_$]/.test(text) && line[m.index + text.length] === '(';
      const syn = text.startsWith('//') ? 'cm' : classifyToken(text);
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
    ...chain(rest, newPath, depth),
  };
}
