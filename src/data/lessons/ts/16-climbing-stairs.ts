import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../16-climbing-stairs';
import { slot, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function caraNaik(n) {';
const TYPED = 'function caraNaik(n: number): number {';

const paramType = {
  string: '`i <= n` membandingkan angka dengan teks, jadi ditolak pemeriksa tipe.',
  boolean: '`boolean` hanya `true` atau `false`, tidak bisa jadi batas loop.',
};
const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  string: 'Yang dikembalikan banyaknya cara, yaitu angka, bukan teks.',
  boolean: 'Jawabannya angka, bukan `true` atau `false`.',
  void: '`void` berarti tidak mengembalikan apa-apa.',
});
const sekarangLine = slot('Siapkan cara untuk `1` anak tangga beserta tipenya.', 'let sekarang: number = 1', {
  'let sekarang: number = 2': '`1` anak tangga hanya punya satu cara.',
  'const sekarang: number = 1': '`const` tidak bisa diisi ulang, jadi ditolak pemeriksa tipe.',
  'let sekarang: string = 1': '`1` bukan teks, jadi ditolak pemeriksa tipe.',
});
const headerLine = slot('Baris pembuka fungsi, lengkap dengan tipenya.', 'function caraNaik(n: number): number', {
  'function caraNaik(n: string): number': '`i <= n` membandingkan angka dengan teks: ditolak pemeriksa tipe.',
  'function caraNaik(n: number): string': 'Fungsinya mengembalikan angka, bukan teks.',
  'function caraNaik(n): number': '`n` tanpa tipe ditolak pemeriksa tipe.',
});
const tableType = slot('Tipe apa untuk daftar `cara`?', 'number[]', {
  number: '`number` itu satu angka, bukan daftar.',
  'string[]': 'Isinya banyaknya cara, yaitu angka, bukan teks.',
  'number[][]': 'Itu array yang isinya array angka.',
});
const tableLine = slot('Siapkan tabel untuk `0` dan `1` anak tangga, beserta tipenya.', 'const cara: number[] = [1, 1]', {
  'const cara: number[] = [0, 1]': 'Diam di bawah dihitung satu cara.',
  'const cara: number[] = [1, 2]': 'Satu anak tangga hanya punya satu cara.',
  'const cara: number = [1, 1]': '`number` itu satu angka, bukan daftar: ditolak pemeriksa tipe.',
});

/** Inherited wrong options that the type checker now refuses. */
const REFUSED: Record<string, string> = {
  const: '`const` tidak bisa diisi ulang, jadi ditolak pemeriksa tipe.',
  return: '`sekarang` jadi tidak pernah dibuat, ditolak pemeriksa tipe.',
  'const sebelum = 1': '`const` tidak bisa diisi ulang, jadi ditolak pemeriksa tipe.',
  'return cara': 'Itu seluruh tabel, bukan angka: ditolak pemeriksa tipe.',
  'if (n >= 2)': '`if` tidak membuat `i`, jadi ditolak pemeriksa tipe.',
};
/** `keys`: the options of this stage that need the new text. */
const refused = (stage: GuidedStage, ...keys: string[]): GuidedStage => ({
  ...stage,
  blanks: stage.blanks.map((b) => ({
    ...b,
    wrongHints: Object.fromEntries(Object.entries(b.wrongHints).map(([option, hint]) => [option, keys.includes(option) ? REFUSED[option] : hint])),
  })),
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const [mediumAlt] = js.altTiers.medium;
const [advancedAlt] = js.altTiers.advanced;
const [challengeAlt] = js.altTiers.challenge;
const { read, test, change } = js.practice;
const [fibo, cheapest] = js.siblings;

const [last, result] = Object.entries(prehard.steps).find(([, step]) => 'cara[n]' in step.accept)!;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`n: number` artinya `n` harus angka. Kalau diberi teks, pemeriksa tipe menolaknya.',
    '`: number` setelah kurung menyatakan bahwa hasil fungsinya juga angka.',
    '`number[]` artinya array yang semua isinya angka.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function caraNaik(n: {{tipeN}}): number {' }, { tipeN: slot('Tipe apa untuk `n`, tinggi tangga?', 'number', paramType) }),
    medium: typed(refused(medium, 'const', 'return'), { [HEADER]: 'function caraNaik(n: number): {{hasil}} {' }, { hasil: returnType }),
    advanced: typed(refused(advanced, 'const sebelum = 1'), { [HEADER]: TYPED }, {}, { 'let sekarang = 1': sekarangLine }),
    challenge: typed(refused(challenge, 'const sebelum = 1'), { [HEADER]: '{{kepala}} {' }, { kepala: headerLine }),
    prehard: {
      ...prehard,
      lang: 'ts',
      headerLine: TYPED,
      steps: { ...prehard.steps, [last]: { ...result, wrongHints: { ...result.wrongHints, cara: 'Itu seluruh daftar, bukan angka: ditolak pemeriksa tipe.' } } },
    },
    hard: typedProblem(hard, { '(n)': '(n: number): number' }),
  },
  altTiers: {
    medium: [typed(mediumAlt, { [HEADER]: TYPED, 'const cara =': 'const cara: {{daftar}} =' }, { daftar: tableType })],
    advanced: [typed(refused(advancedAlt, 'return cara'), { [HEADER]: TYPED }, {}, { 'const cara = [1, 1]': tableLine })],
    challenge: [typed(refused(challengeAlt, 'return cara', 'if (n >= 2)'), { [HEADER]: 'function caraNaik(n: {{tipeN}}): number {' }, {
      tipeN: slot('Parameter `n` menerima nilai bertipe apa?', 'number', { ...paramType, 'number[]': '`n` satu angka, bukan daftar angka.' }),
    })],
  },
  practice: {
    read,
    // The header is a slot in this Challenge stage, so the other slots are one further.
    test: [{ ...test[0], blank: test[0].blank + 1 }, { ...test[1], blank: test[1].blank + 1 }],
    change,
  },
  siblings: [typedProblem(fibo, { '(n)': '(n: number): number' }), typedProblem(cheapest, { '(biaya)': '(biaya: number[]): number' })],
};

export default lesson;
