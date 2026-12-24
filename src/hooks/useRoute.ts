import { useMemo, useSyncExternalStore } from 'react';
import { LESSONS, tiersOf } from '@/data/lessons';
import type { TierKey } from '@/types/curriculum';

export type Route =
  | { screen: 'home' }
  | {
      screen: 'lesson';
      lessonId: string;
      /** 'ulasan' = review link; the lesson screen swaps it for the right Hard problem. */
      tier: TierKey | 'ulasan';
      /** 'main' or a sibling id. Checked against the lesson once it is loaded. */
      problemId: string;
    };

export function parseRoute(hash: string): Route {
  const [root, lessonId, tier, problemId, ...rest] = hash.split('/');
  const known =
    root === '#' &&
    rest.length === 0 &&
    LESSONS.some((l) => l.id === lessonId) &&
    (tier === 'ulasan' || tiersOf(lessonId).includes(tier as TierKey)) &&
    (problemId === undefined || (tier === 'hard' && problemId !== ''));
  return known ? { screen: 'lesson', lessonId, tier: tier as TierKey | 'ulasan', problemId: problemId ?? 'main' } : { screen: 'home' };
}

export function href(lessonId?: string, tier?: TierKey | 'ulasan', problemId = 'main'): string {
  if (!lessonId || !tier) return '#/';
  return `#/${lessonId}/${tier}${tier === 'hard' && problemId !== 'main' ? `/${problemId}` : ''}`;
}

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  return useMemo(() => parseRoute(hash), [hash]);
}
