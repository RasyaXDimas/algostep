// Accounts and progress for AlgoStep. Only this file is copied to the server, so it imports nothing from src/.
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { isIPv6 } from 'node:net';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const SESSION = 365 * DAY; // without use; see renew()
const INVITE = 7 * DAY;
const COOKIE = '__Host-algostep';
const COOKIE_RULES = 'Path=/; HttpOnly; Secure; SameSite=Lax';
// Together they keep the database under 1 GB: the disk is shared with a system that must not run out of it.
const MAX_USERS = 300;
const MAX_ATTEMPTS = 5000;
const MAX_PAGES = 262_144; // of 4 KB; the last resort if the two above are ever wrong
const MAX_SESSIONS = 10; // per user; the oldest ends first
const MAX_LOG_BYTES = 2 * 1024 * 1024;
const MAX_SMALL_BYTES = 4096;
const NAME = /^[a-z0-9][a-z0-9._-]{2,19}$/;
const ID = /^[\w-]{1,40}$/;
const TIERS = new Set<unknown>(['read', 'easy', 'medium', 'advanced', 'challenge', 'test', 'change', 'prehard', 'hard']);

const SCRYPT = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const scryptAsync = promisify<string, Buffer, number, typeof SCRYPT, Buffer>(scrypt);
const encodePassword = (salt: Buffer, hash: Buffer) =>
  `scrypt$15$8$3$${salt.toString('base64url')}$${hash.toString('base64url')}`;
/** Compared with when the name is unknown, so that the answer takes as long as for a wrong password. */
const NOBODY = encodePassword(randomBytes(16), randomBytes(32));

// Tried first by anyone who guesses. Digits and signs at the end are ignored: "sayang123" is as easy as "sayang".
const EASY_WORDS = new Set(
  `password passw0rd p@ssword p@ssw0rd katasandi rahasia sayang sayangku akusayangkamu cintaku iloveyou bismillah
  alhamdulillah indonesia jakarta bandung surabaya garuda persib persija qwerty qwertyui qwertyuiop asdfgh asdfghjk
  asdfghjkl zxcvbnm qweasdzxc qweqwe asdasd 1q2w3e4r 1qaz2wsx q1w2e3r a1b2c3d abc abcd abcdefgh aa admin administrator
  welcome letmein masuk login anjing bangsat monyet doraemon naruto samsung sunshine princess football superman dragon
  master algostep belajar algoritma`.split(/\s+/),
);
const withoutTail = (text: string) => text.toLowerCase().replace(/[^a-z]+$/, '');
const isEasyToGuess = (password: string, username: string) =>
  !/\D/.test(password) || // birthdays and phone numbers
  new Set(password).size < 5 ||
  password.toLowerCase() === username ||
  withoutTail(password) === withoutTail(username) ||
  EASY_WORDS.has(withoutTail(password));

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');
const normalize = (name: unknown) => (typeof name === 'string' ? name.trim().toLowerCase() : '');

interface Reply {
  status: number;
  body: object;
  cookie?: string;
}

/** An expected refusal; the message is the error code in the answer. */
class Refused extends Error {
  status: number;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
  }
}

function openDatabase(path: string): DatabaseSync {
  const db = new DatabaseSync(path, { timeout: 5000 });
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA max_page_count = ${MAX_PAGES};
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password TEXT, -- null until the user has opened the link
      admin INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS invites (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL UNIQUE REFERENCES users ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
      key TEXT NOT NULL,
      at INTEGER NOT NULL,
      body TEXT NOT NULL,
      UNIQUE (user_id, key)
    );
  `);
  return db;
}

/**
 * Returns the token of a one-time link with which this user chooses a password. Adds the user when the name is new.
 * An older link of the same user stops working; the current password works until the new link is used.
 */
function invite(db: DatabaseSync, username: string, admin: boolean): string {
  const token = randomBytes(32).toString('hex'); // no - or _: chat apps drop them at the end of a link
  db.prepare('INSERT OR IGNORE INTO users (username, admin, created_at) VALUES (?, ?, ?)').run(username, Number(admin), Date.now());
  db.prepare('INSERT OR REPLACE INTO invites SELECT ?, id, ? FROM users WHERE username = ?').run(sha256(token), Date.now() + INVITE, username);
  return token;
}

async function readJson(req: IncomingMessage, maxBytes: number): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  let body: unknown;
  try {
    // Reads on past the limit without keeping anything: closing early would lose the 413 on its way back.
    for await (const chunk of req) {
      size += chunk.length;
      if (size <= maxBytes) chunks.push(chunk);
    }
    if (size <= maxBytes) body = JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    throw new Refused(400, 'invalid');
  }
  if (size > maxBytes) throw new Refused(413, 'too_large');
  if (typeof body !== 'object' || body === null) throw new Refused(400, 'invalid');
  return body as Record<string, unknown>;
}

function readName(value: unknown): string {
  const name = normalize(value);
  if (!NAME.test(name)) throw new Refused(400, 'invalid');
  return name;
}

function readPassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < 8 || value.length > 200) throw new Refused(400, 'invalid');
  return value;
}

/** The known fields of a valid `Attempt` (src/engine/learner.ts) with its `attemptKey`; null when malformed. */
function readAttempt(value: unknown): { key: string; at: number; body: string } | null {
  if (typeof value !== 'object' || value === null) return null;
  const { lessonId, tier, variant, kind, passed, firstTry, total, help, at, lang } = value as Record<string, unknown>;
  const valid =
    typeof lessonId === 'string' && ID.test(lessonId) &&
    TIERS.has(tier) &&
    typeof variant === 'string' && ID.test(variant) &&
    (kind === 'learn' || kind === 'review') &&
    typeof passed === 'boolean' &&
    // Not only whole numbers: imports from v1 hold percentages.
    typeof firstTry === 'number' && typeof total === 'number' && firstTry >= 0 && firstTry <= total && total <= 1000 &&
    typeof help === 'boolean' &&
    // Absent = JavaScript.
    (lang === undefined || lang === 'py' || lang === 'ts') &&
    typeof at === 'number' && Number.isInteger(at) && at >= 0 && at <= Date.now() + DAY;
  if (!valid) return null;
  return {
    key: `${at}|${lessonId}|${tier}|${variant}|${kind}`,
    at,
    body: JSON.stringify({ lessonId, tier, variant, kind, passed, firstTry, total, help, at, lang }),
  };
}

/** Who the limits count. One home gets a whole IPv6 /64, so its first half is the visitor. */
export function visitorOf(address: string): string {
  const ip = address.replace(/^::ffff:(?=\d+\.)/i, '');
  if (!isIPv6(ip)) return ip;
  const [left, right] = ip.split('::').map((half) => half.split(':').filter(Boolean));
  const groups = right ? [...left, ...Array(8 - left.length - right.length).fill('0'), ...right] : left;
  return groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16)).join(':');
}

/** The server is not listening yet. Closing it closes the database. */
export function createApi(dbPath: string): Server {
  const db = openDatabase(dbPath);

  // One password at a time: the machine is shared with a system that must not be slowed down.
  let queue: Promise<unknown> = Promise.resolve();
  let pending = 0;
  function hashPassword(password: string, salt: Buffer): Promise<Buffer> {
    if (pending > 20) throw new Refused(429, 'slow_down');
    pending++;
    const hash = queue.then(() => scryptAsync(password, salt, 32, SCRYPT)).finally(() => pending--);
    queue = hash.catch(() => {});
    return hash;
  }

  const counters = new Map<string, { count: number; until: number }>();
  function checkLimit(key: string, max: number): void {
    for (const [k, { until }] of counters) if (until <= Date.now()) counters.delete(k);
    if ((counters.get(key)?.count ?? 0) >= max) throw new Refused(429, 'slow_down');
  }
  function count(key: string, minutes: number): void {
    const counter = counters.get(key) ?? { count: 0, until: Date.now() + minutes * MINUTE };
    counter.count++;
    counters.set(key, counter);
  }
  // Only the web server in front can reach this port, and it always sets x-real-ip itself.
  const addressOf = (req: IncomingMessage) => visitorOf(String(req.headers['x-real-ip'] ?? req.socket.remoteAddress));

  const tokenOf = (req: IncomingMessage) => req.headers.cookie?.split('; ').find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? '';
  const tokenHash = (req: IncomingMessage) => sha256(tokenOf(req));

  interface User {
    id: number;
    username: string;
    admin: number;
  }

  function sessionUser(req: IncomingMessage): User | undefined {
    return db
      .prepare('SELECT id, username, admin FROM sessions JOIN users ON id = user_id WHERE token_hash = ? AND expires_at > ?')
      .get(tokenHash(req), Date.now()) as unknown as User | undefined;
  }

  function signedIn(req: IncomingMessage): User {
    const user = sessionUser(req);
    if (!user) throw new Refused(401, 'signed_out');
    return user;
  }

  const sessionCookie = (token: string) => `${COOKIE}=${token}; ${COOKIE_RULES}; Max-Age=${SESSION / 1000}`;

  /** A device stays signed in for as long as it is used: its year starts again, at most once a month. */
  function renew(req: IncomingMessage): string | undefined {
    const until = Date.now() + SESSION;
    const { changes } = db
      .prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ? AND expires_at < ?')
      .run(until, tokenHash(req), until - 30 * DAY);
    return changes ? sessionCookie(tokenOf(req)) : undefined;
  }

  /** For a browser that dropped the data of this site but kept the cookie, as Safari does after a week without a visit. */
  const me = (req: IncomingMessage): Reply => ({ status: 200, body: { username: sessionUser(req)?.username ?? null } });

  function startSession({ id, username }: User): Reply {
    const token = randomBytes(32).toString('base64url');
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
    db.prepare('DELETE FROM invites WHERE expires_at <= ?').run(Date.now());
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(sha256(token), id, Date.now() + SESSION);
    db.prepare(
      `DELETE FROM sessions WHERE user_id = ?1 AND rowid NOT IN
        (SELECT rowid FROM sessions WHERE user_id = ?1 ORDER BY expires_at DESC, rowid DESC LIMIT ${MAX_SESSIONS})`,
    ).run(id);
    return { status: 200, body: { username }, cookie: sessionCookie(token) };
  }

  /** For admins: a link for someone new, or for someone who forgot the password. There is no other way to get an account. */
  async function addUser(req: IncomingMessage): Promise<Reply> {
    const body = await readJson(req, MAX_SMALL_BYTES);
    if (!signedIn(req).admin) throw new Refused(403, 'forbidden');
    const username = readName(body.username);
    const known = db.prepare('SELECT admin, password FROM users WHERE username = ?').get(username);
    // Whoever gets hold of an admin's session must not be able to take over the other admins, or this one for good.
    if (known?.admin) throw new Refused(409, 'admin');
    const { n } = db.prepare('SELECT count(*) AS n FROM users').get() as { n: number };
    if (!known && n >= MAX_USERS) throw new Refused(503, 'full');
    return { status: 200, body: { username, token: invite(db, username, false), known: Boolean(known?.password) } };
  }

  /** Opens a one-time link: sets the password, ends the user's other sessions, and signs in. */
  async function claim(req: IncomingMessage): Promise<Reply> {
    const { token, password: given } = await readJson(req, MAX_SMALL_BYTES);
    const password = readPassword(given);
    if (typeof token !== 'string') throw new Refused(410, 'used');
    const link = sha256(token);
    const findUser = () => {
      const user = db
        .prepare('SELECT id, username, admin FROM invites JOIN users ON id = user_id WHERE token_hash = ? AND expires_at > ?')
        .get(link, Date.now());
      if (!user) throw new Refused(410, 'used');
      return user as unknown as User;
    };
    if (isEasyToGuess(password, findUser().username)) throw new Refused(422, 'weak');
    const salt = randomBytes(16);
    const stored = encodePassword(salt, await hashPassword(password, salt));
    const user = findUser(); // again: the link may have been used during the hashing
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(stored, user.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
    // An admin's new password may follow a stolen session: links made with it must stop working too.
    db.prepare('DELETE FROM invites WHERE user_id = ? OR (? AND user_id IN (SELECT id FROM users WHERE admin = 0))').run(user.id, user.admin);
    return startSession(user);
  }

  async function login(req: IncomingMessage): Promise<Reply> {
    const body = await readJson(req, MAX_SMALL_BYTES);
    const username = readName(body.username);
    const password = readPassword(body.password);
    const byAddress = `login ${addressOf(req)}`;
    const byName = `name ${username}`;
    const right = `signed in ${addressOf(req)}`;
    const checkLimits = () => {
      checkLimit(byAddress, 10);
      checkLimit(byName, 30);
      checkLimit(right, 30); // hashing costs the same when the password is right
    };
    checkLimits();
    const user = db.prepare('SELECT id, username, admin, password FROM users WHERE username = ?').get(username) as
      | (User & { password: string | null })
      | undefined;
    const [salt, expected] = (user?.password ?? NOBODY).split('$').slice(-2).map((part) => Buffer.from(part, 'base64url'));
    const actual = await hashPassword(password, salt);
    checkLimits(); // again, or guesses sent at the same time would get past the limit
    if (!user?.password || !timingSafeEqual(actual, expected)) {
      count(byAddress, 15);
      count(byName, 15);
      throw new Refused(401, 'wrong');
    }
    // Changed during the hashing: the old password must not open a session that outlives the change.
    if (!db.prepare('SELECT 1 FROM users WHERE id = ? AND password = ?').get(user.id, user.password)) throw new Refused(401, 'wrong');
    count(right, 15);
    return startSession(user);
  }

  function logout(req: IncomingMessage): Reply {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(req));
    return { status: 200, body: {}, cookie: `${COOKIE}=; ${COOKIE_RULES}; Max-Age=0` };
  }

  /** The users whose log is on its way in or out: each holds up to 2 MB of memory, also for a client that stops reading. */
  const syncing: number[] = [];

  async function sync(req: IncomingMessage, res: ServerResponse): Promise<Reply> {
    const user = signedIn(req); // before reading: strangers must not fill the memory
    checkLimit(`sync ${user.id}`, 200);
    count(`sync ${user.id}`, 15);
    if (syncing.length >= 10 || syncing.filter((id) => id === user.id).length >= 3) throw new Refused(429, 'slow_down');
    syncing.push(user.id);
    res.once('close', () => syncing.splice(syncing.indexOf(user.id), 1));
    const { username, attempts } = await readJson(req, MAX_LOG_BYTES);
    if (normalize(username) !== user.username) throw new Refused(401, 'signed_out');
    if (!Array.isArray(attempts)) throw new Refused(400, 'invalid');

    db.exec('BEGIN IMMEDIATE');
    try {
      const { n } = db.prepare('SELECT count(*) AS n FROM attempts WHERE user_id = ?').get(user.id) as { n: number };
      let room = MAX_ATTEMPTS - n;
      const insert = db.prepare('INSERT OR IGNORE INTO attempts (user_id, key, at, body) VALUES (?, ?, ?, ?)');
      for (const value of attempts) {
        if (room <= 0) break;
        const attempt = readAttempt(value);
        if (attempt) room -= Number(insert.run(user.id, attempt.key, attempt.at, attempt.body).changes);
      }
      db.exec('COMMIT');
    } catch (error) {
      if (db.isTransaction) db.exec('ROLLBACK');
      throw error;
    }
    const rows = db.prepare('SELECT body FROM attempts WHERE user_id = ? ORDER BY at, id').all(user.id);
    return { status: 200, body: { attempts: rows.map((row) => JSON.parse(row.body as string)), admin: user.admin === 1 }, cookie: renew(req) };
  }

  const routes: Record<string, (req: IncomingMessage, res: ServerResponse) => Reply | Promise<Reply>> = {
    'POST /api/invite': addUser,
    'POST /api/claim': claim,
    'POST /api/login': login,
    'POST /api/logout': logout,
    'POST /api/me': me,
    'POST /api/sync': sync,
  };

  async function answer(req: IncomingMessage, res: ServerResponse): Promise<Reply> {
    try {
      const route = routes[`${req.method} ${req.url?.split('?')[0]}`];
      if (!route) throw new Refused(404, 'not_found');
      // Another site's page needs a CORS permission to send this type, and never gets one.
      if (!/^application\/json *(;|$)/i.test(req.headers['content-type'] ?? '')) throw new Refused(415, 'invalid');
      if ((req.headers['sec-fetch-site'] ?? 'same-origin') !== 'same-origin') throw new Refused(403, 'forbidden');
      return await route(req, res);
    } catch (error) {
      if (error instanceof Refused) return { status: error.status, body: { error: error.message } };
      console.error(req.method, req.url, error);
      return { status: 500, body: { error: 'server' } };
    }
  }

  // keepAliveTimeout: longer than the web server keeps its connections, or it would now and then use one that just closed.
  const server = createServer({ requestTimeout: 15_000, connectionsCheckingInterval: 5000, keepAliveTimeout: 3 * MINUTE }, async (req, res) => {
    const { status, body, cookie } = await answer(req, res);
    if (cookie) res.setHeader('set-cookie', cookie);
    res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(body));
  });
  server.setTimeout(30_000); // silent for this long: gone
  return server.on('close', () => db.close());
}

/** The token of a one-time link for this user, who becomes an admin if asked. */
export function createInvite(dbPath: string, username: string, admin: boolean): string {
  const name = readName(username);
  const db = openDatabase(dbPath);
  try {
    const token = invite(db, name, admin);
    if (admin) db.prepare('UPDATE users SET admin = 1 WHERE username = ?').run(name);
    return token;
  } finally {
    db.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dbPath = process.env.ALGOSTEP_DB || 'algostep.db';
  const socket = process.env.ALGOSTEP_SOCKET;
  if (process.argv[2] === 'admin') {
    const name = process.argv[3] ?? '';
    console.log(`#/undangan/${normalize(name)}/${createInvite(dbPath, name, true)}`);
  } else if (socket) {
    // On the server a socket file, so that the service needs no network at all. The web server has another user: writableAll.
    createApi(dbPath).listen({ path: socket, writableAll: true });
  } else {
    createApi(dbPath).listen(Number(process.env.ALGOSTEP_PORT || 8091), '127.0.0.1');
  }
}
