import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../05-linear-search';
import { slot, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function cariIndeks(arr, target) {';
const TYPED = 'function cariIndeks(arr: number[], target: number): number {';

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  'number[]': 'Yang dikembalikan satu posisi, bukan array.',
  string: 'Posisi itu angka, bukan teks.',
});
const arrType = slot('Tipe apa untuk `arr`?', 'number[]', {
  number: 'Satu angka tidak punya `length` dan tidak bisa dibaca per posisi.',
  'string[]': 'Isinya jadi teks, tidak bisa dibandingkan dengan `target` yang angka.',
  'boolean[]': 'Isinya `true` atau `false`, tidak bisa dibandingkan dengan angka.',
});
const targetType = slot('Tipe apa untuk `target`?', 'number', {
  string: 'Teks tidak bisa dibandingkan `===` dengan isi array yang angka.',
  'number[]': '`target` itu satu angka, bukan array.',
  boolean: '`boolean` hanya `true` atau `false`, tidak bisa dibandingkan dengan angka.',
});
const resultType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  'number[]': 'Yang dikembalikan satu posisi, bukan array.',
  string: 'Posisi itu angka, bukan teks.',
  boolean: 'Jawabannya posisi, bukan `true` atau `false`.',
});
const startLine = slot('Deklarasikan posisi awal beserta tipenya.', 'let i: number = 0', {
  'let i: number = 1': 'Elemen pertama akan terlewat.',
  'const i: number = 0': '`i` harus bertambah, `const` tidak bisa diubah.',
  'let i: string = 0': 'Angka `0` tidak bisa disimpan sebagai `string`.',
});
const answerLine = slot('Siapkan jawaban "belum ketemu" beserta tipenya.', 'let posisi: number = -1', {
  'let posisi: number = 0': 'Jika tidak ketemu hasilnya `0`, seolah ada di elemen pertama.',
  'const posisi: number = -1': '`posisi` diubah saat ketemu, `const` membuat error.',
  'let posisi: string = -1': 'Angka `-1` tidak bisa disimpan sebagai `string`.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const param = (stage: GuidedStage, name: 'arr' | 'target') =>
  typed(
    stage,
    { [HEADER]: name === 'arr' ? 'function cariIndeks(arr: {{tipe}}, target: number): number {' : 'function cariIndeks(arr: number[], target: {{tipe}}): number {' },
    { tipe: name === 'arr' ? arrType : targetType },
  );

const { read, test, change } = js.practice!;
const [yesNo, byId] = change;
const TO_BOOLEAN = 'function cariIndeks(arr: number[], target: number): boolean {';
const [lastIndex, words] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[]` artinya array yang isinya angka.',
    'TypeScript menolak `===` antara dua tipe yang tidak mungkin sama, misalnya angka dan teks.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function cariIndeks(arr: number[], target: number): {{hasilFungsi}} {' }, { hasilFungsi: returnType }),
    medium: param(medium, 'arr'),
    advanced: param(advanced, 'target'),
    challenge: typed(challenge, { [HEADER]: TYPED }, {}, { 'let i = 0': startLine }),
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED },
    hard: typedProblem(hard, { '(arr, target)': '(arr: number[], target: number): number' }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => param(s, 'target')),
    advanced: js.altTiers.advanced.map((s) => typed(s, { [HEADER]: 'function cariIndeks(arr: number[], target: number): {{hasilFungsi}} {' }, { hasilFungsi: resultType })),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: TYPED }, {}, { 'let posisi = -1': answerLine })),
  },
  practice: {
    read,
    test,
    change: [
      {
        ...yesNo,
        edits: [
          {
            line: 1,
            answer: TO_BOOLEAN,
            wrongHints: {
              'function cariIndeks(arr: number[], target: number): string {': '`true` dan `false` bukan teks.',
              'function cariIndeks(arr: boolean[], target: boolean): number {': 'Yang berubah jawabannya, bukan yang masuk.',
            },
          },
          { ...yesNo.edits[0], wrongHints: { ...yesNo.edits[0].wrongHints, 'return target;': 'TypeScript menolaknya: `target` itu angka, bukan `boolean`.' } },
          yesNo.edits[1],
        ],
        why: 'Jawabannya sekarang `true` atau `false`, jadi tipe hasil dan kedua `return` ikut berubah.',
      },
      {
        ...byId,
        edits: [
          {
            line: 1,
            answer: 'function cariIndeks(arr: { id: number }[], target: number): number {',
            wrongHints: {
              'function cariIndeks(arr: { id: number }, target: number): number {': 'Itu satu object. Yang masuk tetap array berisi object.',
              'function cariIndeks(arr: number[], target: { id: number }): number {': 'Terbalik: isi array yang object, `target` tetap angka.',
            },
          },
          {
            ...byId.edits[0],
            wrongHints: {
              'if (arr[i] === target.id) {': 'TypeScript menolaknya: `target` itu angka, tidak punya `id`.',
              'if (arr.id === target) {': 'TypeScript menolaknya: `arr` itu seluruh array, tidak punya `id`.',
            },
          },
        ],
        lineHints: {
          4: byId.lineHints[4],
          7: '`-1` tetap berarti tidak ketemu. Yang perlu berubah: cara mencocokkan.',
        },
        alsoOk: { 2: byId.alsoOk![2] },
        why: 'Isi array sekarang object, jadi tipenya berubah dan yang dibandingkan `id` miliknya.',
      },
    ],
  },
  siblings: [
    typedProblem(lastIndex, { '(arr, target)': '(arr: number[], target: number): number' }),
    typedProblem(words, { '(kata, huruf)': '(kata: string[], huruf: string): number[]', 'const hasil = []': 'const hasil: number[] = []' }),
  ],
};

export default lesson;
