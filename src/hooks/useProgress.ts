import { useEffect, useRef, useState } from 'react';
import type { Attempt } from '@/engine/learner';
import {
  ACCOUNT_KEY, addAttempt, isAttempt, loadAccount, loadAttempts, logKey, mergeAttempts, moveDraftsTo, saveAccount, saveAttempts,
} from '@/store/attempts';

/** expired = the server wants the password again; nothing is sent until then. */
export type SyncState = 'idle' | 'busy' | 'ok' | 'offline' | 'expired';

export interface Progress {
  attempts: Attempt[];
  account: string | null;
  sync: SyncState;
  /** May make links for other people. The server says so at every sync, and checks it itself. */
  admin: boolean;
  record: (attempt: Attempt) => void;
  /** 'claim' = with a one-time link. Resolves to null when done; otherwise to the sentence to show. */
  signIn: (path: 'login' | 'claim', body: { username?: string; token?: string; password: string }) => Promise<string | null>;
  /** A one-time link for someone new, or for someone who forgot the password. */
  invite: (username: string) => Promise<{ problem: string } | { username: string; token: string; known: boolean }>;
  signOut: () => Promise<string | null>;
}

type State = Pick<Progress, 'attempts' | 'account' | 'sync' | 'admin'>;

const REFUSED: Record<number, string> = {
  400: 'Ada isian yang belum sesuai. Periksa lagi, ya.',
  401: 'Nama pengguna atau kata sandi salah.',
  409: 'Itu akun admin. Kata sandinya hanya bisa diganti dari server.',
  410: 'Link ini sudah dipakai atau sudah kedaluwarsa. Minta link baru, ya.',
  422: 'Kata sandi itu terlalu mudah ditebak. Pilih yang lain.',
  429: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.',
  503: 'Tempat untuk akun baru sudah penuh.',
};
const refusal = (status: number) => REFUSED[status] ?? 'Server tidak bisa dihubungi. Periksa koneksi internetmu, lalu coba lagi.';

/** Status 0 = no usable answer: offline, too slow, or a web page instead of JSON. */
async function post(path: string, body: object): Promise<{ status: number; data: Record<string, unknown> | null }> {
  try {
    const answer = await fetch(`/api/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
    return { status: answer.status, data: await answer.json() };
  } catch {
    return { status: 0, data: null };
  }
}

function load(): State {
  const account = loadAccount();
  return { account, attempts: loadAttempts(account), sync: 'idle', admin: false };
}

/** The log of the signed-in user. It always lives on this device, and is exchanged with the server. */
export function useProgress(): Progress {
  const [state, setState] = useState(load);
  // The latest state, for code that runs after an await or from a listener.
  const now = useRef(state);
  const show = (patch: Partial<State>) => setState((now.current = { ...now.current, ...patch }));

  /** The sync on its way. Replaced or cleared when the user changes, which makes its answer void. */
  const run = useRef<{ again: boolean } | null>(null);
  const askedToPersist = useRef(false);

  const syncNow = async () => {
    if (run.current) {
      run.current.again = true;
      return;
    }
    const { account } = now.current;
    if (!account || now.current.sync === 'expired') return;
    const me = { again: true };
    run.current = me;
    show({ sync: 'busy' });
    let sync: SyncState = 'busy';
    while (me.again && sync !== 'expired') {
      me.again = false;
      // ponytail: sends the whole log each time; the server refuses more than 2 MB, about 9000 stages. Send only new entries by then.
      const { status, data } = await post('sync', { username: account, attempts: now.current.attempts });
      if (run.current !== me) return;
      if (status === 200 && Array.isArray(data?.attempts)) {
        const { attempts } = now.current;
        // Server first, so entries with the same time end up in the same order on every device.
        const stored = data.attempts.filter(isAttempt);
        const merged = mergeAttempts(stored, attempts);
        if (merged.length > attempts.length) {
          saveAttempts(merged, account);
          show({ attempts: merged });
        }
        show({ admin: data.admin === true });
        // Not saved there: an entry dated in the future because this clock is wrong, or one more than the server keeps.
        sync = merged.length > stored.length ? 'offline' : 'ok';
      } else {
        sync = status === 401 ? 'expired' : 'offline';
      }
    }
    run.current = null;
    show({ sync });
  };

  const switchTo = (next: State) => {
    run.current = null;
    show(next);
    void syncNow();
  };

  useEffect(() => {
    // Another tab finished a stage, signed in or signed out; without this, this tab would overwrite its result.
    const onStorage = (e: StorageEvent) => {
      if (e.key === ACCOUNT_KEY) switchTo(load());
      else if (e.key === logKey(now.current.account)) {
        show({ attempts: loadAttempts(now.current.account) });
        void syncNow(); // "saved" was about the old log, and the other tab may not reach the server
      }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') void syncNow();
    };
    if (now.current.account) void syncNow();
    else void resume();
    window.addEventListener('storage', onStorage);
    window.addEventListener('online', syncNow);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('online', syncNow);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const record = (attempt: Attempt) => {
    const { attempts, account } = now.current;
    show({ attempts: addAttempt(attempts, attempt, account) });
    void syncNow();
    // Asked after real progress exists, not on load.
    if (!askedToPersist.current) {
      askedToPersist.current = true;
      void navigator.storage?.persist?.().catch(() => {});
    }
  };

  /** From here on this device belongs to the account. */
  const enter = (account: string) => {
    const guest = loadAttempts();
    // What is on screen may be missing in a full or blocked storage. Someone else's log stays with its owner.
    const shown = [null, account].includes(now.current.account) ? now.current.attempts : [];
    const attempts = mergeAttempts(mergeAttempts(loadAttempts(account), guest), shown);
    saveAttempts([]); // first, for the space; not removed: a missing guest log would import v1 again
    if (!saveAttempts(attempts, account)) saveAttempts(guest);
    moveDraftsTo(account);
    saveAccount(null); // writing the same name again would tell the other tabs nothing
    saveAccount(account);
    switchTo({ account, attempts, sync: 'idle', admin: false });
  };

  /** The cookie can outlive the data of this site; whoever did not sign out should not have to sign in again. */
  const resume = async () => {
    const { data } = await post('me', {});
    if (typeof data?.username === 'string' && !now.current.account) enter(data.username);
  };

  const signIn: Progress['signIn'] = async (path, body) => {
    const { status, data } = await post(path, body);
    if (status !== 200 || typeof data?.username !== 'string') return refusal(status);
    enter(data.username);
    return null;
  };

  const invite: Progress['invite'] = async (username) => {
    const { status, data } = await post('invite', { username });
    if (status === 401) show({ sync: 'expired' });
    if (status !== 200 || typeof data?.username !== 'string' || typeof data.token !== 'string') return { problem: refusal(status) };
    return { username: data.username, token: data.token, known: data.known === true };
  };

  const signOut = async () => {
    const { account, attempts, sync } = now.current;
    run.current = null;
    // The page promises that the progress is safe in the account, so nothing may be left behind here.
    const last = sync === 'ok' ? 200 : (await post('sync', { username: account, attempts })).status;
    if (last !== 200 || (await post('logout', {})).status !== 200) {
      show({ sync: last === 401 ? 'expired' : 'offline' });
      return 'Belum bisa keluar. Periksa koneksi internetmu, lalu coba lagi.';
    }
    saveAccount(null);
    switchTo(load());
    return null;
  };

  return { ...state, record, signIn, invite, signOut };
}
