import { pythonEvaluator } from './python';
import { serve } from './serve';

/** Folder with the files of the pinned Pyodide version, see vite.config.ts. */
declare const __PYODIDE__: string;

// The install keeps the large files in the cache storage. Without them the network is asked, as for the small ones.
const network = self.fetch;
const installed = async (input: RequestInfo | URL) => caches.match(input);
self.fetch = async (input, init) => (await installed(input).catch(() => undefined)) ?? network(input, init);

try {
  const { loadPyodide } = (await import(/* @vite-ignore */ `${__PYODIDE__}pyodide.mjs`)) as typeof import('pyodide');
  // Not .zip: download managers take that file away from the page.
  serve(pythonEvaluator(await loadPyodide({ indexURL: __PYODIDE__, stdLibURL: `${__PYODIDE__}python_stdlib.data` })));
} catch {
  self.postMessage('failed');
}
