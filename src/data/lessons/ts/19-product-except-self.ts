import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../19-product-except-self';
import { slot, slotOf, typed, typedName, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function kaliTanpaDiri(arr) {';
const TYPED = 'function kaliTanpaDiri(arr: number[]): number[] {';
const LIST = { 'const hasil = []': 'const hasil: number[] = []' };

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number[]', {
  number: 'Itu satu angka. `return hasil` menyerahkan array, jadi ditolak.',
  'string[]': '`hasil` berisi angka, bukan teks, jadi ditolak.',
});
const paramType = slot('Tipe apa untuk `arr`?', 'number[]', {
  number: 'Satu angka tidak punya `length` dan tidak bisa dibaca per posisi.',
  'string[]': 'Teks tidak bisa dikalikan, jadi ditolak.',
  'boolean[]': '`true` atau `false` tidak bisa dikalikan, jadi ditolak.',
});
const listType = slot('Tipe apa untuk `hasil`?', 'number[]', {
  number: '`[]` itu array, tidak bisa disimpan di tipe `number`.',
  'string[]': 'Yang disimpan angka, bukan teks, jadi ditolak.',
  'number[][]': 'Itu array berisi array, padahal isinya angka biasa.',
});
const listLine = slot('Siapkan penampung hasil beserta tipenya.', 'const hasil: number[] = []', {
  'const hasil: number = []': '`[]` itu array, tidak bisa disimpan di tipe `number`.',
  'const hasil: string[] = []': 'Yang disimpan angka, bukan teks, jadi ditolak.',
  'const hasil: number[] = 0': '`0` itu satu angka, bukan array, jadi ditolak.',
});

const medium = (stage: GuidedStage) => typed(stage, { [HEADER]: 'function kaliTanpaDiri(arr: {{masukan}}): number[] {', ...LIST }, { masukan: paramType });
const advanced = (stage: GuidedStage) => typed(stage, { [HEADER]: TYPED, 'const hasil = []': 'const hasil: {{penampung}} = []' }, { penampung: listType });
const challenge = (stage: GuidedStage) => typed(stage, { [HEADER]: TYPED, 'const hasil = []': '{{baris}}' }, { baris: listLine });

const { easy, prehard, hard } = js.tiers;
const main = challenge(js.tiers.challenge);
const { read, test, change } = js.practice;
const [biggest, signs] = change;
const [maxEdit] = biggest.edits;
const [pivot, running] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[]` artinya array yang isinya angka. Memasukkan teks ke dalamnya ditolak.',
    '`hasil` diberi tipe `number[]` karena dari `[]` saja belum kelihatan isinya akan apa.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function kaliTanpaDiri(arr: number[]): {{hasilFungsi}} {', ...LIST }, { hasilFungsi: returnType }),
    medium: medium(js.tiers.medium),
    advanced: advanced(js.tiers.advanced),
    challenge: main,
    // Only where the list gets its name; later uses of the same name have no type.
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED, steps: { ...prehard.steps, ...typedName(prehard.steps, 's2', 'number[]') } },
    hard: typedProblem(hard, { '(arr)': '(arr: number[]): number[]', ...LIST }),
  },
  altTiers: {
    medium: js.altTiers.medium.map(medium),
    advanced: js.altTiers.advanced.map(advanced),
    challenge: js.altTiers.challenge.map(challenge),
  },
  practice: {
    read,
    test: [
      { ...test[0], blank: slotOf(main, 'for (let i = arr.length - 1; i >= 0; i--)') },
      { ...test[1], blank: slotOf(main, 'kanan *= arr[i]') },
    ],
    change: [
      {
        ...biggest,
        edits: [
          {
            line: 1,
            answer: 'function kaliTanpaDiri(arr: number[]): number {',
            wrongHints: {
              'function kaliTanpaDiri(arr: number): number {': 'Yang berubah hasilnya. Yang masuk tetap array.',
              'function kaliTanpaDiri(arr: number[]): string {': 'Hasil kali itu angka, bukan teks.',
            },
          },
          maxEdit,
        ],
        missed: 'Coba `[6, 7, 3]`: yang harus keluar satu angka. Apakah isi `return` dan tipe hasil di baris `function` sudah sama-sama cocok?',
        why: 'Hitungannya tetap sama, tinggal ambil angka terbesar dari `hasil`. Karena jawabannya sekarang satu angka, tipe hasilnya ikut berubah.',
      },
      { ...signs, lineHints: { 1: '`number[]` sudah mencakup `0` dan angka negatif.', ...signs.lineHints } },
    ],
  },
  siblings: [
    typedProblem(pivot, { '(arr)': '(arr: number[]): number' }),
    typedProblem(running, { '(arr)': '(arr: number[]): number[]', ...LIST }),
  ],
};

export default lesson;
