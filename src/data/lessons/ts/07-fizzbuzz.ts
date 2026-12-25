import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../07-fizzbuzz';
import { slot, slotOf, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function fizzBuzz(n) {';
const TYPED = 'function fizzBuzz(n: number): string[] {';
const LIST = { 'const hasil = []': 'const hasil: string[] = []' };

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'string[]', {
  string: '`string` berarti satu teks. Yang dikembalikan banyak teks dalam array.',
  'number[]': 'Isinya teks seperti `"1"` dan `"Fizz"`, bukan angka.',
});
const paramType = slot('Tipe apa untuk batas `n`?', 'number', {
  string: '`n` dibandingkan dengan `i`, jadi harus angka.',
  'number[]': '`n` hanya satu angka, bukan array.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const listType = slot('Tipe apa untuk array `hasil`?', 'string[]', {
  string: '`string` berarti satu teks, tidak punya `push`.',
  'number[]': 'Yang disimpan teks, bukan angka.',
  'string[][]': 'Itu array yang isinya array teks.',
});
const listLine = slot('Siapkan array hasil beserta tipenya.', 'const hasil: string[] = []', {
  'const hasil: number[] = []': 'Yang disimpan teks, jadi `push` ditolak.',
  "const hasil: string = ''": '`string` berarti satu teks, tidak punya `push`.',
  'const hasil: string[] = {}': '`{}` adalah object, bukan array.',
});

const medium = (stage: GuidedStage) => typed(stage, { [HEADER]: 'function fizzBuzz(n: {{batas}}): string[] {', ...LIST }, { batas: paramType });
const advanced = (stage: GuidedStage) =>
  typed(stage, { [HEADER]: TYPED, 'const hasil =': 'const hasil: {{penampung}} =' }, { penampung: listType });
const challenge = (stage: GuidedStage) => typed(stage, { [HEADER]: TYPED }, {}, { 'const hasil = []': listLine });

const { prehard, hard } = js.tiers;
const main = challenge(js.tiers.challenge);
const { read, test, change } = js.practice!;
const [grade, leap] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    'Tipe hanya diperiksa sebelum kode jalan. Saat jalan, kodenya sama dengan JavaScript.',
    '`string[]` artinya array berisi teks. Menyimpan angka ke dalamnya langsung ditolak, padahal di JavaScript diam-diam boleh.',
  ],
  tiers: {
    easy: typed(js.tiers.easy, { [HEADER]: 'function fizzBuzz(n: number): {{hasilFungsi}} {', ...LIST }, { hasilFungsi: returnType }),
    medium: medium(js.tiers.medium),
    advanced: advanced(js.tiers.advanced),
    challenge: main,
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED },
    hard: typedProblem(hard, { '(n)': '(n: number): string[]', ...LIST }),
  },
  altTiers: {
    medium: js.altTiers.medium.map(medium),
    advanced: js.altTiers.advanced.map(advanced),
    challenge: js.altTiers.challenge.map(challenge),
  },
  practice: {
    read,
    test: [
      { ...test[0], blank: slotOf(main, 'if (i % 15 === 0)') },
      { ...test[1], blank: slotOf(main, 'else if (i % 5 === 0)') },
    ],
    change,
  },
  siblings: [typedProblem(grade, { '(nilai)': '(nilai: number): string' }), typedProblem(leap, { '(tahun)': '(tahun: number): boolean' })],
};

export default lesson;
