import { loadPyodide } from 'pyodide';
import ts from 'typescript-browser';
import { evaluateHardCodeSync } from '../../../engine/hardEvaluator';
import { pythonEvaluator } from '../../../engine/python';
import type { Evaluate } from '../../../engine/serve';
import { tsEvaluator } from '../../../engine/typescript';
import type { Lang } from '../../../types/curriculum';
import { LESSONS } from '../index';

/** Every lesson in every language it has. */
export const CASES = LESSONS.flatMap((l) => (['js', ...(l.langs ?? [])] as Lang[]).map((lang): [id: string, lang: Lang] => [l.id, lang]));

const loaded = new Map<Lang, Promise<Evaluate>>();
let python: ReturnType<typeof loadPyodide> | undefined;
export const getPython = () => (python ??= loadPyodide());

/** The engine the learner uses, without the worker around it. */
export function engineOf(lang: Lang): Promise<Evaluate> {
  let engine = loaded.get(lang);
  if (!engine) {
    engine = lang === 'js' ? Promise.resolve(evaluateHardCodeSync) : lang === 'ts' ? Promise.resolve(tsEvaluator(ts)) : getPython().then(pythonEvaluator);
    loaded.set(lang, engine);
  }
  return engine;
}

/** TypeScript as the JavaScript that runs. */
export const withoutTypes = (code: string) => ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2023 } }).outputText.trimEnd();
