import { pythonEvaluator } from './python';
import { serve } from './serve';

/** Folder with the files of the pinned Pyodide version, see vite.config.ts. */
declare const __PYODIDE__: string;

try {
  const { loadPyodide } = (await import(/* @vite-ignore */ `${__PYODIDE__}pyodide.mjs`)) as typeof import('pyodide');
  // Not .zip: download managers take that file away from the page.
  serve(pythonEvaluator(await loadPyodide({ indexURL: __PYODIDE__, stdLibURL: `${__PYODIDE__}python_stdlib.data` })));
} catch {
  self.postMessage('failed');
}
