import { useRef, useState, type CSSProperties } from 'react';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CircleXIcon } from 'lucide-react';
import { Row } from '@/components/Intro';
import { renderMessage } from '@/components/stage';
import { Button } from '@/components/ui/button';
import { NOT_YET, shownValue, traceQuestions } from '@/engine/traceQuiz';
import { motionOf } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { Lang, PictureRow, TraceFrame } from '@/types/curriculum';

/** A step as rows of boxes: the array with what is looked at now, and the variables. */
function rowsOf({ array = [], pointers = {}, variables }: TraceFrame): [array: PictureRow, variables: PictureRow] {
  const names = Object.keys(pointers);
  const under = names.length ? array.map((_, i) => names.filter((name) => pointers[name] === i).join(', ')) : undefined;
  return [
    { cells: array, under, marks: Object.fromEntries(Object.values(pointers).map((i) => [i, 'look'])) },
    { cells: Object.values(variables).map((value) => (value === NOT_YET ? null : String(value))) },
  ];
}

/** The run as a picture: the boxes of the array, and the variables with what just changed. Mount it anew for every step, so what changed moves. */
function Snapshot({ frame, previous, lang }: { frame: TraceFrame; previous?: TraceFrame; lang?: Lang }) {
  const { variables } = frame;
  const [array, values] = rowsOf(frame);
  const before = previous && rowsOf(previous);
  const changed = values.cells.map((value, i) => value !== null && before !== undefined && value !== before[1].cells[i]);
  const motion = motionOf([array, { ...values, marks: Object.fromEntries(changed.flatMap((yes, i) => (yes ? [[i, 'look']] : []))) }], before);
  const [boxes, fields] = motion.rows;
  return (
    <div className="contents" style={{ '--step': motion.step } as CSSProperties}>
      {frame.array && <Row row={array} motion={boxes} columns={array.cells.length} wide={false} />}
      <dl className="flex flex-wrap gap-x-4 gap-y-1.5 low:gap-x-2.5 low:gap-y-1">
        {Object.entries(variables).map(([name, value], i) => {
          const empty = value === NOT_YET;
          return (
            <div key={name} className="flex min-w-0 items-center gap-1.5 font-mono">
              <dt>{name}</dt>
              <dd
                style={{ animation: fields.boxes[i] }}
                className={cn(
                  'flex min-h-9 min-w-11 items-center justify-center rounded-md border bg-card px-2 wrap-anywhere low:min-h-6 low:min-w-8 low:px-1.5',
                  empty && 'border-dashed',
                  changed[i] && 'border-2 border-sky-600 bg-sky-500/15 font-semibold',
                )}
              >
                {empty ? <span className="sr-only">tidak ada</span> : <span style={{ animation: fields.values[i] }}>{shownValue(value, lang)}</span>}
                {changed[i] && <span className="sr-only">, baru berubah</span>}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export interface TraceQuizProps {
  lang?: Lang;
  frames: TraceFrame[];
  /** The step now shown, after every move (not for the first one). */
  onFrame?: (index: number) => void;
  /** Called once, when the last step is reached: questions answered right, and asked. */
  onDone?: (right: number, total: number) => void;
}

/** Steps through a run of the code, asking for some values before showing them. */
export function TraceQuiz({ lang, frames, onFrame, onDone }: TraceQuizProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  const questions = traceQuestions(frames, lang);
  /** The unanswered question that guards the frame after `at`. */
  const questionAfter = (at: number) => questions.find((q) => q.frame === at + 1 && !(q.frame in answers));

  const frame = frames[index];
  const open = questionAfter(index);
  const answered = questions.find((q) => q.frame === index && q.frame in answers);
  const right = answered && answers[index] === answered.answer;
  const Verdict = right ? CheckIcon : CircleXIcon;
  const last = index === frames.length - 1;
  const longest = Math.max(0, ...(open?.options.map((o) => o.length) ?? []));

  const go = (to: number, given = answers) => {
    setIndex(to);
    onFrame?.(to);
    if (to !== frames.length - 1 || done.current) return;
    done.current = true;
    onDone?.(questions.filter((q) => given[q.frame] === q.answer).length, questions.length);
  };

  return (
    <div className="flex flex-col gap-2">
      <div ref={ref} role="group" aria-label={`Langkah ${index + 1}`} tabIndex={-1} className="flex flex-col gap-2 rounded text-sm low:gap-1">
        {/* Going back sits up here, so the answers below get the room on small screens. */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            aria-label="Mundur"
            className="-my-3 -ml-3 size-11 aria-disabled:cursor-default aria-disabled:opacity-30"
            aria-disabled={index === 0}
            onClick={() => index > 0 && go(index - 1)}
          >
            <ChevronLeftIcon aria-hidden />
          </Button>
          <p className="font-medium">{frame.stepLabel}</p>
          <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
            Langkah {index + 1} dari {frames.length}
          </span>
        </div>
        {answered && (
          <p
            role="status"
            className={cn(
              'flex items-center gap-2 rounded-md border px-2 py-1 font-medium low:py-0',
              right
                ? 'border-green-600 bg-green-600/10 text-green-800 dark:bg-green-600/20 dark:text-green-300'
                : 'border-red-600 bg-red-600/10 text-red-700 dark:bg-red-600/20 dark:text-red-300',
            )}
          >
            <Verdict aria-hidden className="size-5 shrink-0" />
            <span>{renderMessage(`${right ? 'Benar' : 'Belum tepat'}, \`${answered.variable}\` berisi \`${answered.answer}\`.`)}</span>
          </p>
        )}
        <Snapshot key={index} frame={frame} previous={frames[index - 1]} lang={lang} />
        <p>{renderMessage(frame.note)}</p>
      </div>

      {open && (
        <>
          <p className="border-t pt-2 text-sm font-medium">
            {renderMessage(`Setelah ${frames[open.frame].stepLabel}, berapa nilai \`${open.variable}\`?`)}
          </p>
          {/* As many next to each other as fit on one line each. */}
          <div
            className="grid gap-2 font-mono text-sm max-[389px]:text-xs"
            style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, max(4rem, ${longest}ch + 1.25rem)), 1fr))` }}
          >
            {open.options.map((option) => (
              <Button
                key={`${open.frame} ${option}`}
                variant="outline"
                className="h-auto min-h-12 min-w-0 border-b-4 px-2 text-[length:inherit] whitespace-normal wrap-anywhere active:border-b-2"
                onClick={() => {
                  const given = { ...answers, [open.frame]: option };
                  setAnswers(given);
                  go(open.frame, given);
                  ref.current?.focus();
                }}
              >
                {option}
              </Button>
            ))}
          </div>
        </>
      )}

      {!open && !last && (
        <Button
          variant="outline"
          // Stays in sight when the step is taller than the panel.
          className="sticky -bottom-2 h-11 w-full bg-background dark:bg-background"
          onClick={() => {
            go(index + 1);
            // The button is about to go away; keep focus in the quiz.
            if (index + 1 === frames.length - 1 || questionAfter(index + 1)) ref.current?.focus();
          }}
        >
          Maju <ChevronRightIcon aria-hidden />
        </Button>
      )}
    </div>
  );
}
