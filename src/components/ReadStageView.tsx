import { useState } from 'react';
import { ContextualDeck, type Feedback } from '@/components/ContextualDeck';
import { StageDone } from '@/components/GuidedStageView';
import { CodePanel, plainLines, focusOnMount, renderMessage, StageLayout, type LineMark, type StageProps } from '@/components/stage';
import { TraceQuiz } from '@/components/TraceQuiz';
import { Button } from '@/components/ui/button';
import { codeLines, stageCode } from '@/data/lessons/helpers';
import { buildOptions, REVEAL_AFTER } from '@/engine/guidedEngine';
import { timesPlayed } from '@/engine/learner';
import { showCall, showValue } from '@/lib/show';
import { cn } from '@/lib/utils';
import type { ReadTask } from '@/types/curriculum';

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
  const answer = showValue(task.predict.answer, lesson.lang);
  const guesses = buildOptions([answer, ...task.predict.wrong.map((value) => showValue(value, lesson.lang))], [], task.predict.wrong.length + 1, `${lesson.id} read ${played}`);
  const { purpose } = task;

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
        ) : (
          <div key="guessed" ref={focusOnMount} tabIndex={-1} className="rounded text-sm">
            <p>{renderMessage(`Tebakanmu \`${guess}\`. Sekarang jalankan kodenya.`)}</p>
          </div>
        )
      }
      bar={
        step === 'done' ? (
          next
        ) : step === 'predict' && guess !== null ? (
          <Button className="h-11 w-full" onClick={() => setStep('trace')}>
            Jalankan
          </Button>
        ) : step === 'trace' && traced ? (
          <div className="flex flex-col gap-2">
            <p role="status" className="max-h-16 overflow-y-auto text-sm">
              {renderMessage(`Hasilnya \`${answer}\`, tebakanmu \`${guess}\`.`)}
            </p>
            <Button className="h-11 w-full" onClick={() => setStep('purpose')}>
              Lanjut
            </Button>
          </div>
        ) : undefined
      }
    />
  );
}

export function ReadStageView(props: StageProps) {
  const task = props.lesson.practice?.read;
  return task ? <ReadStage {...props} task={task} /> : null;
}
