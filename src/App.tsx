import { useEffect, useRef, useState } from 'react';
import { HomeScreen } from '@/components/HomeScreen';
import { LessonScreen } from '@/components/LessonScreen';
import { LESSONS } from '@/data/lessons';
import type { Attempt } from '@/engine/learner';
import { useRoute } from '@/hooks/useRoute';
import { addAttempt, ATTEMPTS_KEY, loadAttempts } from '@/store/attempts';
import { TIER_CONFIG } from '@/types/curriculum';

/** iOS keeps the layout viewport full height under the on-screen keyboard, so shrink the app by hand. */
function useKeyboardHeight() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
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
    return () => viewport.removeEventListener('resize', fit);
  }, []);
}

export default function App() {
  const route = useRoute();
  const [attempts, setAttempts] = useState(loadAttempts);
  const askedToPersist = useRef(false);
  useKeyboardHeight();

  const title =
    route.screen === 'home'
      ? 'AlgoStep'
      : `${LESSONS.find((l) => l.id === route.lessonId)!.title} · ${TIER_CONFIG[route.tier === 'ulasan' ? 'hard' : route.tier].label} – AlgoStep`;
  useEffect(() => {
    document.title = title;
  }, [title]);

  // Another tab finished a stage; without this, this tab would overwrite its result.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === ATTEMPTS_KEY) setAttempts(loadAttempts());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const record = (attempt: Attempt) => {
    setAttempts((saved) => addAttempt(saved, attempt));
    // Asked after real progress exists, not on load.
    if (!askedToPersist.current) {
      askedToPersist.current = true;
      void navigator.storage?.persist?.().catch(() => {});
    }
  };

  return route.screen === 'home' ? (
    <HomeScreen attempts={attempts} />
  ) : (
    <LessonScreen route={route} attempts={attempts} onAttempt={record} />
  );
}
