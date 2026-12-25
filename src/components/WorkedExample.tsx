import { CodePanel, plainLines, renderMessage, stageExamples, StageLayout } from '@/components/stage';
import { Button } from '@/components/ui/button';
import { codeLines } from '@/data/lessons/helpers';
import type { AlgorithmLesson } from '@/types/curriculum';

/** A finished solution to read before trying the steps again. */
export function WorkedExample({ lesson, onStart }: { lesson: AlgorithmLesson; onStart: () => void }) {
  const { mission, samples, hints } = lesson.tiers.hard;
  const sample = samples.find((s) => s.expectPass)!;
  return (
    <StageLayout
      lesson={lesson}
      mission={mission}
      examples={stageExamples(lesson)}
      code={<CodePanel lines={plainLines(codeLines(sample.code, lesson.lang))} />}
      panel={
        <>
          <p className="text-sm leading-relaxed">{renderMessage(hints[0])}</p>
          <p className="text-sm text-muted-foreground">Baca dulu contoh jadinya, lalu coba lagi langkahnya.</p>
        </>
      }
      bar={
        <Button className="h-11 w-full" onClick={onStart}>
          Coba sekarang
        </Button>
      }
    />
  );
}
