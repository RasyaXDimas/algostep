import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../16-climbing-stairs';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [fibo, cheapest] = js.siblings;
const mission = js.tiers.easy.mission;
const rollingTrace = js.tiers.easy.trace;

const tableNotes = [
  '`cara[0]` dan `cara[1]` sama-sama `1`.',
  '`cara[1] + cara[0]` ditambahkan di ujung list.',
  '`2 + 1 = 3` ditambahkan di ujung list.',
  '`3 + 2 = 5` ditambahkan di ujung list.',
  '`5 + 3 = 8` ditambahkan di ujung list.',
  '`8 + 5 = 13` ditambahkan di ujung list. Hasil: `13`.',
];
const tableTrace: TraceFrame[] = js.altTiers.medium[0].trace.map((frame, i) => ({ ...frame, note: tableNotes[i] }));

// --- Slots ---

const startSlot = () => slot('Siapkan cara untuk `0` anak tangga.', 'sebelum = 1', {
  'sebelum = 0': 'Diam di bawah dihitung satu cara. Dengan `0`, `n = 2` hasilnya `1`.',
  'sebelum = n': '`n` adalah tinggi tangga, bukan banyaknya cara.',
  'sebelum == 1': '`==` hanya membandingkan, padahal `sebelum` belum ada: error.',
});
const sumOptions = {
  'sekarang + 1': 'Tambahannya bukan selalu `1`.',
  'sebelum + i': '`i` nomor anak tangga, bukan banyaknya cara.',
  'sekarang * 2': 'Langkah `2` berasal dari `sebelum`, bukan `sekarang`.',
};

// --- Pre-Hard ---

const assign = (prompt: string): Link => ['=', prompt, { '==': '`==` hanya membandingkan.', '+=': 'Itu menambah ke nilai lama, bukan mengisi.', ':': 'Nilai diisi dengan tanda sama dengan.' }];
const zeroWays: Link = ['1', 'Diam di bawah dihitung berapa cara?', { '0': 'Tidak melangkah tetap satu cara. Dengan `0`, hasilnya salah.', '2': 'Hanya ada satu cara diam.', n: '`n` adalah tinggi tangga, bukan banyaknya cara.' }];
const oneWay: Link = ['1', 'Berapa cara untuk naik `1` anak tangga?', { '0': 'Satu anak tangga bisa dinaiki, jadi caranya tidak nol.', '2': 'Langkah `2` terlalu jauh untuk satu anak tangga.', n: '`n` adalah tinggi tangga, bukan banyaknya cara.' }];

/** `for i in range(2, n + 1):` */
const loop: Link[] = [
  ['for', 'Anak tangga berikutnya dihitung satu per satu. Mulai dengan?', { if: '`if` tidak membuat `i`, kodenya error.', while: '`while` tidak membuat `i`, kodenya error.', return: 'Belum selesai dihitung.' }],
  ['i', 'Nama nomor anak tangga?', { sebelum: 'Nama itu terdengar seperti banyaknya cara, bukan nomor anak tangga.', sekarang: 'Nama itu terdengar seperti banyaknya cara, bukan nomor anak tangga.', return: '`return` bukan nama variabel.' }],
  ['in', 'Ambil nomornya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['range', 'Pembuat deret angka?', { len: '`len` menghitung isi, bukan membuat deret angka.', list: '`list` tidak menerima dua angka: error.', n: '`n` bukan fungsi, kodenya error.' }],
  '(',
  ['2', 'Anak tangga pertama yang belum dihitung?', { '1': 'Satu putaran kelebihan.', '0': 'Dua putaran kelebihan.', n: 'Anak tangga di bawah `n` tidak dihitung.' }],
  ',',
  ['n', 'Deretnya berhenti sebelum angka batas. Batasnya dihitung dari?', { sekarang: 'Batas deret ditentukan tinggi tangga, bukan banyaknya cara.', sebelum: 'Batas deret ditentukan tinggi tangga, bukan banyaknya cara.', i: '`i` belum ada di sini, kodenya error.' }],
  ['+', 'Anak tangga ke-`n` harus ikut. Batasnya?', { '-': 'Dua anak tangga terakhir tidak dihitung.', '*': '`n * 1` tetap `n`, anak tangga ke-`n` terlewat.', ',': 'Angka ketiga menjadi jarak lompatan, bukan batas.' }],
  ['1', 'Ditambah berapa?', { '0': 'Anak tangga ke-`n` terlewat.', len: '`len` bukan angka, kodenya error.', i: '`i` belum ada di sini, kodenya error.' }],
  ')',
  ':',
];

const give = (skip: Record<string, string>): Link => leave('Isi loop sudah lengkap. Lalu?', skip);
const ret: Link = ['return', 'Semua anak tangga sudah dihitung. Serahkan hasilnya dengan?', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan satu angka.' }];

const steps = pyChain([
  ['sebelum', 'Ingat dua angka saja. Nama untuk yang dua langkah di belakang?', { n: '`n` sudah dipakai parameter.', return: '`return` bukan nama variabel.', let: 'Python tidak memakai `let`.' }],
  assign('Beri nilai awal.'),
  zeroWays,
  NL,
  ['sekarang', 'Nama untuk angka yang terbaru?', { sebelum: '`sebelum` sudah dipakai.', n: '`n` sudah dipakai parameter.', return: '`return` bukan nama variabel.' }],
  assign('Beri nilai awal.'),
  oneWay,
  NL,
  ...loop,
  ['baru', 'Simpan dulu hasil untuk anak tangga ke-`i`. Namanya?', { sekarang: 'Nilai lamanya masih dibutuhkan.', sebelum: 'Nilai lamanya masih dibutuhkan.', i: '`i` sudah dipakai.' }],
  assign('Isi nilainya.'),
  ['sebelum', 'Cara yang diakhiri langkah `2` berasal dari?', { i: '`i` nomor anak tangga.', n: '`n` tinggi tangga.', baru: 'Itu yang sedang dihitung, belum ada nilainya.' }],
  ['+', 'Gabungkan dua jenis langkah terakhir.', { '*': 'Cara dijumlahkan, bukan dikalikan.', '-': 'Banyaknya cara tidak berkurang.', ',': 'Hasilnya sepasang angka, bukan satu jumlah.' }],
  ['sekarang', 'Cara yang diakhiri langkah `1` berasal dari?', { i: '`i` nomor anak tangga.', n: '`n` tinggi tangga.', baru: 'Itu yang sedang dihitung, belum ada nilainya.' }],
  NL,
  ['sebelum', 'Geser: variabel mana yang diisi dulu?', { [OUT]: 'Angka lama belum digeser.', baru: '`sebelum` tidak pernah berubah.', sekarang: '`sebelum` tidak pernah berubah.' }],
  assign('Isi nilainya.'),
  ['sekarang', 'Diisi nilai yang mana?', { baru: 'Terlalu maju satu langkah.', i: 'Itu nomor anak tangga.', n: 'Itu tinggi tangga.' }],
  NL,
  ['sekarang', 'Lalu variabel terbaru.', { [OUT]: '`sekarang` belum diisi hasil baru.', sebelum: 'Baru saja diisi.', baru: '`sekarang` tidak pernah berubah.' }],
  assign('Isi nilainya.'),
  ['baru', 'Diisi nilai yang mana?', { sebelum: '`sekarang` tidak akan bertambah.', i: 'Itu nomor anak tangga.', n: 'Itu tinggi tangga.' }],
  NL,
  give({ return: '`return` di dalam loop menghentikan fungsi di putaran pertama.', sekarang: '`sekarang` sudah diisi.', else: 'Tidak ada `if` yang berpasangan.' }),
  ret,
  ['sekarang', 'Apa jawabannya?', { sebelum: 'Itu jawaban untuk `n - 1`.', baru: 'Untuk `n = 1`, `baru` belum ada: error.', n: 'Itu tinggi tangga.' }],
]);

/** `cara[i - ...]` */
const back = (ask: string, wrongNumber: Link): Link[] => [
  ['cara', ask, { i: '`i` itu angka, tidak punya posisi.', n: '`n` itu angka, tidak punya posisi.', range: '`range` bukan list kita.' }],
  '[',
  ['i', 'Dihitung dari posisi mana?', { n: 'Posisi itu belum tentu ada: `IndexError`.', '1': 'Posisinya tidak ikut maju tiap putaran.', cara: 'List tidak bisa dikurangi angka.' }],
  ['-', 'Anak tangga asalnya ada di bawah. Tandanya?', { '+': 'Posisi itu belum ada di list: `IndexError`.', '*': 'Posisi itu belum ada di list: `IndexError`.', '%': 'Sisa bagi menunjuk posisi yang salah.' }],
  wrongNumber,
  ']',
];

const tableRest: Link[] = [
  assign('Isi nilai awalnya.'),
  '[',
  zeroWays,
  ',',
  oneWay,
  ']',
  NL,
  ...loop,
  ['cara', 'List mana yang ditambah isinya?', { [OUT]: 'Loop ini belum punya isi.', i: '`i` itu angka, tidak bisa ditambah isi.', return: 'List-nya belum lengkap.' }],
  '.',
  ['append', 'Method untuk menambah isi di ujung?', { add: 'List tidak punya `add`: error.', push: 'List tidak punya `push`: error.', extend: '`extend` meminta list, bukan satu angka: error.' }],
  '(',
  ...back('Cara yang diakhiri langkah `1` diambil dari?', ['1', 'Mundur berapa anak tangga?', { '0': 'Posisi `i` belum ada di list: `IndexError`.', '2': 'Itu asal untuk langkah `2`.', i: 'Yang terbaca selalu isi pertama.' }]),
  ['+', 'Gabungkan dua jenis langkah terakhir.', { '*': 'Cara dijumlahkan, bukan dikalikan.', '-': 'Banyaknya cara tidak berkurang.', ',': '`append` hanya menerima satu nilai: error.' }],
  ...back('Cara yang diakhiri langkah `2` diambil dari?', ['2', 'Mundur berapa anak tangga?', { '1': 'Sumber yang sama terhitung dua kali.', '0': 'Posisi `i` belum ada di list: `IndexError`.', '3': 'Langkah `3` tidak diperbolehkan.' }]),
  ')',
  NL,
  give({ return: '`return` di dalam loop menghentikan fungsi di putaran pertama.', cara: 'Satu putaran cukup menambah satu isi.', else: 'Tidak ada `if` yang berpasangan.' }),
  ret,
  ['cara', 'Jawabannya diambil dari?', { i: '`i` itu angka, tidak punya posisi.', n: '`n` itu angka, tidak punya posisi.', len: '`len` bukan list, kodenya error.' }],
  '[',
  ['n', 'Posisi yang mana?', { '0': 'Yang keluar selalu cara untuk `0` anak tangga.', i: 'Untuk `n = 1`, `i` belum ada: error.', len: '`len` bukan angka posisi.' }],
  ']',
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };
const def = (name: string, args: string) => `def ${name}(${args}):\n    # tulis kodemu di sini\n    pass\n`;

const lesson: AlgorithmLesson = {
  id: 'climbing-stairs',
  fnName: 'cara_naik',
  langNotes: [
    '`range(2, n + 1)` berhenti sebelum `n + 1`, jadi angka terakhirnya `n`.',
    '`cara[i] = ...` error kalau posisi `i` belum ada. Isi baru di ujung list ditambahkan dengan `append`.',
    'Variabel yang dibuat di dalam loop masih ada sesudahnya, tetapi hanya kalau loop sempat berjalan.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def cara_naik(n):
    sebelum = {{0}}
    sekarang = 1
    for i in range({{1}}, n + 1):
        baru = sebelum + sekarang
        sebelum = {{2}}
        sekarang = baru
    return sekarang`, 'py'),
      blanks: [
        slot('Ada berapa cara untuk `0` anak tangga (diam di bawah)?', '1', {
          '0': 'Tidak melangkah tetap satu cara. Dengan `0`, `n = 2` hasilnya `1`, bukan `2`.',
          n: '`n` adalah tinggi tangga, bukan banyaknya cara awal.',
        }),
        slot('Tangga `1` sudah diketahui. Mulai menghitung dari?', '2', {
          '1': 'Satu putaran kelebihan: `n = 1` jadi `2`.',
          '0': 'Dua putaran kelebihan, hasilnya terlalu besar.',
        }),
        slot('Untuk putaran berikutnya, `sebelum` diisi apa?', 'sekarang', {
          baru: 'Kedua variabel jadi sama, hasilnya berlipat dua terus.',
          sebelum: '`sebelum` tidak pernah bergeser.',
        }),
      ],
      trace: rollingTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def cara_naik(n):
    sebelum = 1
    sekarang = 1
    {{0}} i {{1}} range(2, {{2}}):
        baru = sebelum {{3}} sekarang
        sebelum = sekarang
        sekarang = baru
    return {{4}}`, 'py'),
      blanks: [
        slot('Kata untuk mengulang tiap anak tangga?', 'for', {
          while: '`while` tidak mengisi `i`, jadi kodenya berhenti dengan `NameError`.',
          if: '`if` tidak mengisi `i`, jadi kodenya berhenti dengan `NameError`.',
          with: '`with` tidak dipakai untuk mengulang, kodenya error.',
        }),
        slot('Kata untuk mengambil nomornya satu per satu?', 'in', {
          of: '`of` bukan kata Python, kodenya error.',
          '=': '`for` di Python tidak memakai `=`, kodenya error.',
          is: '`is` hanya membandingkan, di sini kodenya error.',
        }),
        slot('Batas deretnya, supaya anak tangga ke-`n` ikut?', 'n + 1', {
          n: 'Anak tangga ke-`n` tidak pernah dihitung.',
          'n - 1': 'Dua anak tangga terakhir tidak dihitung.',
          'n + 2': 'Satu putaran kelebihan: yang keluar jawaban untuk `n + 1`.',
        }),
        slot('Cara dari dua anak tangga sebelumnya digabung dengan?', '+', {
          '*': 'Jalur yang berbeda dijumlahkan, bukan dikalikan.',
          '-': 'Banyaknya cara tidak boleh berkurang.',
          '%': 'Sisa bagi tidak menghitung banyaknya cara.',
        }),
        slot('Variabel mana yang berisi jawaban untuk `n`?', 'sekarang', {
          sebelum: 'Itu jawaban untuk `n - 1` anak tangga.',
          baru: 'Untuk `n = 1` loop tidak jalan, jadi `baru` belum ada: error.',
          n: '`n` adalah tinggi tangga, bukan banyaknya cara.',
        }),
      ],
      trace: rollingTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def cara_naik(n):
    {{0}}
    {{1}}
    for i in {{2}}:
        baru = {{3}}
        {{4}}
        {{5}}
    return sekarang`, 'py'),
      blanks: [
        startSlot(),
        slot('Siapkan cara untuk `1` anak tangga.', 'sekarang = 1', {
          'sekarang = 2': '`1` anak tangga hanya punya satu cara.',
          'sekarang = 0': '`1` anak tangga punya satu cara, bukan nol.',
          'sekarang = n': '`n` bukan banyaknya cara: `n = 2` jadi `3`.',
        }),
        slot('Nomor anak tangga dari `2` sampai `n`.', 'range(2, n + 1)', {
          'range(2, n)': 'Anak tangga ke-`n` tidak dihitung.',
          'range(1, n + 1)': 'Satu putaran kelebihan.',
          'range(n)': 'Putarannya `n` kali, satu lebih banyak dari yang perlu.',
        }),
        slot('Langkah terakhir bisa `1` atau `2`. Totalnya?', 'sebelum + sekarang', sumOptions),
        slot('Geser nilai yang lebih lama.', 'sebelum = sekarang', {
          'sekarang = sebelum': '`sebelum` tidak pernah berubah.',
          'sebelum = baru': '`sebelum` terlalu maju satu langkah.',
          'sebelum += 1': '`sebelum` harus mengambil nilai `sekarang`, bukan naik `1`.',
        }),
        slot('Simpan hasil baru.', 'sekarang = baru', {
          'sekarang = sebelum': '`sekarang` tidak pernah bertambah.',
          'baru = sekarang': '`sekarang` tidak pernah berubah, hasilnya selalu `1`.',
          'sekarang += baru': 'Nilai lama `sekarang` terhitung dua kali.',
        }),
      ],
      trace: rollingTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def cara_naik(n):
    {{0}}
    sekarang = 1
    {{1}}:
        {{2}}
        {{3}}
        {{4}}
    return sekarang`, 'py'),
      blanks: [
        startSlot(),
        slot('Baris loop dari anak tangga `2` sampai `n`.', 'for i in range(2, n + 1)', {
          'for i in range(1, n + 1)': 'Kelebihan satu putaran.',
          'for i in range(2, n)': 'Anak tangga ke-`n` terlewat.',
          'if n >= 2': '`if` hanya menghitung satu kali.',
        }),
        slot('Baris yang menghitung cara baru.', 'baru = sebelum + sekarang', {
          'baru = sekarang + 1': 'Tambahannya bukan selalu `1`.',
          'baru = sebelum * sekarang': 'Cara dijumlahkan, bukan dikalikan.',
          'baru = sekarang + sekarang': 'Langkah `2` berasal dari `sebelum`.',
        }),
        slot('Baris yang menggeser nilai lama.', 'sebelum = sekarang', {
          'sekarang = sebelum': '`sebelum` tidak pernah berubah.',
          'sebelum = baru': '`sebelum` terlalu maju satu langkah.',
          'sebelum += sekarang': '`sebelum` cukup diganti, bukan ditambah.',
        }),
        slot('Baris terakhir di dalam loop.', 'sekarang = baru', {
          'sekarang = sebelum': '`sekarang` tidak pernah bertambah.',
          'sekarang += 1': 'Cara bertambah sebesar `sebelum`, bukan `1`.',
          'sekarang += baru': 'Nilai lama terhitung dua kali.',
        }),
      ],
      trace: rollingTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def cara_naik(n):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's1',
        {
          rolling: 'Kali ini cukup ingat dua angka yang terus diganti. Nama untuk yang dua langkah di belakang?',
          table: 'Kali ini simpan semua jawaban dalam satu list. Nama list-nya?',
        },
        'cara',
        { n: '`n` sudah dipakai parameter.', return: '`return` bukan nama variabel.' },
        tableRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { rolling: rollingTrace, table: tableTrace },
    },
    hard: {
      ...js.tiers.hard,
      starterCode: def('cara_naik', 'n'),
      approaches: [
        { id: 'rolling', label: 'Dua variabel', complexity: 'O(n)', pattern: /^(?![\s\S]*\w\[)[\s\S]*(\bfor\b|\bwhile\b)/ },
        { id: 'table', label: 'List DP', complexity: 'O(n)', pattern: /\w\[/, note: 'Benar. Cukup dua variabel, karena yang dibaca hanya dua nilai terakhir.' },
        { id: 'recursion', label: 'Rekursi polos', complexity: 'O(2ⁿ)', pattern: /cara_naik\s*\(\s*n\s*-/, note: 'Benar, tetapi nilai yang sama dihitung berulang-ulang.' },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Dua variabel', code: 'def cara_naik(n):\n    sebelum = 1\n    sekarang = 1\n    for i in range(2, n + 1):\n        baru = sebelum + sekarang\n        sebelum = sekarang\n        sekarang = baru\n    return sekarang', expectPass: true },
        { name: 'List DP', code: 'def cara_naik(n):\n    cara = [1, 1]\n    for i in range(2, n + 1):\n        cara.append(cara[i - 1] + cara[i - 2])\n    return cara[n]', expectPass: true },
        { name: 'Rekursi', code: 'def cara_naik(n):\n    if n <= 1:\n        return 1\n    return cara_naik(n - 1) + cara_naik(n - 2)', expectPass: true },
        { name: 'Demo Bug (sebelum = 0)', code: 'def cara_naik(n):\n    sebelum = 0\n    sekarang = 1\n    for i in range(2, n + 1):\n        baru = sebelum + sekarang\n        sebelum = sekarang\n        sekarang = baru\n    return sekarang', expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def cara_naik(n):
    cara = {{0}}
    for i in range(2, n + 1):
        cara.append(cara[{{1}}] + cara[{{2}}])
    return cara[{{3}}]`, 'py'),
      blanks: [
        slot('Isi awal: cara untuk `0` dan `1` anak tangga.', '[1, 1]', {
          '[0, 1]': 'Diam di bawah dihitung satu cara, bukan nol.',
          '[1, 2]': 'Posisi `1` berarti satu anak tangga: hanya satu cara.',
          '[]': 'List kosong tidak punya isi untuk dibaca: `IndexError`.',
        }),
        slot('Datang dengan langkah `1` dari posisi?', 'i - 1', {
          i: 'Posisi `i` belum ada di list: `IndexError`.',
          'i + 1': 'Posisi itu belum ada di list: `IndexError`.',
          'n - 1': 'Harus dihitung dari `i`: untuk `n > 2` terjadi `IndexError`.',
        }),
        slot('Datang dengan langkah `2` dari posisi?', 'i - 2', {
          'i - 1': 'Sumber yang sama dihitung dua kali.',
          '0': 'Selalu mengambil anak tangga paling bawah.',
          'i - 3': 'Langkah `3` tidak diperbolehkan: `n = 4` jadi `4`.',
        }),
        slot('Posisi mana yang berisi jawabannya?', 'n', {
          'n - 1': 'Itu jawaban untuk satu anak tangga lebih sedikit.',
          i: 'Untuk `n = 1` loop tidak jalan, jadi `i` belum ada: error.',
          'n + 1': 'Posisi itu belum ada di list: `IndexError`.',
        }),
      ],
      trace: tableTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def cara_naik(n):
    {{0}}
    for i in {{1}}:
        cara.{{2}}({{3}} + {{4}})
    {{5}}`, 'py'),
      blanks: [
        slot('Siapkan list untuk `0` dan `1` anak tangga.', 'cara = [1, 1]', {
          'cara = [0, 1]': 'Diam di bawah dihitung satu cara.',
          'cara = [1, 2]': 'Satu anak tangga hanya punya satu cara.',
          'cara = [n]': 'List berisi banyaknya cara, bukan `n`.',
        }),
        slot('Nomor anak tangga yang belum ada di list.', 'range(2, n + 1)', {
          'range(2, n)': 'Isi terakhir tidak dibuat, `cara[n]` jadi `IndexError`.',
          'range(1, n + 1)': 'Satu putaran kelebihan menggeser isi: `n = 3` jadi `2`.',
          'range(n + 1)': 'Putaran `0` dan `1` ikut menambah isi, posisinya bergeser.',
        }),
        slot('Method untuk menambah isi di ujung list?', 'append', {
          add: 'List tidak punya `add`: `AttributeError`.',
          push: 'List tidak punya `push`: `AttributeError`.',
          extend: '`extend` meminta list, bukan satu angka: error.',
        }),
        slot('Cara yang datang dengan langkah `1`.', 'cara[i - 1]', {
          'cara[i]': 'Posisi `i` belum ada di list: `IndexError`.',
          'i - 1': 'Yang terpakai nomor posisinya, bukan isinya.',
          'cara[-2]': 'Itu isi kedua dari belakang, jadi terpakai dua kali.',
        }),
        slot('Cara yang datang dengan langkah `2`.', 'cara[i - 2]', {
          'cara[i - 1]': 'Sumber yang sama dihitung dua kali.',
          'cara[0]': 'Selalu mengambil anak tangga paling bawah.',
          'i - 2': 'Yang terpakai nomor posisinya, bukan isinya.',
        }),
        slot('Baris terakhir fungsi.', 'return cara[n]', {
          'return cara[n - 1]': 'Kurang satu anak tangga.',
          'return cara': 'Itu seluruh list.',
          'return len(cara)': 'Itu banyaknya isi list.',
        }),
      ],
      trace: tableTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def cara_naik(n):
    {{0}}
    {{1}}:
        {{2}}
    {{3}}`, 'py'),
      blanks: [
        slot('Baris untuk menyiapkan list.', 'cara = [1, 1]', {
          'cara = [0, 1]': 'Diam di bawah dihitung satu cara.',
          'cara = [1, 2]': 'Satu anak tangga hanya punya satu cara.',
          'cara = []': 'List kosong tidak punya isi untuk dibaca: `IndexError`.',
        }),
        slot('Baris loop untuk mengisi list.', 'for i in range(2, n + 1)', {
          'for i in range(2, n)': 'Isi terakhir tidak dibuat, `cara[n]` jadi `IndexError`.',
          'for i in range(1, n + 1)': 'Satu putaran kelebihan menggeser isi: `n = 3` jadi `2`.',
          'if n >= 2': '`if` tidak membuat `i`, jadi `NameError`.',
        }),
        slot('Baris yang menambah satu isi.', 'cara.append(cara[i - 1] + cara[i - 2])', {
          'cara.append(cara[i - 1] + 1)': 'Tambahannya bukan selalu `1`.',
          'cara.append(cara[i - 1] * 2)': 'Langkah `2` berasal dari `cara[i - 2]`.',
          'cara[i] = cara[i - 1] + cara[i - 2]': 'Posisi `i` belum ada di list: `IndexError`.',
        }),
        slot('Baris terakhir fungsi.', 'return cara[n]', {
          'return cara[n - 1]': 'Kurang satu anak tangga.',
          'return cara': 'Itu seluruh list.',
          'return n': 'Itu tinggi tangga.',
        }),
      ],
      trace: tableTrace,
    }],
  },
  practice: {
    read: {
      ...js.practice.read,
      frameLines: [[2, 3], [4, 5, 6, 7], [4, 5, 6, 7], [4, 5, 6, 7], [4, 5, 6, 7], [4, 5, 6, 7, 8]],
    },
    test: [
      { ...js.practice.test[0], option: 'if n >= 2' },
      { ...js.practice.test[1], option: 'baru = sekarang + 1' },
    ],
    change: [
      {
        ...js.practice.change[0],
        edits: [
          {
            line: 5,
            answer: 'baru = sebelum * 2 + sekarang',
            wrongHints: {
              'baru = sebelum + sekarang * 2': 'Yang jadi dua kali malah cara yang diakhiri langkah `1`: `n = 3` jadi `7`.',
              'baru = (sebelum + sekarang) * 2': 'Langkah `1` ikut dihitung dua kali: `n = 2` jadi `4`.',
            },
          },
        ],
        alsoOk: { ...js.practice.change[0].alsoOk },
      },
      {
        ...js.practice.change[1],
        edits: [
          {
            line: 7,
            answer: 'sekarang = 0 if i == 4 else baru',
            wrongHints: {
              'sekarang = 0 if n == 4 else baru': '`n` itu tujuan, bukan anak tangga yang sedang dihitung: `n = 5` tetap `8`.',
              'sekarang = sebelum if i == 4 else baru': 'Anak tangga ke-`4` mendapat angka anak tangga ke-`3`: hasilnya `3`, bukan `0`.',
            },
          },
        ],
        lineHints: {
          4: js.practice.change[1].lineHints[4],
          6: js.practice.change[1].lineHints[6],
          8: js.practice.change[1].lineHints[9],
        },
        alsoOk: { 5: 'Bisa juga di sini, tapi syaratnya harus memakai `i`: kalau `baru` jadi `0`, `sekarang` ikut `0`.' },
      },
    ],
  },
  siblings: [
    {
      ...fibo,
      starterCode: def('fibo', 'n'),
      approaches: [
        { id: 'rolling', label: 'Dua variabel', complexity: 'O(n)', pattern: /^(?![\s\S]*\w\[)[\s\S]*(\bfor\b|\bwhile\b)/ },
        { id: 'table', label: 'List DP', complexity: 'O(n)', pattern: /\w\[/ },
        { id: 'recursion', label: 'Rekursi polos', complexity: 'O(2ⁿ)', pattern: /fibo\s*\(\s*n\s*-/, note: 'Benar, tetapi sangat lambat untuk `n` besar.' },
      ],
      bestPracticeRules: [noPrint],
      samples: [{ name: 'Dua variabel', code: 'def fibo(n):\n    a = 0\n    b = 1\n    for i in range(n):\n        baru = a + b\n        a = b\n        b = baru\n    return a', expectPass: true }],
    },
    {
      ...cheapest,
      fnName: 'biaya_naik',
      starterCode: def('biaya_naik', 'biaya'),
      approaches: [
        { id: 'rolling', label: 'Dua variabel', complexity: 'O(n)', pattern: /^(?![\s\S]*(\w\[[^\]]*\]\s*\+?=(?!=)|\.append\s*\())[\s\S]*(\bfor\b|\bwhile\b)/ },
        { id: 'table', label: 'List DP', complexity: 'O(n)', pattern: /\w\[[^\]]*\]\s*\+?=(?!=)|\.append\s*\(/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [{ name: 'Dua variabel', code: 'def biaya_naik(biaya):\n    dua = 0\n    satu = 0\n    for i in range(2, len(biaya) + 1):\n        baru = min(satu + biaya[i - 1], dua + biaya[i - 2])\n        dua = satu\n        satu = baru\n    return satu', expectPass: true }],
    },
  ],
};

export default lesson;
