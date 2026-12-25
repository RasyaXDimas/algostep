import type { AlgorithmLesson, AtomicStep, GuidedStage } from '../../../types/curriculum';
import js from '../20-number-of-islands';
import { slot, slotOf, typed, typedName, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function hitungPulau(grid)';
const TYPED = 'function hitungPulau(grid: number[][]): number';
const SWEEP = 'function sapu(b, k)';
const TYPED_SWEEP = 'function sapu(b: number, k: number): number';

const gridType = slot('Tipe apa untuk `grid`: baris-baris berisi angka?', 'number[][]', {
  'number[]': 'Itu satu baris angka saja, jadi `grid[b]` bukan baris.',
  string: 'Satu teks bukan peta berisi angka.',
});
const sweepType = slot('Tipe apa yang dikembalikan `sapu`?', 'number', {
  boolean: '`sapu` mengembalikan `0` atau `1` untuk dijumlahkan.',
  void: '`void` berarti tanpa hasil, padahal hasilnya ditambahkan.',
  string: 'Yang dikembalikan angka, bukan teks.',
});
const resultType = slot('Tipe apa yang dikembalikan `hitungPulau`?', 'number', {
  'number[]': 'Yang diminta satu angka, bukan daftar.',
  boolean: 'Jawabannya jumlah pulau, bukan `true` atau `false`.',
  'number[][]': 'Itu tipe petanya. Yang diminta jumlah pulau.',
});
const sweepLine = slot('Baris pembuka fungsi bantu, lengkap dengan tipenya.', TYPED_SWEEP, {
  [SWEEP]: 'Tanpa tipe, TypeScript menolak `b` dan `k`.',
  'function sapu(b: number, k: number): boolean': '`return 0` dan `return 1` bukan `boolean`.',
  'function sapu(b: string, k: string): number': 'Nomor baris dan kolom itu angka, `b - 1` ditolak.',
});
const markSlot = slot('Tandai sel ini supaya tidak dikunjungi lagi.', 'grid[b][k] = 0', {
  'grid[b][k] === 0': 'Itu membandingkan, sel tidak berubah.',
  'grid[b] = 0': 'Satu baris bertipe `number[]`, tidak bisa diisi angka.',
  'grid[k][b] = 0': 'Baris dan kolom tertukar.',
});
const stackType = slot('Tipe apa untuk `tumpukan`, daftar berisi pasangan angka?', 'number[][]', {
  'number[]': 'Isinya pasangan angka, bukan angka satu-satu.',
  'string[][]': 'Koordinat berupa angka, bukan teks.',
  number: 'Satu angka tidak bisa menyimpan banyak sel.',
});
const popSlot = slot('Keluarkan sel teratas.', 'tumpukan.pop()!', {
  'tumpukan.pop()': 'Bisa `undefined`, jadi TypeScript menolak memecahnya.',
  'tumpukan[0]!': 'Sel tidak dikeluarkan, jadi tumpukan tidak pernah habis.',
  'tumpukan.length': 'Itu angka, tidak bisa dipecah jadi `x` dan `y`.',
});
const popLine = slot('Baris mengambil koordinat teratas.', 'const [x, y] = tumpukan.pop()!', {
  'const [x, y] = tumpukan.pop()': 'Bisa `undefined`, jadi TypeScript menolak memecahnya.',
  'const [x, y] = tumpukan[0]!': 'Sel tidak dikeluarkan, jadi tumpukan tidak pernah habis.',
  'const [y, x] = tumpukan.pop()!': 'Baris dan kolom tertukar.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const askSweep = { [HEADER]: TYPED, [SWEEP]: 'function sapu(b: number, k: number): {{hasilSapu}}' };
// The loop over the rows is no longer a slot: the header of `sapu` takes its place.
const main: GuidedStage = typed(
  challenge,
  { [HEADER]: TYPED, [SWEEP]: '{{kepala}}', '{{3}} {': 'for (let b = 0; b < grid.length; b++) {' },
  { kepala: sweepLine },
);

/** `tumpukan.pop()!` is one tap: the `!` cannot follow an automatically typed `)`. */
function popWithMark(steps: Record<string, AtomicStep>): Record<string, AtomicStep> {
  const id = Object.keys(steps).find((key) => 'tumpukan.pop' in steps[key].accept)!;
  const open = steps[id].accept['tumpukan.pop']!;
  const close = steps[open].accept['(']!;
  const { [open]: _, [close]: closing, ...rest } = steps;
  return {
    ...rest,
    [id]: {
      ...steps[id],
      options: ['tumpukan.pop()!', 'tumpukan.pop()', 'tumpukan[0]!', 'tumpukan.length'],
      accept: { 'tumpukan.pop()!': closing.accept[')'] },
      wrongHints: popSlot.wrongHints,
    },
  };
}

const typedSteps = popWithMark(prehard.steps);

const { read, test, change } = js.practice!;
const [ponds, strings] = change;
const [stringGuard] = strings.edits;
const [area, fill] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[][]` artinya array yang isinya array angka: satu array untuk tiap baris peta.',
    '`pop()` bisa menghasilkan `undefined`, jadi TypeScript menolak memecahnya. Tanda `!` berarti "saya yakin ada isinya".',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function hitungPulau(grid: {{peta}}): number', [SWEEP]: TYPED_SWEEP }, { peta: gridType }),
    medium: typed(medium, askSweep, { hasilSapu: sweepType }),
    advanced: typed(
      advanced,
      { [HEADER]: 'function hitungPulau(grid: number[][]): {{hasil}}', [SWEEP]: TYPED_SWEEP },
      { hasil: resultType },
      { 'grid[b][k] = 0': markSlot },
    ),
    challenge: main,
    prehard: {
      ...prehard,
      lang: 'ts',
      headerLine: `${TYPED} {`,
      // Only the parameters of `sapu` get a type; later uses of `b` and `k` have none.
      steps: { ...typedSteps, ...typedName(typedSteps, 's4', 'number'), ...typedName(typedSteps, 's6', 'number') },
    },
    hard: typedProblem(hard, { '(grid)': '(grid: number[][]): number', 'sapu(b, k) {': 'sapu(b: number, k: number): number {', 'tumpukan.pop();': 'tumpukan.pop()!;' }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => typed(s, { [HEADER]: TYPED, 'const tumpukan =': 'const tumpukan: {{jenis}} =', '{{1}}();': '{{1}}()!;' }, { jenis: stackType })),
    advanced: js.altTiers.advanced.map((s) => typed(s, { [HEADER]: TYPED }, {}, { 'tumpukan.pop()': popSlot })),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: TYPED }, {}, { 'const [x, y] = tumpukan.pop()': popLine })),
  },
  practice: {
    read,
    test: [
      { ...test[0], blank: slotOf(main, 'for (let k = 0; k < grid[b].length; k++)') },
      { ...test[1], blank: slotOf(main, 'sapu(b + 1, k)') },
    ],
    change: [
      ponds,
      {
        ...strings,
        edits: [
          {
            line: 1,
            answer: 'function hitungPulau(grid: string[][]): number {',
            wrongHints: {
              'function hitungPulau(grid: string[]): number {': 'Itu satu baris teks saja, padahal petanya berbaris-baris.',
              'function hitungPulau(grid: number[][]): string {': 'Yang berubah isi petanya, bukan jawabannya.',
            },
          },
          stringGuard,
          {
            line: 4,
            answer: "grid[b][k] = '0';",
            wrongHints: {
              "grid[b][k] === '0';": 'Itu hanya membandingkan, sel tidak berubah.',
              "grid[b][k] = '1';": 'Sel tetap daratan, jadi disapu terus tanpa henti.',
            },
          },
        ],
        lineHints: {
          2: '`b` dan `k` tetap nomor baris dan kolom, jadi tetap `number`.',
          7: '`sapu` mengembalikan angka untuk dijumlahkan, bukan isi peta.',
          11: 'Yang dijumlahkan hasil `sapu`, bukan teks di peta.',
        },
        missed: "Coba `[['1']]`. Itu satu pulau. Periksa juga semua tempat yang memakai isi peta.",
        why: 'Petanya sekarang `string[][]`, jadi tipenya, syaratnya, dan tanda yang disimpan semuanya berupa teks.',
      },
    ],
  },
  siblings: [
    typedProblem(area, { '(grid)': '(grid: number[][]): number', 'luas(b, k) {': 'luas(b: number, k: number): number {' }),
    typedProblem(fill, { '(grid, b, k, warna)': '(grid: number[][], b: number, k: number, warna: number): number[][]', 'cat(x, y) {': 'cat(x: number, y: number): void {' }),
  ],
};

export default lesson;
