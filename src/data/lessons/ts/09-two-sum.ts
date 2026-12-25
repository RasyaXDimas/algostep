import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../09-two-sum';
import { retoken, slot, slotOf, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function duaAngka(arr, target) {';
const TYPED = 'function duaAngka(arr: number[], target: number): number[] {';
const MAP = 'new Map<number, number>()';
const GOT = { 'posisi.get(butuh), i': 'posisi.get(butuh)!, i' };

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number[]', {
  number: 'Yang dikembalikan array, jadi pemeriksa tipe menolak `number`.',
  boolean: 'Yang dikembalikan daftar indeks, bukan `true` atau `false`.',
});
const returnTypeOfFour = slot('Tipe apa yang dikembalikan fungsi ini?', 'number[]', {
  number: '`[i, j]` itu array, jadi pemeriksa tipe menolak `number`.',
  boolean: 'Yang dikembalikan daftar indeks, bukan `true` atau `false`.',
  'string[]': 'Indeks itu angka, bukan teks: `[i, j]` ditolak.',
});
const arrType = slot('Tipe apa untuk `arr`?', 'number[]', {
  number: 'Satu angka tidak punya `length` maupun indeks.',
  string: 'Huruf dari teks tidak bisa dicocokkan dengan `target` yang angka.',
  'string[]': 'Isinya jadi teks, tidak bisa dicocokkan dengan `target` yang angka.',
});
const targetType = slot('Tipe apa untuk `target`?', 'number', {
  'number[]': '`target` satu angka, bukan daftar angka.',
  string: 'Teks tidak bisa dipakai untuk hitungan ini.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const mapName = slot('Butuh struktur yang menyimpan pasangan angka → indeks.', 'Map', {
  Set: 'Ditolak: `Set` hanya punya satu tipe isi dan tidak punya `get`.',
  Array: 'Ditolak: `Array` hanya punya satu tipe isi dan tidak punya `has`.',
  String: 'Ditolak: `String` tidak menerima tipe di dalam `<...>`.',
});
const setMethod = slot('Method untuk menyimpan pasangan kunci dan nilai?', 'set', {
  add: 'Ditolak: `add` milik `Set`, `Map` tidak punya.',
  push: 'Ditolak: `push` milik array, `Map` tidak punya.',
  get: '`get` membaca, bukan menyimpan.',
});
const emptyMap = slot('Siapkan catatan angka → indeks yang masih kosong.', MAP, {
  'new Set<number>()': '`Set` tidak menyimpan indeks, dan tidak punya `get`.',
  '[]': 'Array tidak punya `has` dan `get`.',
  '{}': 'Object biasa tidak punya `has`, `get`, dan `set`.',
});
const found = slot('Indeks siapa saja yang dikembalikan, dan urutannya?', '[posisi.get(butuh)!, i]', {
  '[i, posisi.get(butuh)!]': 'Yang tercatat selalu lebih kiri, jadi harus di depan.',
  '[butuh, arr[i]]': 'Itu nilainya. Yang diminta indeks.',
  '[posisi.get(butuh), i]': '`get` bisa `undefined`, jadi ditolak tanpa tanda `!`.',
});
const remember = slot('Belum ketemu. Apa yang harus diingat untuk putaran berikutnya?', 'posisi.set(arr[i], i)', {
  'posisi.set(i, arr[i])': 'Terbalik: kuncinya harus nilai elemen, supaya bisa dicari lewat nilai.',
  'posisi.set(butuh, i)': 'Yang tercatat pasangannya, jadi pasangan yang berbeda tidak ketemu.',
  'posisi.add(arr[i])': 'Ditolak: `add` milik `Set`, `Map` tidak punya.',
});
const mapLine = slot('Baris untuk menyiapkan catatan.', `const posisi = ${MAP}`, {
  'const posisi = new Set<number>()': '`Set` tidak menyimpan indeks, dan tidak punya `get`.',
  'const posisi: number[] = []': 'Array tidak punya `has` dan `get`.',
  'const posisi: Map<number, number> = {}': '`{}` object biasa, bukan `Map`.',
});
const foundLine = slot('Baris saat pasangan ketemu.', 'return [posisi.get(butuh)!, i]', {
  'return [i, posisi.get(butuh)!]': 'Yang tercatat lebih kiri, taruh di depan.',
  'return [butuh, arr[i]]': 'Itu nilainya, bukan indeks.',
  'return [posisi.get(butuh), i]': '`get` bisa `undefined`, jadi ditolak tanpa tanda `!`.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const main: GuidedStage = typed(challenge, { [HEADER]: TYPED }, {}, { 'const posisi = new Map()': mapLine, 'return [posisi.get(butuh), i]': foundLine });

/** `get` can be undefined, so the whole call is one tap, with the `!` on it. */
function preHardSteps() {
  const steps = retoken(prehard.steps, { Map: 'Map<number, number>', Set: 'Set<number>', Array: 'Array<number>' });
  const idOf = (token: string) => Object.keys(steps).find((id) => token in steps[id].accept)!;
  const nextOf = (id: string) => Object.values(steps[id].accept)[0]!;
  const get = idOf('posisi.get');
  const open = nextOf(get);
  const key = nextOf(open);
  const close = nextOf(key);
  const call = 'posisi.get(butuh)!';
  steps[get] = {
    prompt: 'Indeks yang lebih kiri, dari catatan. `get` bisa `undefined`, padahal hasilnya `number[]`.',
    options: [call, 'posisi.get(butuh)', 'posisi.has(butuh)', 'arr[butuh]'],
    accept: { [call]: nextOf(close) },
    wrongHints: {
      'posisi.get(butuh)': 'Tanpa `!`, bisa `undefined`: pemeriksa tipe menolaknya.',
      'posisi.has(butuh)': '`has` hanya menjawab ada atau tidak.',
      'arr[butuh]': '`butuh` itu angka yang dicari, bukan indeksnya.',
    },
  };
  return Object.fromEntries(Object.entries(steps).filter(([id]) => ![open, key, close].includes(id)));
}

const { read, test, change } = js.practice!;
const [values, negative] = change;
const [twins, apart] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`Map<number, number>` artinya `Map` yang kuncinya angka dan isinya juga angka.',
    '`get` milik `Map` bisa menghasilkan `undefined`. Tanda `!` berarti "saya yakin nilainya ada", aman karena `has` sudah memeriksa.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function duaAngka(arr: number[], target: number): {{hasilFungsi}} {', 'new Map()': MAP, ...GOT }, { hasilFungsi: returnType }),
    medium: typed(
      medium,
      { [HEADER]: 'function duaAngka(arr: number[], target: {{sasaran}}): number[] {', '}}();': '}}<number, number>();', ...GOT },
      { sasaran: targetType },
      { Map: mapName, set: setMethod },
    ),
    advanced: typed(advanced, { [HEADER]: TYPED }, {}, { 'new Map()': emptyMap, '[posisi.get(butuh), i]': found, 'posisi.set(arr[i], i)': remember }),
    challenge: main,
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED, steps: preHardSteps() },
    hard: typedProblem(hard, { '(arr, target)': '(arr: number[], target: number): number[]', 'new Map()': MAP, ...GOT }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => typed(s, { [HEADER]: 'function duaAngka(arr: {{masukan}}, target: number): number[] {' }, { masukan: arrType })),
    advanced: js.altTiers.advanced.map((s) => typed(s, { [HEADER]: 'function duaAngka(arr: number[], target: number): {{hasilFungsi}} {' }, { hasilFungsi: returnTypeOfFour })),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: 'function duaAngka(arr: number[], target: {{sasaran}}): number[] {' }, { sasaran: targetType })),
  },
  practice: {
    read,
    test: [
      { ...test[0], blank: slotOf(main, 'if (posisi.has(butuh))') },
      { ...test[1], blank: slotOf(main, 'posisi.set(arr[i], i)') },
    ],
    change: [
      values,
      {
        ...negative,
        lineHints: {
          ...negative.lineHints,
          2: '`number` mencakup angka negatif, jadi `Map` ini sudah cocok.',
        },
        why: 'Tidak ada yang perlu diganti. Angka negatif tetap bertipe `number`, dan pengurangan serta `Map` bekerja sama.',
      },
    ],
  },
  siblings: [
    typedProblem(twins, { '(arr)': '(arr: number[]): boolean', 'new Set()': 'new Set<number>()' }),
    typedProblem(apart, { '(arr, k)': '(arr: number[], k: number): boolean', 'new Set()': 'new Set<number>()' }),
  ],
};

export default lesson;
