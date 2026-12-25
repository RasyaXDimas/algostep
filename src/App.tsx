import { useEffect, useMemo } from 'react';
import { AccountScreen } from '@/components/AccountScreen';
import { HomeScreen } from '@/components/HomeScreen';
import { LockedLesson } from '@/components/Install';
import { LessonScreen } from '@/components/LessonScreen';
import { LESSONS } from '@/data/lessons';
import { useInstall } from '@/hooks/useInstall';
import { useProgress } from '@/hooks/useProgress';
import { attemptsIn } from '@/engine/learner';
import { chooseLang, useLang, useRoute } from '@/hooks/useRoute';
import { LANGS, TIER_CONFIG } from '@/types/curriculum';

/**
 * iOS keeps the layout viewport full height under the on-screen keyboard, so shrink the lesson by hand.
 * Only the lesson: on the account page, which scrolls, this would push the active field under the keyboard.
 */
function useKeyboardHeight(active: boolean) {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport || !active) return;
    const fit = () => {
      const { style } = document.documentElement;
      if (viewport.scale === 1 && window.innerHeight - viewport.height > 100) {
        style.setProperty('--app-height', `calc(${viewport.height}px - env(safe-area-inset-top))`);
        window.scrollTo(0, 0);
      } else {
        style.removeProperty('--app-height');
      }
    };
    viewport.addEventListener('resize', fit);
    return () => {
      viewport.removeEventListener('resize', fit);
      document.documentElement.style.removeProperty('--app-height');
    };
  }, [active]);
}

export default function App() {
  const route = useRoute();
  const progress = useProgress();
  const { attempts, account, sync, record } = progress;
  const lang = useLang();
  const installed = useInstall(lang).state === 'ready';
  const log = useMemo(() => attemptsIn(attempts, lang), [attempts, lang]);
  // Home and the next visit stay in the language of the lesson opened last.
  const opened = route.screen === 'lesson' ? route.lang : null;
  useEffect(() => {
    if (opened) chooseLang(opened);
  }, [opened]);
  // While offline the device's own word counts, so a signed-in learner can go on without a connection.
  const locked = account === null || sync === 'expired';
  useKeyboardHeight(route.screen === 'lesson' && !locked);

  const title = locked
    ? 'Masuk – AlgoStep'
    : route.screen === 'home'
      ? 'AlgoStep'
      : route.screen === 'account'
        ? 'Akun – AlgoStep'
        : `${LESSONS.find((l) => l.id === route.lessonId)!.title} · ${TIER_CONFIG[route.tier === 'ulasan' ? 'hard' : route.tier].label}${lang === 'js' ? '' : ` · ${LANGS[lang]}`} – AlgoStep`;
  useEffect(() => {
    document.title = title;
  }, [title]);

  // The address stays, so a link to a lesson opens that lesson after signing in.
  if (locked || route.screen === 'account') {
    return <AccountScreen progress={progress} invite={route.screen === 'account' ? route.invite : undefined} />;
  }
  if (route.screen === 'home') return <HomeScreen attempts={log} all={attempts} lang={lang} account={account} />;
  if (route.lang !== 'js' && !installed) return <LockedLesson lang={route.lang} lessonId={route.lessonId} />;
  return <LessonScreen route={route} attempts={log} onAttempt={record} />;
}
