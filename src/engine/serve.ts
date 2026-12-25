import type { HardEvaluationResult, RunnableTest } from './hardEvaluator';

/** Runs the learner's code against the tests. One per language, all with the same result. */
export type Evaluate = (userCode: string, fnName: string, tests: RunnableTest[]) => HardEvaluationResult;

export interface WorkerRequest {
  userCode: string;
  fnName: string;
  tests: RunnableTest[];
}

/** Answers every message with a result. For the worker of each language, once its engine is loaded. */
export function serve(evaluate: Evaluate): void {
  self.onmessage = (e: MessageEvent<WorkerRequest>) => {
    const { userCode, fnName, tests } = e.data;
    const result = evaluate(userCode, fnName, tests);
    try {
      self.postMessage(result);
    } catch {
      // Promises and the like cannot be sent; their text can.
      self.postMessage({ ...result, results: result.results.map((r) => ({ ...r, actual: String(r.actual) })) });
    }
  };
  // The time limit starts here, so a slow download is not mistaken for an endless loop.
  self.postMessage('ready');
}
