import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../10-valid-anagram';
import { slot, typed, typedName, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function isAnagram(a, b) {';
const TYPED = 'function isAnagram(a: string, b: string): boolean {';
const COUNTS = 'Record<string, number>';
const TABLE = { 'const hitung =': `const hitung: ${COUNTS} =` };
const ASK_A = { [HEADER]: 'function isAnagram(a: {{masukan}}, b: string): boolean {' };

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'boolean', {
  string: 'Yang masuk memang teks, tapi jawabannya `true` atau `false`.',
  number: 'Jawabannya `true` atau `false`, bukan angka.',
});
const returnType4 = slot('Tipe apa untuk hasil perbandingan di `return`?', 'boolean', {
  string: 'Perbandingan `===` menghasilkan `true` atau `false`, bukan teks.',
  number: 'Perbandingan `===` menghasilkan `true` atau `false`, bukan angka.',
  'string[]': 'Itu tipe `hurufA`. Yang dikembalikan hasil perbandingannya.',
});
const tableType = slot('Tipe apa untuk `hitung`: kuncinya huruf, isinya jumlah?', COUNTS, {
  'Record<string, string>': 'Isinya jumlah, jadi angka. Menyimpan angka di sini ditolak.',
  'string[]': 'Itu array teks. `{}` bukan array.',
  number: 'Satu angka tidak bisa diisi `{}`.',
});
const paramType = slot('Tipe apa untuk `a`?', 'string', {
  number: 'Angka tidak punya `length` dan tidak bisa dibaca per huruf.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
  [COUNTS]: 'Itu tipe catatan jumlah. `a` adalah teks.',
});
const splitParamType = slot('Tipe apa untuk `a`, yang akan dipecah dengan `split`?', 'string', {
  'string[]': 'Array tidak punya `split`. `a` masih berupa teks.',
  number: 'Angka tidak punya `split`.',
  boolean: '`boolean` tidak punya `split`.',
});
const tableLine = slot('Baris untuk menyiapkan catatan beserta tipenya.', `const hitung: ${COUNTS} = {}`, {
  'const hitung: number = 0': 'Satu angka tidak bisa menghitung tiap huruf.',
  'const hitung: Record<string, string> = {}': 'Jumlah berupa angka, jadi menyimpannya ditolak.',
  'const hitung: string[] = []': 'Array tidak bisa dibaca dengan kunci huruf: ditolak.',
});
const splitLine = slot('Baris yang memecah `a` menjadi huruf.', "const hurufA: string[] = a.split('')", {
  'const hurufA: string = a': 'Teks tidak punya `sort`.',
  "const hurufA: string = a.split('')": '`split` menghasilkan array, bukan satu teks: ditolak.',
  'const hurufA: number = a.length': 'Itu hanya panjangnya, tidak bisa diurutkan.',
});

const notBoolean = 'Ditolak: fungsi ini harus mengembalikan `boolean`.';
const easySlots = (stage: GuidedStage) => ({
  '0': slot(stage.blanks[1].question, '0', {
    '1': stage.blanks[1].wrongHints['1'],
    huruf: 'Ditolak: hasilnya bisa teks, padahal `hitung` menyimpan angka.',
  }),
  true: slot(stage.blanks[2].question, 'true', { false: stage.blanks[2].wrongHints.false, hitung: notBoolean }),
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;

/** The same slot with some explanations rewritten: those options no longer run with types. */
const rewrite = (stage: GuidedStage, index: number, hints: Record<string, string>) => {
  const blank = stage.blanks[index];
  return { [blank.answer]: { ...blank, wrongHints: { ...blank.wrongHints, ...hints } } };
};

const [first, ransom] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`Record<string, number>` artinya object yang kuncinya teks dan isinya angka.',
    'Menurut tipe itu `hitung[huruf]` selalu angka. Saat jalan, huruf yang belum tercatat tetap `undefined`.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function isAnagram(a: string, b: string): {{hasilFungsi}} {', ...TABLE }, { hasilFungsi: returnType }, easySlots(easy)),
    medium: typed(
      medium,
      { [HEADER]: TYPED, 'const hitung =': 'const hitung: {{catatan}} =' },
      { catatan: tableType },
      rewrite(medium, 1, { in: 'Ditolak: `for...in` tidak bisa dipakai pada `string`.' }),
    ),
    advanced: typed(advanced, { ...ASK_A, ...TABLE }, { masukan: paramType }, {
      ...rewrite(advanced, 1, {
        '0': 'Ditolak: angka `0` bukan `Record<string, number>`.',
        a: 'Ditolak: teks bukan `Record<string, number>`.',
        null: 'Ditolak: `null` tidak boleh mengisi catatan.',
      }),
      ...rewrite(advanced, 3, { '!b[huruf]': 'Ditolak: teks tidak bisa dibaca dengan kunci huruf.' }),
      ...rewrite(advanced, 4, { hitung: notBoolean, huruf: notBoolean }),
    }),
    challenge: typed(challenge, { [HEADER]: TYPED }, {}, {
      'const hitung = {}': tableLine,
      ...rewrite(challenge, 2, { 'hitung[huruf] = huruf': 'Ditolak: `huruf` teks, padahal isinya harus angka.' }),
      ...rewrite(challenge, 5, { 'return hitung': notBoolean }),
    }),
    prehard: {
      ...prehard,
      lang: 'ts',
      headerLine: TYPED,
      // Only where the table gets its name; later uses of the same name have no type.
      steps: { ...prehard.steps, ...typedName(prehard.steps, 's11', COUNTS) },
    },
    hard: typedProblem(hard, { '(a, b)': '(a: string, b: string): boolean', ...TABLE }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) =>
      typed(s, ASK_A, { masukan: splitParamType }, rewrite(s, 0, { slice: '`slice` meminta angka posisi, jadi `\'\'` ditolak.' })),
    ),
    advanced: js.altTiers.advanced.map((s) => typed(s, { [HEADER]: 'function isAnagram(a: string, b: string): {{hasilFungsi}} {' }, { hasilFungsi: returnType4 })),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: TYPED }, {}, { "const hurufA = a.split('')": splitLine })),
  },
  siblings: [
    typedProblem(first, { '(teks)': '(teks: string): number', ...TABLE }),
    typedProblem(ransom, { '(pesan, koran)': '(pesan: string, koran: string): boolean', 'const stok =': `const stok: ${COUNTS} =` }),
  ],
};

export default lesson;
