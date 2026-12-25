import { useState } from 'react';
import { ContextualDeck, type Feedback } from '@/components/ContextualDeck';
import { StageDone } from '@/components/GuidedStageView';
import { CodePanel, focusOnMount, plainLines, renderMessage, stageExamples, StageLayout, type StageProps } from '@/components/stage';
import { Button } from '@/components/ui/button';
import { codeLines, stageCode } from '@/data/lessons/helpers';
import { buildOptions, REVEAL_AFTER } from '@/engine/guidedEngine';
import { timesPlayed } from '@/engine/learner';
import { showCall, showValue } from '@/lib/show';
import type { TestTask } from '@/types/curriculum';

function TestStage({ lesson, tasks, attempts, before, onFinish, next }: StageProps & { tasks: TestTask[] }) {
  const show = (value: unknown) => showValue(value, lesson.lang);
  const [played] = useState(() => timesPlayed(attempts, lesson.id, 'test'));
  const [index, setIndex] = useState(0);
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const task = tasks[index];
  const stage = lesson.tiers[task.tier];
  const options = task.inputs.map((input) => input.args.map(show).join(', '));
  const breaking = task.inputs.findIndex((input) => show(input.got) !== show(input.expected));
  const { got, expected } = task.inputs[breaking];
  const bugLine = stage.lines.findIndex((parts) => parts.some((p) => p.kind === 'blank' && p.blankIndex === task.blank));
  const lines = plainLines(codeLines(stageCode(stage, task), lesson.lang)).map((line, i) =>
    // Only `data-active` scrolls a line into view, and the 'bug' mark does not set it.
    i === bugLine ? <span data-active>{line}</span> : line,
  );

  const pick = (option: string) => {
    if (option !== options[breaking]) {
      const input = task.inputs[options.indexOf(option)];
      setWrongPicks([...wrongPicks, option]);
      setFeedback({ text: `Untuk input ini hasilnya tetap benar: \`${show(input.expected)}\`.`, error: true });
      return null;
    }
    setFeedback(null);
    return () => {
      const all = [...results, wrongPicks.length === 0];
      setResults(all);
      setAnswered(true);
      if (all.length === tasks.length) onFinish({ variant: 'main', passed: true, firstTry: all.filter(Boolean).length, total: all.length, help: false });
    };
  };

  const proceed = () => {
    if (index === tasks.length - 1) return setFinished(true);
    setIndex(index + 1);
    setWrongPicks([]);
    setAnswered(false);
  };

  return (
    <StageLayout
      lesson={lesson}
      mission={stage.mission}
      examples={stageExamples(lesson)}
      question={finished ? undefined : { text: 'Input mana yang membuat hasilnya salah?', counter: `${index + 1} dari ${tasks.length}` }}
      code={<CodePanel key={index} lines={lines} marks={{ [bugLine + 1]: 'bug' }} activeKey={`${wrongPicks.length} ${answered}`} />}
      panel={
        finished ? (
          <StageDone lesson={lesson} attempts={attempts} before={before} results={results} />
        ) : answered ? (
          <div key={`answered ${index}`} ref={focusOnMount} tabIndex={-1} className="flex flex-col gap-1 rounded text-sm">
            <p className="font-mono text-xs text-muted-foreground wrap-anywhere">{showCall(lesson.fnName, task.inputs[breaking].args, lesson.lang)}</p>
            <p>{renderMessage(`Kode ini menghasilkan \`${show(got)}\`, seharusnya \`${show(expected)}\`. ${stage.blanks[task.blank].wrongHints[task.option]}`)}</p>
          </div>
        ) : (
          <div key={index} ref={index ? focusOnMount : undefined} tabIndex={-1} className="rounded">
            <ContextualDeck
              questionKey={index}
              options={buildOptions(options, [], options.length, `${lesson.id} test ${played} ${index}`)}
              wrongPicks={wrongPicks}
              revealed={wrongPicks.length >= REVEAL_AFTER ? options[breaking] : undefined}
              feedback={feedback}
              onPick={pick}
            />
          </div>
        )
      }
      bar={
        finished ? next : answered && (
          <Button className="h-11 w-full" onClick={proceed}>
            Lanjut
          </Button>
        )
      }
    />
  );
}

export function TestStageView(props: StageProps) {
  const tasks = props.lesson.practice?.test;
  return tasks ? <TestStage {...props} tasks={tasks} /> : null;
}
