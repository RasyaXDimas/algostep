import type { AlgorithmLesson } from '../../../types/curriculum';
import js from '../03-count-even';
import { slot, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function hitungGenap(arr) {';
const TYPED = 'function hitungGenap(arr: number[]): number {';

const returnType = () => slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  'number[]': 'Yang dikembalikan banyaknya, satu angka, bukan daftar.',
  string: '`count` berisi angka, bukan teks.',
});
const returnType4 = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  'number[]': 'Yang dikembalikan banyaknya, satu angka, bukan daftar.',
  string: '`count` berisi angka, bukan teks.',
  void: 'Fungsi `void` tidak boleh mengembalikan nilai.',
});
const paramType = () => slot('Tipe apa untuk `arr`?', 'number[]', {
  number: 'Satu angka tidak punya isi untuk ditelusuri.',
  'string[]': 'Isinya jadi teks, TypeScript menolak `%` pada teks.',
  string: 'Teks bukan daftar angka, TypeScript menolak `%` pada hurufnya.',
});
const holderType = slot('Tipe apa untuk `count`?', 'number', {
  'number[]': '`count` menyimpan satu angka, bukan daftar.',
  string: '`count` diisi angka, tidak bisa disimpan sebagai teks.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const firstLine = slot('Siapkan penghitung beserta tipenya.', 'let count: number = 0', {
  'const count: number = 0': '`count` akan berubah, `const` membuat error.',
  'let count: number = 1': 'Hasilnya akan kelebihan satu.',
  'let count: string = 0': '`0` angka, tidak cocok dengan tipe `string`.',
});
// `keys()` replaces the `while` option: it type-checks, so "Uji" can use it (`for...in` does not).
const loopLine = slot('Telusuri semua nilai di array:', 'for (const x of arr)', {
  'for (const x in arr)': '`x` jadi teks, TypeScript menolak `x % 2`.',
  'for (const x of arr.keys())': '`keys()` memberi posisi `0`, `1`, `2`, bukan isi array.',
  'if (const x of arr)': '`if` bukan perulangan.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const askParam = { [HEADER]: 'function hitungGenap(arr: {{masukan}}): number {' };
const askHolder = { [HEADER]: TYPED, ' count =': ' count: {{penampung}} =' };

const { test } = js.practice!;
const [digits, jewels] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[]` artinya array yang isinya angka.',
    '`let count = 0` sebenarnya sudah dianggap `number`, walau tipenya tidak ditulis.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function hitungGenap(arr: number[]): {{hasilFungsi}} {' }, { hasilFungsi: returnType() }),
    medium: typed(medium, askParam, { masukan: paramType() }),
    advanced: typed(advanced, askHolder, { penampung: holderType }),
    challenge: typed(challenge, { [HEADER]: TYPED }, {}, { 'let count = 0': firstLine, 'for (const x of arr)': loopLine }),
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED },
    hard: typedProblem(hard, { '(arr)': '(arr: number[]): number' }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => typed(s, { [HEADER]: 'function hitungGenap(arr: number[]): {{hasilFungsi}} {' }, { hasilFungsi: returnType4 })),
    advanced: js.altTiers.advanced.map((s) => typed(s, askHolder, { penampung: holderType })),
    challenge: js.altTiers.challenge.map((s) => typed(s, askParam, { masukan: paramType() })),
  },
  practice: {
    ...js.practice!,
    test: [{ ...test[0], option: 'for (const x of arr.keys())' }, test[1]],
  },
  siblings: [
    typedProblem(digits, { '(arr)': '(arr: number[]): number' }),
    typedProblem(jewels, { '(permata, batu)': '(permata: string, batu: string): number' }),
  ],
};

export default lesson;
