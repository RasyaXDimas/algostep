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
  /** 0 to 1. At 1 everything is here and the language is being tried out, or did not start. */
  done: number;
  /** Seconds to go at the speed so far; null until that can be told. */
  left: number | null;
  /** The connection broke and is being made again. */
  lost?: boolean;
}

interface File {
  url: string;
  /** KB over the network, and as the browser counts them. The learner waits for the first. */
  sent: number;
  full: number;
  /** The type of a large file. It is fetched as `<url>.packed`, in as many pieces as the connection needs. */
  packed?: string;
}

/** Only the bar and the time left use the sizes, so they may be a little off. */
export const FILES: Record<Extra, File[]> = {
  py: [
    { url: `${__PYODIDE__}pyodide.asm.wasm`, sent: 2900, full: 2900, packed: 'application/wasm' },
    { url: `${__PYODIDE__}python_stdlib.data`, sent: 2367, full: 2367, packed: 'application/octet-stream' },
    { url: `${__PYODIDE__}pyodide.asm.js`, sent: 240, full: 1049 },
    { url: `${__PYODIDE__}pyodide-lock.json`, sent: 27, full: 119 },
    { url: `${__PYODIDE__}pyodide.mjs`, sent: 8, full: 17 },
  ],
  ts: [{ url: typescriptWorker, sent: 1015, full: 3951 }],
};

/** What a device must have. A new Python has another folder; a new check for TypeScript is small enough to come unasked. */
const VERSION: Record<Extra, string> = { py: __PYODIDE__, ts: '5.9' };
const keyOf = (lang: Extra) => `algostep_installed_${lang}`;
/** Where the large files stay; pythonWorker.ts reads them from there. */
const CACHE = __PYODIDE__;
/** Without a byte for this long, a connection counts as broken. */
const SILENCE_MS = 15_000;
const PAUSE_MS = 3_000;
/** Give up after this many tries in a row that brought nothing. Tries and not minutes, for a phone that slept in between. */
const TRIES = 8;
/** Starting takes seconds, but a private window may fetch the files a second time for it. */
const START_MS = 180_000;

const NONE: Install = { state: 'none', done: 0, left: null };
const READY: Install = { state: 'ready', done: 1, left: null };
const installs = new Map<Extra, Install>();
const listeners = new Set<() => void>();
/** The part of a large file that is here, and the KB of every file so far. Both outlive a failed install, so the next goes on. */
const parts = new Map<string, Uint8Array<ArrayBuffer>[]>();
const got = new Map<string, number>();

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

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Rejects in a browser that has none, or refuses it: http:// addresses, some private windows. */
const storage = async () => caches.open(CACHE);

/** Fetches a file, or what is missing of a large one. Throws when the connection breaks. */
async function load({ url, packed }: File, heard: (bytes: number) => void): Promise<void> {
  const kept = parts.get(url) ?? [];
  let bytes = kept.reduce((sum, part) => sum + part.length, 0);
  const stop = new AbortController();
  const listen = () => setTimeout(() => stop.abort(), SILENCE_MS);
  let silence = listen();
  try {
    const response = await (packed
      ? fetch(`${url}.packed`, { signal: stop.signal, cache: 'no-store', headers: { range: `bytes=${bytes}-` } })
      : fetch(url, { signal: stop.signal }));
    if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`);
    if (response.status !== 206) kept.length = bytes = 0; // from the start, whatever was asked
    const size = Number(response.headers.get('content-range')?.split('/')[1]); // not a number for a small file
    const reader = response.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      clearTimeout(silence);
      silence = listen();
      bytes += value.length;
      if (packed) parts.set(url, (kept.push(value), kept));
      heard(bytes);
      if (bytes >= size) break; // the connection may still break, but there is nothing left to ask for
    }
    if (bytes < size) throw new Error(`${url}: cut short`);
  } finally {
    clearTimeout(silence);
  }
  if (!packed) return;
  parts.delete(url); // stored below, or damaged
  const pieces = new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(out) {
      for (const part of kept) out.enqueue(part);
      out.close();
    },
  });
  const whole = await new Response(pieces.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const file = new Response(whole, { headers: { 'content-type': packed } });
  await storage().then((cache) => cache.put(url, file)).catch(() => {}); // no room: Python fetches it by itself
}

const stored = async ({ url, packed }: File) => packed !== undefined && (await storage().then((cache) => cache.match(url)).catch(() => undefined)) !== undefined;

/** Goes on when the learner leaves the screen, and by itself after a broken connection. */
export async function install(lang: Extra): Promise<void> {
  const { state } = installOf(lang);
  if (state === 'busy' || state === 'ready') return;
  const files = FILES[lang];
  const total = files.reduce((sum, file) => sum + file.sent, 0);
  const share = () => Math.min(1, files.reduce((sum, file) => sum + (got.get(file.url) ?? 0), 0) / total);
  let from = 0; // where the measured part of the download began
  let start = performance.now();
  let misses = 0;
  const heard = ({ url, sent, full }: File, bytes: number) => {
    const kb = Math.min(1, bytes / 1024 / full) * sent;
    if (kb <= (got.get(url) ?? 0)) return; // known from an earlier try
    got.set(url, kb);
    misses = 0;
    const shown = installOf(lang);
    const done = Math.min(share(), 0.999);
    const seconds = (performance.now() - start) / 1000;
    if (shown.lost || Math.floor(done * 100) > Math.floor(shown.done * 100))
      set(lang, { state: 'busy', done, left: seconds < 1 ? null : (seconds * (1 - done)) / (done - from) });
  };

  /** Forgets the speed so far: it said nothing about a sleeping phone or another connection. */
  const measure = (lost = false) => {
    from = share();
    start = performance.now();
    set(lang, { state: 'busy', done: Math.min(from, 0.999), left: null, lost });
  };

  measure();
  // A phone that locks its screen halfway stops the download. Not every browser can prevent that.
  const awake = navigator.wakeLock?.request('screen').catch(() => null);
  try {
    const missing: File[] = [];
    for (const file of files)
      if (await stored(file)) got.set(file.url, file.sent);
      else missing.push(file);
    measure();
    for (const file of missing) {
      for (;;) {
        try {
          await load(file, (bytes) => heard(file, bytes));
          break;
        } catch (error) {
          if (++misses === TRIES) throw error;
          measure(true);
          await wait(PAUSE_MS);
          start = performance.now();
        }
      }
      got.set(file.url, file.sent);
    }
    set(lang, { state: 'busy', done: 1, left: null });
    // Only a language that really starts on this device opens its lessons.
    const works = await Promise.race([warmUp(lang), wait(START_MS)]);
    closeEngine(lang);
    if (!works) throw new Error(`${lang} does not start`);
  } catch (error) {
    console.warn(error);
    return set(lang, { state: 'failed', done: installOf(lang).done, left: null });
  } finally {
    void awake?.then((lock) => lock?.release());
  }
  try {
    localStorage.setItem(keyOf(lang), VERSION[lang]);
  } catch {
    // Remembered until the page closes.
  }
  set(lang, READY);
}
