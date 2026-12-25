import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../04-reverse-string';
import { slot, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function balikTeks(str) {';
const TYPED = 'function balikTeks(str: string): string {';

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'string', {
  number: 'Yang dikembalikan `hasil`, isinya teks, bukan angka.',
  'string[]': '`hasil` satu teks, bukan array.',
});
const textType = slot('Tipe apa untuk `hasil`?', 'string', {
  number: "Teks kosong `''` bukan angka, jadi ditolak.",
  'string[]': "`''` adalah satu teks, bukan array teks.",
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const paramType = slot('Tipe apa untuk `str`?', 'string', {
  number: 'Angka tidak punya `length`, jadi ditolak.',
  boolean: '`boolean` tidak punya `length` dan tidak bisa dibaca per huruf.',
  object: '`object` tidak dijamin punya `length`, jadi ditolak.',
});
const forLine = slot('Buka loop dari karakter terakhir, dengan tipe untuk `i`:', 'for (let i: number = str.length - 1', {
  'for (let i: number = str.length': 'Posisi itu ada di luar teks.',
  'for (const i: number = str.length - 1': '`i` harus berkurang, `const` tidak bisa diubah.',
  'for (let i: string = str.length - 1': 'Posisi itu angka, tidak bisa disimpan sebagai `string`.',
});
const forwardLine = slot('Kali ini jalan maju. Buka loop dari karakter pertama, dengan tipe untuk `i`:', 'for (let i: number = 0', {
  'for (let i: number = 1': 'Karakter pertama akan terlewat.',
  'for (const i: number = 0': '`i` harus bertambah, `const` tidak bisa diubah.',
  'for (let i: string = 0': 'Posisi itu angka, tidak bisa disimpan sebagai `string`.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const hasilType = (stage: GuidedStage) => typed(stage, { [HEADER]: TYPED, 'let hasil =': 'let hasil: {{penampung}} =' }, { penampung: textType });
const parameter = (stage: GuidedStage) => typed(stage, { [HEADER]: 'function balikTeks(str: {{masukan}}): string {' }, { masukan: paramType });
const [words, integer] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    "`let hasil = ''` sudah dianggap bertipe `string`, jadi `: string` boleh tidak ditulis.",
    'TypeScript menganggap `str[i]` bertipe `string`, padahal di luar teks isinya `undefined`.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function balikTeks(str: string): {{hasilFungsi}} {' }, { hasilFungsi: returnType }),
    medium: hasilType(medium),
    advanced: parameter(advanced),
    challenge: typed(challenge, { [HEADER]: TYPED }, {}, { 'for (let i = str.length - 1': forLine }),
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED },
    hard: typedProblem(hard, { '(str)': '(str: string): string' }),
  },
  altTiers: {
    medium: js.altTiers.medium.map(hasilType),
    advanced: js.altTiers.advanced.map(parameter),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: TYPED }, {}, { 'for (let i = 0': forwardLine })),
  },
  siblings: [typedProblem(words, { '(teks)': '(teks: string): string' }), typedProblem(integer, { '(n)': '(n: number): number' })],
};

export default lesson;
