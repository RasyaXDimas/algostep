import { evaluateHardCodeSync, type HardEvaluationResult, type RunnableTest } from './hardEvaluator';

const NOTHING_RAN: HardEvaluationResult = {
  compileError: null,
  missingFunction: false,
  infiniteLoopDetected: false,
  allPassed: false,
  passCount: 0,
  results: [],
};

export function runHardCodeSandboxed(
  userCode: string,
  fnName: string,
  tests: RunnableTest[],
  timeoutMs = 1500
): Promise<HardEvaluationResult> {
  if (typeof Worker === 'undefined') {
    return Promise.resolve(evaluateHardCodeSync(userCode, fnName, tests));
  }

  return new Promise((resolve) => {
    const worker = new Worker(new URL('./sandboxWorker.ts', import.meta.url), {
      type: 'module',
    });
    let timer: number | undefined;
    const finish = (result: HardEvaluationResult) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };

    worker.onmessage = (event: MessageEvent<HardEvaluationResult | 'ready'>) => {
      if (event.data !== 'ready') return finish(event.data);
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
        timeoutMs
      );
      worker.postMessage({ userCode, fnName, tests });
    };

    // Before "ready" the file did not load; after it, the learner's code broke the worker.
    worker.onerror = (err) =>
      finish(timer === undefined ? { ...NOTHING_RAN, loadFailed: true } : { ...NOTHING_RAN, compileError: err.message || 'error tidak dikenal' });
  });
}
