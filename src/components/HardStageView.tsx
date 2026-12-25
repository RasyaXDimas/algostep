import { useEffect, useMemo, useRef, useState } from 'react';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { oneDarkTheme } from '@codemirror/theme-one-dark';
import { tags } from '@lezer/highlight';
import CodeMirror, { EditorView, keymap, Prec, type Extension, type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { CheckIcon, ChevronDownIcon, PlayIcon, RotateCcwIcon, TriangleAlertIcon, XIcon } from 'lucide-react';
import { CodePanel, plainLines, renderMessage, StageLayout, SYN_CLASS, type StageProps } from '@/components/stage';
import { StageProgress } from '@/components/StageProgress';
import { Button } from '@/components/ui/button';
import { LESSONS } from '@/data/lessons';
import { codeLines } from '@/data/lessons/helpers';
import { allTests, analyzeHardCode, type HardCodeAnalysis, type HardEvaluationResult, type TestCaseResult } from '@/engine/hardEvaluator';
import { lessonState } from '@/engine/learner';
import { closeEngine, runHardCodeSandboxed, warmUp } from '@/engine/sandboxRunner';
import { showCall, showValue } from '@/lib/show';
import { cn } from '@/lib/utils';
import { loadDraft, saveDraft } from '@/store/attempts';
import { INDENT, LANGS, type ApproachRule, type Lang } from '@/types/curriculum';

/** Most used first, counted over the sample solutions of all lessons. */
const SYMBOLS: Record<Lang, string[]> = {
  js: [...`;=(){}.+[]',-<>!%*&|/"`],
  py: [...`:=()[]._,'+-<>!%*#{}/"`],
  ts: [...`;=(){}:.+[]',-<>!%*&|/"`],
};
/** What the first run needs, measured compressed. */
const DOWNLOAD: Record<Lang, string> = { js: '', py: 'sekitar 6 MB', ts: 'sekitar 1 MB' };
const LEAVE_EDITOR = 'Di editor, Tab membuat indentasi. Untuk keluar, tekan Escape lalu Tab.';
const LOOP_TEXT = 'Kodemu tidak berhenti: ada perulangan yang berjalan terus. Periksa syarat berhentinya dan nilai yang berubah tiap putaran.';

const BASIC_SETUP = { autocompletion: false, completionKeymap: false, foldGutter: false, foldKeymap: false };
/** Same dark panel as CodePanel; must outrank one-dark. */
const PANEL_THEME = Prec.highest(
  EditorView.theme({ '&, .cm-gutters': { backgroundColor: 'var(--color-code)' }, '.cm-activeLineGutter': { backgroundColor: 'transparent' } }, { dark: true }),
);
/** The colours of CodePanel. */
const SYNTAX = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.operatorKeyword], class: SYN_CLASS.kw },
    { tag: [tags.function(tags.variableName), tags.function(tags.definition(tags.variableName)), tags.function(tags.propertyName)], class: SYN_CLASS.fn },
    { tag: [tags.string, tags.special(tags.string), tags.regexp], class: SYN_CLASS.str },
    { tag: [tags.number, tags.bool, tags.null], class: SYN_CLASS.num },
    { tag: tags.operator, class: SYN_CLASS.op },
    { tag: tags.punctuation, class: SYN_CLASS.punc },
    { tag: tags.comment, class: SYN_CLASS.cm },
    { tag: [tags.variableName, tags.propertyName], class: SYN_CLASS.var },
  ]),
);

const ApproachList = ({ approaches }: { approaches: ApproachRule[] }) => (
  <ul className="list-inside list-disc">
    {approaches.map((a) => (
      <li key={a.id}>
        {a.label} · {a.complexity}
      </li>
    ))}
  </ul>
);

function Test({ test, input, lang }: { test: TestCaseResult; input: string; lang: Lang }) {
  const Icon = test.passed ? CheckIcon : XIcon;
  const actual =
    test.error === '__INFINITE_LOOP__' ? 'tidak selesai' : test.error ? `error: ${test.error}` : (test.shown ?? showValue(test.actual, lang));
  return (
    <div className="min-w-0 text-sm">
      <p className="flex items-start gap-1.5 font-medium">
        <span className={cn('flex shrink-0 items-center gap-1', test.passed ? 'text-green-700 dark:text-green-400' : 'text-destructive')}>
          <Icon aria-hidden className="size-4" />
          {test.passed ? 'Lulus' : 'Gagal'}
        </span>
        <span className="min-w-0 wrap-anywhere">{renderMessage(test.label)}</span>
      </p>
      <dl className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 wrap-anywhere">
        <dt className="text-muted-foreground">Masukan</dt>
        <dd className="font-mono">{input}</dd>
        <dt className="text-muted-foreground">Seharusnya</dt>
        <dd className="font-mono">{showValue(test.expected, lang)}</dd>
        <dt className="text-muted-foreground">Hasilmu</dt>
        <dd className="font-mono">{actual}</dd>
      </dl>
      {test.tip && <p className="mt-1">{renderMessage(test.tip)}</p>}
    </div>
  );
}

export type HardStageViewProps = StageProps & { problemId: string; onProblem: (id: string) => void };

export default function HardStageView({ lesson, attempts, onFinish, next, problemId, onProblem }: HardStageViewProps) {
  const sibling = lesson.siblings.find((s) => s.id === problemId);
  const stage = sibling ?? lesson.tiers.hard;
  const fnName = sibling?.fnName ?? lesson.fnName;
  const lang = lesson.lang ?? 'js';
  // A due review starts from an empty editor. Its date is in the name, so the old code and older reviews stay untouched.
  const [review] = useState(() => {
    const due = lessonState(attempts, lesson.id).reviewDue;
    return due !== null && due <= Date.now() ? `@${due}` : '';
  });
  const problem = `${lang === 'js' ? '' : `${lang}/`}${sibling?.id ?? lesson.id}`;
  const draftId = problem + review;
  const variant = sibling?.id ?? 'main';
  const meta = LESSONS.find((l) => l.id === lesson.id);
  const leetcode = sibling ? sibling.leetcode : meta?.leetcode;
  const tests = allTests(stage);
  const params = (/\(([^)]*)\)/.exec(stage.starterCode)?.[1] ?? '').split(',').map((p) => p.split(':')[0].trim());
  const inputOf = (i: number) => tests[i].args.map((arg, j) => `${params[j] || `nilai ${j + 1}`} = ${showValue(arg, lang)}`).join(', ');

  const [code, setCode] = useState(() => loadDraft(draftId).code ?? stage.starterCode);
  const [pseudo, setPseudo] = useState(() => loadDraft(draftId).help);
  const [hintsOpen, setHintsOpen] = useState(pseudo);
  const [panelOpen, setPanelOpen] = useState(pseudo);
  const [confirm, setConfirm] = useState<'reset' | 'pseudo' | 'stuck' | null>(null);
  const [run, setRun] = useState<{ result: HardEvaluationResult; analysis: HardCodeAnalysis } | null>(null);
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState<'loading' | 'ready' | 'failed'>(lang === 'js' ? 'ready' : 'loading');
  const [outcome, setOutcome] = useState<'passed' | 'stuck' | null>(null);
  /** The stairs play once, for the run that passed. */
  const [wave, setWave] = useState(false);
  /** The approach to leave out in "Coba cara lain", an extra round that is never recorded. */
  const [avoid, setAvoid] = useState<ApproachRule | null>(null);
  const [solvedBefore] = useState(
    () => new Set(attempts.filter((a) => a.lessonId === lesson.id && a.tier === 'hard' && a.passed).map((a) => a.variant)),
  );

  const editor = useRef<ReactCodeMirrorRef>(null);
  const hintButton = useRef<HTMLButtonElement>(null);
  const summary = useRef<HTMLParagraphElement>(null);
  const running = useRef(false);
  const reported = useRef(false);
  const touched = useRef(false);
  const toFocus = useRef<'pseudo' | 'sample' | null>(null);
  const grab = (name: 'pseudo' | 'sample') => (el: HTMLElement | null) => {
    if (el && toFocus.current === name) {
      toFocus.current = null;
      el.focus();
    }
  };

  const change = (value: string) => {
    setCode(value);
    setConfirm(null);
    saveDraft(avoid ? otherDraft(avoid) : draftId, { code: value });
  };

  // Its own draft, so the code that passed is never overwritten. Not named after the review, which is over by the next visit.
  const otherDraft = (approach: ApproachRule) => `${problem}~${approach.id}`;
  const tryOther = (approach: ApproachRule) => {
    setAvoid(approach);
    setCode(loadDraft(otherDraft(approach)).code ?? stage.starterCode);
    setRun(null);
    setPanelOpen(false);
    hintButton.current?.focus();
  };

  const finish = (passed: boolean, help: boolean) => {
    setOutcome(passed ? 'passed' : 'stuck');
    if (reported.current) return;
    reported.current = true;
    onFinish({ variant, passed, firstTry: passed ? 1 : 0, total: 1, help });
  };

  const runCode = async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      const result = await runHardCodeSandboxed(code, fnName, tests, lang);
      setEngine(result.loadFailed ? 'failed' : 'ready');
      setRun({ result, analysis: analyzeHardCode(code, stage, lang) });
      setPanelOpen(true);
      setHintsOpen(false);
      setConfirm(null);
      // Giving up already ended this visit; a later pass only updates the results.
      const first = result.allPassed && !reported.current;
      setWave(first);
      if (first) finish(true, loadDraft(draftId).help);
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  const runRef = useRef(runCode);
  runRef.current = runCode;

  const [syntax, setSyntax] = useState<Extension>(() => (lang === 'py' ? [] : javascript({ typescript: lang === 'ts' })));
  const [base] = useState(() => [
    indentUnit.of(INDENT[lang]),
    // Replaces the default Mod-Enter (insert blank line), which would edit the code on every run.
    Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (void runRef.current(), true) }])),
    EditorView.lineWrapping,
    EditorView.contentAttributes.of({ 'aria-label': 'Editor kode', 'aria-description': LEAVE_EDITOR }),
    PANEL_THEME,
    SYNTAX,
  ]);
  const extensions = useMemo(() => [syntax, base], [syntax, base]);

  useEffect(() => {
    let left = false;
    if (lang === 'py') void import('@codemirror/lang-python').then((m) => left || setSyntax(m.python()), () => {}); // only colours are missing then
    void warmUp(lang).then((ok) => left || setEngine(ok ? 'ready' : 'failed'));
    return () => {
      left = true;
      closeEngine(lang);
    };
  }, [lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      void runRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    summary.current?.scrollIntoView?.({ block: 'nearest' });
  }, [run]);

  const insert = (text: string) => {
    const view = editor.current?.view;
    if (!view) return;
    view.dispatch(view.state.replaceSelection(text), { scrollIntoView: true, userEvent: 'input.type' });
    view.focus();
  };

  const stuck = () => {
    if (confirm !== 'stuck') return setConfirm('stuck');
    saveDraft(draftId, { help: true });
    setConfirm(null);
    setHintsOpen(false);
    setRun(null);
    toFocus.current = 'sample';
    finish(false, true);
  };

  const openPseudo = () => {
    if (confirm !== 'pseudo') return setConfirm('pseudo');
    saveDraft(draftId, { help: true });
    setConfirm(null);
    toFocus.current = 'pseudo';
    setPseudo(true);
  };

  const reset = () => {
    if (code === stage.starterCode) return;
    if (confirm !== 'reset') return setConfirm('reset');
    change(stage.starterCode);
    setRun(null);
  };

  const sample = outcome === 'stuck' ? stage.samples.find((s) => s.expectPass)?.code : undefined;
  const hintsShown = panelOpen && hintsOpen;

  const result = run?.result;
  const passCount = result?.passCount ?? 0;
  const message = result && !result.loadFailed ? `${passCount} dari ${tests.length} lulus` : '';
  const trouble = !result
    ? null
    : result.loadFailed
      ? 'Pemeriksa kode gagal dimuat. Kodemu aman. Periksa koneksi internetmu, lalu jalankan lagi.'
      : result.compileError
        ? `Kodemu belum bisa dijalankan: ${result.compileError}`
        : result.missingFunction
          ? `Fungsi \`${fnName}\` tidak ditemukan. Jangan ubah nama fungsinya.`
          : result.infiniteLoopDetected
            ? LOOP_TEXT
            : null;
  const rows = result?.results.map((test, i) => ({ test, i })) ?? [];
  const firstFail = rows.find((r) => !r.test.passed);
  // Passing hidden tests stay secret: only their number is shown.
  const rest = rows.filter((r) => r !== firstFail && !(r.test.hidden && r.test.passed));
  const hiddenPassed = rows.filter((r) => r.test.hidden && r.test.passed).length;
  const detected = run?.analysis.detectedApproach;
  // Style notes wait until the code works; notes about a real bug help while it does not.
  const notes = (run?.analysis.notes ?? []).filter((note) => result?.allPassed || note.severity === 'bug');
  const others = stage.approaches.filter((a) => a.id !== detected?.id);

  const panel = panelOpen && (hintsOpen || run || sample) && (
    <>
      <Button
        variant="outline"
        // The negative margin puts it on the same row as the heading below.
        className="sticky top-0 z-10 -mb-14 min-h-11 shrink-0 self-end bg-card px-4 dark:bg-card"
        onClick={() => {
          setPanelOpen(false);
          setWave(false);
          setConfirm(null);
          hintButton.current?.focus();
        }}
      >
        <XIcon aria-hidden /> Tutup
      </Button>

      {hintsOpen && (
        <div className="flex min-w-0 shrink-0 flex-col items-start gap-2 text-sm">
          <h2 className="flex min-h-11 items-center text-base font-medium">Petunjuk</h2>
          {/* The written hints lead to one approach, which may be the one to leave out now. */}
          {avoid ? (
            <p>Cara lain untuk soal ini:</p>
          ) : (
            <p className="leading-relaxed whitespace-pre-wrap wrap-anywhere">{renderMessage(stage.hints[0])}</p>
          )}
          {avoid ? (
            <ApproachList approaches={stage.approaches.filter((a) => a.id !== avoid.id)} />
          ) : pseudo ? (
            <div ref={grab('pseudo')} tabIndex={-1} className="w-full outline-none">
              <h3 className="font-medium">Pseudocode</h3>
              <p className="mt-1 font-mono whitespace-pre-wrap wrap-anywhere">{renderMessage(stage.hints[1])}</p>
            </div>
          ) : (
            <>
              {confirm === 'pseudo' && (
                <p role="alert" className="text-amber-700 dark:text-amber-400">
                  Soal ini nanti berstatus selesai, bukan dikuasai. Soal saudaranya masih bisa.
                </p>
              )}
              <Button variant="outline" className="min-h-11 px-4" onClick={openPseudo}>
                {confirm === 'pseudo' ? 'Tetap buka pseudocode' : 'Buka pseudocode'}
              </Button>
            </>
          )}
          {!outcome && (
            <>
              {confirm === 'stuck' && (
                <p role="alert" className="text-amber-700 dark:text-amber-400">
                  Kamu akan melihat contoh jawaban, dan soal ini dicatat belum lulus.
                </p>
              )}
              <Button variant="ghost" className="min-h-11 px-4" onClick={stuck}>
                {confirm === 'stuck' ? 'Ya, tampilkan jawabannya' : 'Saya buntu'}
              </Button>
            </>
          )}
        </div>
      )}

      {result && (
        <div className="flex min-w-0 shrink-0 flex-col gap-3">
          <p ref={summary} className="flex min-h-11 items-center gap-3 font-medium">
            {result.allPassed && outcome === 'passed' && !avoid && <StageProgress attempts={attempts} lessonId={lesson.id} climb={wave} className="h-9 w-18" />}
            {message}
          </p>
          {trouble && (
            <p className="flex items-start gap-1.5 text-sm text-destructive wrap-anywhere">
              <XIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span className="min-w-0">{result.compileError ? trouble : renderMessage(trouble)}</span>
            </p>
          )}
          {firstFail && <Test test={firstFail.test} input={inputOf(firstFail.i)} lang={lang} />}
          {notes.map((note) => (
            <p key={note.id} className="flex items-start gap-1.5 text-sm">
              <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-600" />
              <span className="min-w-0">{renderMessage(note.message)}</span>
            </p>
          ))}
          {result.allPassed && outcome === 'stuck' && (
            <p className="text-sm">Kode ini lulus, tetapi belum dicatat karena contoh jawabannya sudah terbuka. Pilih Ulangi untuk mencobanya lagi.</p>
          )}
          {rest.length > 0 && (
            <details className="group text-sm">
              <summary className="flex min-h-11 cursor-pointer items-center gap-1 font-medium">
                Lihat semua tes <ChevronDownIcon aria-hidden className="size-4 group-open:rotate-180" />
              </summary>
              <div className="flex flex-col gap-3 pt-1">
                {rest.map((r) => (
                  <Test key={r.i} test={r.test} input={inputOf(r.i)} lang={lang} />
                ))}
              </div>
            </details>
          )}
          {hiddenPassed > 0 && <p className="text-sm text-muted-foreground">{hiddenPassed} tes tersembunyi lulus</p>}
          {result.allPassed && (
            <div className="flex flex-col gap-2 border-t pt-3 text-sm">
              {avoid && detected && (
                <p className="font-medium">
                  {detected.id === avoid.id ? `Lulus, tapi masih memakai "${avoid.label}".` : 'Dua cara berbeda untuk soal yang sama.'}
                </p>
              )}
              {detected && (
                <p className="font-medium">
                  Caramu: {detected.label} · {detected.complexity}
                </p>
              )}
              {detected?.note && <p>{renderMessage(detected.note)}</p>}
              {others.length > 0 && (
                <div>
                  <p className="text-muted-foreground">{detected ? 'Cara lain' : 'Cara yang umum'}</p>
                  <ApproachList approaches={others} />
                </div>
              )}
              {outcome === 'passed' && !avoid && detected && others.length > 0 && (
                <Button variant="outline" className="min-h-11 self-start px-4" onClick={() => tryOther(detected)}>
                  Coba cara lain
                </Button>
              )}
              {leetcode && (
                <a
                  href={`https://leetcode.com/problems/${leetcode.slug}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center self-start font-medium underline underline-offset-4"
                >
                  Soal serupa di LeetCode (nomor {leetcode.number})
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {sample && (
        <div ref={grab('sample')} tabIndex={-1} className="flex shrink-0 flex-col gap-2 outline-none">
          <h2 className="flex min-h-11 items-center pr-24 text-sm font-medium">Contoh jawaban. Kodemu tetap ada di editor.</h2>
          <div className="flex max-h-80 flex-col">
            <CodePanel lines={plainLines(codeLines(sample, lang))} />
          </div>
        </div>
      )}
    </>
  );

  const bar = (
    <div className="flex min-w-0 flex-col gap-2">
      <p aria-live="polite" className="sr-only">
        {busy ? '' : message}
      </p>
      {outcome && next}
      {engine === 'loading' && (
        <p role="status" className="text-xs text-muted-foreground">
          Menyiapkan {LANGS[lang]}, {DOWNLOAD[lang]}, cukup sekali. Kamu sudah bisa mulai menulis.
        </p>
      )}
      {/* On touch screens this row and the symbol row take turns, so the editor keeps its height and "Jalankan" its place. */}
      {lesson.siblings.length > 0 && (
        <label className={cn('flex items-center gap-2 text-sm pointer-coarse:group-has-[.cm-focused]/stage:hidden', outcome && 'max-lg:hidden')}>
          <span>Soal</span>
          <select
            value={variant}
            onChange={(e) => onProblem(e.target.value)}
            className="min-h-11 w-full min-w-0 truncate rounded-lg border border-input bg-background px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:text-base"
          >
            {[{ id: 'main', title: meta?.title ?? 'Soal utama' }, ...lesson.siblings].map((p) => {
              const solved = solvedBefore.has(p.id) || (p.id === variant && outcome === 'passed');
              return (
                <option key={p.id} value={p.id}>
                  {solved ? `✓ ${p.title} (lulus)` : p.title}
                </option>
              );
            })}
          </select>
        </label>
      )}
      <div role="group" aria-label="Simbol" className="hidden gap-1 overflow-x-auto overscroll-x-contain pointer-coarse:group-has-[.cm-focused]/stage:flex">
        {[INDENT[lang], ...SYMBOLS[lang]].map((symbol) => (
          <Button
            key={symbol}
            variant="outline"
            className="min-h-11 min-w-11 shrink-0 font-mono text-base"
            aria-label={symbol === INDENT[lang] ? 'Indentasi' : undefined}
            // Keeps the editor focused, so the on-screen keyboard stays open.
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => insert(symbol)}
          >
            {symbol === INDENT[lang] ? '⇥' : symbol}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          // Once there is a next step, that is the one that stands out.
          variant={outcome && !avoid ? 'outline' : 'default'}
          className="min-h-11 px-4"
          aria-disabled={busy}
          onPointerDown={(e) => {
            touched.current = e.pointerType === 'touch';
          }}
          onClick={() => {
            // Closes the on-screen keyboard so the result is visible.
            if (touched.current) editor.current?.view?.contentDOM.blur();
            touched.current = false;
            void runCode();
          }}
        >
          <PlayIcon aria-hidden /> {busy ? (engine === 'loading' ? 'Menyiapkan…' : 'Menjalankan…') : 'Jalankan'}
        </Button>
        <Button
          ref={hintButton}
          variant="outline"
          className="min-h-11 px-3"
          aria-expanded={hintsShown}
          onClick={() => {
            setConfirm(null);
            setHintsOpen(!hintsShown);
            if (!hintsShown) setPanelOpen(true);
          }}
        >
          Petunjuk
        </Button>
        <Button
          variant="ghost"
          className={cn('min-h-11 min-w-11 px-3 aria-disabled:opacity-50', confirm === 'reset' && 'text-destructive')}
          aria-disabled={code === stage.starterCode}
          onClick={reset}
          onBlur={() => setConfirm((c) => (c === 'reset' ? null : c))}
        >
          <RotateCcwIcon aria-hidden />
          <span className={cn(confirm !== 'reset' && 'sr-only lg:not-sr-only')}>
            {confirm === 'reset' ? 'Yakin? Kodemu akan hilang' : 'Mulai dari awal'}
          </span>
        </Button>
      </div>
    </div>
  );

  return (
    <StageLayout
      // The pictures are about the main problem.
      lesson={sibling ? undefined : lesson}
      mission={`${avoid ? `Kali ini tanpa "${avoid.label}". ` : review ? 'Ulasan dari editor kosong. ' : ''}${stage.mission}`}
      // Not stageExamples(): a sibling problem has its own function and tests.
      examples={stage.tests.slice(0, 2).map((t) => `${showCall(fnName, t.args, lang)} → ${showValue(t.expected, lang)}`)}
      fillCode
      code={
        <CodeMirror
          // A new editor for the extra round, so undo cannot bring the passed code into it.
          key={avoid?.id}
          ref={editor}
          value={code}
          onChange={change}
          theme={oneDarkTheme}
          extensions={extensions}
          basicSetup={BASIC_SETUP}
          height="100%"
          className="min-h-0 min-w-0 flex-1 overflow-hidden rounded-lg border border-code bg-code text-sm scheme-dark dark:border-border pointer-coarse:text-base"
        />
      }
      panel={panel || undefined}
      emptyPanel={`Hasil tes muncul di sini. ${LEAVE_EDITOR}${review ? ' Kode lamamu tetap tersimpan dan muncul lagi setelah ulasan ini.' : ''}`}
      bar={bar}
    />
  );
}
