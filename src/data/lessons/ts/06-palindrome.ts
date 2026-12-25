import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../06-palindrome';
import { slot, slotOf, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function isPalindrom(str) {';
const TYPED = 'function isPalindrom(str: string): boolean {';

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'boolean', {
  string: 'Yang masuk memang teks, tapi jawabannya `true` atau `false`.',
  number: 'Fungsinya tidak mengembalikan angka, tapi `true` atau `false`.',
});
const paramType = slot('Tipe apa untuk `str`?', 'string', {
  number: 'Angka tidak punya `length`, jadi `str.length` ditolak.',
  boolean: '`boolean` hanya berisi `true` atau `false`, tidak punya `length`.',
  'string | number': 'Kalau `str` angka, tidak ada `length`. TypeScript menolaknya.',
});
const counterType = (name: string) =>
  slot(`Tipe apa untuk \`${name}\`?`, 'number', {
    string: 'Posisi berupa angka, tidak bisa disimpan sebagai `string`.',
    boolean: '`boolean` hanya berisi `true` atau `false`, bukan posisi.',
    'number[]': 'Itu daftar angka. Yang disimpan cuma satu posisi.',
  });
const headerLine = slot('Baris pertama fungsi, lengkap dengan tipenya.', 'function isPalindrom(str: string): boolean', {
  'function isPalindrom(str: string): string': 'Yang dikembalikan `true` atau `false`, bukan teks.',
  'function isPalindrom(str: number): boolean': 'Angka tidak punya `length`, jadi `str.length` ditolak.',
  'function isPalindrom(str: boolean): boolean': '`boolean` tidak punya `length` dan tidak bisa dibaca per huruf.',
});

const param = (stage: GuidedStage) => typed(stage, { [HEADER]: 'function isPalindrom(str: {{masukan}}): boolean {' }, { masukan: paramType });
const counter = (stage: GuidedStage, name: string) =>
  typed(stage, { [HEADER]: TYPED, [` ${name} = `]: ` ${name}: {{penghitung}} = ` }, { penghitung: counterType(name) });
const header = (stage: GuidedStage) => typed(stage, { [HEADER]: '{{kepala}} {' }, { kepala: headerLine });

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const main = header(challenge);
const { read, test, change } = js.practice!;
const [number, sentence] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    'TypeScript tidak punya tipe khusus untuk satu huruf. `str[left]` juga bertipe `string`.',
    '`let left = 0` tidak perlu ditulisi tipe. TypeScript sudah tahu itu `number` dari nilai awalnya.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function isPalindrom(str: string): {{hasilFungsi}} {' }, { hasilFungsi: returnType }),
    medium: param(medium),
    advanced: counter(advanced, 'right'),
    challenge: main,
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED },
    hard: typedProblem(hard, { '(str)': '(str: string): boolean' }),
  },
  altTiers: {
    medium: js.altTiers.medium.map(param),
    advanced: js.altTiers.advanced.map((s) => counter(s, 'i')),
    challenge: js.altTiers.challenge.map(header),
  },
  practice: {
    read,
    test: [
      { ...test[0], blank: slotOf(main, 'while (left < right)') },
      { ...test[1], blank: slotOf(main, 'return false') },
    ],
    change,
  },
  siblings: [
    typedProblem(number, { '(x)': '(x: number): boolean' }),
    typedProblem(sentence, { '(teks)': '(teks: string): boolean' }),
  ],
};

export default lesson;
