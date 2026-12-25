import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../15-max-subarray';
import { slot, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function jumlahMaks(arr) {';
const TYPED = 'function jumlahMaks(arr: number[]): number {';

const paramType = slot('Tipe apa untuk `arr`?', 'number[]', {
  number: 'Satu angka tidak punya `arr[0]`: ditolak pemeriksa tipe.',
  'string[]': 'Isinya jadi teks, padahal yang dijumlahkan angka.',
});
const holderType = (name: string, question: string) =>
  slot(question, 'number', {
    'number[]': `\`${name}\` menyimpan satu angka, bukan daftar.`,
    string: `\`${name}\` menyimpan jumlah, dan jumlah itu angka, bukan teks.`,
    boolean: '`boolean` hanya berisi `true` atau `false`.',
  });
const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  'number[]': 'Yang dikembalikan satu jumlah, bukan daftar angka.',
  string: '`terbaik` berisi angka, bukan teks.',
  void: 'Fungsi `void` tidak boleh mengembalikan nilai.',
});
const firstLine = slot('Siapkan deretan pertama beserta tipenya.', 'let sekarang: number = arr[0]', {
  'let sekarang: number = arr.length': 'Itu banyaknya elemen, bukan nilainya.',
  'const sekarang: number = arr[0]': '`const` tidak bisa diisi ulang.',
  'let sekarang: number[] = arr[0]': '`arr[0]` satu angka, tidak cocok dengan tipe daftar.',
});
const newSum = slot('Baris untuk jumlah deretan baru.', 'let jumlah: number = 0', {
  'let jumlah: number = arr[i]': '`arr[i]` terhitung dua kali.',
  'const jumlah: number = 0': '`const` tidak bisa ditambah.',
  'let jumlah: number[] = 0': '`0` satu angka, tidak cocok dengan tipe daftar.',
});

// JavaScript slots whose wrong options the type check rejects, so their reason differs.
const keyword = slot('Keyword untuk variabel yang terus diisi ulang?', 'let', {
  const: '`const` tidak bisa diisi ulang di dalam loop.',
  return: '`sekarang` jadi tidak pernah dibuat: ditolak pemeriksa tipe.',
  if: '`if` memeriksa syarat, bukan membuat variabel.',
});
const choose = slot('Mulai baru atau lanjutkan: pilih yang mana?', 'max', {
  min: 'Itu memilih jumlah yang lebih kecil.',
  abs: '`Math.abs` hanya menerima satu angka: ditolak pemeriksa tipe.',
  round: '`Math.round` hanya menerima satu angka: ditolak pemeriksa tipe.',
});
const lastLine = slot('Baris terakhir fungsi.', 'return terbaik', {
  'return sekarang': 'Itu deretan terakhir saja.',
  'return arr': 'Itu array, padahal hasilnya harus `number`: ditolak pemeriksa tipe.',
  'return Math.max(arr[0], sekarang)': 'Rekor di tengah array terlupakan.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const [medium2] = js.altTiers.medium;
const [advanced2] = js.altTiers.advanced;
const [challenge2] = js.altTiers.challenge;
const [robber, rising] = js.siblings;

const askReturn = (stage: GuidedStage) => typed(stage, { [HEADER]: 'function jumlahMaks(arr: number[]): {{hasilFungsi}} {' }, { hasilFungsi: returnType });

// `Math.abs`, `Math.floor` and `Math.round` take one number, so here they do not run at all.
const steps = Object.fromEntries(
  Object.entries(prehard.steps).map(([id, step]) => [
    id,
    {
      ...step,
      wrongHints: Object.fromEntries(
        Object.entries(step.wrongHints).map(([token, hint]) => [
          token,
          /^Math\.(abs|floor|round)$/.test(token) ? `\`${token}\` hanya menerima satu angka: ditolak pemeriksa tipe.` : hint,
        ]),
      ),
    },
  ]),
);

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[]` artinya array yang isinya angka.',
    '`sekarang` dan `terbaik` tidak wajib diberi tipe: TypeScript sudah tahu isinya `number` dari `arr[0]`.',
    '`arr[i]` dianggap `number` walau posisinya di luar array. Saat jalan isinya `undefined`, tanpa peringatan tipe.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function jumlahMaks(arr: {{masukan}}): number {' }, { masukan: paramType }),
    medium: typed(medium, { [HEADER]: TYPED, 'let terbaik =': 'let terbaik: {{penampung}} =' }, { penampung: holderType('terbaik', 'Tipe apa untuk `terbaik`?') }, { let: keyword, max: choose }),
    advanced: askReturn(advanced),
    challenge: typed(challenge, { [HEADER]: TYPED }, {}, { 'let sekarang = arr[0]': firstLine, 'return terbaik': lastLine }),
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED, steps },
    hard: typedProblem(hard, { '(arr)': '(arr: number[]): number' }),
  },
  altTiers: {
    medium: [typed(medium2, { [HEADER]: TYPED, 'let jumlah =': 'let jumlah: {{penampung}} =' }, { penampung: holderType('jumlah', 'Tipe apa untuk `jumlah`?') })],
    advanced: [askReturn(advanced2)],
    challenge: [typed(challenge2, { [HEADER]: TYPED }, {}, { 'let jumlah = 0': newSum })],
  },
  siblings: [
    typedProblem(robber, { '(kebun)': '(kebun: number[]): number' }),
    typedProblem(rising, { '(arr)': '(arr: number[]): number' }),
  ],
};

export default lesson;
