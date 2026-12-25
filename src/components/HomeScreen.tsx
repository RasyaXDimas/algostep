import { ChevronRightIcon, DownloadIcon, LoaderCircleIcon, RotateCcwIcon } from 'lucide-react';
import { InstallCard } from '@/components/Install';
import { LessonList } from '@/components/LessonList';
import { SkillIcon } from '@/components/SkillIcon';
import { StageProgress } from '@/components/StageProgress';
import { ThemeButton } from '@/components/ThemeButton';
import { buttonVariants } from '@/components/ui/button';
import { lessonIds, metaOf, titleOf } from '@/data/lessons';
import { attemptsIn, dueReviews, nextStep, skillScores, type Attempt, type Log } from '@/engine/learner';
import { useInstall } from '@/hooks/useInstall';
import { ACCOUNT_HREF, chooseLang, href } from '@/hooks/useRoute';
import { cn } from '@/lib/utils';
import { LANGS, SKILLS, TIER_CONFIG, type Lang, type SkillKey } from '@/types/curriculum';

const longDate = (at: number) => new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(at);

/** After the name of a language this device does not have yet. */
function InstallMark({ lang }: { lang: Lang }) {
  const { state } = useInstall(lang);
  if (state === 'ready') return null;
  const Icon = state === 'busy' ? LoaderCircleIcon : DownloadIcon;
  return (
    <>
      <Icon aria-hidden className={cn('size-3.5', state === 'busy' && 'motion-safe:animate-spin')} />
      <span className="sr-only">{state === 'busy' ? 'sedang dipasang' : 'belum terpasang'}</span>
    </>
  );
}

function LangSwitch({ lang }: { lang: Lang }) {
  return (
    <div role="group" aria-label="Bahasa pemrograman" className="flex rounded-lg bg-muted p-0.5">
      {(Object.keys(LANGS) as Lang[]).map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === lang}
          onClick={() => chooseLang(key)}
          className="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-md text-sm text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-background aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:shadow-xs"
        >
          {LANGS[key]}
          <InstallMark lang={key} />
        </button>
      ))}
    </div>
  );
}

function Continue({ attempts, now, lang }: { attempts: Log; now: number; lang: Lang }) {
  const step = nextStep(attempts, lessonIds(lang), now);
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
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-lg leading-snug font-semibold">{titleOf(step.lessonId)}</p>
          <p className="text-sm text-muted-foreground">{metaOf(step.lessonId).goal}</p>
          <p className="mt-2 flex items-start gap-2 text-sm font-medium">
            <SkillIcon skill={tier.skill} className="mt-0.5 size-4 shrink-0" />
            {tier.label} · {tier.focus}
          </p>
        </div>
        <StageProgress attempts={attempts} lessonId={step.lessonId} open={key} className="h-16 w-24 gap-0.75" />
      </div>
      <a href={href(step.lessonId, review ? 'ulasan' : step.tier)} className={cn(buttonVariants(), 'min-h-12 text-base')}>
        {review ? 'Ulas sekarang' : attempts.length === 0 ? 'Mulai' : 'Lanjut'}
      </a>
    </section>
  );
}

/** Before the first attempt: what the four skills ask. Afterwards: how each one is going. */
function Skills({ attempts }: { attempts: Log }) {
  const skills = Object.keys(SKILLS) as SkillKey[];
  if (attempts.length === 0) {
    return (
      <section aria-labelledby="kemampuan" className="px-1">
        <h2 id="kemampuan" className="pb-1 text-sm font-medium">
          Yang kamu latih
        </h2>
        <ul>
          {skills.map((skill) => (
            <li key={skill} className="flex items-center gap-2 py-1 text-sm">
              <SkillIcon skill={skill} className="size-4 shrink-0" />
              <span className="w-12 shrink-0 font-medium">{SKILLS[skill].label}</span>
              <span className="min-w-0 flex-1 text-muted-foreground">{SKILLS[skill].question}</span>
            </li>
          ))}
        </ul>
      </section>
    );
  }
  const scores = skillScores(attempts);
  return (
    <section aria-labelledby="kemampuan" className="px-1">
      <h2 id="kemampuan" className="pb-2 text-xs text-muted-foreground">
        Benar di percobaan pertama
      </h2>
      <ul className="flex justify-between gap-2 text-sm">
        {skills.map((skill) => {
          const score = scores[skill];
          return (
            <li key={skill}>
              <span className="block font-medium">{SKILLS[skill].label}</span>
              <span className="block text-muted-foreground tabular-nums">{score === null ? 'Belum' : `${Math.round(score * 100)}%`}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export interface HomeScreenProps {
  /** The log of `lang`. */
  attempts: Log;
  /** The log of every language. */
  all: Attempt[];
  lang: Lang;
  /** Signed-in user name. */
  account: string;
}

export function HomeScreen({ attempts, all, lang, account }: HomeScreenProps) {
  const now = Date.now();
  const { state } = useInstall(lang);
  const locked = state !== 'ready';
  // The first due review is already on the card above.
  const otherReviews = dueReviews(attempts, lessonIds(lang), now).slice(1);
  const elsewhere = (Object.keys(LANGS) as Lang[])
    .filter((key) => key !== lang)
    .map((key) => ({ key, due: dueReviews(attemptsIn(all, key), lessonIds(key), now).length }))
    .filter(({ due }) => due > 0);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-3 p-4 pt-2 lg:gap-6 lg:p-8 lg:pt-6">
      <header className="flex items-center gap-1">
        <h1 className="flex flex-1 items-center gap-2 text-xl font-semibold tracking-tight">
          <span aria-hidden className="flex size-4.5 items-end gap-0.5">
            {['h-2/5', 'h-7/10', 'h-full'].map((height) => (
              <span key={height} className={cn('flex-1 rounded-[1px] bg-primary', height)} />
            ))}
          </span>
          AlgoStep
        </h1>
        <ThemeButton />
        <a href={ACCOUNT_HREF} aria-label={`Akun ${account}`} className={cn(buttonVariants({ variant: 'ghost' }), '-mr-2.5 h-11 min-w-11')}>
          <span className="max-w-32 truncate">{account}</span>
        </a>
      </header>
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-5 lg:sticky lg:top-6">
          <LangSwitch lang={lang} />
          {lang !== 'js' && locked ? <InstallCard lang={lang} /> : <Continue attempts={attempts} now={now} lang={lang} />}
          <p role="status" className="sr-only">
            {lang !== 'js' && `${LANGS[lang]} ${locked ? 'belum siap, soalnya terkunci' : 'siap dipakai, soalnya terbuka'}`}
          </p>
          {elsewhere.map(({ key, due }) => (
            <button
              key={key}
              type="button"
              onClick={() => chooseLang(key)}
              className="-my-2 flex min-h-11 items-center gap-3 rounded-lg px-1 text-left text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <RotateCcwIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                {due} ulasan menunggu di {LANGS[key]}
              </span>
              <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            </button>
          ))}
          {!locked && otherReviews.length > 0 && (
            <section aria-labelledby="ulasan">
              <h2 id="ulasan" className="px-1 pb-1 text-sm font-medium">
                Ulasan lain hari ini ({otherReviews.length})
              </h2>
              <ul>
                {otherReviews.map((id) => (
                  <li key={id}>
                    <a
                      href={href(id, 'ulasan')}
                      className="flex min-h-12 items-center gap-3 rounded-lg px-1 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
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
          <Skills attempts={attempts} />
        </div>
        <LessonList key={lang} attempts={attempts} lang={lang} locked={locked} />
      </div>
    </main>
  );
}
