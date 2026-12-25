import { createHash } from 'node:crypto';
import { createReadStream, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const pyodide = fileURLToPath(new URL('./node_modules/pyodide/', import.meta.url));
const { version } = JSON.parse(readFileSync(`${pyodide}package.json`, 'utf8')) as { version: string };
/** The version is in the address, because browsers keep everything under /assets/ for a year. */
const PYODIDE = `/assets/pyodide-${version}/`;
/** Address -> file in the package. The library must not be called .zip: download managers take it away from the page. */
const PYODIDE_FILES: Record<string, string> = {
  'pyodide.mjs': 'pyodide.mjs',
  'pyodide.asm.js': 'pyodide.asm.js',
  'pyodide.asm.wasm': 'pyodide.asm.wasm',
  'pyodide-lock.json': 'pyodide-lock.json',
  'python_stdlib.data': 'python_stdlib.zip',
};
/** The large ones also come packed, so a broken download can go on where it stopped, see useInstall.ts. Not .gz: download managers again. */
const PACKED = ['pyodide.asm.wasm', 'python_stdlib.data'];
const TYPES: Record<string, string> = { mjs: 'text/javascript', js: 'text/javascript', wasm: 'application/wasm', json: 'application/json' };

/** Serves Python from our own address, untouched by the bundler. */
const pythonFiles = (): Plugin => ({
  name: 'python-files',
  configureServer(server) {
    server.middlewares.use(PYODIDE, (req, res, next) => {
      const asked = req.url?.split('?')[0].slice(1) ?? '';
      const name = asked.replace(/\.packed$/, '');
      if (!Object.hasOwn(PYODIDE_FILES, name)) return next();
      if (name !== asked) return void res.end(gzipSync(readFileSync(pyodide + PYODIDE_FILES[name])));
      res.setHeader('content-type', TYPES[name.split('.').at(-1)!] ?? 'application/octet-stream');
      createReadStream(pyodide + PYODIDE_FILES[name]).pipe(res);
    });
  },
  generateBundle() {
    for (const [name, file] of Object.entries(PYODIDE_FILES))
      this.emitFile({ type: 'asset', fileName: PYODIDE.slice(1) + name, source: readFileSync(pyodide + file) });
    for (const name of PACKED)
      this.emitFile({ type: 'asset', fileName: `${PYODIDE.slice(1)}${name}.packed`, source: gzipSync(readFileSync(pyodide + PYODIDE_FILES[name]), { level: 9 }) });
  },
});

const theme = readFileSync(fileURLToPath(new URL('./public/theme.js', import.meta.url)), 'utf8');
const THEME = `assets/theme-${createHash('sha256').update(theme).digest('hex').slice(0, 8)}.js`;

/**
 * The opening screen and the colour of the page show as soon as the HTML is there:
 * - the styles of the app are only fetched ahead, because as a stylesheet they would hold up the first picture, in Safari
 *   wherever they stand in the page. main.tsx puts them to use before it starts the app;
 * - theme.js, which has to run first, gets an address under /assets/, so later visits have it at hand.
 */
const firstPaint = (): Plugin => ({
  name: 'first-paint',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: THEME, source: theme });
  },
  transformIndexHtml: {
    order: 'post',
    handler: (html) => html.replace('<link rel="stylesheet"', '<link rel="preload" as="style"').replace('/theme.js', `/${THEME}`),
  },
});

export default defineConfig({
  plugins: [react(), tailwindcss(), pythonFiles(), firstPaint()],
  define: { __PYODIDE__: JSON.stringify(PYODIDE) },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Browsers keep the first worker file for a year, without the rules the server sends with it now. Another name replaces it.
  worker: { format: 'es', rolldownOptions: { output: { entryFileNames: 'assets/[name]-2-[hash].js' } } },
  // `vite preview` uses the same proxy.
  server: { proxy: { '/api': 'http://127.0.0.1:8091' } },
});
