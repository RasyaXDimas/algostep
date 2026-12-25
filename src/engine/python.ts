import type { PyodideInterface } from 'pyodide';
import type { TestCaseResult } from './hardEvaluator';
import type { Evaluate } from './serve';

/**
 * Runs in Python itself, so results keep their Python look and equality. Arguments and answers travel as JSON text:
 * on iOS 18 numbers handed over directly are reported to change (pyodide #6651).
 */
const RUNNER = String.raw`
import json, sys

class Stop(BaseException):
    pass

def guarded(call, limit=200000):
    steps = 0
    def trace(frame, event, arg):
        nonlocal steps
        steps += 1
        if steps > limit:
            raise Stop()
        return trace
    sys.settrace(trace)
    try:
        return call()
    finally:
        sys.settrace(None)

def same(got, want):
    if isinstance(want, list):
        return isinstance(got, (list, tuple)) and len(got) == len(want) and all(map(same, got, want))
    if want is None or isinstance(want, bool) or isinstance(got, bool):
        return got is want
    return isinstance(got, str if isinstance(want, str) else (int, float)) and got == want

def reason(error):
    if isinstance(error, SyntaxError):
        text, line = error.msg, error.lineno
    else:
        text, line, at = str(error), None, error.__traceback__
        while at:
            if at.tb_frame.f_code.co_filename == 'kode':
                line = at.tb_lineno
            at = at.tb_next
    return type(error).__name__ + (': ' + text if text else '') + (f' (baris {line})' if line else '')

def advice(got, want):
    if got is None and want is not None:
        return 'Fungsimu tidak mengembalikan apa-apa. Apakah ${'`return`'}-nya sudah ada?'
    if callable(got):
        return 'Hasilnya masih berupa fungsi, mungkin kurang ${'`()`'}.'
    if isinstance(want, list) and not isinstance(got, (list, tuple, str, set, dict)) and hasattr(got, '__iter__'):
        return 'Hasilnya belum berupa list. Bungkus dengan ${'`list(…)`'}.'
    return None

def run(code, name, tests):
    scope = {'__name__': 'kode'}
    try:
        guarded(lambda: exec(compile(code, 'kode', 'exec'), scope))
    except Stop:
        return json.dumps({'loop': True})
    except BaseException as error:
        return json.dumps({'error': reason(error)})
    if not callable(scope.get(name)):
        return json.dumps({'missing': True})
    results = []
    for args, want in json.loads(tests):
        def once():
            got = scope[name](*args)
            text = repr(got)
            return same(got, want), text if len(text) < 400 else text[:400] + '…', None, advice(got, want)
        try:
            results.append(guarded(once))
        except Stop:
            results.append((False, None, '__INFINITE_LOOP__', None))
        except BaseException as error:
            results.append((False, None, reason(error), None))
    return json.dumps({'results': results})
`;

interface Reply {
  error?: string;
  missing?: true;
  loop?: true;
  results?: [passed: boolean, shown: string | null, error: string | null, tip: string | null][];
}

export function pythonEvaluator(py: PyodideInterface): Evaluate {
  const scope = py.globals.get('dict')();
  py.runPython(RUNNER, { globals: scope });
  const run = scope.get('run') as (code: string, name: string, tests: string) => string;
  return (userCode, fnName, tests) => {
    const reply = JSON.parse(run(userCode, fnName, JSON.stringify(tests.map((t) => [t.args, t.expected])))) as Reply;
    const results = (reply.results ?? []).map(
      ([passed, shown, error, tip], i): TestCaseResult => ({
        label: tests[i].label,
        expected: tests[i].expected,
        actual: undefined,
        shown: shown ?? undefined,
        tip: (!passed && tip) || undefined,
        passed,
        error,
        isEdgeCase: tests[i].isEdgeCase,
        hidden: tests[i].hidden,
      }),
    );
    const passCount = results.filter((r) => r.passed).length;
    return {
      compileError: reply.error ?? null,
      missingFunction: reply.missing === true,
      infiniteLoopDetected: reply.loop === true || results.some((r) => r.error === '__INFINITE_LOOP__'),
      allPassed: results.length > 0 && passCount === results.length,
      passCount,
      results,
    };
  };
}
