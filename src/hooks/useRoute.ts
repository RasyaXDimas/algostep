import { useMemo, useSyncExternalStore } from 'react';
import { lessonIds, tiersOf } from '@/data/lessons';
import { LANGS, type Lang, type TierKey } from '@/types/curriculum';

export type Route =
  | { screen: 'home' }
  | {
      screen: 'account';
      /** Opened through a one-time link. */
      invite?: { username: string; token: string };
    }
  | {
      screen: 'lesson';
      /** `#/py/…` and `#/ts/…`; without it the address means JavaScript. */
      lang: Lang;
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
  const lang = (/^#\/(py|ts)\//.exec(hash)?.[1] ?? 'js') as Lang;
  const [root, lessonId, tier, problemId, ...rest] = (lang === 'js' ? hash : hash.replace(`/${lang}`, '')).split('/');
  const known =
    root === '#' &&
    rest.length === 0 &&
    lessonIds(lang).includes(lessonId) &&
    (tier === 'ulasan' || tiersOf(lessonId).includes(tier as TierKey)) &&
    (problemId === undefined || (tier === 'hard' && problemId !== ''));
  return known ? { screen: 'lesson', lang, lessonId, tier: tier as TierKey | 'ulasan', problemId: problemId ?? 'main' } : { screen: 'home' };
}

const LANG_KEY = 'algostep_lang';
/** Only used while storage is blocked. */
let unsaved: Lang = 'js';

/** The language of the open lesson, otherwise the one chosen last. */
export function currentLang(): Lang {
  const route = parseRoute(location.hash);
  if (route.screen === 'lesson') return route.lang;
  try {
    const saved = localStorage.getItem(LANG_KEY) ?? '';
    return saved in LANGS ? (saved as Lang) : 'js';
  } catch {
    return unsaved;
  }
}

export function chooseLang(lang: Lang): void {
  unsaved = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Remembered until the page closes.
  }
  window.dispatchEvent(new Event(LANG_KEY));
}

export function href(lessonId?: string, tier?: TierKey | 'ulasan', problemId = 'main', lang = currentLang()): string {
  if (!lessonId || !tier) return '#/';
  return `#/${lang === 'js' ? '' : `${lang}/`}${lessonId}/${tier}${tier === 'hard' && problemId !== 'main' ? `/${problemId}` : ''}`;
}

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  window.addEventListener(LANG_KEY, onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener(LANG_KEY, onChange);
  };
};

export const useLang = (): Lang => useSyncExternalStore(subscribe, currentLang);

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  return useMemo(() => parseRoute(hash), [hash]);
}
