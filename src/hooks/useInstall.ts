import { useSyncExternalStore } from 'react';
import { closeEngine, warmUp } from '@/engine/sandboxRunner';
import typescriptWorker from '@/engine/typescriptWorker?worker&url';
import type { Lang } from '@/types/curriculum';

/** Folder with the files of the pinned Pyodide version, see vite.config.ts. */
declare const __PYODIDE__: string;

/** JavaScript is part of every browser; the others are downloaded once per device. */
export type Extra = Exclude<Lang, 'js'>;

export interface Install {
  state: 'none' | 'busy' | 'failed' | 'ready';
  /** 0 to 1. At 1 while still busy, the language is being tried out. */
  done: number;
  /** Seconds to go at the speed so far; null until that can be told. */
  left: number | null;
}

interface File {
  url: string;
  /** KB over the network, and unpacked. The browser only counts the second, the learner waits for the first. */
  sent: number;
  full: number;
}

/** Only the bar and the time left use the sizes, so they may be a little off. */
export const FILES: Record<Extra, File[]> = {
  py: [
    { url: `${__PYODIDE__}pyodide.asm.wasm`, sent: 2900, full: 8445 },
    { url: `${__PYODIDE__}python_stdlib.data`, sent: 2367, full: 2367 },
    { url: `${__PYODIDE__}pyodide.asm.js`, sent: 240, full: 1049 },
    { url: `${__PYODIDE__}pyodide-lock.json`, sent: 27, full: 119 },
    { url: `${__PYODIDE__}pyodide.mjs`, sent: 8, full: 17 },
  ],
  ts: [{ url: typescriptWorker, sent: 1015, full: 3951 }],
};

/** What a device must have. A new Python has another folder; a new check for TypeScript is small enough to come unasked. */
const VERSION: Record<Extra, string> = { py: __PYODIDE__, ts: '5.9' };
const keyOf = (lang: Extra) => `algostep_installed_${lang}`;
/** Give up after this long without a single byte. */
const SILENCE_MS = 30_000;
/** Starting takes seconds, but a private window may fetch the files a second time for it. */
const START_MS = 180_000;

const NONE: Install = { state: 'none', done: 0, left: null };
const READY: Install = { state: 'ready', done: 1, left: null };
const installs = new Map<Extra, Install>();
const listeners = new Set<() => void>();

function set(lang: Extra, install: Install) {
  installs.set(lang, install);
  for (const listener of listeners) listener();
}

/**
 * The browser keeps the files, this only remembers that they came in. ponytail: a browser short of space may drop
 * them unasked; then Hard fetches them again and says so. A service worker would settle that, and work offline too.
 */
function installOf(lang: Lang): Install {
  if (lang === 'js') return READY;
  const known = installs.get(lang);
  if (known) return known;
  try {
    return localStorage.getItem(keyOf(lang)) === VERSION[lang] ? READY : NONE;
  } catch {
    return NONE; // blocked storage: installed until the page closes
  }
}

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
};

export const useInstall = (lang: Lang): Install => useSyncExternalStore(subscribe, () => installOf(lang));

/** Goes on when the learner leaves the screen. */
export async function install(lang: Extra): Promise<void> {
  const { state } = installOf(lang);
  if (state === 'busy' || state === 'ready') return;
  const files = FILES[lang];
  const total = files.reduce((sum, file) => sum + file.sent, 0);
  const got = files.map(() => 0);
  const start = performance.now();
  const stop = new AbortController();
  let silence: ReturnType<typeof setTimeout> | undefined;
  const heard = () => {
    if (stop.signal.aborted) return; // a last piece of another file must not undo the failure
    clearTimeout(silence);
    silence = setTimeout(() => stop.abort(), SILENCE_MS);
    const done = got.reduce((sum, kb) => sum + kb, 0) / total;
    const seconds = (performance.now() - start) / 1000;
    if (Math.floor(done * 100) > Math.floor(installOf(lang).done * 100))
      set(lang, { state: 'busy', done, left: seconds < 1 ? null : (seconds * (1 - done)) / done });
  };

  set(lang, { ...NONE, state: 'busy' });
  heard();
  try {
    await Promise.all(
      files.map(async ({ url, sent, full }, i) => {
        const response = await fetch(url, { signal: stop.signal });
        if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`);
        const reader = response.body.getReader();
        for (let bytes = 0; ; ) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.length;
          got[i] = Math.min(1, bytes / 1024 / full) * sent;
          heard();
        }
        got[i] = sent;
        heard();
      }),
    );
    clearTimeout(silence);
    // Only a language that really starts on this device opens its lessons.
    const works = await Promise.race([warmUp(lang), new Promise<false>((resolve) => setTimeout(resolve, START_MS, false))]);
    closeEngine(lang);
    if (!works) throw new Error(`${lang} does not start`);
  } catch {
    stop.abort();
    clearTimeout(silence);
    return set(lang, { ...NONE, state: 'failed' });
  }
  try {
    localStorage.setItem(keyOf(lang), VERSION[lang]);
  } catch {
    // Remembered until the page closes.
  }
  set(lang, READY);
}
