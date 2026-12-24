import { CheckIcon } from 'lucide-react';
import { StageProgress } from '@/components/StageProgress';
import { CHAPTERS, LESSONS } from '@/data/lessons';
import { lessonState, type Attempt, type LessonState } from '@/engine/learner';
import { href } from '@/hooks/useRoute';
import { TIER_CONFIG, type LessonMeta } from '@/types/curriculum';

export const shortDate = (at: number) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(at);

/** null = not started: nothing to say to the eye. */
function statusText(state: LessonState, now: number) {
  if (state.status === 'mastered') return 'Dikuasai';
  if (state.status === 'done') return 'Selesai';
  if (state.parkedUntil > now) return `Disimpan sampai ${shortDate(state.parkedUntil)}`;
  return state.status === 'new' ? null : TIER_CONFIG[state.tier].label;
}

/** All lessons by chapter. */
export function LessonList({ attempts }: { attempts: Attempt[] }) {
  const now = Date.now();
  return (
    <nav aria-label="Daftar soal" className="flex flex-col gap-6">
      {Object.entries(CHAPTERS).map(([chapter, name]) => (
        <section key={chapter}>
          <h2 className="px-2 pb-1 text-xs font-medium text-muted-foreground">
            Bab {chapter} · {name}
          </h2>
          <ul className="lg:grid lg:grid-cols-2 lg:gap-x-8">
            {LESSONS.map((lesson: LessonMeta, i) => {
              if (String(lesson.chapter) !== chapter) return null;
              const state = lessonState(attempts, lesson.id);
              const status = statusText(state, now);
              return (
                <li key={lesson.id}>
                  <a
                    href={href(lesson.id, state.reviewDue === null ? state.tier : 'hard')}
                    className="flex h-full min-h-14 items-center gap-3 lg:items-start rounded-lg px-2 py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="w-6 shrink-0 text-right text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                    <span className="flex min-w-0 flex-1 flex-col items-start">
                      <span className="text-sm font-medium">
                        {lesson.title}{' '}
                        {/* Pilot only: goes once every lesson has practice. */}
                        {lesson.practice && <span className="ml-1 inline-block rounded-full border px-1.5 text-xs font-normal">Baru</span>}
                      </span>
                      <span className="text-xs text-muted-foreground">{lesson.goal}</span>
                      <span className="hidden text-xs text-muted-foreground lg:block">
                        {lesson.pattern}
                        {lesson.leetcode && ` · LeetCode ${lesson.leetcode.number}`}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1 text-xs">
                      <StageProgress attempts={attempts} lessonId={lesson.id} className="w-20 lg:mt-2" />
                      {status ? (
                        <span className="flex items-center gap-1 font-medium">
                          {state.status === 'mastered' && <CheckIcon aria-hidden className="size-3.5" />}
                          {status}
                        </span>
                      ) : (
                        <span className="sr-only">Belum dimulai</span>
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}
