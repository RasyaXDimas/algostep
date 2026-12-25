import { useState, type CSSProperties } from 'react';
import { ArrowRightIcon, CircleQuestionMarkIcon } from 'lucide-react';
import { renderMessage } from '@/components/stage';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { motionOf, type RowMotion } from '@/lib/motion';
import { showValue } from '@/lib/show';
import { cn } from '@/lib/utils';
import type { AlgorithmLesson, Intro, PictureRow, Scene, Tone } from '@/types/curriculum';

const TONE: Record<Tone, string> = {
  look: 'border-2 border-sky-600 bg-sky-500/15 font-semibold',
  yes: 'border-2 border-green-600 bg-green-500/15 font-semibold',
  no: 'border-2 border-destructive bg-destructive/10 font-semibold',
  off: 'border-dashed text-muted-foreground',
  water: 'border-transparent bg-muted text-muted-foreground',
};
/** The same for screen readers. */
const TONE_TEXT: Record<Tone, string> = { look: 'sedang dilihat', yes: 'cocok', no: 'tidak cocok', off: 'tidak dipakai', water: 'air' };

const describe = ({ name, cells, marks = {}, links = [], under = [] }: PictureRow) =>
  [
    `${name ?? 'Gambar'}: ${cells.map((cell, i) => [cell ?? 'kosong', under[i] && `(${under[i]})`, marks[i] && TONE_TEXT[marks[i]]].filter((t) => t !== undefined && t !== '').join(' ')).join(', ')}`,
    ...links.map(([from, to, tone]) => `kotak ${from + 1} dan ${to + 1} ${tone ? 'tidak cocok' : 'berpasangan'}`),
  ].join('. ');

/** The same for all pictures of a problem, so the boxes keep their size. */
interface Size {
  columns: number;
  /** Some box holds a word. */
  wide: boolean;
}

/** One row of boxes with their colours, as in the pictures of every problem. Stands still without `motion`. */
export function Row({ row, columns, wide, motion }: { row: PictureRow; motion?: RowMotion } & Size) {
  const { name, cells, marks = {}, bars, links, under } = row;
  const top = Math.max(1, ...cells.map(Number).filter(Number.isFinite));
  return (
    <div role="img" aria-label={describe(row)} style={{ width: `min(100%, ${columns * (wide ? 4.5 : 3.5)}rem)` }}>
      {name && <p className="pb-0.5 text-xs text-muted-foreground">{name}</p>}
      {links && (
        <svg viewBox={`0 0 ${columns} 1`} preserveAspectRatio="none" className="block h-7 w-full fill-none">
          {links.map(([from, to, tone], i) => {
            // Wider pairs go over the ones inside them.
            const height = 1 - (1.3 * (to - from)) / columns;
            return (
              <path
                key={`${from} ${to}`}
                d={`M${from + 0.5} 1 C${from + 0.5} ${height} ${to + 0.5} ${height} ${to + 0.5} 1`}
                vectorEffect="non-scaling-stroke"
                strokeWidth="2"
                strokeDasharray={tone && '4 3'}
                className={tone ? 'stroke-destructive' : 'stroke-green-600'}
                style={{ animation: motion?.links[i] }}
              />
            );
          })}
        </svg>
      )}
      {/* Bars stand on one line; boxes hang from one, whatever is written below them. */}
      <div className={cn('grid gap-1', bars ? 'items-end' : 'items-start')} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {cells.map((cell, i) => (
          <span key={i} className="flex min-w-0 flex-col items-center">
            <span
              style={{ height: bars && cell !== null ? `${1.75 + (Number(cell) / top) * 3.5}rem` : undefined, animation: motion?.boxes[i] }}
              className={cn(
                'flex w-full justify-center rounded-md border bg-card font-mono whitespace-pre',
                bars ? 'min-h-7 origin-bottom items-start pt-0.5' : 'h-11 items-center low:h-9',
                wide ? 'text-xs' : 'text-base',
                cell === null && 'border-dashed',
                marks[i] && TONE[marks[i]],
              )}
            >
              <span style={{ animation: motion?.values[i] }}>{cell}</span>
            </span>
            {under && (
              <span className="min-h-4 text-center text-xs leading-tight text-muted-foreground" style={{ animation: motion?.under[i] }}>
                {under[i]}
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

function Picture({ scene, before, answer, meaning, hidden, ...size }: { scene: Scene; before?: Scene; answer?: string; /** The answer in words. */ meaning?: string; hidden: boolean } & Size) {
  // An animation starts when it is set, so each picture plays when it comes into view, also when going back.
  const motion = hidden ? undefined : motionOf(scene.rows, before?.rows);
  return (
    // All scenes share one place, so the picture and the buttons stay put while stepping through.
    <div className={cn('col-start-1 row-start-1 flex min-w-0 flex-col gap-3', hidden && 'invisible')} style={{ '--step': motion?.step } as CSSProperties}>
      <p className="text-sm leading-relaxed">{renderMessage(scene.say)}</p>
      <div className="flex flex-col gap-1.5">
        {scene.rows.map((row, i) => (
          <Row key={i} row={row} motion={motion?.rows[i]} {...size} />
        ))}
      </div>
      {scene.sum && (
        <p className="font-mono text-sm wrap-anywhere" style={{ animation: motion?.end }}>
          {scene.sum}
        </p>
      )}
      {answer !== undefined && (
        <p className="text-sm font-medium" style={{ animation: motion?.end }}>
          Jawabannya: <code className="rounded bg-muted px-1.5 py-0.5 font-mono wrap-anywhere">{answer}</code>
          {meaning && `, artinya ${meaning}`}
        </p>
      )}
    </div>
  );
}

/** The problem in everyday words and pictures. Fills its parent; only the middle part scrolls when there is little room. */
function IntroBody({ intro, lesson, done, onDone }: { intro: Intro; lesson: AlgorithmLesson; done: string; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [moved, setMoved] = useState(false);
  const { scenes } = intro;
  const last = index === scenes.length - 1;
  const rows = scenes.flatMap((scene) => scene.rows);
  const size: Size = {
    columns: Math.max(...rows.map((row) => row.cells.length)),
    wide: rows.some((row) => row.cells.some((cell) => String(cell ?? '').length > 3)),
  };
  const go = (to: number) => {
    setIndex(to);
    setMoved(true);
  };
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pb-3 side:grid side:grid-cols-2 side:gap-6">
        <div className="flex flex-col gap-2">
          <p className="leading-relaxed">{renderMessage(intro.text)}</p>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm leading-snug">
            <dt className="text-muted-foreground">Diberi</dt>
            <dd>{renderMessage(intro.given)}</dd>
            <dt className="text-muted-foreground">Dicari</dt>
            <dd>{renderMessage(intro.wanted)}</dd>
          </dl>
        </div>
        <div className="grid shrink-0 grid-cols-[minmax(0,1fr)] border-t pt-3 side:border-t-0 side:pt-0">
          {scenes.map((scene, i) => (
            <Picture
              key={i}
              {...size}
              scene={scene}
              before={scenes[i - 1]}
              hidden={i !== index}
              answer={i === scenes.length - 1 ? showValue(intro.result, lesson.lang) : undefined}
              meaning={typeof intro.result === 'boolean' ? (intro.result ? 'benar' : 'salah') : undefined}
            />
          ))}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {moved && `Gambar ${index + 1} dari ${scenes.length}. ${scenes[index].say.replaceAll('`', '')}`}
      </p>
      <div className="flex shrink-0 items-center gap-2 border-t px-3 py-2">
        <Button variant="outline" className="h-11 px-4 aria-disabled:opacity-50" aria-disabled={index === 0} onClick={() => index > 0 && go(index - 1)}>
          Mundur
        </Button>
        <span className="min-w-12 text-center text-xs text-muted-foreground tabular-nums">
          {index + 1} dari {scenes.length}
        </span>
        <Button className="h-11 min-w-0 flex-1" onClick={() => (last ? onDone() : go(index + 1))}>
          {last ? done : 'Lanjut'}
          {!last && <ArrowRightIcon aria-hidden />}
        </Button>
      </div>
    </>
  );
}

/** Comes before the first stage of a new problem. Work starts only after confirming, at the last picture, that it is clear. */
export function IntroScreen({ intro, lesson, onStart }: { intro: Intro; lesson: AlgorithmLesson; onStart: () => void }) {
  return (
    <main className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col lg:max-h-160 lg:pt-4">
      <h2 className="flex min-h-11 shrink-0 items-center px-4 text-lg font-semibold short:text-base">Soalnya begini</h2>
      <IntroBody intro={intro} lesson={lesson} done="Saya mengerti, mulai" onDone={onStart} />
    </main>
  );
}

/** Opens the same explanation again from any stage. */
export function IntroButton({ lesson }: { lesson: AlgorithmLesson }) {
  const [open, setOpen] = useState(false);
  const { intro } = lesson;
  if (!intro) return null;
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="min-h-11 shrink-0 px-2 lg:-mt-2.5">
          <CircleQuestionMarkIcon aria-hidden /> Jelaskan
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="max-h-[92dvh] gap-0 rounded-t-xl pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] text-base lg:mx-auto lg:max-w-3xl"
      >
        <SheetHeader className="shrink-0 flex-row items-center justify-between gap-3 py-2 pr-2">
          <SheetTitle>Soalnya begini</SheetTitle>
          <SheetDescription className="sr-only">Penjelasan soal dengan gambar</SheetDescription>
          <SheetClose asChild>
            <Button variant="ghost" className="min-h-11">
              Tutup
            </Button>
          </SheetClose>
        </SheetHeader>
        <IntroBody intro={intro} lesson={lesson} done="Kembali ke kode" onDone={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
