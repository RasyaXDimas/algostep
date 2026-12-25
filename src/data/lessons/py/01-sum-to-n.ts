import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../01-sum-to-n';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [even, factorial] = js.siblings;

const mission = js.tiers.easy.mission;

const whileTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 3, total: 0 }, note: '`total` dimulai dari `0`.' },
  { stepLabel: 'Putaran 1', variables: { n: 2, total: 3 }, note: '`n > 0` benar: tambahkan 3, lalu `n -= 1`.' },
  { stepLabel: 'Putaran 2', variables: { n: 1, total: 5 }, note: 'Tambahkan 2, lalu `n -= 1`.' },
  { stepLabel: 'Putaran 3', variables: { n: 0, total: 6 }, note: 'Tambahkan 1, lalu `n -= 1`.' },
  { stepLabel: 'Selesai', variables: { n: 0, total: 6 }, note: '`n > 0` salah, loop berhenti. Hasil: `6`.' },
];

const forTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 3, i: '-', total: 0 }, note: '`total` dimulai dari `0`.' },
  { stepLabel: 'i = 1', variables: { n: 3, i: 1, total: 1 }, note: 'Tambahkan 1.' },
  { stepLabel: 'i = 2', variables: { n: 3, i: 2, total: 3 }, note: 'Tambahkan 2.' },
  { stepLabel: 'i = 3', variables: { n: 3, i: 3, total: 6 }, note: 'Tambahkan 3.' },
  { stepLabel: 'Selesai', variables: { n: 3, i: 3, total: 6 }, note: '`range` sudah habis. Hasil: `6`.' },
];

const downTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 3, i: '-', total: 0 }, note: '`total` dimulai dari `0`.' },
  { stepLabel: 'i = 3', variables: { n: 3, i: 3, total: 3 }, note: 'Tambahkan 3.' },
  { stepLabel: 'i = 2', variables: { n: 3, i: 2, total: 5 }, note: 'Tambahkan 2.' },
  { stepLabel: 'i = 1', variables: { n: 3, i: 1, total: 6 }, note: 'Tambahkan 1.' },
  { stepLabel: 'Selesai', variables: { n: 3, i: 1, total: 6 }, note: '`range` sudah habis. Hasil: `6`.' },
];

const upWhileTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 3, i: 1, total: 0 }, note: '`total` mulai dari `0`, penghitung `i` dari `1`.' },
  { stepLabel: 'Putaran 1', variables: { n: 3, i: 2, total: 1 }, note: '`i <= n` benar: tambahkan 1, lalu `i += 1`.' },
  { stepLabel: 'Putaran 2', variables: { n: 3, i: 3, total: 3 }, note: 'Tambahkan 2, lalu `i += 1`.' },
  { stepLabel: 'Putaran 3', variables: { n: 3, i: 4, total: 6 }, note: 'Tambahkan 3, lalu `i += 1`.' },
  { stepLabel: 'Selesai', variables: { n: 3, i: 4, total: 6 }, note: '`i <= n` salah, loop berhenti. Hasil: `6`.' },
];

// --- Slots ---

const initSlot = () => slot('Berapa nilai awal `total`?', '0', {
  '1': 'Mulai dari `1` membuat hasil kelebihan 1.',
  n: 'Mulai dari `n` membuat `n` terhitung dua kali.',
  '-1': 'Mulai dari `-1` membuat hasil kurang 1.',
});
const whileSlot = () => slot('Kata untuk mengulang selama syaratnya benar?', 'while', {
  if: '`if` tidak mengulang, hanya satu angka yang ditambahkan.',
  for: '`for` butuh `in`, di sini kodenya error.',
  else: '`else` butuh `if` sebelumnya dan tidak menerima syarat.',
});
const condSlot = () => slot('Kapan loop masih harus berjalan?', 'n > 0', {
  'n < 0': 'Loop tidak jalan saat `n` positif.',
  'n > 1': 'Angka 1 terlewat.',
  'n == 0': 'Loop tidak jalan saat `n` positif, jadi tidak ada yang dijumlahkan.',
});
const addNSlot = () => slot('Baris apa yang menambahkan `n` ke hasil?', 'total += n', {
  'total = n': '`=` menimpa nilai lama, bukan menambahkan.',
  'total += 1': 'Itu hanya menghitung jumlah putaran.',
  'n += total': 'Terbalik: hasil harus disimpan di `total`.',
});
const decSlot = () => slot('Baris apa yang membuat loop akhirnya berhenti?', 'n -= 1', {
  'n += 1': '`n` terus naik, loop tidak pernah berhenti.',
  'total -= 1': '`n` tidak berubah, loop tidak pernah berhenti.',
  'n - 1': 'Hanya menghitung, `n` tidak berubah: loop tidak berhenti.',
});
const forSlot = () => slot('Kata untuk mengulang tiap angka dalam deret?', 'for', {
  while: '`i` belum punya nilai, kodenya berhenti dengan error.',
  if: '`i` belum punya nilai, kodenya berhenti dengan error.',
  with: '`with` tidak dipakai untuk mengulang, kodenya error.',
});
const addISlot = () => slot('Apa isi badan loop?', 'total += i', {
  'total = i': '`=` menimpa nilai lama, bukan menambahkan.',
  'total += n': 'Menambah `n` terus-menerus menghasilkan `n * n`.',
  'total += 1': 'Itu hanya menghitung jumlah putaran.',
});

// --- Pre-Hard ---

const resultStart: Link[] = [
  ['total', 'Siapkan penampung hasil. Namanya?', { n: '`n` sudah dipakai parameter, angka masukannya tertimpa.', return: '`return` bukan nama variabel.', let: 'Python tidak memakai `let`.' }],
  ['=', 'Beri nilai awal.', { '==': '`==` membandingkan, bukan mengisi.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  ['0', 'Nilai awal sebelum ada yang dijumlahkan?', { '1': 'Hasilnya kelebihan 1.', n: '`n` terhitung dua kali.', '[]': 'List tidak bisa ditambah angka.' }],
  NL,
];

const addTo: Link = ['+=', 'Tambahkan ke isi yang lama.', { '==': '`==` hanya membandingkan.', '-=': 'Itu mengurangi, hasilnya jadi negatif.', '*=': '`0` dikali apa pun tetap `0`.' }];

const ending = (more: Record<string, string>, resultWrong: Record<string, string>): Link[] => [
  leave('Isi loop sudah lengkap. Lalu?', {
    return: 'Kalau `return` ditulis di dalam loop, fungsi berhenti di putaran pertama.',
    total: '`total` sudah diperbarui di putaran ini.',
    ...more,
  }),
  ['return', 'Serahkan hasilnya dengan?', { print: '`print` hanya mencetak, hasilnya tidak diserahkan.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan satu angka.' }],
  ['total', 'Apa yang diserahkan?', resultWrong],
];

const steps = pyChain([
  ...resultStart,
  ['while', 'Mulai pengulangan.', { if: '`if` tidak mengulang.', return: 'Belum ada yang dijumlahkan.' }],
  ['n', 'Variabel apa yang menentukan loop lanjut?', { total: '`total` mulai dari `0`, loop tidak pernah jalan.', i: '`i` tidak pernah dibuat.', '0': 'Syaratnya selalu salah.' }],
  ['>', 'Lebih besar, lebih kecil, atau sama?', { '<': 'Loop tidak jalan saat `n` positif.', '==': 'Loop tidak jalan saat `n` positif.', '<=': 'Loop tidak jalan saat `n` positif.' }],
  ['0', 'Batas bawah loop?', { '1': 'Angka 1 terlewat.', total: '`total` terus naik, loop berhenti terlalu cepat.', n: '`n > n` selalu salah.' }],
  ':',
  ['total', 'Di dalam loop, apa yang diperbarui lebih dulu?', { [OUT]: 'Loop ini belum punya isi.', n: '`n` malah membesar, loop tidak berhenti.', return: '`return` mengakhiri fungsi, bukan menampung angka.' }],
  addTo,
  ['n', 'Apa yang ditambahkan?', { '1': 'Itu hanya menghitung jumlah putaran.', total: '`0` ditambah `0` tetap `0`.', i: '`i` tidak pernah dibuat.' }],
  NL,
  ['n', 'Agar loop bisa berhenti, variabel mana yang diubah?', { total: '`n` tetap, loop tidak pernah berhenti.', [OUT]: 'Tanpa mengubah `n`, loop tidak berhenti.', i: '`i` tidak pernah dibuat.' }],
  ['-=', 'Bagaimana `n` diubah?', { '+=': '`n` terus naik, loop tidak berhenti.', '-': 'Hanya menghitung, `n` tidak berubah.', '==': '`==` hanya membandingkan.' }],
  ['1', 'Dikurangi berapa?', { '0': '`n` tidak berubah, loop tidak berhenti.', n: '`n` langsung jadi `0`, hanya satu angka dijumlahkan.', total: '`n` turun terlalu jauh, angka lain terlewat.' }],
  NL,
  ...ending({ n: '`n` sudah dikurangi.' }, { n: '`n` sudah habis, bukan hasilnya.', '0': 'Selalu `0`, apa pun jumlahnya.', i: '`i` tidak pernah dibuat.' }),
]);

const forRest: Link[] = [
  ['i', 'Nama untuk angka yang sedang dijumlahkan?', { n: '`n` adalah batas, jangan ditimpa.', total: '`total` adalah penampung hasil.', let: 'Python tidak memakai `let`.' }],
  ['in', 'Ambil angkanya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['range', 'Pembuat deret angka?', { len: '`len` menghitung panjang, bukan membuat deret.', n: '`n` hanya satu angka.', sum: '`sum` menjumlahkan, bukan membuat deret.' }],
  '(',
  ['1', 'Angka pertama yang dijumlahkan?', { '2': 'Angka 1 terlewat.', n: 'Hanya angka `n` yang ikut.', i: '`i` belum punya nilai.' }],
  ',',
  ['n', 'Batas akhirnya mengikuti apa?', { total: 'Deretnya kosong, hasilnya `0`.', i: '`i` belum punya nilai.', '1': 'Hanya angka 1 yang ikut.' }],
  ['+', '`range` berhenti sebelum batasnya. Supaya `n` ikut?', { '-': 'Deretnya malah makin pendek.', '*': 'Batasnya tetap `n`, jadi `n` terlewat.', '%': 'Sisanya `0`, jadi deretnya kosong.' }],
  ['1', 'Ditambah berapa?', { '2': 'Satu angka setelah `n` ikut dijumlahkan.', '0': 'Batasnya tidak bergeser, `n` terlewat.', n: 'Deretnya jadi terlalu panjang.' }],
  ')',
  ':',
  ['total', 'Di dalam loop, apa yang diperbarui?', { [OUT]: 'Loop ini belum punya isi.', i: '`i` yang berubah, `total` tetap `0`.', return: '`return` mengakhiri fungsi, bukan menampung angka.' }],
  addTo,
  ['i', 'Apa yang ditambahkan?', { n: 'Hasilnya jadi `n * n`.', '1': 'Itu hanya menghitung jumlah putaran.', total: '`0` ditambah `0` tetap `0`.' }],
  NL,
  ...ending({ i: '`for` sudah menggerakkan `i`.' }, { n: 'Yang keluar angka masukan, bukan jumlahnya.', i: '`i` hanya angka terakhir.', '0': 'Selalu `0`, apa pun jumlahnya.' }),
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'sum-to-n',
  fnName: 'jumlahkan',
  langNotes: [
    '`range(1, n)` di Python berhenti sebelum `n`. Supaya `n` ikut, ditulis `range(1, n + 1)`.',
    'Python tidak punya `n++` atau `n--`. Ditulis `n += 1` dan `n -= 1`.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def jumlahkan(n):
    total = {{0}}
    for i in range(1, n + 1):
        total += {{1}}
    return {{2}}`, 'py'),
      blanks: [
        slot('Berapa nilai awal `total`?', '0', {
          '1': 'Mulai dari `1` membuat hasil kelebihan 1.',
          n: 'Mulai dari `n` membuat `n` terhitung dua kali.',
        }),
        slot('Apa yang ditambahkan ke `total` di tiap putaran?', 'i', {
          n: 'Menambah `n` terus-menerus menghasilkan `n * n`.',
          '1': 'Menambah `1` hanya menghitung jumlah putaran.',
        }),
        slot('Nilai apa yang dikembalikan?', 'total', {
          n: '`n` adalah masukan, bukan hasil penjumlahan.',
          i: '`i` hanya angka terakhir, bukan jumlahnya.',
        }),
      ],
      trace: forTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def jumlahkan(n):
    total = 0
    {{0}} {{1}}:
        {{2}}
        {{3}}
    return total`, 'py'),
      blanks: [whileSlot(), condSlot(), addNSlot(), decSlot()],
      trace: whileTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def jumlahkan(n):
    total = {{0}}
    {{1}} {{2}}:
        {{3}}
        {{4}}
    return {{5}}`, 'py'),
      blanks: [
        initSlot(),
        whileSlot(),
        condSlot(),
        addNSlot(),
        decSlot(),
        slot('Apa yang dikembalikan?', 'total', {
          n: 'Setelah loop, `n` sudah habis, bukan jumlahnya.',
          '0': 'Selalu `0`, apa pun jumlahnya.',
          'total - 1': 'Hasilnya kurang satu.',
        }),
      ],
      trace: whileTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def jumlahkan(n):
    {{0}}
    {{1}}:
        {{2}}
        {{3}}
    return total`, 'py'),
      blanks: [
        slot('Baris untuk menyiapkan penampung hasil?', 'total = 0', {
          'total = 1': 'Mulai dari `1` membuat hasil kelebihan 1.',
          'total = n': '`n` terhitung dua kali.',
          'total = []': 'List tidak bisa ditambah angka: error.',
        }),
        slot('Baris pembuka pengulangan?', 'while n > 0', {
          'if n > 0': '`if` tidak mengulang, hanya satu angka yang ditambahkan.',
          'while n < 0': 'Loop ini tidak jalan saat `n` positif.',
          'while total > 0': '`total` mulai dari `0`, loop tidak pernah jalan.',
        }),
        slot('Baris pertama di dalam loop?', 'total += n', {
          'total = n': '`=` menimpa nilai lama, bukan menambahkan.',
          'total += 1': 'Itu hanya menghitung jumlah putaran.',
          'n += total': 'Terbalik: hasil harus disimpan di `total`.',
        }),
        slot('Baris terakhir di dalam loop?', 'n -= 1', {
          'n += 1': '`n` terus naik, loop tidak pernah berhenti.',
          'total -= 1': '`n` tidak berubah, loop tidak pernah berhenti.',
          'n - 1': 'Hanya menghitung, `n` tidak berubah: loop tidak berhenti.',
        }),
      ],
      trace: whileTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def jumlahkan(n):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's4',
        {
          while: 'Kali ini `n` sendiri yang dikurangi sampai habis. Baris loopnya diawali apa?',
          for: 'Kali ini `n` tetap, dan penghitung naik dari 1. Baris loopnya diawali apa?',
        },
        'for',
        { if: '`if` tidak mengulang.', return: 'Belum ada yang dijumlahkan.' },
        forRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { while: whileTrace, for: forTrace },
    },
    hard: {
      ...js.tiers.hard,
      starterCode: 'def jumlahkan(n):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'gauss', label: 'Rumus Gauss', complexity: 'O(1)', pattern: /\*\s*\(\s*n\s*\+\s*1\s*\)|\(\s*n\s*\+\s*1\s*\)\s*\*/ },
        { id: 'recursion', label: 'Rekursi', complexity: 'O(n)', pattern: /jumlahkan\s*\(\s*n\s*-\s*1\s*\)/ },
        { id: 'sum', label: 'sum(range)', complexity: 'O(n)', pattern: /\bsum\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'while', code: 'def jumlahkan(n):\n    total = 0\n    while n > 0:\n        total += n\n        n -= 1\n    return total', expectPass: true },
        { name: 'for', code: 'def jumlahkan(n):\n    total = 0\n    for i in range(1, n + 1):\n        total += i\n    return total', expectPass: true },
        { name: 'Gauss O(1)', code: 'def jumlahkan(n):\n    if n <= 0:\n        return 0\n    return n * (n + 1) // 2', expectPass: true },
        { name: 'sum', code: 'def jumlahkan(n):\n    return sum(range(1, n + 1))', expectPass: true },
        { name: 'Rekursi', code: 'def jumlahkan(n):\n    if n <= 0:\n        return 0\n    return n + jumlahkan(n - 1)', expectPass: true },
        { name: 'Demo Bug (range kurang satu)', code: 'def jumlahkan(n):\n    total = 0\n    for i in range(1, n):\n        total += i\n    return total', expectPass: false },
      ],
    },
  },
  altTiers: {
    // for loop counting up
    medium: [{
      mission,
      lines: codeLines(`def jumlahkan(n):
    total = 0
    {{0}} i in {{1}}:
        {{2}}
    return total`, 'py'),
      blanks: [
        forSlot(),
        slot('Deret angka dari 1 sampai `n`?', 'range(1, n + 1)', {
          'range(1, n)': '`range` berhenti sebelum batasnya, jadi `n` terlewat.',
          'range(n)': 'Deretnya berhenti sebelum `n`.',
          'range(2, n + 1)': 'Angka 1 terlewat.',
        }),
        addISlot(),
      ],
      trace: forTrace,
    }],
    // for loop counting down from n
    advanced: [{
      mission,
      lines: codeLines(`def jumlahkan(n):
    total = {{0}}
    {{1}} i in {{2}}:
        {{3}}
    return {{4}}`, 'py'),
      blanks: [
        initSlot(),
        forSlot(),
        slot('Hitung mundur dari `n` sampai 1?', 'range(n, 0, -1)', {
          'range(n, 1, -1)': 'Angka 1 terlewat.',
          'range(n, 0)': 'Tanpa langkah `-1`, deretnya kosong.',
          'range(n - 1, 0, -1)': 'Angka `n` tidak ikut dijumlahkan.',
        }),
        addISlot(),
        slot('Apa yang dikembalikan?', 'total', {
          i: '`i` hanya angka terakhir, bukan jumlahnya.',
          n: '`n` adalah masukan, bukan hasil penjumlahan.',
          'total - 1': 'Hasilnya kurang satu.',
        }),
      ],
      trace: downTrace,
    }],
    // while loop counting up with its own counter
    challenge: [{
      mission,
      lines: codeLines(`def jumlahkan(n):
    total = 0
    {{0}}
    {{1}}:
        {{2}}
        {{3}}
    return total`, 'py'),
      blanks: [
        slot('Baris untuk menyiapkan penghitung yang mulai dari angka pertama?', 'i = 1', {
          'i = n': 'Loop ini menghitung naik; mulai dari `n` hanya menambahkan `n`.',
          'i = 2': 'Angka 1 terlewat.',
          'i = n + 1': 'Syarat loop langsung salah, hasilnya `0`.',
        }),
        slot('Baris pembuka pengulangan?', 'while i <= n', {
          'while i < n': 'Angka `n` tidak ikut dijumlahkan.',
          'if i <= n': '`if` tidak mengulang, hanya satu angka yang ditambahkan.',
          'while i > n': 'Loop ini tidak jalan saat `n` positif.',
        }),
        slot('Baris pertama di dalam loop?', 'total += i', {
          'total = i': '`=` menimpa nilai lama, bukan menambahkan.',
          'total += n': 'Menambah `n` terus-menerus menghasilkan `n * n`.',
          'i += total': 'Terbalik: hasil harus disimpan di `total`.',
        }),
        slot('Baris terakhir di dalam loop?', 'i += 1', {
          'i -= 1': '`i` terus turun, loop tidak pernah berhenti.',
          'n += 1': 'Batas ikut menjauh, loop tidak pernah berhenti.',
          'total += 1': '`i` tidak berubah, loop tidak pernah berhenti.',
        }),
      ],
      trace: upWhileTrace,
    }],
  },
  practice: {
    read: {
      ...js.practice!.read,
      frameLines: [[2], [3, 4], [3, 4], [3, 4], [3, 5]],
    },
    test: [
      { ...js.practice!.test[0], option: 'if n > 0' },
      { ...js.practice!.test[1], option: 'total = n' },
    ],
    change: [
      {
        request: js.practice!.change[0].request,
        tests: js.practice!.change[0].tests,
        edits: [
          {
            line: 4,
            answer: 'total += n * n',
            wrongHints: {
              'total += n * 2': 'Itu dua kali angkanya, bukan angka dikali dirinya sendiri.',
              'total = n * n': '`total` ditimpa terus, yang tersisa hanya kuadrat dari `1`.',
            },
          },
        ],
        lineHints: {
          2: 'Penampung tetap mulai dari `0`. Yang berubah: angka yang ditambahkan.',
          3: 'Angka yang diproses tetap sama, dari `n` sampai `1`.',
          5: 'Hitung mundurnya tetap satu per satu.',
          6: 'Yang dikembalikan tetap jumlah di `total`.',
        },
        missed: 'Coba `3`. Apakah hasilnya sudah `14`?',
        why: 'Cukup yang ditambahkan diganti: dari `n` menjadi `n * n`.',
      },
      {
        request: js.practice!.change[1].request,
        tests: js.practice!.change[1].tests,
        edits: [
          {
            line: 2,
            answer: 'total = []',
            wrongHints: {
              "total = ''": 'Penampungnya jadi teks, bukan list angka.',
              'total = [n]': 'List sudah berisi `n` sejak awal, padahal harus kosong.',
            },
          },
          {
            line: 4,
            answer: 'total.append(n)',
            wrongHints: {
              'total.insert(0, n)': '`insert(0, …)` menaruh di depan, jadi urutannya terbalik.',
              'total = n': '`total` ditimpa satu angka, yang keluar bukan list.',
            },
          },
        ],
        lineHints: {
          3: 'Angka yang diproses tetap sama, dari `n` sampai `1`.',
          5: 'Hitung mundurnya tetap dibutuhkan, urutannya sudah pas.',
        },
        alsoOk: {
          6: 'Bisa juga di sini, tapi ada cara yang tidak perlu membalik list-nya.',
        },
        missed: 'Coba `3`. Apakah yang keluar sudah list `[3, 2, 1]`?',
        why: 'Penampungnya jadi list kosong, dan tiap angka dimasukkan ke list, bukan dijumlahkan.',
      },
    ],
  },
  siblings: [
    {
      ...even,
      fnName: 'jumlah_genap',
      starterCode: 'def jumlah_genap(n):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'formula', label: 'Rumus langsung', complexity: 'O(1)', pattern: /^(?![\s\S]*\b(for|while)\b)[\s\S]*n\s*\/\/\s*2/ },
        { id: 'recursion', label: 'Rekursi', complexity: 'O(n)', pattern: /jumlah_genap\s*\(\s*n\s*-/ },
        { id: 'sum', label: 'sum(range)', complexity: 'O(n)', pattern: /\bsum\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'for', code: 'def jumlah_genap(n):\n    total = 0\n    for i in range(2, n + 1, 2):\n        total += i\n    return total', expectPass: true },
      ],
    },
    {
      ...factorial,
      fnName: 'faktorial',
      starterCode: 'def faktorial(n):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'recursion', label: 'Rekursi', complexity: 'O(n)', pattern: /faktorial\s*\(\s*n\s*-\s*1\s*\)/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'for', code: 'def faktorial(n):\n    hasil = 1\n    for i in range(2, n + 1):\n        hasil *= i\n    return hasil', expectPass: true },
        { name: 'Rekursi', code: 'def faktorial(n):\n    if n <= 1:\n        return 1\n    return n * faktorial(n - 1)', expectPass: true },
      ],
    },
  ],
};

export default lesson;
