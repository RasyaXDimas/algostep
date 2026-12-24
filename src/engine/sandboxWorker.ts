import { evaluateHardCodeSync, type RunnableTest } from './hardEvaluator';

interface WorkerRequest {
  userCode: string;
  fnName: string;
  tests: RunnableTest[];
}

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const { userCode, fnName, tests } = e.data;
  const result = evaluateHardCodeSync(userCode, fnName, tests);
  try {
    self.postMessage(result);
  } catch {
    // Promises and the like cannot be sent; their text can.
    self.postMessage({ ...result, results: result.results.map((r) => ({ ...r, actual: String(r.actual) })) });
  }
};

// The time limit starts here, so a slow download is not mistaken for an endless loop.
self.postMessage('ready');
