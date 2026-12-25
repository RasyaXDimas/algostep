import { useState, type ReactNode } from 'react';
import { ContextualDeck, type Feedback } from '@/components/ContextualDeck';
import { CodePanel, focusOnMount, stageExamples, StageLayout, SYN_CLASS, type StageProps } from '@/components/stage';
import { StageProgress } from '@/components/StageProgress';
import { TraceQuiz } from '@/components/TraceQuiz';
import { buildOptions, createGuidedState, guidedScore, isRevealed, submitGuidedChoice } from '@/engine/guidedEngine';
import { lessonState, timesPlayed, type Log } from '@/engine/learner';
import { pickVariant, versions } from '@/engine/shapes';
import { cn } from '@/lib/utils';
import { guidedVariants, TIER_CONFIG, TIER_ORDER, type AlgorithmLesson, type GuidedTierKey, type TraceFrame } from '@/types/curriculum';

interface StageDoneProps {
  lesson: Pick<AlgorithmLesson, 'id' | 'lang'>;
  /** Log including the stage that just ended. */
  attempts: Log;
  before: Log;
  /** Per question: right on the first try. */
  results: boolean[];
  frames?: TraceFrame[];
}

/** Panel of a finished stage: the score, and the stairs with the step up if there was one. */
export function StageDone({ lesson: { id: lessonId, lang }, attempts, before, results, frames }: StageDoneProps): ReactNode {
  const firstTry = results.filter(Boolean).length;
  const now = lessonState(attempts, lessonId);
  const open = now.reviewDue === null ? now.tier : undefined;
  const rose = open !== undefined && TIER_ORDER.indexOf(open) > TIER_ORDER.indexOf(lessonState(before, lessonId).tier);
  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 ref={focusOnMount} tabIndex={-1} className="rounded leading-snug font-semibold">
            {firstTry === results.length
              ? 'Semua benar di percobaan pertama'
              : `${firstTry} dari ${results.length} benar di percobaan pertama`}
          </h2>
          {results.length <= 12 && (
            <div aria-hidden className="flex gap-1.5">
              {results.map((right, i) => (
                <span key={i} className={cn('size-2 rounded-full border', right ? 'border-green-600 bg-green-600' : 'border-muted-foreground')} />
              ))}
            </div>
          )}
        </div>
        <StageProgress attempts={attempts} lessonId={lessonId} open={open} climb={rose} className="h-12 w-24" />
      </div>
      {frames && (
        <>
          <h3 className="shrink-0 border-t pt-3 text-sm font-medium">Latihan tambahan: ikuti jalannya kode</h3>
          <TraceQuiz lang={lang} frames={frames} />
        </>
      )}
    </>
  );
}

const SLOT = 'mx-0.5 inline-flex h-6 shrink-0 items-center justify-center rounded border align-middle';
// Every empty slot has the same width, so its size never hints at the answer.
const EMPTY_SLOT = cn(SLOT, 'w-14');

export function GuidedStageView({ lesson, tier, attempts, before, onFinish, next }: StageProps & { tier: GuidedTierKey }) {
  const [{ played, variant, stage }] = useState(() => {
    const variant = pickVariant(lesson, tier, attempts);
    const stage = guidedVariants(lesson, tier)[versions(lesson, tier).findIndex((v) => v.variant === variant)];
    return { played: timesPlayed(attempts, lesson.id, tier), variant, stage };
  });
  const [state, setState] = useState(() => createGuidedState(stage));
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const slot: number | undefined = state.queue[0];
  const blank = slot === undefined ? undefined : stage.blanks[slot];

  const pick = (option: string) => {
    const result = submitGuidedChoice(stage, state, option);
    if (!result.ok) {
      setState(result.state);
      setFeedback({ text: result.feedback!, error: true });
      return null;
    }
    setFeedback(null);
    return () => {
      setState(result.state);
      if (result.isComplete) onFinish({ variant, passed: true, ...guidedScore(result.state), help: false });
    };
  };

  const renderSlot = (index: number) => {
    const token = state.filled[index];
    if (token !== null) {
      return <span className={cn(SLOT, 'animate-pop-in border-green-500 bg-green-500/15 px-1.5 text-green-300')}>{token}</span>;
    }
    if (index === slot) {
      return (
        <span data-active role="img" aria-label={`Slot ${index + 1}, sedang diisi`} className={cn(EMPTY_SLOT, 'border-2 border-sky-400 bg-sky-500/15')}>
          <span aria-hidden className="animate-blink h-3.5 w-0.5 bg-sky-300" />
        </span>
      );
    }
    return <span role="img" aria-label={`Slot ${index + 1}, kosong`} className={cn(EMPTY_SLOT, 'border-dashed border-zinc-500')} />;
  };

  const lines = stage.lines.map((parts) =>
    parts.map((part, i) => (
      <span key={i} className={part.kind === 'code' ? SYN_CLASS[part.syn] : undefined}>
        {part.kind === 'code' ? part.text : renderSlot(part.blankIndex)}
      </span>
    )),
  );

  const asked = state.retry ? state.missed.length : state.filled.length;
  const number = asked - state.queue.length + 1;

  return (
    <StageLayout
      lesson={lesson}
      mission={stage.mission}
      examples={stageExamples(lesson)}
      question={blank && { text: blank.question, counter: `${state.retry ? 'Ulangan · ' : ''}${number} dari ${asked}` }}
      code={<CodePanel lines={lines} activeKey={`${slot} ${state.retry} ${state.wrongPicks.length} ${feedback !== null}`} />}
      panel={
        blank ? (
          <ContextualDeck
            questionKey={`${state.retry} ${slot}`}
            options={buildOptions(blank.options, [], TIER_CONFIG[tier].optionCount!, `${lesson.id} ${tier} ${played} ${slot} ${state.retry}`)}
            wrongPicks={state.wrongPicks}
            revealed={isRevealed(state) ? blank.answer : undefined}
            feedback={feedback}
            onPick={pick}
          />
        ) : (
          <StageDone
            lesson={lesson}
            attempts={attempts}
            before={before}
            results={stage.blanks.map((_, i) => !state.missed.includes(i))}
            // Lessons with practice have just walked through this code in "Baca".
            frames={tier === 'easy' && lesson.practice ? undefined : stage.trace}
          />
        )
      }
      bar={blank ? undefined : next}
    />
  );
}
