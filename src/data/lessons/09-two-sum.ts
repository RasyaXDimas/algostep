import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  'Cari dua angka di `arr` yang jumlahnya `target`, lalu kembalikan indeks keduanya, yang kiri lebih dulu. Paling banyak ada satu pasangan yang cocok. Jika tidak ada, kembalikan `[]`.';

const mapTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { target: 9, butuh: '-', posisi: '{}' }, array: [4, 1, 5, 7], note: '`posisi` masih kosong: belum ada angka yang lewat.' },
  { stepLabel: 'i = 0', variables: { target: 9, butuh: 5, posisi: '{4: 0}' }, array: [4, 1, 5, 7], pointers: { i: 0 }, note: '`9 - 4 = 5` belum pernah lewat. Catat `4` ada di indeks `0`.' },
  { stepLabel: 'i = 1', variables: { target: 9, butuh: 8, posisi: '{4: 0, 1: 1}' }, array: [4, 1, 5, 7], pointers: { i: 1 }, note: '`9 - 1 = 8` belum pernah lewat. Catat `1` ada di indeks `1`.' },
  { stepLabel: 'i = 2', variables: { target: 9, butuh: 4, posisi: '{4: 0, 1: 1}' }, array: [4, 1, 5, 7], pointers: { pasangan: 0, i: 2 }, note: '`9 - 5 = 4` sudah tercatat di indeks `0`. Hasil: `[0, 2]`.' },
];

const pairTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { target: 9, i: 0, j: 1, jumlah: 5 }, array: [4, 1, 7, 5], pointers: { i: 0, j: 1 }, note: '`jumlah` adalah `4 + 1 = 5`, bukan `9`. Geser `j`.' },
  { stepLabel: 'j = 2', variables: { target: 9, i: 0, j: 2, jumlah: 11 }, array: [4, 1, 7, 5], pointers: { i: 0, j: 2 }, note: '`4 + 7 = 11`, terlalu besar. Geser `j` lagi.' },
  { stepLabel: 'j = 3', variables: { target: 9, i: 0, j: 3, jumlah: 9 }, array: [4, 1, 7, 5], pointers: { i: 0, j: 3 }, note: '`4 + 5 = 9`, ketemu. Hasil: `[0, 3]`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'two-sum',
  fnName: 'duaAngka',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function duaAngka(arr, target) {
  const posisi = new Map();
  for (let i = {{0}}; i < arr.length; i++) {
    const butuh = {{1}} - arr[i];
    if (posisi.has(butuh)) {
      return [posisi.get(butuh), i];
    }
    posisi.set(arr[i], {{2}});
  }
  return [];
}`),
      blanks: [
        slot('Mulai dari indeks berapa?', '0', {
          '1': 'Mulai dari `1` melewatkan elemen pertama.',
          'arr.length': 'Loop langsung berhenti karena `i < arr.length` sudah salah.',
        }),
        slot('Pasangan `arr[i]` didapat dengan mengurangi apa?', 'target', {
          i: '`i` adalah indeks, bukan jumlah yang dicari.',
          'arr.length': 'Panjang array tidak berhubungan dengan jumlah yang dicari.',
        }),
        slot('Apa yang perlu diingat tentang `arr[i]`?', 'i', {
          'arr[i]': 'Nilainya sudah menjadi kunci. Yang diminta hasil adalah indeksnya.',
          butuh: '`butuh` adalah pasangannya, bukan posisi angka ini.',
        }),
      ],
      trace: mapTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function duaAngka(arr, target) {
  const posisi = new {{0}}();
  for (let i = 0; i < arr.length; i++) {
    const butuh = {{1}};
    if ({{2}}) {
      return [posisi.get(butuh), i];
    }
    posisi.{{3}}(arr[i], i);
  }
  return [];
}`),
      blanks: [
        slot('Butuh struktur yang menyimpan pasangan angka → indeks.', 'Map', {
          Set: '`Set` hanya menyimpan nilai, indeksnya tidak ikut tersimpan.',
          Array: 'Array tidak punya `has` dan `get`.',
          String: 'String tidak bisa menyimpan pasangan kunci dan nilai.',
        }),
        slot('Angka apa yang melengkapi `arr[i]`?', 'target - arr[i]', {
          'target + arr[i]': 'Penjumlahan menjauh dari target. Yang dicari sisanya.',
          'arr[i] - target': 'Terbalik: tandanya jadi negatif dari yang dicari.',
          'target - i': '`i` adalah indeks. Kurangi dengan nilainya.',
        }),
        slot('Kapan pasangannya sudah pernah lewat?', 'posisi.has(butuh)', {
          'posisi.has(arr[i])': 'Itu memeriksa angka yang sama, bukan pasangannya.',
          '!posisi.has(butuh)': 'Terbalik: ini benar saat pasangan belum ada.',
          'posisi.get(butuh)': 'Pasangan di indeks `0` dianggap salah karena `0` bernilai falsy. Gunakan `has`.',
        }),
        slot('Method untuk menyimpan pasangan kunci dan nilai?', 'set', {
          add: '`add` milik `Set`.',
          push: '`push` milik array.',
          get: '`get` membaca, bukan menyimpan.',
        }),
      ],
      trace: mapTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function duaAngka(arr, target) {
  const posisi = {{0}};
  for ({{1}}; i < arr.length; i++) {
    const butuh = {{2}};
    if ({{3}}) {
      return {{4}};
    }
    {{5}};
  }
  return [];
}`),
      blanks: [
        slot('Siapkan catatan angka → indeks yang masih kosong.', 'new Map()', {
          'new Set()': '`Set` tidak menyimpan indeks.',
          '[]': 'Array tidak punya `has` dan `get`.',
          '{}': 'Object biasa tidak punya method `has`, `get`, dan `set`.',
        }),
        slot('Siapkan penghitung loop.', 'let i = 0', {
          'let i = 1': 'Elemen pertama terlewat.',
          'const i = 0': '`i++` gagal karena `const` tidak bisa diubah.',
          'let i = arr.length': 'Loop langsung berhenti.',
        }),
        slot('Angka apa yang melengkapi `arr[i]`?', 'target - arr[i]', {
          'target + arr[i]': 'Yang dicari sisanya, bukan jumlahnya.',
          'arr[i] - target': 'Terbalik.',
          'target - i': '`i` adalah indeks, bukan nilainya.',
        }),
        slot('Kapan pasangannya sudah pernah lewat?', 'posisi.has(butuh)', {
          'posisi.has(arr[i])': 'Itu memeriksa angka yang sama.',
          'posisi.has(target)': '`target` adalah jumlahnya, bukan salah satu angka.',
          'posisi.get(butuh)': 'Indeks `0` dianggap salah karena falsy.',
        }),
        slot('Indeks siapa saja yang dikembalikan, dan urutannya?', '[posisi.get(butuh), i]', {
          '[i, posisi.get(butuh)]': 'Yang tercatat selalu lebih kiri, jadi harus di depan.',
          '[butuh, arr[i]]': 'Itu nilainya. Yang diminta indeks.',
          'posisi.get(butuh)': 'Baru satu indeks, yang diminta dua.',
        }),
        slot('Belum ketemu. Apa yang harus diingat untuk putaran berikutnya?', 'posisi.set(arr[i], i)', {
          'posisi.set(i, arr[i])': 'Terbalik: kuncinya harus nilai elemen (`arr[i]`), supaya pasangannya bisa dicari lewat nilai.',
          'posisi.set(butuh, i)': '`butuh` belum tentu ada di array.',
          'posisi.add(arr[i])': '`add` milik `Set`.',
        }),
      ],
      trace: mapTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function duaAngka(arr, target) {
  {{0}};
  for (let i = 0; i < arr.length; i++) {
    {{1}};
    {{2}} {
      {{3}};
    }
    {{4}};
  }
  return [];
}`),
      blanks: [
        slot('Baris untuk menyiapkan catatan.', 'const posisi = new Map()', {
          'const posisi = new Set()': '`Set` tidak menyimpan indeks.',
          'const posisi = []': 'Array tidak punya `has` dan `get`.',
          'const posisi = arr': 'Itu array aslinya, bukan catatan baru.',
        }),
        slot('Baris yang menghitung pasangan `arr[i]`.', 'const butuh = target - arr[i]', {
          'const butuh = arr[i] - target': 'Terbalik.',
          'const butuh = target - i': '`i` adalah indeks, bukan nilainya.',
          'const butuh = target': 'Itu jumlahnya, belum dikurangi angka sekarang.',
        }),
        slot('Baris yang memeriksa apakah pasangannya sudah lewat.', 'if (posisi.has(butuh))', {
          'if (posisi.has(arr[i]))': 'Itu mencari angka yang sama.',
          'if (posisi.get(butuh))': 'Indeks `0` dianggap salah, jadi pasangan yang kirinya di indeks `0` terlewat.',
          'if (!posisi.has(butuh))': 'Terbalik.',
        }),
        slot('Baris saat pasangan ketemu.', 'return [posisi.get(butuh), i]', {
          'return [i, posisi.get(butuh)]': 'Yang tercatat lebih kiri, taruh di depan.',
          'return [butuh, arr[i]]': 'Itu nilainya, bukan indeks.',
          'return posisi': 'Itu seluruh catatan, bukan jawabannya.',
        }),
        slot('Baris terakhir di dalam loop.', 'posisi.set(arr[i], i)', {
          'posisi.set(i, arr[i])': 'Terbalik: kuncinya harus nilai elemen, bukan indeksnya.',
          'posisi.set(butuh, i)': 'Yang tercatat pasangannya, bukan angkanya: pasangan yang berbeda tidak pernah ketemu.',
          'posisi.get(arr[i])': '`get` membaca, tidak menyimpan apa pun.',
        }),
      ],
      trace: mapTrace,
    },
    prehard: {
      mission,
      headerLine: 'function duaAngka(arr, target) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        chain([
          ['const', 'Siapkan catatan. Variabelnya tidak akan diganti.', { var: 'Hindari `var`.', return: 'Belum ada yang dikembalikan.', if: 'Belum ada yang diperiksa.' }],
          ['posisi', 'Beri nama catatan angka → indeks.', { arr: '`arr` sudah dipakai parameter.', target: '`target` sudah dipakai parameter.', butuh: '`butuh` dipakai nanti untuk pasangannya.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['new', 'Buat struktur data baru.', { let: '`let` membuat variabel.', const: 'Sudah dideklarasikan.', of: '`of` dipakai di loop.' }],
          ['Map', 'Struktur yang menyimpan pasangan kunci dan nilai.', { Set: '`Set` tidak menyimpan indeks.', Array: 'Array tidak punya `has`.', String: 'String tidak menyimpan pasangan.' }],
          '(', ')', ';',
          ['for', 'Telusuri semua indeks.', { if: '`if` hanya sekali.', while: 'Kita butuh penghitung dengan tiga bagian.', return: 'Belum ada hasil.' }],
          '(',
          ['let', 'Siapkan penghitung yang nilainya berubah.', { const: '`const` tidak bisa di-increment.', var: '`var` bocor keluar loop.', new: '`new` membuat object.' }],
          ['i', 'Nama penghitung.', { arr: '`arr` adalah array-nya.', target: '`target` adalah jumlah yang dicari.', posisi: '`posisi` adalah catatannya.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
          ['0', 'Mulai dari indeks berapa?', { '1': 'Elemen pertama terlewat.', '-1': 'Indeks `-1` tidak ada.', target: '`target` bukan indeks.' }],
          ';',
          ['i', 'Kondisi: apa yang dibandingkan?', { arr: 'Bandingkan indeksnya.', target: 'Loop dibatasi panjang array.', let: 'Sudah dideklarasikan.' }],
          ['<', 'Pembandingnya.', { '<=': 'Membaca satu posisi di luar array.', '>': 'Loop langsung berhenti.', '=': '`=` mengisi nilai.' }],
          ['arr.length', 'Batasnya.', { target: '`target` bukan panjang array.', posisi: '`posisi` bukan angka.', arr: 'Yang dibutuhkan panjangnya.' }],
          ';',
          ['i', 'Yang diperbarui tiap putaran.', { arr: 'Array-nya tidak berubah.', target: '`target` tetap.', posisi: '`posisi` diisi di badan loop.' }],
          ['++', 'Bagaimana `i` berubah?', { '--': '`i` turun terus: infinite loop.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '+': '`+` saja tidak mengubah `i`.' }],
          ')', '{',
          ['const', 'Simpan pasangan yang dibutuhkan.', { return: 'Belum ketemu.', if: 'Hitung dulu, baru periksa.', var: 'Hindari `var`.' }],
          ['butuh', 'Nama untuk angka yang melengkapi.', { arr: 'Sudah dipakai.', i: 'Sudah dipakai.', posisi: 'Sudah dipakai.' }],
          ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '-=': 'Belum punya nilai.', '<': 'Ini bukan kondisi.' }],
          ['target', 'Mulai dari jumlah yang dicari.', { i: '`i` adalah indeks.', arr: '`arr` adalah array.', posisi: '`posisi` adalah catatan.' }],
          ['-', 'Pasangan = target … angka sekarang.', { '+': 'Yang dicari sisanya.', '*': 'Tidak ada perkalian di sini.', '/': 'Tidak ada pembagian di sini.' }],
          ['arr', 'Ambil angka sekarang dari mana?', { posisi: 'Catatan hanya berisi yang sudah lewat.', target: 'Sudah dipakai di kiri.', butuh: 'Itu yang sedang dihitung.' }],
          '[',
          ['i', 'Indeks yang mana?', { '0': 'Selalu elemen pertama.', target: '`target` bukan indeks.', butuh: 'Itu yang sedang dihitung.' }],
          ']', ';',
          ['if', 'Periksa sekali.', { while: 'Cukup sekali per angka.', for: 'Tidak perlu loop kedua.', return: 'Belum tentu ketemu.' }],
          '(',
          ['posisi.has', 'Apakah sudah ada di catatan?', { 'posisi.get': 'Indeks `0` dianggap salah karena falsy.', 'posisi.set': '`set` menyimpan, bukan memeriksa.', 'arr.has': 'Array tidak punya `has`.' }],
          '(',
          ['butuh', 'Yang dicari di catatan.', { i: 'Kuncinya angka, bukan indeks.', target: '`target` adalah jumlahnya.', arr: 'Cari satu angka.' }],
          ')', ')', '{',
          ['return', 'Ketemu. Selesaikan fungsi.', { 'console.log': 'Pemanggil butuh nilainya, bukan cetakan.', break: '`break` hanya keluar dari loop.', const: 'Tidak perlu variabel baru.' }],
          '[',
          ['posisi.get', 'Indeks yang lebih kiri, dari catatan.', { 'posisi.has': '`has` hanya menjawab ada atau tidak.', 'posisi.set': '`set` menyimpan.', 'arr.get': 'Array tidak punya `get`.' }],
          '(',
          ['butuh', 'Kunci yang dibaca.', { i: 'Kuncinya angka, bukan indeks.', target: '`target` tidak dicatat.', arr: 'Kuncinya satu angka.' }],
          ')', ',',
          ['i', 'Indeks yang lebih kanan.', { butuh: 'Itu nilai, bukan indeks.', target: 'Itu jumlahnya.', arr: 'Itu seluruh array.' }],
          ']', ';', '}',
          ['posisi.set', 'Belum ketemu. Catat angka ini.', { 'posisi.get': '`get` membaca.', 'posisi.has': '`has` memeriksa.', 'arr.push': 'Array aslinya jangan diubah.' }],
          '(',
          ['arr[i]', 'Kuncinya.', { i: 'Yang dicari nanti angkanya, jadi angka yang menjadi kunci.', butuh: 'Belum tentu ada di array.', target: 'Itu jumlahnya.' }],
          ',',
          ['i', 'Nilai yang disimpan.', { 'arr[i]': 'Itu kuncinya.', butuh: 'Yang diminta hasil adalah indeks.', target: 'Itu jumlahnya.' }],
          ')', ';', '}',
          ['return', 'Semua angka sudah diperiksa.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['[]', 'Hasil saat tidak ada pasangan.', { posisi: 'Itu catatannya.', '-1': 'Diminta array kosong.', arr: 'Itu masukannya.' }],
          ';',
        ]),
        's1',
        {
          map: 'Kali ini pakai catatan angka yang sudah lewat. Catatannya satu dan tidak diganti. Keyword apa?',
          nested: 'Kali ini tanpa catatan: periksa tiap pasangan angka. Keyword apa untuk menelusuri angka kirinya?',
        },
        'for',
        { if: 'Belum ada yang diperiksa.', return: 'Belum ada hasil.' },
        [
          '(',
          ['let', 'Siapkan penghitung untuk angka kiri.', { const: '`const` tidak bisa dinaikkan.', new: '`new` membuat object.', return: 'Header loop belum selesai.' }],
          ['i', 'Nama penghitung kiri.', { arr: '`arr` adalah array-nya.', target: '`target` adalah jumlah yang dicari.', '0': 'Angka bukan nama variabel.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
          ['0', 'Angka kiri mulai dari indeks berapa?', { '1': 'Elemen pertama terlewat.', target: '`target` bukan indeks.', 'arr.length': 'Itu sudah di luar array.' }],
          ';',
          ['i', 'Kondisi: apa yang dibandingkan?', { arr: 'Bandingkan indeksnya.', target: 'Loop dibatasi panjang array.', let: 'Sudah dideklarasikan.' }],
          ['<', 'Pembandingnya.', { '>': 'Loop langsung berhenti.', '=': '`=` mengisi nilai.', '===': 'Loop hanya jalan jika array kosong.' }],
          ['arr.length', 'Batasnya.', { target: '`target` bukan panjang array.', arr: 'Yang dibutuhkan panjangnya.', '0': 'Loop tidak pernah jalan.' }],
          ';',
          ['i', 'Yang diperbarui tiap putaran.', { arr: 'Array-nya tidak berubah.', target: '`target` tetap.', let: 'Sudah dideklarasikan.' }],
          ['++', 'Bagaimana `i` berubah?', { '--': '`i` turun terus: infinite loop.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '+': '`+` saja tidak mengubah `i`.' }],
          ')', '{',
          ['for', 'Untuk tiap angka kiri, telusuri angka di kanannya.', { if: '`if` hanya sekali.', return: 'Belum ada pasangan yang diperiksa.', const: 'Yang dibutuhkan pengulangan.' }],
          '(',
          ['let', 'Siapkan penghitung untuk angka kanan.', { const: '`const` tidak bisa dinaikkan.', new: '`new` membuat object.', return: 'Header loop belum selesai.' }],
          ['j', 'Nama penghitung kanan.', { i: '`i` masih dipakai loop luar.', arr: '`arr` adalah array-nya.', target: '`target` adalah jumlah yang dicari.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
          ['i + 1', 'Mulai dari mana supaya angka tidak berpasangan dengan dirinya sendiri?', { i: 'Itu angka kiri itu sendiri.', '0': 'Mulai dari depan lagi, jadi angka bisa bertemu dirinya sendiri.', 'arr.length': 'Itu sudah di luar array.' }],
          ';',
          ['j', 'Kondisi: apa yang dibandingkan?', { i: '`i` tidak berubah di loop ini, jadi loop tidak berhenti.', arr: 'Bandingkan indeksnya.', target: 'Loop dibatasi panjang array.' }],
          ['<', 'Pembandingnya.', { '>': 'Loop langsung berhenti.', '=': '`=` mengisi nilai.', '===': 'Loop hanya jalan tepat di ujung array.' }],
          ['arr.length', 'Batasnya.', { i: '`j` sudah lebih besar dari `i`.', target: '`target` bukan panjang array.', arr: 'Yang dibutuhkan panjangnya.' }],
          ';',
          ['j', 'Yang diperbarui tiap putaran.', { i: 'Angka kirinya tetap selama loop ini.', arr: 'Array-nya tidak berubah.', target: '`target` tetap.' }],
          ['++', 'Bagaimana `j` berubah?', { '--': '`j` turun terus: infinite loop.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '+': '`+` saja tidak mengubah `j`.' }],
          ')', '{',
          ['if', 'Periksa pasangan ini.', { for: 'Sudah cukup dua loop.', return: 'Belum tentu cocok.', else: 'Tidak ada `if` yang dilanjutkan.' }],
          '(',
          ['arr[i]', 'Mulai dari angka kiri.', { i: 'Itu indeksnya, bukan angkanya.', arr: 'Ambil satu angka.', target: 'Itu jumlah yang dicari.' }],
          ['+', 'Digabung dengan angka kanan.', { '-': 'Yang diminta jumlah, bukan selisih.', '*': 'Yang diminta jumlah, bukan hasil kali.', '&&': '`&&` tidak menjumlahkan kedua angka.' }],
          ['arr[j]', 'Angka kanannya.', { j: 'Itu indeksnya, bukan angkanya.', 'arr[i]': 'Itu angka kiri lagi.', target: 'Itu jumlah yang dicari.' }],
          ['===', 'Harus tepat sama.', { '=': '`=` mengisi nilai.', '>': 'Kelebihan juga dianggap cocok.', '!==': 'Terbalik: pasangan yang salah malah diterima.' }],
          ['target', 'Dibandingkan dengan apa?', { 'arr.length': 'Itu banyaknya angka.', i: 'Itu indeks.', '0': 'Jumlah yang dicari bukan nol.' }],
          ')', '{',
          ['return', 'Ketemu. Selesaikan fungsi.', { 'console.log': 'Pemanggil butuh nilainya, bukan cetakan.', break: '`break` hanya keluar dari loop dalam.', const: 'Tidak perlu variabel baru.' }],
          '[',
          ['i', 'Indeks yang lebih kiri.', { 'arr[i]': 'Itu nilainya, bukan indeks.', j: 'Yang kiri harus lebih dulu.', target: 'Itu jumlahnya.' }],
          ',',
          ['j', 'Indeks yang lebih kanan.', { 'arr[j]': 'Itu nilainya, bukan indeks.', i: 'Itu indeks yang kiri lagi.', target: 'Itu jumlahnya.' }],
          ']', ';', '}', '}', '}',
          ['return', 'Semua pasangan sudah diperiksa.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['[]', 'Hasil saat tidak ada pasangan.', { '-1': 'Diminta array kosong.', arr: 'Itu masukannya.', '[i, j]': '`i` dan `j` hanya ada di dalam loop.' }],
          ';',
        ],
      ),
      pool: [],
      traceByBranch: { map: mapTrace, nested: pairTrace },
    },
    hard: {
      mission,
      starterCode: 'function duaAngka(arr, target) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Untuk tiap angka, pasangannya sudah pasti: `target` dikurangi angka itu. Pertanyaannya tinggal: apakah pasangan itu sudah pernah lewat?',
        'catatan = Map kosong\nuntuk tiap indeks i:\n  butuh = target - arr[i]\n  jika butuh ada di catatan: kembalikan [catatan[butuh], i]\n  catat arr[i] → i\nkembalikan []',
      ],
      tests: [
        { label: '[4, 1, 5, 7], target 9', args: [[4, 1, 5, 7], 9], expected: [0, 2] },
        { label: '[10, 3, 7, 2], target 5', args: [[10, 3, 7, 2], 5], expected: [1, 3] },
        { label: 'Dua angka sama: [6, 6], target 12', args: [[6, 6], 12], expected: [0, 1], isEdgeCase: true },
        { label: 'Tidak ada: [1, 2], target 9', args: [[1, 2], 9], expected: [], isEdgeCase: true },
        { label: 'Array kosong', args: [[], 4], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[-5, 2, -4], target -9', args: [[-5, 2, -4], -9], expected: [0, 2] },
        { label: '[5, 2, 9], target 10 (angka 5 hanya satu)', args: [[5, 2, 9], 10], expected: [] },
      ],
      approaches: [
        { id: 'map', label: 'Hash map', complexity: 'O(n)', pattern: /new\s+Map\b|\bhas\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/, note: 'Benar, tetapi lambat untuk array besar. Coba catat angka yang sudah lewat.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Hash map',
          code: 'function duaAngka(arr, target) {\n  const posisi = new Map();\n  for (let i = 0; i < arr.length; i++) {\n    const butuh = target - arr[i];\n    if (posisi.has(butuh)) {\n      return [posisi.get(butuh), i];\n    }\n    posisi.set(arr[i], i);\n  }\n  return [];\n}',
          expectPass: true,
        },
        {
          name: 'Dua loop',
          code: 'function duaAngka(arr, target) {\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = i + 1; j < arr.length; j++) {\n      if (arr[i] + arr[j] === target) return [i, j];\n    }\n  }\n  return [];\n}',
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function duaAngka(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = {{0}}; j < {{1}}; j++) {
      if ({{2}}) {
        return {{3}};
      }
    }
  }
  return [];
}`),
      blanks: [
        slot('Mulai dari mana supaya tidak memasangkan angka dengan dirinya sendiri?', 'i + 1', {
          i: 'Angka dipasangkan dengan dirinya sendiri.',
          '0': 'Pasangan yang sama diperiksa dua kali, juga dengan dirinya sendiri.',
          'i - 1': '`j` mulai di kiri `i`, lalu melewati `i` sendiri: angka dipasangkan dengan dirinya.',
        }),
        slot('Sampai mana `j` berjalan?', 'arr.length', {
          'arr.length - 1': 'Elemen terakhir tidak pernah diperiksa.',
          i: '`j` sudah lebih besar dari `i`, loop tidak jalan.',
          target: '`target` bukan panjang array.',
        }),
        slot('Kapan pasangan ini benar?', 'arr[i] + arr[j] === target', {
          'i + j === target': 'Itu menjumlahkan indeks.',
          'arr[i] - arr[j] === target': 'Yang diminta jumlah, bukan selisih.',
          'arr[i] + arr[j] >= target': 'Harus tepat sama.',
        }),
        slot('Apa yang dikembalikan?', '[i, j]', {
          '[arr[i], arr[j]]': 'Itu nilainya, bukan indeks.',
          '[j, i]': 'Yang kiri harus di depan.',
          'i + j': 'Diminta dua indeks, bukan jumlahnya.',
        }),
      ],
      trace: pairTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function duaAngka(arr, target) {
  for ({{0}}; i < arr.length; i++) {
    for ({{1}}; {{2}}; j++) {
      if ({{3}}) {
        return {{4}};
      }
    }
  }
  return [];
}`),
      blanks: [
        slot('Siapkan penunjuk pertama.', 'let i = 0', {
          'let i = 1': 'Elemen pertama terlewat.',
          'const i = 0': '`const` tidak bisa dinaikkan.',
          'let i = target': '`target` bukan indeks.',
        }),
        slot('Siapkan penunjuk kedua, di kanan `i`.', 'let j = i + 1', {
          'let j = i': 'Angka dipasangkan dengan dirinya sendiri.',
          'let j = 0': 'Memeriksa ulang yang sudah lewat, juga dirinya sendiri.',
          'const j = i + 1': '`const` tidak bisa dinaikkan.',
        }),
        slot('Kapan loop dalam masih berjalan?', 'j < arr.length', {
          'j < arr.length - 1': 'Elemen terakhir terlewat.',
          'j < i': '`j` selalu lebih besar dari `i`, loop tidak jalan.',
          'j > arr.length': 'Langsung salah, loop tidak jalan.',
        }),
        slot('Kapan pasangan ini benar?', 'arr[i] + arr[j] === target', {
          'i + j === target': 'Itu menjumlahkan indeks.',
          'arr[i] * arr[j] === target': 'Yang diminta jumlah.',
          'arr[i] === arr[j]': 'Tidak perlu sama, yang penting jumlahnya.',
        }),
        slot('Apa yang dikembalikan?', '[i, j]', {
          '[arr[i], arr[j]]': 'Itu nilainya.',
          '[j, i]': 'Yang kiri harus di depan.',
          '[i]': 'Baru satu indeks.',
        }),
      ],
      trace: pairTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function duaAngka(arr, target) {
  {{0}} {
    {{1}} {
      {{2}} {
        {{3}};
      }
    }
  }
  {{4}};
}`),
      blanks: [
        slot('Baris loop untuk angka pertama.', 'for (let i = 0; i < arr.length; i++)', {
          'for (let i = 1; i < arr.length; i++)': 'Elemen pertama terlewat.',
          'for (const i of arr)': '`i` jadi berisi nilai, bukan indeks.',
          'if (arr.length > 0)': '`if` tidak mengulang dan tidak membuat `i`, jadi error.',
        }),
        slot('Baris loop untuk angka kedua.', 'for (let j = i + 1; j < arr.length; j++)', {
          'for (let j = i; j < arr.length; j++)': 'Angka dipasangkan dengan dirinya sendiri.',
          'for (let j = i - 1; j < arr.length; j++)': 'Mulai sebelum `i`, jadi angka bisa dipasangkan dengan dirinya sendiri.',
          'for (let j = i + 1; j < target; j++)': '`target` bukan batas indeks.',
        }),
        slot('Baris yang memeriksa pasangan.', 'if (arr[i] + arr[j] === target)', {
          'if (i + j === target)': 'Itu menjumlahkan indeks.',
          'if (arr[i] + arr[j] > target)': 'Harus tepat sama.',
          'if (arr[i] === target)': 'Baru melihat satu angka.',
        }),
        slot('Baris saat ketemu.', 'return [i, j]', {
          'return [arr[i], arr[j]]': 'Itu nilainya.',
          'return [j, i]': 'Yang kiri harus di depan.',
          'return true': 'Diminta indeks.',
        }),
        slot('Baris setelah semua pasangan diperiksa.', 'return []', {
          'return -1': 'Diminta array kosong.',
          'return arr': 'Itu masukannya.',
          'return target': 'Itu jumlah yang dicari.',
        }),
      ],
      trace: pairTrace,
    }],
  },
  practice: {
    read: {
      args: [[4, 1, 5, 7], 9],
      predict: { answer: [0, 2], wrong: [[4, 5], [2, 0]] },
      purpose: slot('`posisi` dipakai untuk menyimpan apa?', 'Angka yang sudah lewat beserta indeksnya', {
        'Pasangan yang dibutuhkan angka sekarang': 'Pasangan yang dibutuhkan ada di `butuh`.',
        'Indeks dua angka jawabannya': 'Semua angka yang lewat dicatat, bukan hanya dua angka jawabannya.',
      }),
      frameLines: [[2], [3, 4, 5, 8], [3, 4, 5, 8], [3, 4, 5, 6]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 2,
        option: 'if (posisi.get(butuh))',
        inputs: [
          { args: [[1, 4, 5, 7], 9], got: [1, 2], expected: [1, 2] },
          { args: [[4, 1, 5, 7], 9], got: [], expected: [0, 2] },
          { args: [[2, 6, 3, 5], 9], got: [1, 2], expected: [1, 2] },
        ],
      },
      {
        tier: 'challenge',
        blank: 4,
        option: 'posisi.set(butuh, i)',
        inputs: [
          { args: [[2, 7, 7, 5], 14], got: [1, 2], expected: [1, 2] },
          { args: [[2, 4, 7, 5], 10], got: [], expected: [] },
          { args: [[2, 4, 7, 5], 12], got: [], expected: [2, 3] },
        ],
      },
    ],
    change: [
      {
        request: 'Sekarang kembalikan kedua angkanya, bukan posisinya, yang kiri tetap lebih dulu. Contoh: `[4, 1, 5, 7]` dengan target `9` menjadi `[4, 5]`.',
        tests: [
          { args: [[4, 1, 5, 7], 9], expected: [4, 5] },
          { args: [[10, 3, 7, 2], 5], expected: [3, 2] },
          { args: [[6, 6], 12], expected: [6, 6] },
          { args: [[1, 2], 9], expected: [] },
        ],
        edits: [
          {
            line: 6,
            answer: 'return [butuh, arr[i]];',
            wrongHints: {
              'return [arr[i], butuh];': 'Angkanya benar, tetapi yang kanan jadi di depan.',
              'return [arr[butuh], arr[i]];': '`butuh` sudah berupa angka. Dipakai sebagai indeks, yang terambil isi lain atau `undefined`.',
            },
          },
        ],
        lineHints: {
          4: 'Pasangan yang dicari tetap `target` dikurangi angka sekarang.',
          5: 'Cara memeriksa apakah pasangannya sudah lewat tidak berubah.',
          10: 'Kalau tidak ada pasangan, hasilnya tetap `[]`.',
        },
        alsoOk: {
          2: 'Bisa juga di sini, tapi `Set` baru jalan kalau cara mencatat angka di dalam perulangan ikut diganti.',
          8: 'Bisa juga di sini, tapi sebenarnya angka yang kiri sudah ada di `butuh`.',
        },
        missed: 'Coba `[10, 3, 7, 2]` dengan target `5`. Apakah yang keluar kedua angkanya, urut dari kiri?',
        why: 'Angka yang kanan adalah `arr[i]`. Angka yang kiri nilainya sama dengan `butuh`, jadi tidak perlu diambil dari catatan.',
      },
      {
        request: 'Isi array dan targetnya sekarang boleh negatif, misalnya `[-5, 2, -4]` dengan target `-9`.',
        tests: [
          { args: [[-5, 2, -4], -9], expected: [0, 2] },
          { args: [[3, -8, 1, 6], -2], expected: [1, 3] },
          { args: [[-3, 3], 0], expected: [0, 1] },
          { args: [[-1, -2], 3], expected: [] },
        ],
        edits: [],
        lineHints: {
          2: '`Map` bisa memakai angka negatif sebagai kunci.',
          4: 'Pengurangan tetap benar untuk angka negatif: `-9 - (-5)` hasilnya `-4`.',
          5: '`has` mencari angka yang persis sama, termasuk tanda minusnya.',
        },
        why: 'Tidak ada yang perlu diganti. Pengurangan dan `Map` bekerja sama untuk angka negatif.',
      },
    ],
  },
  siblings: [
    {
      id: 'contains-duplicate',
      title: 'Ada Angka Kembar?',
      fnName: 'adaKembar',
      leetcode: { number: 217, slug: 'contains-duplicate' },
      mission: 'Kembalikan `true` jika ada nilai yang muncul lebih dari sekali di `arr`, selain itu `false`.',
      starterCode: 'function adaKembar(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Sama seperti sebelumnya: ingat yang sudah lewat. Kali ini kamu tidak butuh indeksnya.',
        'terlihat = Set kosong\nuntuk tiap x di arr:\n  jika x ada di terlihat: kembalikan true\n  tambahkan x ke terlihat\nkembalikan false',
      ],
      tests: [
        { label: '[3, 1, 4, 1]', args: [[3, 1, 4, 1]], expected: true },
        { label: '[9, 8, 7]', args: [[9, 8, 7]], expected: false },
        { label: '[0, 5, 0]', args: [[0, 5, 0]], expected: true, isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: false, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[-2, 2, 6, -2]', args: [[-2, 2, 6, -2]], expected: true },
        { label: '[1, 11, 111]', args: [[1, 11, 111]], expected: false },
      ],
      approaches: [
        { id: 'set', label: 'Set', complexity: 'O(n)', pattern: /new\s+(Set|Map)\b/ },
        { id: 'sort', label: 'Urutkan dulu', complexity: 'O(n log n)', pattern: /\.sort\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
        { id: 'scan', label: 'Cari ulang di array', complexity: 'O(n²)', pattern: /\.includes\s*\(|\.(indexOf|lastIndexOf)\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Set', code: 'function adaKembar(arr) {\n  const terlihat = new Set();\n  for (const x of arr) {\n    if (terlihat.has(x)) return true;\n    terlihat.add(x);\n  }\n  return false;\n}', expectPass: true },
      ],
    },
    {
      id: 'k-diff-pair',
      title: 'Pasangan Berselisih K',
      fnName: 'adaSelisih',
      leetcode: { number: 532, slug: 'k-diff-pairs-in-an-array' },
      mission: 'Kembalikan `true` jika ada dua elemen di `arr` yang selisihnya tepat `k` (`k` lebih besar dari `0`), selain itu `false`.',
      starterCode: 'function adaSelisih(arr, k) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Untuk angka `x`, pasangannya bisa lebih kecil atau lebih besar: `x - k` atau `x + k`.',
        'terlihat = Set kosong\nuntuk tiap x di arr:\n  jika x - k atau x + k ada di terlihat: kembalikan true\n  tambahkan x ke terlihat\nkembalikan false',
      ],
      tests: [
        { label: '[1, 5, 9, 3], k = 2', args: [[1, 5, 9, 3], 2], expected: true },
        { label: '[1, 10, 20], k = 5', args: [[1, 10, 20], 5], expected: false },
        { label: 'Yang besar lebih dulu: [8, 3], k = 5', args: [[8, 3], 5], expected: true, isEdgeCase: true },
        { label: 'Satu elemen: [4], k = 4', args: [[4], 4], expected: false, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[-1, 6, 2], k = 3', args: [[-1, 6, 2], 3], expected: true },
        { label: '[7, 7, 7], k = 1', args: [[7, 7, 7], 1], expected: false },
      ],
      approaches: [
        { id: 'set', label: 'Set', complexity: 'O(n)', pattern: /new\s+(Set|Map)\b/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
        { id: 'scan', label: 'Cari ulang di array', complexity: 'O(n²)', pattern: /\.includes\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Set', code: 'function adaSelisih(arr, k) {\n  const terlihat = new Set();\n  for (const x of arr) {\n    if (terlihat.has(x - k) || terlihat.has(x + k)) return true;\n    terlihat.add(x);\n  }\n  return false;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
