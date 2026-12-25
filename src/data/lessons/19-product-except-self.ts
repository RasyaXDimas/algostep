import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  'Kembalikan array baru: posisi `i` berisi hasil kali semua elemen `arr` kecuali `arr[i]`, tanpa memakai pembagian. Untuk array kosong kembalikan `[]`, untuk satu elemen kembalikan `[1]`.';

const input = [2, 3, 4, 5];

const sweepTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { kiri: 1, kanan: '-', hasil: '[]' }, array: input, note: 'Belum ada angka di kiri maupun kanan, jadi mulai dari `1`.' },
  { stepLabel: 'maju i = 1', variables: { kiri: 6, kanan: '-', hasil: '[1, 2]' }, array: input, pointers: { i: 1 }, note: 'Simpan hasil kali di kiri (`2`), baru kalikan `3` ke `kiri`.' },
  { stepLabel: 'maju selesai', variables: { kiri: 120, kanan: '-', hasil: '[1, 2, 6, 24]' }, array: input, pointers: { i: 3 }, note: 'Tiap posisi sekarang berisi hasil kali semua di kirinya.' },
  { stepLabel: 'mundur i = 3', variables: { kiri: 120, kanan: 5, hasil: '[1, 2, 6, 24]' }, array: input, pointers: { i: 3 }, note: '`24 * 1`: di kanan indeks `3` tidak ada angka.' },
  { stepLabel: 'mundur i = 2', variables: { kiri: 120, kanan: 20, hasil: '[1, 2, 30, 24]' }, array: input, pointers: { i: 2 }, note: '`6 * 5 = 30`, lalu `kanan` ikut mengambil `4`.' },
  { stepLabel: 'mundur selesai', variables: { kiri: 120, kanan: 120, hasil: '[60, 40, 30, 24]' }, array: input, pointers: { i: 0 }, note: 'Kiri kali kanan sudah lengkap di semua posisi.' },
];

const pairTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: 0, kali: 1, hasil: '[]' }, array: input, pointers: { i: 0 }, note: 'Untuk tiap `i`, kalikan semua angka lain.' },
  { stepLabel: 'i = 0', variables: { i: 0, kali: 60, hasil: '[60]' }, array: input, pointers: { i: 0 }, note: '`3 * 4 * 5`, angka `2` dilewati.' },
  { stepLabel: 'i = 1', variables: { i: 1, kali: 40, hasil: '[60, 40]' }, array: input, pointers: { i: 1 }, note: '`kali` mulai lagi dari `1`, lalu `2 * 4 * 5`.' },
  { stepLabel: 'i = 2', variables: { i: 2, kali: 30, hasil: '[60, 40, 30]' }, array: input, pointers: { i: 2 }, note: '`2 * 3 * 5`.' },
  { stepLabel: 'i = 3', variables: { i: 3, kali: 24, hasil: '[60, 40, 30, 24]' }, array: input, pointers: { i: 3 }, note: '`2 * 3 * 4`. Benar, tetapi `O(n²)`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'product-except-self',
  fnName: 'kaliTanpaDiri',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function kaliTanpaDiri(arr) {
  const hasil = [];
  let kiri = {{0}};
  for (let i = 0; i < arr.length; i++) {
    hasil[i] = kiri;
    kiri *= {{1}};
  }
  let kanan = 1;
  for (let i = arr.length - 1; i >= 0; i--) {
    hasil[i] *= {{2}};
    kanan *= arr[i];
  }
  return hasil;
}`),
      blanks: [
        slot('Di kiri elemen pertama tidak ada angka. Mulai dari?', '1', {
          '0': 'Apa pun dikali `0` hasilnya `0`.',
          'arr[0]': '`arr[0]` ikut terkali ke posisinya sendiri.',
        }),
        slot('Apa yang ditambahkan ke hasil kali kiri?', 'arr[i]', {
          i: 'Yang dikalikan nilainya, bukan indeksnya.',
          'hasil[i]': '`hasil[i]` sama dengan `kiri`, angka di `arr` tidak ikut.',
        }),
        slot('`hasil[i]` sudah berisi sisi kiri. Kalikan dengan?', 'kanan', {
          'arr[i]': 'Elemen itu sendiri justru harus dikecualikan.',
          kiri: '`kiri` sekarang berisi hasil kali seluruh array.',
        }),
      ],
      trace: sweepTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function kaliTanpaDiri(arr) {
  const hasil = [];
  let kiri = 1;
  for (let i = 0; i < arr.length; i++) {
    hasil[i] {{0}} kiri;
    kiri {{1}} arr[i];
  }
  let kanan = 1;
  for (let i = arr.length - 1; i {{2}} 0; i{{3}}) {
    hasil[i] *= kanan;
    kanan *= arr[i];
  }
  return hasil;
}`),
      blanks: [
        slot('Operator untuk mengisi posisi yang masih kosong?', '=', {
          '*=': 'Posisinya masih `undefined`, hasilnya `NaN`.',
          '+=': 'Posisinya masih `undefined`, hasilnya `NaN`.',
          '===': '`===` hanya membandingkan, tidak menyimpan.',
        }),
        slot('Operator untuk menambah faktor ke `kiri`?', '*=', {
          '+=': 'Yang diminta hasil kali, bukan jumlah.',
          '=': '`kiri` hanya mengingat satu angka terakhir.',
          '/=': 'Itu membagi.',
        }),
        slot('Indeks `0` juga harus diproses. Pembandingnya?', '>=', {
          '>': 'Indeks `0` tidak pernah dikalikan sisi kanan.',
          '<': 'Langsung salah, loop mundur tidak jalan.',
          '===': 'Hanya jalan kalau `i` kebetulan `0`.',
        }),
        slot('Loop kedua berjalan dari belakang. `i` diubah bagaimana?', '--', {
          '++': '`i` naik keluar array dan loop tidak berhenti.',
          ' - 1': '`i - 1` hanya menghitung, `i` tidak berubah, jadi loop tidak berhenti.',
          '**': '`**` itu pangkat dan butuh angka kedua.',
        }),
      ],
      trace: sweepTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function kaliTanpaDiri(arr) {
  const hasil = [];
  let kiri = 1;
  for (let i = 0; i < arr.length; i++) {
    {{0}};
    {{1}};
  }
  let kanan = 1;
  for ({{2}}; {{3}}; i--) {
    {{4}};
    {{5}};
  }
  return hasil;
}`),
      blanks: [
        slot('Simpan hasil kali semua angka di kiri `i`.', 'hasil[i] = kiri', {
          'hasil[i] = arr[i]': 'Itu nilai elemennya sendiri, yang harus dikecualikan.',
          'hasil[i] *= kiri': '`hasil[i]` masih `undefined`, jadinya `NaN`.',
          'kiri = hasil[i]': 'Terbalik: `kiri` yang disimpan ke `hasil`.',
        }),
        slot('Sesudahnya, siapkan `kiri` untuk posisi berikutnya.', 'kiri *= arr[i]', {
          'kiri += arr[i]': 'Yang diminta hasil kali.',
          'kiri *= i': 'Yang dikalikan nilainya, bukan indeks.',
          'kiri = arr[i]': 'Angka yang lebih kiri terlupakan.',
        }),
        slot('Mulai dari indeks terakhir.', 'let i = arr.length - 1', {
          'let i = arr.length': 'Satu posisi di luar array, `kanan` jadi `NaN`.',
          'let i = arr.length - 2': 'Elemen terakhir tidak pernah masuk `kanan`.',
          'let i = 0': 'Loop mundur dari `0` hanya jalan sekali.',
        }),
        slot('Kapan loop mundur masih jalan?', 'i >= 0', {
          'i > 0': 'Indeks `0` terlewat.',
          'i >= 1': 'Indeks `0` terlewat.',
          'i < arr.length - 1': 'Sudah salah sejak awal, loop tidak jalan.',
        }),
        slot('Lengkapi posisi ini dengan sisi kanan.', 'hasil[i] *= kanan', {
          'hasil[i] = kanan': 'Sisi kiri yang sudah disimpan hilang.',
          'hasil[i] += kanan': 'Dua sisi harus dikalikan, bukan dijumlah.',
          'hasil[i] *= arr[i]': 'Elemen sendiri malah ikut dikalikan.',
        }),
        slot('Siapkan `kanan` untuk posisi berikutnya.', 'kanan *= arr[i]', {
          'kanan += arr[i]': 'Yang diminta hasil kali.',
          'kanan *= hasil[i]': '`hasil[i]` bukan angka di `arr`.',
          'kanan = arr[i]': 'Angka yang lebih kanan terlupakan.',
        }),
      ],
      trace: sweepTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function kaliTanpaDiri(arr) {
  const hasil = [];
  let kiri = 1;
  {{0}} {
    {{1}};
    kiri *= arr[i];
  }
  {{2}};
  {{3}} {
    {{4}};
    {{5}};
  }
  return hasil;
}`),
      blanks: [
        slot('Baris loop pertama, dari kiri ke kanan.', 'for (let i = 0; i < arr.length; i++)', {
          'for (let i = 1; i < arr.length; i++)': 'Posisi `0` tidak pernah diisi.',
          'for (let i = 0; i <= arr.length; i++)': 'Ada satu posisi tambahan di `hasil`.',
          'for (const i of arr)': '`i` jadi berisi nilai, bukan indeks.',
        }),
        slot('Baris yang menyimpan sisi kiri.', 'hasil[i] = kiri', {
          'hasil[i] = arr[i]': 'Elemen sendiri harus dikecualikan.',
          'hasil[i] *= kiri': 'Posisinya masih kosong, jadinya `NaN`.',
          'hasil[i] = 1': 'Sisi kiri diabaikan.',
        }),
        slot('Baris persiapan sebelum loop mundur.', 'let kanan = 1', {
          'let kanan = 0': 'Semua hasil jadi `0`.',
          'const kanan = 1': '`const` tidak bisa dikalikan ulang.',
          'let kanan = kiri': '`kiri` berisi hasil kali seluruh array.',
        }),
        slot('Baris loop kedua, dari kanan ke kiri.', 'for (let i = arr.length - 1; i >= 0; i--)', {
          'for (let i = arr.length - 1; i > 0; i--)': 'Posisi `0` tidak mendapat sisi kanan.',
          'for (let i = 0; i < arr.length; i++)': '`kanan` jadi berisi angka kiri, bukan kanan.',
          'for (let i = arr.length; i >= 0; i--)': '`arr[arr.length]` kosong, `kanan` jadi `NaN`.',
        }),
        slot('Baris yang menggabungkan kiri dan kanan.', 'hasil[i] *= kanan', {
          'hasil[i] = kanan': 'Sisi kiri hilang.',
          'hasil[i] += kanan': 'Dua sisi harus dikalikan.',
          'hasil[i] *= arr[i]': 'Elemen sendiri ikut dikalikan.',
        }),
        slot('Baris terakhir di dalam loop mundur.', 'kanan *= arr[i]', {
          'kanan += arr[i]': 'Yang diminta hasil kali.',
          'kiri *= arr[i]': '`kanan` tidak pernah berubah.',
          'kanan = arr[i]': 'Angka yang lebih kanan terlupakan.',
        }),
      ],
      trace: sweepTrace,
    },
    prehard: {
      mission,
      headerLine: 'function kaliTanpaDiri(arr) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        chain([
          ['const', 'Siapkan penampung hasil.', { var: 'Hindari `var`.', return: 'Belum ada hasil.', for: 'Siapkan dulu, baru telusuri.' }],
          ['hasil', 'Nama penampung.', { arr: '`arr` sudah dipakai parameter.', kiri: 'Nama itu tidak menggambarkan kumpulan semua jawaban.', i: '`i` untuk penghitung.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['[]', 'Mulai dari array kosong.', { arr: 'Array masukan akan ikut berubah.', '{}': 'Yang diminta array.', '1': 'Hasilnya harus array.' }],
          ';',
          ['let', 'Hasil kali kiri akan berubah.', { const: '`const` tidak bisa dikalikan ulang.', var: 'Hindari `var`.', new: '`new` membuat object.' }],
          ['kiri', 'Nama untuk sisi kiri.', { kanan: '`kanan` dipakai di putaran kedua.', hasil: 'Sudah dipakai.', arr: 'Sudah dipakai.' }],
          ['=', 'Isi nilai awalnya.', { '*=': 'Belum punya nilai.', '===': '`===` membandingkan.', '<': 'Ini bukan kondisi.' }],
          ['1', 'Di kiri elemen pertama tidak ada angka.', { '0': 'Semua perkalian jadi `0`.', 'arr[0]': 'Elemen sendiri ikut terkali.', '-1': 'Tandanya jadi terbalik.' }],
          ';',
          ['for', 'Telusuri dari kiri.', { if: '`if` hanya sekali.', while: 'Butuh penghitung dengan tiga bagian.', return: 'Belum ada hasil.' }],
          '(',
          ['let i = 0', 'Mulai dari depan.', { 'const i = 0': '`const` tidak bisa dinaikkan.', 'let i = 1': 'Posisi `0` tidak diisi.', 'let i = arr.length': 'Loop langsung berhenti.' }],
          ';',
          ['i < arr.length', 'Kondisi loop.', { 'i <= arr.length': 'Ada satu posisi tambahan.', 'i > arr.length': 'Langsung salah.', 'i < arr.length - 1': 'Elemen terakhir terlewat.' }],
          ';',
          ['i++', 'Maju satu.', { 'i--': 'Mundur terus, loop tidak selesai.', 'i + 1': 'Tidak mengubah `i`.', 'kiri++': '`kiri` bukan penghitung.' }],
          ')', '{',
          ['hasil[i]', 'Yang diisi.', { 'arr[i]': 'Array masukan jangan diubah.', hasil: 'Itu seluruh array.', 'kiri': '`kiri` diperbarui sesudah ini.' }],
          ['=', 'Simpan sisi kiri.', { '*=': 'Posisinya masih kosong, jadinya `NaN`.', '+=': 'Posisinya masih kosong, jadinya `NaN`.', '===': '`===` hanya membandingkan.' }],
          ['kiri', 'Isinya.', { 'arr[i]': 'Elemen sendiri harus dikecualikan.', i: 'Itu indeks.', '1': 'Sisi kiri diabaikan.' }],
          ';',
          ['kiri', 'Siapkan untuk posisi berikutnya.', { 'hasil[i]': '`hasil[i]` sudah selesai diisi.', i: '`i` diubah oleh `for`.', 'arr[i]': 'Array masukan jangan diubah.' }],
          ['*=', 'Kalikan dan simpan.', { '+=': 'Yang diminta hasil kali.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '*': '`*` saja tidak menyimpan.' }],
          ['arr[i]', 'Faktor baru.', { i: 'Itu indeks.', 'hasil[i]': 'Itu sisi kiri lama.', arr: 'Itu seluruh array.' }],
          ';', '}',
          ['let', 'Sisi kanan juga akan berubah.', { const: '`const` tidak bisa dikalikan ulang.', var: 'Hindari `var`.', return: 'Baru separuh jalan.' }],
          ['kanan', 'Nama untuk sisi kanan.', { kiri: 'Sudah dipakai.', hasil: 'Sudah dipakai.', arr: 'Sudah dipakai.' }],
          ['=', 'Isi nilai awalnya.', { '*=': 'Belum punya nilai.', '===': '`===` membandingkan.', '>': '`>` adalah pembanding.' }],
          ['1', 'Di kanan elemen terakhir tidak ada angka.', { '0': 'Semua hasil jadi `0`.', kiri: 'Itu hasil kali seluruh array.', '-1': 'Tandanya jadi terbalik.' }],
          ';',
          ['for', 'Telusuri dari kanan.', { if: '`if` hanya sekali.', while: 'Butuh penghitung dengan tiga bagian.', else: 'Tidak ada `if` sebelumnya.' }],
          '(',
          ['let i = arr.length - 1', 'Mulai dari indeks terakhir.', { 'let i = arr.length': 'Di luar array.', 'let i = 0': 'Hanya jalan sekali.', 'const i = arr.length - 1': '`const` tidak bisa dikurangi.' }],
          ';',
          ['i >= 0', 'Sampai indeks berapa?', { 'i > 0': 'Indeks `0` terlewat.', 'i < arr.length - 1': 'Sudah salah sejak awal.', 'i <= 0': 'Sudah salah sejak awal.' }],
          ';',
          ['i--', 'Mundur satu.', { 'i++': 'Keluar array, loop tidak selesai.', 'i - 1': 'Tidak mengubah `i`.', 'kanan--': '`kanan` bukan penghitung.' }],
          ')', '{',
          ['hasil[i]', 'Posisi yang dilengkapi.', { 'arr[i]': 'Array masukan jangan diubah.', hasil: 'Itu seluruh array.', kanan: '`kanan` diperbarui sesudah ini.' }],
          ['*=', 'Gabungkan dengan isinya.', { '===': '`===` hanya membandingkan, nilainya tidak berubah.', '+=': 'Dua sisi dikalikan.', '*': '`*` saja tidak menyimpan.' }],
          ['kanan', 'Faktor dari sisi kanan.', { 'arr[i]': 'Elemen sendiri dikecualikan.', kiri: 'Itu hasil kali seluruh array.', i: 'Itu indeks.' }],
          ';',
          ['kanan', 'Siapkan untuk posisi berikutnya.', { kiri: '`kiri` sudah tidak dipakai.', 'hasil[i]': 'Sudah selesai.', 'arr[i]': 'Array masukan jangan diubah.' }],
          ['*=', 'Kalikan dan simpan.', { '+=': 'Yang diminta hasil kali.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '*': '`*` saja tidak menyimpan.' }],
          ['arr[i]', 'Faktor baru.', { i: 'Itu indeks.', 'hasil[i]': 'Itu jawaban, bukan angka masukan.', arr: 'Itu seluruh array.' }],
          ';', '}',
          ['return', 'Semua posisi sudah lengkap.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa.' }],
          ['hasil', 'Apa jawabannya?', { arr: 'Itu masukannya.', kiri: 'Itu hanya satu angka.', kanan: 'Itu hanya satu angka.' }],
          ';',
        ]),
        's6',
        {
          sweep: 'Kali ini jalan dua arah: dari kiri, lalu dari kanan. Siapkan dulu hasil kali sisi kiri yang terus berubah. Keyword apa?',
          nested: 'Kali ini untuk tiap posisi, kalikan semua angka lain satu per satu. Keyword apa untuk menelusuri posisinya?',
        },
        'for',
        { var: 'Hindari `var`.', new: '`new` membuat object.' },
        [
            '(',
            ['let i = 0', 'Posisi jawaban pertama.', { 'const i = 0': '`const` tidak bisa dinaikkan.', 'let i = 1': 'Posisi `0` tidak dibuat.', 'let i = arr.length': 'Loop langsung berhenti.' }],
            ';',
            ['i < arr.length', 'Kondisi loop.', { 'i <= arr.length': 'Ada satu posisi tambahan.', 'i > arr.length': 'Langsung salah.', 'i < arr.length - 1': 'Posisi terakhir tidak dibuat.' }],
            ';',
            ['i++', 'Maju satu.', { 'i--': 'Mundur terus, loop tidak selesai.', 'i + 1': 'Tidak mengubah `i`.', 'j++': '`j` belum dibuat di sini.' }],
            ')', '{',
            ['let', 'Siapkan pengali baru untuk posisi ini.', { const: '`const` tidak bisa dikalikan ulang.', new: '`new` membuat object.', return: 'Posisi ini belum dihitung.' }],
            ['kali', 'Nama untuk angka yang terus dikalikan di posisi ini.', { hasil: '`hasil` sudah dipakai untuk semua jawaban.', arr: '`arr` sudah dipakai untuk masukan.', i: '`i` sudah dipakai untuk posisi.' }],
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '*=': 'Belum punya nilai.', '+=': 'Belum punya nilai.' }],
            ['1', 'Hasil kali dimulai dari berapa?', { '0': 'Apa pun dikali `0` hasilnya `0`.', 'arr[i]': 'Elemen itu justru harus dikecualikan.', i: 'Indeks bukan faktor perkalian.' }],
            ';',
            ['for', 'Lihat semua angka untuk posisi ini.', { if: '`if` hanya jalan sekali.', return: 'Posisi ini belum dihitung.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let j = 0', 'Penghitung kedua, mulai dari mana?', { 'const j = 0': '`const` tidak bisa dinaikkan.', 'let j = 1': 'Elemen pertama terlewat.', 'let j = i': 'Angka di kiri `i` terlewat.' }],
            ';',
            ['j < arr.length', 'Kondisi loop dalam.', { 'j < i': 'Angka di kanan `i` terlewat.', 'j <= arr.length': 'Membaca di luar array, hasilnya `NaN`.', 'j < arr.length - 1': 'Elemen terakhir terlewat.' }],
            ';',
            ['j++', 'Angka berikutnya.', { 'j--': 'Mundur terus, loop tidak selesai.', 'i++': '`j` jadi tidak pernah maju.', 'j + 1': 'Tidak mengubah `j`.' }],
            ')', '{',
            ['if', 'Saring angkanya.', { while: '`j` tidak berubah di dalamnya, jadi tidak bisa diulang.', for: 'Ini diperiksa sekali, bukan diulang.', return: 'Loop belum selesai.' }],
            '(',
            ['j !== i', 'Angka di posisi mana yang ikut dikalikan?', { 'j === i': 'Hanya elemen sendiri yang dikalikan.', 'j > i': 'Angka di kiri terlewat.', 'arr[j] !== arr[i]': 'Angka kembar di posisi lain ikut terbuang.' }],
            ')',
            ['kali', 'Yang diperbarui kalau lolos.', { 'arr[i]': 'Array masukan jangan diubah.', hasil: '`hasil` itu `const` dan harus tetap array.', j: '`j` diubah oleh `for`.' }],
            ['*=', 'Kalikan dan simpan.', { '+=': 'Yang diminta hasil kali.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '*': '`*` saja tidak menyimpan.' }],
            ['arr[j]', 'Faktor baru.', { 'arr[i]': 'Itu elemen yang harus dikecualikan.', j: 'Itu indeks, bukan nilainya.', arr: 'Itu seluruh array.' }],
            ';', '}',
            ['hasil.push', 'Semua angka lain sudah dikalikan. Simpan.', { 'hasil.unshift': 'Urutannya jadi terbalik.', 'hasil.concat': '`concat` membuat array baru, `hasil` tidak berubah.', 'hasil.pop': '`pop` membuang elemen.' }],
            '(',
            ['kali', 'Apa yang disimpan?', { 'arr[i]': 'Yang disimpan hasil kalinya.', i: 'Itu indeks.', '1': 'Perkaliannya jadi percuma.' }],
            ')', ';', '}',
            ['return', 'Semua posisi sudah lengkap.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa.' }],
            ['hasil', 'Apa jawabannya?', { arr: 'Itu masukannya.', kali: '`kali` hanya ada di dalam loop.', 'hasil.length': 'Itu banyaknya jawaban, bukan array.' }],
            ';',
        ],
      ),
      pool: [],
      traceByBranch: { sweep: sweepTrace, nested: pairTrace },
    },
    hard: {
      mission,
      starterCode: 'function kaliTanpaDiri(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Jawaban posisi `i` = (hasil kali semua di kiri) × (hasil kali semua di kanan). Masing-masing bisa dikumpulkan sambil berjalan.',
        'hasil = [], kiri = 1\nmaju: hasil[i] = kiri, lalu kiri *= arr[i]\nkanan = 1\nmundur: hasil[i] *= kanan, lalu kanan *= arr[i]\nkembalikan hasil',
      ],
      tests: [
        { label: '[2, 3, 4, 5]', args: [[2, 3, 4, 5]], expected: [60, 40, 30, 24] },
        { label: '[6, 1, 3]', args: [[6, 1, 3]], expected: [3, 18, 6] },
        { label: 'Ada nol: [2, 0, 4]', args: [[2, 0, 4]], expected: [0, 8, 0], isEdgeCase: true },
        { label: 'Satu elemen: [7]', args: [[7]], expected: [1], isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[-1, 2, -3]', args: [[-1, 2, -3]], expected: [-6, 3, -2] },
        { label: '[0, 5, 0]', args: [[0, 5, 0]], expected: [0, 0, 0] },
      ],
      approaches: [
        { id: 'division', label: 'Pakai pembagian', complexity: 'O(n)', pattern: /[\w$)\]]\s*\/=?\s*[\w$(]/, note: 'Soal ini melarang pembagian, dan cara itu rusak saat ada `0`.' },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /(\bfor\b|\.map\s*\()[\s\S]*(\b[ijk]\s*[!=]==?\s*[ijk]\b|\bj\s*[!=]==?|\.filter\s*\()/, note: 'Benar, tetapi lambat untuk array besar.' },
        { id: 'sweep', label: 'Prefix & suffix', complexity: 'O(n)', pattern: /\b(for|while)\b|\.reduce/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Prefix & suffix',
          code: 'function kaliTanpaDiri(arr) {\n  const hasil = [];\n  let kiri = 1;\n  for (let i = 0; i < arr.length; i++) {\n    hasil[i] = kiri;\n    kiri *= arr[i];\n  }\n  let kanan = 1;\n  for (let i = arr.length - 1; i >= 0; i--) {\n    hasil[i] *= kanan;\n    kanan *= arr[i];\n  }\n  return hasil;\n}',
          expectPass: true,
        },
        {
          name: 'Dua loop',
          code: 'function kaliTanpaDiri(arr) {\n  const hasil = [];\n  for (let i = 0; i < arr.length; i++) {\n    let kali = 1;\n    for (let j = 0; j < arr.length; j++) {\n      if (j !== i) kali *= arr[j];\n    }\n    hasil.push(kali);\n  }\n  return hasil;\n}',
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function kaliTanpaDiri(arr) {
  const hasil = [];
  for (let i = 0; i < arr.length; i++) {
    let kali = {{0}};
    for (let j = 0; j < arr.length; j++) {
      {{1}} (j {{2}} i) kali *= arr[j];
    }
    hasil.{{3}}(kali);
  }
  return hasil;
}`),
      blanks: [
        slot('Hasil kali dimulai dari berapa?', '1', {
          '0': 'Apa pun dikali `0` hasilnya `0`.',
          'arr[i]': 'Elemen itu justru harus dikecualikan.',
          i: 'Indeks tidak termasuk faktor perkalian.',
        }),
        slot('Keyword untuk memeriksa sekali?', 'if', {
          while: 'Kondisinya tidak berubah di dalam, loop tak selesai.',
          for: '`for` butuh tiga bagian.',
          switch: '`switch` butuh blok `case`.',
        }),
        slot('Posisi `j` mana yang ikut dikalikan?', '!==', {
          '===': 'Hanya elemen sendiri yang dikalikan.',
          '>': 'Angka di kiri `i` terlewat.',
          '<': 'Angka di kanan `i` terlewat.',
        }),
        slot('Method untuk menambah di belakang array?', 'push', {
          unshift: 'Menaruh di depan, urutannya terbalik.',
          add: '`add` milik `Set`.',
          concat: '`concat` membuat array baru, `hasil` tidak berubah.',
        }),
      ],
      trace: pairTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function kaliTanpaDiri(arr) {
  const hasil = [];
  for ({{0}}; i < arr.length; i++) {
    {{1}};
    for (let j = 0; {{2}}; j++) {
      if ({{3}}) {{4}};
    }
    hasil.push(kali);
  }
  return hasil;
}`),
      blanks: [
        slot('Posisi jawaban pertama.', 'let i = 0', {
          'let i = 1': 'Jawaban untuk posisi `0` tidak dibuat.',
          'const i = 0': '`const` tidak bisa dinaikkan.',
          'let i = arr.length': 'Loop langsung berhenti.',
        }),
        slot('Siapkan pengali segar untuk posisi ini.', 'let kali = 1', {
          'let kali = 0': 'Semua hasil jadi `0`.',
          'const kali = 1': '`const` tidak bisa dikalikan ulang.',
          'let kali = arr[i]': 'Elemen sendiri ikut masuk.',
        }),
        slot('`j` harus melihat semua elemen.', 'j < arr.length', {
          'j < i': 'Angka di kanan `i` terlewat.',
          'j < arr.length - 1': 'Elemen terakhir terlewat.',
          'j <= arr.length': '`arr[arr.length]` kosong, hasilnya `NaN`.',
        }),
        slot('Kapan `arr[j]` ikut dikalikan?', 'j !== i', {
          'j === i': 'Hanya elemen sendiri yang dikalikan.',
          'arr[j] !== arr[i]': 'Angka kembar di posisi lain ikut terbuang.',
          'j > i': 'Angka di kiri terlewat.',
        }),
        slot('Tambahkan faktornya.', 'kali *= arr[j]', {
          'kali += arr[j]': 'Yang diminta hasil kali.',
          'kali *= arr[i]': 'Yang diambil harus elemen di `j`.',
          'kali *= j': '`j` adalah indeks, bukan nilainya.',
        }),
      ],
      trace: pairTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function kaliTanpaDiri(arr) {
  const hasil = [];
  for (let i = 0; i < arr.length; i++) {
    {{0}};
    {{1}} {
      {{2}} {{3}};
    }
    {{4}};
  }
  return hasil;
}`),
      blanks: [
        slot('Baris menyiapkan pengali untuk posisi `i`.', 'let kali = 1', {
          'let kali = 0': 'Semua hasil jadi `0`.',
          'const kali = 1': '`const` tidak bisa dikalikan ulang.',
          'let kali = arr[i]': 'Elemen sendiri ikut masuk.',
        }),
        slot('Baris loop yang melihat semua elemen.', 'for (let j = 0; j < arr.length; j++)', {
          'for (let j = i; j < arr.length; j++)': 'Angka di kiri `i` terlewat.',
          'for (let j = 0; j < i; j++)': 'Angka di kanan `i` terlewat.',
          'for (let j = 1; j < arr.length; j++)': 'Elemen pertama terlewat.',
        }),
        slot('Syarat: lewati elemen sendiri.', 'if (j !== i)', {
          'if (j === i)': 'Terbalik: hanya elemen sendiri.',
          'if (j > i)': 'Angka di kiri terlewat.',
          'if (arr[j] !== arr[i])': 'Angka kembar di posisi lain ikut terbuang.',
        }),
        slot('Apa yang dilakukan kalau lolos?', 'kali *= arr[j]', {
          'kali += arr[j]': 'Yang diminta hasil kali.',
          'kali *= arr[i]': 'Yang diambil harus elemen di `j`.',
          'kali = arr[j]': 'Faktor sebelumnya terlupakan.',
        }),
        slot('Baris yang menyimpan jawaban posisi ini.', 'hasil.push(kali)', {
          'hasil.push(arr[i])': 'Yang disimpan hasil kalinya.',
          'hasil.unshift(kali)': 'Urutannya jadi terbalik.',
          'hasil = kali': '`hasil` itu `const` dan harus tetap array.',
        }),
      ],
      trace: pairTrace,
    }],
  },
  practice: {
    read: {
      args: [input],
      predict: { answer: [60, 40, 30, 24], wrong: [[1, 2, 6, 24], [120, 120, 120, 120]] },
      purpose: slot('`kiri` dipakai untuk menyimpan apa?', 'Hasil kali angka yang sudah dilewati dari depan', {
        'Jumlah angka yang sudah dilewati dari depan': '`kiri *= arr[i]` mengalikan, bukan menjumlah.',
        'Angka yang sedang diperiksa': 'Angka yang sedang diperiksa ada di `arr[i]`.',
      }),
      frameLines: [[2, 3], [4, 5, 6], [4, 5, 6], [8, 9, 10, 11], [9, 10, 11], [9, 10, 11, 13]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 3,
        option: 'for (let i = arr.length - 1; i > 0; i--)',
        inputs: [
          { args: [[5, 1]], got: [1, 5], expected: [1, 5] },
          { args: [[1, 5]], got: [1, 1], expected: [5, 1] },
          { args: [[4, 1, 1]], got: [1, 4, 4], expected: [1, 4, 4] },
        ],
      },
      {
        tier: 'challenge',
        blank: 5,
        option: 'kanan = arr[i]',
        inputs: [
          { args: [[2, 3, 1]], got: [3, 2, 6], expected: [3, 2, 6] },
          { args: [[2, 3, 4]], got: [3, 8, 6], expected: [12, 8, 6] },
          { args: [[9, 6]], got: [6, 9], expected: [6, 9] },
        ],
      },
    ],
    change: [
      {
        request: 'Kembalikan satu angka saja: hasil kali yang paling besar di antara semua posisi. Contoh: `[2, 3, 4]` punya jawaban `12`, `8`, `6`, jadi hasilnya `12`. Array selalu berisi minimal satu angka.',
        tests: [
          { args: [[2, 3, 4]], expected: 12 },
          { args: [[5, 1, 2]], expected: 10 },
          { args: [[6, 7, 3]], expected: 42 },
          { args: [[9]], expected: 1 },
          { args: [[2, 0, 4]], expected: 8 },
          { args: [[-2, -3, 4]], expected: 6 },
        ],
        edits: [
          {
            line: 13,
            answer: 'return Math.max(...hasil);',
            wrongHints: {
              'return Math.max(...arr);': 'Itu angka terbesar di `arr`, bukan hasil kali terbesar.',
              'return kiri;': '`kiri` itu hasil kali semua angka, tidak ada yang dikecualikan.',
            },
          },
        ],
        lineHints: {
          2: 'Semua jawaban tetap dikumpulkan dulu, baru dipilih yang terbesar.',
          5: 'Di sini baru sisi kiri yang disimpan, jawaban posisi ini belum lengkap.',
        },
        alsoOk: { 10: 'Bisa juga lewat sini, dengan menyimpan yang terbesar di posisi terakhir `hasil`, asalkan `return` ikut diganti. Cara yang lebih ringkas: ganti baris `return` saja.' },
        missed: 'Coba `[6, 7, 3]`. Apakah yang keluar satu angka, yaitu hasil kali yang paling besar?',
        why: 'Hitungannya tetap sama. Setelah `hasil` lengkap, tinggal ambil angka terbesarnya.',
      },
      {
        request: 'Array masukan ternyata sering berisi `0` dan angka negatif, misalnya `[-2, 3, 4]` yang harus menjadi `[12, -8, -6]`. Pastikan kodenya tetap benar.',
        tests: [
          { args: [[-2, 3, 4]], expected: [12, -8, -6] },
          { args: [[2, 0, 4]], expected: [0, 8, 0] },
          { args: [[0, 3, 0]], expected: [0, 0, 0] },
          { args: [[-1, -5]], expected: [-5, -1] },
        ],
        edits: [],
        lineHints: {
          3: '`1` tetap awal yang pas: dikali angka negatif pun tandanya benar.',
          5: 'Sisi kiri disimpan apa adanya, termasuk `0` dan angka negatif.',
          10: 'Negatif kali negatif jadi positif, dan apa pun kali `0` jadi `0`. Sudah benar.',
        },
        why: 'Tidak ada yang perlu diganti. Kode ini hanya mengalikan, tidak pernah membagi, jadi `0` dan angka negatif aman.',
      },
    ],
  },
  siblings: [
    {
      id: 'pivot-index',
      title: 'Titik Seimbang',
      fnName: 'indeksTengah',
      leetcode: { number: 724, slug: 'find-pivot-index' },
      mission: 'Kembalikan indeks paling kiri yang jumlah elemen di kirinya sama dengan jumlah di kanannya (elemen itu sendiri tidak dihitung). Jika tidak ada, kembalikan `-1`.',
      starterCode: 'function indeksTengah(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Hitung total seluruh array sekali. Sambil berjalan, sisi kanan tinggal total dikurangi sisi kiri dan elemen sekarang.',
        'total = jumlah semua, kiri = 0\nuntuk tiap indeks i:\n  kanan = total - kiri - arr[i]\n  jika kiri == kanan: kembalikan i\n  kiri += arr[i]\nkembalikan -1',
      ],
      tests: [
        { label: '[2, 4, 9, 5, 1]', args: [[2, 4, 9, 5, 1]], expected: 2 },
        { label: '[1, 2, 3]', args: [[1, 2, 3]], expected: -1 },
        { label: 'Di ujung kiri: [8, 3, -3]', args: [[8, 3, -3]], expected: 0, isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: -1, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[5, -5, 7]', args: [[5, -5, 7]], expected: 2 },
        { label: '[0, 0, 0]', args: [[0, 0, 0]], expected: 0 },
      ],
      approaches: [
        { id: 'prefix', label: 'Jumlah berjalan', complexity: 'O(n)', pattern: /^(?![\s\S]*\.slice)[\s\S]*(\btotal\b|\.reduce\s*\()/ },
        { id: 'brute', label: 'Jumlahkan ulang', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*(\bfor\b|\.slice\s*\()/ },
        { id: 'other', label: 'Satu loop', complexity: 'O(n)', pattern: /\b(for|while)\b/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Jumlah berjalan', code: 'function indeksTengah(arr) {\n  let total = 0;\n  for (const x of arr) total += x;\n  let kiri = 0;\n  for (let i = 0; i < arr.length; i++) {\n    if (kiri === total - kiri - arr[i]) return i;\n    kiri += arr[i];\n  }\n  return -1;\n}', expectPass: true },
      ],
    },
    {
      id: 'running-sum',
      title: 'Jumlah Berjalan',
      fnName: 'jumlahBerjalan',
      leetcode: { number: 1480, slug: 'running-sum-of-1d-array' },
      mission: 'Kembalikan array yang posisi `i`-nya berisi jumlah `arr[0]` sampai `arr[i]`.',
      starterCode: 'function jumlahBerjalan(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Jumlah sampai posisi ini = jumlah sampai posisi sebelumnya + angka sekarang.',
        'hasil = [], total = 0\nuntuk tiap x di arr:\n  total += x\n  masukkan total ke hasil\nkembalikan hasil',
      ],
      tests: [
        { label: '[4, 2, 7]', args: [[4, 2, 7]], expected: [4, 6, 13] },
        { label: '[10, -3, -3, 1]', args: [[10, -3, -3, 1]], expected: [10, 7, 4, 5] },
        { label: 'Satu elemen: [9]', args: [[9]], expected: [9], isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[0, 0, 5]', args: [[0, 0, 5]], expected: [0, 0, 5] },
        { label: '[-2, -2]', args: [[-2, -2]], expected: [-2, -4] },
      ],
      approaches: [
        { id: 'brute', label: 'Jumlahkan ulang', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b|\.slice\s*\(/ },
        { id: 'prefix', label: 'Prefix sum', complexity: 'O(n)', pattern: /\b(for|while)\b|\.map\s*\(|\.reduce\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Prefix sum', code: 'function jumlahBerjalan(arr) {\n  const hasil = [];\n  let total = 0;\n  for (const x of arr) {\n    total += x;\n    hasil.push(total);\n  }\n  return hasil;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
