import { useState } from 'react';
import { ArrowLeftIcon } from 'lucide-react';
import { focusOnMount } from '@/components/stage';
import { ThemeButton } from '@/components/ThemeButton';
import { Button, buttonVariants } from '@/components/ui/button';
import type { Progress } from '@/hooks/useProgress';
import { ACCOUNT_HREF, href, inviteHref, parseRoute, type Route } from '@/hooks/useRoute';
import { cn } from '@/lib/utils';

const TITLE = 'text-2xl leading-tight font-semibold tracking-tight wrap-anywhere outline-none';
const TEXT = 'mt-2 text-[0.9375rem] text-muted-foreground';
const LABEL = 'mt-4 mb-1.5 block text-sm font-medium';
const INPUT =
  'h-12 w-full rounded-lg border border-neutral-300 bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:border-white/25 dark:bg-white/5';
// Names and passwords are typed exactly as they are.
const AS_TYPED = { autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false } as const;

const Problem = ({ text }: { text: string }) => (
  <p role="alert" className="mt-4 text-sm font-medium text-destructive">
    {text}
  </p>
);

/** Name and password, or with a one-time link: only a new password. */
function SignIn({ account, attempts, signIn, invite }: Pick<Progress, 'account' | 'attempts' | 'signIn'> & Pick<AccountScreenProps, 'invite'>) {
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const [title, text] = invite
    ? [`Halo, ${invite.username}`, 'Buat kata sandimu dulu. Nanti kamu masuk dengan nama dan kata sandi ini, di HP atau laptop mana pun.']
    : account
      ? ['Masuk lagi, ya', 'Sesimu sudah berakhir. Progres di perangkat ini masih ada.']
      : [
          'Masuk ke AlgoStep',
          // Progress without an account is from before accounts were required.
          `Belajar algoritma selangkah demi selangkah. ${attempts.length > 0 ? 'Progres di perangkat ini ikut pindah ke akunmu.' : 'Progresmu ikut, di HP maupun laptop.'}`,
        ];

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        const fields = new FormData(event.currentTarget);
        const password = String(fields.get('password'));
        setBusy(true);
        setProblem(null);
        const refused = invite
          ? await signIn('claim', { token: invite.token, password })
          : await signIn('login', { username: String(fields.get('username')), password });
        setBusy(false);
        setProblem(refused);
        // Not when the learner has already gone on to a lesson. Replaced: Back must not lead to a used link.
        if (!refused && parseRoute(location.hash).screen === 'account') location.replace(href());
      }}
    >
      <h1 key={title} ref={focusOnMount} tabIndex={-1} className={TITLE}>
        {title}
      </h1>
      <p className={TEXT}>{text}</p>

      <label htmlFor="nama" className={LABEL}>
        Nama pengguna
      </label>
      {/* Also with a link: password managers store the password under this name. */}
      <input
        id="nama"
        name="username"
        required
        readOnly={Boolean(invite)}
        defaultValue={invite?.username ?? account ?? ''}
        autoComplete="username"
        className={cn(INPUT, 'read-only:border-transparent read-only:bg-muted')}
        {...AS_TYPED}
      />

      <label htmlFor="sandi" className={LABEL}>
        Kata sandi
      </label>
      <div className="relative">
        <input
          id="sandi"
          name="password"
          type={shown ? 'text' : 'password'}
          required
          minLength={invite && 8}
          maxLength={200}
          autoComplete={invite ? 'new-password' : 'current-password'}
          aria-describedby="sandi-aturan"
          className={cn(INPUT, 'pr-28')}
          {...AS_TYPED}
        />
        <Button
          type="button"
          variant="ghost"
          aria-label={shown ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
          onClick={() => setShown(!shown)}
          className="absolute top-0.5 right-0.5 h-11 min-w-11 text-muted-foreground"
        >
          {shown ? 'Sembunyikan' : 'Lihat'}
        </Button>
      </div>
      <p id="sandi-aturan" className="mt-1.5 text-xs text-muted-foreground">
        {invite ? 'Minimal 8 karakter, dan jangan hanya angka' : 'Lupa kata sandi atau belum punya akun? Minta link ke admin.'}
      </p>

      {problem && <Problem text={problem} />}
      {/* aria-disabled, not disabled: a disabled button would lose the focus. */}
      <Button type="submit" aria-disabled={busy} className="mt-5 h-12 w-full text-base aria-disabled:opacity-50">
        {busy ? 'Sebentar…' : invite ? 'Simpan dan masuk' : 'Masuk'}
      </Button>
      {invite && (
        <a href={href()} className={cn(buttonVariants({ variant: 'ghost' }), 'mt-1 h-11 w-full text-muted-foreground')}>
          Sudah punya kata sandi? Masuk
        </a>
      )}
    </form>
  );
}

/** For admins: makes a one-time link to pass on. */
function AddUser({ invite }: Pick<Progress, 'invite'>) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [made, setMade] = useState<Awaited<ReturnType<Progress['invite']>> | null>(null);
  const link = made && 'token' in made ? new URL(inviteHref(made.username, made.token), location.href).href : '';

  return (
    <section aria-labelledby="tambah" className="mt-8 border-t pt-6">
      <h2 id="tambah" className="font-semibold">
        Tambah akun
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Kamu dapat link untuk dikirim ke orangnya. Kalau dia lupa kata sandi, buat link lagi dengan nama yang sama.
      </p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          const username = String(new FormData(event.currentTarget).get('new-user'));
          setBusy(true);
          setMade(null);
          setCopied(false);
          setMade(await invite(username));
          setBusy(false);
        }}
      >
        <label htmlFor="nama-baru" className={LABEL}>
          Nama pengguna baru
        </label>
        <div className="flex gap-2">
          <input id="nama-baru" name="new-user" required autoComplete="off" aria-describedby="nama-aturan" className={cn(INPUT, 'min-w-0')} {...AS_TYPED} />
          <Button type="submit" aria-disabled={busy} className="h-12 px-4 text-base aria-disabled:opacity-50">
            {busy ? 'Sebentar…' : 'Buat link'}
          </Button>
        </div>
        <p id="nama-aturan" className="mt-1.5 text-xs text-muted-foreground">
          3–20 karakter: huruf, angka, titik, garis bawah, atau tanda hubung
        </p>
      </form>
      {made && 'problem' in made && <Problem text={made.problem} />}
      <div role="status">
        {made && 'token' in made && (
          <>
            <p className="mt-4 text-sm">
              {made.known ? `Link untuk mengganti kata sandi ${made.username}.` : `Akun ${made.username} siap.`} Kirim hanya ke orangnya: siapa pun
              yang membuka link ini lebih dulu bisa memakainya. Sekali pakai, berlaku 7 hari.
            </p>
            <div className="mt-2 flex gap-2">
              <input
                readOnly
                value={link}
                aria-label={`Link untuk ${made.username}`}
                onFocus={(event) => event.currentTarget.select()}
                className={cn(INPUT, 'min-w-0 text-sm')}
              />
              <Button
                type="button"
                variant="outline"
                // Where copying is not allowed, the link can still be selected by hand.
                onClick={() => void navigator.clipboard?.writeText(link).then(() => setCopied(true), () => {})}
                className="h-12 px-4 text-base"
              >
                {copied ? 'Tersalin' : 'Salin'}
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function SignedIn({ account, admin, sync, invite, signOut }: Pick<Progress, 'account' | 'admin' | 'sync' | 'invite' | 'signOut'>) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const leave = async () => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    setProblem(await signOut());
    setBusy(false);
  };

  return (
    <>
      <h1 ref={focusOnMount} tabIndex={-1} className={TITLE}>
        {account}
      </h1>
      <p role="status" className={TEXT}>
        {sync === 'ok'
          ? 'Semua progres tersimpan di akunmu.'
          : sync === 'offline'
            ? 'Belum tersambung. Progres baru disimpan di perangkat ini dulu, lalu dikirim otomatis.'
            : 'Menyimpan…'}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">Draf kode di tahap Hard tetap di perangkat masing-masing.</p>
      {problem && <Problem text={problem} />}
      <Button
        type="button"
        variant="outline"
        aria-disabled={busy}
        aria-describedby="keluar-akibat"
        onClick={leave}
        className="mt-8 h-12 w-full text-base aria-disabled:opacity-50"
      >
        {busy ? 'Sebentar…' : 'Keluar'}
      </Button>
      <p id="keluar-akibat" className="mt-2 text-sm text-muted-foreground">
        Progresmu aman di akun. Perangkat ini kosong lagi sampai kamu masuk.
      </p>
      {admin && <AddUser invite={invite} />}
    </>
  );
}

interface AccountScreenProps {
  progress: Progress;
  invite?: Extract<Route, { screen: 'account' }>['invite'];
}

export function AccountScreen({ progress, invite }: AccountScreenProps) {
  const { account } = progress;
  const signedIn = account !== null && progress.sync !== 'expired';
  return (
    <main className="mx-auto w-full max-w-sm px-4 pt-2 pb-6">
      <div className="-mx-3 flex">
        {signedIn && (
          <a href={href()} className={cn(buttonVariants({ variant: 'ghost' }), 'size-11')}>
            <ArrowLeftIcon aria-hidden className="size-5" />
            <span className="sr-only">Kembali ke beranda</span>
          </a>
        )}
        <ThemeButton className="ml-auto" />
      </div>
      <div aria-hidden className="mt-12 mb-5 flex h-18 w-30 items-end gap-0.75 short:mt-2">
        {['bg-primary', 'bg-primary', 'bg-primary', 'bg-sky-600', 'bg-foreground/15', 'bg-foreground/15'].map((color, i) => (
          <span key={i} style={{ height: `${35 + i * 13}%` }} className={cn('flex-1 rounded-[1px]', color)} />
        ))}
      </div>
      {signedIn && invite && invite.username !== account ? (
        // Otherwise an admin who tries out a link would use it up, and end up in someone else's account.
        <>
          <h1 ref={focusOnMount} tabIndex={-1} className={TITLE}>
            Link ini untuk {invite.username}
          </h1>
          <p className={TEXT}>Kamu sedang masuk sebagai {account}. Kalau ini memang untukmu, keluar dulu, lalu buka link-nya lagi.</p>
          <a href={ACCOUNT_HREF} className={cn(buttonVariants({ variant: 'outline' }), 'mt-8 h-12 w-full text-base')}>
            Buka akun {account}
          </a>
        </>
      ) : signedIn && !invite ? (
        <SignedIn {...progress} />
      ) : (
        <SignIn key={invite?.token} {...progress} invite={invite} />
      )}
    </main>
  );
}
