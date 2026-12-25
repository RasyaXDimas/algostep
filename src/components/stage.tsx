import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDownIcon } from 'lucide-react';
import { IntroButton } from '@/components/Intro';
import type { Log } from '@/engine/learner';
import { showCall, showValue } from '@/lib/show';
import { cn } from '@/lib/utils';
import type { AlgorithmLesson, CodeLinePart, SyntaxKind } from '@/types/curriculum';

/** What a stage reports when it ends. The shell adds lessonId, tier, kind and time. */
export type StageResult = Pick<Log[number], 'variant' | 'passed' | 'firstTry' | 'total' | 'help'>;

export interface StageProps {
  lesson: AlgorithmLesson;
  /** Log so far. It grows when the stage finishes, so read it once at mount (useState initializer). */
  attempts: Log;
  /** Log from before the stage finished; the same as `attempts` until then. */
  before: Log;
  onFinish: (result: StageResult) => void;
  /** What to do next; show it once the stage has finished. */
  next: ReactNode;
}

// Stable identity: focuses once when the element appears, so focus is not left on the page.
export const focusOnMount = (el: HTMLElement | null) => el?.focus();

export const SYN_CLASS: Record<SyntaxKind, string> = {
  kw: 'text-rose-400',
  fn: 'text-yellow-200',
  str: 'text-emerald-300',
  num: 'text-sky-300',
  op: 'text-zinc-300',
  punc: 'text-zinc-400',
  var: 'text-zinc-100',
  cm: 'text-zinc-400 italic',
};

/** Splits on backtick pairs; odd segments are code. Output stays React text nodes, so no HTML injection. */
export function renderMessage(message: string) {
  return message.split(/`([^`]+)`/).map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] wrap-anywhere text-foreground">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

/** First two Hard tests as "call → result". */
export const stageExamples = (lesson: AlgorithmLesson): string[] =>
  lesson.tiers.hard.tests.slice(0, 2).map((t) => `${showCall(lesson.fnName, t.args, lesson.lang)} → ${showValue(t.expected, lesson.lang)}`);

/** Phones show the first line; tapping opens the rest. Desktops, and `always`, show everything. */
function Mission({ text, examples = [], always, lead, lesson }: { text: string; examples?: string[]; always?: boolean; lead?: boolean; lesson?: AlgorithmLesson }) {
  const [tapped, setTapped] = useState(false);
  const open = always || tapped;
  return (
    // A sideways phone with the keyboard open has room for the editor only.
    <div className="shrink-0 text-sm lg:pb-3 lg:low:pb-2 wide:short:group-has-[.cm-focused]/stage:hidden">
      <div className="flex items-start gap-2">
        {!always && (
          <button
            type="button"
            aria-expanded={tapped}
            onClick={() => setTapped(!tapped)}
            className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left text-muted-foreground lg:hidden"
          >
            <span className={cn('min-w-0 flex-1', !tapped && cn('line-clamp-1', lead && 'mid:line-clamp-2'))}>{renderMessage(text)}</span>
            <ChevronDownIcon aria-hidden className={cn('size-4 shrink-0 text-muted-foreground', tapped && 'rotate-180')} />
          </button>
        )}
        <p className={cn('min-w-0 flex-1 leading-snug lg:leading-relaxed lg:low:leading-snug', !lead && 'text-muted-foreground', always ? 'pt-1 pb-3 lg:py-0' : 'hidden lg:block')}>{renderMessage(text)}</p>
        {lesson && <IntroButton lesson={lesson} />}
      </div>
      {examples.length > 0 && (
        <ul
          aria-label="Contoh"
          className={cn(
            'flex-col gap-0.5 pb-2 font-mono text-xs text-muted-foreground wrap-anywhere lg:flex lg:flex-row lg:flex-wrap lg:gap-x-6 lg:pt-1 lg:pb-0',
            open ? 'flex' : cn('hidden', lead && 'tall:flex tall:max-lg:group-has-[.cm-focused]/stage:hidden'),
          )}
        >
          {examples.map((example, i) => (
            <li key={example} className={cn(!open && (i ? 'hidden lg:list-item' : 'line-clamp-2 lg:line-clamp-none'))}>
              {example}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The question about the active slot: the first thing to read. */
function Question({ text, counter, note }: { text: string; counter: string; note?: string }) {
  return (
    // Room for two lines, filled from the bottom, so the code does not jump between questions.
    <div className="flex min-h-13 shrink-0 items-end gap-3 short:min-h-10 lg:min-h-14 lg:pb-1 lg:low:min-h-10">
      <div className="min-w-0 flex-1">
        <h2
          aria-live="polite"
          // Longer ones would need a third line on a phone, or half of it for the whole sentences of "Ubah".
          className={cn('font-semibold short:text-base', text.length > 40 ? 'text-base leading-snug' : 'text-xl leading-tight tracking-tight')}
        >
          {renderMessage(text)}
        </h2>
        {note && <p className="mt-1 text-sm wrap-anywhere short:text-xs">{renderMessage(note)}</p>}
      </div>
      <span className="shrink-0 pb-0.5 text-xs text-muted-foreground tabular-nums">{counter}</span>
    </div>
  );
}

export interface StageLayoutProps {
  /** Adds the button that explains the problem in pictures. */
  lesson?: AlgorithmLesson;
  mission: string;
  /** Calls with their result, shown under the mission. */
  examples?: string[];
  /** Always show the whole mission and the examples. */
  missionOpen?: boolean;
  /** What to fill in now, shown first. `note` is one more line that stays visible. */
  question?: { text: string; counter: string; note?: string };
  /** Must scroll inside itself when there is little room (CodePanel does). */
  code: ReactNode;
  /** The editor: stretch the code over all free space, with the panel beside it on desktops. Otherwise it is as tall as its lines and the answers sit right below it. */
  fillCode?: boolean;
  /** Answers, feedback or results. Scrolls when it is taller than its share. */
  panel?: ReactNode;
  /** Fills the empty right side on wide screens while there is no panel. */
  emptyPanel?: string;
  /** Pinned under the panel, always visible. */
  bar?: ReactNode;
  barClass?: string;
}

/**
 * One column: question, mission, code, panel. Sideways phones put the panel on the right, and so does the
 * editor on desktops. The page itself never scrolls.
 */
export function StageLayout({ lesson, mission, examples, missionOpen, question, code, fillCode, panel, emptyPanel, bar, barClass }: StageLayoutProps) {
  return (
    <main
      className={cn(
        'group/stage flex min-h-0 flex-1 flex-col',
        fillCode
          ? 'wide:grid wide:grid-cols-[minmax(0,3fr)_minmax(18rem,2fr)] wide:short:grid-cols-2 wide:grid-rows-[minmax(0,1fr)]'
          : 'side:grid side:grid-cols-2 side:grid-rows-[minmax(0,1fr)]',
      )}
    >
      <div
        className={cn(
          'flex min-w-0 flex-col px-3 pb-2 lg:px-6 lg:pt-4 lg:low:pt-2',
          fillCode
            ? 'min-h-24 flex-1 wide:min-h-0 wide:pb-3'
            : cn('mx-auto w-full max-w-3xl side:min-h-0 side:pb-3', missionOpen ? 'min-h-72' : 'min-h-48'),
        )}
      >
        {question && <Question {...question} />}
        <Mission text={mission} examples={examples} always={missionOpen} lead={!question} lesson={lesson} />
        <div className="flex min-h-0 flex-1 flex-col">{code}</div>
      </div>
      <section
        aria-label="Jawaban"
        className={cn(
          'flex min-h-0 min-w-0 shrink-0 flex-col',
          fillCode
            ? 'max-h-[70%] wide:max-h-none wide:border-l wide:bg-card'
            : cn(
                'mx-auto w-full max-w-3xl grow side:max-h-none side:border-l side:bg-card',
                // An open mission is tall, so the code keeps more and a long panel scrolls.
                missionOpen ? 'max-h-[calc(100%-18rem)]' : 'max-h-[calc(100%-12rem)]',
              ),
        )}
      >
        {panel ? (
          <div
            className={cn(
              'relative flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain p-3 short:gap-2 short:p-2',
              fillCode ? 'wide:flex-1 lg:p-4' : 'side:flex-1 lg:px-6 lg:py-2 lg:low:py-1',
            )}
          >
            {panel}
          </div>
        ) : emptyPanel && (
          <p className="hidden p-3 text-sm text-muted-foreground wide:block short:hidden lg:p-4">{emptyPanel}</p>
        )}
        {bar && <div className={cn('mt-auto shrink-0 border-t px-3 py-2 short:px-2', fillCode ? 'lg:px-4' : 'lg:px-6', barClass)}>{bar}</div>}
      </section>
    </main>
  );
}

export type LineMark = 'run' | 'active' | 'changed' | 'wrong' | 'bug' | 'answer';

const MARK_CLASS: Record<LineMark, string> = {
  run: 'border-sky-400 bg-sky-500/15',
  active: 'border-sky-400 bg-sky-500/15',
  answer: 'ring-2 ring-sky-400 ring-inset',
  changed: 'bg-green-500/15',
  wrong: '*:opacity-50 *:first:line-through',
  bug: 'border-red-500 bg-red-500/10',
};
/** What the colour says, for screen readers. */
const MARK_TEXT: Partial<Record<LineMark, string>> = {
  answer: 'jawaban',
  changed: 'sudah diganti',
  wrong: 'sudah dicoba',
  bug: 'baris ini salah',
};

export interface CodePanelProps {
  lines: ReactNode[];
  /** Changes whenever the active slot or cursor may have moved or been covered; the element with `data-active` is scrolled into view. */
  activeKey?: string | number;
  /** Paper for this many lines from the start, so what is below does not move while the code grows. */
  minLines?: number;
  /** 1-based line -> look. 'run', 'active' and 'answer' lines carry data-active on the first of them, so they scroll into view. */
  marks?: Record<number, LineMark>;
  /** Makes lines buttons (≥ 40 px). Lines without a letter or digit, such as `}` or `});`, are never buttons. */
  onLine?: (line: number) => void;
  /** Plain text per line, for the button names. Required with onLine. */
  source?: string[];
}

/** Numbered code on a dark panel that scrolls inside itself. */
export function CodePanel({ lines, activeKey, minLines = 0, marks = {}, onLine, source }: CodePanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const activeLine = lines.findIndex((_, i) => ['run', 'active', 'answer'].includes(marks[i + 1]!)) + 1;
  // A tapped line stays where it is as long as it can be seen.
  const block = onLine ? 'nearest' : 'center';
  useLayoutEffect(() => {
    const panel = ref.current!;
    const show = () => {
      const active = panel.querySelector('[data-active]');
      if (!active) return;
      panel.scrollLeft = 0; // show the start of the lines again whenever the slot fits
      active.scrollIntoView?.({ block, inline: 'nearest' });
    };
    show();
    // Again when a long token widens the lines or feedback / the keyboard shrinks the panel. jsdom has no ResizeObserver.
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(show);
    observer.observe(panel);
    observer.observe(panel.firstElementChild!);
    return () => observer.disconnect();
  }, [activeKey, activeLine, block]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Kode"
      tabIndex={0}
      className="relative min-h-0 flex-1 overflow-auto overscroll-contain rounded-lg border border-code bg-code py-3 font-mono scheme-dark dark:border-border text-sm text-zinc-100 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 **:data-active:scroll-mx-10 max-h-fit"
    >
      <div className="w-max min-w-full" style={{ minHeight: `${minLines * 1.75}rem` }}>
        {lines.map((line, i) => {
          const mark = marks[i + 1];
          const note = mark && MARK_TEXT[mark];
          const tappable = onLine !== undefined && /[\p{L}\p{N}]/u.test(source?.[i] ?? '');
          const Row = tappable ? 'button' : 'div';
          return (
            <Row
              key={i}
              {...(tappable && {
                type: 'button' as const,
                'aria-label': `Baris ${i + 1}: ${source![i].trim()}`,
                'aria-description': note,
                onClick: () => onLine(i + 1),
              })}
              data-active={i + 1 === activeLine || undefined}
              className={cn(
                // Every line has the left edge, so a mark never moves the code.
                'flex w-full items-center border-l-2 border-transparent pr-3 text-left',
                tappable ? 'min-h-10 cursor-pointer border-b border-b-white/10 hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white' : 'min-h-7',
                mark && MARK_CLASS[mark],
              )}
            >
              <span aria-hidden className="w-9 shrink-0 pr-3 text-right text-xs text-zinc-400 select-none">
                {i + 1}
              </span>
              <span className="whitespace-pre">{line}</span>
              {!tappable && note && <span className="sr-only">, {note}</span>}
            </Row>
          );
        })}
      </div>
    </div>
  );
}

/** Highlighted, read-only code lines for CodePanel. Feed it `codeLines(source)`. */
export const plainLines = (lines: CodeLinePart[][]): ReactNode[] =>
  lines.map((parts) =>
    parts.map((part, i) =>
      part.kind === 'code' ? (
        <span key={i} className={SYN_CLASS[part.syn]}>
          {part.text}
        </span>
      ) : null,
    ),
  );
