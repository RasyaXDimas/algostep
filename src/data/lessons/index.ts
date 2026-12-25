import { TIER_ORDER, WRITE_TIERS, type AlgorithmLesson, type Intro, type Lang, type LessonMeta, type TierKey } from '../../types/curriculum';

export const CHAPTERS: Record<LessonMeta['chapter'], string> = {
  1: 'Dasar Algoritma',
  2: 'Pola Dasar LeetCode',
  3: 'Pola Lanjutan LeetCode',
};

/**
 * Learning order. Each id has a body in `<NN>-<id>.ts` (default export), loaded on demand, and one more in `py/` and
 * `ts/` for each entry of `langs`. The explanation in pictures is in `intros.ts`.
 */
export const LESSONS: LessonMeta[] = [
  { id: 'sum-to-n', chapter: 1, title: 'Akumulasi 1..N', pattern: 'Akumulator', goal: 'Jumlahkan angka 1 sampai n', practice: true, langs: ['py', 'ts'] },
  { id: 'find-max', chapter: 1, title: 'Cari Nilai Maksimum', pattern: 'Scan array', goal: 'Cari angka paling besar di daftar', practice: true, langs: ['py', 'ts'] },
  { id: 'count-even', chapter: 1, title: 'Hitung Angka Genap', pattern: 'Penghitung', goal: 'Hitung berapa banyak angka genap', practice: true, langs: ['py', 'ts'] },
  { id: 'reverse-string', chapter: 1, title: 'Balikkan String', pattern: 'Iterasi mundur', goal: 'Balik urutan huruf dalam sebuah teks', practice: true, langs: ['py', 'ts'] },
  { id: 'linear-search', chapter: 1, title: 'Pencarian Linear', pattern: 'Pencarian', goal: 'Cari posisi sebuah angka di daftar', practice: true, langs: ['py', 'ts'] },
  { id: 'palindrome', chapter: 1, title: 'Cek Palindrom', pattern: 'Two pointers', goal: 'Cek apakah teks sama jika dibaca terbalik', practice: true, langs: ['py', 'ts'] },
  { id: 'fizzbuzz', chapter: 1, title: 'FizzBuzz Klasik', pattern: 'Urutan kondisi', goal: 'Ganti kelipatan 3 dan 5 dengan kata', practice: true, langs: ['py', 'ts'] },
  { id: 'remove-duplicates', chapter: 1, title: 'Hapus Duplikat Array', pattern: 'Keanggotaan', goal: 'Sisakan satu saja dari isi yang kembar', practice: true, langs: ['py', 'ts'] },

  { id: 'two-sum', chapter: 2, title: 'Dua Angka Sejumlah Target', pattern: 'Hash map', leetcode: { number: 1, slug: 'two-sum' }, goal: 'Cari dua angka yang jumlahnya sesuai target', practice: true, langs: ['py', 'ts'] },
  { id: 'valid-anagram', chapter: 2, title: 'Cek Anagram', pattern: 'Hitung frekuensi', leetcode: { number: 242, slug: 'valid-anagram' }, goal: 'Cek apakah dua kata tersusun dari huruf yang sama', practice: true, langs: ['py', 'ts'] },
  { id: 'valid-parentheses', chapter: 2, title: 'Kurung Seimbang', pattern: 'Stack', leetcode: { number: 20, slug: 'valid-parentheses' }, goal: 'Cek apakah semua kurung berpasangan benar', practice: true, langs: ['py', 'ts'] },
  { id: 'binary-search', chapter: 2, title: 'Pencarian Biner', pattern: 'Binary search', leetcode: { number: 704, slug: 'binary-search' }, goal: 'Cari angka dengan cepat di daftar urut', practice: true, langs: ['py', 'ts'] },
  { id: 'move-zeroes', chapter: 2, title: 'Geser Nol ke Belakang', pattern: 'Pointer tulis', leetcode: { number: 283, slug: 'move-zeroes' }, goal: 'Pindahkan semua angka nol ke belakang', practice: true, langs: ['py', 'ts'] },
  { id: 'best-time-stock', chapter: 2, title: 'Untung Jual Beli Terbesar', pattern: 'Greedy', leetcode: { number: 121, slug: 'best-time-to-buy-and-sell-stock' }, goal: 'Cari untung terbesar dari sekali jual beli', practice: true, langs: ['py', 'ts'] },

  { id: 'max-subarray', chapter: 3, title: 'Jumlah Subarray Terbesar', pattern: 'Kadane', leetcode: { number: 53, slug: 'maximum-subarray' }, goal: 'Cari jumlah terbesar angka yang bersebelahan', practice: true, langs: ['py', 'ts'] },
  { id: 'climbing-stairs', chapter: 3, title: 'Cara Naik Tangga', pattern: 'Dynamic programming', leetcode: { number: 70, slug: 'climbing-stairs' }, goal: 'Hitung banyaknya cara menaiki tangga', practice: true, langs: ['py', 'ts'] },
  { id: 'longest-substring', chapter: 3, title: 'Substring Tanpa Huruf Kembar', pattern: 'Sliding window', leetcode: { number: 3, slug: 'longest-substring-without-repeating-characters' }, goal: 'Cari potongan terpanjang tanpa huruf kembar', practice: true, langs: ['py', 'ts'] },
  { id: 'merge-sorted', chapter: 3, title: 'Gabung Dua Array Terurut', pattern: 'Merge', leetcode: { number: 88, slug: 'merge-sorted-array' }, goal: 'Satukan dua daftar urut jadi satu', practice: true, langs: ['py', 'ts'] },
  { id: 'product-except-self', chapter: 3, title: 'Hasil Kali Selain Diri Sendiri', pattern: 'Prefix & suffix', leetcode: { number: 238, slug: 'product-of-array-except-self' }, goal: 'Tiap posisi: kalikan semua angka lainnya', practice: true, langs: ['py', 'ts'] },
  { id: 'number-of-islands', chapter: 3, title: 'Hitung Pulau', pattern: 'DFS di grid', leetcode: { number: 200, slug: 'number-of-islands' }, goal: 'Hitung jumlah pulau pada sebuah peta', practice: true, langs: ['py', 'ts'] },
];

/** The lessons that exist in a language. */
export const lessonsIn = (lang: Lang): LessonMeta[] => LESSONS.filter((l) => lang === 'js' || l.langs?.includes(lang));
export const lessonIds = (lang: Lang): string[] => lessonsIn(lang).map((l) => l.id);
export const metaOf = (id: string): LessonMeta => LESSONS.find((l) => l.id === id)!;
export const titleOf = (id: string): string => metaOf(id).title;

export const hasPractice = (id: string): boolean => LESSONS.some((l) => l.id === id && l.practice);

/** The stages a lesson has, in learning order. */
export const tiersOf = (id: string): TierKey[] => (hasPractice(id) ? TIER_ORDER : WRITE_TIERS);

const files = import.meta.glob<AlgorithmLesson>(['./[0-9]*.ts', './{py,ts}/[0-9]*.ts'], { import: 'default' });
const cache = new Map<string, Promise<AlgorithmLesson>>();

async function load(id: string, lang: Lang): Promise<AlgorithmLesson> {
  const path = Object.keys(files).find((p) => p.replace(/\d+-/, '') === `./${lang === 'js' ? '' : `${lang}/`}${id}.ts`);
  if (!path) throw new Error(`Soal "${id}" tidak ditemukan`);
  const [lesson, { INTROS }] = await Promise.all([files[path](), import('../intros')]);
  return { ...lesson, lang, intro: (INTROS as Record<string, Intro | undefined>)[id] };
}

/** Same promise for the same lesson, so it can be passed to React's `use()`. */
export function loadLesson(id: string, lang: Lang = 'js'): Promise<AlgorithmLesson> {
  const key = `${lang}/${id}`;
  let lesson = cache.get(key);
  if (!lesson) {
    lesson = load(id, lang);
    // A failed download must be retryable.
    lesson.catch(() => cache.delete(key));
    cache.set(key, lesson);
  }
  return lesson;
}
