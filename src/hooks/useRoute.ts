import { useMemo, useSyncExternalStore } from 'react';
import { LESSONS, tiersOf } from '@/data/lessons';
import type { TierKey } from '@/types/curriculum';

export type Route =
  | { screen: 'home' }
  | {
      screen: 'account';
      /** Opened through a one-time link. */
      invite?: { username: string; token: string };
    }
  | {
      screen: 'lesson';
      lessonId: string;
      /** 'ulasan' = review link; the lesson screen swaps it for the right Hard problem. */
      tier: TierKey | 'ulasan';
      /** 'main' or a sibling id. Checked against the lesson once it is loaded. */
      problemId: string;
    };

export const ACCOUNT_HREF = '#/akun';
/** The part after # never reaches a server or its log. */
export const inviteHref = (username: string, token: string) => `#/undangan/${username}/${token}`;

export function parseRoute(hash: string): Route {
  if (hash === ACCOUNT_HREF) return { screen: 'account' };
  const link = /^#\/undangan\/([\w.-]+)\/(\w+)$/.exec(hash);
  if (link) return { screen: 'account', invite: { username: link[1], token: link[2] } };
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
