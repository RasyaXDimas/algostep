// @vitest-environment jsdom
import { StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '@/App';
import type { Attempt } from '@/engine/learner';
import { ACCOUNT_HREF, inviteHref, parseRoute } from '@/hooks/useRoute';
import { applyTheme, THEME_KEY, toggleTheme } from '@/lib/theme';
import { ACCOUNT_KEY, ATTEMPTS_KEY, loadAttempts, loadDraft, logKey, saveAccount, saveAttempts, saveDraft } from '@/store/attempts';

const attempt = (at: number): Attempt => ({
  lessonId: 'sum-to-n', tier: 'easy', variant: 'main', kind: 'learn', passed: true, firstTry: 1, total: 1, help: false, at,
});
const times = (log: Attempt[] = []) => log.map((a) => a.at);

vi.mock('@/components/HomeScreen', () => ({
  HomeScreen: (p: { attempts: Attempt[]; account: string }) => (
    <p data-testid="home">{`${p.account} ${p.attempts.length}`}</p>
  ),
}));
let nextAt = 0;
vi.mock('@/components/LessonScreen', () => ({
  LessonScreen: (p: { onAttempt: (a: Attempt) => void }) => (
    <button type="button" onClick={() => p.onAttempt(attempt(nextAt))}>
      selesaikan
    </button>
  ),
}));

/** The HTTP table of the plan, in memory. `answer` replaces one kind of answer; `hold` delays every sync. */
let users: Map<string, string>;
/** One-time links: token to user name. */
let links: Map<string, string>;
let logs: Map<string, Attempt[]>;
let session: string | null;
let answer: Partial<Record<string, () => Promise<Response>>>;
let hold: Promise<void> | null;
let syncing: number;
let mostSyncing: number;
let sent: Array<{ path: string; username?: string; attempts?: Attempt[] }>;
const json = (status: number, body: unknown) => Response.json(body, { status });
const html = (status: number) => async () => new Response('<!doctype html><p>halo</p>', { status });

const fakeFetch = vi.fn(async (path: string, init: RequestInit): Promise<Response> => {
  const body = JSON.parse(init.body as string);
  sent.push({ path, username: body.username, attempts: body.attempts });
  const replaced = answer[path];
  if (replaced) return replaced();
  if (path === '/api/claim') {
    const username = links.get(body.token);
    if (!username) return json(410, { error: 'used' });
    if (body.password === 'sayang123') return json(422, { error: 'weak' });
    links.delete(body.token);
    users.set(username, body.password);
    session = username;
    return json(200, { username });
  }
  if (path === '/api/invite') {
    if (!session) return json(401, { error: 'signed_out' });
    const token = `abc${links.size}`;
    links.set(token, body.username);
    return json(200, { username: body.username, token, known: users.has(body.username) });
  }
  if (path === '/api/login') {
    if (users.get(body.username) !== body.password) return json(401, { error: 'wrong' });
    session = body.username;
    return json(200, { username: body.username });
  }
  if (path === '/api/logout') {
    session = null;
    return json(200, {});
  }
  if (path === '/api/me') return json(200, { username: session });
  if (session !== body.username) return json(401, { error: 'signed_out' });
  mostSyncing = Math.max(mostSyncing, ++syncing);
  await hold;
  syncing--;
  const log = logs.get(body.username) ?? [];
  log.push(...body.attempts.filter((a: Attempt) => !times(log).includes(a.at)));
  logs.set(body.username, log.sort((a, b) => a.at - b.at));
  return json(200, { attempts: log, admin: body.username === 'rasya' });
});

beforeEach(() => {
  vi.stubGlobal('fetch', fakeFetch);
  fakeFetch.mockClear();
  users = new Map([['rasya', 'rahasia-1'], ['budi', 'rahasia-2']]);
  links = new Map([['a1', 'sari']]);
  logs = new Map();
  session = null;
  answer = {};
  hold = null;
  syncing = 0;
  mostSyncing = 0;
  sent = [];
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  location.hash = '';
});

const open = (hash: string) => {
  location.hash = hash;
  return render(<StrictMode><App /></StrictMode>);
};
/** Opens the app on a device where this user signed in earlier. */
const openSignedIn = (name: string, log: Attempt[], hash = '#/') => {
  session = name;
  saveAccount(name);
  saveAttempts([]);
  saveAttempts(log, name);
  return open(hash);
};
const goTo = (hash: string) => act(async () => {
  location.hash = hash;
  window.dispatchEvent(new HashChangeEvent('hashchange'));
});
const fill = (name: string, password: string) => {
  fireEvent.change(screen.getByLabelText('Nama pengguna'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Kata sandi'), { target: { value: password } });
};
const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole('button', { name })));
const synced = () => waitFor(() => expect(syncing).toBe(0));

/** Only the form to sign in: nothing of the app, and no way around it. */
const expectLocked = (title = 'Masuk ke AlgoStep') => {
  expect(screen.getByRole('heading', { name: title })).toBeTruthy();
  expect(screen.queryByTestId('home')).toBeNull();
  expect(screen.queryByRole('button', { name: 'selesaikan' })).toBeNull();
  expect(screen.queryByRole('link')).toBeNull();
};

describe('without an account', () => {
  it('every address asks to sign in, and the server is only asked who this is', async () => {
    open('#/');
    for (const hash of ['#/', '#/sum-to-n/easy', '#/two-sum/hard/k-diff-pair', '#/two-sum/ulasan', '#/nope', ACCOUNT_HREF]) {
      await goTo(hash);
      expectLocked();
      expect(document.title).toBe('Masuk – AlgoStep');
    }
    await act(async () => {
      window.dispatchEvent(new Event('online'));
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(new Set(sent.map((r) => r.path))).toEqual(new Set(['/api/me']));
  });

  it('a device that signed in before stays signed in, also when the browser dropped the data of this site', async () => {
    session = 'rasya'; // the cookie outlives it
    logs.set('rasya', [attempt(1), attempt(2)]);
    open('#/sum-to-n/easy');
    expect(await screen.findByRole('button', { name: 'selesaikan' })).toBeTruthy();
    await waitFor(() => expect(times(loadAttempts('rasya'))).toEqual([1, 2]));
    expect(localStorage.getItem(ACCOUNT_KEY)).toBe('rasya');
    expect(sent.some((r) => r.path === '/api/login')).toBe(false);
  });

  it('signing out holds, also after opening the app again', async () => {
    openSignedIn('rasya', [], ACCOUNT_HREF);
    await synced();
    await press('Keluar');
    cleanup();
    open('#/');
    await act(async () => {});
    expectLocked();
  });

  it('a link to a lesson opens that lesson after signing in', async () => {
    open('#/sum-to-n/easy');
    fill('rasya', 'salah-semua');
    await press('Masuk');
    expectLocked();
    fill('rasya', 'rahasia-1');
    await press('Masuk');
    expect(screen.getByRole('button', { name: 'selesaikan' })).toBeTruthy();
    expect(location.hash).toBe('#/sum-to-n/easy');
  });

  it('says that progress from before is taken along', () => {
    saveAttempts([attempt(1)]);
    open('#/');
    expect(screen.getByText(/Progres di perangkat ini ikut pindah ke akunmu\.$/)).toBeTruthy();
  });
});

describe('signing in', () => {
  it('a one-time link asks for a password, moves the guest log into the account and goes home', async () => {
    saveAttempts([attempt(1), attempt(2)]);
    open(inviteHref('sari', 'a1'));
    expect(screen.getByRole('heading', { name: 'Halo, sari' })).toBeTruthy();
    const [name, password] = ['Nama pengguna', 'Kata sandi'].map((label) => screen.getByLabelText<HTMLInputElement>(label));
    expect([name.value, name.readOnly, password.autocomplete]).toEqual(['sari', true, 'new-password']);
    const send = async (typed: string) => {
      fireEvent.change(password, { target: { value: typed } });
      await press('Simpan dan masuk');
    };
    await send('sayang123');
    expect(screen.getByRole('alert').textContent).toBe('Kata sandi itu terlalu mudah ditebak. Pilih yang lain.');
    await send('panjang-sekali');
    await waitFor(() => expect(times(logs.get('sari'))).toEqual([1, 2]));
    expect(sent.find((r) => r.path === '/api/claim')!.username).toBeUndefined();
    expect(localStorage.getItem(ATTEMPTS_KEY)).toBe('[]');
    expect(times(loadAttempts('sari'))).toEqual([1, 2]);
    expect(localStorage.getItem(ACCOUNT_KEY)).toBe('sari');
    expect(location.hash).toBe('#/');
  });

  it('says when a link was used before', async () => {
    open(inviteHref('sari', 'b2'));
    fireEvent.change(screen.getByLabelText('Kata sandi'), { target: { value: 'panjang-sekali' } });
    await press('Simpan dan masuk');
    expect(screen.getByRole('alert').textContent).toBe('Link ini sudah dipakai atau sudah kedaluwarsa. Minta link baru, ya.');
    expect(localStorage.getItem(ACCOUNT_KEY)).toBeNull();
  });

  it('does not let a signed-in user use up a link for someone else', async () => {
    openSignedIn('rasya', [], inviteHref('sari', 'a1'));
    await synced();
    expect(screen.getByRole('heading', { name: 'Link ini untuk sari' })).toBeTruthy();
    expect(screen.queryByLabelText('Kata sandi')).toBeNull();
    expect(links.has('a1')).toBe(true);
  });

  it('two devices with progress end up with the same log', async () => {
    logs.set('rasya', [attempt(1), attempt(3)]);
    saveAttempts([attempt(2), attempt(3)]);
    open(ACCOUNT_HREF);
    fill('rasya', 'rahasia-1');
    await press('Masuk');
    await waitFor(() => expect(times(loadAttempts('rasya'))).toEqual([1, 2, 3]));
    expect(times(logs.get('rasya'))).toEqual([1, 2, 3]);
  });

  it('takes along progress that the browser refused to save', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    open('#/sum-to-n/easy');
    fill('rasya', 'rahasia-1');
    await press('Masuk');
    answer['/api/sync'] = html(502);
    for (nextAt of [100, 200]) await press('selesaikan');
    answer = {};
    session = null;
    await act(async () => void window.dispatchEvent(new Event('online')));
    expectLocked('Masuk lagi, ya');
    fill('rasya', 'rahasia-1');
    await press('Masuk');
    await waitFor(() => expect(times(logs.get('rasya'))).toEqual([100, 200]));
  });

  it.each([
    ['nearly full: the account gets it', 100, 'rasya'],
    ['full: the guest log stays', 0, null],
  ])('never leaves the log only in memory when storage is %s', async (_, free, owner) => {
    saveAttempts([attempt(1)]);
    localStorage.setItem('sisa', 'x'.repeat(free));
    for (let size = 2 ** 22; size >= 1; size /= 2) {
      try {
        localStorage.setItem(`isi${size}`, 'x'.repeat(size));
      } catch {
        // Does not fit; the next one is half as long.
      }
    }
    localStorage.removeItem('sisa');
    answer['/api/sync'] = html(502);
    open(ACCOUNT_HREF);
    fill('rasya', 'rahasia-1');
    await press('Masuk');
    expect(times(loadAttempts(owner))).toEqual([1]);
  });

  it('tells other tabs, also when the same user signs in again', async () => {
    const otherTab = document.body.appendChild(document.createElement('iframe')).contentWindow!;
    const heard = vi.fn();
    otherTab.addEventListener('storage', (e) => heard(e.key));
    saveAccount('rasya');
    open(ACCOUNT_HREF); // no session, so it asks for the password again
    await screen.findByRole('heading', { name: 'Masuk lagi, ya' });
    await waitFor(() => expect(heard).toHaveBeenCalledWith(ACCOUNT_KEY));
    heard.mockClear();
    fill('rasya', 'rahasia-1');
    await press('Masuk');
    await waitFor(() => expect(heard).toHaveBeenCalledWith(ACCOUNT_KEY));
    otherTab.frameElement!.remove();
  });

  it('says when the name or password is wrong, and keeps what was typed', async () => {
    open(ACCOUNT_HREF);
    fill('rasya', 'salah-semua');
    await press('Masuk');
    expect(screen.getByRole('alert').textContent).toBe('Nama pengguna atau kata sandi salah.');
    expect((screen.getByLabelText('Nama pengguna') as HTMLInputElement).value).toBe('rasya');
    expect(localStorage.getItem(ACCOUNT_KEY)).toBeNull();
  });

  it.each([
    ['no connection', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['HTML with 404', html(404)],
    ['HTML with 502', html(502)],
    ['HTML with 200', html(200)],
    ['a server error', async () => json(500, { error: 'server' })],
  ])('says the server cannot be reached: %s', async (_, reply) => {
    answer['/api/login'] = reply;
    saveAttempts([attempt(1)]);
    open(ACCOUNT_HREF);
    fill('rasya', 'rahasia-1');
    await press('Masuk');
    expect(screen.getByRole('alert').textContent).toBe('Server tidak bisa dihubungi. Periksa koneksi internetmu, lalu coba lagi.');
    expect(times(loadAttempts())).toEqual([1]);
  });

  it.each([
    [400, 'Ada isian yang belum sesuai. Periksa lagi, ya.'],
    [429, 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.'],
  ])('explains a %i', async (status, sentence) => {
    answer['/api/login'] = async () => json(status, { error: 'x' });
    open(ACCOUNT_HREF);
    fill('rasya', 'rahasia-1');
    await press('Masuk');
    expect(screen.getByRole('alert').textContent).toBe(sentence);
  });

  it('sends once while busy', async () => {
    let reply = (_: Response) => {};
    answer['/api/login'] = () => new Promise((resolve) => (reply = resolve));
    open(ACCOUNT_HREF);
    fill('rasya', 'rahasia-1');
    await press('Masuk');
    await press('Sebentar…');
    expect(sent.filter((r) => r.path === '/api/login')).toHaveLength(1);
    await act(async () => reply(json(401, { error: 'wrong' })));
    expect(screen.getByRole('button', { name: 'Masuk' })).toBeTruthy();
  });

  it('shows and hides the password without sending the form', async () => {
    open(ACCOUNT_HREF);
    const field = screen.getByLabelText('Kata sandi');
    expect(field.getAttribute('type')).toBe('password');
    await press('Lihat kata sandi');
    expect(field.getAttribute('type')).toBe('text');
    await press('Sembunyikan kata sandi');
    expect(field.getAttribute('type')).toBe('password');
    expect(sent.some((r) => r.path === '/api/login')).toBe(false);
  });
});

describe('a signed-in device', () => {
  it('gets what another device added, ignoring entries it cannot read', async () => {
    logs.set('rasya', [attempt(1), { ...attempt(2), tier: 'nope' as 'easy' }, attempt(3)]);
    openSignedIn('rasya', [attempt(1)]);
    await waitFor(() => expect(screen.getByTestId('home').textContent).toBe('rasya 2'));
    expect(times(loadAttempts('rasya'))).toEqual([1, 3]);
  });

  it('sends a stage finished during a sync in a second request', async () => {
    let release = () => {};
    hold = new Promise((resolve) => (release = resolve));
    openSignedIn('rasya', [attempt(1)], '#/sum-to-n/easy');
    nextAt = 7;
    await press('selesaikan');
    expect(times(loadAttempts('rasya'))).toEqual([1, 7]);
    expect(sent.map((r) => times(r.attempts))).toEqual([[1]]);
    logs.set('rasya', [attempt(4)]);
    await act(async () => release());
    await waitFor(() => expect(times(logs.get('rasya'))).toEqual([1, 4, 7]));
    expect(times(loadAttempts('rasya'))).toEqual([1, 4, 7]);
    expect(mostSyncing).toBe(1);
  });

  it('opens without a connection', async () => {
    answer['/api/sync'] = () => Promise.reject(new TypeError('Failed to fetch'));
    openSignedIn('rasya', [attempt(1)]);
    await act(async () => {});
    expect(screen.getByTestId('home').textContent).toBe('rasya 1');
  });

  it('keeps progress while offline and sends it when the connection is back', async () => {
    answer['/api/sync'] = html(502);
    openSignedIn('rasya', [attempt(1)], ACCOUNT_HREF);
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toMatch(/^Belum tersambung/));
    answer = {};
    await act(async () => void window.dispatchEvent(new Event('online')));
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toBe('Semua progres tersimpan di akunmu.'));
    expect(times(logs.get('rasya'))).toEqual([1]);
  });

  it('does not claim that everything is saved when the server leaves entries out', async () => {
    answer['/api/sync'] = async () => json(200, { attempts: [] });
    openSignedIn('rasya', [attempt(1)], ACCOUNT_HREF);
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toMatch(/^Belum tersambung/));
    await press('Keluar'); // but nobody gets stuck in the account because of it
    expect(localStorage.getItem(ACCOUNT_KEY)).toBeNull();
  });

  it('gives nothing to someone else who signs in after the session has ended', async () => {
    saveAccount('rasya');
    saveAttempts([attempt(1)], 'rasya');
    open(ACCOUNT_HREF);
    await screen.findByRole('heading', { name: 'Masuk lagi, ya' });
    fill('budi', 'rahasia-2');
    await press('Masuk');
    await waitFor(() => expect(logs.get('budi')).toEqual([]));
    expect(times(loadAttempts('rasya'))).toEqual([1]);
  });

  it('asks to sign in again when the session has ended, and keeps the log', async () => {
    openSignedIn('rasya', [attempt(1)], '#/sum-to-n/easy');
    await synced();
    session = null;
    nextAt = 2;
    await press('selesaikan');
    expectLocked('Masuk lagi, ya');
    expect((screen.getByLabelText('Nama pengguna') as HTMLInputElement).value).toBe('rasya');
    expect(times(loadAttempts('rasya'))).toEqual([1, 2]);

    const before = sent.length;
    await act(async () => void window.dispatchEvent(new Event('online')));
    expect(sent).toHaveLength(before);

    fireEvent.change(screen.getByLabelText('Kata sandi'), { target: { value: 'rahasia-1' } });
    await press('Masuk');
    await waitFor(() => expect(times(logs.get('rasya'))).toEqual([1, 2]));
    expect(screen.getByRole('button', { name: 'selesaikan' })).toBeTruthy();
  });

  it('follows another tab that signs out', async () => {
    openSignedIn('rasya', [attempt(1)]);
    await synced();
    saveAccount(null);
    await act(async () => void window.dispatchEvent(new StorageEvent('storage', { key: ACCOUNT_KEY })));
    expectLocked();
  });
});

describe('adding accounts', () => {
  const field = () => screen.getByLabelText('Nama pengguna baru');
  const make = async (name: string) => {
    fireEvent.change(field(), { target: { value: name } });
    await press('Buat link');
  };

  it('gives an admin a link to pass on', async () => {
    openSignedIn('rasya', [], ACCOUNT_HREF);
    await waitFor(() => expect(field()).toBeTruthy());
    await make('sinta');
    const link = screen.getByLabelText<HTMLInputElement>('Link untuk sinta').value;
    expect(parseRoute(new URL(link).hash)).toEqual({ screen: 'account', invite: { username: 'sinta', token: 'abc1' } });
    expect(screen.getByText(/^Akun sinta siap\./)).toBeTruthy();
    await make('budi');
    expect(screen.getByText(/^Link untuk mengganti kata sandi budi\./)).toBeTruthy();
    expect(screen.queryByLabelText('Link untuk sinta')).toBeNull();

    answer['/api/invite'] = async () => json(409, { error: 'admin' });
    await make('rasya');
    expect(screen.getByRole('alert').textContent).toBe('Itu akun admin. Kata sandinya hanya bisa diganti dari server.');
    answer = {};
    session = null;
    await make('sinta');
    expect(screen.getByRole('heading', { name: 'Masuk lagi, ya' })).toBeTruthy();
  });

  it('is not there for others', async () => {
    openSignedIn('budi', [], ACCOUNT_HREF);
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toBe('Semua progres tersimpan di akunmu.'));
    expect(screen.queryByLabelText('Nama pengguna baru')).toBeNull();
  });
});

describe('signing out', () => {
  it('empties the device, and the next user gets none of it', async () => {
    openSignedIn('rasya', [attempt(1)], ACCOUNT_HREF);
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toBe('Semua progres tersimpan di akunmu.'));
    expect(screen.getByRole('heading', { name: 'rasya' })).toBeTruthy();
    await press('Keluar');
    expect(localStorage.getItem(ACCOUNT_KEY)).toBeNull();
    expect(loadAttempts()).toEqual([]);
    expect(times(loadAttempts('rasya'))).toEqual([1]);

    fill('budi', 'rahasia-2');
    await press('Masuk');
    await waitFor(() => expect(logs.get('budi')).toEqual([]));
    expect(loadAttempts('budi')).toEqual([]);
    expect(times(logs.get('rasya'))).toEqual([1]);
  });

  it('drops a sync answer that arrives after signing out', async () => {
    let release = () => {};
    logs.set('rasya', [attempt(9)]);
    openSignedIn('rasya', [attempt(1)], ACCOUNT_HREF);
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toBe('Semua progres tersimpan di akunmu.'));
    answer['/api/sync'] = () => new Promise((resolve) => (release = () => resolve(json(200, { attempts: [attempt(50)] }))));
    await act(async () => void window.dispatchEvent(new Event('online')));
    const late = release;
    answer = {};
    await press('Keluar');
    await act(async () => late());
    expect(loadAttempts()).toEqual([]);
    expect(times(loadAttempts('rasya'))).toEqual([1, 9]);
    await goTo('#/');
    expectLocked();
  });

  it('first sends what the server still misses', async () => {
    answer['/api/sync'] = html(502);
    openSignedIn('rasya', [attempt(1)], '#/sum-to-n/easy');
    nextAt = 7;
    await press('selesaikan');
    await goTo(ACCOUNT_HREF);
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toMatch(/^Belum tersambung/));
    answer = {};
    await press('Keluar');
    expect(times(logs.get('rasya'))).toEqual([1, 7]);
    expect(localStorage.getItem(ACCOUNT_KEY)).toBeNull();
  });

  it('does not call it saved when another window finished a stage without a connection', async () => {
    openSignedIn('rasya', [attempt(1)], ACCOUNT_HREF);
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toBe('Semua progres tersimpan di akunmu.'));
    answer['/api/sync'] = html(502);
    saveAttempts([attempt(1), attempt(2)], 'rasya');
    await act(async () => void window.dispatchEvent(new StorageEvent('storage', { key: logKey('rasya') })));
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toMatch(/^Belum tersambung/));
    answer = {};
    await press('Keluar');
    expect(times(logs.get('rasya'))).toEqual([1, 2]);
  });

  it('stays signed in while the server misses something', async () => {
    answer['/api/sync'] = html(502);
    openSignedIn('rasya', [attempt(1)], ACCOUNT_HREF);
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toMatch(/^Belum tersambung/));
    await press('Keluar');
    expect(screen.getByRole('alert').textContent).toBe('Belum bisa keluar. Periksa koneksi internetmu, lalu coba lagi.');
    expect(sent.some((r) => r.path === '/api/logout')).toBe(false);

    answer = {};
    session = null; // as after a password reset
    await press('Keluar');
    expect(screen.getByRole('heading', { name: 'Masuk lagi, ya' })).toBeTruthy();
    expect(localStorage.getItem(ACCOUNT_KEY)).toBe('rasya');
    expect(times(loadAttempts('rasya'))).toEqual([1]);
  });

  it('keeps Hard drafts apart, and an account takes over those of the guest', async () => {
    saveAccount('rasya');
    saveDraft('sum-to-n', { code: 'lama' });
    saveDraft('find-max', { code: 'lama' });
    saveAccount(null);
    saveDraft('sum-to-n', { code: 'baru' });
    saveDraft('find-max', { help: true });
    const signIn = async (name: string, password: string) => {
      await goTo(ACCOUNT_HREF);
      fill(name, password);
      await press('Masuk');
      await synced();
      await goTo(ACCOUNT_HREF);
    };
    const mine = () => [loadDraft('sum-to-n'), loadDraft('find-max')];
    const none = Array(2).fill({ code: null, help: false });
    const rasyas = [{ code: 'baru', help: false }, { code: 'lama', help: true }];

    open(ACCOUNT_HREF);
    await signIn('rasya', 'rahasia-1');
    expect(mine()).toEqual(rasyas);
    await press('Keluar');
    expect(mine()).toEqual(none);
    await signIn('budi', 'rahasia-2');
    expect(mine()).toEqual(none);
    await press('Keluar');
    await signIn('rasya', 'rahasia-1');
    expect(mine()).toEqual(rasyas);
  });

  it('stays signed in when the server cannot be reached', async () => {
    openSignedIn('rasya', [attempt(1)], ACCOUNT_HREF);
    await waitFor(() => expect(screen.getAllByRole('status')[0].textContent).toBe('Semua progres tersimpan di akunmu.'));
    answer['/api/logout'] = html(502);
    await press('Keluar');
    expect(screen.getByRole('alert').textContent).toBe('Belum bisa keluar. Periksa koneksi internetmu, lalu coba lagi.');
    expect(localStorage.getItem(ACCOUNT_KEY)).toBe('rasya');
  });
});

test('parseRoute knows the account page', () => {
  expect(parseRoute('#/akun')).toEqual({ screen: 'account' });
  expect(parseRoute('#/akun/x')).toEqual({ screen: 'home' });
  expect(parseRoute('#/undangan/a.b-c/0f')).toEqual({ screen: 'account', invite: { username: 'a.b-c', token: '0f' } });
  for (const cut of ['#/undangan', '#/undangan/sari', '#/undangan/sari/', '#/undangan/sari/0f/x']) expect(parseRoute(cut)).toEqual({ screen: 'home' });
});

describe('theme', () => {
  const device = (dark: boolean) => vi.stubGlobal('matchMedia', () => ({ matches: dark }));
  const isDark = () => document.documentElement.classList.contains('dark');

  it.each([false, true])('stores a choice against the device and forgets it when toggled back (device dark: %s)', (dark) => {
    device(dark);
    document.head.innerHTML = '<meta name="theme-color" content="#ffffff" /><meta name="theme-color" content="#0a0a0a" />';
    const colors = () => [...document.querySelectorAll('meta')].map((m) => m.content);
    applyTheme();
    expect(isDark()).toBe(dark);
    toggleTheme();
    expect(isDark()).toBe(!dark);
    expect(localStorage.getItem(THEME_KEY)).toBe(dark ? 'light' : 'dark');
    expect(colors()).toEqual(Array(2).fill(dark ? '#ffffff' : '#0a0a0a'));
    applyTheme();
    expect(isDark()).toBe(!dark);
    toggleTheme();
    expect(isDark()).toBe(dark);
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
    expect(colors()).toEqual(Array(2).fill(dark ? '#0a0a0a' : '#ffffff'));
  });

  it('follows the device on a junk value, and works without matchMedia', () => {
    localStorage.setItem(THEME_KEY, 'ungu');
    device(true);
    applyTheme();
    expect(isDark()).toBe(true);
    vi.stubGlobal('matchMedia', undefined);
    applyTheme();
    expect(isDark()).toBe(false);
  });
});
