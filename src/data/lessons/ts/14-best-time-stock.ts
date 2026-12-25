import type { AlgorithmLesson } from '../../../types/curriculum';
import js from '../14-best-time-stock';
import { slot, slotOf, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function untungMaks(harga) {';
const TYPED = 'function untungMaks(harga: number[]): number {';

const resultType = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  'number[]': 'Yang dikembalikan satu angka, bukan seluruh daftar.',
  string: '`untung` berisi angka, bukan teks.',
});
const resultType4 = slot('Tipe apa yang dikembalikan fungsi ini?', 'number', {
  'number[]': 'Yang dikembalikan satu angka, bukan seluruh daftar.',
  string: '`untung` berisi angka, bukan teks.',
  void: 'Fungsi `void` tidak boleh mengembalikan nilai.',
});
const paramType = slot('Tipe apa untuk `harga`?', 'number[]', {
  number: 'Satu angka tidak punya `harga[0]` dan `length`.',
  'string[]': 'Harganya jadi teks, tidak bisa dihitung sebagai angka.',
  string: '`harga[0]` jadi satu huruf, tidak bisa dihitung sebagai angka.',
});
const paramNested = slot('Tipe apa untuk `harga`?', 'number[]', {
  number: 'Satu angka tidak punya `length` dan `harga[i]`.',
  'string[]': 'Harganya jadi teks, tidak bisa dikurangkan.',
  string: '`harga[i]` jadi satu huruf, tidak bisa dikurangkan.',
});
const holderType = slot('Tipe apa untuk `untung`?', 'number', {
  'number[]': '`untung` menyimpan satu angka, bukan daftar.',
  string: '`0` itu angka, tidak bisa disimpan sebagai teks.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const untungLine = slot('Baris untuk menyiapkan hasil, beserta tipenya.', 'let untung: number = 0', {
  'const untung: number = 0': '`const` tidak bisa diisi ulang.',
  'let untung: number = -1': 'Jika datanya cuma satu, hasilnya jadi `-1`.',
  'let untung: string = 0': '`0` itu angka, ditolak untuk tipe `string`.',
});
const murahTyped = slot('Siapkan harga termurah awal, beserta tipenya.', 'let murah: number = harga[0]', {
  'let murah: number = 0': 'Tidak ada harga di bawah `0`.',
  'const murah: number = harga[0]': '`const` tidak bisa diisi ulang.',
  'let murah: number[] = harga[0]': '`harga[0]` satu angka, tidak cocok dengan tipe daftar.',
});

// The inherited explanations that the type checker changes.
const minSlot = slot('Fungsi `Math` apa yang menjaga harga termurah?', 'min', {
  max: 'Itu malah menyimpan harga termahal.',
  abs: '`abs` hanya menerima satu angka: ditolak pemeriksa tipe.',
  round: '`round` hanya menerima satu angka: ditolak pemeriksa tipe.',
});
const murahLine = slot('Baris untuk harga termurah awal.', 'let murah = harga[0]', {
  'let murah = 0': 'Tidak ada harga di bawah `0`.',
  'const murah = harga[0]': '`const` tidak bisa diisi ulang.',
  'let murah = harga': '`murah` jadi seluruh array, ditolak saat dipakai di `Math.min`.',
});
const lastLine = slot('Baris terakhir fungsi.', 'return untung', {
  'return murah': 'Itu harga termurah.',
  'return harga': 'Array ditolak: hasil fungsi ini harus `number`.',
  'return untung - murah': 'Harga beli sudah dikurangkan.',
});
const lastNested = slot('Baris terakhir fungsi.', 'return untung', {
  'return selisih': '`selisih` hanya ada di dalam loop.',
  'return harga': 'Array ditolak: hasil fungsi ini harus `number`.',
  'return i': '`i` hanya ada di dalam loop.',
});

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const askResult = (name: string) => ({ [HEADER]: `function untungMaks(harga: number[]): {{${name}}} {` });
const askParam = { [HEADER]: 'function untungMaks(harga: {{masukan}}): number {' };

const typedChallenge = typed(challenge, { [HEADER]: TYPED, 'let untung = 0': 'let untung: {{penampung}} = 0' }, { penampung: holderType }, { 'let murah = harga[0]': murahLine, 'return untung': lastLine });

const { read, test, change } = js.practice;
const [, loss] = change;
/** The type slot moves the slots behind it. */
const moved = (task: (typeof test)[number]) => ({ ...task, blank: slotOf(typedChallenge, challenge.blanks[task.blank].answer) });
const [difference, ones] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`number[]` artinya array yang isinya angka.',
    '`: number` setelah kurung `)` adalah tipe hasil fungsi.',
    '`let untung = 0` sebenarnya tidak wajib diberi tipe: TypeScript sudah tahu isinya `number`.',
  ],
  tiers: {
    easy: typed(easy, askResult('hasilFungsi'), { hasilFungsi: resultType }),
    medium: typed(medium, askParam, { masukan: paramType }, { min: minSlot }),
    advanced: typed(advanced, { [HEADER]: TYPED }, {}, { 'let murah = harga[0]': murahTyped }),
    challenge: typedChallenge,
    prehard: { ...prehard, lang: 'ts', headerLine: TYPED },
    hard: typedProblem(hard, { '(harga)': '(harga: number[]): number' }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => typed(s, askResult('hasilFungsi'), { hasilFungsi: resultType4 })),
    advanced: js.altTiers.advanced.map((s) => typed(s, askParam, { masukan: paramNested })),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: TYPED }, {}, { 'let untung = 0': untungLine, 'return untung': lastNested })),
  },
  practice: {
    read,
    test: [moved(test[0]), moved(test[1])],
    change: [
      {
        request: 'Harga sekarang ditulis dalam ribuan rupiah, misalnya `8` berarti 8000. Jawabannya diminta dalam rupiah penuh: `[8, 3, 6, 2, 7]` hasilnya `5000`.',
        tests: [
          { args: [[8, 3, 6, 2, 7]], expected: 5000 },
          { args: [[2, 9, 1, 5]], expected: 7000 },
          { args: [[9, 7, 4]], expected: 0 },
          { args: [[]], expected: 0 },
        ],
        edits: [
          {
            line: 8,
            answer: 'return untung * 1000;',
            wrongHints: {
              'return untung + 1000;': 'Untung `5` jadi `1005`, bukan `5000`.',
              'return murah * 1000;': 'Yang keluar harga termurah, bukan untung.',
            },
          },
        ],
        lineHints: {
          1: 'Yang masuk dan keluar tetap angka, jadi tipenya tidak berubah.',
          3: '`0` ribu sama saja dengan `0` rupiah.',
          4: 'Semua hari tetap diperiksa seperti biasa.',
        },
        alsoOk: {
          2: 'Bisa juga di sini, tapi setiap harga yang dibaca harus ikut dikali: tiga baris.',
          5: 'Bisa juga di sini, tapi setiap harga yang dibaca harus ikut dikali: tiga baris.',
          6: 'Bisa juga di sini, dengan mengalikan selisih harganya sebelum dibandingkan.',
        },
        missed: 'Coba `[2, 9]`. Untungnya 7 ribu, jadi hasilnya harus `7000`.',
        why: 'Semua harga memakai satuan yang sama, jadi cukup hasil akhirnya dikali 1000.',
      },
      loss,
    ],
  },
  siblings: [
    typedProblem(difference, { '(arr)': '(arr: number[]): number' }),
    typedProblem(ones, { '(arr)': '(arr: number[]): number' }),
  ],
};

export default lesson;
