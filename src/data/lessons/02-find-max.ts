import type { AlgorithmLesson, AtomicStep, TraceFrame } from '../../types/curriculum';
import { codeLines, slot } from './helpers';

const mission = 'Kembalikan nilai terbesar dari `arr`. Array tidak pernah kosong, dan isinya boleh negatif semua.';

const arr = [-5, -2, -9, -1];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', max: -5 }, array: arr, note: '`max` diawali elemen pertama.' },
  { stepLabel: 'x = -5', variables: { x: -5, max: -5 }, array: arr, pointers: { x: 0 }, note: '`-5 > -5` salah, `max` tetap.' },
  { stepLabel: 'x = -2', variables: { x: -2, max: -2 }, array: arr, pointers: { x: 1 }, note: '`-2 > -5` benar, `max` diperbarui.' },
  { stepLabel: 'x = -9', variables: { x: -9, max: -2 }, array: arr, pointers: { x: 2 }, note: '`-9 > -2` salah, `max` tetap.' },
  { stepLabel: 'x = -1', variables: { x: -1, max: -1 }, array: arr, pointers: { x: 3 }, note: '`-1 > -2` benar, `max` diperbarui.' },
  { stepLabel: 'Selesai', variables: { x: '-', max: -1 }, array: arr, note: 'Fungsi mengembalikan `-1`.' },
];

const indexTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', max: -5 }, array: arr, note: '`max` diawali elemen pertama.' },
  { stepLabel: 'i = 0', variables: { i: 0, max: -5 }, array: arr, pointers: { i: 0 }, note: '`arr[0] > max` salah, `max` tetap.' },
  { stepLabel: 'i = 1', variables: { i: 1, max: -2 }, array: arr, pointers: { i: 1 }, note: '`-2` lebih besar dari `-5`.' },
  { stepLabel: 'i = 2', variables: { i: 2, max: -2 }, array: arr, pointers: { i: 2 }, note: '`-9` tidak lebih besar, `max` tetap.' },
  { stepLabel: 'i = 3', variables: { i: 3, max: -1 }, array: arr, pointers: { i: 3 }, note: '`-1` lebih besar dari `-2`.' },
  { stepLabel: 'Selesai', variables: { i: 4, max: -1 }, array: arr, note: '`i < arr.length` salah, hasilnya `-1`.' },
];

const fromOneTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', max: -5 }, array: arr, note: '`max` diawali `arr[0]`.' },
  { stepLabel: 'i = 1', variables: { i: 1, max: -2 }, array: arr, pointers: { i: 1 }, note: '`-2 > -5` benar, `max` diperbarui.' },
  { stepLabel: 'i = 2', variables: { i: 2, max: -2 }, array: arr, pointers: { i: 2 }, note: '`-9 > -2` salah, `max` tetap.' },
  { stepLabel: 'i = 3', variables: { i: 3, max: -1 }, array: arr, pointers: { i: 3 }, note: '`-1 > -2` benar, `max` diperbarui.' },
  { stepLabel: 'Selesai', variables: { i: 4, max: -1 }, array: arr, note: '`i < arr.length` salah, hasilnya `-1`.' },
];

const back = [-5, -2, -9, -7];

const fromEndTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', max: -7, 'arr[i]': '-' }, array: back, note: '`max` diawali elemen terakhir.' },
  { stepLabel: 'i = 2', variables: { i: 2, max: -7, 'arr[i]': -9 }, array: back, pointers: { i: 2 }, note: '`-9 > -7` salah, `max` tetap.' },
  { stepLabel: 'i = 1', variables: { i: 1, max: -2, 'arr[i]': -2 }, array: back, pointers: { i: 1 }, note: '`-2 > -7` benar, `max` diperbarui.' },
  { stepLabel: 'i = 0', variables: { i: 0, max: -2, 'arr[i]': -5 }, array: back, pointers: { i: 0 }, note: '`-5 > -2` salah, `max` tetap.' },
  { stepLabel: 'Selesai', variables: { i: -1, max: -2, 'arr[i]': '-' }, array: back, note: '`i >= 0` salah, hasilnya `-2`.' },
];

const forSlot = slot('Keyword perulangan:', 'for', {
  while: '`while` hanya menerima satu kondisi di dalam kurung.',
  if: '`if` hanya berjalan sekali, bukan perulangan.',
  switch: '`switch` memilih kasus, bukan mengulang.',
});
const updateValueSlot = slot('Simpan nilai terbesar baru:', 'max = x', {
  'x = max': 'Terbalik: `x` adalah `const`, yang diubah seharusnya `max`.',
  'max += x': 'Itu menjumlahkan, bukan menyimpan yang terbesar.',
  'return x': 'Fungsi langsung keluar, sisa array tidak dicek.',
});
const valueCondSlot = slot('Kapan `max` perlu diperbarui?', 'x > max', {
  'x < max': 'Itu mencari nilai terkecil.',
  'max > x': 'Sama saja dengan `x < max`: yang disimpan malah yang lebih kecil.',
  'x === max': 'Menyimpan nilai yang sama tidak mengubah apa pun.',
});
const condIndexSlot = slot('Kapan `max` perlu diperbarui?', 'arr[i] > max', {
  'arr[i] < max': 'Itu mencari nilai terkecil.',
  'i > max': 'Yang dibandingkan harus nilai elemennya, bukan posisinya.',
  'arr[i] === max': 'Menyimpan nilai yang sama tidak mengubah apa pun.',
});
const updateIndexSlot = slot('Simpan nilai terbesar baru:', 'max = arr[i]', {
  'max = i': 'Itu menyimpan posisi, bukan nilai.',
  'arr[i] = max': 'Terbalik: isi array ditimpa dan `max` tidak berubah.',
  'max += arr[i]': 'Itu menjumlahkan, bukan menyimpan yang terbesar.',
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
  m1: step('Mulai deklarasi variabel penampung yang nilainya bisa diperbarui.', { let: 'm2' }, {
    const: '`max` akan berubah saat ketemu angka lebih besar, gunakan `let`.',
    var: '`var` berlaku di seluruh fungsi dan rawan bug, gunakan `let`.',
  }),
  m2: step('Nama variabel penampung nilai terbesar.', { max: 'm3' }, {
    arr: '`arr` sudah dipakai sebagai parameter input.',
    x: '`x` dipakai untuk elemen, bukan penampung hasil.',
  }),
  m3: step('Beri variabel itu nilai awal.', { '=': 'm4' }, {
    '===': '`===` membandingkan, bukan memberi nilai.',
    '+=': '`+=` menambah ke nilai lama, padahal belum ada nilainya.',
  }),
  m4: step('Dari mana nilai awal yang aman, termasuk untuk array negatif semua?', { arr: 'm5' }, {
    '0': 'Bug klasik: jika semua isi array negatif, awal `0` memberi jawaban salah.',
    Infinity: 'Tidak ada angka yang lebih besar dari `Infinity`.',
  }),
  m5: step('Bagaimana mengakses satu elemen?', { '[': 'm6' }, {
    '(': '`(` untuk memanggil fungsi, akses indeks memakai kurung siku.',
    '.': 'Titik untuk properti bernama, bukan indeks angka.',
  }),
  m6: step('Posisi elemen paling pertama.', { '0': 'm7' }, {
    '1': 'Indeks array di JavaScript dimulai dari `0`.',
    '-1': 'Indeks negatif menghasilkan `undefined`.',
  }),
  m7: step('Selesaikan akses elemen.', { ']': 'm8' }, {
    ')': 'Pasangan `[` adalah `]`.',
    '}': '`}` menutup blok, bukan indeks.',
  }),
  m8: step('Akhiri statement ini.', { ';': 'm9' }, {
    ',': 'Koma akan menyambung ke deklarasi lain.',
    '{': 'Tidak ada blok yang dibuka di sini.',
  }, NL),
  m9: step('Telusuri semua elemen dengan loop yang header-nya sekaligus mengatur penelusuran.', { for: 'm10' }, {
    if: '`if` cuma mengecek satu kali.',
    while: 'Header `while` hanya berisi kondisi; posisinya harus kamu atur sendiri.',
  }),
  m10: step('Buka header perulangan.', { '(': 'm11' }, {
    '{': 'Header loop dibuka dengan kurung biasa dulu.',
    '[': 'Kurung siku untuk array atau indeks.',
  }),
  m11: step(
    'Pilih gaya penelusuran: nilai langsung (variabel tidak diisi ulang) atau lewat indeks (variabel berubah).',
    { const: 'o1', let: 'i1' },
    { var: 'Hindari `var`, cakupannya bocor ke luar loop.', arr: 'Deklarasikan variabel loop terlebih dahulu.' },
    {
      branchOn: { const: 'forof', let: 'for' },
      promptFor: {
        forof: 'Kali ini ambil angkanya langsung, tanpa posisi. Variabelnya dibuat baru tiap putaran. Keyword apa?',
        for: 'Kali ini telusuri lewat posisi. Posisinya berubah terus. Keyword apa?',
      },
    }
  ),

  // Branch: for...of
  o1: step('Nama variabel untuk tiap elemen.', { x: 'o2' }, {
    arr: '`arr` adalah array-nya.',
    max: '`max` sudah dipakai.',
  }),
  o2: step('Keyword untuk mengambil nilai tiap elemen.', { of: 'o3' }, {
    in: '`for...in` menghasilkan key string, bukan nilai angkanya.',
    '=': 'Tidak ada assignment manual pada bentuk loop ini.',
  }),
  o3: step('Sumber elemen yang ditelusuri.', { arr: 'o4' }, {
    max: '`max` hanya satu angka.',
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
  o6: step('Periksa sekali apakah elemen ini perlu disimpan.', { if: 'o7' }, {
    while: 'Cukup cek sekali per elemen.',
    return: 'Jangan keluar sebelum semua elemen dicek.',
  }),
  o7: step('Buka kondisi.', { '(': 'o8' }, {
    '{': 'Kondisi dibungkus kurung biasa dulu.',
    '[': 'Kurung siku bukan pembungkus kondisi.',
  }),
  o8: step('Mulai dari elemen yang sedang dicek.', { x: 'o9' }, {
    max: 'Tulis elemen saat ini di sisi kiri.',
    arr: 'Bandingkan satu elemen, bukan seluruh array.',
  }),
  o9: step('Operator untuk mencari yang terbesar.', { '>': 'o10' }, {
    '<': 'Itu mencari nilai terkecil.',
    '===': 'Kesamaan tidak menemukan angka yang lebih besar.',
  }),
  o10: step('Pembandingnya.', { max: 'o11' }, {
    arr: 'Bandingkan dengan angka terbesar sejauh ini.',
    '0': 'Bandingkan dengan hasil sementara, bukan `0`.',
  }),
  o11: step('Selesaikan kondisi.', { ')': 'o12' }, {
    '}': '`}` menutup blok, bukan kondisi.',
    ']': 'Pasangan `(` adalah `)`.',
  }),
  o12: step('Mulai blok yang jalan saat kondisi benar.', { '{': 'o13' }, {
    ';': 'Titik koma di sini membuat `if` tidak melakukan apa-apa.',
    '(': 'Blok memakai kurung kurawal.',
  }, OPEN),
  o13: step('Variabel mana yang diperbarui?', { max: 'o14' }, {
    x: '`x` adalah `const`, yang diperbarui hasil sementaranya.',
    arr: 'Array input tidak diubah.',
  }),
  o14: step('Ganti nilainya.', { '=': 'o15' }, {
    '+=': 'Kita mengganti nilai terbesar, bukan menjumlahkan.',
    '===': '`===` hanya membandingkan.',
  }),
  o15: step('Nilai baru yang disimpan.', { x: 'o16' }, {
    arr: '`arr` adalah seluruh array.',
    '0': 'Jangan reset ke `0`.',
  }),
  o16: step('Akhiri statement ini.', { ';': 'e1' }, {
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
    arr: 'Posisi awal berupa angka, bukan array.',
    max: '`max` menyimpan nilai, bukan posisi.',
  }),
  i4: step('Pisahkan bagian awal header.', { ';': 'i5' }, {
    ',': 'Bagian header loop dipisahkan titik koma.',
    ')': 'Header belum selesai.',
  }),
  i5: step('Variabel yang diuji oleh syarat lanjut.', { i: 'i6' }, {
    max: 'Syarat loop menguji posisi.',
    arr: 'Mulai syarat dari posisi saat ini.',
  }),
  i6: step('Lanjut selama posisi masih di dalam array.', { '<': 'i7' }, {
    '<=': 'Off-by-one: akan membaca `arr[arr.length]` yang `undefined`.',
    '>': 'Syarat langsung salah, loop tidak pernah jalan.',
  }),
  i7: step('Batas diambil dari mana?', { arr: 'i8' }, {
    max: '`max` bukan ukuran array.',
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
    max: '`max` hanya berubah di dalam badan loop.',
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
  i15: step('Periksa sekali apakah elemen ini perlu disimpan.', { if: 'i16' }, {
    while: 'Cukup cek sekali per elemen.',
    return: 'Jangan keluar sebelum semua elemen dicek.',
  }),
  i16: step('Buka kondisi.', { '(': 'i17' }, {
    '{': 'Kondisi dibungkus kurung biasa dulu.',
    '[': 'Kurung siku bukan pembungkus kondisi.',
  }),
  i17: step('Mulai dari sumber elemen yang sedang dicek.', { arr: 'i18' }, {
    i: '`i` hanya posisi, bukan nilainya.',
    max: 'Tulis elemen saat ini di sisi kiri.',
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
  i21: step('Operator untuk mencari yang terbesar.', { '>': 'i22' }, {
    '<': 'Itu mencari nilai terkecil.',
    '===': 'Kesamaan tidak menemukan angka yang lebih besar.',
  }),
  i22: step('Pembandingnya.', { max: 'i23' }, {
    arr: 'Bandingkan dengan angka terbesar sejauh ini.',
    i: 'Jangan bandingkan nilai dengan posisi.',
  }),
  i23: step('Selesaikan kondisi.', { ')': 'i24' }, {
    '}': '`}` menutup blok, bukan kondisi.',
    ']': 'Pasangan `(` adalah `)`.',
  }),
  i24: step('Mulai blok yang jalan saat kondisi benar.', { '{': 'i25' }, {
    ';': 'Titik koma di sini membuat `if` tidak melakukan apa-apa.',
    '(': 'Blok memakai kurung kurawal.',
  }, OPEN),
  i25: step('Variabel mana yang diperbarui?', { max: 'i26' }, {
    i: 'Posisi sudah diatur oleh header loop.',
    arr: 'Array input tidak diubah.',
  }),
  i26: step('Ganti nilainya.', { '=': 'i27' }, {
    '+=': 'Kita mengganti nilai terbesar, bukan menjumlahkan.',
    '===': '`===` hanya membandingkan.',
  }),
  i27: step('Sumber nilai baru.', { arr: 'i28' }, {
    i: 'Itu menyimpan posisi, bukan nilai.',
    '0': 'Jangan reset ke `0`.',
  }),
  i28: step('Ambil satu elemen.', { '[': 'i29' }, {
    '(': 'Array bukan fungsi.',
    ';': 'Seluruh array akan tersimpan, ambil satu elemen.',
  }),
  i29: step('Posisi mana?', { i: 'i30' }, {
    '0': 'Itu selalu elemen pertama.',
    max: '`max` bukan posisi.',
  }),
  i30: step('Selesaikan akses elemen.', { ']': 'i31' }, {
    ')': 'Pasangan `[` adalah `]`.',
    '}': '`}` menutup blok.',
  }),
  i31: step('Akhiri statement ini.', { ';': 'e1' }, {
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
  e4: step('Nilai yang diserahkan.', { max: 'e5' }, {
    x: '`x` hanya elemen, bukan hasil terbesar.',
    arr: 'Yang diminta satu angka.',
  }),
  e5: step('Akhiri statement ini.', { ';': null }, {
    ',': 'Statement diakhiri titik koma.',
    ')': 'Tidak ada kurung yang perlu ditutup.',
  }),
};

const lesson: AlgorithmLesson = {
  id: 'find-max',
  fnName: 'cariMaks',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function cariMaks(arr) {
  let max = {{0}};
  for (const x of arr) {
    if (x {{1}} max) {
      max = {{2}};
    }
  }
  return max;
}`),
      blanks: [
        slot('Nilai awal terbaik untuk `max`:', 'arr[0]', {
          '0': 'Gagal untuk array yang isinya negatif semua.',
          'arr.length': 'Itu jumlah elemen, bukan salah satu nilainya.',
        }),
        slot('Operator pembanding untuk mencari nilai terbesar:', '>', {
          '<': 'Itu mencari nilai terkecil.',
          '===': 'Kesamaan tidak menemukan angka yang lebih besar.',
        }),
        slot('Simpan elemen yang lebih besar:', 'x', {
          arr: '`arr` adalah seluruh array, bukan satu angka.',
          '0': '`max` jadi `0`, bukan angka yang baru ditemukan.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`function cariMaks(arr) {
  let max = {{0}};
  {{1}} (const x {{2}} arr) {
    if ({{3}}) {
      {{4}};
    }
  }
  return max;
}`),
      blanks: [
        slot('Nilai awal `max`:', 'arr[0]', {
          '0': 'Gagal untuk array yang isinya negatif semua.',
          '-1': 'Gagal saat semua angka lebih kecil dari `-1`.',
          Infinity: 'Tidak ada angka yang lebih besar dari `Infinity`.',
        }),
        forSlot,
        slot('Keyword untuk mengambil nilai tiap elemen:', 'of', {
          in: '`for...in` memberi key berupa string, bukan nilainya.',
          '=': 'Header `for` dengan `=` butuh dua `;`, ini error.',
          from: '`from` dipakai pada `import`, bukan di loop.',
        }),
        valueCondSlot,
        updateValueSlot,
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`function cariMaks(arr) {
  {{0}} max = {{1}};
  {{2}} ({{3}}) {
    if ({{4}}) {
      {{5}};
    }
  }
  return max;
}`),
      blanks: [
        slot('Keyword untuk variabel yang nilainya berubah:', 'let', {
          const: '`max` akan diganti di dalam loop, `const` tidak bisa diubah.',
          var: '`var` berlaku di seluruh fungsi, gunakan `let`.',
          return: '`return` mengakhiri fungsi, bukan membuat variabel.',
        }),
        slot('Nilai awal `max`:', 'arr[0]', {
          '0': 'Gagal untuk array yang isinya negatif semua.',
          'arr.length': 'Itu jumlah elemen, bukan salah satu nilainya.',
          Infinity: 'Tidak ada angka yang lebih besar dari `Infinity`.',
        }),
        forSlot,
        slot('Ambil nilai tiap elemen:', 'const x of arr', {
          'const x in arr': '`in` memberi key string, bukan nilai.',
          'const arr of x': 'Terbalik: yang ditelusuri `arr`, bukan `x`.',
          'const x = arr': 'Tanpa `of` atau dua `;`, header `for` ini error.',
        }),
        valueCondSlot,
        updateValueSlot,
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`function cariMaks(arr) {
  {{0}};
  {{1}} {
    {{2}} {
      {{3}};
    }
  }
  return max;
}`),
      blanks: [
        slot('Siapkan penampung nilai terbesar:', 'let max = arr[0]', {
          'let max = 0': 'Gagal untuk array yang isinya negatif semua.',
          'const max = arr[0]': '`max` akan berubah, `const` membuat error.',
          'let max = Infinity': 'Tidak ada angka yang lebih besar dari `Infinity`.',
        }),
        slot('Telusuri semua nilai di array:', 'for (const x of arr)', {
          'for (const x in arr)': '`for...in` memberi key string, bukan nilai.',
          'while (const x of arr)': '`while` tidak punya bentuk `of`.',
          'if (const x of arr)': '`if` bukan perulangan.',
        }),
        slot('Syarat untuk memperbarui:', 'if (x > max)', {
          'if (x < max)': 'Itu mencari nilai terkecil.',
          'if (max > x)': 'Terbalik: yang disimpan malah yang lebih kecil.',
          'if (x === max)': 'Angka yang lebih besar tidak pernah lolos.',
        }),
        slot('Perbarui hasil sementara:', 'max = x', {
          'x = max': 'Terbalik: `x` adalah `const`.',
          'max += x': 'Itu menjumlahkan, bukan menyimpan yang terbesar.',
          'return x': 'Fungsi langsung keluar, sisa array tidak dicek.',
        }),
      ],
      trace,
    },
    prehard: {
      mission,
      headerLine: 'function cariMaks(arr) {',
      footerLine: '}',
      startStep: 'm1',
      steps,
      // No `1`, `-Infinity`, `>=`, `+=`: each would be a fair alternative at some step.
      pool: [
        'console.log', 'switch', 'else', 'in', ':', '=>', 'Infinity', '<=', '==', '-=',
        'function', 'new', 'break', 'continue', ',', 'push', 'size',
      ],
      traceByBranch: { forof: trace, for: indexTrace },
    },
    hard: {
      mission,
      starterCode: 'function cariMaks(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Simpan "yang terbesar sejauh ini", dan awali dari nilai yang memang ada di array.',
        'maks = elemen pertama\nuntuk tiap elemen:\n  jika elemen lebih besar dari maks: ganti maks\nkembalikan maks',
      ],
      tests: [
        { label: '[3, 9, 2, 7]', args: [[3, 9, 2, 7]], expected: 9 },
        { label: 'Satu elemen: [100]', args: [[100]], expected: 100, isEdgeCase: true },
        { label: 'Negatif semua: [-5, -2, -9]', args: [[-5, -2, -9]], expected: -2, isEdgeCase: true },
        { label: 'Campuran: [-10, 0, 4]', args: [[-10, 0, 4]], expected: 4 },
      ],
      hiddenTests: [
        { label: 'Terbesar di depan: [8, 3, 5]', args: [[8, 3, 5]], expected: 8 },
        { label: 'Nilai kembar: [-7, -3, -3, -20]', args: [[-7, -3, -3, -20]], expected: -3 },
        { label: 'Nol semua: [0, 0]', args: [[0, 0]], expected: 0 },
      ],
      approaches: [
        { id: 'math-max', label: 'Math.max(...arr)', complexity: 'O(n)', pattern: /Math\.max\s*\(\s*(\.\.\.|\.apply)|Math\.max\.apply/ },
        { id: 'reduce', label: 'Array.reduce', complexity: 'O(n)', pattern: /\.reduce\s*\(/ },
        { id: 'for-of', label: 'for...of loop', complexity: 'O(n)', pattern: /\bfor\s*\(\s*(const|let|var)\s+\w+\s+of\b/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        { id: 'max-zero', pattern: /\b(max|maks)\s*=\s*0\b/i, message: 'Nilai awal `0` salah untuk array negatif semua. Gunakan `arr[0]`.', severity: 'bug' },
        { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' },
      ],
      samples: [
        { name: 'for...of', code: 'function cariMaks(arr) {\n  let max = arr[0];\n  for (const x of arr) {\n    if (x > max) max = x;\n  }\n  return max;\n}', expectPass: true },
        { name: 'reduce', code: 'function cariMaks(arr) {\n  return arr.reduce((m, x) => (x > m ? x : m), arr[0]);\n}', expectPass: true },
        { name: 'Math.max', code: 'function cariMaks(arr) {\n  return Math.max(...arr);\n}', expectPass: true },
        { name: 'Demo Bug (max = 0)', code: 'function cariMaks(arr) {\n  let max = 0;\n  for (const x of arr) {\n    if (x > max) max = x;\n  }\n  return max;\n}', expectPass: false },
      ],
    },
  },
  altTiers: {
    // index loop starting at 1
    medium: [{
      mission,
      lines: codeLines(`function cariMaks(arr) {
  let max = {{0}};
  {{1}} (let i = 1; {{2}}; i++) {
    if ({{3}}) {
      {{4}};
    }
  }
  return max;
}`),
      blanks: [
        slot('Nilai awal `max` (loop mulai dari posisi 1):', 'arr[0]', {
          '0': 'Gagal untuk array yang isinya negatif semua.',
          'arr[1]': 'Elemen pertama jadi tidak pernah ikut dibandingkan.',
          Infinity: 'Tidak ada angka yang lebih besar dari `Infinity`.',
        }),
        forSlot,
        slot('Syarat selama posisi masih valid:', 'i < arr.length', {
          'i > arr.length': 'Langsung salah, loop tidak pernah jalan.',
          'i < arr.length - 1': 'Elemen terakhir terlewat.',
          'i < arr': 'Bandingkan dengan jumlah elemen, bukan array-nya.',
        }),
        condIndexSlot,
        updateIndexSlot,
      ],
      trace: fromOneTrace,
    }],
    // index loop from the end, max starts at the last element
    advanced: [{
      mission,
      lines: codeLines(`function cariMaks(arr) {
  {{0}} max = {{1}};
  {{2}} ({{3}}; {{4}}; i--) {
    if ({{5}}) {
      {{6}};
    }
  }
  return max;
}`),
      blanks: [
        slot('Keyword untuk variabel yang nilainya berubah:', 'let', {
          const: '`max` akan diganti di dalam loop, `const` tidak bisa diubah.',
          var: '`var` berlaku di seluruh fungsi, gunakan `let`.',
          return: '`return` mengakhiri fungsi, bukan membuat variabel.',
        }),
        slot('Nilai awal `max`: elemen paling belakang.', 'arr[arr.length - 1]', {
          'arr[arr.length]': 'Posisi itu di luar array, hasilnya `undefined`.',
          'arr[0]': 'Loop ini tidak pernah mengecek elemen terakhir.',
          'arr.length - 1': 'Itu posisi terakhir, bukan nilainya.',
        }),
        forSlot,
        slot('Mulai dari elemen kedua dari belakang:', 'let i = arr.length - 2', {
          'const i = arr.length - 2': '`i` akan dikurangi, `const` membuat `i--` error.',
          'let i = 0': 'Karena `i` bergerak mundur, hanya posisi `0` yang dicek.',
          'let i = arr.length - 3': 'Elemen kedua dari belakang terlewat.',
        }),
        slot('Lanjut selama posisi masih di dalam array:', 'i >= 0', {
          'i > 0': 'Elemen pertama (posisi `0`) terlewat.',
          'i <= 0': 'Salah sejak awal untuk array panjang, loop tidak jalan.',
          'i < arr.length': 'Saat mundur, syarat ini selalu benar: loop tidak berhenti.',
        }),
        condIndexSlot,
        updateIndexSlot,
      ],
      trace: fromEndTrace,
    }],
    // while loop with a manual index
    challenge: [{
      mission,
      lines: codeLines(`function cariMaks(arr) {
  let max = arr[0];
  let i = 1;
  {{0}} {
    {{1}} {
      {{2}};
    }
    {{3}};
  }
  return max;
}`),
      blanks: [
        slot('Ulangi selama posisi masih di dalam array:', 'while (i < arr.length)', {
          'if (i < arr.length)': '`if` hanya berjalan satu kali.',
          'while (i > arr.length)': 'Loop tidak pernah jalan.',
          'while (i < arr.length - 1)': 'Elemen terakhir terlewat.',
        }),
        slot('Syarat untuk memperbarui:', 'if (arr[i] > max)', {
          'if (arr[i] < max)': 'Itu mencari nilai terkecil.',
          'if (i > max)': 'Yang dibandingkan harus nilai elemennya, bukan posisinya.',
          'else (arr[i] > max)': '`else` tidak menerima kondisi dan butuh `if` sebelumnya.',
        }),
        slot('Perbarui hasil sementara:', 'max = arr[i]', {
          'max = i': 'Itu menyimpan posisi, bukan nilai.',
          'arr[i] = max': 'Terbalik: isi array ditimpa dan `max` tidak berubah.',
          'max += arr[i]': 'Itu menjumlahkan, bukan menyimpan yang terbesar.',
        }),
        slot('Pindah ke posisi berikutnya:', 'i++', {
          'i--': 'Posisi mundur terus dan loop tidak pernah berhenti.',
          'max++': '`i` tidak berubah, loop tidak pernah berhenti.',
          'return max': 'Fungsi langsung keluar, sisa array tidak dicek.',
        }),
      ],
      trace: fromOneTrace,
    }],
  },
  practice: {
    read: {
      args: [arr],
      predict: { answer: -1, wrong: [-2, -9] },
      purpose: slot('`max` dipakai untuk menyimpan apa?', 'Angka terbesar yang sudah ditemukan', {
        'Angka yang sedang diperiksa': 'Angka yang sedang diperiksa ada di `x`.',
        'Posisi angka terbesar': '`max = x` menyimpan angkanya, bukan posisinya.',
      }),
      frameLines: [[2], [3, 4], [3, 4, 5], [3, 4], [3, 4, 5], [8]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 0,
        option: 'let max = 0',
        inputs: [
          { args: [[-4, 2]], got: 2, expected: 2 },
          { args: [[-4, -2]], got: 0, expected: -2 },
          { args: [[0, -3]], got: 0, expected: 0 },
        ],
      },
      {
        tier: 'challenge',
        blank: 3,
        option: 'max += x',
        inputs: [
          { args: [[8, 3]], got: 8, expected: 8 },
          { args: [[0, 4]], got: 4, expected: 4 },
          { args: [[3, 8]], got: 11, expected: 8 },
        ],
      },
    ],
    change: [
      {
        request: 'Sekarang cari nilai yang paling kecil, bukan yang paling besar.',
        tests: [
          { args: [[3, 9, 2, 7]], expected: 2 },
          { args: [[-5, -2, -9, -1]], expected: -9 },
          { args: [[4, 6, 8]], expected: 4 },
          { args: [[5, 1]], expected: 1 },
        ],
        edits: [
          {
            line: 4,
            answer: 'if (x < max) {',
            wrongHints: {
              'if (max < x) {': 'Artinya sama dengan `x > max`: yang disimpan tetap yang paling besar.',
              'if (x === max) {': 'Angka yang lebih kecil tidak pernah lolos, hasilnya selalu angka pertama.',
            },
          },
        ],
        lineHints: {
          2: 'Angka pertama juga awal yang pas untuk mencari yang terkecil.',
          3: 'Semua angka tetap perlu diperiksa satu per satu.',
          5: 'Cara menyimpannya tetap sama. Yang berubah: kapan angkanya disimpan.',
        },
        alsoOk: {
          8: 'Bisa juga di sini, tapi dengan `Math.min` seluruh perulangan jadi tidak terpakai.',
        },
        missed: 'Coba `[3, 9, 2, 7]`. Apakah yang keluar sudah angka paling kecil?',
        why: 'Cukup syaratnya dibalik: simpan angka yang lebih kecil. Namanya masih `max`, tetapi isinya sekarang yang terkecil.',
      },
      {
        request: 'Isinya sekarang boleh angka desimal, misalnya `[-2.5, -0.5]`. Tetap cari yang paling besar.',
        tests: [
          { args: [[-2.5, -0.5]], expected: -0.5 },
          { args: [[1.5, 1.25]], expected: 1.5 },
          { args: [[-3.5, -3.25, -4]], expected: -3.25 },
        ],
        edits: [],
        lineHints: {
          2: 'Angka pertama boleh desimal, disimpan apa adanya.',
          4: '`>` juga membandingkan angka desimal dan negatif dengan benar.',
          5: 'Angkanya disimpan utuh, tidak dibulatkan.',
        },
        why: 'Tidak ada yang perlu diganti. JavaScript membandingkan angka desimal sama seperti angka bulat.',
      },
    ],
  },
  siblings: [
    {
      id: 'find-min',
      title: 'Nilai Terkecil',
      fnName: 'cariMin',
      mission: 'Kembalikan nilai terkecil dari `arr`. Array tidak pernah kosong.',
      starterCode: 'function cariMin(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Simpan "yang terkecil sejauh ini". Nilai awalnya harus angka yang memang ada di array.',
        'min = elemen pertama\nuntuk tiap elemen:\n  jika elemen lebih kecil dari min: ganti min\nkembalikan min',
      ],
      tests: [
        { label: '[6, 2, 8, 5]', args: [[6, 2, 8, 5]], expected: 2 },
        { label: '[3, -4, 0]', args: [[3, -4, 0]], expected: -4 },
        { label: 'Satu elemen: [42]', args: [[42]], expected: 42, isEdgeCase: true },
        { label: 'Positif semua: [7, 9, 12]', args: [[7, 9, 12]], expected: 7, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[10, 14, 9]', args: [[10, 14, 9]], expected: 9 },
        { label: '[-1, -8, -2]', args: [[-1, -8, -2]], expected: -8 },
      ],
      approaches: [
        { id: 'math-min', label: 'Math.min(...arr)', complexity: 'O(n)', pattern: /Math\.min\s*\(\s*\.\.\.|Math\.min\.apply/ },
        { id: 'reduce', label: 'Array.reduce', complexity: 'O(n)', pattern: /\.reduce\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        { id: 'min-zero', pattern: /\bmin\s*=\s*0\b/i, message: 'Nilai awal `0` salah untuk array positif semua. Gunakan `arr[0]`.', severity: 'bug' },
        { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' },
      ],
      samples: [
        { name: 'for...of', code: 'function cariMin(arr) {\n  let min = arr[0];\n  for (const x of arr) {\n    if (x < min) min = x;\n  }\n  return min;\n}', expectPass: true },
      ],
    },
    {
      id: 'highest-altitude',
      title: 'Titik Tertinggi Rute',
      fnName: 'puncakTertinggi',
      leetcode: { number: 1732, slug: 'find-the-highest-altitude' },
      mission: 'Seorang pendaki mulai di ketinggian `0`, dan `naik` mencatat perubahan ketinggian tiap ruas (negatif berarti turun, boleh kosong). Kembalikan ketinggian tertinggi yang pernah dicapai, termasuk titik awal.',
      starterCode: 'function puncakTertinggi(naik) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Ketinggian sekarang adalah jumlah berjalan. Sambil berjalan, simpan yang tertinggi seperti mencari maksimum.',
        'tinggi = 0, puncak = 0\nuntuk tiap perubahan:\n  tambahkan ke tinggi\n  jika tinggi lebih besar dari puncak: ganti puncak\nkembalikan puncak',
      ],
      tests: [
        { label: '[4, -2, 5, -10]', args: [[4, -2, 5, -10]], expected: 7 },
        { label: '[2, 3, -1]', args: [[2, 3, -1]], expected: 5 },
        { label: 'Turun terus: [-3, -6]', args: [[-3, -6]], expected: 0, isEdgeCase: true },
        { label: 'Tanpa ruas: []', args: [[]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[-2, 7, -1, 1]', args: [[-2, 7, -1, 1]], expected: 5 },
        { label: '[6, -8, 9]', args: [[6, -8, 9]], expected: 7 },
      ],
      approaches: [
        { id: 'reduce', label: 'Array.reduce', complexity: 'O(n)', pattern: /\.reduce\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' },
      ],
      samples: [
        { name: 'Jumlah berjalan', code: 'function puncakTertinggi(naik) {\n  let tinggi = 0;\n  let puncak = 0;\n  for (const x of naik) {\n    tinggi += x;\n    if (tinggi > puncak) puncak = tinggi;\n  }\n  return puncak;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
