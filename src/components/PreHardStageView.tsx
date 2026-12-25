import { useState } from 'react';
import { Undo2Icon } from 'lucide-react';
import { ContextualDeck, type Feedback } from '@/components/ContextualDeck';
import { StageDone } from '@/components/GuidedStageView';
import { CodePanel, stageExamples, StageLayout, SYN_CLASS, type StageProps } from '@/components/stage';
import { Button } from '@/components/ui/button';
import { atomicScore, createAtomicState, formatAtomicLines, submitAtomicToken, undoAtomicToken } from '@/engine/atomicEngine';
import { buildOptions, isRevealed } from '@/engine/guidedEngine';
import { timesPlayed } from '@/engine/learner';
import { pickVariant } from '@/engine/shapes';
import { cn } from '@/lib/utils';
import { INDENT, TIER_CONFIG } from '@/types/curriculum';

export function PreHardStageView({ lesson, attempts, before, onFinish, next }: StageProps) {
  const stage = lesson.tiers.prehard;
  const [{ played, autoPunctuation, justUnlocked, requiredBranch }] = useState(() => {
    const played = timesPlayed(attempts, lesson.id, 'prehard');
    const passed = attempts.filter((a) => a.tier === 'prehard' && a.passed).length;
    return {
      played,
      autoPunctuation: passed > 0,
      justUnlocked: passed === 1,
      requiredBranch: pickVariant(lesson, 'prehard', attempts),
    };
  });
  const [state, setState] = useState(() => createAtomicState(stage, autoPunctuation));
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const stepId = state.currentStepId;
  const step = stepId === null ? undefined : stage.steps[stepId];
  const canUndo = state.history.some((h) => !h.auto);

  const pick = (token: string) => {
    const result = submitAtomicToken(stage, state, token, { autoPunctuation, requiredBranch });
    if (!result.ok) {
      setState(result.state);
      // The engine hands back the same state when the token was valid but belongs to the other branch.
      setFeedback({ text: result.feedback!, error: result.state !== state });
      return null;
    }
    setFeedback(null);
    return () => {
      setState(result.state);
      if (result.isComplete) {
        onFinish({ variant: requiredBranch, passed: true, ...atomicScore(result.state), help: false });
      }
    };
  };

  const body = formatAtomicLines(state.history, stage.lang);
  if (!step && body.at(-1)!.tokens.length === 0) body.pop();
  const lines = [
    <span className={SYN_CLASS.var}>{stage.headerLine}</span>,
    ...body.map((line, i) => (
      <>
        {INDENT[stage.lang ?? 'js'].repeat(line.indent)}
        {line.tokens.map((token, j) => (
          <span key={j}>
            {token.spaceBefore && ' '}
            <span className={SYN_CLASS[token.syn]}>{token.text}</span>
          </span>
        ))}
        {step && i === body.length - 1 && (
          <span data-active role="img" aria-label="Kursor" className="animate-blink ml-1 inline-block h-5 w-2.5 rounded-sm bg-sky-400" />
        )}
      </>
    )),
    ...(stage.footerLine ? [<span className={SYN_CLASS.var}>{stage.footerLine}</span>] : []),
  ];

  const revealed =
    step && isRevealed(state)
      ? Object.keys(step.accept).find((t) => !step.branchOn || step.branchOn[t] === requiredBranch)
      : undefined;

  return (
    <StageLayout
      lesson={lesson}
      mission={stage.mission}
      examples={stageExamples(lesson)}
      question={step && { text: step.promptFor?.[requiredBranch] ?? step.prompt, counter: `Token ke-${state.history.length + 1}` }}
      code={<CodePanel lines={lines} minLines={lesson.tiers.easy.lines.length} activeKey={`${state.history.length} ${state.wrongPicks.length} ${feedback?.text}`} />}
      panel={
        step ? (
          <>
            <ContextualDeck
              questionKey={state.history.length}
              options={buildOptions(step.options, stage.pool, TIER_CONFIG.prehard.optionCount!, `${lesson.id} prehard ${played} ${stepId}`)}
              wrongPicks={state.wrongPicks}
              revealed={revealed}
              feedback={feedback}
              onPick={pick}
            />
            {justUnlocked && !canUndo && <p className="text-xs text-muted-foreground">Mulai sekarang kurung, koma, titik, dan {stage.lang === 'py' ? 'titik dua' : 'titik koma'} diketik otomatis.</p>}
            {/* aria-disabled, not disabled: undoing the last token must not drop focus to the page. */}
            <Button
              variant="outline"
              aria-disabled={!canUndo}
              onClick={() => {
                if (!canUndo) return;
                setState(undoAtomicToken(state));
                setFeedback(null);
              }}
              className={cn('h-11 shrink-0 self-start px-4', !canUndo && 'opacity-50')}
            >
              <Undo2Icon aria-hidden /> Urungkan
            </Button>
          </>
        ) : (
          <StageDone
            lesson={lesson}
            attempts={attempts}
            before={before}
            results={state.history.filter((h) => !h.auto).map((h) => !state.missed.includes(h.stepId))}
            frames={stage.traceByBranch[requiredBranch]}
          />
        )
      }
      bar={step ? undefined : next}
    />
  );
}
