import { useRef, useState } from 'react';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CircleXIcon } from 'lucide-react';
import { Row } from '@/components/Intro';
import { renderMessage } from '@/components/stage';
import { Button } from '@/components/ui/button';
import { NOT_YET, shownValue, traceQuestions } from '@/engine/traceQuiz';
import { cn } from '@/lib/utils';
import type { Lang, TraceFrame } from '@/types/curriculum';

/** The run as a picture: the boxes of the array with what is looked at now, and the variables with what just changed. */
function Snapshot({ frame, previous, lang }: { frame: TraceFrame; previous?: TraceFrame; lang?: Lang }) {
  const { array, pointers = {}, variables } = frame;
  const names = Object.keys(pointers);
  const under = names.length ? array?.map((_, i) => names.filter((name) => pointers[name] === i).join(', ')) : undefined;
  return (
    <>
      {array && <Row row={{ cells: array, under, marks: Object.fromEntries(Object.values(pointers).map((i) => [i, 'look'])) }} columns={array.length} wide={false} />}
      <dl className="flex flex-wrap gap-x-4 gap-y-1.5 low:gap-x-2.5 low:gap-y-1">
        {Object.entries(variables).map(([name, value]) => {
          const empty = value === NOT_YET;
          const changed = !empty && previous !== undefined && previous.variables[name] !== value;
          return (
            <div key={name} className="flex min-w-0 items-center gap-1.5 font-mono">
              <dt>{name}</dt>
              <dd
                key={String(value)}
                className={cn(
                  'flex min-h-9 min-w-11 items-center justify-center rounded-md border bg-card px-2 wrap-anywhere low:min-h-6 low:min-w-8 low:px-1.5',
                  empty && 'border-dashed',
                  changed && 'animate-drop border-2 border-sky-600 bg-sky-500/15 font-semibold',
                )}
              >
                {empty ? <span className="sr-only">tidak ada</span> : shownValue(value, lang)}
                {changed && <span className="sr-only">, baru berubah</span>}
              </dd>
            </div>
          );
        })}
      </dl>
    </>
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
        <p className="font-medium">{frame.stepLabel}</p>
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
            <span>{renderMessage(`${right ? 'Benar' : 'Belum tepat'}, nilai \`${answered.variable}\` adalah \`${answered.answer}\`.`)}</span>
          </p>
        )}
        <Snapshot frame={frame} previous={frames[index - 1]} lang={lang} />
        <p>{renderMessage(frame.note)}</p>
      </div>

      {open && (
        <>
          <p className="border-t pt-2 text-sm font-medium">
            {renderMessage(`Setelah ${frames[open.frame].stepLabel}, berapa nilai \`${open.variable}\`?`)}
          </p>
          <div className={cn('grid gap-2', longest <= 24 && 'lg:grid-cols-3', longest > 14 ? 'grid-cols-1' : longest > 8 ? 'grid-cols-2' : 'grid-cols-3')}>
            {open.options.map((option) => (
              <Button
                key={`${open.frame} ${option}`}
                variant="outline"
                className="h-auto min-h-12 min-w-0 border-b-4 font-mono whitespace-normal wrap-anywhere active:border-b-2"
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

      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" className="h-11 aria-disabled:cursor-default aria-disabled:opacity-50" aria-disabled={index === 0} onClick={() => index > 0 && go(index - 1)}>
          <ChevronLeftIcon aria-hidden /> Mundur
        </Button>
        <span className="text-xs text-muted-foreground tabular-nums">
          Langkah {index + 1} dari {frames.length}
        </span>
        {!open && (
          <Button
            variant="outline"
            className="h-11 aria-disabled:cursor-default aria-disabled:opacity-50"
            aria-disabled={last}
            onClick={() => {
              if (last) return;
              go(index + 1);
              // The button is about to be replaced by a question; keep focus in the quiz.
              if (questionAfter(index + 1)) ref.current?.focus();
            }}
          >
            Maju <ChevronRightIcon aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}
