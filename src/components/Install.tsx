import { ArrowLeftIcon, DownloadIcon, LockIcon } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { lessonsIn, titleOf } from '@/data/lessons';
import { install, useInstall, type Extra } from '@/hooks/useInstall';
import { href } from '@/hooks/useRoute';
import { cn } from '@/lib/utils';
import { LANGS } from '@/types/curriculum';

/** Measured on the live site, on the same line: Python took 3 seconds to over 2 minutes, TypeScript 1 to 30 seconds. */
const EXPECT: Record<Extra, { size: string; time: string }> = {
  py: { size: 'sekitar 5,5 MB', time: 'biasanya di bawah 1 menit, bisa sampai 3 menit kalau jaringan lambat' },
  ts: { size: 'sekitar 1 MB', time: 'biasanya beberapa detik, bisa sampai setengah menit kalau jaringan lambat' },
};

function timeLeft(seconds: number | null): string {
  if (seconds === null) return 'menghitung sisa waktu…';
  if (seconds < 10) return 'sebentar lagi';
  return seconds < 90 ? `kira-kira ${Math.ceil(seconds / 10) * 10} detik lagi` : `kira-kira ${Math.round(seconds / 60)} menit lagi`;
}

/** Offers a language, then shows how far it is. Gone once the language is ready. */
export function InstallCard({ lang }: { lang: Extra }) {
  const { state, done, left, lost } = useInstall(lang);
  const name = LANGS[lang];
  const busy = state === 'busy';
  const percent = Math.floor(done * 100);
  return (
    <section aria-labelledby="pasang" className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 id="pasang" className="text-lg leading-snug font-semibold">
        {busy ? `Memasang ${name}` : `${name} belum terpasang`}
      </h2>
      {busy ? (
        <>
          <div role="progressbar" aria-labelledby="pasang" aria-valuenow={percent} className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
          <p className="text-sm font-medium tabular-nums">{done === 1 ? `Menyalakan ${name}…` : `${percent}% · ${lost ? 'koneksi terputus, menyambung lagi…' : timeLeft(left)}`}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">Biarkan AlgoStep terbuka. Kalau koneksi putus atau layar mati, unduhan dilanjutkan sendiri.</p>
        </>
      ) : (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm leading-relaxed">
          <dt className="text-muted-foreground">Unduhan</dt>
          <dd>{EXPECT[lang].size}, cukup sekali di perangkat ini</dd>
          <dt className="text-muted-foreground">Waktu</dt>
          <dd>{EXPECT[lang].time}</dd>
        </dl>
      )}
      {state === 'failed' && (
        <p role="alert" className="text-sm leading-relaxed text-destructive">
          {done === 1
            ? `${name} sudah terunduh, tetapi tidak mau menyala di perangkat ini.`
            : `${name} belum selesai diunduh: berhenti di ${percent}%. Periksa koneksi internetmu, lalu lanjutkan.`}
        </p>
      )}
      {/* Stays in place while busy, so the keyboard focus does too. */}
      <Button aria-disabled={busy} onClick={() => void install(lang)} className={cn('min-h-12 text-base', busy && 'opacity-50')}>
        <DownloadIcon aria-hidden />
        {busy ? 'Sedang dipasang' : state === 'failed' ? (done === 1 ? 'Coba lagi' : 'Lanjutkan') : `Pasang ${name}`}
      </Button>
      {!busy && <p className="text-center text-xs text-muted-foreground">{lessonsIn(lang).length} soal terbuka setelah terpasang.</p>}
    </section>
  );
}

/** In place of a lesson in a language this device does not have yet. The address stays, so the lesson opens by itself. */
export function LockedLesson({ lang, lessonId }: { lang: Extra; lessonId: string }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 p-4 pt-2">
      <a href={href()} className={cn(buttonVariants({ variant: 'ghost' }), '-ml-2.5 min-h-11 self-start')}>
        <ArrowLeftIcon aria-hidden />
        Semua soal
      </a>
      <header className="flex items-start gap-3">
        <LockIcon aria-hidden className="mt-1 size-5 shrink-0" />
        <div>
          <h1 className="text-xl leading-snug font-semibold">{titleOf(lessonId)}</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">Soal ini masih terkunci. Pasang {LANGS[lang]} dulu, lalu soalnya terbuka sendiri.</p>
        </div>
      </header>
      <InstallCard lang={lang} />
    </main>
  );
}
