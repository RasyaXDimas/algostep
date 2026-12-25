// @vitest-environment jsdom
import { useState, type ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '@/App';
import { shortDate } from '@/components/LessonList';
import type { StageProps } from '@/components/stage';
import { LESSONS } from '@/data/lessons';
import { lessonState, type Attempt } from '@/engine/learner';
import { FILES } from '@/hooks/useInstall';
import { href, parseRoute } from '@/hooks/useRoute';
import { logKey, saveAccount } from '@/store/attempts';
import type { Lang, TierKey } from '@/types/curriculum';

let fail = false;
let low = false;
// Stateful, so a remount after finishing would show.
const Stage = ({ onFinish, next, lesson, problemId = 'main', headline }: StageProps & { problemId?: string; headline?: ReactNode }) => {
  const [done, setDone] = useState(false);
  const finish = () => {
    setDone(true);
    const total = lesson.id === 'two-sum' ? 3 : 1;
    onFinish({ variant: problemId, passed: !fail, firstTry: fail || low ? 0 : total, total, help: false });
  };
  return (
    <>
      <button type="button" onClick={finish}>
        {done ? 'sudah selesai' : 'selesaikan'}
      </button>
      {done && headline}
      {next}
    </>
  );
};
vi.mock('@/components/GuidedStageView', () => ({ GuidedStageView: (p: StageProps) => <Stage {...p} /> }));
vi.mock('@/components/PreHardStageView', () => ({ PreHardStageView: (p: StageProps) => <Stage {...p} /> }));
// Shows the real finished-stage headline, so the test sees everything that names the score.
vi.mock('@/components/ReadStageView', async () => {
  const { StageDone } = await vi.importActual<typeof import('@/components/GuidedStageView')>('@/components/GuidedStageView');
  return { ReadStageView: (p: StageProps) => <Stage {...p} headline={<StageDone lesson={p.lesson} attempts={p.attempts} before={p.before} results={[true]} />} /> };
});
vi.mock('@/components/TestStageView', () => ({ TestStageView: (p: StageProps) => <Stage {...p} /> }));
vi.mock('@/components/ChangeStageView', () => ({ ChangeStageView: (p: StageProps) => <Stage {...p} /> }));
vi.mock('@/components/HardStageView', () => ({ default: (p: StageProps) => <Stage {...p} /> }));
vi.mock('@/components/WorkedExample', () => ({ WorkedExample: () => <p>contoh jadi</p> }));

// Stands in for a download that fails; like the real loader, every call hands out a new promise.
vi.mock('@/data/lessons', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/data/lessons')>();
  return {
    ...real,
    loadLesson: (id: string, lang: Lang) => (id === 'climbing-stairs' ? Promise.reject(new Error('offline')) : real.loadLesson(id, lang)),
  };
});

const DAY = 24 * 60 * 60 * 1000;
const attempt = (lessonId: string, tier: TierKey, at: number, patch: Partial<Attempt> = {}): Attempt => ({
  lessonId, tier, variant: 'main', kind: 'learn', passed: true, firstTry: 1, total: 1, help: false, at, ...patch,
});
/** Summary text of the open chapters. */
const openChapters = () =>
  [...screen.getByRole('navigation', { name: 'Daftar soal' }).querySelectorAll(':scope > details[open] > summary')].map((s) => s.textContent);
const open = (hash: string) => {
  location.hash = hash;
  return render(<App />);
};
/** Goes through the explanation in front of a new problem and confirms it. */
const confirmIntro = async () => {
  await screen.findByRole('heading', { name: 'Soalnya begini' });
  while (screen.queryByRole('button', { name: 'Lanjut' })) fireEvent.click(screen.getByRole('button', { name: 'Lanjut' }));
  fireEvent.click(screen.getByRole('button', { name: 'Saya mengerti, mulai' }));
};

// Signed in; the server never answers.
const LOG = logKey('rasya');
beforeEach(() => {
  vi.stubGlobal('fetch', () => new Promise(() => {}));
  saveAccount('rasya');
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  fail = false;
  low = false;
  localStorage.clear();
  location.hash = '';
});

test('parseRoute accepts known addresses and sends everything else home', () => {
  expect(parseRoute('#/sum-to-n/easy')).toEqual({ screen: 'lesson', lang: 'js', lessonId: 'sum-to-n', tier: 'easy', problemId: 'main' });
  expect(parseRoute('#/py/fizzbuzz/read')).toMatchObject({ lang: 'py', lessonId: 'fizzbuzz', tier: 'read' });
  expect(parseRoute('#/two-sum/hard/k-diff-pair')).toMatchObject({ tier: 'hard', problemId: 'k-diff-pair' });
  expect(parseRoute('#/two-sum/ulasan')).toMatchObject({ tier: 'ulasan' });
  for (const bad of ['', '#', '#/', '#/py', '#/rb/fizzbuzz/easy', '#/nope/easy', '#/two-sum', '#/two-sum/nope', '#/two-sum/easy/x', '#/two-sum/hard/', '#/two-sum/hard/a/b', 'two-sum/easy']) {
    expect(parseRoute(bad)).toEqual({ screen: 'home' });
  }
  expect(parseRoute('#/fizzbuzz/change')).toMatchObject({ lessonId: 'fizzbuzz', tier: 'change' });
  expect(href('two-sum', 'hard', 'main')).toBe('#/two-sum/hard');
  expect(href('two-sum', 'hard', 'k-diff-pair')).toBe('#/two-sum/hard/k-diff-pair');
});

test('a new learner gets "Mulai" to the first stage', () => {
  open('#/');
  expect(screen.getByRole('link', { name: 'Mulai' }).getAttribute('href')).toBe('#/sum-to-n/read');
  expect(screen.getByText('Input mana yang membuatnya salah?')).toBeTruthy();
  expect(screen.queryByText('Benar di percobaan pertama')).toBeNull();
  expect(screen.getByRole('link', { name: 'Akun rasya' }).getAttribute('href')).toBe('#/akun');
  expect(openChapters()).toEqual([expect.stringContaining('Dasar Algoritma0 dari 8')]);
});

test('saved progress shows as status text and due reviews', () => {
  const now = Date.now();
  const seed = [
    attempt('sum-to-n', 'hard', now - 10 * DAY),
    attempt('find-max', 'hard', now - 9 * DAY, { help: true }),
    attempt('count-even', 'easy', now),
    // reverse-string: fails Hard twice, which parks it.
    ...(['easy', 'advanced', 'prehard'] as const).map((t) => attempt('reverse-string', t, now)),
    attempt('reverse-string', 'hard', now, { passed: false, firstTry: 0 }),
    attempt('reverse-string', 'prehard', now),
    attempt('reverse-string', 'hard', now, { passed: false, firstTry: 0 }),
  ];
  localStorage.setItem(LOG, JSON.stringify(seed));
  const parked = lessonState(seed, 'reverse-string').parkedUntil;
  expect(parked).toBeGreaterThan(now);

  open('#/');
  const row = (title: string) => screen.getByRole('link', { name: new RegExp(`\\d\\s*${title}`) });
  expect(row('Akumulasi').textContent).toContain('Dikuasai');
  expect(row('Cari Nilai Maksimum').textContent).toContain('Selesai');
  expect(row('Hitung Angka Genap').textContent).toContain('Advanced');
  expect(row('Balikkan String').textContent).toContain(`Disimpan sampai ${shortDate(parked)}`);
  expect(row('Pencarian Linear').textContent).toContain('Belum dimulai');
  expect(screen.getByRole('link', { name: 'Ulas sekarang' }).getAttribute('href')).toBe('#/sum-to-n/ulasan');
  expect(screen.getByText('Ulasan lain hari ini (1)')).toBeTruthy();
  expect(screen.getByText('Benar di percobaan pertama')).toBeTruthy();
  // Finished lessons are folded away, still reachable.
  expect(row('Akumulasi').closest('details')!.open).toBe(false);
  expect(screen.getByText('2 soal selesai')).toBeTruthy();
});

test('the chapter in progress is the one that starts open', () => {
  localStorage.setItem(LOG, JSON.stringify([attempt('climbing-stairs', 'easy', 1)]));
  open('#/');
  expect(openChapters()).toEqual([expect.stringContaining('Pola Lanjutan LeetCode0 dari 6')]);
});

test('the open chapter is that of the lesson to go on with, and progress from elsewhere closes none', async () => {
  localStorage.setItem(LOG, JSON.stringify([attempt('two-sum', 'hard', Date.now())]));
  open('#/');
  expect(screen.getByRole('link', { name: 'Lanjut' }).getAttribute('href')).toBe('#/valid-anagram/read');
  expect(openChapters()).toEqual([expect.stringContaining('Pola Dasar LeetCode')]);

  localStorage.setItem(LOG, JSON.stringify([attempt('climbing-stairs', 'easy', Date.now())]));
  await act(async () => void window.dispatchEvent(new StorageEvent('storage', { key: LOG })));
  expect(openChapters()).toEqual([expect.stringContaining('Pola Dasar LeetCode'), expect.stringContaining('Pola Lanjutan LeetCode')]);
});

test('a finished stage stays on screen, is saved and offers the next tier', async () => {
  await act(async () => void open('#/two-sum/easy'));
  await confirmIntro();
  fireEvent.click(await screen.findByRole('button', { name: 'selesaikan' }));
  expect(screen.getByRole('link', { name: 'Lanjut: Advanced' }).getAttribute('href')).toBe('#/two-sum/advanced');
  expect(screen.getByRole('status').textContent).toBe('Semua benar di percobaan pertama, jadi Medium dilewati.');
  expect(screen.getByRole('button', { name: 'sudah selesai' })).toBeTruthy();
  expect(JSON.parse(localStorage.getItem(LOG)!)).toMatchObject([{ lessonId: 'two-sum', tier: 'easy', kind: 'learn' }]);
});

test('a lesson leads from Baca to Easy and counts nine stages', async () => {
  await act(async () => void open('#/fizzbuzz/read'));
  await confirmIntro();
  fireEvent.click(await screen.findByRole('button', { name: 'selesaikan' }));
  expect(screen.getAllByText(/benar di percobaan pertama/)).toHaveLength(1);
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.getByRole('link', { name: 'Lanjut: Easy' }).getAttribute('href')).toBe('#/fizzbuzz/easy');
  expect(screen.getByRole('button', { name: /Pilih tahap/ }).textContent).toContain('Tahap 1/9');
  expect(screen.getByRole('link', { current: 'page' }).textContent).toContain('Baca');
});

test('a low result offers the same stage with the same code', async () => {
  localStorage.setItem(LOG, JSON.stringify([attempt('sum-to-n', 'easy', 1, { firstTry: 2, total: 3 })]));
  await act(async () => void open('#/sum-to-n/medium'));
  low = true;
  fireEvent.click(await screen.findByRole('button', { name: 'selesaikan' }));
  expect(screen.getByRole('status').textContent).toBe('Kurang dari 60% benar di percobaan pertama, jadi diulang dulu dengan kode yang sama.');
  expect(screen.getByRole('link', { name: 'Ulangi Medium' })).toBeTruthy();
});

test('a low result followed by a practice stage names that stage', async () => {
  // Sent back from Hard to Pre-Hard, with Uji suggested first.
  localStorage.setItem(LOG, JSON.stringify([attempt('fizzbuzz', 'medium', 1), attempt('fizzbuzz', 'challenge', 2)]));
  await act(async () => void open('#/fizzbuzz/hard'));
  fail = true;
  fireEvent.click(await screen.findByRole('button', { name: 'selesaikan' }));
  expect(screen.getByRole('status').textContent).toBe('Belum pas. Coba Uji dulu, lalu lanjut di Pre-Hard.');
  expect(screen.getByRole('link', { name: 'Latihan: Uji' })).toBeTruthy();
});

test('the worked example of the ladder stage is not put in front of Uji', async () => {
  // Sent back from Hard: the example is pending for Pre-Hard while Uji is suggested.
  const log = [
    attempt('fizzbuzz', 'medium', 1),
    attempt('fizzbuzz', 'challenge', 2),
    attempt('fizzbuzz', 'hard', 3, { passed: false, firstTry: 0 }),
  ];
  expect(lessonState(log, 'fizzbuzz')).toMatchObject({ showExample: true, ladder: 'prehard', tier: 'test' });
  localStorage.setItem(LOG, JSON.stringify(log));
  await act(async () => void open('#/fizzbuzz/test'));
  expect(await screen.findByRole('button', { name: 'selesaikan' })).toBeTruthy();
  expect(screen.queryByText('contoh jadi')).toBeNull();
});

test('the worked example opens in front of the ladder stage it is meant for', async () => {
  localStorage.setItem(LOG, JSON.stringify([
    attempt('fizzbuzz', 'medium', 1),
    attempt('fizzbuzz', 'challenge', 2),
    attempt('fizzbuzz', 'hard', 3, { passed: false, firstTry: 0 }),
  ]));
  await act(async () => void open('#/fizzbuzz/prehard'));
  expect(await screen.findByText('contoh jadi')).toBeTruthy();
});

test('the skill row averages the share of first-try answers per skill', () => {
  localStorage.setItem(LOG, JSON.stringify([
    attempt('fizzbuzz', 'read', 1, { firstTry: 1, total: 4 }),
    attempt('sum-to-n', 'easy', 2, { firstTry: 1, total: 2 }),
    attempt('sum-to-n', 'medium', 3, { firstTry: 4, total: 4 }),
  ]));
  open('#/');
  const rows = [...screen.getByRole('region', { name: 'Benar di percobaan pertama' }).querySelectorAll('li')].map((li) => li.textContent);
  expect(rows).toEqual(['Baca25%', 'Tulis75%', 'UjiBelum', 'UbahBelum']);
});

test('a review link turns into an unseen sibling problem', async () => {
  localStorage.setItem(LOG, JSON.stringify([attempt('two-sum', 'hard', Date.now() - 3 * DAY)]));
  await act(async () => void open('#/two-sum/ulasan'));
  await vi.waitFor(() => expect(location.hash).toBe('#/two-sum/hard/contains-duplicate'));
});

test('mastery reached through a review is announced', async () => {
  localStorage.setItem(LOG, JSON.stringify([attempt('two-sum', 'hard', Date.now() - 3 * DAY, { help: true })]));
  await act(async () => void open('#/two-sum/hard/contains-duplicate'));
  fireEvent.click(await screen.findByRole('button', { name: 'selesaikan' }));
  expect(screen.getByRole('status').textContent).toContain('Dikuasai: Hard lulus tanpa bantuan.');
});

test('a new problem opens only after its explanation is confirmed, once per account', async () => {
  await act(async () => void open('#/valid-parentheses/read'));
  expect(await screen.findByRole('heading', { name: 'Soalnya begini' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'selesaikan' })).toBeNull();
  // Another stage is no way around it.
  await act(async () => void (location.hash = '#/valid-parentheses/medium'));
  expect(await screen.findByRole('heading', { name: 'Soalnya begini' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /mengerti/ })).toBeNull();
  await confirmIntro();
  expect(screen.getByRole('button', { name: 'selesaikan' })).toBeTruthy();

  await act(async () => void (location.hash = '#/valid-parentheses/easy'));
  expect(await screen.findByRole('button', { name: 'selesaikan' })).toBeTruthy();
  expect(screen.queryByText('Soalnya begini')).toBeNull();

  // Also after the page was closed before any stage was finished, but not for someone else.
  cleanup();
  await act(async () => void open('#/valid-parentheses/read'));
  expect(await screen.findByRole('button', { name: 'selesaikan' })).toBeTruthy();
  cleanup();
  saveAccount('budi');
  await act(async () => void open('#/valid-parentheses/read'));
  expect(await screen.findByRole('heading', { name: 'Soalnya begini' })).toBeTruthy();
});

test('each language has its own progress', async () => {
  localStorage.setItem('algostep_installed_py', '/assets/pyodide-uji/');
  localStorage.setItem(LOG, JSON.stringify([attempt('fizzbuzz', 'hard', Date.now() - 10 * DAY), attempt('sum-to-n', 'hard', Date.now())]));
  open('#/');
  fireEvent.click(screen.getByRole('button', { name: 'Python' }));
  expect(screen.getByRole('link', { name: /Kurung/ }).getAttribute('href')).toBe('#/py/valid-parentheses/read');
  expect(screen.getByRole('link', { name: /Akumulasi/ }).textContent).toContain('Belum dimulai');
  // The review that is due in JavaScript stays one tap away.
  expect(screen.getByRole('button', { name: '1 ulasan menunggu di JavaScript' })).toBeTruthy();

  // FizzBuzz is known, so Python starts further up and without the pictures.
  await act(async () => void (location.hash = '#/py/fizzbuzz/medium'));
  fireEvent.click(await screen.findByRole('button', { name: 'selesaikan' }));
  const log: Attempt[] = JSON.parse(localStorage.getItem(LOG)!);
  expect(log.at(-1)).toMatchObject({ lessonId: 'fizzbuzz', tier: 'medium', lang: 'py' });
  expect(screen.getAllByRole('link', { name: /Lanjut/ })[0].getAttribute('href')).toMatch(/^#\/py\/fizzbuzz\//);

  await act(async () => void (location.hash = '#/'));
  fireEvent.click(await screen.findByRole('button', { name: 'JavaScript' }));
  expect(screen.getByRole('link', { name: 'Ulas sekarang' }).getAttribute('href')).toBe('#/fizzbuzz/ulasan');
});

describe('installing a language', () => {
  /** The explanation comes first. */
  const LESSON = /^Lanjut$/;
  const LARGE = new Uint8Array(2300 * 1024);
  let PACKED: Uint8Array<ArrayBuffer>;
  beforeAll(async () => {
    for (let at = 0; at < LARGE.length; at += 65536) crypto.getRandomValues(LARGE.subarray(at, at + 65536)); // noise hardly gets smaller
    PACKED = new Uint8Array(await new Response(new Response(LARGE).body!.pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  });
  /** Stands in for the server and the storage of the browser. `line` says what the connection does after some bytes. */
  const connect = (line: { bytes: number; then: 'breaks' | 'falls silent' | 'waits' } = { bytes: Infinity, then: 'breaks' }) => {
    const asked: string[] = [];
    const kept = new Map<string, Response>();
    let finish = () => {};
    const waiting = new Promise<void>((resolve) => (finish = resolve));
    vi.stubGlobal('caches', { match: async (url: string) => kept.get(url), open: async () => ({ put: async (url: string, file: Response) => void kept.set(url, file) }) });
    vi.stubGlobal('fetch', async (address: string, init?: RequestInit) => {
      const file = Object.values(FILES).flat().find((f) => f.url === address.replace('.packed', ''));
      if (!file) throw new Error('offline'); // the accounts service
      const from = Number(/\d+/.exec(new Headers(init?.headers).get('range') ?? '0')![0]);
      asked.push(`${address.split('/').at(-1)} ${from / 1024}`);
      const body = file.packed ? PACKED : new Uint8Array(file.full * 1024);
      if (from >= body.length) return new Response(null, { status: 416 });
      const whole = from + line.bytes > body.length;
      const stream = new ReadableStream({
        start(answer) {
          init?.signal?.addEventListener('abort', () => answer.error(new Error('aborted')));
          if (line.bytes) answer.enqueue(body.slice(from, from + line.bytes));
          if (whole) answer.close();
        },
        // The first piece has been read.
        async pull(answer) {
          if (line.then === 'breaks') return answer.error(new Error('connection lost'));
          await waiting;
          answer.enqueue(body.slice(from + line.bytes));
          answer.close();
        },
      });
      return new Response(stream, file.packed ? { status: 206, headers: { 'content-range': `bytes ${from}-${body.length - 1}/${body.length}` } } : {});
    });
    return { asked, kept, line, finish };
  };
  const realTimeout = setTimeout;
  /** Lets the pauses and time limits pass, and the unpacking in between, until something is there. */
  const until = async (there: () => unknown) => {
    for (let i = 0; i < 300 && !there(); i++)
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
        await new Promise((resolve) => realTimeout(resolve));
      });
    expect(there()).toBeTruthy();
  };
  /** The module remembers what an earlier test has installed, so each test takes a new one. */
  const fresh = async (lang: 'py' | 'ts' = 'py') => {
    vi.resetModules();
    const { InstallCard } = await import('@/components/Install');
    render(<InstallCard lang={lang} />);
    fireEvent.click(screen.getByRole('button', { name: /^Pasang/ }));
  };
  const alert = () => screen.queryByRole('alert')?.textContent;
  const installed = () => localStorage.getItem('algostep_installed_py');
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));
  afterEach(() => void vi.useRealTimers());

  test('lessons are locked until it is there, and then open by themselves', async () => {
    vi.useRealTimers();
    const { asked, finish } = connect({ bytes: 1024 * 1024, then: 'waits' });
    open('#/');
    expect(screen.queryByRole('img', { name: 'Terkunci' })).toBeNull(); // JavaScript needs nothing
    fireEvent.click(screen.getByRole('button', { name: /^Python/ }));
    expect(screen.getAllByRole('img', { name: 'Terkunci' })).toHaveLength(LESSONS.length);
    expect(screen.getByText(/sekitar 5,5 MB/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Mulai' })).toBeNull();

    // An address typed by hand is no way around it either.
    await act(async () => void (location.hash = '#/py/longest-substring/medium'));
    expect(await screen.findByText(/Soal ini masih terkunci/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: LESSON })).toBeNull();

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Pasang Python' })));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Sedang dipasang' }))); // a second tap changes nothing
    await vi.waitFor(() => expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('18'));
    expect(asked).toEqual(['pyodide.asm.wasm.packed 0']);
    expect(installed()).toBeNull();

    finish();
    expect(await screen.findByRole('button', { name: LESSON })).toBeTruthy();
    expect(installed()).toBeTruthy();
  });

  test('a connection that breaks again and again still brings a large file, piece by piece', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { asked, kept } = connect({ bytes: 1100 * 1024, then: 'breaks' });
    await fresh();
    await until(() => screen.queryByText(/koneksi terputus, menyambung lagi/));
    await until(installed);
    expect(asked.slice(0, 3)).toEqual(['pyodide.asm.wasm.packed 0', 'pyodide.asm.wasm.packed 1100', 'pyodide.asm.wasm.packed 2200']);
    const wasm = kept.get(FILES.py[0].url)!;
    expect(wasm.headers.get('content-type')).toBe('application/wasm');
    expect(new Uint8Array(await wasm.arrayBuffer()).every((byte, i) => byte === LARGE[i])).toBe(true);
  });

  test('a connection that breaks right after the last byte has brought the file', async () => {
    const { asked } = connect({ bytes: PACKED.length, then: 'breaks' });
    await fresh();
    await until(installed);
    expect(asked.slice(0, 2)).toEqual(['pyodide.asm.wasm.packed 0', 'python_stdlib.data.packed 0']);
  });

  test.each([
    ['has no', undefined],
    ['refuses', { match: () => Promise.reject(new Error('denied')), open: () => Promise.reject(new Error('denied')) }],
  ])('a browser that %s storage can install too', async (_, storage) => {
    connect();
    vi.stubGlobal('caches', storage);
    await fresh();
    await until(installed);
  });

  test('a silent connection is replaced, and a dead one can be continued later', async () => {
    const { asked, line } = connect({ bytes: 1024 * 1024, then: 'falls silent' });
    await fresh();
    await until(() => asked.length === 2);
    expect(asked[1]).toBe('pyodide.asm.wasm.packed 1024');
    line.bytes = 0;
    await until(alert);
    expect(alert()).toContain('berhenti di 36%');
    expect(installed()).toBeNull();

    asked.length = 0;
    line.bytes = Infinity;
    fireEvent.click(screen.getByRole('button', { name: 'Lanjutkan' }));
    await until(installed);
    expect(asked[0]).toBe('pyodide.asm.wasm.packed 2048');
  });

  test.each(['does not answer', 'breaks'])('a language that came in but %s when started stays locked', async (how) => {
    const closed = vi.fn();
    vi.stubGlobal('Worker', class {
      onerror = () => {};
      terminate = closed;
      constructor() {
        if (how === 'breaks') queueMicrotask(() => this.onerror());
      }
    });
    connect();
    await fresh();
    await until(alert);
    expect(alert()).toContain('tidak mau menyala');
    expect(closed).toHaveBeenCalled();
    expect(installed()).toBeNull();
  });

  test('without a connection it says so, and TypeScript opens once it is back', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')));
    open('#/ts/valid-parentheses/medium');
    await until(() => screen.queryByRole('button', { name: 'Pasang TypeScript' }));
    fireEvent.click(screen.getByRole('button', { name: 'Pasang TypeScript' }));
    await until(alert);
    expect(alert()).toContain('berhenti di 0%');
    expect(screen.queryByRole('button', { name: LESSON })).toBeNull();

    connect();
    fireEvent.click(screen.getByRole('button', { name: 'Lanjutkan' }));
    await until(() => screen.queryByRole('button', { name: LESSON }));
    expect(alert()).toBeUndefined();
  });
});

test('a lesson that cannot load says so instead of spinning', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await act(async () => void open('#/climbing-stairs/easy'));
  expect(await screen.findByRole('button', { name: 'Coba lagi' })).toBeTruthy();
  vi.restoreAllMocks();
});
