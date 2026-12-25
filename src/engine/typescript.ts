import type TS from 'typescript-browser';
import { evaluateHardCodeSync } from './hardEvaluator';
import type { Evaluate } from './serve';

const files = import.meta.glob<string>(
  ['/node_modules/typescript-browser/lib/lib.{es5,es2015,es2016,es2017,es2018,es2019,es2020,es2021,es2022,es2023,decorators}*.d.ts', '!**/*.full.d.ts'],
  { query: '?raw', import: 'default', eager: true },
);

/** The most frequent mistakes in Indonesian; `$1`, `$2` are the quoted parts of the message. Others stay in English. */
const SAID: Record<number, string> = {
  1005: 'Di sini seharusnya ada $1.',
  2304: '$1 belum dibuat. Periksa ejaannya.',
  2322: 'Nilai bertipe $1 tidak bisa disimpan di tempat bertipe $2.',
  2339: 'Tipe $2 tidak punya $1.',
  2345: 'Yang diberikan bertipe $1, padahal yang diminta $2.',
  2355: 'Fungsi ini menjanjikan sebuah hasil, tetapi tidak ada return.',
  2366: 'Ada jalan yang berakhir tanpa return, padahal fungsi ini menjanjikan sebuah hasil.',
  2532: 'Nilai ini mungkin undefined. Pastikan dulu nilainya ada.',
  2552: '$1 belum dibuat. Mungkin maksudmu $2?',
  2588: '$1 dibuat dengan const, jadi tidak bisa diisi ulang.',
  7005: 'Tuliskan tipe untuk $1.',
  7006: 'Tuliskan tipe untuk parameter $1.',
  7034: 'Tuliskan tipe untuk $1.',
  7053: 'Tipe $2 belum tentu punya kunci itu. Tuliskan tipe kuncinya, misalnya Record<string, string>.',
  18048: '$1 mungkin undefined. Pastikan dulu nilainya ada.',
};

/** Checks the types strictly, then runs the code as JavaScript with the same guards. */
export function tsEvaluator(ts: typeof TS): Evaluate {
  const target = ts.ScriptTarget.ES2023;
  const options: TS.CompilerOptions = { target, lib: ['lib.es2023.d.ts'], strict: true, types: [] };
  const source = (name: string, text: string) => ts.createSourceFile(name, text, target);
  const known = new Map(Object.entries(files).map(([path, text]) => [path.split('/').at(-1)!, source(path.split('/').at(-1)!, text)]));
  known.set('env.d.ts', source('env.d.ts', 'declare var console: { log(...values: unknown[]): void };'));
  const base = (name: string) => name.split('/').at(-1)!;

  const compile = (code: string) => {
    let js = '';
    const file = source('kode.ts', code);
    const program = ts.createProgram(['env.d.ts', 'kode.ts'], options, {
      getSourceFile: (name) => (name === 'kode.ts' ? file : known.get(base(name))),
      getDefaultLibFileName: () => 'lib.es2023.d.ts',
      getDefaultLibLocation: () => '',
      writeFile: (_, text) => (js = text),
      getCurrentDirectory: () => '',
      getCanonicalFileName: (name) => name,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n',
      fileExists: (name) => name === 'kode.ts' || known.has(base(name)),
      readFile: () => undefined,
    });
    const mistakes = ts.getPreEmitDiagnostics(program);
    program.emit();
    return { js, mistakes };
  };

  const explain = ({ code, file, start, messageText }: TS.Diagnostic) => {
    const english = ts.flattenDiagnosticMessageText(messageText, ' ');
    const parts = [...english.matchAll(/'((?:[^']|'(?=\w))*)'/g)].map((m) => m[1]);
    const text = SAID[code]?.replace(/\$(\d)/g, (_, n) => parts[Number(n) - 1] ?? '…') ?? english;
    return `${file && start !== undefined ? `Baris ${file.getLineAndCharacterOfPosition(start).line + 1}: ` : ''}${text}`;
  };

  return (userCode, fnName, tests) => {
    const { js, mistakes } = compile(userCode);
    if (mistakes.length === 0) return evaluateHardCodeSync(js, fnName, tests);
    const more = mistakes.length > 1 ? ` (dan ${mistakes.length - 1} kesalahan lain)` : '';
    return { compileError: explain(mistakes[0]) + more, missingFunction: false, infiniteLoopDetected: false, allPassed: false, passCount: 0, results: [] };
  };
}
