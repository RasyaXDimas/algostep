import { describe, expect, it } from 'vitest';
import { loadLesson } from '../index';
import { pathCode } from '../../../engine/atomicEngine';
import { GUIDED_TIERS, guidedVariants, type GuidedStage, type Lang, type TraceFrame } from '../../../types/curriculum';
import { CASES, getPython, withoutTypes } from './languages';

/**
 * Runs the code a trace belongs to and checks that every frame really happens, in order.
 * Only variables that exist in the code and hold a number, boolean or string are compared.
 */

type Env = Record<string, unknown>;
const PLACEHOLDER = /^[-–—]?$/;

/** Python reports its own variables, before every line and at the end. */
const RECORDER = `
import json, sys
def record(code, args):
    states, scope = [], {}
    def plain(v):
        return v if isinstance(v, (int, float, str, bool)) else [plain(x) for x in v] if isinstance(v, (list, tuple)) else 'None' if v is None else {}
    def trace(frame, event, arg):
        if len(states) > 5000:
            raise RuntimeError('loop')
        if frame.f_code.co_filename == 'kode':
            states.append({**(states[-1] if states else {}), **{k: plain(v) for k, v in frame.f_locals.items()}})
        return trace
    exec(compile(code, 'kode', 'exec'), scope)
    fn = [v for v in scope.values() if callable(v)][-1]
    sys.settrace(trace)
    try:
        fn(*json.loads(args))
    except Exception:
        pass
    finally:
        sys.settrace(None)
    return json.dumps(states)
record`;
let record: ((code: string, args: string) => string) | undefined;

/** Every state the named variables go through, with the last value kept after a variable leaves its scope. */
function run(code: string, names: string[], args: unknown[]): Env[] {
  const log = `__log({${names.map((n) => `${n}: () => ${n}`).join(', ')}});`;
  const lines = code.split('\n');
  const body = lines
    .map((line, i) => {
      const header = line.replace(/^(\s*for \([^;]*;)([^;]*)(;.*)$/, (_, a, cond, c) => `${a} (() => { ${log} return true; })() && (${cond.trim() || 'true'})${c}`);
      const open = /[;{}]\s*$/.test(line) && !/^\s*(\}\s*)?else/.test(lines[i + 1] ?? '') && i < lines.length - 1;
      return open ? `${header} ${log}` : header;
    })
    .join('\n');
  const states: Env[] = [];
  let env: Env = {};
  let steps = 0;
  const __log = (getters: Record<string, () => unknown>) => {
    if (++steps > 5000) throw new Error('loop');
    const now = { ...env };
    for (const [name, get] of Object.entries(getters)) {
      try {
        now[name] = structuredClone(get());
      } catch {
        /* not in scope here */
      }
    }
    states.push((env = now));
  };
  const fn = /function (\w+)/.exec(code)![1];
  try {
    new Function('__log', `${body}\nreturn ${fn};`)(__log)(...structuredClone(args));
  } catch {
    /* wrong guess for the arguments */
  }
  return states;
}

function firstFalseFrame(code: string, frames: TraceFrame[], args: unknown[], lang: Lang): string | null {
  const names = [...new Set(frames.flatMap((f) => Object.keys(f.variables)))].filter(
    (n) => /^[A-Za-z_$][\w$]*$/.test(n) && new RegExp(`\\b${n}\\b`).test(code),
  );
  const states = lang === 'py' ? (JSON.parse(record!(code, JSON.stringify(args))) as Env[]) : run(code, names, args);
  let from = 0;
  for (const [f, frame] of frames.entries()) {
    const wanted = Object.entries(frame.variables).filter(([n, v]) => names.includes(n) && !PLACEHOLDER.test(String(v)));
    const matches = (env: Env) =>
      wanted.every(([n, v]) => {
        if (!(n in env)) return f === 0; // the first frame may list variables that come later
        const real = env[n];
        if (Array.isArray(real) && String(v).startsWith('[')) return text(JSON.stringify(real)) === text(v);
        if (real !== null && typeof real === 'object') return true; // Map or Set, shown as free text
        return text(real) === text(v);
      });
    const at = states.findIndex((env, i) => i >= from && matches(env));
    if (at === -1) return `frame ${f} "${frame.stepLabel}" ${JSON.stringify(frame.variables)} never happens for input ${JSON.stringify(args)}`;
    from = at;
  }
  return null;
}

const text = (v: unknown) => String(v).replace(/["'\s]/g, '');

/** The input is not part of the trace, so try what the first frame shows. */
function guesses(param: string, frames: TraceFrame[]): unknown[] {
  const out: unknown[] = [];
  for (const frame of frames.slice(0, 2)) {
    const shown = frame.variables[param];
    if (shown !== undefined) {
      out.push(shown);
      if (typeof shown === 'string') {
        out.push(shown.replace(/^["']|["']$/g, ''));
        try {
          out.push(JSON.parse(shown.replace(/'/g, '"')));
        } catch {
          /* plain text */
        }
      }
    }
    if (frame.array) out.push(frame.array, frame.array.join(''));
  }
  return out;
}

function check(source: string, frames: TraceFrame[], lang: Lang): string | null {
  const code = lang === 'ts' ? withoutTypes(source) : source;
  const params = /\(([^)]*)\)/.exec(code)![1].split(',').map((p) => p.trim());
  const lists = params.map((p) => guesses(p, frames));
  const missing = params.filter((_, i) => lists[i].length === 0);
  if (missing.length > 0) return `the first frame must show the input: ${missing.join(', ')} (as a variable, or as \`array\`)`;
  const combos = lists.reduce<unknown[][]>((acc, list) => acc.flatMap((a) => list.map((v) => [...a, v])), [[]]);
  const results = combos.map((args) => firstFalseFrame(code, frames, args, lang));
  // Report the guess that got furthest; the others used the wrong input.
  return results.includes(null) ? null : results.sort((a, b) => parseInt(b!.slice(6)) - parseInt(a!.slice(6)))[0];
}

const guidedCode = (stage: GuidedStage) =>
  stage.lines.map((l) => l.map((p) => (p.kind === 'code' ? p.text : stage.blanks[p.blankIndex].answer)).join('')).join('\n');

describe('traces show what the code really does', () => {
  it.each(CASES)('%s %s', { timeout: 60_000 }, async (id, lang) => {
    const lesson = await loadLesson(id, lang);
    if (lang === 'py') record ??= (await getPython()).runPython(RECORDER);
    const problems: string[] = [];
    for (const tier of GUIDED_TIERS) {
      guidedVariants(lesson, tier).forEach((stage, i) => {
        const wrong = check(guidedCode(stage), stage.trace, lang);
        if (wrong) problems.push(`${tier}#${i}: ${wrong}`);
      });
    }
    for (const [branch, trace] of Object.entries(lesson.tiers.prehard.traceByBranch)) {
      const wrong = check(pathCode(lesson.tiers.prehard, branch), trace, lang);
      if (wrong) problems.push(`prehard ${branch}: ${wrong}`);
    }
    expect(problems).toEqual([]);
  });
});
