import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../12-binary-search';
import { slot, slotOf, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function cariBiner(arr, target) {';
const TYPED = 'function cariBiner(arr: number[], target: number): number {';

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  boolean: '`tengah` angka, jadi `return tengah` ditolak.',
  'number[]': 'Yang dikembalikan satu posisi, bukan daftar.',
});
const listType = slot('Tipe apa untuk `arr`?', 'number[]', {
  number: 'Satu angka tidak punya `length` dan tidak bisa dibaca per posisi.',
  'string[]': 'Teks tidak boleh dibandingkan dengan `target` yang angka.',
  'number[][]': 'Tiap isinya jadi daftar, tidak bisa dibandingkan dengan `target`.',
});
const targetType = slot('Tipe apa untuk `target`?', 'number', {
  'number[]': '`target` satu angka, bukan daftar. Perbandingannya ditolak.',
  string: 'Isi `arr` angka, tidak boleh dibandingkan dengan teks.',
  boolean: '`boolean` hanya `true` atau `false`, tidak cocok dengan isi `arr`.',
});
const params = slot('Tipe apa untuk `arr` dan `target`?', 'arr: number[], target: number', {
  'arr: number, target: number[]': 'Terbalik: `arr` yang daftar, `target` satu angka.',
  'arr: string[], target: number': 'Isi `arr` jadi teks, tidak bisa dibandingkan dengan `target`.',
  'arr: number[], target: string': '`target` jadi teks, tidak bisa dibandingkan dengan isi `arr`.',
});
const returnType4 = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  boolean: 'Jawabannya posisi atau `-1`, keduanya angka.',
  string: '`kiri` angka, jadi tidak bisa dikembalikan sebagai teks.',
  void: 'Fungsi `void` tidak boleh mengembalikan nilai.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const main: GuidedStage = typed(challenge, { [HEADER]: 'function cariBiner({{masukan}}): number {' }, { masukan: params });
const { test } = js.practice!;
const [bySize, byId] = js.practice!.change;
const [insert, root] = js.siblings;
const OBJECTS = 'function cariBiner(arr: { id: number }[], target: number): number {';
const [idMatch, idLess] = byId.edits;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[]` artinya array yang isinya angka.',
    'Tidak ada tipe khusus bilangan bulat. Tanpa `Math.floor`, `tengah` bisa pecahan dan tetap lolos pemeriksa tipe.',
    'Membaca di luar array, misalnya `arr[arr.length]`, tetap dianggap `number`, padahal isinya `undefined`.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function cariBiner(arr: number[], target: number): {{hasilFungsi}} {' }, { hasilFungsi: returnType }),
    medium: typed(medium, { [HEADER]: 'function cariBiner(arr: {{daftar}}, target: number): number {' }, { daftar: listType }),
    advanced: typed(advanced, { [HEADER]: 'function cariBiner(arr: number[], target: {{dicari}}): number {' }, { dicari: targetType }),
    challenge: main,
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED },
    hard: typedProblem(hard, { '(arr, target)': '(arr: number[], target: number): number' }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => typed(s, { [HEADER]: 'function cariBiner(arr: number[], target: number): {{hasilFungsi}} {' }, { hasilFungsi: returnType4 })),
    advanced: js.altTiers.advanced.map((s) => typed(s, { [HEADER]: 'function cariBiner(arr: {{daftar}}, target: number): number {' }, { daftar: listType })),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: 'function cariBiner(arr: number[], target: {{dicari}}): number {' }, { dicari: targetType })),
  },
  practice: {
    ...js.practice!,
    test: [
      { ...test[0], blank: slotOf(main, 'while (kiri <= kanan)') },
      { ...test[1], blank: slotOf(main, 'if (arr[tengah] === target) return tengah') },
    ],
    change: [
      bySize,
      {
        ...byId,
        edits: [
          {
            line: 1,
            answer: OBJECTS,
            wrongHints: {
              'function cariBiner(arr: { id: number }, target: number): number {': 'Itu satu object, bukan daftar object. `arr.length` ditolak.',
              'function cariBiner(arr: { id: number }[], target: { id: number }): number {': '`target` hanya angka `id`, bukan object.',
            },
          },
          {
            ...idMatch,
            wrongHints: {
              'if (arr[tengah] === target.id) return tengah;': '`target` angka, tidak punya `id`. Ditolak pemeriksa tipe.',
              'if (tengah.id === target) return tengah;': '`tengah` angka posisi, tidak punya `id`. Ditolak pemeriksa tipe.',
            },
          },
          {
            ...idLess,
            wrongHints: {
              'if (arr[tengah] < target.id) {': '`target` angka, tidak punya `id`. Ditolak pemeriksa tipe.',
              'if (tengah.id < target) {': '`tengah` angka posisi, tidak punya `id`. Ditolak pemeriksa tipe.',
            },
          },
        ],
        lineHints: {
          ...byId.lineHints,
          13: '`-1` tetap jawaban untuk `id` yang tidak ada.',
        },
        alsoOk: undefined,
        why: 'Tipe `arr` berubah jadi daftar object, lalu yang dibandingkan `id` milik isi tengah. Posisinya tetap angka.',
      },
    ],
  },
  siblings: [
    typedProblem(insert, { '(arr, target)': '(arr: number[], target: number): number' }),
    typedProblem(root, { '(n)': '(n: number): number' }),
  ],
};

export default lesson;
