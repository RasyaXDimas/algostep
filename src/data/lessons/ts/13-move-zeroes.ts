import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../13-move-zeroes';
import { slot, typed, typedName, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function geserNol(arr) {';
const TYPED = 'function geserNol(arr: number[]): number[] {';

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number[]', {
  number: 'Itu satu angka, padahal yang dikembalikan array.',
  void: '`void` berarti tidak mengembalikan apa pun, jadi `return arr` ditolak.',
});
const paramType = slot('Tipe apa untuk `arr`?', 'number[]', {
  number: 'Satu angka tidak punya `length` dan `arr[i]`, jadi ditolak.',
  'string[]': 'Isinya angka. Membandingkan teks dengan `0` ditolak.',
  'Set<number>': '`Set` tidak punya `length` dan posisi, jadi ditolak.',
});
const resultType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number[]', {
  number: 'Itu satu angka. Mengembalikan array ditolak.',
  'string[]': 'Isinya angka, bukan teks, jadi ditolak.',
  void: '`void` berarti tidak mengembalikan apa pun, jadi `return` ditolak.',
});
const pointerLine = slot('Siapkan penunjuk tulis beserta tipenya.', 'let tulis: number = 0', {
  'let tulis: string = 0': '`0` angka, bukan teks, jadi ditolak.',
  'let tulis: number[] = 0': '`0` bukan array, jadi ditolak.',
  'let tulis: boolean = 0': '`boolean` hanya `true` atau `false`, jadi `0` ditolak.',
});
const returnLine = slot('Baris terakhir: apa yang dikembalikan?', 'return arr', {
  'return tulis': '`tulis` satu angka, ditolak karena hasilnya harus `number[]`.',
  'return arr.length': 'Panjang array itu satu angka, jadi ditolak.',
  'return arr[tulis]': 'Itu satu elemen bertipe `number`, jadi ditolak.',
});
const resultArrayType = slot('Tipe apa untuk `hasil`?', 'number[]', {
  number: 'Array kosong tidak bisa masuk ke satu angka, jadi ditolak.',
  'string[]': 'Memasukkan angka ke `string[]` ditolak.',
  'number[][]': 'Itu array berisi array. Angka biasa ditolak masuk.',
});
const emptyList = slot('Siapkan array baru yang masih kosong.', '[]', {
  arr: 'Array yang dibaca terus memanjang, loop tidak selesai.',
  '{}': '`{}` bukan array, jadi ditolak tipe `number[]`.',
  '0': '`0` bukan array, jadi ditolak tipe `number[]`.',
});
const emptyLine = slot('Siapkan array hasil beserta tipenya.', 'const hasil: number[] = []', {
  'const hasil: string[] = []': 'Memasukkan angka ke `string[]` ditolak.',
  'const hasil: number = []': '`[]` bukan satu angka, jadi ditolak.',
  'const hasil: number[] = arr.length': '`arr.length` satu angka, bukan array: ditolak.',
});
const keyword = slot('Keyword agar `x` berisi nilai tiap elemen?', 'of', {
  in: '`x` jadi teks (nomor indeks), ditolak masuk `number[]`.',
  '=': '`const x = arr` bukan bentuk loop.',
  ':': '`:` tidak dipakai untuk menelusuri array.',
});
const eachValue = slot('Ambil tiap nilai dari `arr`.', 'const x of arr', {
  'const x in arr': '`x` jadi teks (nomor indeks), ditolak masuk `number[]`.',
  'const x of hasil': '`hasil` masih kosong, tidak ada yang dibaca.',
  'const x of arr.length': 'Angka tidak bisa ditelusuri, jadi ditolak.',
});
const pickValue = slot('Nilai mana yang dimasukkan lebih dulu?', 'x !== 0', {
  'x === 0': 'Terbalik: nolnya yang dikumpulkan.',
  'x > 0': 'Angka negatif ikut terbuang.',
  'arr !== 0': 'Membandingkan array dengan angka ditolak.',
});
const storeValue = slot('Baris yang menyimpan nilai itu.', 'hasil.push(x)', {
  'hasil.unshift(x)': 'Urutannya terbalik.',
  'hasil = x': '`const` tidak bisa diisi ulang.',
  'hasil.push(arr)': 'Seluruh array ditolak masuk `number[]`.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const [altMedium] = js.altTiers.medium;
const [altAdvanced] = js.altTiers.advanced;
const [altChallenge] = js.altTiers.challenge;
const listStage = (stage: GuidedStage, slots: Record<string, ReturnType<typeof slot>>) =>
  typed(stage, { [HEADER]: TYPED }, {}, { 'const hasil = []': emptyLine, ...slots });

const { read, test, change } = js.practice;
const [count, nines] = change;
const [countEdit] = count.edits;
const [remove, parity] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[]` artinya array yang isinya angka. Memasukkan teks ke dalamnya ditolak.',
    'Tipe `number[]` tidak melarang isi `arr` diubah. `arr[i] = 0` tetap mengubah array asli milik pemanggil.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function geserNol(arr: number[]): {{hasilFungsi}} {' }, { hasilFungsi: returnType }),
    medium: typed(medium, { [HEADER]: 'function geserNol(arr: {{masukan}}): number[] {' }, { masukan: paramType }),
    advanced: typed(advanced, { [HEADER]: 'function geserNol(arr: number[]): {{hasilFungsi}} {' }, { hasilFungsi: resultType }),
    challenge: typed(challenge, { [HEADER]: TYPED }, {}, { 'let tulis = 0': pointerLine, 'return arr': returnLine }),
    prehard: {
      ...prehard,
      lang: 'ts',
      headerLine: TYPED,
      // Only the new list needs a type, where it gets its name.
      steps: {
        ...prehard.steps,
        ...typedName(prehard.steps, 'push1', 'number[]'),
        // With the type written, these two are rejected before anything runs.
        push3: {
          ...prehard.steps.push3,
          wrongHints: { ...prehard.steps.push3.wrongHints, '{}': '`{}` bukan array, jadi ditolak tipe `number[]`.', '0': '`0` bukan array, jadi ditolak tipe `number[]`.' },
        },
      },
    },
    hard: typedProblem(hard, { '(arr)': '(arr: number[]): number[]', 'const hasil =': 'const hasil: number[] =' }),
  },
  altTiers: {
    medium: [typed(altMedium, { [HEADER]: TYPED, 'const hasil =': 'const hasil: {{penampung}} =' }, { penampung: resultArrayType }, { '[]': emptyList, of: keyword })],
    advanced: [listStage(altAdvanced, { 'const x of arr': eachValue, 'x !== 0': pickValue })],
    challenge: [listStage(altChallenge, { 'hasil.push(x)': storeValue })],
  },
  practice: {
    read,
    test,
    change: [
      {
        ...count,
        edits: [
          {
            line: 1,
            answer: 'function geserNol(arr: number[]): number {',
            wrongHints: {
              'function geserNol(arr: number[]): string {': 'Banyaknya nol itu angka, bukan teks.',
              'function geserNol(arr: number): number {': 'Yang masuk tetap array. Satu angka tidak punya `length`.',
            },
          },
          countEdit,
        ],
        lineHints: {
          2: '`tulis` tetap angka yang mulai dari `0`.',
          6: '`tulis` tetap maju satu untuk tiap angka yang dipindahkan.',
          9: 'Perulangan ini boleh tetap ada. Yang berubah: apa yang diserahkan dan tipenya.',
        },
        alsoOk: {
          4: 'Bisa juga di sini, tapi syaratnya dibalik supaya `tulis` menghitung nol, dan `return` serta tipe hasil ikut diganti.',
        },
        missed: 'Coba `[5, 0, 0]`. Apakah yang keluar `2`, dan apakah tipe hasilnya juga cocok?',
        why: 'Banyaknya nol adalah panjang array dikurangi `tulis`. Karena hasilnya satu angka, tipe hasilnya jadi `number`.',
      },
      {
        ...nines,
        edits: [
          {
            ...nines.edits[0],
            wrongHints: {
              'if (arr[i] === 9) {': 'Terbalik: malah angka `9` yang dikumpulkan di depan.',
              "if (arr[i] !== '9') {": '`\'9\'` itu teks. Membandingkan angka dengan teks ditolak.',
            },
          },
          nines.edits[1],
        ],
      },
    ],
  },
  siblings: [
    typedProblem(remove, { '(arr, nilai)': '(arr: number[], nilai: number): number[]' }),
    typedProblem(parity, { '(arr)': '(arr: number[]): number[]', 'const hasil =': 'const hasil: number[] =' }),
  ],
};

export default lesson;
