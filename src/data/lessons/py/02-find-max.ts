import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../02-find-max';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [minimum, altitude] = js.siblings;

const mission = 'Kembalikan nilai terbesar dari `arr`. List tidak pernah kosong, dan isinya boleh negatif semua.';

const arr = [-5, -2, -9, -1];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', terbesar: -5 }, array: arr, note: '`terbesar` diawali isi pertama list.' },
  { stepLabel: 'x = -5', variables: { x: -5, terbesar: -5 }, array: arr, pointers: { x: 0 }, note: '`-5 > -5` salah, `terbesar` tetap.' },
  { stepLabel: 'x = -2', variables: { x: -2, terbesar: -2 }, array: arr, pointers: { x: 1 }, note: '`-2 > -5` benar, `terbesar` diperbarui.' },
  { stepLabel: 'x = -9', variables: { x: -9, terbesar: -2 }, array: arr, pointers: { x: 2 }, note: '`-9 > -2` salah, `terbesar` tetap.' },
  { stepLabel: 'x = -1', variables: { x: -1, terbesar: -1 }, array: arr, pointers: { x: 3 }, note: '`-1 > -2` benar, `terbesar` diperbarui.' },
  { stepLabel: 'Selesai', variables: { x: -1, terbesar: -1 }, array: arr, note: 'Semua angka sudah dilihat. Fungsi mengembalikan `-1`.' },
];

const fromOne: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', terbesar: -5 }, array: arr, note: '`terbesar` diawali `arr[0]`.' },
  { stepLabel: 'i = 1', variables: { i: 1, terbesar: -2 }, array: arr, pointers: { i: 1 }, note: '`-2 > -5` benar, `terbesar` diperbarui.' },
  { stepLabel: 'i = 2', variables: { i: 2, terbesar: -2 }, array: arr, pointers: { i: 2 }, note: '`-9 > -2` salah, `terbesar` tetap.' },
  { stepLabel: 'i = 3', variables: { i: 3, terbesar: -1 }, array: arr, pointers: { i: 3 }, note: '`-1 > -2` benar, `terbesar` diperbarui.' },
];

const indexTrace: TraceFrame[] = [
  ...fromOne,
  { stepLabel: 'Selesai', variables: { i: 3, terbesar: -1 }, array: arr, note: '`range` sudah habis, hasilnya `-1`.' },
];

const whileTrace: TraceFrame[] = [
  ...fromOne,
  { stepLabel: 'Selesai', variables: { i: 4, terbesar: -1 }, array: arr, note: '`i < len(arr)` salah, hasilnya `-1`.' },
];

const back = [-5, -2, -9, -7];

const fromEnd: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', terbesar: -7, 'arr[i]': '-' }, array: back, note: '`terbesar` diawali isi paling belakang.' },
  { stepLabel: 'i = 2', variables: { i: 2, terbesar: -7, 'arr[i]': -9 }, array: back, pointers: { i: 2 }, note: '`-9 > -7` salah, `terbesar` tetap.' },
  { stepLabel: 'i = 1', variables: { i: 1, terbesar: -2, 'arr[i]': -2 }, array: back, pointers: { i: 1 }, note: '`-2 > -7` benar, `terbesar` diperbarui.' },
  { stepLabel: 'i = 0', variables: { i: 0, terbesar: -2, 'arr[i]': -5 }, array: back, pointers: { i: 0 }, note: '`-5 > -2` salah, `terbesar` tetap.' },
  { stepLabel: 'Selesai', variables: { i: 0, terbesar: -2, 'arr[i]': -5 }, array: back, note: '`range` sudah habis, hasilnya `-2`.' },
];

// --- Slots ---

const forSlot = () => slot('Kata untuk mengulang isi satu per satu?', 'for', {
  while: '`while` tidak mengisi `x`, jadi kodenya berhenti dengan `NameError`.',
  if: '`if` tidak mengisi `x`, jadi kodenya berhenti dengan `NameError`.',
  with: '`with` tidak dipakai untuk mengulang, kodenya error.',
});
const condSlot = () => slot('Kapan `terbesar` perlu diperbarui?', 'x > terbesar', {
  'x < terbesar': 'Itu mencari nilai terkecil.',
  'terbesar > x': 'Sama dengan `x < terbesar`: yang disimpan malah yang lebih kecil.',
  'x == terbesar': 'Angka yang lebih besar tidak pernah lolos.',
});
const updateSlot = () => slot('Simpan nilai terbesar yang baru.', 'terbesar = x', {
  'x = terbesar': 'Terbalik: yang berubah `x`, `terbesar` tetap angka pertama.',
  'terbesar += x': 'Itu menjumlahkan, bukan menyimpan yang terbesar.',
  'return x': 'Fungsi langsung keluar, sisa list tidak diperiksa.',
});
const condIndexSlot = () => slot('Kapan `terbesar` perlu diperbarui?', 'arr[i] > terbesar', {
  'arr[i] < terbesar': 'Itu mencari nilai terkecil.',
  'i > terbesar': 'Yang dibandingkan posisinya, bukan isinya.',
  'arr[i] == terbesar': 'Angka yang lebih besar tidak pernah lolos.',
});
const updateIndexSlot = () => slot('Simpan nilai terbesar yang baru.', 'terbesar = arr[i]', {
  'terbesar = i': 'Yang tersimpan posisinya, bukan isinya.',
  'arr[i] = terbesar': 'Terbalik: isi list ditimpa, `terbesar` tidak berubah.',
  'terbesar += arr[i]': 'Itu menjumlahkan, bukan menyimpan yang terbesar.',
});
const startSlot = () => slot('Nilai awal `terbesar`?', 'arr[0]', {
  '0': 'Gagal untuk list yang isinya negatif semua.',
  'len(arr)': 'Itu banyaknya isi, bukan salah satu nilainya.',
  "float('inf')": 'Tidak ada angka yang lebih besar dari tak terhingga.',
});

// --- Pre-Hard ---

/** `arr[...]`, read at the given position. */
const item = (ask: string, wrongArr: Record<string, string>, position: Link): Link[] => [
  ['arr', ask, wrongArr],
  '[',
  position,
  ']',
];

const assign: Link = ['=', 'Ganti isinya.', { '==': '`==` hanya membandingkan.', '+=': 'Itu menjumlahkan, bukan mengganti.', '!=': '`!=` membandingkan, nilainya tidak berubah.' }];

const startIf: Link = ['if', 'Tiap angka diperiksa sekali. Mulai dengan?', {
  [OUT]: 'Loop ini belum punya isi.',
  for: '`for` butuh `in` dan sesuatu untuk ditelusuri, kodenya error.',
  return: 'Fungsi keluar sebelum semua angka diperiksa.',
}];

const greater: Link = ['>', 'Lebih besar, lebih kecil, atau sama?', {
  '<': 'Itu mencari nilai terkecil.',
  '==': 'Angka yang lebih besar tidak pernah lolos.',
  '!=': 'Angka yang lebih kecil ikut tersimpan.',
}];

const against: Link = ['terbesar', 'Dibandingkan dengan apa?', {
  arr: 'Angka tidak bisa dibandingkan dengan seluruh list.',
  '0': 'Semua angka positif lolos, yang negatif tidak pernah.',
  len: '`len` bukan angka, kodenya berhenti dengan error.',
}];

const target = (extra: Record<string, string>): Link => ['terbesar', 'Syaratnya benar. Apa yang diganti?', {
  [OUT]: 'Cabang ini belum punya isi.',
  arr: '`arr` yang berubah, `terbesar` tidak diganti.',
  ...extra,
}];

const ending = (skipIn: Record<string, string>, skipOut: Record<string, string>, resultWrong: Record<string, string>): Link[] => [
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', skipIn),
  leave('Setelah `if`, tidak ada lagi yang dikerjakan untuk satu angka. Lalu?', skipOut),
  ['return', 'Semua angka sudah diperiksa. Serahkan hasilnya dengan?', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan satu angka.' }],
  ['terbesar', 'Apa yang diserahkan?', resultWrong],
];

const steps = pyChain([
  ['terbesar', 'Siapkan penampung nilai terbesar. Namanya?', { arr: '`arr` sudah dipakai parameter.', return: '`return` bukan nama variabel.', let: 'Python tidak memakai `let`.' }],
  ['=', 'Beri nilai awal.', { '==': '`==` membandingkan, bukan mengisi.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  ...item(
    'Nilai awal yang aman, walau isinya negatif semua, diambil dari mana?',
    { '0': 'Kalau isinya negatif semua, hasilnya salah.', len: '`len` menghitung banyaknya, bukan mengambil isi.', x: '`x` belum punya nilai.' },
    ['0', 'Posisi isi paling pertama?', { '1': 'List berisi satu angka tidak punya posisi `1`.', arr: 'Posisi harus angka, bukan list.', len: '`len` bukan angka posisi.' }],
  ),
  NL,
  ['for', 'Semua isi harus diperiksa. Mulai dengan?', { if: '`if` hanya jalan sekali.', while: '`while` tidak membuat variabel baru, kodenya error.', return: 'Belum ada yang diperiksa.' }],
  ['x', 'Nama untuk satu angka?', { arr: 'Itu list yang ditelusuri.', terbesar: 'Sudah dipakai untuk hasil.', return: '`return` bukan nama variabel.' }],
  ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['arr', 'Yang ditelusuri?', { terbesar: 'Itu satu angka, tidak bisa ditelusuri.', x: '`x` itu nama tiap angka.', len: '`len` bukan sesuatu yang bisa ditelusuri.' }],
  ':',
  startIf,
  ['x', 'Angka mana yang diperiksa?', { terbesar: 'Itu pembandingnya, hasilnya tidak pernah berubah.', arr: 'List tidak bisa dibandingkan dengan angka.', i: '`i` tidak pernah dibuat.' }],
  greater,
  against,
  ':',
  target({ x: 'Yang berubah `x`, `terbesar` tetap angka pertama.' }),
  assign,
  ['x', 'Diganti dengan apa?', { arr: 'Yang tersimpan seluruh list.', '0': 'Yang tersimpan `0`, bukan angka yang ditemukan.', terbesar: 'Isinya tidak berubah.' }],
  ...ending(
    { return: '`return` di sini berhenti di angka lebih besar yang pertama.', x: '`for` sudah mengganti `x`.', else: '`else` harus sejajar dengan `if`, bukan di dalamnya.' },
    { return: 'Kalau `return` ditulis di dalam loop, hanya angka pertama yang diperiksa.', else: 'Tidak ada yang dikerjakan kalau syaratnya salah.', break: '`break` menghentikan loop di angka pertama.' },
    { x: '`x` hanya angka terakhir.', arr: 'Diminta satu angka, bukan list.', len: '`len` bukan hasilnya.' },
  ),
]);

const indexRest: Link[] = [
  ['in', 'Ambil posisinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['range', 'Pembuat deret angka posisi?', { len: '`len(...)` memberi satu angka, tidak bisa ditelusuri.', terbesar: 'Itu satu angka, bukan deret.', x: '`x` tidak pernah dibuat.' }],
  '(',
  ['1', 'Posisi `0` sudah jadi nilai awal. Mulai dari posisi?', { '2': 'Posisi `1` terlewat.', arr: '`range` butuh angka, bukan list.', len: '`len` bukan angka.' }],
  ',',
  ['len', 'Batas posisinya dihitung dengan?', { arr: '`arr` bukan fungsi, kodenya berhenti dengan error.', terbesar: 'Itu satu angka, tidak bisa menghitung isi: error.', sum: 'Batasnya jadi jumlah isi, bukan banyaknya.' }],
  '(',
  ['arr', 'Banyaknya isi dari apa?', { terbesar: 'Satu angka tidak punya panjang.', i: '`i` adalah posisi.', x: '`x` tidak pernah dibuat.' }],
  ')',
  ')',
  ':',
  startIf,
  ...item(
    'Angka di posisi ini diambil dari?',
    { i: 'Itu posisinya, bukan isinya.', terbesar: 'Itu satu angka, tidak punya posisi.', x: '`x` tidak pernah dibuat.' },
    ['i', 'Posisi yang mana?', { '0': 'Selalu isi pertama yang diperiksa.', '1': 'Selalu isi kedua yang diperiksa.', len: '`len` bukan angka posisi.' }],
  ),
  greater,
  against,
  ':',
  target({ i: 'Yang berubah `i`, `terbesar` tidak diganti.' }),
  assign,
  ...item(
    'Angka barunya diambil dari?',
    { i: 'Itu hanya posisi, bukan list.', terbesar: 'Itu satu angka, tidak punya posisi.', '0': '`0` bukan list.' },
    ['i', 'Posisi yang mana?', { '0': 'Yang tersimpan selalu isi pertama.', '1': 'Yang tersimpan selalu isi kedua.', len: '`len` bukan angka posisi.' }],
  ),
  ...ending(
    { return: '`return` di sini berhenti di angka lebih besar yang pertama.', i: '`for` sudah mengganti `i`.', else: '`else` harus sejajar dengan `if`, bukan di dalamnya.' },
    { return: 'Kalau `return` ditulis di dalam loop, hanya satu posisi yang diperiksa.', else: 'Tidak ada yang dikerjakan kalau syaratnya salah.', break: '`break` menghentikan loop di putaran pertama.' },
    { i: '`i` hanya posisi terakhir.', arr: 'Diminta satu angka, bukan list.', len: '`len` bukan hasilnya.' },
  ),
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };
const zeroStart = (name: string, message: string) => ({ id: `${name}-zero`, pattern: new RegExp(`\\b${name}\\s*=\\s*0\\b`), message, severity: 'bug' as const });

const lesson: AlgorithmLesson = {
  id: 'find-max',
  fnName: 'cari_maks',
  langNotes: [
    '`for x in arr` di Python memberi isi list satu per satu. Di JavaScript `for...in` justru memberi posisinya.',
    '`arr[-1]` di Python berarti isi paling belakang. Di JavaScript `arr[-1]` menghasilkan `undefined`.',
    'Di Python `max` sudah menjadi nama fungsi bawaan. Karena itu penampungnya dinamai `terbesar`.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def cari_maks(arr):
    terbesar = {{0}}
    for x in arr:
        if x {{1}} terbesar:
            terbesar = {{2}}
    return terbesar`, 'py'),
      blanks: [
        slot('Nilai awal terbaik untuk `terbesar`:', 'arr[0]', {
          '0': 'Gagal untuk list yang isinya negatif semua.',
          'len(arr)': 'Itu banyaknya isi, bukan salah satu nilainya.',
        }),
        slot('Pembanding untuk mencari nilai terbesar:', '>', {
          '<': 'Itu mencari nilai terkecil.',
          '==': 'Angka yang lebih besar tidak pernah lolos.',
        }),
        slot('Simpan angka yang lebih besar:', 'x', {
          arr: '`arr` adalah seluruh list, bukan satu angka.',
          '0': '`terbesar` jadi `0`, bukan angka yang baru ditemukan.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`def cari_maks(arr):
    terbesar = {{0}}
    {{1}} x {{2}} arr:
        if {{3}}:
            {{4}}
    return terbesar`, 'py'),
      blanks: [
        slot('Nilai awal `terbesar`:', 'arr[0]', {
          '0': 'Gagal untuk list yang isinya negatif semua.',
          '-1': 'Gagal saat semua angka lebih kecil dari `-1`.',
          'len(arr)': 'Itu banyaknya isi, bukan salah satu nilainya.',
        }),
        forSlot(),
        slot('Kata untuk mengambil isi list satu per satu?', 'in', {
          of: '`of` bukan kata Python, kodenya error.',
          '=': '`for` di Python tidak memakai `=`, kodenya error.',
          is: '`is` hanya membandingkan, di sini kodenya error.',
        }),
        condSlot(),
        updateSlot(),
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`def cari_maks(arr):
    terbesar = {{0}}
    {{1}} {{2}}:
        if {{3}}:
            {{4}}
    {{5}}`, 'py'),
      blanks: [
        startSlot(),
        forSlot(),
        slot('Ambil isi list satu per satu.', 'x in arr', {
          'x in range(arr)': '`range` butuh angka, bukan list: kodenya error.',
          'arr in x': 'Terbalik: yang ditelusuri `arr`, bukan `x`.',
          'x = arr': '`for` di Python tidak memakai `=`, kodenya error.',
        }),
        condSlot(),
        updateSlot(),
        slot('Baris setelah loop selesai.', 'return terbesar', {
          'return x': 'Yang keluar angka terakhir, belum tentu terbesar.',
          'return arr': 'Yang keluar seluruh list.',
          'print(terbesar)': 'Angkanya hanya dicetak, hasil fungsinya `None`.',
        }),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`def cari_maks(arr):
    {{0}}
    {{1}}:
        {{2}}:
            {{3}}
    {{4}}`, 'py'),
      blanks: [
        slot('Siapkan penampung nilai terbesar.', 'terbesar = arr[0]', {
          'terbesar = 0': 'Gagal untuk list yang isinya negatif semua.',
          'terbesar = len(arr)': 'Itu banyaknya isi, bukan salah satu nilainya.',
          "terbesar = float('inf')": 'Tidak ada angka yang lebih besar dari tak terhingga.',
        }),
        slot('Telusuri semua isi list.', 'for x in arr', {
          'for x in range(len(arr))': '`x` berisi posisi `0`, `1`, `2`, bukan isi list.',
          'for x in arr[:-1]': 'Angka paling belakang tidak pernah diperiksa.',
          'while x in arr': '`x` belum punya nilai, kodenya berhenti dengan error.',
        }),
        slot('Syarat untuk memperbarui.', 'if x > terbesar', {
          'if x < terbesar': 'Itu mencari nilai terkecil.',
          'if terbesar > x': 'Terbalik: yang disimpan malah yang lebih kecil.',
          'if x == terbesar': 'Angka yang lebih besar tidak pernah lolos.',
        }),
        updateSlot(),
        slot('Baris setelah loop selesai.', 'return terbesar', {
          'return x': 'Yang keluar angka terakhir, belum tentu terbesar.',
          'return arr': 'Yang keluar seluruh list.',
          'print(terbesar)': 'Angkanya hanya dicetak, hasil fungsinya `None`.',
        }),
      ],
      trace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def cari_maks(arr):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's8',
        {
          nilai: 'Kali ini ambil angkanya langsung, tanpa posisi. Nama variabelnya?',
          posisi: 'Kali ini telusuri lewat nomor posisi. Nama variabel posisinya?',
        },
        'i',
        { arr: 'Itu list yang ditelusuri.', terbesar: 'Sudah dipakai untuk hasil.' },
        indexRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { nilai: trace, posisi: indexTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def cari_maks(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Simpan "yang terbesar sejauh ini", dan awali dari nilai yang memang ada di list.',
        'terbesar = isi pertama\nuntuk tiap angka:\n  jika angka lebih besar dari terbesar: ganti terbesar\nkembalikan terbesar',
      ],
      approaches: [
        { id: 'max', label: 'max(arr)', complexity: 'O(n)', pattern: /\bmax\s*\(/ },
        { id: 'sorted', label: 'Urutkan dulu', complexity: 'O(n log n)', pattern: /\bsorted\s*\(|\.sort\s*\(/, note: 'Benar, tetapi mengurutkan lebih lambat daripada sekali baca.' },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [zeroStart('terbesar', 'Nilai awal `0` salah untuk list negatif semua. Gunakan `arr[0]`.'), noPrint],
      samples: [
        { name: 'for', code: 'def cari_maks(arr):\n    terbesar = arr[0]\n    for x in arr:\n        if x > terbesar:\n            terbesar = x\n    return terbesar', expectPass: true },
        { name: 'max', code: 'def cari_maks(arr):\n    return max(arr)', expectPass: true },
        { name: 'Demo Bug (terbesar = 0)', code: 'def cari_maks(arr):\n    terbesar = 0\n    for x in arr:\n        if x > terbesar:\n            terbesar = x\n    return terbesar', expectPass: false },
      ],
    },
  },
  altTiers: {
    // index loop starting at 1
    medium: [{
      mission,
      lines: codeLines(`def cari_maks(arr):
    terbesar = {{0}}
    for i in {{1}}:
        if {{2}}:
            {{3}}
    return terbesar`, 'py'),
      blanks: [
        slot('Nilai awal `terbesar` (loop mulai dari posisi 1):', 'arr[0]', {
          '0': 'Gagal untuk list yang isinya negatif semua.',
          'arr[1]': 'List berisi satu angka tidak punya `arr[1]`: `IndexError`.',
          "float('inf')": 'Tidak ada angka yang lebih besar dari tak terhingga.',
        }),
        slot('Posisi dari 1 sampai yang terakhir:', 'range(1, len(arr))', {
          'range(1, len(arr) - 1)': 'Angka terakhir tidak pernah diperiksa.',
          'range(len(arr) - 1)': 'Deretnya berhenti sebelum posisi terakhir.',
          'len(arr)': 'Itu satu angka, tidak bisa ditelusuri.',
        }),
        condIndexSlot(),
        updateIndexSlot(),
      ],
      trace: indexTrace,
    }],
    // index loop from the end, starts at the last item
    advanced: [{
      mission,
      lines: codeLines(`def cari_maks(arr):
    terbesar = {{0}}
    for i in {{1}}:
        if {{2}} > {{3}}:
            {{4}}
    return {{5}}`, 'py'),
      blanks: [
        slot('Nilai awal `terbesar`: isi paling belakang.', 'arr[-1]', {
          'arr[len(arr)]': 'Posisi itu di luar list: `IndexError`.',
          'arr[0]': 'Loop ini tidak pernah memeriksa angka paling belakang.',
          'len(arr) - 1': 'Itu posisi terakhir, bukan isinya.',
        }),
        slot('Mundur dari posisi kedua terakhir sampai `0`:', 'range(len(arr) - 2, -1, -1)', {
          'range(len(arr) - 2, 0, -1)': 'Posisi `0` tidak pernah diperiksa.',
          'range(len(arr) - 3, -1, -1)': 'Angka kedua dari belakang terlewat.',
          'range(len(arr) - 2, -1)': 'Tanpa langkah `-1`, deretnya kosong: tidak ada yang diperiksa.',
        }),
        slot('Apa yang dibandingkan?', 'arr[i]', {
          i: 'Yang dibandingkan posisinya, bukan isinya.',
          arr: 'List tidak bisa dibandingkan dengan angka: error.',
          terbesar: 'Tidak pernah lebih besar dari dirinya sendiri.',
        }),
        slot('Dibandingkan dengan apa?', 'terbesar', {
          i: 'Membandingkan dengan posisi, bukan nilai terbesar.',
          'arr[-1]': 'Angka lebih kecil bisa menimpa yang terbesar.',
          '0': 'Angka negatif tidak pernah lolos.',
        }),
        updateIndexSlot(),
        slot('Apa yang dikembalikan?', 'terbesar', {
          i: 'Itu posisi, bukan nilai terbesar.',
          'arr[0]': 'Yang keluar selalu angka pertama.',
          'arr[-1]': 'Yang keluar selalu angka paling belakang.',
        }),
      ],
      trace: fromEnd,
    }],
    // while loop with a manual index
    challenge: [{
      mission,
      lines: codeLines(`def cari_maks(arr):
    terbesar = arr[0]
    i = 1
    {{0}}:
        {{1}}:
            {{2}}
        {{3}}
    return terbesar`, 'py'),
      blanks: [
        slot('Ulangi selama posisi masih di dalam list.', 'while i < len(arr)', {
          'if i < len(arr)': '`if` hanya jalan satu kali.',
          'while i > len(arr)': 'Syaratnya langsung salah, loop tidak jalan.',
          'while i < len(arr) - 1': 'Angka terakhir terlewat.',
        }),
        slot('Syarat untuk memperbarui.', 'if arr[i] > terbesar', {
          'if arr[i] < terbesar': 'Itu mencari nilai terkecil.',
          'if i > terbesar': 'Yang dibandingkan posisinya, bukan isinya.',
          'else arr[i] > terbesar': '`else` tidak menerima syarat.',
        }),
        updateIndexSlot(),
        slot('Pindah ke posisi berikutnya.', 'i += 1', {
          'i -= 1': 'Posisi mundur terus sampai di luar list: `IndexError`.',
          'terbesar += 1': '`i` tidak pernah maju, loop tidak berhenti.',
          'return terbesar': 'Fungsi keluar setelah memeriksa satu posisi saja.',
        }),
      ],
      trace: whileTrace,
    }],
  },
  practice: {
    read: {
      args: [arr],
      predict: js.practice.read.predict,
      purpose: slot('`terbesar` dipakai untuk menyimpan apa?', 'Angka terbesar yang sudah ditemukan', {
        'Angka yang sedang diperiksa': 'Angka yang sedang diperiksa ada di `x`.',
        'Posisi angka terbesar': '`terbesar = x` menyimpan angkanya, bukan posisinya.',
      }),
      frameLines: [[2], [3, 4], [3, 4, 5], [3, 4], [3, 4, 5], [6]],
    },
    test: [
      { ...js.practice.test[0], option: 'terbesar = 0' },
      { ...js.practice.test[1], option: 'terbesar += x' },
    ],
    change: [
      {
        request: js.practice.change[0].request,
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 4,
            answer: 'if x < terbesar:',
            wrongHints: {
              'if terbesar < x:': 'Artinya sama dengan `x > terbesar`: yang disimpan tetap yang paling besar.',
              'if x == terbesar:': 'Angka yang lebih kecil tidak pernah lolos, hasilnya selalu angka pertama.',
            },
          },
        ],
        lineHints: {
          2: 'Angka pertama juga awal yang pas untuk mencari yang terkecil.',
          3: 'Semua angka tetap perlu diperiksa satu per satu.',
          5: 'Cara menyimpannya tetap sama. Yang berubah: kapan angkanya disimpan.',
        },
        alsoOk: {
          6: 'Bisa juga di sini, tapi dengan `min` seluruh perulangan jadi tidak terpakai.',
        },
        missed: 'Coba `[3, 9, 2, 7]`. Apakah yang keluar sudah angka paling kecil?',
        why: 'Cukup syaratnya dibalik: simpan angka yang lebih kecil. Namanya masih `terbesar`, tetapi isinya sekarang yang terkecil.',
      },
      {
        request: js.practice.change[1].request,
        tests: js.practice.change[1].tests,
        edits: [],
        lineHints: {
          2: 'Angka pertama boleh desimal, disimpan apa adanya.',
          4: '`>` juga membandingkan angka desimal dan negatif dengan benar.',
          5: 'Angkanya disimpan utuh, tidak dibulatkan.',
        },
        why: 'Tidak ada yang perlu diganti. Python membandingkan angka desimal sama seperti angka bulat.',
      },
    ],
  },
  siblings: [
    {
      ...minimum,
      fnName: 'cari_min',
      mission: 'Kembalikan nilai terkecil dari `arr`. List tidak pernah kosong.',
      starterCode: 'def cari_min(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Simpan "yang terkecil sejauh ini". Nilai awalnya harus angka yang memang ada di list.',
        'terkecil = isi pertama\nuntuk tiap angka:\n  jika angka lebih kecil dari terkecil: ganti terkecil\nkembalikan terkecil',
      ],
      approaches: [
        { id: 'min', label: 'min(arr)', complexity: 'O(n)', pattern: /\bmin\s*\(/ },
        { id: 'sorted', label: 'Urutkan dulu', complexity: 'O(n log n)', pattern: /\bsorted\s*\(|\.sort\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [zeroStart('terkecil', 'Nilai awal `0` salah untuk list positif semua. Gunakan `arr[0]`.'), noPrint],
      samples: [
        { name: 'for', code: 'def cari_min(arr):\n    terkecil = arr[0]\n    for x in arr:\n        if x < terkecil:\n            terkecil = x\n    return terkecil', expectPass: true },
      ],
    },
    {
      ...altitude,
      fnName: 'puncak_tertinggi',
      starterCode: 'def puncak_tertinggi(naik):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Jumlah berjalan', code: 'def puncak_tertinggi(naik):\n    tinggi = 0\n    puncak = 0\n    for x in naik:\n        tinggi += x\n        if tinggi > puncak:\n            puncak = tinggi\n    return puncak', expectPass: true },
      ],
    },
  ],
};

export default lesson;
