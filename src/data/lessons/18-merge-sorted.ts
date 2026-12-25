import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  '`a` dan `b` sudah urut naik. Kembalikan array baru berisi semua angka keduanya, tetap urut naik. Salah satunya boleh kosong, dan angka kembar ikut semua.';

// `a` and `b` side by side, so j = 0 sits at index 4.
const both = [2, 5, 9, '|', 1, 6];

const mergeTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { a: '[2, 5, 9]', b: '[1, 6]', i: 0, j: 0, hasil: '[]' }, array: both, pointers: { i: 0, j: 4 }, note: 'Di kiri `|` adalah `a`, di kanannya `b`.' },
  { stepLabel: 'ambil 1', variables: { a: '[2, 5, 9]', b: '[1, 6]', i: 0, j: 1, hasil: '[1]' }, array: both, pointers: { i: 0, j: 5 }, note: '`2 <= 1` salah, jadi ambil `1` dari `b`.' },
  { stepLabel: 'ambil 2', variables: { a: '[2, 5, 9]', b: '[1, 6]', i: 1, j: 1, hasil: '[1, 2]' }, array: both, pointers: { i: 1, j: 5 }, note: '`2 <= 6`, ambil dari `a`.' },
  { stepLabel: 'ambil 5', variables: { a: '[2, 5, 9]', b: '[1, 6]', i: 2, j: 1, hasil: '[1, 2, 5]' }, array: both, pointers: { i: 2, j: 5 }, note: '`5 <= 6`, ambil dari `a` lagi.' },
  { stepLabel: 'ambil 6', variables: { a: '[2, 5, 9]', b: '[1, 6]', i: 2, j: 2, hasil: '[1, 2, 5, 6]' }, array: both, pointers: { i: 2 }, note: '`9 <= 6` salah, ambil `6`. `b` habis.' },
  { stepLabel: 'sisa', variables: { a: '[2, 5, 9]', b: '[1, 6]', i: 2, j: 2, hasil: '[1, 2, 5, 6]' }, array: both, pointers: { i: 2 }, note: 'Sisa `a` ditempel: yang dikembalikan `[1, 2, 5, 6, 9]`.' },
];

// Same run, but the single loop also takes the leftover itself.
const loopTrace: TraceFrame[] = [
  ...mergeTrace.slice(0, 5),
  { stepLabel: 'ambil 9', variables: { a: '[2, 5, 9]', b: '[1, 6]', i: 3, j: 2, hasil: '[1, 2, 5, 6, 9]' }, array: both, note: '`b` sudah habis, jadi `9` diambil dari `a`.' },
];

const insertTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { a: '[2, 5, 9]', b: '[1, 6]', x: '-', posisi: '-', hasil: '[2, 5, 9]' }, array: [2, 5, 9], note: '`hasil` dimulai sebagai salinan `a`.' },
  { stepLabel: 'cari tempat 1', variables: { a: '[2, 5, 9]', b: '[1, 6]', x: 1, posisi: 0, hasil: '[2, 5, 9]' }, array: [2, 5, 9], pointers: { posisi: 0 }, note: 'Mundur selama angka di kiri lebih besar dari `1`.' },
  { stepLabel: 'sisip 1', variables: { a: '[2, 5, 9]', b: '[1, 6]', x: 1, posisi: 0, hasil: '[1, 2, 5, 9]' }, array: [1, 2, 5, 9], pointers: { posisi: 0 }, note: '`1` masuk di indeks `0`.' },
  { stepLabel: 'cari tempat 6', variables: { a: '[2, 5, 9]', b: '[1, 6]', x: 6, posisi: 3, hasil: '[1, 2, 5, 9]' }, array: [1, 2, 5, 9], pointers: { posisi: 3 }, note: '`9 > 6`, mundur sekali. `5` tidak lebih besar, berhenti.' },
  { stepLabel: 'sisip 6', variables: { a: '[2, 5, 9]', b: '[1, 6]', x: 6, posisi: 3, hasil: '[1, 2, 5, 6, 9]' }, array: [1, 2, 5, 6, 9], pointers: { posisi: 3 }, note: '`6` masuk di indeks `3`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'merge-sorted',
  fnName: 'gabungUrut',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function gabungUrut(a, b) {
  const hasil = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= {{0}}) {
      hasil.push(a[i]);
      i++;
    } else {
      hasil.push({{1}});
      j++;
    }
  }
  return hasil.concat(a.slice(i), b.slice({{2}}));
}`),
      blanks: [
        slot('`a[i]` dibandingkan dengan siapa?', 'b[j]', {
          'b[i]': '`b` punya penunjuk sendiri, yaitu `j`.',
          j: '`j` adalah indeks, bukan nilai di `b`.',
        }),
        slot('Cabang `else`: angka mana yang lebih kecil?', 'b[j]', {
          'a[i]': 'Di cabang ini `a[i]` justru lebih besar.',
          j: 'Yang dimasukkan nilainya, bukan indeksnya.',
        }),
        slot('Sisa `b` dimulai dari indeks mana?', 'j', {
          i: '`i` adalah penunjuk milik `a`.',
          '0': 'Angka `b` yang sudah diambil ikut masuk lagi.',
        }),
      ],
      trace: mergeTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function gabungUrut(a, b) {
  const hasil = [];
  let i = 0;
  let j = 0;
  {{0}} (i < a.length {{1}} j < b.length) {
    if (a[i] <= b[j]) {
      hasil.{{2}}(a[i]);
      i++;
    } {{3}} {
      hasil.push(b[j]);
      j++;
    }
  }
  return hasil.concat(a.slice(i), b.slice(j));
}`),
      blanks: [
        slot('Keyword untuk mengulang selama kondisinya benar?', 'while', {
          if: '`if` hanya jalan sekali.',
          for: '`for` butuh tiga bagian di dalam kurung.',
          switch: '`switch` memilih cabang, bukan mengulang.',
        }),
        slot('Kedua array harus masih punya angka. Dua syaratnya digabung dengan?', '&&', {
          '||': 'Saat satu array habis, loop tetap jalan dan `undefined` ikut dibandingkan, bahkan bisa tanpa henti.',
          '!==': 'Itu membandingkan dua hasil, bukan menuntut keduanya benar.',
          '??': '`??` di sini hanya memakai sisi kiri, `j` bisa keluar dari `b`.',
        }),
        slot('Method untuk menambah di belakang array?', 'push', {
          unshift: '`unshift` menaruh di depan, urutannya jadi terbalik.',
          add: '`add` milik `Set`.',
          concat: '`concat` membuat array baru, `hasil` tidak berubah.',
        }),
        slot('Keyword untuk cabang saat syaratnya salah?', 'else', {
          while: 'Itu memulai loop baru, bukan cabang kebalikan.',
          if: '`if` butuh kondisi di dalam kurung.',
          catch: '`catch` menangkap error.',
        }),
      ],
      trace: mergeTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function gabungUrut(a, b) {
  const hasil = [];
  let i = 0;
  let j = 0;
  while ({{0}}) {
    if ({{1}}) {
      {{2}};
      i++;
    } else {
      hasil.push(b[j]);
      {{3}};
    }
  }
  return hasil.concat({{4}});
}`),
      blanks: [
        slot('Sampai kapan membandingkan?', 'i < a.length && j < b.length', {
          'i < a.length || j < b.length': 'Saat satu habis, `undefined` ikut dibandingkan.',
          'i < a.length': '`j` bisa keluar dari `b`, lalu `undefined` diambil.',
          'i <= a.length && j <= b.length': 'Terlalu jauh satu langkah, ada `undefined` yang masuk.',
        }),
        slot('Kapan angka dari `a` yang diambil?', 'a[i] <= b[j]', {
          'a[i] >= b[j]': 'Yang lebih besar diambil dulu, urutannya rusak.',
          'i <= j': 'Membandingkan indeks, bukan nilainya.',
          'a[i] <= b[i]': '`b` dibaca dengan `j`.',
        }),
        slot('Masukkan angka dari `a`.', 'hasil.push(a[i])', {
          'hasil.push(i)': 'Yang masuk indeksnya, bukan nilainya.',
          'hasil.push(b[j])': 'Di cabang ini `a[i]` yang lebih kecil atau sama.',
          'hasil.unshift(a[i])': '`unshift` menaruh di depan, urutannya terbalik.',
        }),
        slot('Angka `b` sudah diambil. Apa yang maju?', 'j++', {
          'i++': '`a[i]` belum diambil, jangan dilewati.',
          'j--': 'Mundur ke indeks yang tidak ada.',
          'j + 1': 'Menghitung saja, `j` tidak berubah.',
        }),
        slot('Apa yang masih belum masuk ke `hasil`?', 'a.slice(i), b.slice(j)', {
          'a.slice(i)': 'Sisa `b` hilang saat `a` habis lebih dulu.',
          'a, b': 'Semua angka masuk lagi, termasuk yang sudah diambil.',
          'b.slice(j), a.slice(j)': 'Sisa `a` harus dipotong dari `i`, bukan `j`.',
        }),
      ],
      trace: mergeTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function gabungUrut(a, b) {
  const hasil = [];
  let i = 0;
  let j = 0;
  {{0}} {
    {{1}} {
      {{2}};
      i++;
    } else {
      {{3}};
      j++;
    }
  }
  {{4}};
}`),
      blanks: [
        slot('Baris loop selama dua array masih punya angka.', 'while (i < a.length && j < b.length)', {
          'while (i < a.length || j < b.length)': 'Saat satu habis, `undefined` ikut dibandingkan.',
          'if (i < a.length && j < b.length)': 'Hanya mengambil satu angka.',
          'while (i < a.length)': '`j` bisa keluar dari `b`.',
        }),
        slot('Baris yang memilih angka dari `a`.', 'if (a[i] <= b[j])', {
          'if (a[i] >= b[j])': 'Yang lebih besar diambil dulu.',
          'if (i <= j)': 'Membandingkan indeks, bukan nilai.',
          'if (a[j] <= b[i])': 'Penunjuknya tertukar: `a` pakai `i`.',
        }),
        slot('Baris yang memasukkan angka dari `a`.', 'hasil.push(a[i])', {
          'hasil.push(i)': 'Yang masuk indeksnya.',
          'hasil.push(a[j])': '`j` adalah penunjuk milik `b`.',
          'hasil.unshift(a[i])': 'Ditaruh di depan, urutan terbalik.',
        }),
        slot('Baris yang memasukkan angka dari `b`.', 'hasil.push(b[j])', {
          'hasil.push(j)': 'Yang masuk indeksnya.',
          'hasil.push(b[i])': '`i` adalah penunjuk milik `a`.',
          'hasil.push(a[i])': 'Di cabang ini `a[i]` lebih besar.',
        }),
        slot('Baris terakhir: tempel sisanya.', 'return hasil.concat(a.slice(i), b.slice(j))', {
          'return hasil': 'Sisa dari array yang belum habis hilang.',
          'return hasil.concat(a, b)': 'Angka yang sudah diambil masuk dua kali.',
          'return hasil.concat(a.slice(i))': 'Sisa `b` hilang.',
        }),
      ],
      trace: mergeTrace,
    },
    prehard: {
      mission,
      headerLine: 'function gabungUrut(a, b) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        chain([
          ['const', 'Siapkan penampung hasil.', { var: 'Hindari `var`.', return: 'Belum ada hasil.', while: 'Siapkan dulu, baru ulang.' }],
          ['hasil', 'Nama penampung.', { a: '`a` sudah dipakai parameter.', b: '`b` sudah dipakai parameter.', i: 'Nama itu biasanya untuk nomor posisi, bukan penampung.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['[]', 'Mulai dari array kosong.', { a: '`a` akan ikut berubah.', '{}': 'Object tidak punya `push`.', '0': 'Hasilnya harus array.' }],
          ';',
          ['let', 'Penunjuk `a` akan maju.', { const: '`const` tidak bisa dinaikkan.', var: 'Hindari `var`.', new: '`new` membuat object.' }],
          ['i', 'Nama penunjuk untuk `a`.', { a: 'Sudah dipakai.', hasil: 'Sudah dipakai.', b: 'Sudah dipakai.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
          ['0', 'Mulai dari indeks berapa?', { '1': 'Angka pertama terlewat.', '-1': 'Indeks `-1` tidak ada.', 'a.length': 'Itu di luar array.' }],
          ';',
          ['let', 'Penunjuk `b` juga akan maju.', { const: '`const` tidak bisa dinaikkan.', var: 'Hindari `var`.', if: 'Tidak ada yang diperiksa di sini.' }],
          ['j', 'Nama penunjuk untuk `b`.', { i: '`i` sudah dipakai untuk `a`.', b: 'Sudah dipakai.', hasil: 'Sudah dipakai.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '-=': 'Belum punya nilai.' }],
          ['0', 'Mulai dari indeks berapa?', { '1': 'Angka pertama terlewat.', i: 'Tulis angkanya, `b` punya awal sendiri.', 'b.length': 'Itu di luar array.' }],
          ';',
          ['while', 'Ulang selama masih bisa membandingkan.', { if: '`if` hanya sekali.', for: 'Kedua penunjuknya sudah dibuat, jadi tidak perlu header `for`.', return: 'Belum selesai.' }],
          '(',
          ['i < a.length', '`a` masih punya angka.', { 'i <= a.length': 'Membaca di luar `a`.', 'i < b.length': '`i` menunjuk `a`.', 'i > a.length': 'Langsung salah.' }],
          ['&&', 'Gabungkan dua syarat.', { '||': 'Cukup satu benar, `undefined` ikut dibandingkan.', '!==': 'Itu membandingkan dua hasil.', '??': 'Hanya sisi kiri yang dipakai.' }],
          ['j < b.length', '`b` masih punya angka.', { 'j <= b.length': 'Membaca di luar `b`.', 'j < a.length': '`j` menunjuk `b`.', 'j > b.length': 'Langsung salah.' }],
          ')', '{',
          ['if', 'Pilih salah satu.', { while: 'Cukup sekali per putaran.', for: 'Tidak perlu loop lagi.', return: 'Belum selesai.' }],
          '(',
          ['a[i]', 'Angka depan `a`.', { i: 'Itu indeks.', a: 'Itu seluruh array.', 'a[j]': '`j` milik `b`.' }],
          ['<=', 'Ambil dari `a` saat…', { '>=': 'Yang besar diambil dulu.', '=': '`=` mengisi nilai.', '&&': '`&&` tidak membandingkan angka.' }],
          ['b[j]', 'Angka depan `b`.', { j: 'Itu indeks.', b: 'Itu seluruh array.', 'b[i]': '`i` milik `a`.' }],
          ')', '{',
          ['hasil.push', 'Tambahkan di belakang.', { 'hasil.unshift': 'Menaruh di depan.', 'hasil.pop': '`pop` membuang elemen.', 'a.push': 'Array masukan jangan diubah.' }],
          '(',
          ['a[i]', 'Yang lebih kecil.', { 'b[j]': 'Di cabang ini `a[i]` yang menang.', i: 'Itu indeks.', a: 'Masukkan satu angka saja.' }],
          ')', ';',
          ['i++', 'Angka `a` sudah dipakai.', { 'j++': '`b[j]` belum diambil.', 'i--': 'Jangan mundur.', 'i + 1': 'Tidak mengubah `i`.' }],
          ';', '}',
          ['else', 'Kalau sebaliknya.', { if: '`if` butuh kondisi.', while: 'Bukan loop.', return: 'Belum selesai.' }],
          '{',
          ['hasil.push', 'Tambahkan di belakang.', { 'hasil.unshift': 'Menaruh di depan.', 'hasil.shift': '`shift` membuang elemen depan.', 'b.push': 'Array masukan jangan diubah.' }],
          '(',
          ['b[j]', 'Yang lebih kecil.', { 'a[i]': 'Di cabang ini `a[i]` lebih besar.', j: 'Itu indeks.', b: 'Masukkan satu angka saja.' }],
          ')', ';',
          ['j++', 'Angka `b` sudah dipakai.', { 'i++': '`a[i]` belum diambil.', 'j--': 'Jangan mundur.', 'j + 1': 'Tidak mengubah `j`.' }],
          ';', '}', '}',
          ['return', 'Satu array sudah habis.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak perlu diperiksa, sisa kosong aman.' }],
          ['hasil.concat', 'Tempel sisanya ke hasil.', { 'hasil.push': '`push` memasukkan array sebagai satu elemen.', 'hasil.slice': '`slice` memotong, tidak menempel.', 'hasil.join': '`join` membuat string.' }],
          '(',
          ['a.slice', 'Ambil sisa `a`.', { 'a.splice': '`splice` mengubah array masukan.', 'a.shift': '`shift` hanya mengambil satu.', 'b.slice': 'Sisa `b` diambil setelah ini.' }],
          '(',
          ['i', 'Sisa `a` mulai dari mana?', { j: '`j` milik `b`.', '0': 'Yang sudah diambil ikut lagi.', 'a.length': 'Hasilnya selalu kosong.' }],
          ')', ',',
          ['b.slice', 'Ambil sisa `b`.', { 'b.splice': '`splice` mengubah array masukan.', 'b.pop': '`pop` hanya mengambil satu.', 'a.slice': 'Sisa `a` sudah diambil.' }],
          '(',
          ['j', 'Sisa `b` mulai dari mana?', { i: '`i` milik `a`.', '0': 'Yang sudah diambil ikut lagi.', 'b.length': 'Hasilnya selalu kosong.' }],
          ')', ')', ';',
        ]),
        's4',
        {
          pointers: 'Kali ini ambil angka terkecil dari depan `a` atau `b` dengan dua penunjuk. Penampungnya diisi apa dulu?',
          insert: 'Kali ini sisipkan angka `b` satu per satu ke tempatnya. `hasil` mulai dengan apa, tanpa mengubah array masukan?',
        },
        '[...a]',
        { '{}': 'Object tidak menyimpan angka berurutan seperti array.', '0': 'Hasilnya harus array.' },
        [
            ';',
            ['for', 'Ambil angka `b` satu per satu.', { if: '`if` hanya jalan sekali.', return: 'Angka `b` belum masuk.', new: '`new` membuat object, bukan mengulang.' }],
            '(',
            ['const', 'Siapkan variabel untuk angka yang sedang disisipkan.', { new: '`new` membuat object.', return: 'Header loop belum selesai.', if: '`if` memeriksa syarat, bukan membuat variabel.' }],
            ['x', 'Nama untuk tiap angka.', { a: '`a` adalah array masukan.', b: '`b` adalah array yang dibaca.', hasil: '`hasil` sudah dipakai untuk penampung.' }],
            ['of', 'Ambil nilainya, bukan nomor indeksnya.', { in: '`in` memberi nomor indeks berupa teks.', '=': '`=` mengisi satu nilai, tidak menelusuri.', ':': '`:` tidak dipakai untuk menelusuri array.' }],
            ['b', 'Angkanya diambil dari mana?', { a: 'Angka `a` sudah ada di `hasil`.', hasil: 'Isinya terus bertambah, loop tidak selesai.', 'b.length': 'Angka tidak bisa ditelusuri.' }],
            ')', '{',
            ['let', 'Tempat sisipan akan digeser.', { const: '`const` tidak bisa digeser.', new: '`new` membuat object.', return: 'Angkanya belum disisipkan.' }],
            ['posisi', 'Nama untuk tempat sisipan.', { x: '`x` sudah dipakai untuk angkanya.', hasil: '`hasil` sudah dipakai untuk penampung.', b: '`b` sudah dipakai parameter.' }],
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '<=': '`<=` membandingkan.' }],
            ['hasil.length', 'Cari tempat mulai dari paling belakang.', { '0': 'Tidak bisa mundur lagi, `x` selalu di depan.', 'hasil.length - 1': 'Angka terbesar tidak bisa ditaruh paling belakang.', 'a.length': '`hasil` sudah bisa lebih panjang dari `a`.' }],
            ';',
            ['while', 'Mundur terus selama belum ketemu tempatnya.', { if: '`if` hanya mundur sekali.', return: 'Angkanya belum disisipkan.', const: 'Tidak perlu variabel baru.' }],
            '(',
            ['posisi', 'Syarat pertama: apa yang belum boleh habis?', { hasil: 'Yang dijaga adalah tempatnya.', x: 'Yang dijaga tempatnya, bukan angkanya.', b: 'Itu seluruh array.' }],
            ['>', 'Masih ada angka di kiri kalau tempatnya…', { '<': 'Tidak pernah benar, tidak bisa mundur.', '===': 'Salah di awal, jadi tidak mundur.', '=': '`=` mengisi nilai.' }],
            ['0', 'Batas paling kiri?', { '1': 'Angka paling depan tidak pernah dilewati.', 'hasil.length': 'Tidak pernah benar, tidak bisa mundur.', 'b.length': 'Panjang `b` bukan batas tempat.' }],
            ['&&', 'Gabungkan dengan syarat kedua.', { '||': 'Cukup satu benar, jadi mundur terus sampai depan.', '!==': 'Itu membandingkan dua hasil.', '??': 'Hanya syarat di kiri yang dipakai.' }],
            ['hasil[posisi - 1]', 'Angka mana yang dibandingkan?', { 'hasil[posisi]': 'Di awal belum ada isinya.', 'posisi - 1': 'Itu nomor tempat, bukan angkanya.', 'b[posisi - 1]': 'Yang digeser lewati adalah isi `hasil`.' }],
            ['>', 'Mundur selama angka di kiri…', { '<': 'Arahnya terbalik.', '===': 'Hanya melewati angka yang sama.', '!==': 'Angka yang lebih kecil ikut dilewati.' }],
            ['x', 'Dibandingkan dengan apa?', { '0': 'Yang dicari tempat angka ini, bukan tempat `0`.', posisi: 'Itu nomor tempat.', b: 'Itu seluruh array.' }],
            ')',
            ['posisi', 'Apa yang digeser?', { hasil: '`hasil` itu `const`.', x: '`x` itu `const`.', b: 'Array masukan jangan diubah.' }],
            ['--', 'Geser ke kiri.', { '++': 'Malah maju ke kanan.', '-': '`-` saja tidak mengubah nilai.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
            ';',
            ['hasil.splice', 'Tempatnya ketemu. Sisipkan.', { 'hasil.push': '`push` selalu menaruh di belakang.', 'hasil.slice': '`slice` hanya menyalin.', 'a.splice': 'Array masukan jangan diubah.' }],
            '(',
            ['posisi', 'Sisipkan di mana?', { x: 'Itu angkanya, bukan tempatnya.', '0': 'Selalu di paling depan.', 'hasil.length': 'Selalu di paling belakang.' }],
            ',',
            ['0', 'Berapa angka lama yang dibuang?', { '1': 'Satu angka lama hilang.', x: 'Angka yang terbuang sebanyak nilai `x`.', posisi: 'Angka yang terbuang sebanyak nomor tempat.' }],
            ',',
            ['x', 'Apa yang dimasukkan?', { b: 'Yang masuk seluruh array.', posisi: 'Itu nomor tempat.', '[x]': 'Yang masuk array, bukan angka.' }],
            ')', ';', '}',
            ['return', 'Semua angka `b` sudah masuk.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
            ['hasil', 'Apa jawabannya?', { a: '`a` tidak berisi angka `b`.', b: '`b` tidak berisi angka `a`.', 'hasil.length': 'Itu banyaknya angka, bukan array.' }],
            ';',
        ],
      ),
      pool: [],
      traceByBranch: { pointers: mergeTrace, insert: insertTrace },
    },
    hard: {
      mission,
      starterCode: 'function gabungUrut(a, b) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Karena keduanya sudah urut, angka terkecil yang tersisa pasti ada di depan `a` atau di depan `b`.',
        'hasil = [], i = 0, j = 0\nselama a dan b masih punya angka:\n  jika a[i] <= b[j]: ambil a[i], i naik\n  selain itu: ambil b[j], j naik\ntempel sisa a dan sisa b\nkembalikan hasil',
      ],
      tests: [
        { label: '[2, 5, 9] dan [1, 6]', args: [[2, 5, 9], [1, 6]], expected: [1, 2, 5, 6, 9] },
        { label: '[1, 3] dan [2, 4, 8]', args: [[1, 3], [2, 4, 8]], expected: [1, 2, 3, 4, 8] },
        { label: 'Angka kembar: [4, 4] dan [4, 7]', args: [[4, 4], [4, 7]], expected: [4, 4, 4, 7], isEdgeCase: true },
        { label: '`a` kosong', args: [[], [3, 5]], expected: [3, 5], isEdgeCase: true },
        { label: '`b` kosong', args: [[8], []], expected: [8], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[-7, 0, 12] dan [-3, -1]', args: [[-7, 0, 12], [-3, -1]], expected: [-7, -3, -1, 0, 12] },
        { label: '[20, 30] dan [1, 2, 10]', args: [[20, 30], [1, 2, 10]], expected: [1, 2, 10, 20, 30] },
      ],
      approaches: [
        { id: 'sort', label: 'Gabung lalu sort', complexity: 'O(n log n)', pattern: /\.sort\s*\(/, note: 'Benar, tetapi tidak memanfaatkan bahwa keduanya sudah urut.' },
        { id: 'insert', label: 'Sisipkan satu-satu', complexity: 'O(n·m)', pattern: /\.splice\s*\(/ },
        { id: 'pointers', label: 'Two pointers', complexity: 'O(n + m)', pattern: /\b(while|for)\b/ },
      ],
      bestPracticeRules: [
        noVar,
        { id: 'sort-default', pattern: /\.sort\s*\(\s*\)/, message: '`sort()` tanpa pembanding mengurutkan sebagai teks. Pakai `(x, y) => x - y`.', severity: 'bug' },
      ],
      samples: [
        {
          name: 'Two pointers',
          code: 'function gabungUrut(a, b) {\n  const hasil = [];\n  let i = 0;\n  let j = 0;\n  while (i < a.length && j < b.length) {\n    if (a[i] <= b[j]) {\n      hasil.push(a[i]);\n      i++;\n    } else {\n      hasil.push(b[j]);\n      j++;\n    }\n  }\n  return hasil.concat(a.slice(i), b.slice(j));\n}',
          expectPass: true,
        },
        { name: 'Sort', code: 'function gabungUrut(a, b) {\n  return [...a, ...b].sort((x, y) => x - y);\n}', expectPass: true },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function gabungUrut(a, b) {
  const hasil = [];
  let i = 0;
  let j = 0;
  for (let k = 0; k < a.length {{0}} b.length; k++) {
    if (j {{1}} b.length {{2}} a[i] <= b[j]) {
      hasil.push(a[i++]);
    } {{3}} {
      hasil.push(b[j++]);
    }
  }
  return hasil;
}`),
      blanks: [
        slot('Berapa banyak angka yang harus masuk seluruhnya?', '+', {
          '-': 'Selisih panjang terlalu sedikit putaran.',
          '*': 'Itu hasil kali, bukan total angka.',
          '&&': '`&&` tidak menjumlahkan: hasilnya hanya salah satu panjang, jadi putarannya kurang.',
        }),
        slot('Perbandingan apa yang berarti `b` sudah habis?', '>=', {
          '>': '`j === b.length` sudah habis, tetapi lolos dari pemeriksaan.',
          '<': '`b` masih ada, tetapi `a` yang diambil.',
          '<=': 'Selalu benar, angka `b` tidak pernah diambil.',
        }),
        slot('Kapan boleh mengambil dari `a`: salah satu atau keduanya?', '||', {
          '&&': 'Saat `b` habis, `a[i] <= undefined` salah, jadi `a` tak terambil.',
          '===': 'Membandingkan dua hasil, maknanya lain.',
          ',': 'Koma hanya memakai kondisi kanan, `j >= b.length` diabaikan.',
        }),
        slot('Keyword untuk mengambil dari `b` kalau syaratnya salah?', 'else', {
          if: '`if` butuh kondisi di dalam kurung.',
          while: 'Itu memulai loop baru.',
          for: '`for` butuh tiga bagian.',
        }),
      ],
      trace: loopTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function gabungUrut(a, b) {
  const hasil = [];
  let i = 0;
  let j = 0;
  for (let k = 0; {{0}}; k++) {
    if ({{1}}) {
      {{2}};
    } else {
      {{3}};
    }
  }
  return {{4}};
}`),
      blanks: [
        slot('Loop jalan sekali untuk setiap angka.', 'k < a.length + b.length', {
          'k < a.length': 'Angka sebanyak `b.length` tertinggal.',
          'k <= a.length + b.length': 'Satu putaran lebih, `undefined` ikut masuk.',
          'k < Math.max(a.length, b.length)': 'Hanya sepanjang array terpanjang, sisanya hilang.',
        }),
        slot('Kapan angka `a` yang diambil, termasuk saat `b` habis?', 'j >= b.length || a[i] <= b[j]', {
          'a[i] <= b[j]': 'Saat `b` habis, hasilnya salah dan `undefined` diambil.',
          'i >= a.length || a[i] <= b[j]': 'Saat `a` habis, malah mengambil dari `a`.',
          'j > b.length || a[i] <= b[j]': '`j === b.length` sudah berarti `b` habis.',
        }),
        slot('Masukkan angka `a` lalu majukan penunjuknya.', 'hasil.push(a[i++])', {
          'hasil.push(a[++i])': '`++i` maju dulu, angka sekarang terlewat.',
          'hasil.push(a[i])': '`i` tidak pernah maju, angka yang sama diambil terus.',
          'hasil.push(a[k])': '`k` menghitung posisi hasil, bukan posisi di `a`.',
        }),
        slot('Masukkan angka `b` lalu majukan penunjuknya.', 'hasil.push(b[j++])', {
          'hasil.push(b[++j])': 'Angka sekarang terlewat.',
          'hasil.push(b[j])': '`j` tidak pernah maju.',
          'hasil.push(b[k])': '`k` bukan penunjuk `b`.',
        }),
        slot('Setelah loop, apa yang dikembalikan?', 'hasil', {
          'hasil.concat(a)': 'Semua angka sudah masuk, angka `a` jadi dobel.',
          'a.concat(b)': 'Hanya disambung, tidak terurut.',
          'hasil.reverse()': 'Urutannya jadi turun.',
        }),
      ],
      trace: loopTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function gabungUrut(a, b) {
  {{0}};
  for (const x of b) {
    {{1}};
    {{2}} posisi--;
    {{3}};
  }
  return hasil;
}`),
      blanks: [
        slot('Baris awal: `hasil` berisi semua angka `a`.', 'const hasil = [...a]', {
          'const hasil = []': 'Angka dari `a` tidak pernah masuk.',
          'const hasil = [a]': 'Array `a` jadi satu elemen di dalam array.',
          'const hasil = [...b]': 'Angka `b` masuk dua kali, `a` hilang.',
        }),
        slot('Baris tempat awal mencari: paling belakang.', 'let posisi = hasil.length', {
          'let posisi = 0': 'Loop mundur langsung berhenti, `x` selalu di depan.',
          'const posisi = hasil.length': '`const` tidak bisa dikurangi.',
          'let posisi = hasil.length - 1': '`x` terbesar tidak bisa ditaruh paling belakang.',
        }),
        slot('Baris yang mundur selama angka di kiri lebih besar.', 'while (posisi > 0 && hasil[posisi - 1] > x)', {
          'if (posisi > 0 && hasil[posisi - 1] > x)': 'Hanya mundur sekali.',
          'while (posisi > 0 && hasil[posisi - 1] < x)': 'Arah pembandingnya terbalik.',
          'while (posisi > 0 && hasil[posisi] > x)': 'Di awal, `hasil[posisi]` belum ada isinya, jadi loop langsung berhenti.',
        }),
        slot('Baris yang menyisipkan `x` tanpa membuang apa pun.', 'hasil.splice(posisi, 0, x)', {
          'hasil.splice(posisi, 1, x)': 'Angka di `posisi` terbuang.',
          'hasil.push(x)': 'Selalu di belakang, urutan rusak.',
          'hasil[posisi] = x': 'Menimpa angka yang sudah ada.',
        }),
      ],
      trace: insertTrace,
    }],
  },
  practice: {
    read: {
      args: [[2, 5, 9], [1, 6]],
      predict: { answer: [1, 2, 5, 6, 9], wrong: [[1, 2, 5, 6], [2, 5, 9, 1, 6]] },
      purpose: slot('`i` dipakai untuk menyimpan apa?', 'Posisi angka `a` berikutnya yang belum diambil', {
        'Angka terkecil di `a`': '`i` menyimpan posisi. Angkanya dibaca lewat `a[i]`.',
        'Banyaknya angka di `hasil`': '`i` hanya naik saat angka diambil dari `a`, angka dari `b` tidak dihitung.',
      }),
      frameLines: [[2, 3, 4], [5, 6, 9, 10, 11], [5, 6, 7, 8], [5, 6, 7, 8], [5, 6, 9, 10, 11], [5, 14]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 4,
        option: 'return hasil.concat(a.slice(i))',
        inputs: [
          { args: [[2, 4], [1, 3]], got: [1, 2, 3, 4], expected: [1, 2, 3, 4] },
          { args: [[1, 3], [2, 4]], got: [1, 2, 3], expected: [1, 2, 3, 4] },
          { args: [[1, 4], [2, 3]], got: [1, 2, 3, 4], expected: [1, 2, 3, 4] },
        ],
      },
      {
        tier: 'challenge',
        blank: 0,
        option: 'if (i < a.length && j < b.length)',
        inputs: [
          { args: [[1, 2], [3]], got: [1, 2, 3], expected: [1, 2, 3] },
          { args: [[2, 4], [1]], got: [1, 2, 4], expected: [1, 2, 4] },
          { args: [[1, 3], [2]], got: [1, 3, 2], expected: [1, 2, 3] },
        ],
      },
    ],
    change: [
      {
        request: 'Kedua array sekarang urut dari besar ke kecil, dan hasilnya juga begitu. Contoh: `[9, 4]` dan `[6]` → `[9, 6, 4]`.',
        tests: [
          { args: [[9, 5, 2], [6, 1]], expected: [9, 6, 5, 2, 1] },
          { args: [[8, 3], [7, 7, 4]], expected: [8, 7, 7, 4, 3] },
          { args: [[1], [10, 2]], expected: [10, 2, 1] },
          { args: [[], [4, 2]], expected: [4, 2] },
        ],
        edits: [
          {
            line: 6,
            answer: 'if (a[i] >= b[j]) {',
            wrongHints: {
              'if (b[j] >= a[i]) {': 'Artinya sama dengan `a[i] <= b[j]`: yang diambil tetap yang lebih kecil.',
              'if (a[j] >= b[i]) {': 'Penunjuknya tertukar: `a` dibaca dengan `i`, `b` dengan `j`.',
            },
          },
        ],
        lineHints: {
          3: 'Angka terbesar sekarang ada di depan, jadi `a` tetap dibaca mulai posisi `0`.',
          5: 'Syarat ini hanya memeriksa apakah angka masih ada. Urutannya tidak berpengaruh.',
          7: 'Angka yang terpilih tetap ditaruh di belakang `hasil`.',
        },
        alsoOk: {
          14: 'Bisa juga di sini, tapi dengan `sort` perulangan di atasnya jadi tidak berguna.',
        },
        missed: 'Coba `[9, 4]` dan `[6]`. Apakah hasilnya sudah dari besar ke kecil?',
        why: 'Di depan sekarang ada angka terbesar, jadi yang diambil harus yang lebih besar. Sisanya sudah urut turun dan tinggal ditempel.',
      },
      {
        request: 'Kedua array masih urut naik, tetapi hasilnya sekarang diminta urut dari besar ke kecil. Contoh: `[1, 4]` dan `[2]` → `[4, 2, 1]`.',
        tests: [
          { args: [[1, 4], [2]], expected: [4, 2, 1] },
          { args: [[2, 5, 11], [1, 6]], expected: [11, 6, 5, 2, 1] },
          { args: [[], [3, 8]], expected: [8, 3] },
          { args: [[7, 7], [7, 9]], expected: [9, 7, 7, 7] },
        ],
        edits: [
          {
            line: 14,
            answer: 'return hasil.concat(a.slice(i), b.slice(j)).reverse();',
            wrongHints: {
              'return hasil.reverse().concat(a.slice(i), b.slice(j));': 'Sisanya ditempel sesudah dibalik, jadi angka terbesar ada di belakang.',
              'return hasil.concat(a.slice(i).reverse(), b.slice(j).reverse());': 'Hanya sisanya yang dibalik. Isi `hasil` tetap urut naik.',
            },
          },
        ],
        lineHints: {
          2: '`hasil` tetap dimulai kosong.',
          6: 'Angka terbesar ada di ujung belakang. Membalik pembanding saja tidak cukup.',
        },
        alsoOk: {
          7: 'Bisa juga di sini, tapi baris 10 dan baris `return` juga harus ikut diganti.',
          10: 'Bisa juga di sini, tapi baris 7 dan baris `return` juga harus ikut diganti.',
        },
        missed: 'Coba `[1, 4]` dan `[2]`. Angka terbesar harus ada di paling depan.',
        why: 'Gabungkan seperti biasa, lalu balik seluruh hasilnya. `reverse` dipasang sesudah sisanya ditempel.',
      },
    ],
  },
  siblings: [
    {
      id: 'intersection-two',
      title: 'Angka yang Ada di Keduanya',
      fnName: 'irisan',
      leetcode: { number: 350, slug: 'intersection-of-two-arrays-ii' },
      mission: '`a` dan `b` sudah urut naik. Kembalikan angka yang ada di keduanya, urut naik. Angka kembar muncul sebanyak jumlah yang paling sedikit di antara `a` dan `b`.',
      starterCode: 'function irisan(a, b) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Dua penunjuk lagi. Karena sudah urut, angka depan yang lebih kecil tidak mungkin punya pasangan di array lain, jadi lewati saja.',
        'i = 0, j = 0\nselama keduanya belum habis:\n  jika a[i] < b[j]: i naik\n  jika a[i] > b[j]: j naik\n  jika sama: ambil, i dan j naik\nkembalikan hasil',
      ],
      tests: [
        { label: '[1, 3, 5, 7] dan [3, 4, 7]', args: [[1, 3, 5, 7], [3, 4, 7]], expected: [3, 7] },
        { label: '[2, 2, 2, 6] dan [2, 2, 9]', args: [[2, 2, 2, 6], [2, 2, 9]], expected: [2, 2] },
        { label: 'Tidak ada yang sama', args: [[1, 2], [3, 4]], expected: [], isEdgeCase: true },
        { label: '`a` kosong', args: [[], [1]], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[4] dan [2]', args: [[4], [2]], expected: [] },
        { label: '[5] dan [5, 5, 5]', args: [[5], [5, 5, 5]], expected: [5] },
        { label: '[-4, -1, 8, 10] dan [-1, 10]', args: [[-4, -1, 8, 10], [-1, 10]], expected: [-1, 10] },
      ],
      approaches: [
        { id: 'pointers', label: 'Two pointers', complexity: 'O(n + m)', pattern: /\bwhile\b/ },
        { id: 'map', label: 'Hitung frekuensi', complexity: 'O(n + m)', pattern: /new\s+Map\b|\{\s*\}/ },
        { id: 'search', label: 'Cari satu-satu', complexity: 'O(n·m)', pattern: /\.(indexOf|includes|filter)\s*\(|\bfor\b/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Two pointers', code: 'function irisan(a, b) {\n  const hasil = [];\n  let i = 0;\n  let j = 0;\n  while (i < a.length && j < b.length) {\n    if (a[i] < b[j]) i++;\n    else if (a[i] > b[j]) j++;\n    else {\n      hasil.push(a[i]);\n      i++;\n      j++;\n    }\n  }\n  return hasil;\n}', expectPass: true },
      ],
    },
    {
      id: 'sorted-squares',
      title: 'Kuadrat yang Terurut',
      fnName: 'kuadratUrut',
      leetcode: { number: 977, slug: 'squares-of-a-sorted-array' },
      mission: '`arr` sudah urut naik dan boleh berisi angka negatif. Kembalikan kuadrat tiap angkanya, urut naik.',
      starterCode: 'function kuadratUrut(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Kuadrat terbesar selalu datang dari salah satu ujung. Bandingkan kedua ujung, lalu isi hasil dari belakang.',
        'kiri = 0, kanan = akhir\nuntuk posisi dari akhir ke awal:\n  bandingkan kuadrat di kiri dan kanan\n  taruh yang lebih besar di posisi, geser penunjuknya\nkembalikan hasil',
      ],
      tests: [
        { label: '[-5, -2, 1, 3]', args: [[-5, -2, 1, 3]], expected: [1, 4, 9, 25] },
        { label: '[2, 4, 11]', args: [[2, 4, 11]], expected: [4, 16, 121] },
        { label: 'Semua negatif: [-9, -6, -1]', args: [[-9, -6, -1]], expected: [1, 36, 81], isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[-3, 0, 3]', args: [[-3, 0, 3]], expected: [0, 9, 9] },
        { label: '[-1, 2, 10]', args: [[-1, 2, 10]], expected: [1, 4, 100] },
      ],
      approaches: [
        { id: 'sort', label: 'Kuadratkan lalu sort', complexity: 'O(n log n)', pattern: /\.sort\s*\(/ },
        { id: 'pointers', label: 'Two pointers', complexity: 'O(n)', pattern: /\b(for|while)\b/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Two pointers', code: 'function kuadratUrut(arr) {\n  const hasil = new Array(arr.length);\n  let kiri = 0;\n  let kanan = arr.length - 1;\n  for (let posisi = arr.length - 1; posisi >= 0; posisi--) {\n    if (Math.abs(arr[kiri]) > Math.abs(arr[kanan])) {\n      hasil[posisi] = arr[kiri] ** 2;\n      kiri++;\n    } else {\n      hasil[posisi] = arr[kanan] ** 2;\n      kanan--;\n    }\n  }\n  return hasil;\n}', expectPass: true },
        { name: 'Sort', code: 'function kuadratUrut(arr) {\n  return arr.map((x) => x * x).sort((x, y) => x - y);\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
