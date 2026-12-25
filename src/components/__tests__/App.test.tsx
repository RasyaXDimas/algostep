// @vitest-environment jsdom
import { useState, type ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '@/App';
import { shortDate } from '@/components/LessonList';
import type { StageProps } from '@/components/stage';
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
/** Leaves the explanation in front of a new problem. */
const skipIntro = async () => fireEvent.click(await screen.findByRole('button', { name: 'Lewati' }));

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
  for (const bad of ['', '#', '#/', '#/py', '#/py/two-sum/easy', '#/rb/fizzbuzz/easy', '#/nope/easy', '#/two-sum', '#/two-sum/nope', '#/two-sum/easy/x', '#/two-sum/hard/', '#/two-sum/hard/a/b', 'two-sum/easy']) {
    expect(parseRoute(bad)).toEqual({ screen: 'home' });
  }
  expect(parseRoute('#/fizzbuzz/change')).toMatchObject({ lessonId: 'fizzbuzz', tier: 'change' });
  expect(parseRoute('#/two-sum/change')).toEqual({ screen: 'home' });
  expect(href('two-sum', 'hard', 'main')).toBe('#/two-sum/hard');
  expect(href('two-sum', 'hard', 'k-diff-pair')).toBe('#/two-sum/hard/k-diff-pair');
});

test('a new learner gets "Mulai" to the first Easy stage', () => {
  open('#/');
  expect(screen.getByRole('link', { name: 'Mulai' }).getAttribute('href')).toBe('#/sum-to-n/easy');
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
  expect(screen.getByRole('link', { name: 'Lanjut' }).getAttribute('href')).toBe('#/valid-anagram/easy');
  expect(openChapters()).toEqual([expect.stringContaining('Pola Dasar LeetCode')]);

  localStorage.setItem(LOG, JSON.stringify([attempt('climbing-stairs', 'easy', Date.now())]));
  await act(async () => void window.dispatchEvent(new StorageEvent('storage', { key: LOG })));
  expect(openChapters()).toEqual([expect.stringContaining('Pola Dasar LeetCode'), expect.stringContaining('Pola Lanjutan LeetCode')]);
});

test('a finished stage stays on screen, is saved and offers the next tier', async () => {
  await act(async () => void open('#/two-sum/easy'));
  await skipIntro();
  fireEvent.click(await screen.findByRole('button', { name: 'selesaikan' }));
  expect(screen.getByRole('link', { name: 'Lanjut: Advanced' }).getAttribute('href')).toBe('#/two-sum/advanced');
  expect(screen.getByRole('status').textContent).toBe('Semua benar di percobaan pertama, jadi Medium dilewati.');
  expect(screen.getByRole('button', { name: 'sudah selesai' })).toBeTruthy();
  expect(JSON.parse(localStorage.getItem(LOG)!)).toMatchObject([{ lessonId: 'two-sum', tier: 'easy', kind: 'learn' }]);
});

test('a lesson with practice leads from Baca to Easy and counts nine stages', async () => {
  await act(async () => void open('#/fizzbuzz/read'));
  await skipIntro();
  fireEvent.click(await screen.findByRole('button', { name: 'selesaikan' }));
  expect(screen.getAllByText(/benar di percobaan pertama/)).toHaveLength(1);
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.getByRole('link', { name: 'Lanjut: Easy' }).getAttribute('href')).toBe('#/fizzbuzz/easy');
  expect(screen.getByRole('button', { name: /Pilih tahap/ }).textContent).toContain('Tahap 1/9');
  expect(screen.getByRole('link', { current: 'page' }).textContent).toContain('Baca');
});

test('a lesson without practice lists six stages and no practice groups', async () => {
  await act(async () => void open('#/two-sum/easy'));
  expect(screen.getByRole('button', { name: /Pilih tahap/ }).textContent).toContain('Tahap 1/6');
  expect(screen.queryByRole('link', { name: /Baca/ })).toBeNull();
  expect(screen.getByRole('heading', { name: 'Tulis sendiri' })).toBeTruthy();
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

test('a new problem is explained with pictures first, and only once', async () => {
  await act(async () => void open('#/valid-parentheses/read'));
  expect(await screen.findByRole('heading', { name: 'Soalnya begini' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'selesaikan' })).toBeNull();
  while (screen.queryByRole('button', { name: 'Lanjut' })) fireEvent.click(screen.getByRole('button', { name: 'Lanjut' }));
  expect(screen.getByText(/Jawabannya/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Mulai mengerjakan' }));
  expect(screen.getByRole('button', { name: 'selesaikan' })).toBeTruthy();

  await act(async () => void (location.hash = '#/valid-parentheses/easy'));
  expect(await screen.findByRole('button', { name: 'selesaikan' })).toBeTruthy();
  expect(screen.queryByText('Soalnya begini')).toBeNull();
});

test('each language has its own lessons and progress', async () => {
  localStorage.setItem('algostep_installed_py', '/assets/pyodide-uji/');
  localStorage.setItem(LOG, JSON.stringify([attempt('fizzbuzz', 'hard', Date.now() - 10 * DAY), attempt('sum-to-n', 'hard', Date.now())]));
  open('#/');
  fireEvent.click(screen.getByRole('button', { name: 'Python' }));
  expect(screen.getByRole('link', { name: /Kurung/ }).getAttribute('href')).toBe('#/py/valid-parentheses/read');
  expect(screen.queryByRole('link', { name: /Akumulasi/ })).toBeNull();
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
  /** The pictures come first, unless an earlier test has shown them. */
  const LESSON = /^(Lewati|selesaikan)$/;
  /** Stands in for the files: each comes in two halves, the second when `finish` is called. */
  const download = () => {
    const rest: (() => void)[] = [];
    const urls: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      const file = Object.values(FILES).flat().find((f) => f.url === url);
      if (!file) throw new Error('offline'); // the accounts service
      urls.push(url);
      const half = new Uint8Array(file.full * 512);
      let part = 0;
      return {
        ok: true,
        body: { getReader: () => ({ read: async () => {
          if (part === 1) await new Promise<void>((resolve) => rest.push(resolve));
          return part++ < 2 ? { done: false, value: half } : { done: true };
        } }) },
      };
    });
    return { urls, finish: () => act(async () => rest.forEach((resolve) => resolve())) };
  };

  test('lessons are locked until it is there, and then open by themselves', async () => {
    const { urls, finish } = download();
    open('#/');
    expect(screen.queryByRole('img', { name: 'Terkunci' })).toBeNull(); // JavaScript needs nothing
    fireEvent.click(screen.getByRole('button', { name: /^Python/ }));
    expect(screen.getAllByRole('img', { name: 'Terkunci' })).toHaveLength(3);
    expect(screen.getByText(/sekitar 5,5 MB/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Mulai' })).toBeNull();

    // An address typed by hand is no way around it either.
    await act(async () => void (location.hash = '#/py/longest-substring/medium'));
    expect(await screen.findByText(/Soal ini masih terkunci/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: LESSON })).toBeNull();

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Pasang Python' })));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Sedang dipasang' }))); // a second tap changes nothing
    expect(urls).toHaveLength(FILES.py.length);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('50');
    expect(localStorage.getItem('algostep_installed_py')).toBeNull();

    await finish();
    expect(await screen.findByRole('button', { name: LESSON })).toBeTruthy();
    expect(localStorage.getItem('algostep_installed_py')).toBeTruthy();
  });

  test('one file that fails ends the install, also when another still sends something', async () => {
    const [first] = FILES.py;
    let send = () => {};
    const read = () => new Promise((resolve) => (send = () => resolve({ done: false, value: new Uint8Array(first.full * 512) })));
    vi.stubGlobal('fetch', async (url: string) =>
      url === first.url ? { ok: true, body: { getReader: () => ({ read }) } } : { ok: false, status: 404 });
    vi.resetModules(); // the test above has installed Python
    const { install, useInstall } = await import('@/hooks/useInstall');
    const State = () => <output>{useInstall('py').state}</output>;
    render(<State />);
    await act(() => install('py'));
    await act(async () => send());
    expect(screen.getByRole('status').textContent).toBe('failed');
  });

  test.each(['does not answer', 'breaks'])('a language that came in but %s when started stays locked', async (how) => {
    vi.useFakeTimers();
    const closed = vi.fn();
    vi.stubGlobal('Worker', class {
      onerror = () => {};
      terminate = closed;
      constructor() {
        if (how === 'breaks') queueMicrotask(() => this.onerror());
      }
    });
    const { finish } = download();
    vi.resetModules();
    const { install, useInstall } = await import('@/hooks/useInstall');
    const State = () => <output>{useInstall('py').state}</output>;
    render(<State />);
    act(() => void install('py'));
    await finish();
    await finish();
    await act(() => vi.advanceTimersByTimeAsync(180_000));
    vi.useRealTimers();
    expect(screen.getByRole('status').textContent).toBe('failed');
    expect(closed).toHaveBeenCalled();
    expect(localStorage.getItem('algostep_installed_py')).toBeNull();
  });

  test('a download that breaks off keeps the lock and can be repeated', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')));
    open('#/ts/valid-parentheses/medium');
    await act(async () => fireEvent.click(await screen.findByRole('button', { name: 'Pasang TypeScript' })));
    expect(screen.getByRole('alert').textContent).toContain('gagal dipasang');
    expect(screen.queryByRole('button', { name: LESSON })).toBeNull();

    const { finish } = download();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' })));
    expect(screen.queryByRole('alert')).toBeNull();
    await finish();
    expect(await screen.findByRole('button', { name: LESSON })).toBeTruthy();
  });
});

test('a lesson that cannot load says so instead of spinning', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await act(async () => void open('#/climbing-stairs/easy'));
  expect(await screen.findByRole('button', { name: 'Coba lagi' })).toBeTruthy();
  vi.restoreAllMocks();
});
