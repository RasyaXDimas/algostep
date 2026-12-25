import { useRef, useState } from 'react';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CircleXIcon } from 'lucide-react';
import { renderMessage } from '@/components/stage';
import { Button } from '@/components/ui/button';
import { shownValue, traceQuestions } from '@/engine/traceQuiz';
import { cn } from '@/lib/utils';
import type { Lang, TraceFrame } from '@/types/curriculum';

function ArrayRow({ array, pointers = {} }: { array: (string | number)[]; pointers?: Record<string, number> }) {
  // A pointer may stand just outside the array; draw an empty box there.
  const from = Math.min(0, ...Object.values(pointers));
  const to = Math.max(array.length - 1, ...Object.values(pointers));
  return (
    <div className="overflow-x-auto pb-1">
      <ol aria-label="Isi array" className="flex w-max gap-1">
        {Array.from({ length: to - from + 1 }, (_, i) => {
          const index = from + i;
          const names = Object.keys(pointers).filter((name) => pointers[name] === index);
          return (
            <li key={index} className="flex min-w-9 flex-col items-center gap-0.5 font-mono">
              <span
                className={cn(
                  'flex h-9 w-full items-center justify-center rounded-md border px-2 whitespace-pre',
                  names.length > 0 && 'border-2 border-foreground bg-muted font-bold',
                  (index < 0 || index >= array.length) && 'border-dashed',
                )}
              >
                {array[index]}
              </span>
              {names.map((name) => (
                <span key={name} className="text-xs">
                  {name}
                </span>
              ))}
            </li>
          );
        })}
      </ol>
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
      <div ref={ref} role="group" aria-label={`Langkah ${index + 1}`} tabIndex={-1} className="flex flex-col gap-2 rounded text-sm">
        <p className="font-medium">{frame.stepLabel}</p>
        {answered && (
          <p role="status" className="flex gap-2">
            <Verdict aria-hidden className={cn('mt-0.5 size-4 shrink-0', right ? 'text-green-600' : 'text-destructive')} />
            <span>{renderMessage(`${right ? 'Benar' : 'Belum tepat'}, nilai \`${answered.variable}\` adalah \`${answered.answer}\`.`)}</span>
          </p>
        )}
        {frame.array && <ArrayRow array={frame.array} pointers={frame.pointers} />}
        <ul className="flex flex-wrap gap-x-4 gap-y-1 font-mono wrap-anywhere">
          {Object.entries(frame.variables).map(([name, value]) => (
            <li key={name}>
              {name} = {shownValue(value, lang)}
            </li>
          ))}
        </ul>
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
