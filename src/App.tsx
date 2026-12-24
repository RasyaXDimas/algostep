import { useEffect } from 'react';
import { AccountScreen } from '@/components/AccountScreen';
import { HomeScreen } from '@/components/HomeScreen';
import { LessonScreen } from '@/components/LessonScreen';
import { LESSONS } from '@/data/lessons';
import { useProgress } from '@/hooks/useProgress';
import { useRoute } from '@/hooks/useRoute';
import { TIER_CONFIG } from '@/types/curriculum';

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
  useKeyboardHeight(route.screen === 'lesson');

  const title =
    route.screen === 'home'
      ? 'AlgoStep'
      : route.screen === 'account'
        ? 'Akun – AlgoStep'
        : `${LESSONS.find((l) => l.id === route.lessonId)!.title} · ${TIER_CONFIG[route.tier === 'ulasan' ? 'hard' : route.tier].label} – AlgoStep`;
  useEffect(() => {
    document.title = title;
  }, [title]);

  if (route.screen === 'account') return <AccountScreen progress={progress} invite={route.invite} />;
  if (route.screen === 'home') return <HomeScreen attempts={attempts} account={account} expired={sync === 'expired'} />;
  return <LessonScreen route={route} attempts={attempts} onAttempt={record} />;
}
