import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { TIER_ORDER } from '../../src/types/curriculum.ts';
import { createApi, createInvite, visitorOf } from '../api.mts';

vi.setConfig({ testTimeout: 60_000 }); // hashing is slow on purpose

const PASSWORD = 'kata sandi rahasia';
let folder: string;
let dbPath: string;
let server: Server;
let base: string;

beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), 'algostep-'));
  dbPath = join(folder, 'test.db');
  server = createApi(dbPath);
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

const close = () => new Promise((done) => server.close(done));

afterEach(async () => {
  vi.useRealTimers();
  await close();
  rmSync(folder, { recursive: true, force: true });
});

async function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  const res = await fetch(`${base}/api/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  expect(res.headers.get('cache-control')).toBe('no-store');
  expect(res.headers.get('access-control-allow-origin')).toBeNull();
  const setCookie = res.headers.get('set-cookie') ?? '';
  const answer = (await res.json()) as { attempts: unknown[] };
  return { status: res.status, body: answer, setCookie, cookie: setCookie.split(';')[0]! };
}

const claim = (token: unknown, password: unknown = PASSWORD) => post('claim', { token, password });
/** A new user, through a one-time link. */
const signUp = (username: string, password = PASSWORD) => claim(createInvite(dbPath, username, false), password);
const signIn = (username: string, password = PASSWORD, address = '10.0.0.1') =>
  post('login', { username, password }, { 'x-real-ip': address });
const sync = (cookie: string, username: string, attempts: unknown) => post('sync', { username, attempts }, { cookie });

const attempt = (at: number, more: object = {}) => ({
  lessonId: 'sum-to-n', tier: 'easy', variant: 'main', kind: 'learn', passed: true, firstTry: 3, total: 4, help: false, at, ...more,
});

it('opens a link once, with a safe cookie', async () => {
  const token = createInvite(dbPath, ' Rani ', false);
  expect(token).toMatch(/^[0-9a-f]{64}$/);
  expect(await signIn('rani')).toMatchObject({ status: 401, body: { error: 'wrong' } }); // no password yet
  const made = await claim(token);
  expect(made).toMatchObject({ status: 200, body: { username: 'rani' } });
  expect(made.setCookie).toMatch(/^__Host-algostep=[\w-]{43}; /);
  for (const part of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/', 'Max-Age=31536000']) {
    expect(made.setCookie.split('; ')).toContain(part);
  }
  expect(await claim(token, 'kata sandi lain')).toMatchObject({ status: 410, body: { error: 'used' }, setCookie: '' });
  expect((await signIn('rani')).status).toBe(200);
});

it('lets only one of two people use the same link', async () => {
  const token = createInvite(dbPath, 'rani', false);
  const answers = await Promise.all([claim(token, 'kata sandi satu'), claim(token, 'kata sandi dua'), claim(token, 'kata sandi tiga')]);
  expect(answers.map((a) => a.status).sort()).toEqual([200, 410, 410]);
});

it('refuses links that are wrong, old or replaced', async () => {
  for (const token of ['', 'x', null, undefined, 7, {}, { toString: 1 }, 'a'.repeat(64)]) {
    expect(await claim(token)).toMatchObject({ status: 410, body: { error: 'used' }, setCookie: '' });
  }
  const first = createInvite(dbPath, 'rani', false);
  const second = createInvite(dbPath, 'rani', false);
  expect((await claim(first)).status).toBe(410);
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  expect((await claim(second)).status).toBe(410);
});

it('gives links to admins only, and never for another admin', async () => {
  const boss = await claim(createInvite(dbPath, 'rasya', true));
  const invite = (username: unknown, cookie = boss.cookie) => post('invite', { username }, { cookie });
  const link = await invite(' Budi ');
  expect(link).toMatchObject({ status: 200, body: { username: 'budi', known: false } });
  const { cookie } = await claim((link.body as unknown as { token: string }).token);
  expect((await sync(cookie, 'budi', [])).body).toEqual({ attempts: [], admin: false });
  expect((await sync(boss.cookie, 'rasya', [])).body).toEqual({ attempts: [], admin: true });

  expect(await invite('rani', cookie)).toMatchObject({ status: 403, body: { error: 'forbidden' } });
  expect(await invite('rani', '')).toMatchObject({ status: 401, body: { error: 'signed_out' } });
  expect(await invite('dua kata')).toMatchObject({ status: 400, body: { error: 'invalid' } });
  createInvite(dbPath, 'wakil', true);
  for (const name of ['wakil', 'rasya']) expect(await invite(name)).toMatchObject({ status: 409, body: { error: 'admin' } });
  expect(inDatabase((db) => db.prepare('SELECT username FROM users ORDER BY id').all().map((u) => u.username))).toEqual(['rasya', 'budi', 'wakil']);
});

it('drops the links an intruder made when the admin gets a new password', async () => {
  const boss = await claim(createInvite(dbPath, 'rasya', true));
  const stolen = (await post('invite', { username: 'rani' }, { cookie: boss.cookie })).body as unknown as { token: string };
  const other = createInvite(dbPath, 'wakil', true); // made on the server itself, so not by the intruder
  await claim(createInvite(dbPath, 'rasya', true), 'kata sandi baru');
  expect(await claim(stolen.token)).toMatchObject({ status: 410, body: { error: 'used' } });
  expect((await claim(other)).status).toBe(200);
});

it('replaces a forgotten password only when the new link is used', async () => {
  const boss = await claim(createInvite(dbPath, 'rasya', true));
  const old = await signUp('rani');
  await sync(old.cookie, 'rani', [attempt(1)]);
  const link = await post('invite', { username: 'rani' }, { cookie: boss.cookie });
  expect(link).toMatchObject({ status: 200, body: { known: true } });
  expect((await signIn('rani')).status).toBe(200);
  expect((await sync(old.cookie, 'rani', [])).status).toBe(200);

  // Someone who knows the old password keeps signing in while it changes.
  const [renewed, late] = await Promise.all([
    claim((link.body as unknown as { token: string }).token, 'kata sandi baru'),
    new Promise((go) => setTimeout(go, 20)).then(() => signIn('rani', PASSWORD, '10.0.0.7')),
  ]);
  expect(renewed.status).toBe(200);
  expect(late.status).toBe(401);
  expect((await sync(old.cookie, 'rani', [])).status).toBe(401);
  expect((await signIn('rani')).status).toBe(401);
  expect((await sync((await signIn('rani', 'kata sandi baru')).cookie, 'rani', [])).body.attempts).toEqual([attempt(1)]);
  expect((await sync(boss.cookie, 'rasya', [])).status).toBe(200);
});

it('logs in only with the right password', async () => {
  await signUp('rani');
  expect(await signIn('rani', 'salah semua')).toMatchObject({ status: 401, body: { error: 'wrong' }, setCookie: '' });
  expect(await signIn('rani', `${PASSWORD} `)).toMatchObject({ status: 401, body: { error: 'wrong' } });
  expect(await signIn('siapa')).toMatchObject({ status: 401, body: { error: 'wrong' } });
  expect(await signIn('Rani')).toMatchObject({ status: 200, body: { username: 'rani' } });
});

it('refuses bad names and passwords', async () => {
  for (const body of [
    { username: 'ab', password: PASSWORD },
    { username: '-abc', password: PASSWORD },
    { username: 'a'.repeat(21), password: PASSWORD },
    { username: 'dua kata', password: PASSWORD },
    { username: null, password: PASSWORD },
    { username: 'rani', password: '1234567' },
    { username: 'rani', password: 'x'.repeat(201) },
    { username: 'rani', password: 12345678 },
    {}, [], null, 'null', '{"username":', '',
  ]) {
    expect(await post('login', body), JSON.stringify(body)).toMatchObject({ status: 400, body: { error: 'invalid' } });
  }
  const token = createInvite(dbPath, 'rani', false);
  for (const password of ['1234567', 'x'.repeat(201), 12345678, null, {}]) {
    expect(await claim(token, password)).toMatchObject({ status: 400, body: { error: 'invalid' } });
  }
  expect(() => createInvite(dbPath, 'dua kata', true)).toThrow('invalid');
  expect((await claim(token)).status).toBe(200); // a refused password does not use up the link
});

it('stores the union of two devices, in time order and without doubles', async () => {
  const phone = (await signUp('rani')).cookie;
  const laptop = (await signIn('rani')).cookie;
  const both = attempt(200);
  const v1Import = attempt(0, { firstTry: 66.7, total: 100 });
  expect((await sync(phone, 'rani', [both, attempt(300)])).body.attempts).toEqual([both, attempt(300)]);

  const sameTime = attempt(300, { tier: 'medium' });
  const union = [v1Import, attempt(100), both, attempt(300), sameTime];
  const answer = await sync(laptop, 'Rani', [sameTime, attempt(100), both, v1Import]);
  expect(answer).toMatchObject({ status: 200, body: { attempts: union } });
  expect((await sync(laptop, 'rani', union)).body.attempts).toEqual(union);
  expect((await sync(phone, 'rani', [])).body.attempts).toEqual(union);

  const other = (await signUp('budi')).cookie;
  expect((await sync(other, 'budi', [])).body.attempts).toEqual([]);
});

it('accepts every stage of the app and drops malformed entries', async () => {
  const { cookie } = await signUp('rani');
  const good = TIER_ORDER.map((tier, i) => attempt(i, { tier }));
  const bad = [
    null, 7, 'x', [], {},
    attempt(50, { lessonId: 'x'.repeat(41) }), attempt(50, { lessonId: 1 }), attempt(50, { variant: 'x'.repeat(41) }),
    attempt(50, { lessonId: '' }), attempt(50, { lessonId: '<b>' }), attempt(50, { variant: 'a b' }), attempt(50, { variant: 'a\n' }),
    attempt(50, { tier: 'toString' }), attempt(50, { kind: 'x' }), attempt(50, { passed: 1 }), attempt(50, { help: 'no' }),
    attempt(50, { firstTry: 5 }), attempt(50, { firstTry: -1 }), attempt(50, { total: 1001 }), attempt(50, { total: '4' }),
    attempt(50, { lang: 'rb' }), attempt(50, { lang: 'js' }), attempt(-1), attempt(1.5), attempt(Date.now() + 2 * 24 * 60 * 60 * 1000), attempt(50, { at: '50' }),
  ];
  const extra = attempt(60, { note: 'not a known field' });
  const answer = await sync(cookie, 'rani', [...bad, ...good, extra]);
  expect(answer).toMatchObject({ status: 200, body: { attempts: [...good, attempt(60)] } });
  expect(answer.body.attempts.at(-1)).toEqual(attempt(60));
  // Python and TypeScript say so; JavaScript is an entry without a language.
  const python = attempt(70, { lang: 'py' });
  expect((await sync(cookie, 'rani', [python])).body.attempts.at(-1)).toEqual(python);
  expect(await sync(cookie, 'rani', 'x')).toMatchObject({ status: 400, body: { error: 'invalid' } });
});

it('syncs only for the owner of the session', async () => {
  const { cookie } = await signUp('rani');
  await signUp('budi');
  const refused = { status: 401, body: { error: 'signed_out' } };
  expect(await sync('', 'rani', [attempt(1)])).toMatchObject(refused);
  expect(await sync(`__Host-algostep=${'a'.repeat(43)}`, 'rani', [attempt(1)])).toMatchObject(refused);
  expect(await sync(cookie, 'budi', [attempt(1)])).toMatchObject(refused);
  expect((await sync(cookie, 'rani', [])).body.attempts).toEqual([]);
  const budi = await signIn('budi');
  expect((await sync(budi.cookie, 'budi', [])).body.attempts).toEqual([]);

  const out = await post('logout', {}, { cookie });
  expect(out).toMatchObject({ status: 200, body: {} });
  expect(out.setCookie).toMatch(/^__Host-algostep=; .*Max-Age=0/);
  expect(await sync(cookie, 'rani', [])).toMatchObject(refused);
});

it('keeps a device signed in while it is used, and ends the session after a year without use', async () => {
  const { cookie } = await signUp('rani');
  const start = Date.now();
  const after = (days: number) => vi.useFakeTimers({ toFake: ['Date'], now: start + days * 24 * 60 * 60 * 1000 });
  after(20);
  expect((await sync(cookie, 'rani', [])).setCookie).toBe(''); // renewed at most once a month
  for (const day of [300, 600]) {
    after(day);
    const answer = await sync(cookie, 'rani', []);
    expect(answer.status).toBe(200);
    expect(answer.cookie).toBe(cookie);
    expect(answer.setCookie).toBe(`${cookie}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`);
  }
  after(966);
  expect((await sync(cookie, 'rani', [])).status).toBe(401);
});

it('tells a browser that lost its own data who is signed in, until the session ends', async () => {
  const me = (cookie = '') => post('me', {}, { cookie });
  expect(await me()).toMatchObject({ status: 200, body: { username: null }, setCookie: '' });
  const { cookie } = await signUp('rani');
  expect(await me(cookie)).toMatchObject({ status: 200, body: { username: 'rani' } });
  await post('logout', {}, { cookie });
  expect(await me(cookie)).toMatchObject({ status: 200, body: { username: null }, setCookie: '' });
});

it('ignores entries above 5000 per user', async () => {
  const { cookie } = await signUp('rani');
  const many = (from: number, n: number) => Array.from({ length: n }, (_, i) => attempt(from + i));
  await sync(cookie, 'rani', many(0, 4990));
  expect((await sync(cookie, 'rani', many(4980, 100))).body.attempts).toHaveLength(5000);
  expect((await sync(cookie, 'rani', many(9000, 10))).body.attempts).toHaveLength(5000);
});

/** Direct access to the file, for states that take too long to reach through the API. */
function inDatabase<T>(work: (db: DatabaseSync) => T): T {
  const db = new DatabaseSync(dbPath);
  try {
    return work(db);
  } finally {
    db.close();
  }
}

it('takes no new users when full, and keeps serving the others', async () => {
  const boss = await claim(createInvite(dbPath, 'rasya', true));
  inDatabase((db) => {
    for (let i = 1; i < 300; i++) db.prepare('INSERT INTO users (username, admin, created_at) VALUES (?, 0, 0)').run(`isi${i}`);
  });
  const invite = (username: string) => post('invite', { username }, { cookie: boss.cookie });
  expect(await invite('budi')).toMatchObject({ status: 503, body: { error: 'full' } });
  expect((await invite('isi7')).status).toBe(200);
  expect((await sync(boss.cookie, 'rasya', [attempt(1)])).status).toBe(200);
});

it('refuses passwords that are guessed first', async () => {
  const token = createInvite(dbPath, 'rani', false);
  for (const password of ['12345678', '081234567890', 'password', 'Password123!', 'sayang123', 'aaaaaaaa', 'abababab', 'rani1234', 'RANI-2026', 'qwertyuiop']) {
    expect(await claim(token, password), password).toMatchObject({ status: 422, body: { error: 'weak' }, setCookie: '' });
  }
  for (const [i, password] of ['kucing makan ikan', 'Xk29-pqLm', 'sayang kucing 7'].entries()) {
    expect((await signUp(`baru${i}`, password)).status, password).toBe(200);
  }
});

it('keeps the ten newest sessions of a user', async () => {
  const first = (await signUp('rani')).cookie;
  const later: string[] = [];
  for (let i = 0; i < 10; i++) later.push((await signIn('rani')).cookie);
  expect((await sync(first, 'rani', [])).status).toBe(401);
  for (const cookie of later) expect((await sync(cookie, 'rani', [])).status).toBe(200);
});

it('limits right passwords and syncs too, since both cost the shared machine work', async () => {
  const { cookie } = await signUp('rani');
  const statuses: number[] = [];
  for (let i = 0; i < 31; i++) statuses.push((await signIn('rani')).status);
  expect(statuses).toEqual([...Array(30).fill(200), 429]);

  const newest = (await signIn('rani', PASSWORD, '10.0.0.2')).cookie;
  expect((await sync(cookie, 'rani', [])).status).toBe(401);
  for (let i = 0; i < 200; i++) expect((await sync(newest, 'rani', [])).status).toBe(200);
  expect(await sync(newest, 'rani', [])).toMatchObject({ status: 429, body: { error: 'slow_down' } });
  const budi = (await signUp('budi')).cookie;
  expect((await sync(budi, 'budi', [])).status).toBe(200);
});

it('reads at most three logs of one user at a time', async () => {
  const { cookie } = await signUp('rani');
  const slow = () => {
    let finish = () => {};
    const body = new ReadableStream({
      start: (c) => {
        c.enqueue(new TextEncoder().encode('{"username":"rani",'));
        finish = () => (c.enqueue(new TextEncoder().encode('"attempts":[]}')), c.close());
      },
    });
    const status = fetch(`${base}/api/sync`, {
      method: 'POST', headers: { 'content-type': 'application/json', cookie }, body, duplex: 'half',
    } as RequestInit).then((res) => res.status);
    return { status, finish };
  };
  const three = [slow(), slow(), slow()];
  await vi.waitFor(async () => expect((await sync(cookie, 'rani', [])).status).toBe(429));
  for (const { finish } of three) finish();
  expect(await Promise.all(three.map((s) => s.status))).toEqual([200, 200, 200]);
  expect((await sync(cookie, 'rani', [])).status).toBe(200);
});

it('counts one IPv6 home as one visitor', () => {
  expect(visitorOf('1.2.3.4')).toBe('1.2.3.4');
  expect(visitorOf('::ffff:1.2.3.4')).toBe('1.2.3.4');
  expect(visitorOf('2001:db8:1:2:3:4:5:6')).toBe('2001:db8:1:2');
  expect(visitorOf('2001:0db8:1:2::9')).toBe('2001:db8:1:2');
  expect(visitorOf('2001:db8::1')).toBe('2001:db8:0:0');
});

it('limits failed logins per address and per name', async () => {
  await signUp('rani');
  // Sent at the same time: guessing in parallel must not get past the limit.
  const guesses = await Promise.all(Array.from({ length: 11 }, () => signIn('rani', 'salah semua')));
  expect(guesses.map((g) => g.status).sort()).toEqual([...Array(10).fill(401), 429]);
  expect(await signIn('rani')).toMatchObject({ status: 429, body: { error: 'slow_down' } });
  expect((await signIn('rani', PASSWORD, '10.0.0.2')).status).toBe(200);

  for (const address of ['10.0.0.3', '10.0.0.4']) {
    await Promise.all(Array.from({ length: 10 }, () => signIn('rani', 'salah semua', address)));
  }
  expect((await signIn('rani', PASSWORD, '10.0.0.2')).status).toBe(429);

  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 15 * 60 * 1000 });
  expect((await signIn('rani')).status).toBe(200);
});

it('turns passwords away when too many are waiting', async () => {
  const answers = await Promise.all(Array.from({ length: 40 }, (_, i) => signIn(`siapa${i}`, PASSWORD, `10.0.1.${i}`)));
  expect(new Set(answers.map((a) => a.status))).toEqual(new Set([401, 429]));
  expect((await signUp('rani')).status).toBe(200);
});

it('survives garbage', async () => {
  const { cookie } = await signUp('rani');
  const huge = JSON.stringify({ username: 'rani', attempts: ['x'.repeat(2 * 1024 * 1024)] });
  expect(await post('sync', huge, { cookie })).toMatchObject({ status: 413, body: { error: 'too_large' } });
  expect((await post('sync', huge)).status).toBe(401);
  expect(await post('login', huge)).toMatchObject({ status: 413, body: { error: 'too_large' } });
  expect(await post('sync', '{"username":', { cookie })).toMatchObject({ status: 400, body: { error: 'invalid' } });
  expect(await post('login', '{}', { 'content-type': 'text/plain' })).toMatchObject({ status: 415, body: { error: 'invalid' } });
  expect((await post('logout', {}, { cookie, 'sec-fetch-site': 'cross-site' })).status).toBe(403);
  expect((await post('nope', {})).status).toBe(404);
  expect((await fetch(`${base}/api/nope`)).status).toBe(404);
  expect((await fetch(`${base}/api/sync`)).status).toBe(404);
  expect((await post('sync', { username: 'rani', attempts: [] }, { cookie, 'sec-fetch-site': 'same-origin' })).status).toBe(200);
});

it('never writes the password or the session token to disk', async () => {
  const { cookie } = await signUp('rani');
  const onDisk = () => Buffer.concat(readdirSync(folder).map((name) => readFileSync(join(folder, name))));
  expect(onDisk().includes('rani')).toBe(true);
  expect(onDisk().includes(PASSWORD)).toBe(false);
  expect(onDisk().includes(cookie.split('=')[1]!)).toBe(false);
});

it('closes the database with the server, also when it never listened', async () => {
  const path = join(folder, 'other.db');
  await new Promise((done) => createApi(path).on('close', done).close());
  rmSync(path); // Windows refuses this while the file is open
  expect(readdirSync(folder)).not.toContain('other.db-wal');
});
