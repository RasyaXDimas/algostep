import type { AlgorithmLesson } from '../../../types/curriculum';
import js from '../01-sum-to-n';
import { slot, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function jumlahkan(n) {';
const TYPED = 'function jumlahkan(n: number): number {';

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  string: 'Jumlahnya angka, bukan teks.',
  'number[]': 'Yang dikembalikan satu angka, bukan daftar.',
});
const returnType4 = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  string: 'Jumlahnya angka, bukan teks.',
  'number[]': 'Yang dikembalikan satu angka, bukan daftar.',
  void: 'Fungsi `void` tidak boleh mengembalikan nilai.',
});
const paramType = () => slot('Tipe apa untuk `n`?', 'number', {
  string: 'Teks tidak bisa dipakai sebagai batas angka, TypeScript menolaknya.',
  'number[]': '`n` satu angka, bukan daftar.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const holderType = slot('Tipe apa untuk `total`?', 'number', {
  string: '`total` diisi angka, tidak bisa disimpan sebagai teks.',
  'number[]': '`total` menyimpan satu angka, bukan daftar.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const firstLine = slot('Siapkan penampung hasil beserta tipenya.', 'let total: number = 0', {
  'const total: number = 0': '`total` akan berubah, `const` membuatnya error.',
  'let total: number = 1': 'Mulai dari `1` membuat hasil kelebihan 1.',
  'let total: string = 0': '`0` angka, tidak cocok dengan tipe `string`.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const askParam = { [HEADER]: 'function jumlahkan(n: {{masukan}}): number {' };
const askHolder = { [HEADER]: TYPED, ' total =': ' total: {{penampung}} =' };

const [squares, list] = js.practice!.change;
const [start, push] = list.edits;
const [even, factorial] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`n: number` artinya `n` harus angka. `: number` setelah kurung adalah tipe hasil fungsi.',
    '`let total = 0` sebenarnya sudah dianggap `number`, walau tipenya tidak ditulis.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function jumlahkan(n: number): {{hasilFungsi}} {' }, { hasilFungsi: returnType }),
    medium: typed(medium, askParam, { masukan: paramType() }),
    advanced: typed(advanced, askHolder, { penampung: holderType }),
    challenge: typed(challenge, { [HEADER]: TYPED }, {}, { 'let total = 0': firstLine }),
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED },
    hard: typedProblem(hard, { '(n)': '(n: number): number' }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => typed(s, { [HEADER]: 'function jumlahkan(n: number): {{hasilFungsi}} {' }, { hasilFungsi: returnType4 })),
    advanced: js.altTiers.advanced.map((s) => typed(s, askHolder, { penampung: holderType })),
    challenge: js.altTiers.challenge.map((s) => typed(s, askParam, { masukan: paramType() })),
  },
  practice: {
    ...js.practice!,
    change: [
      { ...squares, lineHints: { 1: 'Yang masuk dan yang keluar tetap satu angka.', ...squares.lineHints } },
      // The result becomes a list, so the header changes too. Turning the list round would take a fourth line.
      {
        ...list,
        edits: [
          {
            line: 1,
            answer: 'function jumlahkan(n: number): number[] {',
            wrongHints: {
              'function jumlahkan(n: number[]): number {': 'Yang berubah hasilnya, bukan yang masuk.',
              'function jumlahkan(n: number): string[] {': 'Daftarnya berisi angka, bukan teks.',
            },
          },
          {
            ...start,
            answer: 'let total: number[] = [];',
            wrongHints: {
              'let total: string[] = [];': 'Yang disimpan angka, bukan teks.',
              'let total: number[] = [n];': 'Daftarnya sudah berisi `n` sejak awal, padahal harus kosong.',
            },
          },
          push,
        ],
        lineHints: { ...list.lineHints, 7: 'Yang dikembalikan tetap isi `total`, urutannya tidak perlu diubah di sini.' },
        alsoOk: undefined,
        why: 'Hasilnya sekarang daftar angka, jadi tipe hasil, isi awal `total`, dan cara mengisinya ikut berubah.',
      },
    ],
  },
  siblings: [
    typedProblem(even, { '(n)': '(n: number): number' }),
    typedProblem(factorial, { '(n)': '(n: number): number' }),
  ],
};

export default lesson;
