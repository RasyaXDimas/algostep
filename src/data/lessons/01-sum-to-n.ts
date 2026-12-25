import type { AlgorithmLesson, AtomicStep, TraceFrame } from '../../types/curriculum';
import { codeLines, slot } from './helpers';

const mission = 'Jumlahkan semua bilangan bulat dari 1 sampai `n`. Jika `n` nol atau negatif, hasilnya `0`.';

const whileTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 3, total: 0 }, note: '`total` dimulai dari `0`.' },
  { stepLabel: 'Putaran 1', variables: { n: 2, total: 3 }, note: '`n > 0` benar: tambahkan 3, lalu `n--`.' },
  { stepLabel: 'Putaran 2', variables: { n: 1, total: 5 }, note: 'Tambahkan 2, lalu `n--`.' },
  { stepLabel: 'Putaran 3', variables: { n: 0, total: 6 }, note: 'Tambahkan 1, lalu `n--`.' },
  { stepLabel: 'Selesai', variables: { n: 0, total: 6 }, note: '`n > 0` salah, loop berhenti. Hasil: `6`.' },
];

const forTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 3, i: '-', total: 0 }, note: '`total` dimulai dari `0`.' },
  { stepLabel: 'Putaran 1', variables: { n: 3, i: 1, total: 1 }, note: '`i <= n` benar: tambahkan 1.' },
  { stepLabel: 'Putaran 2', variables: { n: 3, i: 2, total: 3 }, note: '`i++`, lalu tambahkan 2.' },
  { stepLabel: 'Putaran 3', variables: { n: 3, i: 3, total: 6 }, note: '`i++`, lalu tambahkan 3.' },
  { stepLabel: 'Selesai', variables: { n: 3, i: 4, total: 6 }, note: '`i <= n` salah, loop berhenti. Hasil: `6`.' },
];

const downTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 3, i: '-', total: 0 }, note: '`total` dimulai dari `0`.' },
  { stepLabel: 'i = 3', variables: { n: 3, i: 3, total: 3 }, note: '`i > 0` benar: tambahkan 3.' },
  { stepLabel: 'i = 2', variables: { n: 3, i: 2, total: 5 }, note: '`i--`, lalu tambahkan 2.' },
  { stepLabel: 'i = 1', variables: { n: 3, i: 1, total: 6 }, note: '`i--`, lalu tambahkan 1.' },
  { stepLabel: 'Selesai', variables: { n: 3, i: 0, total: 6 }, note: '`i > 0` salah, loop berhenti. Hasil: `6`.' },
];

const upWhileTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 3, i: 1, total: 0 }, note: '`total` mulai dari `0`, penghitung `i` dari `1`.' },
  { stepLabel: 'Putaran 1', variables: { n: 3, i: 2, total: 1 }, note: '`i <= n` benar: tambahkan 1, lalu `i++`.' },
  { stepLabel: 'Putaran 2', variables: { n: 3, i: 3, total: 3 }, note: 'Tambahkan 2, lalu `i++`.' },
  { stepLabel: 'Putaran 3', variables: { n: 3, i: 4, total: 6 }, note: 'Tambahkan 3, lalu `i++`.' },
  { stepLabel: 'Selesai', variables: { n: 3, i: 4, total: 6 }, note: '`i <= n` salah, loop berhenti. Hasil: `6`.' },
];

const declSlot = slot('Keyword apa untuk variabel yang nilainya akan berubah?', 'let', {
  const: '`total` berubah di dalam loop, sedangkan `const` tidak bisa diubah.',
  var: '`var` berlaku di seluruh fungsi sehingga rawan bug. Gunakan `let`.',
  return: '`return` mengakhiri fungsi, bukan membuat variabel.',
});
const initSlot = slot('Berapa nilai awal `total`?', '0', {
  '1': 'Mulai dari `1` membuat hasil kelebihan 1.',
  n: 'Mulai dari `n` membuat `n` terhitung dua kali.',
  '-1': 'Mulai dari `-1` membuat hasil kurang 1.',
});
const whileSlot = slot('Keyword apa yang mengulang selama kondisi benar?', 'while', {
  if: '`if` hanya mengecek 1 kali, bukan mengulang.',
  for: '`for` butuh tiga bagian di header, di sini hanya ada kondisi.',
  else: '`else` butuh `if` sebelumnya dan tidak menerima kondisi.',
});
const forSlot = slot('Keyword loop yang header-nya berisi tiga bagian?', 'for', {
  while: '`while` hanya menerima satu kondisi di dalam kurung.',
  if: '`if` hanya mengecek 1 kali, bukan mengulang.',
  switch: '`switch` memilih kasus, bukan mengulang.',
});
const condSlot = slot('Kapan loop masih harus berjalan?', 'n > 0', {
  'n < 0': 'Loop tidak jalan saat `n` positif.',
  'n > 1': 'Angka 1 terlewat.',
  'n == 0': 'Loop hanya jalan saat `n` nol, jadi angka positif tidak dijumlahkan.',
});
const addNSlot = slot('Statement apa yang menambahkan `n` ke hasil?', 'total += n', {
  'total = n': '`=` menimpa nilai lama, bukan menambahkan.',
  'total += 1': 'Itu hanya menghitung jumlah putaran.',
  'n += total': 'Arahnya terbalik: hasil harus disimpan di `total`.',
});
const decSlot = slot('Statement apa yang membuat loop akhirnya berhenti?', 'n--', {
  'n++': '`n` terus naik: infinite loop.',
  'total--': 'Kondisi bergantung pada `n`, bukan `total`.',
  'n - 1': 'Hanya menghitung, nilai `n` tidak berubah: infinite loop.',
});
const addISlot = slot('Apa isi badan loop?', 'total += i', {
  'total = i': '`=` menimpa nilai lama, bukan menambahkan.',
  'total += n': 'Menambah `n` terus-menerus menghasilkan `n * n`.',
  'i += total': 'Arahnya terbalik: hasil harus disimpan di `total`.',
});

const step = (
  prompt: string,
  next: string | null,
  token: string,
  wrongHints: Record<string, string>,
  extra: Partial<AtomicStep> = {}
): AtomicStep => ({
  prompt,
  options: [token, ...Object.keys(wrongHints)],
  accept: { [token]: next },
  wrongHints,
  ...extra,
});

const steps: Record<string, AtomicStep> = {
  s1: step('Siapkan variabel penampung hasil.', 's2', 'let', {
    const: '`const` tidak bisa diubah, padahal nilai penampung akan terus bertambah. Gunakan `let`.',
    var: '`var` berlaku di seluruh fungsi sehingga rawan bug. Gunakan `let`.',
  }),
  s2: step('Beri nama penampung hasil.', 's3', 'total', {
    n: '`n` sudah dipakai sebagai parameter.',
    jumlahkan: '`jumlahkan` adalah nama fungsinya, bukan penampung.',
  }),
  s3: step('Beri nilai awal pada penampung.', 's4', '=', {
    '+=': '`+=` menambah ke nilai lama, sedangkan variabel baru belum punya nilai. Gunakan `=`.',
    '==': '`==` membandingkan, bukan mengisi nilai.',
  }),
  s4: step('Nilai awal sebelum ada yang dijumlahkan?', 's5', '0', {
    '1': 'Mulai dari `1` membuat hasil kelebihan 1.',
    n: 'Mulai dari `n` membuat `n` terhitung dua kali.',
  }),
  s5: step('Akhiri statement.', 's6', ';', {
    '{': '`{` membuka blok, di sini statement hanya perlu diakhiri.',
    ')': 'Tidak ada `(` yang perlu ditutup.',
  }, { newlineAfter: true }),
  s6: {
    prompt: 'Mulai pengulangan. Pilih jenis loop.',
    promptFor: {
      while: 'Kali ini `n` sendiri yang dikurangi sampai habis. Loop apa yang cukup diberi satu syarat?',
      for: 'Kali ini `n` tetap, dan penghitung naik dari 1. Loop apa yang mengatur penghitung di header-nya?',
    },
    options: ['while', 'for', 'if'],
    accept: { while: 'w1', for: 'f1' },
    branchOn: { while: 'while', for: 'for' },
    wrongHints: { if: '`if` hanya mengecek kondisi 1 kali. Gunakan loop agar berulang.' },
  },

  w1: step('Buka kondisi loop.', 'w2', '(', {
    '{': 'Kondisi dibungkus `(`, bukan `{`.',
    '[': '`[` dipakai untuk array.',
  }),
  w2: step('Variabel apa yang menentukan loop lanjut?', 'w3', 'n', {
    total: '`total` dimulai dari 0 dan terus naik, bukan penentu berhenti.',
    i: '`i` belum pernah dideklarasikan.',
  }),
  w3: step('Operator pembanding.', 'w4', '>', {
    '<': '`<` membuat loop tidak jalan saat `n` positif.',
    '=': '`=` mengisi nilai, bukan membandingkan.',
  }),
  w4: step('Batas bawah loop.', 'w5', '0', {
    '1': '`n > 1` melewatkan angka 1.',
    total: 'Batasnya angka tetap, bukan `total`.',
  }),
  w5: step('Tutup kondisi.', 'w6', ')', {
    '{': 'Tutup dulu kondisinya dengan `)`.',
    ';': '`;` di dalam kondisi `while` adalah syntax error.',
  }),
  w6: step('Buka badan loop.', 'w7', '{', {
    '(': 'Blok kode dibuka dengan `{`, bukan `(`.',
    ';': '`;` setelah header membuat loop berbadan kosong dan tak pernah berhenti.',
  }, { newlineAfter: true, indentDelta: 1 }),
  w7: step('Di dalam loop: variabel mana yang diperbarui dulu?', 'w8', 'total', {
    n: 'Tambahkan nilai `n` ke hasil dulu, baru kurangi `n`.',
    return: '`return` di dalam loop menghentikan fungsi di putaran pertama.',
  }),
  w8: step('Operator untuk mengakumulasi.', 'w9', '+=', {
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
    '++': '`++` hanya menambah 1.',
  }),
  w9: step('Apa yang ditambahkan?', 'w10', 'n', {
    '1': 'Menambah `1` hanya menghitung jumlah putaran.',
    total: '`total += total` menggandakan hasil.',
  }),
  w10: step('Akhiri statement.', 'w11', ';', {
    '}': 'Loop belum selesai: `n` belum berubah.',
    ')': 'Tidak ada `(` yang perlu ditutup.',
  }, { newlineAfter: true }),
  w11: step('Agar loop bisa berhenti, ubah variabel mana?', 'w12', 'n', {
    total: '`total` sudah diperbarui. Kondisi loop bergantung pada `n`.',
    '}': 'Tanpa mengubah `n`, loop tidak pernah berhenti.',
  }),
  w12: step('Bagaimana `n` berubah?', 'w13', '--', {
    '++': '`n++` membuat `n` terus naik: infinite loop.',
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
  }),
  w13: step('Akhiri statement.', 'close', ';', {
    ')': 'Tidak ada `(` yang perlu ditutup.',
    '{': 'Tidak ada blok baru di sini.',
  }, { newlineAfter: true, indentDelta: -1 }),

  f1: step('Buka header loop.', 'f2', '(', {
    '{': 'Header `for` dibungkus `(`, bukan `{`.',
    '[': '`[` dipakai untuk array.',
  }),
  f2: step('Deklarasikan penghitung loop.', 'f3', 'let', {
    const: '`const` tidak bisa dinaikkan. Gunakan `let`.',
    var: '`var` bocor keluar loop. Gunakan `let`.',
  }),
  f3: step('Nama penghitung loop.', 'f4', 'i', {
    n: '`n` adalah batas atas, jangan ditimpa.',
    total: '`total` adalah penampung hasil.',
  }),
  f4: step('Isi nilai awal penghitung.', 'f5', '=', {
    '+=': '`i` belum punya nilai, gunakan `=`.',
    '<=': '`<=` dipakai di bagian kondisi, bukan inisialisasi.',
  }),
  f5: step('Mulai menghitung dari angka?', 'f6', '1', {
    '2': 'Mulai dari `2` melewatkan angka 1.',
    total: 'Penghitung dimulai dari angka tetap.',
  }),
  f6: step('Pisahkan bagian inisialisasi.', 'f7', ';', {
    ')': 'Header `for` masih butuh kondisi dan update.',
    ',': 'Bagian header `for` dipisahkan `;`, bukan `,`.',
  }),
  f7: step('Tulis kondisi: apa yang dicek?', 'f8', 'i', {
    total: 'Loop dibatasi oleh penghitung, bukan hasil.',
    let: '`i` sudah dideklarasikan.',
  }),
  f8: step('Operator pembanding.', 'f9', '<=', {
    '<': '`i < n` melewatkan `n` (off-by-one).',
    '>': '`i > n` langsung salah sehingga loop tidak jalan.',
  }),
  f9: step('Batas atas loop.', 'f10', 'n', {
    total: '`total` bukan batas loop.',
    '0': '`i <= 0` langsung salah sehingga loop tidak jalan.',
  }),
  f10: step('Pisahkan bagian kondisi.', 'f11', ';', {
    ')': 'Header `for` masih butuh bagian update.',
    ',': 'Bagian header `for` dipisahkan `;`, bukan `,`.',
  }),
  f11: step('Bagian update: variabel mana?', 'f12', 'i', {
    n: '`n` adalah batas, jangan diubah.',
    total: '`total` diperbarui di badan loop.',
  }),
  f12: step('Bagaimana penghitung berubah?', 'f13', '++', {
    '--': '`i--` membuat `i` terus turun: infinite loop.',
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
  }),
  f13: step('Tutup header loop.', 'f14', ')', {
    ';': 'Setelah bagian update tidak perlu `;`.',
    '{': 'Tutup dulu header dengan `)`.',
  }),
  f14: step('Buka badan loop.', 'f15', '{', {
    '(': 'Blok kode dibuka dengan `{`, bukan `(`.',
    ';': '`;` setelah header membuat loop berbadan kosong.',
  }, { newlineAfter: true, indentDelta: 1 }),
  f15: step('Di dalam loop: perbarui variabel mana?', 'f16', 'total', {
    i: '`i` sudah diurus oleh header `for`.',
    return: '`return` di dalam loop menghentikan fungsi di putaran pertama.',
  }),
  f16: step('Operator untuk mengakumulasi.', 'f17', '+=', {
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
    '++': '`++` hanya menambah 1.',
  }),
  f17: step('Apa yang ditambahkan?', 'f18', 'i', {
    n: 'Menambah `n` terus-menerus menghasilkan `n * n`.',
    '1': 'Menambah `1` hanya menghitung jumlah putaran.',
  }),
  f18: step('Akhiri statement.', 'close', ';', {
    ')': 'Tidak ada `(` yang perlu ditutup.',
    '{': 'Tidak ada blok baru di sini.',
  }, { newlineAfter: true, indentDelta: -1 }),

  close: step('Pekerjaan di dalam loop sudah lengkap.', 'r1', '}', {
    ')': 'Badan loop dibuka dengan `{`, tutup dengan `}`.',
    return: 'Tutup dulu blok loop sebelum mengembalikan hasil.',
  }, { newlineAfter: true }),
  r1: step('Serahkan hasil ke pemanggil fungsi.', 'r2', 'return', {
    'console.log': '`console.log` hanya mencetak. Fungsi harus `return` agar hasilnya bisa dipakai.',
    let: 'Tidak perlu variabel baru.',
  }),
  r2: step('Nilai apa yang dikembalikan?', 'r3', 'total', {
    n: '`n` bukan hasil penjumlahan.',
    i: '`i` bukan hasil penjumlahan.',
  }),
  r3: step('Akhiri statement.', null, ';', {
    ')': 'Tidak ada `(` yang perlu ditutup.',
    '{': 'Tidak ada blok baru di sini.',
  }),
};

const lesson: AlgorithmLesson = {
  id: 'sum-to-n',
  fnName: 'jumlahkan',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function jumlahkan(n) {
  let total = {{0}};
  for (let i = 1; i <= n; i++) {
    total += {{1}};
  }
  return {{2}};
}`),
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
          n: '`n` adalah input, bukan hasil penjumlahan.',
          i: '`i` hanya hidup di dalam `for`.',
        }),
      ],
      trace: forTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function jumlahkan(n) {
  let total = 0;
  {{0}} ({{1}}) {
    {{2}};
    {{3}};
  }
  return total;
}`),
      blanks: [whileSlot, condSlot, addNSlot, decSlot],
      trace: whileTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function jumlahkan(n) {
  {{0}} total = {{1}};
  {{2}} ({{3}}) {
    {{4}};
    {{5}};
  }
  return total;
}`),
      blanks: [declSlot, initSlot, whileSlot, condSlot, addNSlot, decSlot],
      trace: whileTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function jumlahkan(n) {
  {{0}};
  {{1}} {
    {{2}};
    {{3}};
  }
  return total;
}`),
      blanks: [
        slot('Baris untuk menyiapkan penampung hasil?', 'let total = 0', {
          'const total = 0': '`total` akan berubah, `const` membuatnya error.',
          'let total = 1': 'Mulai dari `1` membuat hasil kelebihan 1.',
          'var total = 0': '`var` berlaku di seluruh fungsi sehingga rawan bug. Gunakan `let`.',
        }),
        slot('Baris pembuka pengulangan?', 'while (n > 0)', {
          'if (n > 0)': '`if` hanya berjalan 1 kali.',
          'while (n < 0)': 'Loop ini tidak jalan saat `n` positif.',
          'while (total > 0)': '`total` mulai dari 0, loop tidak pernah jalan.',
        }),
        slot('Baris pertama di dalam loop?', 'total += n', {
          'total = n': '`=` menimpa nilai lama, bukan menambahkan.',
          'total += 1': 'Itu hanya menghitung jumlah putaran.',
          'n += total': 'Arahnya terbalik: hasil harus disimpan di `total`.',
        }),
        slot('Baris terakhir di dalam loop?', 'n--', {
          'n++': '`n` terus naik: infinite loop.',
          'total--': 'Kondisi bergantung pada `n`, bukan `total`.',
          'n - 1': 'Nilai `n` tidak berubah: infinite loop.',
        }),
      ],
      trace: whileTrace,
    },
    prehard: {
      mission,
      headerLine: 'function jumlahkan(n) {',
      footerLine: '}',
      startStep: 's1',
      steps,
      // Pool pads every step on both branches: nothing here may be valid anywhere.
      pool: [
        '==', 'const', '2', 'if', '*=', 'else', '[', '10', 'break', '.', '%', 'new', '===',
        '100', '*', 'switch', 'console.log', ']', '=>', '!', '/', 'function', 'continue', 'in', 'of',
      ],
      traceByBranch: { while: whileTrace, for: forTrace },
    },
    hard: {
      mission,
      starterCode: 'function jumlahkan(n) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Siapkan satu variabel penampung, lalu tambahkan setiap angka dari 1 sampai `n` ke dalamnya.',
        'total = 0\nulangi untuk tiap angka dari 1 sampai n:\n  tambahkan angka itu ke total\nkembalikan total',
      ],
      tests: [
        { label: 'n = 3', args: [3], expected: 6 },
        { label: 'n = 5', args: [5], expected: 15 },
        { label: 'n = 10', args: [10], expected: 55 },
        { label: 'n = 0', args: [0], expected: 0, isEdgeCase: true },
        { label: 'n negatif', args: [-3], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'n = 1', args: [1], expected: 1 },
        { label: 'n = 8', args: [8], expected: 36 },
        { label: 'n = 100', args: [100], expected: 5050 },
      ],
      approaches: [
        { id: 'gauss', label: 'Rumus Gauss', complexity: 'O(1)', pattern: /\*\s*\(\s*n\s*\+\s*1\s*\)|\(\s*n\s*\+\s*1\s*\)\s*\*/ },
        { id: 'recursion', label: 'Rekursi', complexity: 'O(n)', pattern: /jumlahkan\s*\(\s*n\s*-\s*1\s*\)/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        { id: 'no-var', pattern: /\bvar\b/, message: 'Hindari `var`, gunakan `let` atau `const`.', severity: 'warn' },
      ],
      samples: [
        {
          name: 'while',
          code: 'function jumlahkan(n) {\n  let total = 0;\n  while (n > 0) {\n    total += n;\n    n--;\n  }\n  return total;\n}',
          expectPass: true,
        },
        {
          name: 'for',
          code: 'function jumlahkan(n) {\n  let total = 0;\n  for (let i = 1; i <= n; i++) {\n    total += i;\n  }\n  return total;\n}',
          expectPass: true,
        },
        {
          name: 'Gauss O(1)',
          code: 'function jumlahkan(n) {\n  if (n <= 0) return 0;\n  return (n * (n + 1)) / 2;\n}',
          expectPass: true,
        },
        {
          name: 'Recursion',
          code: 'function jumlahkan(n) {\n  if (n <= 0) return 0;\n  return n + jumlahkan(n - 1);\n}',
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    // for loop counting up
    medium: [{
      mission,
      lines: codeLines(`function jumlahkan(n) {
  let total = 0;
  {{0}} (let i = 1; {{1}}; {{2}}) {
    {{3}};
  }
  return total;
}`),
      blanks: [
        forSlot,
        slot('Kapan loop masih harus berjalan?', 'i <= n', {
          'i < n': 'Angka `n` tidak ikut dijumlahkan.',
          'i > n': 'Langsung salah saat `n` positif, loop tidak jalan.',
          'i == n': 'Loop hanya sempat jalan kalau `n` tepat `1`.',
        }),
        slot('Bagaimana penghitung bergerak tiap putaran?', 'i++', {
          'i--': '`i` terus turun sehingga loop tidak pernah berhenti.',
          'n++': 'Batas ikut menjauh dan `i` tidak pernah berubah: infinite loop.',
          'i + 1': 'Nilai `i` tidak berubah: infinite loop.',
        }),
        addISlot,
      ],
      trace: forTrace,
    }],
    // for loop counting down from n
    advanced: [{
      mission,
      lines: codeLines(`function jumlahkan(n) {
  {{0}} total = {{1}};
  {{2}} (let i = n; {{3}}; {{4}}) {
    {{5}};
  }
  return total;
}`),
      blanks: [
        declSlot,
        slot('Berapa nilai awal `total`?', '0', {
          '1': 'Mulai dari `1` membuat hasil kelebihan 1.',
          n: '`i` juga mulai dari `n`, jadi `n` terhitung dua kali.',
          '-1': 'Mulai dari `-1` membuat hasil kurang 1.',
        }),
        forSlot,
        slot('Hitung mundur: kapan loop masih berjalan?', 'i > 0', {
          'i < 0': 'Langsung salah saat `n` positif, loop tidak jalan.',
          'i > 1': 'Angka 1 terlewat.',
          'i == 0': '`i` mulai dari `n`, jadi loop tidak jalan saat `n` positif.',
        }),
        slot('Bagaimana penghitung bergerak tiap putaran?', 'i--', {
          'i++': 'Penghitung mulai dari `n`; kalau naik, loop tidak pernah berhenti.',
          'n--': '`i` tidak berubah sehingga kondisi selalu benar.',
          'i - 1': 'Nilai `i` tidak berubah: infinite loop.',
        }),
        slot('Statement apa yang mengakumulasi nilai?', 'total += i', {
          'total = i': '`=` menimpa nilai lama, bukan menambahkan.',
          'total += n': 'Menambah `n` terus-menerus menghasilkan `n * n`.',
          'total += 1': 'Itu hanya menghitung jumlah putaran.',
        }),
      ],
      trace: downTrace,
    }],
    // while loop counting up with its own counter
    challenge: [{
      mission,
      lines: codeLines(`function jumlahkan(n) {
  let total = 0;
  {{0}};
  {{1}} {
    {{2}};
    {{3}};
  }
  return total;
}`),
      blanks: [
        slot('Baris untuk menyiapkan penghitung yang mulai dari angka pertama?', 'let i = 1', {
          'const i = 1': '`i` akan dinaikkan, `const` membuat `i++` error.',
          'let i = n': 'Loop ini menghitung naik; mulai dari `n` hanya menambahkan `n`.',
          'let i = 2': 'Angka 1 terlewat.',
        }),
        slot('Baris pembuka pengulangan?', 'while (i <= n)', {
          'while (i < n)': 'Angka `n` tidak ikut dijumlahkan.',
          'if (i <= n)': '`if` hanya berjalan 1 kali.',
          'while (i > n)': 'Loop ini tidak jalan saat `n` positif.',
        }),
        slot('Baris pertama di dalam loop?', 'total += i', {
          'total = i': '`=` menimpa nilai lama, bukan menambahkan.',
          'total += n': 'Menambah `n` terus-menerus menghasilkan `n * n`.',
          'i += total': 'Arahnya terbalik: hasil harus disimpan di `total`.',
        }),
        slot('Baris terakhir di dalam loop?', 'i++', {
          'i--': '`i` terus turun sehingga loop tidak pernah berhenti.',
          'n++': 'Batas ikut menjauh: infinite loop.',
          'total++': '`i` tidak berubah, loop tidak pernah berhenti.',
        }),
      ],
      trace: upWhileTrace,
    }],
  },
  practice: {
    read: {
      args: [3],
      predict: { answer: 6, wrong: [3, 10] },
      purpose: slot('`total` dipakai untuk menyimpan apa?', 'Jumlah angka yang sudah ditambahkan', {
        'Angka yang sedang ditambahkan': 'Angka yang sedang ditambahkan ada di `i`.',
        'Batas angka terakhir': 'Batas angka terakhir ada di `n`.',
      }),
      frameLines: [[2], [3, 4], [3, 4], [3, 4], [3, 6]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'if (n > 0)',
        inputs: [
          { args: [1], got: 1, expected: 1 },
          { args: [3], got: 3, expected: 6 },
          { args: [0], got: 0, expected: 0 },
        ],
      },
      {
        tier: 'challenge',
        blank: 2,
        option: 'total = n',
        inputs: [
          { args: [-3], got: 0, expected: 0 },
          { args: [1], got: 1, expected: 1 },
          { args: [4], got: 1, expected: 10 },
        ],
      },
    ],
    change: [
      {
        request: 'Yang dijumlahkan sekarang kuadratnya, yaitu tiap angka dikali dirinya sendiri: `3` → 1 + 4 + 9 = 14.',
        tests: [
          { args: [3], expected: 14 },
          { args: [1], expected: 1 },
          { args: [4], expected: 30 },
          { args: [0], expected: 0 },
        ],
        edits: [
          {
            line: 4,
            answer: 'total += n * n;',
            wrongHints: {
              'total += n * 2;': 'Itu dua kali angkanya, bukan angka dikali dirinya sendiri.',
              'total = n * n;': '`total` ditimpa terus, yang tersisa hanya kuadrat dari `1`.',
            },
          },
        ],
        lineHints: {
          2: 'Penampung tetap mulai dari `0`. Yang berubah: angka yang ditambahkan.',
          3: 'Angka yang diproses tetap sama, dari `n` sampai `1`.',
          5: 'Hitung mundurnya tetap satu per satu.',
          7: 'Yang dikembalikan tetap jumlah di `total`.',
        },
        missed: 'Coba `3`. Apakah hasilnya sudah `14`?',
        why: 'Cukup yang ditambahkan diganti: dari `n` menjadi `n * n`.',
      },
      {
        request: 'Kembalikan daftar angkanya, bukan jumlahnya, mulai dari yang terbesar: `3` → `[3, 2, 1]`, dan `0` → `[]`.',
        tests: [
          { args: [3], expected: [3, 2, 1] },
          { args: [1], expected: [1] },
          { args: [0], expected: [] },
          { args: [10], expected: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1] },
        ],
        edits: [
          {
            line: 2,
            answer: 'let total = [];',
            wrongHints: {
              "let total = '';": 'Penampungnya jadi teks, bukan daftar angka.',
              'let total = [n];': 'Daftarnya sudah berisi `n` sejak awal, padahal harus kosong.',
            },
          },
          {
            line: 4,
            answer: 'total.push(n);',
            wrongHints: {
              'total.unshift(n);': '`unshift` menaruh di depan, jadi urutan daftarnya terbalik.',
              'total = n;': '`total` ditimpa satu angka, yang keluar bukan daftar.',
            },
          },
        ],
        lineHints: {
          3: 'Angka yang diproses tetap sama, dari `n` sampai `1`.',
          5: 'Hitung mundurnya tetap dibutuhkan, urutannya sudah pas.',
        },
        alsoOk: {
          7: 'Bisa juga di sini, tapi ada cara yang tidak perlu membalik daftarnya.',
        },
        missed: 'Coba `3`. Apakah yang keluar sudah daftar `[3, 2, 1]`?',
        why: 'Penampungnya jadi daftar kosong, dan tiap angka dimasukkan ke daftar, bukan dijumlahkan.',
      },
    ],
  },
  siblings: [
    {
      id: 'sum-even-to-n',
      title: 'Jumlah Bilangan Genap',
      fnName: 'jumlahGenap',
      mission: 'Jumlahkan semua bilangan genap dari 1 sampai `n`. Jika `n` kurang dari `2`, hasilnya `0`.',
      starterCode: 'function jumlahGenap(n) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Masih pola akumulator. Bedanya, hanya bilangan genap yang boleh masuk ke penampung.',
        'total = 0\nuntuk i dari 2 sampai n, lompat 2:\n  tambahkan i ke total\nkembalikan total',
      ],
      tests: [
        { label: 'n = 6', args: [6], expected: 12 },
        { label: 'n = 9', args: [9], expected: 20 },
        { label: 'n = 1', args: [1], expected: 0, isEdgeCase: true },
        { label: 'n = 0', args: [0], expected: 0, isEdgeCase: true },
        { label: 'n negatif', args: [-4], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'n = 2', args: [2], expected: 2 },
        { label: 'n = 13', args: [13], expected: 42 },
        { label: 'n = 50', args: [50], expected: 650 },
      ],
      approaches: [
        { id: 'formula', label: 'Rumus langsung', complexity: 'O(1)', pattern: /^(?![\s\S]*\b(for|while)\b)[\s\S]*Math\.floor\s*\(\s*n\s*\/\s*2/ },
        { id: 'recursion', label: 'Rekursi', complexity: 'O(n)', pattern: /jumlahGenap\s*\(\s*n\s*-/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        { id: 'no-var', pattern: /\bvar\b/, message: 'Hindari `var`, gunakan `let` atau `const`.', severity: 'warn' },
      ],
      samples: [
        { name: 'for', code: 'function jumlahGenap(n) {\n  let total = 0;\n  for (let i = 2; i <= n; i += 2) {\n    total += i;\n  }\n  return total;\n}', expectPass: true },
      ],
    },
    {
      id: 'factorial',
      title: 'Faktorial',
      fnName: 'faktorial',
      mission: 'Kembalikan hasil kali semua bilangan bulat dari 1 sampai `n` (faktorial). `n` tidak pernah negatif, dan untuk `n = 0` hasilnya `1`.',
      starterCode: 'function faktorial(n) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Sama seperti menjumlahkan, tetapi penampungnya dikali. Pikirkan nilai awal yang tidak mengubah hasil kali.',
        'hasil = 1\nuntuk i dari 2 sampai n:\n  kalikan hasil dengan i\nkembalikan hasil',
      ],
      tests: [
        { label: 'n = 3', args: [3], expected: 6 },
        { label: 'n = 5', args: [5], expected: 120 },
        { label: 'n = 0', args: [0], expected: 1, isEdgeCase: true },
        { label: 'n = 1', args: [1], expected: 1, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'n = 6', args: [6], expected: 720 },
        { label: 'n = 8', args: [8], expected: 40320 },
      ],
      approaches: [
        { id: 'recursion', label: 'Rekursi', complexity: 'O(n)', pattern: /faktorial\s*\(\s*n\s*-\s*1\s*\)/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        { id: 'no-var', pattern: /\bvar\b/, message: 'Hindari `var`, gunakan `let` atau `const`.', severity: 'warn' },
      ],
      samples: [
        { name: 'for', code: 'function faktorial(n) {\n  let hasil = 1;\n  for (let i = 2; i <= n; i++) {\n    hasil *= i;\n  }\n  return hasil;\n}', expectPass: true },
        { name: 'Rekursi', code: 'function faktorial(n) {\n  if (n <= 1) return 1;\n  return n * faktorial(n - 1);\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
