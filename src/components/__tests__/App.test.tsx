// @vitest-environment jsdom
import { useState, type ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '@/App';
import { shortDate } from '@/components/LessonList';
import type { StageProps } from '@/components/stage';
import { lessonState, type Attempt } from '@/engine/learner';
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

test('Python starts loading in Pre-Hard, stays for Hard, and stops after that', async () => {
  const log: string[] = [];
  vi.stubGlobal('Worker', class {
    constructor() {
      log.push('mulai');
    }
    terminate() {
      log.push('berhenti');
    }
  });
  try {
    localStorage.setItem(LOG, JSON.stringify([attempt('fizzbuzz', 'read', 1, { lang: 'py' })]));
    open('#/py/fizzbuzz/change');
    await screen.findByRole('button', { name: 'selesaikan' });
    expect(log).toEqual([]);
    for (const tier of ['prehard', 'hard']) {
      await act(async () => void (location.hash = `#/py/fizzbuzz/${tier}`));
      await screen.findByRole('button', { name: 'selesaikan' });
      expect(log).toEqual(['mulai']);
    }
    await act(async () => void (location.hash = '#/'));
    await screen.findByRole('navigation', { name: 'Daftar soal' });
    expect(log).toEqual(['mulai', 'berhenti']);
  } finally {
    vi.unstubAllGlobals();
  }
});

test('a lesson that cannot load says so instead of spinning', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await act(async () => void open('#/climbing-stairs/easy'));
  expect(await screen.findByRole('button', { name: 'Coba lagi' })).toBeTruthy();
  vi.restoreAllMocks();
});
