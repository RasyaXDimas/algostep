// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EditorView } from '@uiw/react-codemirror';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HardStageView from '@/components/HardStageView';
import lesson from '@/data/lessons/09-two-sum';
import { loadLesson } from '@/data/lessons';
import type { HardEvaluationResult } from '@/engine/hardEvaluator';
import type { Attempt } from '@/engine/learner';
import { loadDraft, saveDraft } from '@/store/attempts';

const WRONG = 'function duaAngka(arr, target) {\n  return [];\n}';
const RIGHT = lesson.tiers.hard.samples[0].code;
const NESTED = lesson.tiers.hard.samples.find((s) => s.expectPass && !s.code.includes('Map'))!.code;

const mount = (code?: string, attempts: Attempt[] = []) => {
  if (code !== undefined) saveDraft('two-sum', { code });
  const onFinish = vi.fn();
  const view = render(
    <HardStageView lesson={lesson} attempts={attempts} before={[]} onFinish={onFinish} next={<button>Lanjut</button>} problemId="main" onProblem={() => {}} />,
  );
  return { ...view, onFinish };
};
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const run = async (summary: RegExp) => {
  click('Jalankan');
  await screen.findAllByText(summary);
};

// jsdom has no layout; the editor measures its text after an edit.
Range.prototype.getClientRects = () => [] as unknown as DOMRectList;

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it('Python: says what is loading, keeps the code when that fails, and has its own draft', async () => {
  const workers: FakeWorker[] = [];
  class FakeWorker {
    onmessage?: (event: { data: unknown }) => void;
    asked = 0;
    constructor() {
      workers.push(this);
    }
    postMessage() {
      this.asked++;
    }
    terminate() {}
    say = (data: unknown) => act(async () => this.onmessage?.({ data }));
  }
  vi.stubGlobal('Worker', FakeWorker);
  try {
    const python = await loadLesson('fizzbuzz', 'py');
    saveDraft('fizzbuzz', { code: 'punya JavaScript' });
    render(<HardStageView lesson={python} attempts={[]} before={[]} onFinish={() => {}} next={null} problemId="main" onProblem={() => {}} />);
    expect(EditorView.findFromDOM(document.querySelector('.cm-editor')!)!.state.doc.toString()).toBe(python.tiers.hard.starterCode);
    expect(screen.getByRole('status').textContent).toContain('Menyiapkan Python');

    await workers[0].say('failed');
    expect(screen.queryByText(/Menyiapkan Python/)).toBeNull();
    // The next run starts over, and still cannot load.
    click('Jalankan');
    await workers[1].say('failed');
    expect(await screen.findByText(/gagal dimuat. Kodemu aman/)).toBeTruthy();

    click('Jalankan');
    await workers[2].say('ready');
    expect(workers[2].asked).toBe(1);
    const one = { label: 'x', expected: ['1'], actual: null, passed: false, error: null };
    await workers[2].say({ compileError: null, missingFunction: false, infiniteLoopDetected: false, allPassed: false, passCount: 0, results: [one] } satisfies HardEvaluationResult);
    expect(screen.getAllByText('None')[0]).toBeTruthy();
  } finally {
    vi.unstubAllGlobals();
  }
});

describe('HardStageView', () => {
  it('shows the first failing test and keeps the draft', async () => {
    const { onFinish } = mount(WRONG);
    for (let i = 0; i < 3; i++) await run(/dari 7 lulus/);
    expect(screen.getAllByText('Gagal')[0]).toBeTruthy();
    expect(screen.getByText('arr = [4, 1, 5, 7], target = 9')).toBeTruthy();
    expect(screen.queryByText(/Hash map/)).toBeNull();
    expect(onFinish).not.toHaveBeenCalled();
    expect(loadDraft('two-sum').code).toBe(WRONG);
  });

  it('reports a pass once, without help', async () => {
    const { onFinish } = mount(RIGHT);
    await run(/7 dari 7 lulus/);
    await run(/7 dari 7 lulus/);
    expect(onFinish.mock.calls).toEqual([[{ variant: 'main', passed: true, firstTry: 1, total: 1, help: false }]]);
    expect(screen.getByText('2 tes tersembunyi lulus')).toBeTruthy();
    expect(screen.queryByText(/-5, 2, -4/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Soal serupa di LeetCode (nomor 1)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Lanjut' })).toBeTruthy();
  });

  it('celebrates the run that passed, once', async () => {
    const { container } = mount(RIGHT);
    const stairs = () => [container.querySelectorAll('p [aria-hidden] > span').length > 0, container.querySelector('.animate-climb') !== null];
    await run(/dari \d+ lulus/);
    expect(stairs()).toEqual([true, true]);
    click('Tutup');
    click('Petunjuk');
    expect(stairs()).toEqual([true, false]);
  });

  it('remembers that the pseudocode was opened', async () => {
    const first = mount(RIGHT);
    click('Petunjuk');
    click('Buka pseudocode');
    expect(loadDraft('two-sum').help).toBe(false);
    click('Tetap buka pseudocode');
    await run(/7 dari 7 lulus/);
    expect(first.onFinish.mock.calls[0][0].help).toBe(true);
    first.unmount();
    const { onFinish } = mount();
    expect(screen.getByText('Pseudocode')).toBeTruthy();
    await run(/7 dari 7 lulus/);
    expect(onFinish.mock.calls[0][0].help).toBe(true);
  });

  it('gives up after a confirmation', async () => {
    const { onFinish } = mount(WRONG);
    click('Petunjuk');
    click('Saya buntu');
    expect(onFinish).not.toHaveBeenCalled();
    click('Ya, tampilkan jawabannya');
    expect(onFinish.mock.calls).toEqual([[{ variant: 'main', passed: false, firstTry: 0, total: 1, help: true }]]);
    expect(screen.getByRole('region', { name: 'Kode' }).textContent).toContain('new Map');
    expect(loadDraft('two-sum')).toEqual({ code: WRONG, help: true });
  });

  it('starts a due review from an empty editor and keeps the old code', async () => {
    saveDraft('two-sum', { help: true });
    const old: Attempt = { lessonId: 'two-sum', tier: 'hard', variant: 'main', kind: 'learn', passed: true, firstTry: 1, total: 1, help: true, at: 1 };
    mount(RIGHT, [old]);
    const editor = screen.getByRole('textbox', { name: 'Editor kode' });
    expect(EditorView.findFromDOM(editor)?.state.doc.toString()).toBe(lesson.tiers.hard.starterCode);
    expect(screen.queryByText('Pseudocode')).toBeNull();
    expect(loadDraft('two-sum').code).toBe(RIGHT);
  });

  it('runs with Ctrl+Enter in the editor without changing the code', async () => {
    mount(WRONG);
    const editor = screen.getByRole('textbox', { name: 'Editor kode' });
    fireEvent.keyDown(editor, { key: 'Enter', keyCode: 13, ctrlKey: true });
    await screen.findAllByText(/dari 7 lulus/);
    expect(EditorView.findFromDOM(editor)?.state.doc.toString()).toBe(WRONG);
  });

  it('erases code only after a second press', () => {
    mount(WRONG);
    click('Mulai dari awal');
    expect(loadDraft('two-sum').code).toBe(WRONG);
    click('Yakin? Kodemu akan hilang');
    expect(loadDraft('two-sum').code).toBe(lesson.tiers.hard.starterCode);
  });

  const codeInEditor = () => EditorView.findFromDOM(screen.getByRole('textbox', { name: 'Editor kode' }))!;
  const type = (code: string) =>
    act(() => codeInEditor().dispatch({ changes: { from: 0, to: codeInEditor().state.doc.length, insert: code } }));

  it('invites a second approach without touching the first result', async () => {
    const { onFinish } = mount(RIGHT);
    expect(screen.queryByRole('button', { name: 'Coba cara lain' })).toBeNull();
    await run(/7 dari 7 lulus/);
    click('Coba cara lain');
    expect(codeInEditor().state.doc.toString()).toBe(lesson.tiers.hard.starterCode);
    expect(screen.getAllByText(/Kali ini tanpa "Hash map"/).length).toBeGreaterThan(0);
    expect(document.activeElement).not.toBe(document.body);

    // The written hints lead to the first approach and would count as help.
    click('Petunjuk');
    expect(screen.getByText('Dua loop · O(n²)')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Buka pseudocode' })).toBeNull();

    type(RIGHT);
    await run(/7 dari 7 lulus/);
    expect(screen.getByText('Lulus, tapi masih memakai "Hash map".')).toBeTruthy();
    type(NESTED);
    await run(/7 dari 7 lulus/);
    expect(screen.getByText('Dua cara berbeda untuk soal yang sama.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Coba cara lain' })).toBeNull();

    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(loadDraft('two-sum')).toEqual({ code: RIGHT, help: false });
  });

  it('brings back an unfinished second approach', async () => {
    const first = mount(RIGHT);
    await run(/7 dari 7 lulus/);
    click('Coba cara lain');
    type(WRONG);
    first.unmount();
    mount();
    expect(codeInEditor().state.doc.toString()).toBe(RIGHT);
    await run(/7 dari 7 lulus/);
    click('Coba cara lain');
    expect(codeInEditor().state.doc.toString()).toBe(WRONG);
  });

  it('brings back a second approach that was started during a review', async () => {
    const old: Attempt = { lessonId: 'two-sum', tier: 'hard', variant: 'main', kind: 'learn', passed: true, firstTry: 1, total: 1, help: false, at: 1 };
    const first = mount(undefined, [old]);
    type(RIGHT);
    await run(/7 dari 7 lulus/);
    click('Coba cara lain');
    type(WRONG);
    first.unmount();
    mount(RIGHT, [old, { ...old, kind: 'review', at: Date.now() }]);
    await run(/7 dari 7 lulus/);
    click('Coba cara lain');
    expect(codeInEditor().state.doc.toString()).toBe(WRONG);
  });

  it('undo does not bring the passed code into the second approach', async () => {
    mount(RIGHT);
    await run(/7 dari 7 lulus/);
    click('Coba cara lain');
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Editor kode' }), { key: 'z', code: 'KeyZ', keyCode: 90, ctrlKey: true });
    expect(codeInEditor().state.doc.toString()).toBe(lesson.tiers.hard.starterCode);
  });

  it('does not invite anyone after giving up', async () => {
    mount(RIGHT);
    click('Petunjuk');
    click('Saya buntu');
    click('Ya, tampilkan jawabannya');
    await run(/7 dari 7 lulus/);
    expect(screen.queryByRole('button', { name: 'Coba cara lain' })).toBeNull();
  });
});
