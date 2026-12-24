import { ChevronRightIcon, RotateCcwIcon } from 'lucide-react';
import { LessonList } from '@/components/LessonList';
import { SkillIcon } from '@/components/SkillIcon';
import { StageProgress } from '@/components/StageProgress';
import { buttonVariants } from '@/components/ui/button';
import { LESSON_IDS, LESSONS, metaOf, titleOf } from '@/data/lessons';
import { dueReviews, lessonState, nextStep, skillScores, type Attempt } from '@/engine/learner';
import { href } from '@/hooks/useRoute';
import { cn } from '@/lib/utils';
import { SKILLS, TIER_CONFIG, type SkillKey } from '@/types/curriculum';

const longDate = (at: number) => new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(at);

function Continue({ attempts, now }: { attempts: Attempt[]; now: number }) {
  const step = nextStep(attempts, LESSON_IDS, now);
  const card = 'flex flex-col gap-3 rounded-xl border bg-card p-4';

  if (step.type === 'rest') {
    return (
      <section className={card}>
        <h2 className="text-lg font-semibold">Cukup untuk hari ini</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Lanjut lagi {longDate(step.until)}. Semua soal tetap bisa kamu buka kapan saja.
        </p>
      </section>
    );
  }

  const review = step.type === 'review';
  const key = review ? 'hard' : step.tier;
  const tier = TIER_CONFIG[key];
  return (
    <section aria-labelledby="lanjutkan" className={card}>
      <h2 id="lanjutkan" className="text-xs font-medium text-muted-foreground">
        {review ? 'Waktunya mengulas' : attempts.length === 0 ? 'Mulai dari sini' : 'Lanjutkan'}
      </h2>
      <div>
        <p className="text-lg font-semibold">{titleOf(step.lessonId)}</p>
        <p className="text-sm text-muted-foreground">{metaOf(step.lessonId).goal}</p>
      </div>
      <p className="flex items-center gap-2 text-sm font-medium">
        <SkillIcon skill={tier.skill} className="size-4 shrink-0" />
        {tier.label} · {tier.focus}
      </p>
      <StageProgress attempts={attempts} lessonId={step.lessonId} open={key} />
      <a href={href(step.lessonId, review ? 'ulasan' : step.tier)} className={cn(buttonVariants(), 'min-h-12 text-base')}>
        {review ? 'Ulas sekarang' : attempts.length === 0 ? 'Mulai' : 'Lanjut'}
      </a>
    </section>
  );
}

/** Before the first attempt: what the four skills ask. Afterwards: how each one is going. */
function Skills({ attempts }: { attempts: Attempt[] }) {
  const fresh = attempts.length === 0;
  const scores = skillScores(attempts);
  return (
    <section aria-labelledby="kemampuan">
      <h2 id="kemampuan" className={fresh ? 'sr-only' : 'pb-1 text-sm font-medium'}>
        {fresh ? 'Empat kemampuan' : 'Kemampuanmu'}
      </h2>
      {!fresh && <p className="pb-1 text-xs text-muted-foreground">Benar di percobaan pertama</p>}
      <ul>
        {(Object.keys(SKILLS) as SkillKey[]).map((skill) => {
          const score = scores[skill];
          return (
            <li key={skill} className="flex items-center gap-2 py-1 text-sm">
              <SkillIcon skill={skill} className="size-4 shrink-0" />
              <span className="w-12 shrink-0 font-medium">{SKILLS[skill].label}</span>
              <span className="min-w-0 flex-1 text-muted-foreground tabular-nums">
                {fresh ? SKILLS[skill].question : score === null ? 'Belum' : `${Math.round(score * 100)}%`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function HomeScreen({ attempts }: { attempts: Attempt[] }) {
  const now = Date.now();
  const mastered = LESSON_IDS.filter((id) => lessonState(attempts, id).status === 'mastered').length;
  // The first due review is already on the card above.
  const due = dueReviews(attempts, LESSON_IDS, now);
  const otherReviews = due.slice(1);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-4 lg:gap-8 lg:p-8">
      <header className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">AlgoStep</h1>
        <p className="text-sm text-muted-foreground">
          {mastered}/{LESSONS.length} dikuasai
        </p>
      </header>
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
        <div className="flex flex-col gap-5 lg:sticky lg:top-8">
          {attempts.length === 0 && (
            <>
              <p className="text-sm leading-relaxed">Belajar algoritma sedikit demi sedikit lewat empat kemampuan.</p>
              <Skills attempts={attempts} />
            </>
          )}
          <Continue attempts={attempts} now={now} />
          {otherReviews.length > 0 && (
            <section aria-labelledby="ulasan">
              <h2 id="ulasan" className="pb-1 text-sm font-medium">
                Ulasan lain hari ini ({otherReviews.length})
              </h2>
              <ul>
                {otherReviews.map((id) => (
                  <li key={id}>
                    <a
                      href={href(id, 'ulasan')}
                      className="flex min-h-12 items-center gap-3 rounded-lg px-2 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <RotateCcwIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1">{titleOf(id)}</span>
                      <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {attempts.length > 0 && <Skills attempts={attempts} />}
        </div>
        <LessonList attempts={attempts} />
      </div>
    </main>
  );
}
