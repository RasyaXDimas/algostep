import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  '`harga[i]` adalah harga pada hari ke-`i`: beli sekali, jual di salah satu hari setelahnya, lalu kembalikan untung terbesar. Jika tidak bisa untung atau datanya kurang dari dua, kembalikan `0`.';

const greedyTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { murah: 8, untung: 0 }, array: [8, 3, 6, 2, 7], note: 'Harga hari pertama jadi harga termurah sementara.' },
  { stepLabel: 'i = 1', variables: { murah: 3, untung: 0 }, array: [8, 3, 6, 2, 7], pointers: { i: 1 }, note: '`3` lebih murah dari `8`. Jual di hari yang sama untungnya `0`.' },
  { stepLabel: 'i = 2', variables: { murah: 3, untung: 3 }, array: [8, 3, 6, 2, 7], pointers: { i: 2 }, note: 'Jual `6` setelah beli `3`: untung `3`.' },
  { stepLabel: 'i = 3', variables: { murah: 2, untung: 3 }, array: [8, 3, 6, 2, 7], pointers: { i: 3 }, note: '`2` jadi harga termurah baru. Untung `3` tetap diingat.' },
  { stepLabel: 'i = 4', variables: { murah: 2, untung: 5 }, array: [8, 3, 6, 2, 7], pointers: { i: 4 }, note: '`7 - 2 = 5`, lebih besar dari `3`. Hasil: `5`.' },
];

const pairTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { selisih: '-', untung: 0 }, array: [8, 3, 6, 2, 7], note: 'Semua pasangan beli dan jual akan diperiksa.' },
  { stepLabel: 'beli 8, jual 3', variables: { selisih: -5, untung: 0 }, array: [8, 3, 6, 2, 7], pointers: { i: 0, j: 1 }, note: 'Rugi, `untung` tetap `0`.' },
  { stepLabel: 'beli 3, jual 6', variables: { selisih: 3, untung: 3 }, array: [8, 3, 6, 2, 7], pointers: { i: 1, j: 2 }, note: 'Untung pertama yang ditemukan.' },
  { stepLabel: 'beli 3, jual 7', variables: { selisih: 4, untung: 4 }, array: [8, 3, 6, 2, 7], pointers: { i: 1, j: 4 }, note: '`4` lebih besar, jadi disimpan.' },
  { stepLabel: 'beli 2, jual 7', variables: { selisih: 5, untung: 5 }, array: [8, 3, 6, 2, 7], pointers: { i: 3, j: 4 }, note: 'Pasangan terakhir memberi untung `5`. Cara ini `O(n²)`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'best-time-stock',
  fnName: 'untungMaks',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function untungMaks(harga) {
  let murah = {{0}};
  let untung = {{1}};
  for (let i = 1; i < harga.length; i++) {
    murah = Math.min(murah, harga[i]);
    untung = Math.max(untung, harga[i] - {{2}});
  }
  return untung;
}`),
      blanks: [
        slot('Sebelum loop, harga termurah yang sudah dilihat berapa?', 'harga[0]', {
          '0': 'Tidak ada harga di bawah `0`, jadi `murah` tidak pernah berubah.',
          'harga.length': 'Itu banyaknya hari, bukan sebuah harga.',
        }),
        slot('Sebelum ada transaksi, untungnya berapa?', '0', {
          'harga[0]': 'Itu harga beli, bukan untung.',
          '-1': 'Jika datanya cuma satu, hasilnya jadi `-1`.',
        }),
        slot('Harga jual `harga[i]` dikurangi harga beli yang mana?', 'murah', {
          'harga[0]': 'Hari pertama belum tentu yang termurah.',
          untung: '`untung` adalah hasil, bukan harga beli.',
        }),
      ],
      trace: greedyTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function untungMaks(harga) {
  let murah = harga[0];
  {{0}} untung = 0;
  for (let i = 1; i < harga.length; i++) {
    murah = Math.{{1}}(murah, harga[i]);
    untung = Math.max(untung, {{2}});
  }
  return {{3}};
}`),
      blanks: [
        slot('Keyword untuk variabel yang bisa diisi ulang?', 'let', {
          const: '`const` tidak bisa diisi ulang di dalam loop.',
          return: '`return` langsung mengakhiri fungsi.',
          if: '`if` memeriksa syarat, bukan membuat variabel.',
        }),
        slot('Fungsi `Math` apa yang menjaga harga termurah?', 'min', {
          max: 'Itu malah menyimpan harga termahal.',
          abs: '`abs` hanya memakai `murah`, harga baru diabaikan.',
          round: '`round` hanya membulatkan `murah`, harga baru diabaikan.',
        }),
        slot('Untung jika dijual hari ini?', 'harga[i] - murah', {
          'murah - harga[i]': 'Terbalik: untung itu harga jual dikurangi harga beli.',
          'harga[i] - harga[0]': 'Membeli selalu di hari pertama.',
          'harga[i] + murah': 'Menjumlahkan dua harga bukan untung.',
        }),
        slot('Apa yang dikembalikan?', 'untung', {
          murah: 'Itu harga termurah, bukan untung.',
          'harga[0]': 'Itu harga hari pertama.',
          'untung - murah': 'Harga beli sudah dikurangkan di dalam loop.',
        }),
      ],
      trace: greedyTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function untungMaks(harga) {
  {{0}};
  {{1}};
  for (let i = 1; {{2}}; i++) {
    {{3}};
    {{4}};
  }
  {{5}};
}`),
      blanks: [
        slot('Siapkan harga termurah dengan harga hari pertama.', 'let murah = harga[0]', {
          'let murah = 0': 'Tidak ada harga di bawah `0`.',
          'const murah = harga[0]': '`const` tidak bisa diisi ulang.',
          'let murah = harga.length': 'Itu banyaknya hari, bukan harga.',
        }),
        slot('Siapkan untung sebelum ada transaksi.', 'let untung = 0', {
          'let untung = -1': 'Jika datanya cuma satu, hasilnya jadi `-1`.',
          'const untung = 0': '`const` tidak bisa diisi ulang.',
          'let untung = harga[0]': 'Itu harga, bukan untung.',
        }),
        slot('Kapan loop masih berjalan?', 'i < harga.length', {
          'i < harga.length - 1': 'Harga hari terakhir tidak pernah diperiksa.',
          'i <= harga.length': 'Membaca di luar array, hasilnya `NaN`.',
          'i < murah': 'Itu membandingkan indeks dengan harga.',
        }),
        slot('Perbarui harga termurah.', 'murah = Math.min(murah, harga[i])', {
          'murah = Math.max(murah, harga[i])': 'Itu menyimpan harga termahal.',
          'murah = harga[i]': 'Harga murah yang lama terlupakan.',
          'murah = Math.min(untung, harga[i])': '`untung` bukan harga.',
        }),
        slot('Perbarui untung terbesar.', 'untung = Math.max(untung, harga[i] - murah)', {
          'untung = harga[i] - murah': 'Untung besar sebelumnya tertimpa.',
          'untung = Math.min(untung, harga[i] - murah)': '`min` menahan untung di `0`.',
          'untung += harga[i] - murah': 'Itu menjumlahkan banyak transaksi.',
        }),
        slot('Baris terakhir fungsi.', 'return untung', {
          'return murah': 'Itu harga termurah.',
          'return harga[i] - murah': '`i` sudah tidak ada di luar loop.',
          'return untung - murah': 'Harga beli sudah dikurangkan.',
        }),
      ],
      trace: greedyTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function untungMaks(harga) {
  {{0}};
  let untung = 0;
  {{1}} {
    {{2}};
    {{3}};
  }
  {{4}};
}`),
      blanks: [
        slot('Baris untuk harga termurah awal.', 'let murah = harga[0]', {
          'let murah = 0': 'Tidak ada harga di bawah `0`.',
          'const murah = harga[0]': '`const` tidak bisa diisi ulang.',
          'let murah = harga': 'Itu seluruh array, bukan satu harga.',
        }),
        slot('Baris loop untuk hari-hari berikutnya.', 'for (let i = 1; i < harga.length; i++)', {
          'for (let i = 1; i < harga.length - 1; i++)': 'Hari terakhir terlewat.',
          'for (const i of harga)': '`i` jadi berisi harga, bukan indeks.',
          'if (harga.length > 1)': '`if` tidak membuat `i`, jadi error.',
        }),
        slot('Baris pertama di dalam loop.', 'murah = Math.min(murah, harga[i])', {
          'murah = Math.max(murah, harga[i])': 'Itu menyimpan harga termahal.',
          'murah = harga[i]': 'Harga murah yang lama terlupakan.',
          'untung = Math.min(untung, harga[i])': '`untung` bukan tempat menyimpan harga.',
        }),
        slot('Baris kedua di dalam loop.', 'untung = Math.max(untung, harga[i] - murah)', {
          'untung = harga[i] - murah': 'Untung besar sebelumnya tertimpa.',
          'untung = Math.max(untung, murah - harga[i])': 'Terbalik: harga jual dikurangi harga beli.',
          'untung += harga[i] - murah': 'Itu menjumlahkan banyak transaksi.',
        }),
        slot('Baris terakhir fungsi.', 'return untung', {
          'return murah': 'Itu harga termurah.',
          'return harga': 'Itu seluruh array harga.',
          'return untung - murah': 'Harga beli sudah dikurangkan.',
        }),
      ],
      trace: greedyTrace,
    },
    prehard: {
      mission,
      headerLine: 'function untungMaks(harga) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        chain([
          ['let', 'Siapkan variabel pertama. Nilainya akan berubah.', { const: '`const` tidak bisa diisi ulang.', var: 'Hindari `var`.', return: 'Belum ada yang dikembalikan.' }],
          ['murah', 'Nama untuk harga termurah.', { harga: '`harga` sudah dipakai parameter.', for: '`for` adalah keyword.', return: '`return` adalah keyword.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['harga[0]', 'Harga termurah sebelum loop?', { '0': 'Tidak ada harga di bawah `0`.', 'harga.length': 'Itu banyaknya hari.', harga: 'Itu seluruh array.' }],
          ';',
          ['let', 'Siapkan untung terbesar.', { const: '`const` tidak bisa diisi ulang.', var: 'Hindari `var`.', if: 'Belum ada yang diperiksa.' }],
          ['untung', 'Nama untuk hasil.', { murah: '`murah` sudah dipakai.', harga: '`harga` sudah dipakai.', return: '`return` adalah keyword.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '-=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['0', 'Belum ada transaksi.', { '1': 'Belum ada untung sama sekali.', '-1': 'Tanpa untung hasilnya harus `0`.', 'harga[0]': 'Itu harga, bukan untung.' }],
          ';',
          ['for', 'Telusuri hari-hari berikutnya.', { if: '`if` hanya sekali.', return: 'Belum ada hasil.', const: '`const` membuat variabel.' }],
          '(',
          ['let', 'Siapkan penghitung hari.', { const: '`const` tidak bisa dinaikkan.', var: '`var` bocor keluar loop.', new: '`new` membuat object.' }],
          ['i', 'Nama penghitung.', { harga: '`harga` adalah array-nya.', murah: '`murah` adalah harga.', untung: '`untung` adalah hasil.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
          ['1', 'Hari pertama sudah dicatat. Mulai dari?', { 'harga.length': 'Loop tidak jalan.', murah: 'Itu harga, bukan indeks.', '-1': 'Indeks `-1` tidak ada.' }],
          ';',
          ['i', 'Kondisi: apa yang dibandingkan?', { murah: 'Bandingkan indeksnya.', untung: 'Loop dibatasi banyaknya hari.', let: 'Sudah dideklarasikan.' }],
          ['<', 'Pembandingnya.', { '<=': 'Membaca di luar array.', '>': 'Loop tidak jalan.', '=': '`=` mengisi nilai.' }],
          ['harga.length', 'Batasnya.', { harga: 'Yang dibutuhkan panjangnya.', murah: 'Itu harga, bukan jumlah hari.', '0': '`i < 0` tidak pernah benar.' }],
          ';',
          ['i', 'Yang diperbarui tiap putaran.', { murah: '`murah` diisi di badan loop.', untung: '`untung` diisi di badan loop.', harga: 'Array tidak bisa di-increment.' }],
          ['++', 'Bagaimana `i` berubah?', { '--': '`i` mundur terus, loop tidak pernah berhenti.', '+': '`+` saja tidak mengubah `i`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
          ')', '{',
          ['murah', 'Apa yang diperbarui lebih dulu?', { harga: 'Data harga tidak diubah.', i: 'Loop yang mengurus `i`.', return: 'Loop belum selesai.' }],
          ['=', 'Isi nilai barunya.', { '===': '`===` membandingkan.', '+=': 'Harga jadi dijumlahkan.', '-=': 'Harga jadi dikurangi.' }],
          ['Math.min', 'Pilih yang lebih murah.', { 'Math.max': 'Itu harga termahal.', 'Math.abs': 'Hanya melihat satu angka.', 'Math.round': 'Hanya membulatkan.' }],
          '(',
          ['murah', 'Bandingkan yang lama…', { untung: '`untung` bukan harga.', i: '`i` adalah indeks.', harga: 'Itu seluruh array.' }],
          ',',
          ['harga[i]', '…dengan harga hari ini.', { i: 'Itu indeks, bukan harga.', 'harga[0]': 'Selalu hari pertama.', harga: 'Itu seluruh array.' }],
          ')', ';',
          ['untung', 'Sekarang perbarui hasil.', { murah: 'Sudah diperbarui.', i: 'Loop yang mengurus `i`.', return: 'Loop belum selesai.' }],
          ['=', 'Isi nilai barunya.', { '===': '`===` membandingkan.', '+=': 'Untung lama ikut terjumlah.', '-=': 'Hasilnya jadi berkurang.' }],
          ['Math.max', 'Pilih yang lebih besar.', { 'Math.min': 'Untung tertahan di `0`.', 'Math.abs': 'Hanya melihat satu angka.', 'Math.floor': 'Hanya membulatkan.' }],
          '(',
          ['untung', 'Bandingkan untung lama…', { murah: 'Itu harga, bukan untung.', i: '`i` adalah indeks.', harga: 'Itu seluruh array.' }],
          ',',
          ['harga[i]', '…dengan untung jika dijual hari ini. Mulai dari?', { murah: 'Untung dimulai dari harga jual.', 'harga[0]': 'Itu harga hari pertama.', i: 'Itu indeks, bukan harga.' }],
          ['-', 'Untung itu harga jual … harga beli. Operatornya?', { '+': 'Dua harga tidak dijumlahkan.', '*': 'Tidak ada perkalian di sini.', '/': 'Tidak ada pembagian di sini.' }],
          ['murah', 'Dikurangi harga beli yang mana?', { untung: 'Itu hasil, bukan harga.', 'harga[0]': 'Belum tentu yang termurah.', i: '`i` adalah indeks.' }],
          ')', ';', '}',
          ['return', 'Semua hari sudah diperiksa.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['untung', 'Apa yang dikembalikan?', { murah: 'Itu harga termurah.', harga: 'Itu seluruh array.', i: '`i` sudah tidak ada.' }],
          ';',
        ]),
        's2',
        {
          greedy: 'Kali ini cukup satu loop sambil mengingat harga beli terbaik. Apa nama variabel pertamanya?',
          nested: 'Kali ini coba tiap pasangan hari beli dan hari jual. Di luar loop hanya hasilnya yang disimpan. Apa namanya?',
        },
        'untung',
        { harga: '`harga` sudah dipakai parameter.', for: '`for` adalah keyword, bukan nama.' },
        [
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
            ['0', 'Sebelum ada transaksi, untungnya berapa?', { '1': 'Belum ada untung sama sekali.', '-1': 'Tanpa untung hasilnya harus `0`.', 'harga[0]': 'Itu harga, bukan untung.' }],
            ';',
            ['for', 'Telusuri setiap hari beli.', { if: '`if` hanya jalan sekali.', return: 'Belum ada hasil.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let', 'Siapkan penghitung hari beli.', { const: '`const` tidak bisa dinaikkan.', new: '`new` membuat object.', return: 'Header loop belum selesai.' }],
            ['i', 'Nama penghitung hari beli.', { harga: '`harga` adalah array-nya.', untung: '`untung` sudah dipakai untuk hasil.', '0': 'Angka bukan nama variabel.' }],
            ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
            ['0', 'Hari beli paling awal?', { '1': 'Hari pertama tidak pernah dicoba.', 'harga.length': 'Loop tidak jalan.', 'harga[0]': 'Itu harga, bukan nomor hari.' }],
            ';',
            ['i', 'Kondisi: apa yang dibandingkan?', { harga: 'Bandingkan nomor harinya.', untung: 'Loop dibatasi banyaknya hari.', let: 'Sudah dideklarasikan.' }],
            ['<', 'Pembandingnya.', { '>': 'Loop tidak jalan.', '=': '`=` mengisi nilai.', '===': 'Loop hanya jalan jika datanya kosong.' }],
            ['harga.length', 'Batasnya.', { harga: 'Yang dibutuhkan panjangnya.', untung: '`untung` mulai dari `0`, loop tidak jalan.', '0': 'Loop tidak pernah jalan.' }],
            ';',
            ['i', 'Yang diperbarui tiap putaran.', { harga: 'Array tidak bisa di-increment.', untung: '`untung` diisi di badan loop.', j: '`j` belum dibuat di sini.' }],
            ['++', 'Bagaimana `i` berubah?', { '--': '`i` mundur terus, loop tidak berhenti.', '+': '`+` saja tidak mengubah `i`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
            ')', '{',
            ['for', 'Untuk tiap hari beli, coba hari jualnya.', { if: '`if` hanya mencoba satu hari.', return: 'Belum ada pasangan yang dicoba.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let', 'Siapkan penghitung hari jual.', { const: '`const` tidak bisa dinaikkan.', new: '`new` membuat object.', return: 'Header loop belum selesai.' }],
            ['j', 'Nama penghitung hari jual.', { i: '`i` masih dipakai loop luar.', harga: '`harga` adalah array-nya.', untung: '`untung` sudah dipakai untuk hasil.' }],
            ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
            ['i + 1', 'Hari jual paling awal untuk hari beli ini?', { '0': 'Jadi boleh menjual sebelum membeli.', '1': 'Untuk `i` yang besar, jualnya sebelum beli.', 'harga.length': 'Itu sudah di luar array.' }],
            ';',
            ['j', 'Kondisi: apa yang dibandingkan?', { i: '`i` tidak berubah di loop ini, jadi loop tidak berhenti.', harga: 'Bandingkan nomor harinya.', untung: 'Loop dibatasi banyaknya hari.' }],
            ['<', 'Pembandingnya.', { '>': 'Loop tidak jalan.', '=': '`=` mengisi nilai.', '===': 'Loop hanya jalan tepat di ujung data.' }],
            ['harga.length', 'Batasnya.', { i: '`j` sudah lebih besar dari `i`.', harga: 'Yang dibutuhkan panjangnya.', untung: 'Itu untung, bukan banyaknya hari.' }],
            ';',
            ['j', 'Yang diperbarui tiap putaran.', { i: '`j` jadi tidak pernah maju.', harga: 'Array tidak bisa di-increment.', untung: '`untung` diisi di badan loop.' }],
            ['++', 'Bagaimana `j` berubah?', { '--': '`j` mundur terus, loop tidak berhenti.', '+': '`+` saja tidak mengubah `j`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
            ')', '{',
            ['const', 'Simpan untung pasangan ini. Nilainya tidak diganti.', { return: 'Belum semua pasangan dicoba.', new: '`new` membuat object.', for: 'Sudah cukup dua loop.' }],
            ['selisih', 'Nama untuk untung pasangan ini.', { untung: 'Hasil di luar loop jadi tertutupi.', harga: '`harga` sudah dipakai parameter.', j: '`j` sudah dipakai untuk hari jual.' }],
            ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '-=': 'Belum punya nilai.' }],
            ['harga[j]', 'Untung dimulai dari harga apa?', { 'harga[i]': 'Itu harga beli, hasilnya selalu `0`.', j: 'Itu nomor hari, bukan harga.', 'harga[0]': 'Itu selalu harga hari pertama.' }],
            ['-', 'Untung itu harga jual … harga beli. Operatornya?', { '+': 'Dua harga tidak dijumlahkan.', '*': 'Tidak ada perkalian di sini.', '/': 'Tidak ada pembagian di sini.' }],
            ['harga[i]', 'Dikurangi harga yang mana?', { 'harga[j]': 'Itu harga jual lagi.', i: 'Itu nomor hari, bukan harga.', 'harga[0]': 'Belinya belum tentu di hari pertama.' }],
            ';',
            ['if', 'Periksa apakah pasangan ini rekor baru.', { for: 'Sudah cukup dua loop.', return: 'Belum semua pasangan dicoba.', const: 'Tidak perlu variabel baru.' }],
            '(',
            ['selisih', 'Apa yang diuji?', { harga: 'Itu seluruh array.', i: 'Itu nomor hari beli.', j: 'Itu nomor hari jual.' }],
            ['>', 'Kapan rekor diganti?', { '<': 'Yang dicari untung terbesar.', '===': 'Rekor tidak pernah naik.', '<=': 'Untung yang lebih kecil ikut masuk.' }],
            ['untung', 'Dibandingkan dengan apa?', { selisih: 'Angka tidak lebih besar dari dirinya sendiri.', 'harga[i]': 'Itu harga, bukan rekor untung.', i: 'Itu nomor hari.' }],
            ')', '{',
            ['untung', 'Apa yang diganti?', { selisih: '`selisih` itu `const`.', 'harga[j]': 'Data harga jangan diubah.', i: '`i` diubah oleh `for`.' }],
            ['=', 'Ganti dengan nilai baru.', { '===': '`===` membandingkan.', '+=': 'Rekor malah ditumpuk.', '-=': 'Rekor malah berkurang.' }],
            ['selisih', 'Rekor barunya?', { 'harga[j]': 'Itu harga jual, belum dikurangi harga beli.', j: 'Itu nomor hari.', untung: 'Rekornya jadi tidak berubah.' }],
            ';', '}', '}', '}',
            ['return', 'Semua pasangan sudah dicoba.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
            ['untung', 'Apa yang dikembalikan?', { selisih: '`selisih` hanya ada di dalam loop.', harga: 'Itu seluruh array.', i: '`i` sudah tidak ada.' }],
            ';',
        ],
      ),
      pool: [],
      traceByBranch: { greedy: greedyTrace, nested: pairTrace },
    },
    hard: {
      mission,
      starterCode: 'function untungMaks(harga) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Kalau menjual hari ini, harga beli terbaik adalah harga termurah sebelumnya. Cukup ingat angka itu sambil berjalan.',
        'murah = harga[0]\nuntung = 0\nuntuk tiap hari i mulai 1:\n  murah = yang terkecil dari murah dan harga[i]\n  untung = yang terbesar dari untung dan harga[i] - murah\nkembalikan untung',
      ],
      tests: [
        { label: '[8, 3, 6, 2, 7]', args: [[8, 3, 6, 2, 7]], expected: 5 },
        { label: '[2, 9, 1, 5]', args: [[2, 9, 1, 5]], expected: 7 },
        { label: 'Turun terus: [9, 7, 4, 1]', args: [[9, 7, 4, 1]], expected: 0, isEdgeCase: true },
        { label: 'Satu hari: [5]', args: [[5]], expected: 0, isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[4, 11, 2, 8]', args: [[4, 11, 2, 8]], expected: 7 },
        { label: '[10, 1, 3, 12, 5]', args: [[10, 1, 3, 12, 5]], expected: 11 },
        { label: 'Harga sama: [6, 6, 6]', args: [[6, 6, 6]], expected: 0 },
      ],
      approaches: [
        { id: 'greedy', label: 'Greedy', complexity: 'O(n)', pattern: /^(?![\s\S]*\bfor\b[\s\S]*\bfor\b)[\s\S]*(\bfor\b|\bwhile\b|\.reduce\b|\.forEach\b)/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/, note: 'Benar, tetapi lambat untuk data panjang. Coba ingat harga termurah sejauh ini.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Greedy',
          code: 'function untungMaks(harga) {\n  let murah = harga[0];\n  let untung = 0;\n  for (let i = 1; i < harga.length; i++) {\n    murah = Math.min(murah, harga[i]);\n    untung = Math.max(untung, harga[i] - murah);\n  }\n  return untung;\n}',
          expectPass: true,
        },
        {
          name: 'Dua loop',
          code: 'function untungMaks(harga) {\n  let untung = 0;\n  for (let i = 0; i < harga.length; i++) {\n    for (let j = i + 1; j < harga.length; j++) {\n      untung = Math.max(untung, harga[j] - harga[i]);\n    }\n  }\n  return untung;\n}',
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function untungMaks(harga) {
  let untung = 0;
  for (let i = 0; i < harga.length; i++) {
    for (let j = {{0}}; j < harga.length; j++) {
      const selisih = {{1}};
      if (selisih {{2}} untung) {
        untung = {{3}};
      }
    }
  }
  return untung;
}`),
      blanks: [
        slot('Hari jual paling awal untuk pembelian di hari `i`?', 'i + 1', {
          '0': 'Jadi boleh menjual sebelum membeli.',
          '1': 'Untuk `i` yang besar, jualnya sebelum beli.',
          'i - 1': 'Itu hari sebelum membeli.',
        }),
        slot('Beli di hari `i`, jual di hari `j`. Untungnya?', 'harga[j] - harga[i]', {
          'harga[i] - harga[j]': 'Terbalik: harga jual dikurangi harga beli.',
          'j - i': 'Itu selisih hari, bukan selisih harga.',
          'harga[j] + harga[i]': 'Menjumlahkan harga bukan untung.',
        }),
        slot('Kapan untung terbesar perlu diganti?', '>', {
          '<': 'Yang dicari untung terbesar, bukan terkecil.',
          '===': 'Hanya mengganti saat nilainya sama, jadi tidak berubah.',
          '<=': 'Menerima selisih yang lebih kecil.',
        }),
        slot('Nilai baru untuk `untung`?', 'selisih', {
          'harga[j]': 'Itu harga jual, belum dikurangi harga beli.',
          j: 'Itu nomor hari.',
          'untung + selisih': 'Untung tidak dikumpulkan, pilih satu transaksi.',
        }),
      ],
      trace: pairTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function untungMaks(harga) {
  {{0}};
  for (let i = 0; i < harga.length; i++) {
    for ({{1}}; {{2}}; j++) {
      const selisih = {{3}};
      untung = {{4}};
    }
  }
  return untung;
}`),
      blanks: [
        slot('Siapkan hasil sebelum ada transaksi.', 'let untung = 0', {
          'const untung = 0': '`const` tidak bisa diisi ulang.',
          'let untung = -1': 'Jika datanya cuma satu, hasilnya jadi `-1`.',
          'let untung = harga[0]': 'Itu harga, bukan untung.',
        }),
        slot('Siapkan penunjuk hari jual.', 'let j = i + 1', {
          'let j = 0': 'Jadi boleh menjual sebelum membeli.',
          'let j = 1': 'Untuk `i` yang besar, jualnya sebelum beli.',
          'const j = i + 1': '`const` tidak bisa dinaikkan.',
        }),
        slot('Kapan loop dalam masih berjalan?', 'j < harga.length', {
          'j < harga.length - 1': 'Hari terakhir tidak pernah jadi hari jual.',
          'j < i': '`j` selalu di kanan `i`, loop tidak jalan.',
          'i < harga.length': '`i` tidak berubah di sini, loop tidak selesai.',
        }),
        slot('Untung untuk pasangan ini?', 'harga[j] - harga[i]', {
          'harga[i] - harga[j]': 'Terbalik.',
          'harga[j] - harga[0]': 'Harga belinya selalu hari pertama.',
          'j - i': 'Itu selisih hari.',
        }),
        slot('Simpan yang terbaik.', 'Math.max(untung, selisih)', {
          'Math.min(untung, selisih)': '`min` menyimpan yang paling rugi.',
          selisih: 'Untung terbaik sebelumnya tertimpa.',
          'untung + selisih': 'Itu menjumlahkan semua pasangan.',
        }),
      ],
      trace: pairTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function untungMaks(harga) {
  {{0}};
  {{1}} {
    {{2}} {
      const selisih = harga[j] - harga[i];
      {{3}};
    }
  }
  {{4}};
}`),
      blanks: [
        slot('Baris untuk menyiapkan hasil.', 'let untung = 0', {
          'const untung = 0': '`const` tidak bisa diisi ulang.',
          'let untung = -1': 'Jika datanya cuma satu, hasilnya jadi `-1`.',
          'let untung = harga[0]': 'Itu harga, bukan untung.',
        }),
        slot('Baris loop untuk hari beli.', 'for (let i = 0; i < harga.length; i++)', {
          'for (let i = 1; i < harga.length; i++)': 'Tidak bisa membeli di hari pertama.',
          'for (const i of harga)': '`i` jadi berisi harga, bukan indeks.',
          'if (harga.length > 1)': '`if` tidak membuat `i`, jadi error.',
        }),
        slot('Baris loop untuk hari jual.', 'for (let j = i + 1; j < harga.length; j++)', {
          'for (let j = 0; j < harga.length; j++)': 'Jadi boleh menjual sebelum membeli.',
          'for (let j = i + 1; j < i; j++)': 'Loop tidak pernah jalan.',
          'for (let j = 0; j < i; j++)': 'Semua penjualan terjadi sebelum pembelian.',
        }),
        slot('Baris yang menyimpan untung terbaik.', 'untung = Math.max(untung, selisih)', {
          'untung = Math.min(untung, selisih)': 'Menyimpan yang paling rugi.',
          'untung = selisih': 'Untung terbaik sebelumnya tertimpa.',
          'untung += selisih': 'Menjumlahkan semua pasangan.',
        }),
        slot('Baris terakhir fungsi.', 'return untung', {
          'return selisih': '`selisih` hanya ada di dalam loop.',
          'return harga': 'Itu seluruh array.',
          'return i': '`i` hanya ada di dalam loop.',
        }),
      ],
      trace: pairTrace,
    }],
  },
  practice: {
    read: {
      args: [[8, 3, 6, 2, 7]],
      predict: { answer: 5, wrong: [6, 4] },
      purpose: slot('`murah` dipakai untuk menyimpan apa?', 'Harga termurah dari hari yang sudah dilihat', {
        'Harga hari sebelumnya': '`Math.min` hanya menggantinya kalau harga baru lebih murah.',
        'Harga hari pertama': 'Isinya diganti begitu ada harga yang lebih murah.',
      }),
      frameLines: [[2, 3], [4, 5, 6], [4, 5, 6], [4, 5, 6], [4, 5, 6, 8]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'for (let i = 1; i < harga.length - 1; i++)',
        inputs: [
          { args: [[2, 9, 1, 5]], got: 7, expected: 7 },
          { args: [[8, 3, 6, 2, 7]], got: 3, expected: 5 },
          { args: [[3, 7, 2, 4]], got: 4, expected: 4 },
        ],
      },
      {
        tier: 'challenge',
        blank: 3,
        option: 'untung = harga[i] - murah',
        inputs: [
          { args: [[1, 4, 8]], got: 7, expected: 7 },
          { args: [[8, 3, 6, 2, 7]], got: 5, expected: 5 },
          { args: [[2, 9, 1, 5]], got: 4, expected: 7 },
        ],
      },
    ],
    change: [
      {
        request: 'Tiap data sekarang berbentuk `{ hari, harga }`, urut dari hari pertama, dan minimal ada satu data. Contoh: `[{ hari: 1, harga: 3 }, { hari: 2, harga: 8 }]` hasilnya `5`.',
        tests: [
          { args: [[{ hari: 1, harga: 8 }, { hari: 2, harga: 3 }, { hari: 3, harga: 6 }, { hari: 4, harga: 2 }, { hari: 5, harga: 7 }]], expected: 5 },
          { args: [[{ hari: 1, harga: 10 }, { hari: 2, harga: 12 }, { hari: 3, harga: 4 }, { hari: 4, harga: 9 }]], expected: 5 },
          { args: [[{ hari: 1, harga: 9 }, { hari: 2, harga: 7 }, { hari: 3, harga: 4 }]], expected: 0 },
          { args: [[{ hari: 1, harga: 5 }]], expected: 0 },
          { args: [[{ hari: 1, harga: 3 }, { hari: 2, harga: 8 }]], expected: 5 },
        ],
        edits: [
          {
            line: 2,
            answer: 'let murah = harga[0].harga;',
            wrongHints: {
              'let murah = harga.harga;': '`harga` itu daftarnya, tidak punya `.harga`: isinya `undefined`.',
              'let murah = harga[0].hari;': 'Yang tersimpan nomor hari, bukan harganya.',
            },
          },
          {
            line: 5,
            answer: 'murah = Math.min(murah, harga[i].harga);',
            wrongHints: {
              'murah = Math.min(murah, harga[i].hari);': 'Nomor hari ikut dianggap sebagai harga.',
              'murah = Math.min(murah.harga, harga[i].harga);': '`murah` seharusnya angka, jadi `murah.harga` isinya `undefined`.',
            },
          },
          {
            line: 6,
            answer: 'untung = Math.max(untung, harga[i].harga - murah);',
            wrongHints: {
              'untung = Math.max(untung, harga[i].hari - murah);': 'Yang dikurangi harga beli malah nomor hari, bukan harga jual.',
              'untung = Math.max(untung, harga[i].harga - murah.harga);': '`murah` seharusnya angka, jadi hasil hitungnya `NaN`.',
            },
          },
        ],
        lineHints: {
          1: 'Daftarnya tetap masuk lewat `harga`, hanya isinya yang berbeda.',
          3: '`untung` tetap angka yang mulai dari `0`.',
          4: 'Tiap data tetap dibaca lewat `harga[i]`, jumlah putarannya sama.',
          8: '`untung` sudah berupa angka, langsung bisa dikembalikan.',
        },
        missed: 'Coba `[{ hari: 1, harga: 10 }, { hari: 2, harga: 12 }, { hari: 3, harga: 4 }, { hari: 4, harga: 9 }]`. Hasilnya harus `5`.',
        why: 'Setiap kali sebuah harga dibaca, ambil `.harga`-nya. Setelah itu `murah` dan `untung` tetap angka biasa.',
      },
      {
        request: 'Sekarang cari rugi terbesar: beli dulu, lalu jual di hari sesudahnya dengan harga lebih rendah. `[8, 3, 6, 2, 7]` hasilnya `6` (beli `8`, jual `2`). Kalau tidak pernah rugi, `0`.',
        tests: [
          { args: [[8, 3, 6, 2, 7]], expected: 6 },
          { args: [[2, 9, 4]], expected: 5 },
          { args: [[1, 5, 9]], expected: 0 },
          { args: [[]], expected: 0 },
        ],
        edits: [
          {
            line: 5,
            answer: 'murah = Math.max(murah, harga[i]);',
            wrongHints: {
              'murah = harga[i];': 'Harga beli jadi selalu harga hari ini, ruginya selalu `0`.',
              'murah = Math.max(untung, harga[i]);': '`untung` bukan harga, jadi harga tertinggi yang lama hilang.',
            },
          },
          {
            line: 6,
            answer: 'untung = Math.max(untung, murah - harga[i]);',
            wrongHints: {
              'untung = Math.min(untung, harga[i] - murah);': '`min` menyimpan yang terkecil, hasilnya tidak pernah lebih dari `0`.',
              'untung = murah - harga[i];': 'Nilai terbesar sebelumnya tertimpa oleh hitungan hari berikutnya.',
            },
          },
        ],
        lineHints: {
          3: 'Belum ada rugi juga berarti `0`.',
          8: 'Yang dikembalikan tetap angka yang disimpan di `untung`.',
        },
        alsoOk: {
          2: 'Bisa juga di sini, tapi urutan baca harganya harus dibalik. Cara lain mengganti dua baris di dalam loop.',
          4: 'Bisa juga di sini, tapi harga awal di `murah` harus ikut diganti.',
        },
        missed: 'Coba `[2, 9, 4]`. Ruginya harus `5`: beli `9`, jual `4`.',
        why: 'Untuk rugi, harga beli terbaik adalah yang termahal sebelumnya. Nama `murah` sekarang berisi harga tertinggi.',
      },
    ],
  },
  siblings: [
    {
      id: 'max-difference',
      title: 'Selisih Naik Terbesar',
      fnName: 'selisihNaik',
      leetcode: { number: 2016, slug: 'maximum-difference-between-increasing-elements' },
      mission: '`arr` berisi suhu yang dicatat berurutan. Kembalikan kenaikan suhu terbesar dari satu catatan ke catatan sesudahnya (tidak harus bersebelahan). Jika suhu tidak pernah naik, kembalikan `-1`.',
      starterCode: 'function selisihNaik(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Ingat angka terkecil di sebelah kiri. Hanya angka yang lebih besar darinya yang membentuk pasangan.',
        'kecil = arr[0]\nhasil = -1\nuntuk tiap x setelah yang pertama:\n  jika x > kecil: hasil = terbesar dari hasil dan x - kecil\n  jika tidak: kecil = x\nkembalikan hasil',
      ],
      tests: [
        { label: '[6, 2, 9, 4]', args: [[6, 2, 9, 4]], expected: 7 },
        { label: '[3, 8, 1, 5]', args: [[3, 8, 1, 5]], expected: 5 },
        { label: 'Turun terus: [9, 6, 2]', args: [[9, 6, 2]], expected: -1, isEdgeCase: true },
        { label: 'Semua sama: [4, 4]', args: [[4, 4]], expected: -1, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[10, 12, 3, 11]', args: [[10, 12, 3, 11]], expected: 8 },
        { label: '[-5, -9, -2]', args: [[-5, -9, -2]], expected: 7 },
      ],
      approaches: [
        { id: 'greedy', label: 'Greedy', complexity: 'O(n)', pattern: /^(?![\s\S]*\bfor\b[\s\S]*\bfor\b)[\s\S]*(\bfor\b|\bwhile\b|\.reduce\b|\.forEach\b)/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Greedy', code: 'function selisihNaik(arr) {\n  let kecil = arr[0];\n  let hasil = -1;\n  for (let i = 1; i < arr.length; i++) {\n    if (arr[i] > kecil) hasil = Math.max(hasil, arr[i] - kecil);\n    else kecil = arr[i];\n  }\n  return hasil;\n}', expectPass: true },
      ],
    },
    {
      id: 'max-consecutive-ones',
      title: 'Deretan Angka Satu Terpanjang',
      fnName: 'satuBeruntun',
      leetcode: { number: 485, slug: 'max-consecutive-ones' },
      mission: '`arr` hanya berisi `0` dan `1`. Kembalikan panjang deretan `1` berurutan yang paling panjang, atau `0` jika tidak ada.',
      starterCode: 'function satuBeruntun(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Simpan dua angka: panjang deretan yang sedang berjalan dan yang terbaik sejauh ini.',
        'jalan = 0\nterbaik = 0\nuntuk tiap x di arr:\n  jika x = 1: jalan naik 1, jika tidak: jalan = 0\n  terbaik = terbesar dari terbaik dan jalan\nkembalikan terbaik',
      ],
      tests: [
        { label: '[1, 0, 1, 1, 1, 0]', args: [[1, 0, 1, 1, 1, 0]], expected: 3 },
        { label: 'Terpanjang di depan: [1, 1, 0, 1]', args: [[1, 1, 0, 1]], expected: 2 },
        { label: 'Tanpa satu: [0, 0]', args: [[0, 0]], expected: 0, isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[0, 1, 1, 1, 1]', args: [[0, 1, 1, 1, 1]], expected: 4 },
        { label: '[1, 1, 1, 0, 1, 1]', args: [[1, 1, 1, 0, 1, 1]], expected: 3 },
      ],
      approaches: [
        { id: 'counter', label: 'Penghitung deretan', complexity: 'O(n)', pattern: /\bfor\b|\bwhile\b|\.reduce\b|\.forEach\b/ },
        { id: 'split', label: 'Pecah string', complexity: 'O(n)', pattern: /\.split\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Penghitung', code: 'function satuBeruntun(arr) {\n  let jalan = 0;\n  let terbaik = 0;\n  for (const x of arr) {\n    jalan = x === 1 ? jalan + 1 : 0;\n    terbaik = Math.max(terbaik, jalan);\n  }\n  return terbaik;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
