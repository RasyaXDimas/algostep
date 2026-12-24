// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EditorView } from '@uiw/react-codemirror';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HardStageView from '@/components/HardStageView';
import lesson from '@/data/lessons/09-two-sum';
import type { Attempt } from '@/engine/learner';
import { loadDraft, saveDraft } from '@/store/attempts';

const WRONG = 'function duaAngka(arr, target) {\n  return [];\n}';
const RIGHT = lesson.tiers.hard.samples[0].code;

const mount = (code?: string, attempts: Attempt[] = []) => {
  if (code !== undefined) saveDraft('two-sum', { code });
  const onFinish = vi.fn();
  const view = render(
    <HardStageView lesson={lesson} attempts={attempts} onFinish={onFinish} next={<button>Lanjut</button>} problemId="main" onProblem={() => {}} />,
  );
  return { ...view, onFinish };
};
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const run = async (summary: RegExp) => {
  click('Jalankan');
  await screen.findAllByText(summary);
};

afterEach(() => {
  cleanup();
  localStorage.clear();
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
});
