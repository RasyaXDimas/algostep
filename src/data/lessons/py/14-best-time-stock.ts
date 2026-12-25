import type { AlgorithmLesson, HardTestCase, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../14-best-time-stock';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [difference, ones] = js.siblings;
const { mission } = js.tiers.easy;

const prices = [8, 3, 6, 2, 7];
const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', murah: 8, untung: 0 }, array: prices, note: 'Harga hari pertama jadi harga termurah sementara.' },
  { stepLabel: 'x = 8', variables: { x: 8, murah: 8, untung: 0 }, array: prices, pointers: { x: 0 }, note: 'Jual di hari yang sama dengan beli: untungnya `0`.' },
  { stepLabel: 'x = 3', variables: { x: 3, murah: 3, untung: 0 }, array: prices, pointers: { x: 1 }, note: '`3` lebih murah dari `8`.' },
  { stepLabel: 'x = 6', variables: { x: 6, murah: 3, untung: 3 }, array: prices, pointers: { x: 2 }, note: 'Jual `6` setelah beli `3`: untung `3`.' },
  { stepLabel: 'x = 2', variables: { x: 2, murah: 2, untung: 3 }, array: prices, pointers: { x: 3 }, note: '`2` jadi harga termurah baru. Untung `3` tetap diingat.' },
  { stepLabel: 'x = 7', variables: { x: 7, murah: 2, untung: 5 }, array: prices, pointers: { x: 4 }, note: '`7 - 2 = 5`, lebih besar dari `3`. Hasil: `5`.' },
];
const pairTrace = js.tiers.prehard.traceByBranch.nested;

// --- Slots ---

const startMurah = () => slot('Siapkan harga termurah dengan harga hari pertama. List kosong tidak boleh error.', 'murah = harga[0] if harga else 0', {
  'murah = 0': 'Tidak ada harga di bawah `0`.',
  'murah = harga[0]': 'List kosong tidak punya isi pertama: `IndexError`.',
  'murah = len(harga) if harga else 0': 'Itu banyaknya hari, bukan sebuah harga.',
});

const updateMurah = () => slot('Perbarui harga termurah.', 'murah = min(murah, x)', {
  'murah = max(murah, x)': 'Itu menyimpan harga termahal.',
  'murah = x': 'Harga murah yang lama terlupakan.',
  'murah = min(untung, x)': '`untung` bukan harga.',
});

const updateUntung = () => slot('Perbarui untung terbesar.', 'untung = max(untung, x - murah)', {
  'untung = x - murah': 'Untung besar sebelumnya tertimpa.',
  'untung = max(untung, murah - x)': 'Terbalik: harga jual dikurangi harga beli.',
  'untung += x - murah': 'Itu menjumlahkan banyak transaksi.',
});

const startUntung = () => slot('Siapkan hasil sebelum ada transaksi.', 'untung = 0', {
  'untung = -1': 'Untuk list kosong hasilnya jadi `-1`.',
  'untung = harga[0]': 'Itu harga, bukan untung. List kosong malah `IndexError`.',
  'untung = []': 'List tidak bisa dibandingkan dengan angka.',
});

const endNested = () => slot('Baris terakhir fungsi.', 'return untung', {
  'return selisih': 'Itu pasangan terakhir saja. List kosong malah error.',
  'return harga': 'Yang keluar seluruh list harga.',
  'print(untung)': 'Angkanya hanya dicetak, hasil fungsinya `None`.',
});

const diffSlot = () => slot('Untung untuk pasangan ini?', 'harga[j] - harga[i]', {
  'harga[i] - harga[j]': 'Terbalik: harga jual dikurangi harga beli.',
  'j - i': 'Itu selisih hari, bukan selisih harga.',
  'harga[j] + harga[i]': 'Menjumlahkan harga bukan untung.',
});

const bestSlot = () => slot('Simpan yang terbaik.', 'max(untung, selisih)', {
  'min(untung, selisih)': '`untung` tidak pernah naik dari `0`.',
  selisih: 'Untung terbaik sebelumnya tertimpa.',
  'untung + selisih': 'Itu menjumlahkan semua pasangan.',
});

const sellLoop = () => slot('Telusuri hari jual untuk hari beli `i`.', 'for j in range(i + 1, len(harga))', {
  'for j in range(len(harga))': 'Jadi boleh menjual sebelum membeli.',
  'for j in range(1, len(harga))': 'Untuk `i` yang besar, jualnya sebelum beli.',
  'for j in range(i + 1, len(harga) - 1)': 'Hari terakhir tidak pernah jadi hari jual.',
});

// --- Pre-Hard ---

const assign = (extra: Record<string, string>): Link => ['=', 'Isi nilainya.', { '==': '`==` hanya membandingkan, tidak mengisi.', ...extra }];
const minus: Link = ['-', 'Untung itu harga jual … harga beli. Operatornya?', { '+': 'Dua harga tidak dijumlahkan.', '*': 'Tidak ada perkalian di sini.', '/': 'Tidak ada pembagian di sini.' }];
const result = (wrongHints: Record<string, string>): Link[] => [
  ['return', 'Semua hari sudah diperiksa. Serahkan hasilnya dengan?', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan satu angka.' }],
  ['untung', 'Apa yang diserahkan?', wrongHints],
];

const steps = pyChain([
  ['murah', 'Siapkan variabel pertama. Namanya?', { harga: '`harga` sudah dipakai parameter.', for: '`for` kata khusus Python, bukan nama.' }],
  assign({ '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }),
  ['harga', 'Harga termurah sebelum loop: diambil dari?', { len: '`len` tidak bisa dibuka dengan `[0]`: error.', x: '`x` belum punya nilai di sini.', untung: '`untung` belum dibuat di baris ini.' }],
  '[',
  ['0', 'Posisi hari pertama?', { '1': 'List berisi satu harga tidak punya posisi `1`.', '-1': 'Itu harga terakhir: beli bisa jadi sesudah jual.', len: '`len` bukan angka posisi.' }],
  ']',
  ['if', 'List kosong tidak punya isi pertama. Sambung dengan?', { for: '`for` tidak bisa memilih nilai di tengah baris: error.', while: '`while` tidak bisa memilih nilai di tengah baris: error.', or: '`harga[0]` tetap dibaca lebih dulu: list kosong `IndexError`.' }],
  ['harga', 'Isi pertama dipakai kalau apa yang ada isinya?', { x: '`x` belum punya nilai: `NameError`.', untung: '`untung` belum dibuat: `NameError`.', murah: '`murah` belum dibuat: `NameError`.' }],
  ['else', 'Kalau kosong, pakai nilai lain. Kata penyambungnya?', { elif: '`elif` tidak bisa dipakai di dalam satu baris: error.', or: 'Tanpa `else`, baris ini error.', and: 'Tanpa `else`, baris ini error.' }],
  ['0', 'Nilai aman untuk list kosong?', { 'harga[0]': 'List kosong tidak punya isi pertama: `IndexError`.', x: '`x` belum ada: list kosong jadi `NameError`.', untung: '`untung` belum dibuat: list kosong jadi error.' }],
  NL,
  ['untung', 'Siapkan penampung hasil. Namanya?', { harga: '`harga` sudah dipakai parameter.', murah: '`murah` sudah dipakai untuk harga termurah.', return: '`return` bukan nama variabel.' }],
  assign({ '-=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }),
  ['0', 'Sebelum ada transaksi, untungnya berapa?', { '1': 'Kalau tidak pernah untung, hasilnya malah `1`.', '-1': 'Untuk list kosong hasilnya jadi `-1`.', "float('inf')": 'Tidak ada untung yang lebih besar dari tak terhingga.' }],
  NL,
  ['for', 'Semua harga harus diperiksa. Mulai dengan?', { if: '`if` tidak membuat `x`: `NameError`.', while: '`while` tidak mengisi `x`: `NameError`.', return: 'Baris itu jadi error.' }],
  ['x', 'Nama untuk satu harga?', { harga: 'Itu list yang ditelusuri.', murah: '`x` jadi tidak pernah dibuat: `NameError`.', untung: 'Hasilnya tertimpa, dan `x` tidak pernah dibuat.' }],
  ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['harga', 'Yang ditelusuri?', { murah: 'Itu satu angka, tidak bisa ditelusuri.', range: '`range` tanpa kurung tidak bisa ditelusuri.', len: '`len` bukan sesuatu yang bisa ditelusuri.' }],
  ':',
  ['murah', 'Apa yang diperbarui lebih dulu?', { [OUT]: 'Loop ini belum punya isi.', x: 'Yang diganti `x`, `murah` tidak pernah berubah.', untung: 'Harga termurah tidak pernah diperbarui.' }],
  assign({ '+=': 'Harga jadi dijumlahkan.', '-=': 'Harga jadi dikurangi.' }),
  ['min', 'Pilih yang lebih murah.', { max: 'Itu harga termahal.', abs: '`abs` hanya menerima satu angka: error.', sum: '`sum` tidak menerima dua angka seperti ini: error.' }],
  '(',
  ['murah', 'Bandingkan yang lama…', { untung: '`untung` bukan harga.', harga: 'List tidak bisa dibandingkan dengan angka.', x: 'Harga murah yang lama terlupakan.' }],
  ',',
  ['x', '…dengan harga hari ini.', { harga: 'Angka tidak bisa dibandingkan dengan list.', untung: '`untung` bukan harga hari ini.', murah: '`murah` hanya dibandingkan dengan dirinya, tidak turun.' }],
  ')',
  NL,
  ['untung', 'Sekarang perbarui hasil.', { [OUT]: 'Masih di dalam loop: untung dicek tiap hari.', murah: '`murah` sudah diperbarui.', return: '`return` tidak bisa diisi nilai.' }],
  assign({ '+=': 'Untung lama ikut terjumlah.', '-=': 'Hasilnya jadi berkurang.' }),
  ['max', 'Pilih yang lebih besar.', { min: '`untung` tertahan di `0`.', abs: '`abs` hanya menerima satu angka: error.', sum: '`sum` tidak menerima dua angka seperti ini: error.' }],
  '(',
  ['untung', 'Bandingkan untung lama…', { murah: 'Itu harga, bukan untung.', harga: 'Angka tidak bisa dibandingkan dengan list.', '0': 'Untung lama tidak ikut dibandingkan.' }],
  ',',
  ['x', '…dengan untung jika dijual hari ini. Mulai dari?', { murah: 'Untung dimulai dari harga jual, bukan harga beli.', harga: 'List tidak bisa dikurangi angka.', untung: '`untung` bukan harga jual.' }],
  minus,
  ['murah', 'Dikurangi harga beli yang mana?', { untung: 'Itu hasil, bukan harga beli.', x: '`x - x` selalu `0`.', harga: 'Angka tidak bisa dikurangi list.' }],
  ')',
  NL,
  leave('Isi loop sudah lengkap. Lalu?', { return: 'Di dalam loop, fungsi berhenti di hari pertama.', murah: '`murah` sudah diperbarui untuk hari ini.', untung: 'Untung hari ini sudah disimpan.' }),
  ...result({ murah: 'Itu harga termurah, bukan untung.', x: 'Itu harga terakhir. List kosong malah error.', harga: 'Itu seluruh list.' }),
]);

const lenOfPrices = (inside: Record<string, string>): Link[] => [
  ['len', 'Batasnya dihitung dengan?', { harga: '`harga` itu list, tidak bisa dipanggil: error.', int: '`int` tidak bisa menghitung isi list: error.', list: '`list` tidak memberi angka batas: error.' }],
  '(',
  ['harga', 'Banyaknya isi dari apa?', inside],
  ')',
];
const inWord: Link = ['in', 'Ambil posisinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }];
const rangeWord: Link = ['range', 'Pembuat deret angka posisi?', { len: '`len(...)` di sini tidak memberi deret: error.', enumerate: '`enumerate` butuh isi yang bisa ditelusuri: error.', harga: '`harga` itu list, tidak bisa dipanggil: error.' }];
const price = (ask: string, position: Link): Link[] => [
  ['harga', ask, { j: '`j` itu angka, tidak punya posisi: error.', i: '`i` itu angka, tidak punya posisi: error.', untung: '`untung` itu angka, tidak punya posisi: error.' }],
  '[',
  position,
  ']',
];

const nestedRest: Link[] = [
  assign({ '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }),
  ['0', 'Sebelum ada transaksi, untungnya berapa?', { '1': 'Kalau tidak pernah untung, hasilnya malah `1`.', '-1': 'Untuk list kosong hasilnya jadi `-1`.', "float('inf')": 'Tidak ada untung yang lebih besar dari tak terhingga.' }],
  NL,
  ['for', 'Coba setiap hari beli. Mulai dengan?', { if: '`if` tidak membuat `i`: `NameError`.', while: '`while` tidak mengisi `i`: `NameError`.', return: 'Baris itu jadi error.' }],
  ['i', 'Nama untuk posisi hari beli?', { harga: 'Itu list harganya.', untung: '`i` jadi tidak pernah dibuat: error.', return: '`return` bukan nama variabel.' }],
  inWord,
  rangeWord,
  '(',
  ...lenOfPrices({ i: '`i` belum punya nilai: error.', untung: '`untung` itu angka, tidak punya panjang: error.', range: '`range` tanpa kurung tidak punya panjang: error.' }),
  ')',
  ':',
  ['for', 'Untuk tiap hari beli, coba hari jualnya.', { [OUT]: 'Loop hari beli belum punya isi.', if: '`if` tidak membuat `j`: `NameError`.', return: 'Baris itu jadi error.' }],
  ['j', 'Nama untuk posisi hari jual?', { i: '`j` jadi tidak pernah dibuat: error.', harga: '`j` jadi tidak pernah dibuat: error.', untung: '`j` jadi tidak pernah dibuat: error.' }],
  inWord,
  rangeWord,
  '(',
  ['i', 'Hari jual dihitung dari hari mana?', { '0': 'Hari jual bisa jatuh sebelum hari beli.', '1': 'Untuk `i` yang besar, jualnya sebelum beli.', j: '`j` belum punya nilai di sini: error.' }],
  ['+', 'Jual harus sesudah beli. Operatornya?', { '-': 'Jadi boleh menjual sebelum membeli.', '/': 'Hasil bagi itu desimal, `range` menolaknya.', ':': '`:` tidak bisa dipakai di dalam `range`.' }],
  ['1', 'Berapa hari paling cepat setelah beli?', { '2': 'Jual di keesokan harinya terlewat.', i: 'Banyak hari jual terlewat.', harga: 'Angka tidak bisa ditambah list: error.' }],
  ',',
  ...lenOfPrices({ i: '`i` itu angka, tidak punya panjang: error.', j: '`j` belum punya nilai: error.', untung: '`untung` itu angka, tidak punya panjang: error.' }),
  ')',
  ':',
  ['selisih', 'Nama untuk untung pasangan ini?', { [OUT]: 'Loop hari jual belum punya isi.', untung: '`selisih` jadi tidak pernah dibuat: error.', return: '`return` bukan nama variabel.' }],
  assign({ '+=': '`selisih` belum punya nilai.', '-=': '`selisih` belum punya nilai.' }),
  ...price('Untung dimulai dari harga jual. Diambil dari?', ['j', 'Posisi yang mana?', { i: 'Itu harga beli, selisihnya selalu `0`.', '0': 'Selalu harga hari pertama.', len: '`len` bukan angka posisi.' }]),
  minus,
  ...price('Harga beli diambil dari?', ['i', 'Posisi yang mana?', { j: 'Itu harga jual lagi, selisihnya selalu `0`.', '0': 'Belinya selalu di hari pertama.', '1': 'Belinya selalu di hari kedua.' }]),
  NL,
  ['if', 'Periksa apakah pasangan ini rekor baru.', { [OUT]: 'Masih di loop dalam: tiap pasangan dicek.', for: '`for` butuh `in`, jadi error.', return: 'Fungsi keluar di pasangan pertama.' }],
  ['selisih', 'Apa yang diuji?', { harga: 'List tidak bisa dibandingkan dengan angka.', i: 'Itu nomor hari beli, bukan untung.', j: 'Itu nomor hari jual, bukan untung.' }],
  ['>', 'Kapan rekor diganti?', { '<': 'Yang dicari untung terbesar.', '==': 'Rekor tidak pernah naik.', '!=': 'Untung yang lebih kecil ikut tersimpan.' }],
  ['untung', 'Dibandingkan dengan apa?', { selisih: 'Angka tidak lebih besar dari dirinya sendiri.', harga: 'Angka tidak bisa dibandingkan dengan list.', '0': 'Untung positif yang terakhir yang tersimpan.' }],
  ':',
  ['untung', 'Apa yang diganti?', { [OUT]: 'Cabang ini belum punya isi.', selisih: 'Terbalik: `untung` tetap `0`.', harga: 'List tertimpa, `untung` tidak berubah.' }],
  assign({ '+=': 'Rekor malah ditumpuk.', '-=': 'Rekor malah berkurang.' }),
  ['selisih', 'Rekor barunya?', { harga: 'Yang tersimpan seluruh list.', j: 'Itu nomor hari.', untung: 'Rekornya jadi tidak berubah.' }],
  NL,
  leave('Isi `if` sudah lengkap. Lalu?', { return: 'Fungsi berhenti di untung pertama.', else: '`else` harus sejajar dengan `if`, bukan di dalamnya.', untung: 'Rekornya sudah disimpan.' }),
  leave('Satu pasangan selesai dan tidak ada lagi untuk hari jual ini. Lalu?', { return: 'Fungsi berhenti setelah satu pasangan.', selisih: 'Untung pasangan ini sudah dihitung dan sudah dibandingkan.', j: '`for` sudah mengganti `j` sendiri.' }),
  leave('Semua hari jual untuk hari beli ini sudah dicoba. Lalu?', { return: 'Hanya hari beli pertama yang dicoba.', i: '`for` sudah mengganti `i` sendiri.', else: '`else` di sini menempel ke `for j`, padahal tidak ada lagi yang perlu dikerjakan.' }),
  ...result({ selisih: 'Itu pasangan terakhir saja. List kosong error.', harga: 'Itu seluruh list.', i: 'Itu nomor hari, bukan untung.' }),
];

// --- Practice ---

const [dicts, loss] = js.practice.change;

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };
const oneLoop = /^(?![\s\S]*\bfor\b[\s\S]*\bfor\b)[\s\S]*\b(for|while)\b/;
const twoLoops = /\bfor\b[\s\S]*\bfor\b/;
const emptyList = (tests: HardTestCase[]) => tests.map((t) => (t.label === 'Array kosong' ? { ...t, label: 'List kosong' } : t));

const GREEDY = "def untung_maks(harga):\n    murah = harga[0] if harga else 0\n    untung = 0\n    for x in harga:\n        murah = min(murah, x)\n        untung = max(untung, x - murah)\n    return untung";

const lesson: AlgorithmLesson = {
  id: 'best-time-stock',
  fnName: 'untung_maks',
  langNotes: [
    'Di Python `harga[0]` pada list kosong menghentikan program (`IndexError`). Di JavaScript hasilnya `undefined`.',
    '`a if harga else b` memilih `a` kalau `harga` ada isinya. List kosong dianggap salah, di JavaScript array kosong dianggap benar.',
    '`min(a, b)` dan `max(a, b)` langsung tersedia di Python, tanpa `Math.` di depannya.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def untung_maks(harga):
    murah = {{0}} if harga else 0
    untung = {{1}}
    for x in harga:
        murah = min(murah, x)
        untung = max(untung, x - {{2}})
    return untung`, 'py'),
      blanks: [
        slot('Sebelum loop, harga termurah yang sudah dilihat berapa?', 'harga[0]', {
          '0': 'Tidak ada harga di bawah `0`, jadi `murah` tidak pernah berubah.',
          'len(harga)': 'Itu banyaknya hari, bukan sebuah harga.',
        }),
        slot('Sebelum ada transaksi, untungnya berapa?', '0', {
          'harga[0]': 'Itu harga beli, bukan untung.',
          '-1': 'Untuk list kosong hasilnya jadi `-1`.',
        }),
        slot('Harga jual `x` dikurangi harga beli yang mana?', 'murah', {
          'harga[0]': 'Hari pertama belum tentu yang termurah.',
          untung: '`untung` adalah hasil, bukan harga beli.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`def untung_maks(harga):
    murah = {{0}} if harga else 0
    untung = 0
    for x {{1}} harga:
        murah = {{2}}(murah, x)
        untung = max(untung, {{3}})
    return {{4}}`, 'py'),
      blanks: [
        slot('Nilai awal `murah` kalau list ada isinya?', 'harga[0]', {
          '0': 'Tidak ada harga di bawah `0`, jadi `murah` tidak pernah berubah.',
          'len(harga)': 'Itu banyaknya hari, bukan sebuah harga.',
          harga: 'Seluruh list tidak bisa dibandingkan dengan angka.',
        }),
        slot('Kata untuk mengambil isi list satu per satu?', 'in', {
          of: '`of` bukan kata Python, kodenya error.',
          '=': '`for` di Python tidak memakai `=`, kodenya error.',
          is: '`is` hanya membandingkan, di sini kodenya error.',
        }),
        slot('Fungsi apa yang menjaga harga termurah?', 'min', {
          max: 'Itu malah menyimpan harga termahal.',
          abs: '`abs` hanya menerima satu angka: error.',
          sum: '`sum` tidak menerima dua angka seperti ini: error.',
        }),
        slot('Untung jika dijual hari ini?', 'x - murah', {
          'murah - x': 'Terbalik: untung itu harga jual dikurangi harga beli.',
          'x - harga[0]': 'Membeli selalu di hari pertama.',
          'x + murah': 'Menjumlahkan dua harga bukan untung.',
        }),
        slot('Apa yang dikembalikan?', 'untung', {
          murah: 'Itu harga termurah, bukan untung.',
          x: 'Itu harga terakhir saja. List kosong malah error.',
          'untung - murah': 'Harga beli sudah dikurangkan di dalam loop.',
        }),
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`def untung_maks(harga):
    {{0}}
    {{1}}
    for {{2}}:
        {{3}}
        {{4}}
    {{5}}`, 'py'),
      blanks: [
        startMurah(),
        startUntung(),
        slot('Ambil harganya satu per satu.', 'x in harga', {
          'x in range(harga)': '`range` butuh angka, bukan list: error.',
          'x in harga[:-1]': 'Hari terakhir tidak pernah jadi hari jual.',
          'harga in x': 'Terbalik: yang ditelusuri `harga`, bukan `x`.',
        }),
        updateMurah(),
        updateUntung(),
        slot('Baris terakhir fungsi.', 'return untung', {
          'return murah': 'Itu harga termurah.',
          'return x - murah': 'Itu untung hari terakhir saja. List kosong malah error.',
          'print(untung)': 'Angkanya hanya dicetak, hasil fungsinya `None`.',
        }),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`def untung_maks(harga):
    {{0}}
    untung = 0
    {{1}}:
        {{2}}
        {{3}}
    {{4}}`, 'py'),
      blanks: [
        startMurah(),
        slot('Baris loop untuk semua harga.', 'for x in harga', {
          'for x in harga[:-1]': 'Hari terakhir terlewat.',
          'for x in range(len(harga))': '`x` berisi nomor hari, bukan harga.',
          'if x in harga': '`x` belum ada: `NameError`.',
        }),
        updateMurah(),
        updateUntung(),
        slot('Baris terakhir fungsi.', 'return untung', {
          'return murah': 'Itu harga termurah.',
          'return harga': 'Itu seluruh list harga.',
          'return untung - murah': 'Harga beli sudah dikurangkan.',
        }),
      ],
      trace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def untung_maks(harga):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's1',
        {
          greedy: 'Kali ini cukup satu loop sambil mengingat harga beli terbaik. Apa nama variabel pertamanya?',
          nested: 'Kali ini coba tiap pasangan hari beli dan hari jual. Di luar loop hanya hasilnya yang disimpan. Apa namanya?',
        },
        'untung',
        { harga: '`harga` sudah dipakai parameter.', for: '`for` kata khusus Python, bukan nama.' },
        nestedRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { greedy: trace, nested: pairTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def untung_maks(harga):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        js.tiers.hard.hints[0],
        'murah = harga hari pertama, atau 0 jika list kosong\nuntung = 0\nuntuk tiap harga:\n  murah = yang terkecil dari murah dan harga itu\n  untung = yang terbesar dari untung dan harga itu - murah\nkembalikan untung',
      ],
      tests: emptyList(js.tiers.hard.tests),
      approaches: [
        { id: 'greedy', label: 'Greedy', complexity: 'O(n)', pattern: oneLoop },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: twoLoops, note: 'Benar, tetapi lambat untuk data panjang. Coba ingat harga termurah sejauh ini.' },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Greedy', code: GREEDY, expectPass: true },
        { name: 'Dua loop', code: 'def untung_maks(harga):\n    untung = 0\n    for i in range(len(harga)):\n        for j in range(i + 1, len(harga)):\n            untung = max(untung, harga[j] - harga[i])\n    return untung', expectPass: true },
        { name: 'Demo Bug (murah = 0)', code: GREEDY.replace('harga[0] if harga else 0', '0'), expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def untung_maks(harga):
    untung = 0
    for i in range(len(harga)):
        for j in range({{0}}, len(harga)):
            selisih = {{1}}
            if selisih {{2}} untung:
                untung = {{3}}
    return untung`, 'py'),
      blanks: [
        slot('Hari jual paling awal untuk pembelian di hari `i`?', 'i + 1', {
          '0': 'Jadi boleh menjual sebelum membeli.',
          '1': 'Untuk `i` yang besar, jualnya sebelum beli.',
          'i - 1': 'Itu hari sebelum membeli.',
        }),
        diffSlot(),
        slot('Kapan untung terbesar perlu diganti?', '>', {
          '<': 'Yang dicari untung terbesar, bukan terkecil.',
          '==': 'Hanya mengganti saat nilainya sama, jadi tidak berubah.',
          '!=': 'Selisih yang lebih kecil ikut tersimpan.',
        }),
        slot('Nilai baru untuk `untung`?', 'selisih', {
          'harga[j]': 'Itu harga jual, belum dikurangi harga beli.',
          j: 'Itu nomor hari.',
          'untung + selisih': 'Untung tidak dikumpulkan, pilih satu transaksi.',
        }),
      ],
      trace: pairTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def untung_maks(harga):
    {{0}}
    for i in range(len(harga)):
        {{1}}:
            selisih = {{2}}
            untung = {{3}}
    {{4}}`, 'py'),
      blanks: [startUntung(), sellLoop(), diffSlot(), bestSlot(), endNested()],
      trace: pairTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def untung_maks(harga):
    {{0}}
    {{1}}:
        {{2}}:
            selisih = harga[j] - harga[i]
            {{3}}
    {{4}}`, 'py'),
      blanks: [
        startUntung(),
        slot('Baris loop untuk hari beli.', 'for i in range(len(harga))', {
          'for i in range(1, len(harga))': 'Tidak bisa membeli di hari pertama.',
          'for i in harga': '`i` jadi berisi harga, bukan nomor hari.',
          'if i in range(len(harga))': '`i` belum ada: `NameError`.',
        }),
        sellLoop(),
        slot('Baris yang menyimpan untung terbaik.', 'untung = max(untung, selisih)', {
          'untung = min(untung, selisih)': '`untung` tidak pernah naik dari `0`.',
          'untung = selisih': 'Untung terbaik sebelumnya tertimpa.',
          'untung += selisih': 'Menjumlahkan semua pasangan.',
        }),
        endNested(),
      ],
      trace: pairTrace,
    }],
  },
  practice: {
    read: {
      ...js.practice.read,
      purpose: slot(js.practice.read.purpose.question, js.practice.read.purpose.answer, {
        'Harga hari sebelumnya': '`min` hanya menggantinya kalau harga baru lebih murah.',
        'Harga hari pertama': 'Isinya diganti begitu ada harga yang lebih murah.',
      }),
      frameLines: [[2, 3], [4, 5, 6], [4, 5, 6], [4, 5, 6], [4, 5, 6], [4, 5, 6, 7]],
    },
    test: [
      { ...js.practice.test[0], option: 'for x in harga[:-1]' },
      { ...js.practice.test[1], option: 'untung = x - murah' },
    ],
    change: [
      {
        request: "Tiap data sekarang `dict` seperti `{'hari': 1, 'harga': 3}`, urut dari hari pertama. Contoh: harga `3` lalu `8` hasilnya `5`.",
        tests: dicts.tests,
        edits: [
          {
            line: 2,
            answer: "murah = harga[0]['harga'] if harga else 0",
            wrongHints: {
              "murah = harga['harga'] if harga else 0": "`harga` itu list, tidak bisa dibuka dengan `['harga']`: error.",
              "murah = harga[0]['hari'] if harga else 0": 'Yang tersimpan nomor hari, bukan harganya.',
            },
          },
          {
            line: 5,
            answer: "murah = min(murah, x['harga'])",
            wrongHints: {
              "murah = min(murah, x['hari'])": 'Nomor hari ikut dianggap sebagai harga.',
              'murah = min(murah, x.harga)': 'Isi `dict` tidak diambil dengan titik: `AttributeError`.',
            },
          },
          {
            line: 6,
            answer: "untung = max(untung, x['harga'] - murah)",
            wrongHints: {
              "untung = max(untung, x['hari'] - murah)": 'Yang dikurangi harga beli malah nomor hari, bukan harga jual.',
              "untung = max(untung, x['harga'] - murah['harga'])": "`murah` seharusnya angka, jadi `murah['harga']` error.",
            },
          },
        ],
        lineHints: {
          1: 'Daftarnya tetap masuk lewat `harga`, hanya isinya yang berbeda.',
          3: '`untung` tetap angka yang mulai dari `0`.',
          7: '`untung` sudah berupa angka, langsung bisa dikembalikan.',
        },
        alsoOk: {
          4: 'Bisa juga di sini, dengan mengambil semua harganya dulu. Harga awal `murah` tetap harus diganti.',
        },
        missed: 'Coba harga `10`, `12`, `4`, `9` berurutan. Hasilnya harus `5`.',
        why: "Setiap kali sebuah harga dipakai, ambil `['harga']`-nya. Setelah itu `murah` dan `untung` tetap angka biasa.",
      },
      {
        request: loss.request,
        tests: loss.tests,
        edits: [
          {
            line: 5,
            answer: 'murah = max(murah, x)',
            wrongHints: {
              'murah = x': 'Harga beli jadi selalu harga hari ini, ruginya selalu `0`.',
              'murah = max(untung, x)': '`untung` bukan harga, jadi harga tertinggi yang lama hilang.',
            },
          },
          {
            line: 6,
            answer: 'untung = max(untung, murah - x)',
            wrongHints: {
              'untung = min(untung, x - murah)': '`min` menyimpan yang terkecil, hasilnya tidak pernah lebih dari `0`.',
              'untung = murah - x': 'Nilai terbesar sebelumnya tertimpa oleh hitungan hari berikutnya.',
            },
          },
        ],
        lineHints: {
          3: 'Belum ada rugi juga berarti `0`.',
          7: 'Yang dikembalikan tetap angka yang disimpan di `untung`.',
        },
        alsoOk: {
          2: 'Bisa juga di sini, tapi urutan baca harganya harus ikut dibalik.',
          4: 'Bisa juga di sini, tapi harga awal di `murah` harus ikut diganti.',
        },
        missed: loss.missed,
        why: 'Untuk rugi, harga beli terbaik adalah yang termahal sebelumnya. Nama `murah` sekarang berisi harga tertinggi.',
      },
    ],
  },
  siblings: [
    {
      ...difference,
      fnName: 'selisih_naik',
      starterCode: 'def selisih_naik(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        difference.hints[0],
        'kecil = isi pertama\nhasil = -1\nuntuk tiap angka setelah yang pertama:\n  jika angka > kecil: hasil = terbesar dari hasil dan angka - kecil\n  jika tidak: kecil = angka\nkembalikan hasil',
      ],
      approaches: [
        { id: 'greedy', label: 'Greedy', complexity: 'O(n)', pattern: oneLoop },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: twoLoops },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Greedy', code: 'def selisih_naik(arr):\n    kecil = arr[0]\n    hasil = -1\n    for x in arr[1:]:\n        if x > kecil:\n            hasil = max(hasil, x - kecil)\n        else:\n            kecil = x\n    return hasil', expectPass: true },
      ],
    },
    {
      ...ones,
      fnName: 'satu_beruntun',
      starterCode: 'def satu_beruntun(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [ones.hints[0], 'jalan = 0\nterbaik = 0\nuntuk tiap x di arr:\n  jika x = 1: jalan naik 1, jika tidak: jalan = 0\n  terbaik = terbesar dari terbaik dan jalan\nkembalikan terbaik'],
      tests: emptyList(ones.tests),
      approaches: [
        { id: 'counter', label: 'Penghitung deretan', complexity: 'O(n)', pattern: /^(?![\s\S]*\.split\s*\()[\s\S]*\b(for|while)\b/ },
        { id: 'split', label: 'Pecah teks', complexity: 'O(n)', pattern: /\.split\s*\(/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Penghitung', code: 'def satu_beruntun(arr):\n    jalan = 0\n    terbaik = 0\n    for x in arr:\n        jalan = jalan + 1 if x == 1 else 0\n        terbaik = max(terbaik, jalan)\n    return terbaik', expectPass: true },
        { name: 'split', code: "def satu_beruntun(arr):\n    teks = ''.join(map(str, arr))\n    return max(len(bagian) for bagian in teks.split('0'))", expectPass: true },
      ],
    },
  ],
};

export default lesson;
