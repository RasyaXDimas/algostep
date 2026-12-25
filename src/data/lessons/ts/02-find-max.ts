import type { AlgorithmLesson } from '../../../types/curriculum';
import js from '../02-find-max';
import { slot, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function cariMaks(arr) {';
const TYPED = 'function cariMaks(arr: number[]): number {';

const returnType = () => slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  'number[]': 'Yang dikembalikan satu angka, bukan seluruh daftar.',
  string: '`max` berisi angka, bukan teks.',
});
const returnType4 = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  'number[]': 'Yang dikembalikan satu angka, bukan seluruh daftar.',
  string: '`max` berisi angka, bukan teks.',
  void: 'Fungsi `void` tidak boleh mengembalikan nilai.',
});
const paramType = slot('Tipe apa untuk `arr`?', 'number[]', {
  number: 'Satu angka tidak punya isi untuk ditelusuri.',
  'string[]': 'Isinya jadi teks, padahal hasilnya harus `number`.',
  string: 'Teks bukan daftar angka. `max` jadi huruf, bukan `number`.',
});
const holderType = slot('Tipe apa untuk `max`?', 'number', {
  'number[]': '`max` menyimpan satu angka, bukan daftar.',
  string: 'Isi `arr` angka, tidak bisa disimpan sebagai teks.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const firstLine = slot('Siapkan penampung nilai terbesar beserta tipenya.', 'let max: number = arr[0]', {
  'let max: number = 0': 'Gagal untuk array yang isinya negatif semua.',
  'const max: number = arr[0]': '`max` akan berubah, `const` membuat error.',
  'let max: number[] = arr[0]': '`arr[0]` satu angka, tidak cocok dengan tipe daftar.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const askParam = { [HEADER]: 'function cariMaks(arr: {{masukan}}): number {' };
const askHolder = { [HEADER]: TYPED, ' max =': ' max: {{penampung}} =' };

const { test } = js.practice!;
const [smallest, decimals] = js.practice!.change;
const [minimum, altitude] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[]` artinya array yang isinya angka.',
    '`number` mencakup angka bulat, desimal, dan negatif. Tidak ada tipe khusus untuk desimal.',
    '`let max = arr[0]` sebenarnya tidak wajib diberi tipe: TypeScript sudah tahu isinya `number`.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function cariMaks(arr: number[]): {{hasilFungsi}} {' }, { hasilFungsi: returnType() }),
    medium: typed(medium, askParam, { masukan: paramType }),
    advanced: typed(advanced, askHolder, { penampung: holderType }),
    challenge: typed(challenge, { [HEADER]: TYPED }, {}, { 'let max = arr[0]': firstLine }),
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED },
    hard: typedProblem(hard, { '(arr)': '(arr: number[]): number' }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => typed(s, askParam, { masukan: paramType })),
    advanced: js.altTiers.advanced.map((s) => typed(s, askHolder, { penampung: holderType })),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: 'function cariMaks(arr: number[]): {{hasilFungsi}} {' }, { hasilFungsi: returnType4 })),
  },
  practice: {
    ...js.practice!,
    test: [{ ...test[0], option: 'let max: number = 0' }, test[1]],
    change: [
      smallest,
      {
        ...decimals,
        lineHints: {
          1: '`number` sudah mencakup angka desimal, jadi tipenya tetap.',
          4: '`>` juga membandingkan angka desimal dan negatif dengan benar.',
          5: 'Angkanya disimpan utuh, tidak dibulatkan.',
        },
        why: 'Tidak ada yang perlu diganti. Di TypeScript angka bulat dan desimal sama-sama bertipe `number`.',
      },
    ],
  },
  siblings: [
    typedProblem(minimum, { '(arr)': '(arr: number[]): number' }),
    typedProblem(altitude, { '(naik)': '(naik: number[]): number' }),
  ],
};

export default lesson;
