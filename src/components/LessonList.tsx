import { CheckIcon, ChevronDownIcon, LockIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { StageProgress } from '@/components/StageProgress';
import { CHAPTERS, lessonIds, LESSONS, lessonsIn } from '@/data/lessons';
import { lessonState, nextStep, type LessonState, type Log } from '@/engine/learner';
import { href } from '@/hooks/useRoute';
import { TIER_CONFIG, type Lang, type LessonMeta } from '@/types/curriculum';

export const shortDate = (at: number) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(at);

interface Entry {
  lesson: LessonMeta;
  number: number;
  state: LessonState;
}

const isDone = (state: LessonState) => state.status === 'done' || state.status === 'mastered';

const row = 'flex min-h-12 w-full items-center gap-3 rounded-lg px-1 py-1.5 text-left text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50';

interface ListProps {
  attempts: Log;
  /** The language is not installed yet: every lesson leads to the offer to do that. */
  locked: boolean;
}

function LessonRow({ entry: { lesson, number, state }, attempts, now, locked }: ListProps & { entry: Entry; now: number }) {
  const parked = state.parkedUntil > now;
  return (
    <li>
      <a href={href(lesson.id, state.reviewDue === null ? state.tier : 'hard')} className={row}>
        <span className="w-5 shrink-0 text-right text-xs text-muted-foreground tabular-nums">{number}</span>
        <span className="min-w-0 flex-1 lg:flex lg:items-baseline lg:gap-4">
          <span className="block font-medium lg:w-60 lg:shrink-0">{lesson.title}</span>
          <span className="hidden text-muted-foreground lg:block">
            {lesson.goal}
            <span className="block text-xs">
              {lesson.pattern}
              {lesson.leetcode && ` · LeetCode ${lesson.leetcode.number}`}
            </span>
          </span>
          {parked && <span className="block text-xs text-muted-foreground lg:shrink-0">Disimpan sampai {shortDate(state.parkedUntil)}</span>}
        </span>
        {locked ? (
          <LockIcon role="img" aria-label="Terkunci" className="size-4 shrink-0 text-muted-foreground" />
        ) : isDone(state) ? (
          <span className="flex shrink-0 items-center gap-1 text-xs">
            {state.status === 'mastered' && <CheckIcon aria-hidden className="size-3.5" />}
            {state.status === 'mastered' ? 'Dikuasai' : 'Selesai'}
          </span>
        ) : (
          <>
            {!parked && <span className="sr-only">{state.status === 'new' ? 'Belum dimulai' : TIER_CONFIG[state.tier].label}</span>}
            <StageProgress attempts={attempts} lessonId={lesson.id} open={state.status === 'active' ? state.tier : undefined} className="h-5 w-14" />
          </>
        )}
      </a>
    </li>
  );
}

/** A summary row with an arrow that turns. */
const Fold = ({ children }: { children: ReactNode }) => (
  <summary className={`${row} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
    {children}
    <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform [details[open]>summary>&]:rotate-180" />
  </summary>
);

/** All lessons by chapter. The chapter to go on with starts open, and finished lessons take one row. */
export function LessonList({ attempts, lang, locked }: ListProps & { lang: Lang }) {
  const now = Date.now();
  const lessons = lessonsIn(lang);
  const chapters = Object.entries(CHAPTERS).flatMap(([chapter, name]) => {
    const entries = lessons.map((lesson, i): Entry => ({ lesson, number: i + 1, state: lessonState(attempts, lesson.id) })).filter(
      (e) => String(e.lesson.chapter) === chapter,
    );
    if (entries.length === 0) return [];
    return [{ chapter, name, done: entries.filter((e) => isDone(e.state)), todo: entries.filter((e) => !isDone(e.state)) }];
  });
  const started = chapters.filter((c) => c.todo.some((e) => e.state.status === 'active'));
  const step = nextStep(attempts, lessonIds(lang), now);
  const current =
    step.type === 'learn'
      ? chapters.filter((c) => c.todo.some((e) => e.lesson.id === step.lessonId)) // the lesson on the card above
      : started.length > 0
        ? started
        : chapters.filter((c) => c.todo.length > 0).slice(0, 1);
  // Only ever grows: progress from another device must not close the chapter someone is reading.
  const [open, setOpen] = useState<string[]>([]);
  const more = current.map((c) => c.chapter).filter((chapter) => !open.includes(chapter));
  if (more.length > 0) setOpen([...open, ...more]);
  const rows = (entries: Entry[]) =>
    entries.length > 0 && (
      <ul>
        {entries.map((entry) => (
          <LessonRow key={entry.lesson.id} entry={entry} attempts={attempts} now={now} locked={locked} />
        ))}
      </ul>
    );

  return (
    <nav aria-label="Daftar soal">
      {chapters.map((c) => (
        <details key={c.chapter} open={open.includes(c.chapter)} className="border-t py-0.5 lg:first:border-t-0">
          <Fold>
            <h2 className="min-w-0 flex-1 font-medium">
              Bab {c.chapter} · {c.name}
            </h2>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {c.done.length} dari {c.done.length + c.todo.length}
            </span>
          </Fold>
          {c.todo.length > 0 && c.done.length > 0 ? (
            <details>
              <Fold>
                <CheckIcon aria-hidden className="ml-1 size-4 shrink-0" />
                <span className="min-w-0 flex-1 text-muted-foreground">{c.done.length} soal selesai</span>
              </Fold>
              {rows(c.done)}
            </details>
          ) : (
            rows(c.done)
          )}
          {rows(c.todo)}
        </details>
      ))}
      {lessons.length < LESSONS.length && (
        <p className="border-t px-1 pt-3 text-sm text-muted-foreground">{LESSONS.length - lessons.length} soal lain menyusul.</p>
      )}
    </nav>
  );
}
