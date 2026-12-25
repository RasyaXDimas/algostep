import type { AlgorithmLesson, AtomicStep, GuidedStage } from '../../../types/curriculum';
import js from '../18-merge-sorted';
import { slot, slotOf, typed, typedName, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function gabungUrut(a, b) {';
const TYPED = 'function gabungUrut(a: number[], b: number[]): number[] {';
const LIST = { 'const hasil = []': 'const hasil: number[] = []' };

const listType = slot('Tipe apa untuk `hasil`?', 'number[]', {
  'string[]': '`hasil` diisi angka. Array teks menolaknya.',
  number: '`[]` bukan satu angka, jadi ditolak.',
});
const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number[]', {
  number: 'Yang dikembalikan banyak angka, bukan satu.',
  'string[]': 'Isinya angka, bukan teks.',
  'number[][]': 'Itu array berisi array. `hasil` hanya berisi angka.',
});
const paramA = slot('Tipe apa untuk `a`?', 'number[]', {
  number: 'Satu angka tidak punya `length` dan posisi.',
  'string[]': '`a[i]` jadi teks, tidak boleh dibandingkan dengan `b[j]`.',
  'number[][]': '`a[i]` jadi array, tidak boleh dibandingkan dengan angka.',
});
const paramB = slot('Tipe apa untuk `b`?', 'number[]', {
  number: 'Satu angka tidak punya `length` dan posisi.',
  'string[]': '`b[j]` jadi teks, tidak boleh dibandingkan dengan `a[i]`.',
  'number[][]': '`b[j]` jadi array, tidak boleh dibandingkan dengan `a[i]`.',
});
const emptyLine = slot('Baris untuk menyiapkan penampung kosong.', 'const hasil: number[] = []', {
  'const hasil: string[] = []': 'Angka tidak boleh masuk ke array teks.',
  'const hasil: number = []': '`[]` bukan satu angka, jadi ditolak.',
  'const hasil: number[] = {}': '`{}` object, bukan array.',
});
const copyLine = slot('Baris awal: `hasil` berisi semua angka `a`.', 'const hasil: number[] = [...a]', {
  'const hasil: number[] = []': 'Angka dari `a` tidak pernah masuk.',
  'const hasil: number[] = [a]': '`[a]` berisi array, bukan angka, jadi ditolak.',
  'const hasil: number[] = [...b]': 'Angka `b` masuk dua kali, `a` hilang.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const [intersection, squares] = js.siblings;

/** Gives wrong options of one slot the reason that holds in TypeScript. */
const reword = (stage: GuidedStage, hints: Record<string, string>): GuidedStage => ({
  ...stage,
  blanks: stage.blanks.map((b) => ({ ...b, wrongHints: Object.fromEntries(Object.entries(b.wrongHints).map(([o, h]) => [o, hints[o] ?? h])) })),
});
/** The same for Pre-Hard: `all` holds in every step, `at` only in the named one. */
const rewordSteps = (steps: Record<string, AtomicStep>, all: Record<string, string>, at: Record<string, Record<string, string>>): Record<string, AtomicStep> =>
  Object.fromEntries(Object.entries(steps).map(([id, step]) => [
    id,
    { ...step, wrongHints: Object.fromEntries(Object.entries(step.wrongHints).map(([o, h]) => [o, at[id]?.[o] ?? all[o] ?? h])) },
  ]));

const main: GuidedStage = typed(challenge, { [HEADER]: TYPED, 'const hasil = []': '{{penampung}}' }, { penampung: emptyLine });

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[]` artinya array yang isinya angka. Memasukkan teks ke dalamnya ditolak.',
    'Array kosong `[]` belum menunjukkan isinya, jadi tipenya kita tulis sendiri: `const hasil: number[] = []`.',
    'Membaca di luar array, misalnya `b[b.length]`, tidak ditolak TypeScript. Hasilnya `undefined` saat dijalankan.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: TYPED, 'const hasil = []': 'const hasil: {{penampung}} = []' }, { penampung: listType }),
    medium: reword(
      typed(medium, { [HEADER]: 'function gabungUrut(a: number[], b: number[]): {{hasilFungsi}} {', ...LIST }, { hasilFungsi: returnType }),
      {
        '??': 'Ditolak: sisi kiri `??` tidak mungkin kosong, jadi sisi kanan sia-sia.',
        add: 'Array tidak punya `add`, jadi ditolak.',
      },
    ),
    advanced: typed(advanced, { [HEADER]: 'function gabungUrut(a: {{masukan}}, b: number[]): number[] {', ...LIST }, { masukan: paramA }),
    challenge: main,
    prehard: {
      ...prehard,
      lang: 'ts',
      headerLine: TYPED,
      steps: rewordSteps(
        { ...prehard.steps, ...typedName(prehard.steps, 's2', 'number[]') },
        {
          '??': 'Ditolak: sisi kiri `??` tidak mungkin kosong.',
          'hasil.pop': '`pop` tidak menerima isian, jadi ditolak.',
          'hasil.shift': '`shift` tidak menerima isian, jadi ditolak.',
          'hasil.join': '`join` meminta teks pemisah, bukan array angka.',
          'a.shift': '`shift` tidak menerima isian, jadi ditolak.',
          'b.pop': '`pop` tidak menerima isian, jadi ditolak.',
        },
        {
          s4: { '{}': '`{}` bukan array, jadi ditolak.', '0': 'Angka `0` bukan array, jadi ditolak.' },
          s50: { 'hasil.push': '`push` di sini minta angka, bukan array. Ditolak.', 'hasil.slice': '`slice` minta nomor posisi, bukan array. Ditolak.' },
          insert6: { in: '`in` memberi posisi berupa teks, tidak boleh dibandingkan dengan angka.' },
          insert25: { b: '`b` itu array, tidak bisa dikurangi.' },
          insert28: { 'hasil.slice': '`slice` tidak menerima tiga isian, jadi ditolak.' },
        },
      ),
    },
    hard: typedProblem(hard, { '(a, b)': '(a: number[], b: number[]): number[]', ...LIST }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) =>
      typed(s, { [HEADER]: 'function gabungUrut(a: number[], b: {{masukan}}): number[] {', ...LIST }, { masukan: paramB }),
    ),
    advanced: js.altTiers.advanced.map((s) => typed(s, { [HEADER]: 'function gabungUrut(a: number[], b: number[]): {{hasilFungsi}} {', ...LIST }, { hasilFungsi: returnType })),
    challenge: js.altTiers.challenge.map((s) =>
      reword(typed(s, { [HEADER]: TYPED }, {}, { 'const hasil = [...a]': copyLine }), {
        'const posisi = hasil.length': '`const` tidak boleh dikurangi, jadi `posisi--` ditolak.',
      }),
    ),
  },
  practice: {
    ...js.practice!,
    test: [
      { ...js.practice!.test[0], blank: slotOf(main, 'return hasil.concat(a.slice(i), b.slice(j))') },
      { ...js.practice!.test[1], blank: slotOf(main, 'while (i < a.length && j < b.length)') },
    ],
  },
  siblings: [
    typedProblem(intersection, { '(a, b)': '(a: number[], b: number[]): number[]', ...LIST }),
    typedProblem(squares, { '(arr)': '(arr: number[]): number[]', 'new Array(arr.length)': 'new Array<number>(arr.length)' }),
  ],
};

export default lesson;
