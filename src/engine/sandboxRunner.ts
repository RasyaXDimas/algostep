import type { Lang } from '../types/curriculum';
import { evaluateHardCodeSync, type HardEvaluationResult, type RunnableTest } from './hardEvaluator';
import type { WorkerRequest } from './serve';

const NOTHING_RAN: HardEvaluationResult = {
  compileError: null,
  missingFunction: false,
  infiniteLoopDetected: false,
  allPassed: false,
  passCount: 0,
  results: [],
};

// Vite only finds a worker when its address is written out like this.
const OPEN: Record<Lang, () => Worker> = {
  js: () => new Worker(new URL('./sandboxWorker.ts', import.meta.url), { type: 'module' }),
  py: () => new Worker(new URL('./pythonWorker.ts', import.meta.url), { type: 'module' }),
  ts: () => new Worker(new URL('./typescriptWorker.ts', import.meta.url), { type: 'module' }),
};
const LIMIT_MS: Record<Lang, number> = { js: 1500, py: 3000, ts: 3000 };

interface Engine {
  worker: Worker;
  /** false = its files did not load. */
  ready: Promise<boolean>;
}

/** Python and TypeScript are slow to start, so they stay open between two runs. */
const open = new Map<Lang, Engine>();

function start(lang: Lang): Engine {
  const worker = OPEN[lang]();
  const ready = new Promise<boolean>((resolve) => {
    worker.onmessage = (event: MessageEvent<string>) => resolve(event.data === 'ready');
    worker.onerror = () => resolve(false);
  });
  return { worker, ready };
}

function engineFor(lang: Lang): Engine {
  const engine = open.get(lang) ?? start(lang);
  if (lang !== 'js') open.set(lang, engine);
  return engine;
}

export function closeEngine(lang: Lang): void {
  open.get(lang)?.worker.terminate();
  open.delete(lang);
}

/** Starts the language ahead of the first run. Resolves to false when it failed; the next run tries again. */
export async function warmUp(lang: Lang): Promise<boolean> {
  if (lang === 'js' || typeof Worker === 'undefined') return true;
  const engine = engineFor(lang);
  const ok = await engine.ready;
  if (!ok && open.get(lang) === engine) closeEngine(lang);
  return ok;
}

export async function runHardCodeSandboxed(userCode: string, fnName: string, tests: RunnableTest[], lang: Lang = 'js'): Promise<HardEvaluationResult> {
  if (typeof Worker === 'undefined') return evaluateHardCodeSync(userCode, fnName, tests);

  const { worker, ready } = engineFor(lang);
  const loaded = await ready;
  return new Promise((resolve) => {
    let timer: number | undefined;
    const finish = (result: HardEvaluationResult, alive = false) => {
      window.clearTimeout(timer);
      if (!alive || lang === 'js') {
        worker.terminate();
        open.delete(lang);
        if (!result.loadFailed) void warmUp(lang);
      }
      resolve(result);
    };
    if (!loaded) return finish({ ...NOTHING_RAN, loadFailed: true });

    worker.onmessage = (event: MessageEvent<HardEvaluationResult>) => finish(event.data, true);
    // The learner's code broke the worker.
    worker.onerror = (err) => finish({ ...NOTHING_RAN, compileError: err.message || 'error tidak dikenal' });
    timer = window.setTimeout(
      () =>
        finish({
          ...NOTHING_RAN,
          infiniteLoopDetected: true,
          results: tests.map((t) => ({
            label: t.label,
            expected: t.expected,
            actual: undefined,
            passed: false,
            error: '__INFINITE_LOOP__',
            isEdgeCase: t.isEdgeCase,
            hidden: t.hidden,
          })),
        }),
      LIMIT_MS[lang],
    );
    worker.postMessage({ userCode, fnName, tests } satisfies WorkerRequest);
  });
}
