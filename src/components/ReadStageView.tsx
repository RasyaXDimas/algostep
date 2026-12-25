import { useState } from 'react';
import { CheckIcon, CircleXIcon } from 'lucide-react';
import { ContextualDeck, type Feedback } from '@/components/ContextualDeck';
import { StageDone } from '@/components/GuidedStageView';
import { CodePanel, plainLines, focusOnMount, renderMessage, StageLayout, type LineMark, type StageProps } from '@/components/stage';
import { TraceQuiz } from '@/components/TraceQuiz';
import { Button } from '@/components/ui/button';
import { codeLines, stageCode } from '@/data/lessons/helpers';
import { buildOptions, REVEAL_AFTER } from '@/engine/guidedEngine';
import { timesPlayed } from '@/engine/learner';
import { outputAt } from '@/engine/traceQuiz';
import { showCall, showValue } from '@/lib/show';
import { cn } from '@/lib/utils';
import type { ReadTask } from '@/types/curriculum';

const CELL = 'flex h-9 min-w-12 items-center justify-center rounded-md border px-1 font-mono text-xs whitespace-pre transition-colors low:h-7';
const EMPTY = 'border-dashed border-muted-foreground/50';
const HIT = 'border-green-600 bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300';
const MISS = 'border-red-600 bg-red-100 text-red-700 line-through dark:bg-red-950 dark:text-red-300';

/** The guess above what the run has made so far, position by position. Nothing is judged before it has been made. */
function GuessRows({ guess, result }: { guess: string[]; result: string[] }) {
  const columns = Array.from({ length: Math.max(guess.length, result.length) }, (_, i) => i);
  const hit = (i: number) => guess[i] === result[i];
  const name = 'pr-1 text-left text-xs font-normal';
  /** From left to right: the result falls in, and the guess above it reacts. */
  const play = (i: number, ...names: string[]) => (i < result.length ? { animation: names.map((n) => `${n} 0.35s ease-out ${i * 80}ms both`).join(', ') } : undefined);
  return (
    <div ref={focusOnMount} tabIndex={-1} className="-mx-1 overflow-x-auto rounded">
      <table className="border-separate border-spacing-1">
        {/* A single value needs no columns to line up, so both fit on one line. */}
        <tbody className={cn(columns.length === 1 && 'flex gap-4')}>
          <tr>
            <th scope="row" className={name}>
              Tebakanmu
            </th>
            {columns.map((i) => (
              <td key={i} className="p-0">
                {/* A position the guess did not have: an empty box, red like any other miss. */}
                <span style={play(i, hit(i) ? 'bump' : 'shake', 'tint')} className={cn(CELL, i < result.length && (hit(i) ? HIT : MISS), i >= guess.length && 'border-dashed')}>{guess[i]}</span>
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className={name}>
              Hasil
            </th>
            {columns.map((i) => (
              <td key={i} className="p-0">
                <span style={play(i, 'drop')} className={cn(CELL, i >= result.length ? EMPTY : hit(i) ? HIT : 'border-foreground bg-background font-bold')}>{result[i]}</span>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function ReadStage({ lesson, task, attempts, before, onFinish, next }: StageProps & { task: ReadTask }) {
  const [played] = useState(() => timesPlayed(attempts, lesson.id, 'read'));
  const [step, setStep] = useState<'predict' | 'trace' | 'purpose' | 'done'>('predict');
  const [guess, setGuess] = useState<string | null>(null);
  const [frame, setFrame] = useState(0);
  /** Right answers and questions of the run, once its last step has been reached. */
  const [traced, setTraced] = useState<[right: number, total: number] | null>(null);
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [results, setResults] = useState<boolean[]>([]);

  const stage = lesson.tiers.easy;
  const call = showCall(lesson.fnName, task.args, lesson.lang);
  const show = (value: unknown) => showValue(value, lesson.lang);
  const answer = show(task.predict.answer);
  const values = [task.predict.answer, ...task.predict.wrong];
  const guesses = buildOptions(values.map(show), [], values.length, `${lesson.id} read ${played}`);
  const { purpose } = task;

  const list = Array.isArray(task.predict.answer);
  const parts = (value: unknown) => (Array.isArray(value) ? value : [value]).map(show);
  const guessed = parts(values.find((value) => show(value) === guess));
  const result = parts(task.predict.answer);
  const made = (at: number) => outputAt(task.predict.answer, stage.trace, at, lesson.lang);
  const positions = Math.max(guessed.length, result.length);
  const missed = Array.from({ length: positions }, (_, i) => i).filter((i) => guessed[i] !== result[i]);
  const won = missed.length === 0;
  /** The step that made the first missed position. The last step is still on screen, so it is not repeated. */
  const reason = stage.trace.slice(0, -1).find((_, at) => !won && made(at) > missed[0])?.note;
  const Verdict = won ? CheckIcon : CircleXIcon;

  const marks: Record<number, LineMark> = {};
  if (step === 'trace') for (const line of task.frameLines[frame]) marks[line] = 'run';

  const pick = (option: string) => {
    if (option !== purpose.answer) {
      setWrongPicks([...wrongPicks, option]);
      setFeedback({ text: purpose.wrongHints[option], error: true });
      return null;
    }
    setFeedback(null);
    return () => {
      const [right, total] = traced!;
      // The quiz only counts, so the dots of its questions are grouped: right ones first.
      const all = [guess === answer, ...Array.from({ length: total }, (_, i) => i < right), wrongPicks.length === 0];
      setResults(all);
      setStep('done');
      onFinish({ variant: 'main', passed: true, firstTry: all.filter(Boolean).length, total: all.length, help: false });
    };
  };

  return (
    <StageLayout
      lesson={lesson}
      mission={stage.mission}
      // No examples: other calls of the same function give the guess away.
      missionOpen={step === 'predict'}
      question={
        step === 'predict'
          ? { text: `Apa hasil \`${call}\`?`, counter: '1 dari 3' }
          : step === 'trace'
            ? { text: `Ikuti jalannya \`${call}\`.`, counter: '2 dari 3' }
            : step === 'purpose'
              ? { text: purpose.question, counter: '3 dari 3' }
              : undefined
      }
      code={<CodePanel lines={plainLines(codeLines(stageCode(stage), lesson.lang))} marks={marks} activeKey={`${step} ${frame}`} />}
      panel={
        step === 'done' ? (
          <>
            <StageDone lesson={lesson} attempts={attempts} before={before} results={results} />
            {/* Only for someone who may mix the languages up. */}
            {attempts.others && lesson.langNotes && (
              <section className="border-t pt-3 text-sm">
                <h3 className="font-medium">Mirip, tapi beda arti</h3>
                <ul className="list-disc pl-5">
                  {lesson.langNotes.map((note) => (
                    <li key={note} className="mt-1">
                      {renderMessage(note)}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        ) : step === 'purpose' ? (
          <div key="purpose" ref={focusOnMount} tabIndex={-1} className="rounded">
            <ContextualDeck
              questionKey="purpose"
              options={buildOptions(purpose.options, [], 3, `${lesson.id} read ${played} purpose`)}
              wrongPicks={wrongPicks}
              revealed={wrongPicks.length >= REVEAL_AFTER ? purpose.answer : undefined}
              feedback={feedback}
              onPick={pick}
            />
          </div>
        ) : step === 'trace' ? (
          <div key="trace" ref={focusOnMount} tabIndex={-1} className="rounded">
            <TraceQuiz lang={lesson.lang} frames={stage.trace} onFrame={setFrame} onDone={(right, total) => setTraced([right, total])} />
          </div>
        ) : guess === null ? (
          // Not the deck: it would turn green on a right guess, which is not to be judged yet.
          <div className={cn('grid gap-2', guesses.length === 2 ? 'grid-cols-2' : guesses.every((g) => g.length <= 7) && 'grid-cols-3')}>
            {guesses.map((option) => (
              <Button
                key={option}
                variant="outline"
                className="h-auto min-h-12 min-w-0 border-b-4 font-mono whitespace-normal wrap-anywhere active:border-b-2"
                onClick={() => setGuess(option)}
              >
                {option}
              </Button>
            ))}
          </div>
        ) : undefined
      }
      barClass={
        step === 'trace' && traced
          ? cn('animate-sheet border-t-3', won ? 'border-green-600 bg-green-600/10 dark:bg-green-600/20' : 'border-red-600 bg-red-600/10 dark:bg-red-600/20')
          : undefined
      }
      bar={
        step === 'done' ? (
          next
        ) : guess !== null && step !== 'purpose' ? (
          // The rows stay in one place from the guess to the verdict; the rest comes and goes around them.
          <div className="flex flex-col gap-1">
            <div role="status" className="max-h-24 overflow-y-auto text-sm short:max-h-14">
              {traced && (
                <>
                  <p className={cn('flex items-center gap-2 text-base font-semibold', won ? 'text-green-800 dark:text-green-300' : 'text-red-700 dark:text-red-300')}>
                    <Verdict aria-hidden className="size-5 shrink-0" />
                    {won ? 'Tebakanmu tepat!' : list ? `${positions - missed.length} dari ${positions} posisi cocok` : 'Belum tepat'}
                  </p>
                  <p className="sr-only">{`Hasilnya ${answer}, tebakanmu ${guess}.`}</p>
                  {reason && <p>{renderMessage(`Posisi ${missed[0] + 1}: ${reason}`)}</p>}
                </>
              )}
            </div>
            <GuessRows guess={guessed} result={result.slice(0, traced ? undefined : step === 'trace' ? made(frame) : 0)} />
            {(step === 'predict' || traced) && (
              <Button className="h-11 w-full" onClick={() => setStep(traced ? 'purpose' : 'trace')}>
                {traced ? 'Lanjut' : 'Jalankan'}
              </Button>
            )}
          </div>
        ) : undefined
      }
    />
  );
}

export function ReadStageView(props: StageProps) {
  return <ReadStage {...props} task={props.lesson.practice.read} />;
}
