// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { traceQuestions } from '@/engine/traceQuiz';
import { codeLines, slot } from '../../data/lessons/helpers';
import type { AlgorithmLesson } from '../../types/curriculum';
import { ChangeStageView } from '../ChangeStageView';
import { ReadStageView } from '../ReadStageView';
import { TestStageView } from '../TestStageView';

const trace = [0, 1, 2, 3].map((i) => ({ stepLabel: `langkah ${i}`, variables: { total: i * 10 }, note: 'n' }));
const code = `function jumlah(n) {
  let total = {{0}};
  for (let i = 1; i <= n; i++) {
    total += {{1}};
  }
  return total;
}`;
const stage = {
  mission: 'Jumlahkan 1 sampai n.',
  lines: codeLines(code),
  blanks: [slot('Awal?', '0', { '1': 'Kelebihan satu.' }), slot('Tambah?', 'i', { n: 'Yang ditambah `i`.' })],
  trace,
};
const inputs = [
  { args: [0], got: 1, expected: 0 },
  { args: [5], got: 6, expected: 6 },
  { args: [7], got: 8, expected: 8 },
];
const change = {
  request: 'Mulai dari sepuluh, kembalikan dua kali lipat.',
  tests: [{ args: [3], expected: 32 }],
  edits: [
    { line: 2, answer: 'let total = 10;', wrongHints: { 'let total = 1;': 'Bukan satu.', 'let total = n;': 'Bukan n.' } },
    { line: 6, answer: 'return total * 2;', wrongHints: { 'return total + 2;': 'Kali.', 'return 2;': 'Totalnya hilang.' } },
  ],
  lineHints: { 1: 'Nama fungsi tetap.', 3: 'Perulangan tetap.' },
  missed: 'Coba hitung `3`.',
  why: 'Karena aturannya berubah.',
};
const lesson = {
  id: 'fixture',
  fnName: 'jumlah',
  tiers: {
    easy: stage,
    challenge: stage,
    hard: { tests: [{ label: 'a', args: [3], expected: 6 }, { label: 'b', args: [4], expected: 10 }] },
  },
  practice: {
    read: {
      args: [3],
      predict: { answer: 6, wrong: [3, 7] },
      purpose: slot('`total` untuk apa?', 'Menampung jumlah', { 'Menghitung putaran': 'Itu `i`.', 'Menyimpan batas': 'Itu `n`.' }),
      frameLines: [[2], [3, 4], [4], [6]],
    },
    test: [
      { tier: 'easy', blank: 0, option: '1', inputs },
      { tier: 'challenge', blank: 1, option: 'n', inputs },
    ],
    change: [change, { ...change, edits: [], missed: undefined, why: 'Sudah benar.' }],
  },
} as unknown as AlgorithmLesson;

beforeEach(() => {
  vi.useFakeTimers();
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const panel = () => within(screen.getByRole('region', { name: 'Jawaban' }));
/** Clicks like a browser (focus first) and checks that focus was not dropped on the page. */
const tap = (name: string | RegExp) => {
  const button = screen.getByRole('button', { name });
  button.focus();
  fireEvent.click(button);
  act(() => vi.advanceTimersByTime(200));
  expect(document.activeElement).not.toBe(document.body);
};
const text = () => screen.getByRole('main').textContent;
const props = () => ({ lesson, attempts: [], before: [], onFinish: vi.fn(), next: <p>lanjut nanti</p> });

it('Baca: a neutral guess, the run with marked lines, the purpose, one finish', () => {
  const p = props();
  render(<ReadStageView {...p} />);
  // No examples: they would give the guess away.
  expect(screen.queryByRole('list', { name: 'Contoh' })).toBeNull();
  expect(text()).toContain('Apa hasil jumlah(3)?');

  tap('7');
  const row = (name: string) => within(screen.getByRole('row', { name: new RegExp(`^${name}`) })).getAllByRole('cell').map((cell) => cell.textContent);
  expect(row('Tebakanmu')).toEqual(['7']);
  expect(row('Hasil')).toEqual(['']);
  expect(text()).not.toMatch(/Benar|tepat|cocok/);
  tap('Jalankan');

  const running = () => screen.getByRole('region', { name: 'Kode' }).querySelector('[data-active]')!.textContent;
  expect(running()).toContain('let total');
  const questions = traceQuestions(trace);
  for (let i = 1; i < trace.length; i++) {
    expect(row('Hasil')).toEqual(['']); // a single value is known only once the run ends
    const question = questions.find((q) => q.frame === i);
    tap(question ? question.answer : /Maju/);
  }
  expect(running()).toContain('return total');
  expect(row('Hasil')).toEqual(['6']);
  expect(panel().getByText(/Belum tepat/).closest('[role=status]')!.textContent).toContain('Hasilnya 6, tebakanmu 7.');
  // Looking back does not take the result away.
  tap(/Mundur/);
  expect(row('Hasil')).toEqual(['6']);
  tap('Lanjut');

  tap(/Menyimpan batas/);
  expect(panel().getByRole('alert').textContent).toBe('Itu n.');
  expect(p.onFinish).not.toHaveBeenCalled();
  tap(/Menampung jumlah/);

  const asked = questions.length + 2;
  expect(p.onFinish.mock.calls).toEqual([[{ variant: 'main', passed: true, firstTry: questions.length, total: asked, help: false }]]);
  expect(panel().getByRole('heading', { level: 2 }).textContent).toBe(`${questions.length} dari ${asked} benar di percobaan pertama`);
  expect(panel().getByText('lanjut nanti')).toBeTruthy();
});

it('Baca: an array lands cell by cell, next to a guess that is too short', () => {
  const steps = ['[]', '["a"]', '["a","b"]', '["a","b","c"]'].map((hasil, i) => ({ stepLabel: `langkah ${i}`, variables: { hasil }, note: `catatan ${i}` }));
  const read = { ...lesson.practice!.read, predict: { answer: ['a', 'b', 'c'], wrong: [['a', 'x'], ['c', 'b', 'a']] } };
  const array = { ...lesson, tiers: { ...lesson.tiers, easy: { ...lesson.tiers.easy, trace: steps } }, practice: { ...lesson.practice!, read } };
  render(<ReadStageView {...props()} lesson={array} />);
  tap('["a", "x"]');
  const row = (name: string) => within(screen.getByRole('row', { name: new RegExp(`^${name}`) })).getAllByRole('cell').map((cell) => cell.textContent);
  tap('Jalankan');
  const questions = traceQuestions(steps);
  // Two boxes, not three: the third would say how long the answer is.
  for (const seen of [['', ''], ['"a"', ''], ['"a"', '"b"'], ['"a"', '"b"', '"c"']]) {
    expect(row('Hasil')).toEqual(seen);
    const question = questions.find((q) => q.frame === seen.filter(Boolean).length + 1);
    if (seen.length < 3) tap(question ? question.answer : /Maju/);
  }
  expect(row('Tebakanmu')).toEqual(['"a"', '"x"', '']);
  const status = panel().getByText('1 dari 3 posisi cocok').closest('[role=status]')!;
  expect(status.textContent).toContain('Posisi 2: catatan 2');
});

it('Uji: marked line, right and wrong inputs, reveal, one finish', () => {
  const p = props();
  render(<TestStageView {...p} />);
  const marked = () => screen.getByRole('region', { name: 'Kode' }).querySelector('[data-active]')!.closest('.flex')!.textContent;
  expect(marked()).toContain('let total = 1;');
  expect(marked()).toContain('baris ini salah');

  tap('5');
  expect(panel().getByRole('alert').textContent).toBe('Untuk input ini hasilnya tetap benar: 6.');
  tap('7');
  expect(panel().getByRole('button', { name: /^0\s*Jawaban/ })).toBeTruthy();
  tap(/^0\s*Jawaban/);
  expect(text()).toContain('Kode ini menghasilkan 1, seharusnya 0. Kelebihan satu.');
  expect(text()).toContain('jumlah(0)'); // the line above the explanation keeps the call
  act(() => vi.advanceTimersByTime(5000));
  tap('Lanjut');

  expect(marked()).toContain('total += n;');
  tap('0');
  expect(p.onFinish.mock.calls).toEqual([[{ variant: 'main', passed: true, firstTry: 1, total: 2, help: false }]]);
  tap('Lanjut');
  expect(panel().getByRole('heading', { level: 2 }).textContent).toBe('1 dari 2 benar di percobaan pertama');
  expect(panel().getByText('lanjut nanti')).toBeTruthy();
});

it('Ubah: stopping too early, a changed line tapped again, nothing to change, one finish', () => {
  const p = props();
  render(<ChangeStageView {...p} />);
  expect(text()).toContain('Diminta: jumlah(3) → 32');
  expect(screen.queryByRole('list', { name: 'Contoh' })).toBeNull();

  tap('Baris 3: for (let i = 1; i <= n; i++) {');
  expect(panel().getByRole('alert').textContent).toBe('Perulangan tetap.');
  tap('Baris 2: let total = 0;');
  expect(screen.queryByRole('button', { name: 'Tidak ada yang perlu diganti' })).toBeNull();
  tap('let total = 10;');
  tap('Baris 2: let total = 10;');
  expect(text()).not.toContain('let total = 1;');

  tap('Sudah cukup');
  expect(panel().getByRole('alert').textContent).toBe('Coba hitung 3.');
  tap('Baris 6: return total;');
  tap('return total * 2;');
  tap('Sudah cukup');
  expect(text()).toContain('Karena aturannya berubah.');
  expect(p.onFinish).not.toHaveBeenCalled();
  tap('Lanjut');

  tap('Tidak ada yang perlu diganti');
  expect(text()).toContain('Sudah benar.');
  expect(p.onFinish.mock.calls).toEqual([[{ variant: 'main', passed: true, firstTry: 1, total: 2, help: false }]]);
  tap('Selesai');
  expect(panel().getByRole('heading', { level: 2 }).textContent).toBe('1 dari 2 benar di percobaan pertama');
  expect(panel().getByText('lanjut nanti')).toBeTruthy();
});

it('Ubah: two misses mark the line, then the button', () => {
  render(<ChangeStageView {...props()} />);
  tap('Tidak ada yang perlu diganti');
  tap('Tidak ada yang perlu diganti');
  const line = screen.getByRole('button', { name: 'Baris 2: let total = 0;' });
  expect(line.getAttribute('aria-description')).toBe('jawaban');
  tap('Baris 2: let total = 0;');
  tap('let total = 10;');
  tap('Baris 6: return total;');
  tap('return total * 2;');
  tap('Baris 1: function jumlah(n) {');
  tap('Baris 3: for (let i = 1; i <= n; i++) {');
  expect(screen.getByRole('button', { name: /Sudah cukup/ }).textContent).toContain('Jawaban');
});

it('a lesson without practice renders nothing', () => {
  const bare = { ...props(), lesson: { ...lesson, practice: undefined } };
  for (const View of [ReadStageView, TestStageView, ChangeStageView]) {
    expect(render(<View {...bare} />).container.innerHTML).toBe('');
  }
});
