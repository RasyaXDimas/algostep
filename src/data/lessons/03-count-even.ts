import type { AlgorithmLesson, AtomicStep, TraceFrame } from '../../types/curriculum';
import { codeLines, slot } from './helpers';

const mission = 'Kembalikan banyaknya angka genap di `arr`. `0` dan bilangan negatif genap ikut dihitung, dan array boleh kosong.';

const arr = [1, 2, 3, 4];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', count: 0 }, array: arr, note: 'Penghitung mulai dari `0`.' },
  { stepLabel: 'x = 1', variables: { x: 1, count: 0 }, array: arr, pointers: { x: 0 }, note: '`1 % 2` bersisa `1`, ganjil.' },
  { stepLabel: 'x = 2', variables: { x: 2, count: 1 }, array: arr, pointers: { x: 1 }, note: '`2 % 2 === 0`, penghitung naik.' },
  { stepLabel: 'x = 3', variables: { x: 3, count: 1 }, array: arr, pointers: { x: 2 }, note: '`3` ganjil, penghitung tetap.' },
  { stepLabel: 'x = 4', variables: { x: 4, count: 2 }, array: arr, pointers: { x: 3 }, note: '`4` genap, penghitung naik.' },
  { stepLabel: 'Selesai', variables: { x: '-', count: 2 }, array: arr, note: 'Fungsi mengembalikan `2`.' },
];

const indexTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', count: 0 }, array: arr, note: 'Penghitung mulai dari `0`.' },
  { stepLabel: 'i = 0', variables: { i: 0, count: 0 }, array: arr, pointers: { i: 0 }, note: '`arr[0]` bernilai `1`, ganjil.' },
  { stepLabel: 'i = 1', variables: { i: 1, count: 1 }, array: arr, pointers: { i: 1 }, note: '`arr[1]` bernilai `2`, genap.' },
  { stepLabel: 'i = 2', variables: { i: 2, count: 1 }, array: arr, pointers: { i: 2 }, note: '`arr[2]` bernilai `3`, ganjil.' },
  { stepLabel: 'i = 3', variables: { i: 3, count: 2 }, array: arr, pointers: { i: 3 }, note: '`arr[3]` bernilai `4`, genap.' },
  { stepLabel: 'Selesai', variables: { i: 4, count: 2 }, array: arr, note: '`i < arr.length` salah, hasilnya `2`.' },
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
  { stepLabel: 'Selesai', variables: { i: -1, count: 2 }, array: arr, note: '`i >= 0` salah, hasilnya `2`.' },
];

const initSlot = slot('Nilai awal penghitung:', '0', {
  '1': 'Hasilnya akan kelebihan satu.',
  'arr.length': 'Itu jumlah semua elemen, belum disaring.',
  '-1': 'Hasilnya akan kurang satu.',
});
const forSlot = slot('Keyword perulangan:', 'for', {
  while: '`while` hanya menerima satu kondisi di dalam kurung.',
  if: '`if` hanya berjalan sekali, bukan perulangan.',
  switch: '`switch` memilih kasus, bukan mengulang.',
});
const ifSlot = slot('Saring elemen dengan keyword:', 'if', {
  while: '`while` mengulang selama kondisi benar, elemen genap jadi macet.',
  else: '`else` butuh `if` sebelumnya.',
  switch: '`switch` butuh `case`, tidak bisa menyaring seperti ini.',
});
const headerSlot = slot('Ambil nilai tiap elemen:', 'const x of arr', {
  'const x in arr': '`in` memberi key string, bukan nilai.',
  'const arr of x': 'Terbalik: yang ditelusuri `arr`, bukan `x`.',
  'const x = arr': 'Tanpa `of` atau dua `;`, header `for` ini error.',
});
const countSlot = slot('Tambahkan satu ke penghitung:', 'count++', {
  'count--': 'Itu mengurangi hitungan.',
  'x++': '`x` adalah `const`, yang harus naik penghitungnya.',
  'count = 1': 'Hitungan selalu kembali ke `1`.',
});

// --- Pre-Hard ---

const step = (
  prompt: string,
  accept: AtomicStep['accept'],
  wrongHints: Record<string, string>,
  extra: Partial<AtomicStep> = {}
): AtomicStep => ({ prompt, accept, wrongHints, options: [...Object.keys(accept), ...Object.keys(wrongHints)], ...extra });

const OPEN = { newlineAfter: true, indentDelta: 1 };
const DEDENT = { newlineAfter: true, indentDelta: -1 };
const NL = { newlineAfter: true };

const steps: Record<string, AtomicStep> = {
  m1: step('Mulai deklarasi variabel penghitung yang nilainya akan berubah.', { let: 'm2' }, {
    const: 'Penghitung akan bertambah, gunakan `let`.',
    var: '`var` berlaku di seluruh fungsi dan rawan bug, gunakan `let`.',
  }),
  m2: step('Nama variabel penghitung.', { count: 'm3' }, {
    arr: '`arr` sudah dipakai sebagai parameter input.',
    x: '`x` dipakai untuk elemen, bukan penghitung.',
  }),
  m3: step('Beri variabel itu nilai awal.', { '=': 'm4' }, {
    '===': '`===` membandingkan, bukan memberi nilai.',
    '+=': '`+=` menambah ke nilai lama, padahal belum ada nilainya.',
  }),
  m4: step('Berapa hitungan sebelum ada yang diperiksa?', { '0': 'm5' }, {
    '1': 'Hasilnya akan kelebihan satu.',
    arr: 'Penghitung berisi angka, bukan array.',
  }),
  m5: step('Akhiri statement ini.', { ';': 'm6' }, {
    ',': 'Koma akan menyambung ke deklarasi lain.',
    '{': 'Tidak ada blok yang dibuka di sini.',
  }, NL),
  m6: step('Telusuri semua elemen dengan loop yang header-nya sekaligus mengatur penelusuran.', { for: 'm7' }, {
    if: '`if` cuma mengecek satu kali.',
    while: 'Header `while` hanya berisi kondisi; posisinya harus kamu atur sendiri.',
  }),
  m7: step('Buka header perulangan.', { '(': 'm8' }, {
    '{': 'Header loop dibuka dengan kurung biasa dulu.',
    '[': 'Kurung siku untuk array atau indeks.',
  }),
  m8: step(
    'Pilih gaya penelusuran: lewat indeks (variabel berubah) atau nilai langsung (variabel tidak diisi ulang).',
    { let: 'i1', const: 'o1' },
    { var: 'Hindari `var`, cakupannya bocor ke luar loop.', arr: 'Deklarasikan variabel loop terlebih dahulu.' },
    {
      branchOn: { let: 'for', const: 'forof' },
      promptFor: {
        for: 'Kali ini telusuri lewat posisi. Posisinya berubah terus. Keyword apa?',
        forof: 'Kali ini ambil angkanya langsung, tanpa posisi. Variabelnya dibuat baru tiap putaran. Keyword apa?',
      },
    }
  ),

  // Branch: for...of
  o1: step('Nama variabel untuk tiap elemen.', { x: 'o2' }, {
    arr: '`arr` adalah array-nya.',
    count: '`count` sudah dipakai.',
  }),
  o2: step('Keyword untuk mengambil nilai tiap elemen.', { of: 'o3' }, {
    in: '`for...in` menghasilkan key string, bukan nilai angkanya.',
    '=': 'Tidak ada assignment manual pada bentuk loop ini.',
  }),
  o3: step('Sumber elemen yang ditelusuri.', { arr: 'o4' }, {
    count: '`count` hanya satu angka.',
    x: '`x` adalah elemennya, bukan sumbernya.',
  }),
  o4: step('Selesaikan header perulangan.', { ')': 'o5' }, {
    ']': 'Header dibuka dengan `(`, tutup dengan pasangannya.',
    ';': 'Bentuk loop ini tidak memakai titik koma di header.',
  }),
  o5: step('Mulai badan perulangan.', { '{': 'o6' }, {
    ';': 'Bug klasik: titik koma setelah header membuat badan loop kosong.',
    '(': 'Badan loop memakai kurung kurawal.',
  }, OPEN),
  o6: step('Saring: hanya elemen tertentu yang dihitung.', { if: 'o7' }, {
    while: 'Cukup cek sekali per elemen.',
    return: 'Jangan keluar sebelum semua elemen dicek.',
  }),
  o7: step('Buka kondisi.', { '(': 'o8' }, {
    '{': 'Kondisi dibungkus kurung biasa dulu.',
    '[': 'Kurung siku bukan pembungkus kondisi.',
  }),
  o8: step('Mulai dari elemen yang sedang diuji.', { x: 'o9' }, {
    count: 'Yang diuji elemennya, bukan penghitung.',
    arr: 'Uji satu elemen, bukan seluruh array.',
  }),
  o9: step('Operator untuk mendapat sisa pembagian.', { '%': 'o10' }, {
    '/': '`/` memberi hasil bagi, bukan sisa.',
    '*': 'Perkalian tidak memberi tahu genap atau ganjil.',
  }),
  o10: step('Pembaginya.', { '2': 'o11' }, {
    '0': 'Sisa bagi `0` menghasilkan `NaN`.',
    '1': 'Semua bilangan bulat habis dibagi `1`.',
  }),
  o11: step('Bandingkan sisanya secara ketat.', { '===': 'o12' }, {
    '=': '`=` adalah assignment, bukan perbandingan.',
    '==': 'Gunakan perbandingan ketat, hindari konversi tipe implisit.',
  }),
  o12: step('Sisa yang menandakan genap.', { '0': 'o13' }, {
    '1': 'Sisa `1` menandakan ganjil.',
    '2': 'Sisa bagi dua tidak pernah `2`.',
  }),
  o13: step('Selesaikan kondisi.', { ')': 'o14' }, {
    '}': '`}` menutup blok, bukan kondisi.',
    ']': 'Pasangan `(` adalah `)`.',
  }),
  o14: step('Mulai blok yang jalan saat kondisi benar.', { '{': 'o15' }, {
    ';': 'Titik koma di sini membuat `if` tidak melakukan apa-apa.',
    '(': 'Blok memakai kurung kurawal.',
  }, OPEN),
  o15: step('Variabel mana yang diperbarui?', { count: 'o16' }, {
    x: 'Elemen tidak diubah.',
    arr: 'Array input tidak diubah.',
  }),
  o16: step('Naikkan tepat satu langkah dengan operator singkat.', { '++': 'o17' }, {
    '--': 'Itu mengurangi hitungan.',
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
  }),
  o17: step('Akhiri statement ini.', { ';': 'e1' }, {
    ',': 'Statement diakhiri titik koma.',
    ')': 'Tidak ada kurung yang perlu ditutup.',
  }, DEDENT),

  // Branch: index for
  i1: step('Nama variabel penunjuk posisi.', { i: 'i2' }, {
    x: 'Dalam jalur ini variabelnya penunjuk posisi, konvensinya huruf indeks.',
    arr: '`arr` adalah array-nya.',
  }),
  i2: step('Beri posisi awal.', { '=': 'i3' }, {
    of: '`of` tidak dipakai bersama `let` penunjuk posisi.',
    '===': '`===` membandingkan, bukan memberi nilai.',
  }),
  i3: step('Mulai dari posisi elemen paling pertama.', { '0': 'i4' }, {
    '1': 'Elemen pertama akan terlewat.',
    arr: 'Posisi awal berupa angka, bukan array.',
  }),
  i4: step('Pisahkan bagian awal header.', { ';': 'i5' }, {
    ',': 'Bagian header loop dipisahkan titik koma.',
    ')': 'Header belum selesai.',
  }),
  i5: step('Variabel yang diuji oleh syarat lanjut.', { i: 'i6' }, {
    count: 'Syarat loop menguji posisi.',
    arr: 'Mulai syarat dari posisi saat ini.',
  }),
  i6: step('Lanjut selama posisi masih di dalam array.', { '<': 'i7' }, {
    '<=': 'Off-by-one: akan membaca `arr[arr.length]` yang `undefined`.',
    '>': 'Syarat langsung salah, loop tidak pernah jalan.',
  }),
  i7: step('Batas diambil dari mana?', { arr: 'i8' }, {
    count: '`count` bukan ukuran array.',
    '0': 'Dengan batas `0` loop tidak jalan.',
  }),
  i8: step('Akses properti dari array itu.', { '.': 'i9' }, {
    '[': 'Yang dibutuhkan properti bernama, bukan elemen.',
    '(': 'Array bukan fungsi.',
  }),
  i9: step('Properti jumlah elemen.', { length: 'i10' }, {
    size: '`size` milik `Set`/`Map`, bukan array.',
    count: 'Array tidak punya properti `count`.',
  }),
  i10: step('Pisahkan syarat dari langkah perulangan.', { ';': 'i11' }, {
    ')': 'Masih ada bagian langkah perulangan.',
    ',': 'Gunakan titik koma di header loop.',
  }),
  i11: step('Variabel yang digerakkan tiap putaran.', { i: 'i12' }, {
    count: '`count` hanya naik saat kondisinya cocok.',
    arr: 'Array tidak digerakkan.',
  }),
  i12: step('Maju satu posisi.', { '++': 'i13' }, {
    '--': 'Posisi akan mundur dan keluar dari array.',
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
  }),
  i13: step('Selesaikan header perulangan.', { ')': 'i14' }, {
    ']': 'Pasangan `(` adalah `)`.',
    ';': 'Tidak perlu titik koma setelah langkah terakhir.',
  }),
  i14: step('Mulai badan perulangan.', { '{': 'i15' }, {
    ';': 'Bug klasik: titik koma setelah header membuat badan loop kosong.',
    '(': 'Badan loop memakai kurung kurawal.',
  }, OPEN),
  i15: step('Saring: hanya elemen tertentu yang dihitung.', { if: 'i16' }, {
    while: 'Cukup cek sekali per elemen.',
    return: 'Jangan keluar sebelum semua elemen dicek.',
  }),
  i16: step('Buka kondisi.', { '(': 'i17' }, {
    '{': 'Kondisi dibungkus kurung biasa dulu.',
    '[': 'Kurung siku bukan pembungkus kondisi.',
  }),
  i17: step('Mulai dari sumber elemen yang sedang diuji.', { arr: 'i18' }, {
    i: 'Bug klasik: `i` hanya posisi, yang diuji nilai elemennya.',
    count: 'Yang diuji elemennya, bukan penghitung.',
  }),
  i18: step('Ambil satu elemen.', { '[': 'i19' }, {
    '(': 'Array bukan fungsi.',
    '.': 'Indeks angka memakai kurung siku.',
  }),
  i19: step('Posisi mana?', { i: 'i20' }, {
    '0': 'Itu selalu elemen pertama.',
    length: '`arr[length]` bukan elemen saat ini.',
  }),
  i20: step('Selesaikan akses elemen.', { ']': 'i21' }, {
    ')': 'Pasangan `[` adalah `]`.',
    '}': '`}` menutup blok.',
  }),
  i21: step('Operator untuk mendapat sisa pembagian.', { '%': 'i22' }, {
    '/': '`/` memberi hasil bagi, bukan sisa.',
    '*': 'Perkalian tidak memberi tahu genap atau ganjil.',
  }),
  i22: step('Pembaginya.', { '2': 'i23' }, {
    '0': 'Sisa bagi `0` menghasilkan `NaN`.',
    '1': 'Semua bilangan bulat habis dibagi `1`.',
  }),
  i23: step('Bandingkan sisanya secara ketat.', { '===': 'i24' }, {
    '=': '`=` adalah assignment, bukan perbandingan.',
    '==': 'Gunakan perbandingan ketat, hindari konversi tipe implisit.',
  }),
  i24: step('Sisa yang menandakan genap.', { '0': 'i25' }, {
    '1': 'Sisa `1` menandakan ganjil.',
    '2': 'Sisa bagi dua tidak pernah `2`.',
  }),
  i25: step('Selesaikan kondisi.', { ')': 'i26' }, {
    '}': '`}` menutup blok, bukan kondisi.',
    ']': 'Pasangan `(` adalah `)`.',
  }),
  i26: step('Mulai blok yang jalan saat kondisi benar.', { '{': 'i27' }, {
    ';': 'Titik koma di sini membuat `if` tidak melakukan apa-apa.',
    '(': 'Blok memakai kurung kurawal.',
  }, OPEN),
  i27: step('Variabel mana yang diperbarui?', { count: 'i28' }, {
    i: 'Posisi sudah diatur oleh header loop.',
    arr: 'Array input tidak diubah.',
  }),
  i28: step('Naikkan tepat satu langkah dengan operator singkat.', { '++': 'i29' }, {
    '--': 'Itu mengurangi hitungan.',
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
  }),
  i29: step('Akhiri statement ini.', { ';': 'e1' }, {
    ',': 'Statement diakhiri titik koma.',
    ')': 'Tidak ada kurung yang perlu ditutup.',
  }, DEDENT),

  // Shared ending
  e1: step('Blok terdalam sudah selesai isinya.', { '}': 'e2' }, {
    return: 'Tutup blok dulu, jangan return di dalam loop.',
    ')': 'Blok ditutup dengan kurung kurawal.',
  }, DEDENT),
  e2: step('Apa lagi yang masih terbuka?', { '}': 'e3' }, {
    return: 'Tutup loop dulu, jangan return di dalam loop.',
    ']': 'Blok ditutup dengan kurung kurawal.',
  }, NL),
  e3: step('Serahkan hasil ke pemanggil fungsi.', { return: 'e4' }, {
    'console.log': '`console.log` hanya menampilkan, pemanggil tetap menerima `undefined`.',
    let: 'Tidak perlu variabel baru.',
  }),
  e4: step('Nilai yang diserahkan.', { count: 'e5' }, {
    x: '`x` hanya elemen, bukan hasil hitungan.',
    arr: 'Yang diminta jumlahnya, bukan array.',
  }),
  e5: step('Akhiri statement ini.', { ';': null }, {
    ',': 'Statement diakhiri titik koma.',
    ')': 'Tidak ada kurung yang perlu ditutup.',
  }),
};

const lesson: AlgorithmLesson = {
  id: 'count-even',
  fnName: 'hitungGenap',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function hitungGenap(arr) {
  let count = 0;
  for (const x of arr) {
    if (x {{0}} 2 === {{1}}) {
      {{2}};
    }
  }
  return count;
}`),
      blanks: [
        slot('Operator untuk mendapat sisa pembagian:', '%', {
          '/': '`/` memberi hasil bagi, bukan sisa.',
          '*': 'Perkalian tidak memberi tahu genap atau ganjil.',
        }),
        slot('Sisa bagi 2 yang menandakan genap:', '0', {
          '1': 'Sisa `1` menandakan ganjil.',
          '2': 'Sisa bagi dua tidak pernah `2`.',
        }),
        slot('Tambahkan satu ke penghitung:', 'count++', {
          'count--': 'Itu mengurangi hitungan.',
          'x++': '`x` adalah `const`, baris ini error. Yang harus naik penghitungnya.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`function hitungGenap(arr) {
  let count = 0;
  {{0}} (let i = 0; {{1}}; i++) {
    {{2}} ({{3}}) {
      {{4}};
    }
  }
  return count;
}`),
      blanks: [
        forSlot,
        slot('Syarat selama posisi masih valid:', 'i < arr.length', {
          'i < arr.length - 1': 'Elemen terakhir terlewat.',
          'i > arr.length': 'Langsung salah, loop tidak pernah jalan.',
          'i < arr': 'Bandingkan dengan jumlah elemen, bukan array-nya.',
        }),
        ifSlot,
        slot('Kondisi elemen saat ini genap:', 'arr[i] % 2 === 0', {
          'i % 2 === 0': 'Itu mengecek posisinya genap, bukan nilai elemennya.',
          'arr[i] / 2 === 0': '`/` memberi hasil bagi, bukan sisa.',
          'arr[i] % 2 === 1': 'Itu menghitung ganjil positif.',
        }),
        slot('Tambahkan satu ke penghitung:', 'count++', {
          'count--': 'Itu mengurangi hitungan.',
          'arr[i]++': 'Itu mengubah isi array, `count` tetap.',
          'count = 1': 'Hitungan selalu kembali ke `1`.',
        }),
      ],
      trace: indexTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function hitungGenap(arr) {
  let count = {{0}};
  {{1}} ({{2}}) {
    {{3}} ({{4}}) {
      {{5}};
    }
  }
  return count;
}`),
      blanks: [
        initSlot,
        forSlot,
        headerSlot,
        ifSlot,
        slot('Kondisi elemen genap:', 'x % 2 === 0', {
          'x / 2 === 0': '`/` memberi hasil bagi, bukan sisa.',
          'x % 2 === 1': 'Itu menghitung ganjil positif.',
          'x === 2': 'Itu hanya menghitung angka `2`.',
        }),
        countSlot,
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`function hitungGenap(arr) {
  {{0}};
  {{1}} {
    {{2}} {
      {{3}};
    }
  }
  return count;
}`),
      blanks: [
        slot('Siapkan penghitung:', 'let count = 0', {
          'let count = 1': 'Hasilnya akan kelebihan satu.',
          'const count = 0': 'Penghitung akan berubah, `const` membuat error.',
          'let count = arr.length': 'Itu jumlah semua elemen, belum disaring.',
        }),
        slot('Telusuri semua nilai di array:', 'for (const x of arr)', {
          'for (const x in arr)': '`for...in` memberi key string, bukan nilai.',
          'while (const x of arr)': '`while` tidak punya bentuk `of`.',
          'if (const x of arr)': '`if` bukan perulangan.',
        }),
        slot('Saring hanya yang genap:', 'if (x % 2 === 0)', {
          'if (x % 2 === 1)': 'Itu menghitung ganjil positif.',
          'if (x / 2 === 0)': '`/` memberi hasil bagi, bukan sisa.',
          'while (x % 2 === 0)': '`x` tidak berubah, loop ini tidak pernah berhenti.',
        }),
        slot('Catat satu temuan:', 'count++', {
          'count--': 'Itu mengurangi hitungan.',
          'x++': '`x` adalah `const`.',
          'return count': 'Fungsi langsung keluar, sisa array tidak dicek.',
        }),
      ],
      trace,
    },
    prehard: {
      mission,
      headerLine: 'function hitungGenap(arr) {',
      footerLine: '}',
      startStep: 'm1',
      steps,
      // No `+=`, `!`, `!==`: each could start a fair alternative at some step.
      pool: [
        'console.log', 'switch', 'else', 'in', ':', '=>', 'Infinity', '<=', '-=', '/',
        'function', 'new', 'break', 'continue', 'null', ',', 'push', 'size',
      ],
      traceByBranch: { forof: trace, for: indexTrace },
    },
    hard: {
      mission,
      starterCode: 'function hitungGenap(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Periksa sisa bagi 2 untuk tiap elemen, lalu hitung yang sisanya nol.',
        'count = 0\nuntuk tiap elemen:\n  jika sisa bagi 2 adalah 0: tambah count\nkembalikan count',
      ],
      tests: [
        { label: '[1, 2, 3, 4]', args: [[1, 2, 3, 4]], expected: 2 },
        { label: '[2, 4, 6]', args: [[2, 4, 6]], expected: 3 },
        { label: 'Array kosong: []', args: [[]], expected: 0, isEdgeCase: true },
        { label: 'Nol & negatif: [0, -4, -3, 6]', args: [[0, -4, -3, 6]], expected: 3, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[7, 9, 11]', args: [[7, 9, 11]], expected: 0 },
        { label: '[-8, 5, 10, 13, 0]', args: [[-8, 5, 10, 13, 0]], expected: 3 },
        { label: '[12]', args: [[12]], expected: 1 },
      ],
      approaches: [
        { id: 'filter', label: 'Array.filter', complexity: 'O(n)', pattern: /\.filter\s*\(/ },
        { id: 'reduce', label: 'Array.reduce', complexity: 'O(n)', pattern: /\.reduce\s*\(/ },
        { id: 'for-of', label: 'for...of loop', complexity: 'O(n)', pattern: /\bfor\s*\(\s*(const|let|var)\s+\w+\s+of\b/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        { id: 'off-by-one', pattern: /<=\s*\w+\.length\b(?!\s*-\s*1)/, message: '`<= arr.length` membaca satu posisi di luar array. Gunakan `<`.', severity: 'bug' },
        { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' },
      ],
      samples: [
        { name: 'for...of', code: 'function hitungGenap(arr) {\n  let count = 0;\n  for (const x of arr) {\n    if (x % 2 === 0) count++;\n  }\n  return count;\n}', expectPass: true },
        { name: 'filter', code: 'function hitungGenap(arr) {\n  return arr.filter((x) => x % 2 === 0).length;\n}', expectPass: true },
        { name: 'reduce', code: 'function hitungGenap(arr) {\n  return arr.reduce((n, x) => n + (x % 2 === 0 ? 1 : 0), 0);\n}', expectPass: true },
      ],
    },
  },
  altTiers: {
    // index loop from the end, skip odd values with continue
    medium: [{
      mission,
      lines: codeLines(`function hitungGenap(arr) {
  let count = 0;
  {{0}} (let i = arr.length - 1; {{1}}; i--) {
    {{2}} ({{3}}) {
      {{4}};
    }
    count++;
  }
  return count;
}`),
      blanks: [
        forSlot,
        slot('Bergerak mundur: lanjut selama posisi masih valid.', 'i >= 0', {
          'i > 0': 'Elemen pertama (posisi `0`) terlewat.',
          'i < arr.length': 'Saat mundur, syarat ini selalu benar: loop tidak berhenti.',
          'i <= 0': 'Salah sejak awal untuk array panjang, loop tidak jalan.',
        }),
        slot('Saring elemen dengan keyword:', 'if', {
          while: '`continue` di dalam `while` tidak keluar dari `while`: macet.',
          else: '`else` butuh `if` sebelumnya.',
          switch: '`switch` butuh `case`, tidak bisa menyaring seperti ini.',
        }),
        slot('Kapan elemen ini harus dilewati (ganjil)?', 'arr[i] % 2 !== 0', {
          'arr[i] % 2 === 0': 'Itu malah melewati yang genap.',
          'arr[i] % 2 === 1': 'Ganjil negatif bersisa `-1`, jadi tidak terlewati.',
          'i % 2 !== 0': 'Itu mengecek posisinya, bukan nilai elemennya.',
        }),
        slot('Keyword untuk langsung lanjut ke putaran berikutnya:', 'continue', {
          break: '`break` menghentikan seluruh loop.',
          return: '`return` keluar dari fungsi sebelum selesai menghitung.',
          'i--': '`i--` tidak melewati `count++` di bawahnya.',
        }),
      ],
      trace: fromEndTrace,
    }],
    // for...of that skips odd values with continue
    advanced: [{
      mission,
      lines: codeLines(`function hitungGenap(arr) {
  let count = {{0}};
  {{1}} ({{2}}) {
    if ({{3}}) {
      {{4}};
    }
    {{5}};
  }
  return count;
}`),
      blanks: [
        initSlot,
        forSlot,
        headerSlot,
        slot('Kapan elemen ini harus dilewati (ganjil)?', 'x % 2 !== 0', {
          'x % 2 === 0': 'Itu malah melewati yang genap.',
          'x % 2 === 1': 'Ganjil negatif bersisa `-1`, jadi tidak terlewati.',
          'x / 2 !== 0': '`/` memberi hasil bagi, bukan sisa.',
        }),
        slot('Keyword untuk langsung lanjut ke elemen berikutnya:', 'continue', {
          break: '`break` menghentikan seluruh loop.',
          return: '`return` keluar dari fungsi sebelum selesai menghitung.',
          'x++': '`x` adalah `const`, baris ini error.',
        }),
        countSlot,
      ],
      trace: skipTrace,
    }],
    // while loop with a manual index
    challenge: [{
      mission,
      lines: codeLines(`function hitungGenap(arr) {
  let count = 0;
  let i = 0;
  {{0}} {
    {{1}} {
      {{2}};
    }
    {{3}};
  }
  return count;
}`),
      blanks: [
        slot('Ulangi selama posisi masih di dalam array:', 'while (i < arr.length)', {
          'if (i < arr.length)': '`if` hanya berjalan satu kali.',
          'while (i > arr.length)': 'Loop tidak pernah jalan.',
          'while (i < arr.length - 1)': 'Elemen terakhir terlewat.',
        }),
        slot('Saring hanya yang genap:', 'if (arr[i] % 2 === 0)', {
          'if (i % 2 === 0)': 'Itu mengecek posisinya genap, bukan nilai elemennya.',
          'if (arr[i] % 2 === 1)': 'Itu menghitung ganjil positif.',
          'while (arr[i] % 2 === 0)': '`i` tidak maju di dalam `while` ini: tidak berhenti.',
        }),
        slot('Catat satu temuan:', 'count++', {
          'count--': 'Itu mengurangi hitungan.',
          'count = 1': 'Hitungan selalu kembali ke `1`.',
          'return count': 'Fungsi langsung keluar, sisa array tidak dicek.',
        }),
        slot('Pindah ke posisi berikutnya:', 'i++', {
          'i--': 'Posisi mundur terus dan loop tidak pernah berhenti.',
          'arr[i]++': 'Itu mengubah isi array, `i` tidak maju.',
          'i = 0': 'Posisi selalu kembali ke awal.',
        }),
      ],
      trace: indexTrace,
    }],
  },
  practice: {
    read: {
      args: [arr],
      predict: { answer: 2, wrong: [1, 6] },
      purpose: slot('`count` dipakai untuk menyimpan apa?', 'Banyaknya angka genap yang sudah ditemukan', {
        'Angka genap yang terakhir ditemukan': '`count++` hanya menambah satu, angkanya tidak disimpan.',
        'Angka yang sedang diperiksa': 'Angka yang sedang diperiksa ada di `x`.',
      }),
      frameLines: [[2], [3, 4], [3, 4, 5], [3, 4], [3, 4, 5], [8]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'for (const x in arr)',
        inputs: [
          { args: [[1, 2, 3, 4]], got: 2, expected: 2 },
          { args: [[2, 4, 6]], got: 2, expected: 3 },
          { args: [[7, 8]], got: 1, expected: 1 },
        ],
      },
      {
        tier: 'challenge',
        blank: 2,
        option: 'if (x % 2 === 1)',
        inputs: [
          { args: [[1, 2, 3, 4]], got: 2, expected: 2 },
          { args: [[2, 4, 7]], got: 1, expected: 2 },
          { args: [[5, 8]], got: 1, expected: 1 },
        ],
      },
    ],
    change: [
      {
        request: 'Sekarang jumlahkan angka genapnya, bukan dihitung banyaknya: `[2, 3, 4]` → 6.',
        tests: [
          { args: [[2, 3, 4]], expected: 6 },
          { args: [[1, 3]], expected: 0 },
          { args: [[2, 4, 6]], expected: 12 },
          { args: [[-4, 0, 1, 2]], expected: -2 },
        ],
        edits: [
          {
            line: 5,
            answer: 'count += x;',
            wrongHints: {
              'count += 1;': 'Itu masih menghitung banyaknya, bukan menjumlahkan angkanya.',
              'count = x;': 'Yang tersisa hanya angka genap terakhir.',
            },
          },
        ],
        lineHints: {
          2: 'Jumlah juga dimulai dari `0`.',
          4: 'Angka yang dipilih tetap angka genap.',
        },
        alsoOk: {
          8: 'Bisa juga di sini, tapi ada cara yang cukup mengganti apa yang ditambahkan.',
        },
        missed: 'Coba `[2, 3, 4]`. Apakah hasilnya sudah `6`?',
        why: 'Cukup yang ditambahkan diganti: dari satu menjadi angkanya sendiri.',
      },
      {
        request: 'Yang dihitung sekarang angka ganjil. Angka negatif tetap boleh ada: `[-3, -2, 5]` → 2.',
        tests: [
          { args: [[-3, -2, 5]], expected: 2 },
          { args: [[1, 2, 3]], expected: 2 },
          { args: [[2, 4, 0]], expected: 0 },
          { args: [[-1, -7]], expected: 2 },
        ],
        edits: [
          {
            line: 4,
            answer: 'if (x % 2 !== 0) {',
            wrongHints: {
              'if (x % 2 === 1) {': 'Sisa `-3 % 2` itu `-1`, jadi ganjil negatif terlewat.',
              'if (x % 2 === -1) {': 'Hanya ganjil negatif yang terhitung.',
            },
          },
        ],
        lineHints: {
          1: 'Yang masuk tetap daftar angka.',
          3: 'Semua angka tetap perlu diperiksa satu per satu.',
        },
        alsoOk: {
          2: 'Bisa juga mulai dari semua angka lalu dikurangi. Tapi ada cara yang cukup mengganti satu baris.',
          5: 'Bisa juga di sini, kalau hitungannya dibuat berkurang. Tapi ada cara yang cukup satu baris.',
          8: 'Bisa juga di sini, tapi ada cara yang langsung memperbaiki syaratnya.',
        },
        missed: 'Coba `[-3, -2, 5]`. Apakah `-3` sudah ikut dihitung?',
        why: 'Ganjil berarti sisa baginya bukan `0`. Itu berlaku juga untuk angka negatif.',
      },
    ],
  },
  siblings: [
    {
      id: 'even-digits',
      title: 'Bilangan Berdigit Genap',
      fnName: 'hitungDigitGenap',
      leetcode: { number: 1295, slug: 'find-numbers-with-even-number-of-digits' },
      mission: 'Kembalikan banyaknya bilangan di `arr` yang banyak digitnya genap, misalnya `45` (2 digit). Isinya bilangan bulat positif, dan `arr` boleh kosong.',
      starterCode: 'function hitungDigitGenap(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Pola penghitung yang sama. Yang berubah hanya syaratnya: ukur dulu panjang tiap bilangan.',
        'count = 0\nuntuk tiap angka di arr:\n  ubah jadi teks, lihat panjangnya\n  jika panjangnya genap: tambah count\nkembalikan count',
      ],
      tests: [
        { label: '[7, 45, 812, 3000]', args: [[7, 45, 812, 3000]], expected: 2 },
        { label: '[10, 11, 99]', args: [[10, 11, 99]], expected: 3 },
        { label: 'Tidak ada: [5]', args: [[5]], expected: 0, isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[100000, 1, 222]', args: [[100000, 1, 222]], expected: 1 },
        { label: '[23, 4567, 89012]', args: [[23, 4567, 89012]], expected: 2 },
      ],
      approaches: [
        { id: 'string', label: 'Ubah jadi teks', complexity: 'O(n)', pattern: /String\s*\(|toString\s*\(|\$\{/ },
        { id: 'math', label: 'Hitung digit secara matematis', complexity: 'O(n)', pattern: /\/\s*10\b|Math\.log10/ },
      ],
      bestPracticeRules: [
        { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' },
      ],
      samples: [
        { name: 'Panjang teks', code: 'function hitungDigitGenap(arr) {\n  let count = 0;\n  for (const x of arr) {\n    if (String(x).length % 2 === 0) count++;\n  }\n  return count;\n}', expectPass: true },
      ],
    },
    {
      id: 'jewels-and-stones',
      title: 'Hitung Permata',
      fnName: 'hitungPermata',
      leetcode: { number: 771, slug: 'jewels-and-stones' },
      mission: 'Kembalikan banyaknya huruf di `batu` (boleh kosong) yang juga ada di `permata`. Tiap huruf di `permata` hanya muncul sekali. Huruf besar dan kecil dianggap berbeda.',
      starterCode: 'function hitungPermata(permata, batu) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Telusuri `batu` satu per satu, dan naikkan penghitung hanya kalau hurufnya ada di `permata`.',
        'count = 0\nuntuk tiap huruf di batu:\n  jika huruf ada di permata: tambah count\nkembalikan count',
      ],
      tests: [
        { label: 'permata "xZ", batu "xyzZxq"', args: ['xZ', 'xyzZxq'], expected: 3 },
        { label: 'permata "rt", batu "rattrap"', args: ['rt', 'rattrap'], expected: 4 },
        { label: 'Tidak cocok: "b", "BBB"', args: ['b', 'BBB'], expected: 0, isEdgeCase: true },
        { label: 'Batu kosong', args: ['Q', ''], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'permata "A", batu "aAaA"', args: ['A', 'aAaA'], expected: 2 },
        { label: 'permata "mno", batu "onomatope"', args: ['mno', 'onomatope'], expected: 5 },
      ],
      approaches: [
        { id: 'set', label: 'Set', complexity: 'O(n + m)', pattern: /new\s+(Set|Map)\b/ },
        { id: 'includes', label: 'includes per batu', complexity: 'O(n × m)', pattern: /\.includes\s*\(|\.indexOf\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n × m)', pattern: /\bfor\b[^{}]*\{[^}]*\bfor\b/ },
      ],
      bestPracticeRules: [
        { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' },
      ],
      samples: [
        { name: 'includes', code: 'function hitungPermata(permata, batu) {\n  let count = 0;\n  for (const x of batu) {\n    if (permata.includes(x)) count++;\n  }\n  return count;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
