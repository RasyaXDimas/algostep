import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../03-count-even';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [digits, jewels] = js.siblings;

const mission = 'Kembalikan banyaknya angka genap di `arr`. `0` dan bilangan negatif genap ikut dihitung, dan list boleh kosong.';

const arr = [1, 2, 3, 4];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', count: 0 }, array: arr, note: 'Penghitung mulai dari `0`.' },
  { stepLabel: 'x = 1', variables: { x: 1, count: 0 }, array: arr, pointers: { x: 0 }, note: '`1 % 2` bersisa `1`, ganjil.' },
  { stepLabel: 'x = 2', variables: { x: 2, count: 1 }, array: arr, pointers: { x: 1 }, note: '`2 % 2 == 0`, penghitung naik.' },
  { stepLabel: 'x = 3', variables: { x: 3, count: 1 }, array: arr, pointers: { x: 2 }, note: '`3` ganjil, penghitung tetap.' },
  { stepLabel: 'x = 4', variables: { x: 4, count: 2 }, array: arr, pointers: { x: 3 }, note: '`4` genap, penghitung naik.' },
  { stepLabel: 'Selesai', variables: { x: 4, count: 2 }, array: arr, note: 'Fungsi mengembalikan `2`.' },
];

const indexTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', count: 0 }, array: arr, note: 'Penghitung mulai dari `0`.' },
  { stepLabel: 'i = 0', variables: { i: 0, count: 0 }, array: arr, pointers: { i: 0 }, note: '`arr[0]` bernilai `1`, ganjil.' },
  { stepLabel: 'i = 1', variables: { i: 1, count: 1 }, array: arr, pointers: { i: 1 }, note: '`arr[1]` bernilai `2`, genap.' },
  { stepLabel: 'i = 2', variables: { i: 2, count: 1 }, array: arr, pointers: { i: 2 }, note: '`arr[2]` bernilai `3`, ganjil.' },
  { stepLabel: 'i = 3', variables: { i: 3, count: 2 }, array: arr, pointers: { i: 3 }, note: '`arr[3]` bernilai `4`, genap.' },
  { stepLabel: 'Selesai', variables: { i: 3, count: 2 }, array: arr, note: '`range` sudah habis, hasilnya `2`.' },
];

const whileTrace: TraceFrame[] = [
  ...indexTrace.slice(0, -1),
  { stepLabel: 'Selesai', variables: { i: 4, count: 2 }, array: arr, note: '`i < len(arr)` salah, hasilnya `2`.' },
];

// Same input as `trace`, for the variant that skips odd values.
const skipTrace: TraceFrame[] = trace.map((f, i) => ({
  ...f,
  note: ['Penghitung mulai dari `0`.', '`1` ganjil, `continue`.', '`2` genap, penghitung naik.', '`3` ganjil, `continue`.', '`4` genap, penghitung naik.', 'Fungsi mengembalikan `2`.'][i],
}));

const fromEndTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', count: 0 }, array: arr, note: 'Penghitung mulai dari `0`, telusuri dari belakang.' },
  { stepLabel: 'i = 3', variables: { i: 3, count: 1 }, array: arr, pointers: { i: 3 }, note: '`4` genap, penghitung naik.' },
  { stepLabel: 'i = 2', variables: { i: 2, count: 1 }, array: arr, pointers: { i: 2 }, note: '`3` ganjil, `continue`.' },
  { stepLabel: 'i = 1', variables: { i: 1, count: 2 }, array: arr, pointers: { i: 1 }, note: '`2` genap, penghitung naik.' },
  { stepLabel: 'i = 0', variables: { i: 0, count: 2 }, array: arr, pointers: { i: 0 }, note: '`1` ganjil, `continue`.' },
  { stepLabel: 'Selesai', variables: { i: 0, count: 2 }, array: arr, note: '`range` sudah habis, hasilnya `2`.' },
];

// --- Slots ---

const initSlot = () => slot('Nilai awal penghitung:', '0', {
  '1': 'Hasilnya akan kelebihan satu.',
  'len(arr)': 'Itu banyaknya semua isi, belum disaring.',
  '-1': 'Hasilnya akan kurang satu.',
});
const forSlot = () => slot('Kata untuk mengulang satu per satu:', 'for', {
  while: 'Variabel putarannya belum ada: kodenya berhenti dengan error.',
  if: 'Variabel putarannya belum ada: kodenya berhenti dengan error.',
  with: '`with` tidak dipakai untuk mengulang, kodenya error.',
});
const ifSlot = () => slot('Saring isi dengan kata:', 'if', {
  while: 'Angka yang cocok diperiksa terus, loop tidak berhenti.',
  else: '`else` tidak menerima syarat.',
  for: '`for` butuh `in`, kodenya error.',
});

// --- Pre-Hard ---

const resultStart: Link[] = [
  ['count', 'Siapkan penghitung. Namanya?', { arr: '`arr` sudah dipakai parameter, listnya tertimpa.', return: '`return` bukan nama variabel.', let: 'Python tidak memakai `let`.' }],
  ['=', 'Beri nilai awal.', { '==': '`==` membandingkan, bukan mengisi.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  ['0', 'Berapa hitungan sebelum ada yang diperiksa?', { '1': 'Hasilnya kelebihan satu.', '[]': 'List tidak bisa ditambah angka.', arr: 'Penghitung harus angka, bukan list.' }],
  NL,
  ['for', 'Semua isi harus diperiksa. Mulai dengan?', { if: '`if` tidak mengulang.', while: '`while` mengulang selama syaratnya benar, tidak mengambil isi satu per satu.', return: 'Belum ada yang diperiksa.' }],
];

const startIf: Link = ['if', 'Di dalam loop, hanya angka tertentu yang dihitung. Mulai dengan?', {
  [OUT]: 'Loop ini belum punya isi.',
  for: '`for` butuh `in`, kodenya error.',
  return: '`return` mengakhiri fungsi, bukan memeriksa angka.',
}];

const evenCheck: Link[] = [
  ['%', 'Operator sisa bagi?', { '/': '`/` memberi hasil bagi, bukan sisa.', '//': '`//` memberi hasil bagi bulat, bukan sisa.', '*': 'Perkalian tidak memberi tahu genap atau ganjil.' }],
  ['2', 'Pembaginya?', { '0': 'Sisa bagi `0` membuat error.', '1': 'Semua bilangan bulat habis dibagi `1`.', '3': 'Itu memeriksa kelipatan 3.' }],
  ['==', 'Operator pembanding?', { '=': '`=` mengisi nilai, bukan membandingkan.', '!=': 'Yang terhitung malah angka ganjil.', '>': 'Yang terhitung malah angka ganjil.' }],
  ['0', 'Sisa yang menandakan genap?', { '1': 'Sisa `1` menandakan ganjil.', '2': 'Sisa bagi dua tidak pernah `2`.', '-1': 'Di Python sisanya tidak pernah `-1`, jadi tidak ada yang terhitung.' }],
  ':',
];

const tally = (skipped: Record<string, string>, resultWrong: Record<string, string>): Link[] => [
  ['count', 'Syaratnya benar. Apa yang diubah?', { [OUT]: 'Cabang ini belum punya isi.', arr: 'List tidak bisa ditambah angka: error.', ...skipped }],
  ['+=', 'Tambahkan ke isi yang lama.', { '==': '`==` hanya membandingkan.', '-=': 'Hitungannya malah berkurang.', '*=': '`0` dikali apa pun tetap `0`.' }],
  ['1', 'Ditambah berapa?', { '0': 'Hitungan tidak pernah naik.', '2': 'Tiap angka genap terhitung dua kali.', arr: 'Angka tidak bisa ditambah list: error.' }],
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { return: '`return` di sini berhenti di angka genap pertama.', count: 'Satu angka cukup dihitung satu kali.', else: '`else` harus sejajar dengan `if`, bukan di dalamnya.' }),
  leave('Setelah `if`, tidak ada lagi yang dikerjakan untuk satu angka. Lalu?', { return: 'Kalau `return` ditulis di dalam loop, hanya angka pertama yang diperiksa.', break: '`break` menghentikan loop di putaran pertama.', else: 'Angka ganjil tidak perlu diapa-apakan.' }),
  ['return', 'Semua sudah diperiksa. Serahkan hasilnya dengan?', { print: '`print` hanya mencetak, hasilnya tidak diserahkan.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan satu angka.' }],
  ['count', 'Apa yang diserahkan?', resultWrong],
];

const steps = pyChain([
  ...resultStart,
  ['x', 'Nama untuk satu angka?', { arr: 'Itu list yang ditelusuri.', count: '`count` sudah dipakai untuk hitungan.', return: '`return` bukan nama variabel.' }],
  ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['arr', 'Yang ditelusuri?', { count: 'Satu angka tidak bisa ditelusuri.', x: '`x` itu nama tiap angka.', len: '`len` bukan sesuatu yang bisa ditelusuri.' }],
  ':',
  startIf,
  ['x', 'Angka mana yang diperiksa?', { count: 'Yang diuji hitungannya, bukan isi list.', arr: 'List tidak bisa dicari sisa baginya.', i: '`i` tidak pernah dibuat.' }],
  ...evenCheck,
  ...tally({ x: '`x` yang berubah, hitungannya tetap `0`.' }, { x: '`x` hanya angka terakhir.', arr: 'Yang diminta banyaknya, bukan list.', len: '`len` bukan hasilnya.' }),
]);

const indexRest: Link[] = [
  ['in', 'Ambil posisinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['range', 'Pembuat deret angka posisi?', { len: '`len(...)` memberi satu angka, tidak bisa ditelusuri.', count: '`count` angka, tidak bisa dipanggil.', sum: '`sum` menjumlahkan, bukan membuat deret.' }],
  '(',
  ['len', 'Batas posisinya dihitung dengan?', { arr: '`arr` bukan fungsi, kodenya error.', count: '`count` bukan fungsi, kodenya error.', sum: 'Batasnya jadi jumlah isi, bukan banyaknya.' }],
  '(',
  ['arr', 'Banyaknya isi dari apa?', { count: 'Satu angka tidak punya panjang.', i: '`i` belum punya nilai.', x: '`x` tidak pernah dibuat.' }],
  ')',
  ')',
  ':',
  startIf,
  ['arr', 'Angka di posisi ini diambil dari?', { i: 'Itu posisinya, tidak punya isi.', count: 'Itu satu angka, tidak punya posisi.', x: '`x` tidak pernah dibuat.' }],
  '[',
  ['i', 'Posisi yang mana?', { '0': 'Selalu isi pertama yang diperiksa.', '1': 'Selalu isi kedua yang diperiksa.', len: '`len` bukan angka posisi.' }],
  ']',
  ...evenCheck,
  ...tally({ i: '`i` yang berubah, hitungannya tetap `0`.' }, { i: '`i` hanya posisi terakhir.', arr: 'Yang diminta banyaknya, bukan list.', len: '`len` bukan hasilnya.' }),
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'count-even',
  fnName: 'hitung_genap',
  langNotes: [
    '`-3 % 2` di Python hasilnya `1`, di JavaScript `-1`. Jadi di Python `x % 2 == 1` juga mengenali ganjil negatif.',
    'Python tidak punya `count++`. Ditulis `count += 1`.',
    '`for x in arr` di Python memberi isi list. Di JavaScript `for...in` justru memberi posisinya.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def hitung_genap(arr):
    count = 0
    for x in arr:
        if x {{0}} 2 == {{1}}:
            {{2}}
    return count`, 'py'),
      blanks: [
        slot('Operator untuk mendapat sisa pembagian:', '%', {
          '/': '`/` memberi hasil bagi, bukan sisa.',
          '*': 'Perkalian tidak memberi tahu genap atau ganjil.',
        }),
        slot('Sisa bagi 2 yang menandakan genap:', '0', {
          '1': 'Sisa `1` menandakan ganjil.',
          '2': 'Sisa bagi dua tidak pernah `2`.',
        }),
        slot('Tambahkan satu ke penghitung:', 'count += 1', {
          'count -= 1': 'Itu mengurangi hitungan.',
          'x += 1': '`x` yang berubah, hitungannya tetap `0`.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`def hitung_genap(arr):
    count = 0
    {{0}} i in {{1}}:
        {{2}} {{3}}:
            {{4}}
    return count`, 'py'),
      blanks: [
        forSlot(),
        slot('Deret semua posisi di list:', 'range(len(arr))', {
          'range(len(arr) - 1)': 'Isi terakhir terlewat.',
          'len(arr)': 'Itu satu angka, tidak bisa ditelusuri.',
          arr: '`i` jadi isi list, bukan posisi.',
        }),
        ifSlot(),
        slot('Syarat angka saat ini genap:', 'arr[i] % 2 == 0', {
          'i % 2 == 0': 'Itu memeriksa posisinya, bukan isinya.',
          'arr[i] // 2 == 0': '`//` memberi hasil bagi, bukan sisa.',
          'arr[i] % 2 == 1': 'Itu menghitung angka ganjil.',
        }),
        slot('Tambahkan satu ke penghitung:', 'count += 1', {
          'count -= 1': 'Itu mengurangi hitungan.',
          'arr[i] += 1': 'Isi list yang berubah, `count` tetap.',
          'count = 1': 'Hitungan selalu kembali ke `1`.',
        }),
      ],
      trace: indexTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def hitung_genap(arr):
    count = {{0}}
    {{1}} {{2}}:
        {{3}} {{4}}:
            {{5}}
    return count`, 'py'),
      blanks: [
        initSlot(),
        forSlot(),
        slot('Ambil isi list satu per satu:', 'x in arr', {
          'x in range(len(arr))': '`x` berisi posisi `0`, `1`, `2`, bukan isi list.',
          'arr in x': 'Terbalik: yang ditelusuri `arr`, bukan `x`.',
          'x = arr': '`for` di Python tidak memakai `=`, kodenya error.',
        }),
        ifSlot(),
        slot('Syarat angka genap:', 'x % 2 == 0', {
          'x // 2 == 0': '`//` memberi hasil bagi, bukan sisa.',
          'x % 2 == 1': 'Itu menghitung angka ganjil.',
          'x == 2': 'Itu hanya menghitung angka `2`.',
        }),
        slot('Tambahkan satu ke penghitung:', 'count += 1', {
          'count -= 1': 'Itu mengurangi hitungan.',
          'x += 1': '`x` yang berubah, hitungannya tetap `0`.',
          'count = 1': 'Hitungan selalu kembali ke `1`.',
        }),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`def hitung_genap(arr):
    {{0}}
    {{1}}:
        {{2}}:
            {{3}}
    return count`, 'py'),
      blanks: [
        slot('Siapkan penghitung:', 'count = 0', {
          'count = 1': 'Hasilnya akan kelebihan satu.',
          'count = []': 'List tidak bisa ditambah angka: error.',
          'count = len(arr)': 'Itu banyaknya semua isi, belum disaring.',
        }),
        slot('Telusuri semua isi list:', 'for x in arr', {
          'for x in range(len(arr))': '`x` berisi posisi `0`, `1`, `2`, bukan isi list.',
          'for x in arr[:-1]': 'Angka paling belakang tidak pernah diperiksa.',
          'while x in arr': '`x` belum punya nilai, kodenya berhenti dengan error.',
        }),
        slot('Saring hanya yang genap:', 'if x % 2 == 0', {
          'if x % 2 == 1': 'Itu menghitung angka ganjil.',
          'if x // 2 == 0': '`//` memberi hasil bagi, bukan sisa.',
          'while x % 2 == 0': '`x` tidak berubah, loop ini tidak pernah berhenti.',
        }),
        slot('Catat satu temuan:', 'count += 1', {
          'count -= 1': 'Itu mengurangi hitungan.',
          'x += 1': '`x` yang berubah, hitungannya tetap `0`.',
          'return count': 'Fungsi langsung keluar, sisa list tidak diperiksa.',
        }),
      ],
      trace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def hitung_genap(arr):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's5',
        {
          nilai: 'Kali ini ambil angkanya langsung, tanpa posisi. Nama variabelnya?',
          posisi: 'Kali ini telusuri lewat nomor posisi. Nama variabel posisinya?',
        },
        'i',
        { arr: 'Itu list yang ditelusuri.', count: '`count` sudah dipakai untuk hitungan.' },
        indexRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { nilai: trace, posisi: indexTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def hitung_genap(arr):\n    # tulis kodemu di sini\n    pass\n',
      tests: js.tiers.hard.tests.map((t) => ({ ...t, label: t.label.replace('Array kosong', 'List kosong') })),
      approaches: [
        { id: 'sum', label: 'sum(...)', complexity: 'O(n)', pattern: /\bsum\s*\(/ },
        { id: 'comprehension', label: 'List comprehension', complexity: 'O(n)', pattern: /\blen\s*\(\s*\[/ },
        { id: 'filter', label: 'filter', complexity: 'O(n)', pattern: /\bfilter\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'for', code: 'def hitung_genap(arr):\n    count = 0\n    for x in arr:\n        if x % 2 == 0:\n            count += 1\n    return count', expectPass: true },
        { name: 'while', code: 'def hitung_genap(arr):\n    count = 0\n    i = 0\n    while i < len(arr):\n        if arr[i] % 2 == 0:\n            count += 1\n        i += 1\n    return count', expectPass: true },
        { name: 'sum', code: 'def hitung_genap(arr):\n    return sum(1 for x in arr if x % 2 == 0)', expectPass: true },
        { name: 'comprehension', code: 'def hitung_genap(arr):\n    return len([x for x in arr if x % 2 == 0])', expectPass: true },
        { name: 'filter', code: 'def hitung_genap(arr):\n    return len(list(filter(lambda x: x % 2 == 0, arr)))', expectPass: true },
        { name: 'Demo Bug (menyaring posisi)', code: 'def hitung_genap(arr):\n    count = 0\n    for i in range(len(arr)):\n        if i % 2 == 0:\n            count += 1\n    return count', expectPass: false },
      ],
    },
  },
  altTiers: {
    // index loop from the end, skip odd values with continue
    medium: [{
      mission,
      lines: codeLines(`def hitung_genap(arr):
    count = 0
    {{0}} i in {{1}}:
        {{2}} {{3}}:
            {{4}}
        count += 1
    return count`, 'py'),
      blanks: [
        forSlot(),
        slot('Semua posisi, mundur dari yang terakhir:', 'range(len(arr) - 1, -1, -1)', {
          'range(len(arr) - 1, 0, -1)': 'Posisi `0` terlewat.',
          'range(len(arr), -1, -1)': 'Posisi pertamanya di luar list: `IndexError`.',
          'range(len(arr) - 1, -1)': 'Tanpa langkah `-1`, deretnya kosong.',
        }),
        ifSlot(),
        slot('Kapan angka ini harus dilewati (ganjil)?', 'arr[i] % 2 != 0', {
          'arr[i] % 2 == 0': 'Itu malah melewati yang genap.',
          'arr[i] % 2 == -1': 'Di Python sisanya `0` atau `1`, jadi tidak ada yang dilewati.',
          'i % 2 != 0': 'Itu memeriksa posisinya, bukan isinya.',
        }),
        slot('Kata untuk langsung lanjut ke putaran berikutnya:', 'continue', {
          break: '`break` menghentikan seluruh loop.',
          return: '`return` keluar dari fungsi sebelum selesai menghitung.',
          'i -= 1': 'Angka ganjil tetap ikut terhitung.',
        }),
      ],
      trace: fromEndTrace,
    }],
    // for loop that skips odd values with continue
    advanced: [{
      mission,
      lines: codeLines(`def hitung_genap(arr):
    count = {{0}}
    {{1}} {{2}}:
        if {{3}}:
            {{4}}
        {{5}}
    return count`, 'py'),
      blanks: [
        initSlot(),
        forSlot(),
        slot('Ambil isi list satu per satu:', 'x in arr', {
          'x in range(len(arr))': '`x` berisi posisi `0`, `1`, `2`, bukan isi list.',
          'arr in x': 'Terbalik: yang ditelusuri `arr`, bukan `x`.',
          'x = arr': '`for` di Python tidak memakai `=`, kodenya error.',
        }),
        slot('Kapan angka ini harus dilewati (ganjil)?', 'x % 2 != 0', {
          'x % 2 == 0': 'Itu malah melewati yang genap.',
          'x % 2 == -1': 'Di Python sisanya `0` atau `1`, jadi tidak ada yang dilewati.',
          'x // 2 != 0': '`//` memberi hasil bagi, bukan sisa.',
        }),
        slot('Kata untuk langsung lanjut ke angka berikutnya:', 'continue', {
          break: '`break` menghentikan seluruh loop.',
          return: '`return` keluar dari fungsi sebelum selesai menghitung.',
          'x += 1': 'Angka ganjil tetap ikut terhitung.',
        }),
        slot('Tambahkan satu ke penghitung:', 'count += 1', {
          'count -= 1': 'Itu mengurangi hitungan.',
          'x += 1': '`x` yang berubah, hitungannya tetap `0`.',
          'count = 1': 'Hitungan selalu kembali ke `1`.',
        }),
      ],
      trace: skipTrace,
    }],
    // while loop with a manual index
    challenge: [{
      mission,
      lines: codeLines(`def hitung_genap(arr):
    count = 0
    i = 0
    {{0}}:
        {{1}}:
            {{2}}
        {{3}}
    return count`, 'py'),
      blanks: [
        slot('Ulangi selama posisi masih di dalam list:', 'while i < len(arr)', {
          'if i < len(arr)': '`if` tidak mengulang, hanya posisi pertama diperiksa.',
          'while i > len(arr)': 'Syaratnya langsung salah, loop tidak jalan.',
          'while i < len(arr) - 1': 'Angka terakhir terlewat.',
        }),
        slot('Saring hanya yang genap:', 'if arr[i] % 2 == 0', {
          'if i % 2 == 0': 'Itu memeriksa posisinya, bukan isinya.',
          'if arr[i] % 2 == 1': 'Itu menghitung angka ganjil.',
          'while arr[i] % 2 == 0': '`i` tidak maju di dalam `while` ini: tidak berhenti.',
        }),
        slot('Catat satu temuan:', 'count += 1', {
          'count -= 1': 'Itu mengurangi hitungan.',
          'count = 1': 'Hitungan selalu kembali ke `1`.',
          'return count': 'Fungsi langsung keluar, sisa list tidak diperiksa.',
        }),
        slot('Pindah ke posisi berikutnya:', 'i += 1', {
          'i -= 1': 'Posisi mundur terus sampai di luar list: `IndexError`.',
          'arr[i] += 1': 'Isi list yang berubah, `i` tidak maju.',
          'i = 0': 'Posisi selalu kembali ke awal.',
        }),
      ],
      trace: whileTrace,
    }],
  },
  practice: {
    read: {
      args: [arr],
      predict: js.practice!.read.predict,
      purpose: slot('`count` dipakai untuk menyimpan apa?', 'Banyaknya angka genap yang sudah ditemukan', {
        'Angka genap yang terakhir ditemukan': '`count += 1` hanya menambah satu, angkanya tidak disimpan.',
        'Angka yang sedang diperiksa': 'Angka yang sedang diperiksa ada di `x`.',
      }),
      frameLines: [[2], [3, 4], [3, 4, 5], [3, 4], [3, 4, 5], [6]],
    },
    test: [
      { ...js.practice!.test[0], option: 'for x in range(len(arr))' },
      { ...js.practice!.test[1], option: 'if x % 2 == 1' },
    ],
    change: [
      {
        request: js.practice!.change[0].request,
        tests: js.practice!.change[0].tests,
        edits: [
          {
            line: 5,
            answer: 'count += x',
            wrongHints: {
              'count += 2': 'Tiap angka genap dihitung `2`, angkanya sendiri tidak dijumlahkan.',
              'count = x': 'Yang tersisa hanya angka genap terakhir.',
            },
          },
        ],
        lineHints: {
          2: 'Jumlah juga dimulai dari `0`.',
          4: 'Angka yang dipilih tetap angka genap.',
        },
        alsoOk: {
          6: 'Bisa juga di sini, tapi ada cara yang cukup mengganti apa yang ditambahkan.',
        },
        missed: 'Coba `[2, 3, 4]`. Apakah hasilnya sudah `6`?',
        why: 'Cukup yang ditambahkan diganti: dari satu menjadi angkanya sendiri.',
      },
      {
        request: js.practice!.change[1].request,
        tests: js.practice!.change[1].tests,
        edits: [
          {
            line: 4,
            answer: 'if x % 2 != 0:',
            wrongHints: {
              'if x % 2 == -1:': 'Di Python sisanya `0` atau `1`, jadi tidak ada yang terhitung.',
              'if x > 0 and x % 2 != 0:': 'Angka ganjil negatif terlewat.',
            },
          },
        ],
        lineHints: {
          1: 'Yang masuk tetap list angka.',
          3: 'Semua angka tetap perlu diperiksa satu per satu.',
        },
        alsoOk: {
          2: 'Bisa juga mulai dari semua angka lalu dikurangi. Tapi ada cara yang cukup mengganti satu baris.',
          5: 'Bisa juga di sini, kalau hitungannya dibuat berkurang. Tapi ada cara yang cukup satu baris.',
          6: 'Bisa juga di sini, tapi ada cara yang langsung memperbaiki syaratnya.',
        },
        missed: 'Coba `[-3, -2, 5]`. Apakah `-3` dan `5` sudah ikut dihitung, dan `-2` tidak?',
        why: 'Ganjil berarti sisa baginya bukan `0`. Di Python `x % 2 == 1` juga benar.',
      },
    ],
  },
  siblings: [
    {
      ...digits,
      fnName: 'hitung_digit_genap',
      starterCode: 'def hitung_digit_genap(arr):\n    # tulis kodemu di sini\n    pass\n',
      tests: digits.tests.map((t) => ({ ...t, label: t.label.replace('Array kosong', 'List kosong') })),
      approaches: [
        { id: 'string', label: 'Ubah jadi teks', complexity: 'O(n)', pattern: /\bstr\s*\(/ },
        { id: 'math', label: 'Hitung digit secara matematis', complexity: 'O(n)', pattern: /\/\/=?\s*10\b|log10/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Panjang teks', code: 'def hitung_digit_genap(arr):\n    count = 0\n    for x in arr:\n        if len(str(x)) % 2 == 0:\n            count += 1\n    return count', expectPass: true },
      ],
    },
    {
      ...jewels,
      fnName: 'hitung_permata',
      starterCode: 'def hitung_permata(permata, batu):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'set', label: 'set', complexity: 'O(n + m)', pattern: /\bset\s*\(/ },
        { id: 'in', label: 'in per batu', complexity: 'O(n × m)', pattern: /\bin\s+permata\b/ },
        { id: 'count', label: 'count per permata', complexity: 'O(n × m)', pattern: /\.count\s*\(/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'in', code: 'def hitung_permata(permata, batu):\n    count = 0\n    for x in batu:\n        if x in permata:\n            count += 1\n    return count', expectPass: true },
      ],
    },
  ],
};

export default lesson;
