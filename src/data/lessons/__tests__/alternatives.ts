import type { ChangeEdit } from '../../../types/curriculum';

/** Other full solutions, per lesson (after `py/` or `ts/` in those languages) and Ubah task. Every `alsoOk` line must appear in one. */
export const ALTERNATIVES: Record<string, Pick<ChangeEdit, 'line' | 'answer'>[][][]> = {
  'valid-parentheses': [
    [[{ line: 5, answer: "if (c in pasangan || c === '<') {" }, { line: 6, answer: "tumpukan.push(c === '<' ? '>' : pasangan[c]);" }]],
    [],
  ],
  'longest-substring': [
    [],
    [
      [{ line: 6, answer: 'while (jendela.has(str[kanan])) { return false;' }, { line: 13, answer: 'return true;' }],
      [{ line: 7, answer: 'return false;' }, { line: 13, answer: 'return true;' }],
      [{ line: 8, answer: 'return false;' }, { line: 13, answer: 'return true;' }],
      [{ line: 11, answer: 'if (kiri > 0) return false;' }, { line: 13, answer: 'return true;' }],
    ],
  ],
  'py/valid-parentheses': [
    [[{ line: 5, answer: "if c in pasangan or c == '<':" }, { line: 6, answer: "tumpukan.append('>' if c == '<' else pasangan[c])" }]],
    [],
  ],
  'py/longest-substring': [
    [],
    [
      [{ line: 7, answer: 'return False' }, { line: 11, answer: 'return True' }],
      [{ line: 8, answer: 'return False' }, { line: 11, answer: 'return True' }],
      [{ line: 10, answer: 'if kiri > 0: return False' }, { line: 11, answer: 'return True' }],
    ],
  ],
  'ts/valid-parentheses': [
    [[{ line: 5, answer: "if (c in pasangan || c === '<') {" }, { line: 6, answer: "tumpukan.push(c === '<' ? '>' : pasangan[c]);" }]],
    [],
  ],
  'ts/longest-substring': [
    [],
    [6, 7, 8, 11].map((line) => [
      { line: 1, answer: 'function substringUnik(str: string): boolean {' },
      { line, answer: `${{ 6: 'while (jendela.has(str[kanan])) { ', 11: 'if (kiri > 0) ' }[line] ?? ''}return false;` },
      { line: 13, answer: 'return true;' },
    ]),
  ],
};
