import { Component, lazy, Suspense, use, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowLeftIcon, CheckIcon, ChevronDownIcon } from 'lucide-react';
import { ChangeStageView } from '@/components/ChangeStageView';
import { GuidedStageView } from '@/components/GuidedStageView';
import { IntroScreen } from '@/components/Intro';
import { shortDate } from '@/components/LessonList';
import { PreHardStageView } from '@/components/PreHardStageView';
import { ReadStageView } from '@/components/ReadStageView';
import { SkillIcon } from '@/components/SkillIcon';
import type { StageProps, StageResult } from '@/components/stage';
import { passedTiers, stageGroups, StageProgress } from '@/components/StageProgress';
import { TestStageView } from '@/components/TestStageView';
import { ThemeButton } from '@/components/ThemeButton';
import { Button, buttonVariants } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkedExample } from '@/components/WorkedExample';
import { lessonIds, loadLesson, metaOf, tiersOf, titleOf } from '@/data/lessons';
import { closeEngine, warmUp } from '@/engine/sandboxRunner';
import { isLow, LADDER, lessonState, nextStep, reviewProblem, type Attempt, type Log } from '@/engine/learner';
import { currentLang, href, type Route } from '@/hooks/useRoute';
import { cn } from '@/lib/utils';
import { LANGS, STAGE_GROUPS, TIER_CONFIG, TIER_ORDER, WRITE_TIERS, type AlgorithmLesson, type TierKey } from '@/types/curriculum';

const HardStageView = lazy(() => import('@/components/HardStageView'));

type LessonRoute = Extract<Route, { screen: 'lesson' }>;

const column = 'flex min-h-0 flex-1 flex-col';

/** Ref callback: when the element the learner just used is gone, focus lands here instead of on <body>. */
const takeLostFocus = (el: HTMLElement | null) => {
  if (el && document.activeElement === document.body) el.focus({ preventScroll: true });
};

/** One sentence saying why the next step is what it is; empty when it would only repeat the StageDone headline. */
function reasonFor(before: Log, after: Log, done: Attempt): string {
  const played = (WRITE_TIERS as TierKey[]).indexOf(done.tier);
  if (played < 0) return ''; // practice stages never move the ladder, and the headline has the score

  const old = lessonState(before, done.lessonId);
  const now = lessonState(after, done.lessonId);
  const from = WRITE_TIERS.indexOf(old.ladder);
  const to = WRITE_TIERS.indexOf(now.ladder);
  const target = TIER_CONFIG[now.tier].label;
  // The worked example opens in front of the ladder stage, so those sentences name that one.
  const step = TIER_CONFIG[now.ladder].label;
  const low = isLow(done);

  if (now.parkedUntil > done.at && now.parkedUntil !== old.parkedUntil)
    return `Soal ini disimpan dulu sampai ${shortDate(now.parkedUntil)}. Jeda sebentar membantu.`;
  if (now.status === 'mastered' && old.status !== 'mastered') return 'Dikuasai: Hard lulus tanpa bantuan.';
  if (done.kind === 'review') {
    if (!done.passed) return `Belum lulus. Soal ini diulas lagi ${LADDER.reviewDays[0]} hari lagi.`;
    return done.help ? 'Ulasan lulus dengan bantuan, jadi akan diulas lagi sebentar lagi.' : 'Ulasan lulus tanpa bantuan.';
  }
  if (done.tier === 'hard' && done.passed) {
    if (now.status !== 'mastered') return 'Selesai dengan bantuan. Lulus soal saudara tanpa bantuan untuk menguasainya.';
    return done.help ? 'Lulus, kali ini dengan bantuan.' : 'Lulus lagi tanpa bantuan.';
  }
  if (played < from) return `Ini latihan bebas, saranmu tetap ${target}.`;
  if (low) {
    // A failed jump ahead changes nothing, so it comes first.
    if (played > from) return `Belum pas di ${TIER_CONFIG[done.tier].label}, saranmu tetap ${target}.`;
    if (now.tier !== now.ladder) return `Belum pas. Coba ${target} dulu, lalu lanjut di ${step}.`;
    if (now.showExample && to !== played) {
      return to < played
        ? `Turun dulu ke ${step}, mulai dari contoh jadi.`
        : `Lanjut ke ${step}, mulai dari contoh jadi.`;
    }
    return done.passed
      ? `Kurang dari ${LADDER.up * 100}% benar di percobaan pertama, jadi diulang dulu dengan kode yang sama.`
      : 'Belum berhasil, jadi diulang dulu.';
  }
  if (to - played > 1) return `Semua benar di percobaan pertama, jadi ${TIER_CONFIG[WRITE_TIERS[played + 1]].label} dilewati.`;
  return '';
}

interface NextProps {
  before: Log;
  attempts: Log;
  done: Attempt;
  here: string;
  onGo: (event: MouseEvent, target: string) => void;
}

function NextActions({ before, attempts, done, here, onGo }: NextProps) {
  const step = nextStep(attempts, lessonIds(currentLang()), done.at);
  let target = href();
  let label = 'Kembali ke beranda';
  let extra = ' Cukup untuk hari ini.';

  if (step.type === 'review') {
    target = href(step.lessonId, 'ulasan');
    label = `Ulas: ${titleOf(step.lessonId)}`;
    extra = ' Ada ulasan yang sudah waktunya.';
  } else if (step.type === 'learn') {
    extra = '';
    target = href(step.lessonId, step.tier);
    const tier = TIER_CONFIG[step.tier].label;
    if (step.lessonId !== done.lessonId) {
      const fresh = lessonState(attempts, step.lessonId).status === 'new';
      label = `${fresh ? 'Soal berikutnya' : 'Lanjutkan'}: ${titleOf(step.lessonId)}`;
    } else if (step.tier === done.tier) {
      label = `Ulangi ${tier}`;
    } else {
      label = `${TIER_ORDER.indexOf(step.tier) > TIER_ORDER.indexOf(done.tier) ? 'Lanjut' : 'Latihan'}: ${tier}`;
    }
  }

  const link = (to: string, text: string, variant: 'default' | 'outline') => (
    <a
      href={to}
      onClick={(event) => onGo(event, to)}
      className={cn(buttonVariants({ variant }), 'h-auto min-h-11 py-1.5 text-center whitespace-normal', variant === 'default' && 'flex-1')}
    >
      {text}
    </a>
  );

  const why = (reasonFor(before, attempts, done) + extra).trim();

  return (
    <div className="flex flex-col gap-2">
      {why && (
        <p role="status" className="text-sm leading-snug text-muted-foreground">
          {why}
        </p>
      )}
      <div className="flex gap-2">
        {target !== here && link(here, 'Ulangi', 'outline')}
        {link(target, label, 'default')}
      </div>
    </div>
  );
}

/** A review link becomes a real problem address, replacing the history entry so Back does not loop. */
function ToReview({ promise, attempts }: { promise: Promise<AlgorithmLesson>; attempts: Attempt[] }) {
  const lesson = use(promise);
  useEffect(() => {
    const problem = reviewProblem(attempts, lesson.id, lesson.siblings.map((s) => s.id));
    location.replace(href(lesson.id, 'hard', problem));
  }, [lesson, attempts]);
  return null;
}

interface StageHostProps {
  promise: Promise<AlgorithmLesson>;
  route: LessonRoute;
  tier: TierKey;
  attempts: Log;
  onAttempt: (attempt: Attempt) => void;
  onGo: NextProps['onGo'];
}

/** Problems explained since the page opened, so going back and forth does not explain them again. */
const explained = new Set<string>();

/** One visit of one stage. Everything latched here is reset by remounting (see the key in LessonScreen). */
function StageHost({ promise, route, tier, attempts, onAttempt, onGo }: StageHostProps) {
  const lesson = use(promise);
  const [example, setExample] = useState(() => {
    const state = lessonState(attempts, route.lessonId);
    return state.showExample && state.ladder === tier;
  });
  const [finished, setFinished] = useState<{ before: Log; done: Attempt } | null>(null);
  // Someone who finished this problem in another language knows what it asks.
  const [intro, setIntro] = useState(() => {
    const met = explained.has(lesson.id) || attempts.known?.has(lesson.id) || attempts.some((a) => a.lessonId === lesson.id);
    return met || route.problemId !== 'main' ? undefined : lesson.intro;
  });
  const problemId = lesson.siblings.some((s) => s.id === route.problemId) ? route.problemId : 'main';

  const onFinish = (result: StageResult) => {
    const at = Date.now();
    const due = lessonState(attempts, lesson.id).reviewDue;
    const kind = tier === 'hard' && due !== null && due <= at ? 'review' : 'learn';
    const done: Attempt = { ...result, lessonId: lesson.id, tier, at, kind, ...(route.lang !== 'js' && { lang: route.lang }) };
    setFinished({ before: attempts, done });
    onAttempt(done);
  };

  const props: StageProps = {
    lesson,
    attempts,
    before: finished?.before ?? attempts,
    onFinish,
    next: finished && (
      <NextActions {...finished} attempts={attempts} here={href(lesson.id, tier, problemId)} onGo={onGo} />
    ),
  };

  return (
    <div key={`${example} ${!intro}`} ref={takeLostFocus} tabIndex={-1} className={cn(column, 'outline-none')}>
      {intro ? (
        <IntroScreen
          intro={intro}
          lesson={lesson}
          onStart={() => {
            explained.add(lesson.id);
            setIntro(undefined);
          }}
        />
      ) : example ? (
        <WorkedExample lesson={lesson} onStart={() => setExample(false)} />
      ) : tier === 'hard' ? (
        <HardStageView {...props} problemId={problemId} onProblem={(id) => (location.hash = href(lesson.id, 'hard', id))} />
      ) : tier === 'prehard' ? (
        <PreHardStageView {...props} />
      ) : tier === 'read' ? (
        <ReadStageView {...props} />
      ) : tier === 'test' ? (
        <TestStageView {...props} />
      ) : tier === 'change' ? (
        <ChangeStageView {...props} />
      ) : (
        <GuidedStageView {...props} tier={tier} />
      )}
    </div>
  );
}

class LoadBoundary extends Component<{ onRetry: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="font-medium">Soal gagal dimuat</p>
        <p className="text-sm text-muted-foreground">Periksa koneksi internetmu, lalu coba lagi.</p>
        <Button className="min-h-11 px-5" onClick={this.props.onRetry}>
          Coba lagi
        </Button>
      </div>
    );
  }
}

const loading = (
  <div aria-busy="true" aria-label="Memuat soal" className={cn(column, 'gap-3 p-3 lg:px-6')}>
    <Skeleton className="h-5 w-3/4" />
    <Skeleton className="flex-1" />
    <Skeleton className="h-28" />
  </div>
);

interface TierNavProps {
  attempts: Log;
  lessonId: string;
  open: TierKey;
}

/** Ref callback: a long list opens with the current stage in view. */
const reveal = (el: HTMLElement | null) => el?.scrollIntoView?.({ block: 'nearest' });

/** The stages under their groups, joined by a line. */
function StageList({ attempts, lessonId, open, onPick }: TierNavProps & { onPick?: () => void }) {
  const suggested = lessonState(attempts, lessonId).tier;
  const passed = passedTiers(attempts, lessonId);
  return stageGroups(lessonId).map((group) => {
    // A lone stage named like its group needs no header: the icon moves into its row.
    const solo = group.tiers.length === 1 && TIER_CONFIG[group.tiers[0]].label === group.label;
    return (
    <section key={group.label}>
      {!solo && (
        <h2 className="flex items-center gap-2 px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
          <SkillIcon skill={group.skill} className="size-4" />
          {group.label}
        </h2>
      )}
      <ul className={cn(!solo && 'ml-4 border-l pl-1')}>
        {group.tiers.map((key) => (
          <li key={key}>
            <a
              ref={key === open ? reveal : undefined}
              href={href(lessonId, key)}
              aria-current={key === open ? 'page' : undefined}
              onClick={onPick}
              className="group flex min-h-11 items-center gap-2 rounded-lg px-2 py-1 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-sky-500/15"
            >
              {solo && (
                // Width and margin put the check column and the text where the indented rows have them.
                <span className="-mr-0.75 flex w-4 shrink-0 text-muted-foreground">
                  <SkillIcon skill={group.skill} className="size-4" />
                </span>
              )}
              <span className="flex w-4 shrink-0 justify-center">
                {passed.has(key) && <CheckIcon role="img" aria-label="Sudah diselesaikan" className="size-4" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2 text-sm leading-tight font-medium">
                  {TIER_CONFIG[key].label}
                  {key === suggested && <span className="shrink-0 rounded-full border px-1.5 py-0.5 text-xs font-normal">Disarankan</span>}
                </span>
                <span className="block text-xs text-muted-foreground group-aria-[current=page]:text-foreground">{TIER_CONFIG[key].focus}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
    );
  });
}

/** Phones: one button that opens a bottom panel with the stages. */
function TierSheet({ step, ...props }: TierNavProps & { /** The blue step on the button. */ step?: TierKey }) {
  const [shown, setShown] = useState(false);
  const tiers = tiersOf(props.lessonId);
  return (
    <Sheet open={shown} onOpenChange={setShown}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="min-h-11 gap-3 px-2">
          <span className="sr-only">
            Pilih tahap, sekarang Tahap {tiers.indexOf(props.open) + 1}/{tiers.length}
          </span>
          <StageProgress {...props} open={step} className="h-7 w-20" />
          <ChevronDownIcon aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" showCloseButton={false} className="max-h-[85dvh] gap-0 rounded-t-xl pr-[env(safe-area-inset-right)] pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)]">
        <SheetHeader className="flex-row items-center justify-between gap-3">
          <div>
            <SheetTitle>Pilih tahap</SheetTitle>
            <SheetDescription>Semua tahap boleh dibuka.</SheetDescription>
          </div>
          <SheetClose asChild>
            <Button variant="ghost" className="min-h-11">
              Tutup
            </Button>
          </SheetClose>
        </SheetHeader>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-2">
          <StageList {...props} onPick={() => setShown(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** "Tulis · Medium"; just "Uji" when the group and the stage share a name. */
function stageName(tier: TierKey) {
  const group = STAGE_GROUPS.find((g) => g.tiers.includes(tier))!.label;
  const { label } = TIER_CONFIG[tier];
  return group === label ? label : `${group} · ${label}`;
}

export interface LessonScreenProps {
  route: LessonRoute;
  /** The log of the language in the address. */
  attempts: Log;
  onAttempt: (attempt: Attempt) => void;
}

export function LessonScreen({ route, attempts, onAttempt }: LessonScreenProps) {
  const { lessonId, lang } = route;
  const tier: TierKey = route.tier === 'ulasan' ? 'hard' : route.tier;
  const [round, setRound] = useState(0);
  const [tries, setTries] = useState(0);
  // Created above the Suspense boundary: a failed load is dropped from the cache, so asking again while
  // rendering below it would suspend forever instead of showing the error.
  const promise = useMemo(() => loadLesson(lessonId, lang), [lessonId, lang, tries]);
  const visit = `${lang}/${lessonId}/${route.tier}/${route.problemId}/${round}/${tries}`;
  /** The visit whose stage has finished: from then on the stairs above show the next step, as the result does. */
  const [ended, setEnded] = useState('');
  if (ended && ended !== visit) setEnded('');
  const { tier: suggested, reviewDue } = lessonState(attempts, lessonId);

  // Python can take over a minute on a slow line. Started during Pre-Hard, it is usually there when Hard opens.
  const needsEngine = tier === 'prehard' || tier === 'hard';
  useEffect(() => {
    if (!needsEngine) return;
    void warmUp(lang);
    return () => closeEngine(lang);
  }, [needsEngine, lang]);

  // A link to the address already open fires no hashchange, so remount by hand.
  const onGo = (event: MouseEvent, target: string) => {
    if (target === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey) setRound((r) => r + 1);
  };

  return (
    <div className="flex h-(--app-height) overflow-hidden">
      <aside className="hidden w-64 shrink-0 flex-col border-r lg:flex">
        <div className="flex shrink-0 items-center justify-between p-1.5">
          <a href={href()} className={cn(buttonVariants({ variant: 'ghost' }), 'min-h-11')}>
            <ArrowLeftIcon aria-hidden />
            Semua soal
          </a>
          <ThemeButton />
        </div>
        <div className="shrink-0 px-4 pt-1 pb-2">
          <h1 className="leading-snug font-semibold">{titleOf(lessonId)}</h1>
          <p className="text-sm leading-snug text-muted-foreground">{metaOf(lessonId).goal}</p>
          {lang !== 'js' && <p className="pt-1 text-sm">{LANGS[lang]}</p>}
        </div>
        <nav aria-label="Tahap" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
          <StageList attempts={attempts} lessonId={lessonId} open={tier} />
        </nav>
      </aside>
      <div className={cn(column, 'min-w-0')}>
        <header className="shrink-0 lg:hidden">
          <div className="flex h-14 items-center gap-1 px-1 short:h-11">
            <a href={href()} className={cn(buttonVariants({ variant: 'ghost' }), 'size-11')}>
              <ArrowLeftIcon aria-hidden className="size-5" />
              <span className="sr-only">Kembali ke beranda</span>
            </a>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-sm font-semibold">{titleOf(lessonId)}</h1>
              <p className="truncate text-xs text-muted-foreground">{lang !== 'js' && `${LANGS[lang]} · `}{stageName(tier)}</p>
            </div>
            <TierSheet attempts={attempts} lessonId={lessonId} open={tier} step={ended !== visit ? tier : reviewDue === null ? suggested : undefined} />
          </div>
        </header>
        <LoadBoundary
          key={visit}
          // A failed lazy editor stays failed until the page reloads.
          onRetry={() => (tier === 'hard' ? location.reload() : setTries((n) => n + 1))}
        >
          <Suspense fallback={loading}>
            {route.tier === 'ulasan' ? (
              <ToReview promise={promise} attempts={attempts} />
            ) : (
              <StageHost promise={promise} route={route} tier={tier} attempts={attempts} onAttempt={onAttempt} onGo={onGo} />
            )}
          </Suspense>
        </LoadBoundary>
      </div>
    </div>
  );
}
