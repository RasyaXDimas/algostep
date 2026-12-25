import { useRef, useState } from 'react';
import { CheckIcon, CircleXIcon, InfoIcon } from 'lucide-react';
import { ContextualDeck } from '@/components/ContextualDeck';
import { StageDone } from '@/components/GuidedStageView';
import { CodePanel, plainLines, renderMessage, StageLayout, type LineMark, type StageProps, focusOnMount } from '@/components/stage';
import { Button } from '@/components/ui/button';
import { codeLines, stageCode } from '@/data/lessons/helpers';
import { changedLines, createChangeState, pickAnswer, pickLine, reveal, stop, type ChangeResult } from '@/engine/changeEngine';
import { buildOptions } from '@/engine/guidedEngine';
import { timesPlayed } from '@/engine/learner';
import { showCall, showValue } from '@/lib/show';
import { cn } from '@/lib/utils';
import type { ChangeTask } from '@/types/curriculum';


function ChangeStage({ lesson, tasks, attempts, before, onFinish, next }: StageProps & { tasks: ChangeTask[] }) {
  const [played] = useState(() => timesPlayed(attempts, lesson.id, 'change'));
  const [index, setIndex] = useState(0);
  const [state, setState] = useState(createChangeState);
  const [feedback, setFeedback] = useState<ChangeResult['feedback']>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);
  const instruction = useRef<HTMLParagraphElement>(null);

  const task = tasks[index];
  const last = index === tasks.length - 1;
  const source = changedLines(stageCode(lesson.tiers.challenge), task, state);
  const shown = reveal(task, state);
  const edit = state.open === null ? null : task.edits[state.open];
  const [example] = task.tests;

  const marks: Record<number, LineMark> = {};
  for (const line of state.wrongLines) marks[line] = 'wrong';
  for (const done of state.done) marks[task.edits[done].line] = 'changed';
  if (edit) marks[edit.line] = 'active';
  if (shown?.line) marks[shown.line] = 'answer';

  const apply = (result: ChangeResult) => {
    // A tap that does nothing keeps the hint on screen.
    if (result.state === state && !result.feedback) return;
    setState(result.state);
    setFeedback(result.feedback);
    if (result.state.finished && !state.finished) {
      const all = [...results, result.state.clean];
      setResults(all);
      if (all.length === tasks.length) onFinish({ variant: 'main', passed: true, firstTry: all.filter(Boolean).length, total: all.length, help: false });
    }
  };

  const pick = (option: string) => {
    const result = pickAnswer(task, state, option);
    if (result.state.open !== null) {
      apply(result);
      return null;
    }
    setFeedback(null);
    return () => {
      // The deck is about to go away.
      instruction.current?.focus();
      apply(result);
    };
  };

  const proceed = () => {
    if (last) return setFinished(true);
    setIndex(index + 1);
    setState(createChangeState());
    setFeedback(null);
  };

  const Icon = feedback?.error ? CircleXIcon : InfoIcon;

  return (
    <StageLayout
      lesson={lesson}
      // No examples: they show what the old rules give.
      mission={`Soal awal: ${lesson.tiers.challenge.mission}`}
      question={
        finished
          ? undefined
          : {
              text: task.request,
              counter: `${index + 1} dari ${tasks.length}`,
              note: `Diminta: ${showCall(lesson.fnName, example.args, lesson.lang)} → ${showValue(example.expected, lesson.lang)}`,
            }
      }
      code={
        <CodePanel
          key={index}
          lines={plainLines(codeLines(source.join('\n'), lesson.lang))}
          source={source}
          marks={marks}
          onLine={(line) => apply(pickLine(task, state, line))}
          activeKey={`${state.open} ${state.misses}`}
        />
      }
      panel={
        finished ? (
          <StageDone lesson={lesson} attempts={attempts} before={before} results={results} />
        ) : state.finished ? (
          <div key={`why ${index}`} ref={focusOnMount} tabIndex={-1} className="rounded text-sm">
            <p>{renderMessage(task.why)}</p>
          </div>
        ) : (
          <div key={index} ref={index ? focusOnMount : undefined} tabIndex={-1} className="flex flex-col gap-2 rounded">
            <p ref={instruction} tabIndex={-1} aria-live="polite" className="rounded text-sm">
              {edit ? `Pilih isi baru untuk baris ${edit.line}.` : 'Ketuk baris yang perlu diganti.'}
              {state.done.length > 0 && !edit && <span className="sr-only"> Baris sudah diganti.</span>}
            </p>
            {edit ? (
              <ContextualDeck
                questionKey={`${index} ${state.open}`}
                options={buildOptions([edit.answer, ...Object.keys(edit.wrongHints)], [], 3, `${lesson.id} change ${played} ${index} ${state.open}`)}
                wrongPicks={state.wrongPicks}
                revealed={shown?.option}
                feedback={feedback}
                onPick={pick}
              />
            ) : (
              <>
                <Button
                  variant="outline"
                  className={cn('h-auto min-h-12 whitespace-normal', shown?.stop && 'border-green-600 dark:border-green-500')}
                  onClick={() => apply(stop(task, state))}
                >
                  {state.done.length ? 'Sudah cukup' : 'Tidak ada yang perlu diganti'}
                  {shown?.stop && (
                    <span className="flex items-center gap-1 text-xs text-green-700 dark:text-green-400">
                      <CheckIcon aria-hidden className="size-3" /> Jawaban
                    </span>
                  )}
                </Button>
                <div className="min-h-10 side:min-h-0">
                  {feedback && (
                    <p key={`${state.misses} ${feedback.text}`} role={feedback.error ? 'alert' : 'status'} className="flex gap-2 text-sm">
                      <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', feedback.error ? 'text-destructive' : 'text-muted-foreground')} />
                      <span className="min-w-0">{renderMessage(feedback.text)}</span>
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        )
      }
      bar={
        finished ? next : state.finished && (
          <Button className="h-11 w-full" onClick={proceed}>
            {last ? 'Selesai' : 'Lanjut'}
          </Button>
        )
      }
    />
  );
}

export function ChangeStageView(props: StageProps) {
  const tasks = props.lesson.practice?.change;
  return tasks ? <ChangeStage {...props} tasks={tasks} /> : null;
}
