import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../17-longest-substring';
import { retoken, slot, slotOf, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function substringUnik(str) {';
const TYPED = 'function substringUnik(str: string): number {';
const SET = { 'new Set()': 'new Set<string>()' };

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  string: 'Yang diminta panjang potongannya, bukan potongan teksnya.',
  'Set<string>': 'Itu tipe `jendela`. Yang diminta satu angka.',
});
const paramType = slot('Tipe apa untuk `str`?', 'string', {
  number: 'Angka tidak punya `length` dan tidak bisa dibaca per huruf.',
  'Set<string>': '`Set` tidak punya posisi, jadi `str[kanan]` tidak bisa.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const emptySet = slot('Siapkan penampung huruf yang masih kosong.', 'new Set<string>()', {
  'new Set<number>()': 'Yang disimpan huruf, bukan angka.',
  '[]': 'Array tidak punya `has` dan `add`.',
  'new Set(str)': 'Jendela harus kosong, bukan langsung berisi semua huruf.',
});
const windowLine = slot('Baris untuk menyiapkan jendela kosong.', 'const jendela = new Set<string>()', {
  'const jendela = new Set<number>()': 'Yang disimpan huruf, bukan angka.',
  'const jendela: string[] = []': 'Array tidak punya `has`, `add`, dan `delete`.',
  'const jendela: Set<string> = {}': '`{}` object biasa, bukan `Set`.',
});
const emptyMap = slot('Siapkan catatan huruf → posisi yang masih kosong.', 'new Map<string, number>()', {
  'new Map<number, string>()': 'Terbalik: kuncinya huruf, isinya posisi.',
  'new Set<string>()': '`Set` tidak menyimpan posisi.',
  '[]': 'Array tidak punya `has` dan `set`.',
});
const jump = slot('Ke mana `kiri` pindah tanpa pernah mundur?', 'Math.max(kiri, terakhir.get(huruf)! + 1)', {
  'terakhir.get(huruf)! + 1': '`kiri` bisa mundur ke huruf lama di luar jendela.',
  'Math.max(kiri, terakhir.get(huruf)!)': 'Huruf kembar yang lama masih ikut di jendela.',
  'Math.max(kiri, terakhir.get(huruf) + 1)': '`get` bisa menghasilkan `undefined`. Beri `!` karena `has` sudah memastikan hurufnya ada.',
});
const seenLine = slot('Baris catatan huruf untuk awal `i` ini.', 'const dilihat = new Set<string>()', {
  'const dilihat = new Set<number>()': 'Yang dicatat huruf, bukan angka.',
  'const dilihat = new Set(str)': 'Semua huruf dianggap sudah dilihat sejak awal.',
  'const dilihat: string[] = []': 'Array tidak punya `has` dan `add`.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const askParam = { [HEADER]: 'function substringUnik(str: {{masukan}}): number {' };
const main: GuidedStage = typed(challenge, { [HEADER]: TYPED, 'const jendela = new Set()': '{{jendelaBaru}}' }, { jendelaBaru: windowLine });

const { read, test, change } = js.practice!;
const [, unique] = change;
const [shortest, average] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`Set<string>` artinya `Set` yang isinya teks. Memasukkan angka langsung ditolak.',
    '`get` milik `Map` bisa menghasilkan `undefined`, jadi TypeScript menolak `+ 1` begitu saja. Tanda `!` berarti "saya yakin nilainya ada".',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function substringUnik(str: string): {{hasilFungsi}} {', ...SET }, { hasilFungsi: returnType }),
    medium: typed(medium, { ...askParam, '}}();': '}}<string>();' }, { masukan: paramType }),
    advanced: typed(advanced, { [HEADER]: TYPED }, {}, { 'new Set()': emptySet }),
    challenge: main,
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED, steps: retoken(prehard.steps, { Set: 'Set<string>', Map: 'Map<string, number>', Array: 'Array<string>' }) },
    hard: typedProblem(hard, { '(str)': '(str: string): number', ...SET }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => typed(s, { ...askParam, '}}();': '}}<string, number>();', 'get(huruf)': 'get(huruf)!' }, { masukan: paramType })),
    advanced: js.altTiers.advanced.map((s) => typed(s, { [HEADER]: TYPED }, {}, { 'new Map()': emptyMap, 'Math.max(kiri, terakhir.get(huruf) + 1)': jump })),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: TYPED }, {}, { 'const dilihat = new Set()': seenLine })),
  },
  practice: {
    read,
    test: [
      { ...test[0], blank: slotOf(main, 'while (jendela.has(str[kanan]))') },
      { ...test[1], blank: slotOf(main, 'terpanjang = Math.max(terpanjang, kanan - kiri + 1)') },
    ],
    change: [
      // JavaScript has "an array of numbers" here. With types that does need changes, and no run can show it.
      {
        request: 'Teksnya sekarang boleh berisi angka dan tanda baca, misalnya `a1!a`. Tetap tidak boleh ada yang kembar.',
        tests: [
          { args: ['a1!a'], expected: 3 },
          { args: ['2024'], expected: 3 },
          { args: ['!!'], expected: 1 },
        ],
        edits: [],
        lineHints: {
          1: '`string` berarti teks apa pun. Angka di dalam teks tetap teks.',
          2: 'Tiap karakter dari teks bertipe `string`, termasuk `1` dan `!`.',
          6: 'Cara mengecek kembar sama saja untuk angka dan tanda baca.',
        },
        why: 'Tidak ada yang perlu diganti. `"1"` dan `"!"` di dalam teks tetap bertipe `string`.',
      },
      {
        ...unique,
        edits: [
          {
            line: 1,
            answer: 'function substringUnik(str: string): boolean {',
            wrongHints: {
              'function substringUnik(str: boolean): number {': 'Yang berubah jawabannya, bukan yang masuk.',
              'function substringUnik(str: string): string {': '`true` dan `false` bukan teks.',
            },
          },
          ...unique.edits,
        ],
        why: 'Semua huruf berbeda berarti potongan terpanjangnya sepanjang teks itu sendiri. Karena jawabannya jadi `true` atau `false`, tipe hasilnya ikut berubah.',
      },
    ],
  },
  siblings: [
    typedProblem(shortest, { '(arr, target)': '(arr: number[], target: number): number' }),
    typedProblem(average, { '(arr, k)': '(arr: number[], k: number): number' }),
  ],
};

export default lesson;
