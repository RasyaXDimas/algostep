import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  'Cari jumlah terbesar dari deretan elemen yang bersebelahan di `arr`, lalu kembalikan jumlahnya. `arr` minimal berisi satu angka, dan semuanya boleh negatif.';

const kadaneTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { sekarang: 3, terbaik: 3 }, array: [3, -5, 4, -1, 2, -6], note: 'Elemen pertama jadi deretan pertama.' },
  { stepLabel: 'i = 1', variables: { sekarang: -2, terbaik: 3 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 1 }, note: '`3 + (-5) = -2`, lebih baik daripada mulai dari `-5`.' },
  { stepLabel: 'i = 2', variables: { sekarang: 4, terbaik: 4 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 2 }, note: 'Mulai baru dari `4` lebih baik daripada `-2 + 4`.' },
  { stepLabel: 'i = 3', variables: { sekarang: 3, terbaik: 4 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 3 }, note: 'Deretan dilanjutkan: `4 - 1 = 3`.' },
  { stepLabel: 'i = 4', variables: { sekarang: 5, terbaik: 5 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 4 }, note: '`3 + 2 = 5`, rekor baru.' },
  { stepLabel: 'i = 5', variables: { sekarang: -1, terbaik: 5 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 5 }, note: '`sekarang` turun, tetapi `terbaik` tetap `5`.' },
];

const pairTrace: TraceFrame[] = [
  { stepLabel: 'i = 0, j = 0', variables: { jumlah: 3, terbaik: 3 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 0, j: 0 }, note: 'Deretan pertama hanya berisi `3`.' },
  { stepLabel: 'i = 0, j = 2', variables: { jumlah: 2, terbaik: 3 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 0, j: 2 }, note: '`3 - 5 + 4 = 2`, belum mengalahkan `3`.' },
  { stepLabel: 'i = 2, j = 2', variables: { jumlah: 4, terbaik: 4 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 2, j: 2 }, note: '`jumlah` diulang dari `0` untuk awal baru.' },
  { stepLabel: 'i = 2, j = 4', variables: { jumlah: 5, terbaik: 5 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 2, j: 4 }, note: '`4 - 1 + 2 = 5`.' },
  { stepLabel: 'i = 2, j = 5', variables: { jumlah: -1, terbaik: 5 }, array: [3, -5, 4, -1, 2, -6], pointers: { i: 2, j: 5 }, note: 'Semua deretan tetap diperiksa, jadi cara ini `O(n²)`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'max-subarray',
  fnName: 'jumlahMaks',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function jumlahMaks(arr) {
  let sekarang = arr[0];
  let terbaik = {{0}};
  for (let i = {{1}}; i < arr.length; i++) {
    sekarang = Math.max(arr[i], sekarang + {{2}});
    terbaik = Math.max(terbaik, sekarang);
  }
  return terbaik;
}`),
      blanks: [
        slot('Rekor sementara sebelum loop berjalan?', 'arr[0]', {
          '0': 'Jika semua angka negatif, hasilnya salah jadi `0`.',
          'arr.length': 'Itu banyaknya elemen, bukan jumlah.',
        }),
        slot('Elemen pertama sudah dipakai. Mulai dari indeks?', '1', {
          '0': 'Elemen pertama bisa terhitung dua kali, padahal sudah dipakai sebagai nilai awal.',
          'arr.length': 'Loop tidak pernah jalan.',
        }),
        slot('Apa yang ditambahkan ke deretan yang berjalan?', 'arr[i]', {
          i: 'Itu nomor indeks, bukan angkanya.',
          terbaik: '`terbaik` adalah rekor, bukan elemen baru.',
        }),
      ],
      trace: kadaneTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function jumlahMaks(arr) {
  {{0}} sekarang = arr[0];
  let terbaik = arr[0];
  for (let i = 1; i < arr.length; i++) {
    sekarang = Math.{{1}}(arr[i], sekarang + arr[i]);
    terbaik = Math.max({{2}}, sekarang);
  }
  return {{3}};
}`),
      blanks: [
        slot('Keyword untuk variabel yang terus diisi ulang?', 'let', {
          const: '`const` tidak bisa diisi ulang di dalam loop.',
          return: '`return` langsung mengakhiri fungsi.',
          if: '`if` memeriksa syarat, bukan membuat variabel.',
        }),
        slot('Mulai baru atau lanjutkan: pilih yang mana?', 'max', {
          min: 'Itu memilih jumlah yang lebih kecil.',
          abs: '`abs` hanya memakai `arr[i]`, deretan tidak dilanjutkan.',
          round: '`round` hanya membulatkan `arr[i]`.',
        }),
        slot('`sekarang` dibandingkan dengan apa?', 'terbaik', {
          'arr[i]': 'Rekor lama terlupakan.',
          '0': 'Rekor lama hilang, dan hasil negatif jadi `0`.',
          'arr[0]': 'Rekor lama hilang, yang diingat hanya elemen pertama.',
        }),
        slot('Apa yang dikembalikan?', 'terbaik', {
          sekarang: 'Itu deretan terakhir, belum tentu yang terbesar.',
          'arr[i]': '`i` sudah tidak ada di luar loop.',
          'arr[0]': 'Itu hanya elemen pertama.',
        }),
      ],
      trace: kadaneTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function jumlahMaks(arr) {
  {{0}};
  {{1}};
  for (let i = 1; {{2}}; i++) {
    {{3}};
    {{4}};
  }
  {{5}};
}`),
      blanks: [
        slot('Siapkan jumlah deretan yang sedang berjalan.', 'let sekarang = arr[0]', {
          'let sekarang = 0': 'Elemen pertama tidak ikut dihitung.',
          'const sekarang = arr[0]': '`const` tidak bisa diisi ulang.',
          'let sekarang = arr': 'Itu seluruh array, bukan angka.',
        }),
        slot('Siapkan rekor sementara.', 'let terbaik = arr[0]', {
          'let terbaik = 0': 'Jika semua negatif, hasilnya salah jadi `0`.',
          'const terbaik = arr[0]': '`const` tidak bisa diisi ulang.',
          'let terbaik = arr.length': 'Itu banyaknya elemen.',
        }),
        slot('Kapan loop masih berjalan?', 'i < arr.length', {
          'i < arr.length - 1': 'Elemen terakhir terlewat.',
          'i <= arr.length': 'Membaca di luar array, hasilnya `NaN`.',
          'i < terbaik': 'Itu membandingkan indeks dengan jumlah.',
        }),
        slot('Lanjutkan deretan atau mulai dari elemen ini.', 'sekarang = Math.max(arr[i], sekarang + arr[i])', {
          'sekarang = sekarang + arr[i]': 'Tidak pernah mulai baru, beban negatif terbawa.',
          'sekarang = Math.max(arr[i], sekarang)': 'Elemen tidak pernah dijumlahkan.',
          'sekarang = Math.min(arr[i], sekarang + arr[i])': '`min` memilih jumlah yang lebih kecil.',
        }),
        slot('Simpan jumlah terbesar yang pernah ada.', 'terbaik = Math.max(terbaik, sekarang)', {
          'terbaik = sekarang': 'Rekor lama tertimpa.',
          'terbaik = Math.max(terbaik, arr[i])': 'Hanya melihat satu elemen, bukan jumlah deretan.',
          'terbaik += sekarang': 'Jumlah deretan malah ditumpuk.',
        }),
        slot('Baris terakhir fungsi.', 'return terbaik', {
          'return sekarang': 'Itu deretan terakhir saja.',
          'return arr[0]': 'Itu hanya elemen pertama.',
          'return terbaik + sekarang': 'Rekor tidak perlu ditambah apa pun.',
        }),
      ],
      trace: kadaneTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function jumlahMaks(arr) {
  {{0}};
  let terbaik = arr[0];
  {{1}} {
    {{2}};
    {{3}};
  }
  {{4}};
}`),
      blanks: [
        slot('Baris untuk deretan pertama.', 'let sekarang = arr[0]', {
          'let sekarang = arr.length': 'Itu banyaknya elemen, bukan nilainya.',
          'const sekarang = arr[0]': '`const` tidak bisa diisi ulang.',
          'let sekarang = arr': 'Itu seluruh array.',
        }),
        slot('Baris loop untuk elemen berikutnya.', 'for (let i = 1; i < arr.length; i++)', {
          'for (let i = 0; i < arr.length; i++)': 'Elemen pertama bisa terhitung dua kali.',
          'for (let i = 1; i < arr.length - 1; i++)': 'Elemen terakhir terlewat.',
          'for (const i of arr)': '`i` jadi berisi nilai, bukan indeks.',
        }),
        slot('Lanjutkan deretan atau mulai baru.', 'sekarang = Math.max(arr[i], sekarang + arr[i])', {
          'sekarang = sekarang + arr[i]': 'Tidak pernah mulai baru.',
          'sekarang = Math.max(arr[i], sekarang)': 'Elemen tidak pernah dijumlahkan.',
          'sekarang = Math.max(0, sekarang + arr[i])': 'Jika semua negatif, `sekarang` jadi `0`.',
        }),
        slot('Baris yang menyimpan rekor.', 'terbaik = Math.max(terbaik, sekarang)', {
          'terbaik = sekarang': 'Rekor lama tertimpa.',
          'terbaik = Math.max(terbaik, arr[i])': 'Hanya melihat satu elemen.',
          'terbaik += sekarang': 'Jumlah deretan malah ditumpuk.',
        }),
        slot('Baris terakhir fungsi.', 'return terbaik', {
          'return sekarang': 'Itu deretan terakhir saja.',
          'return arr': 'Itu masukannya.',
          'return Math.max(arr[0], sekarang)': 'Rekor di tengah array terlupakan.',
        }),
      ],
      trace: kadaneTrace,
    },
    prehard: {
      mission,
      headerLine: 'function jumlahMaks(arr) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        chain([
          ['let', 'Siapkan variabel pertama. Nilainya akan berubah.', { const: '`const` tidak bisa diisi ulang.', var: 'Hindari `var`.', return: 'Belum ada yang dikembalikan.' }],
          ['sekarang', 'Nama untuk jumlah deretan yang berjalan.', { arr: '`arr` sudah dipakai parameter.', for: '`for` adalah keyword.', return: '`return` adalah keyword.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['arr[0]', 'Deretan pertama berisi apa?', { '0': 'Elemen pertama tidak ikut.', arr: 'Itu seluruh array.', 'arr.length': 'Itu banyaknya elemen.' }],
          ';',
          ['let', 'Siapkan rekor.', { const: '`const` tidak bisa diisi ulang.', var: 'Hindari `var`.', if: 'Belum ada yang diperiksa.' }],
          ['terbaik', 'Nama untuk rekor.', { sekarang: '`sekarang` sudah dipakai.', arr: '`arr` sudah dipakai.', return: '`return` adalah keyword.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '-=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['arr[0]', 'Rekor pertama?', { '0': 'Salah jika semua angka negatif.', arr: 'Itu seluruh array.', 'arr.length': 'Itu banyaknya elemen.' }],
          ';',
          ['for', 'Telusuri elemen berikutnya.', { if: '`if` hanya sekali.', return: 'Belum ada hasil.', const: '`const` membuat variabel.' }],
          '(',
          ['let', 'Siapkan penunjuk.', { const: '`const` tidak bisa dinaikkan.', var: '`var` bocor keluar loop.', new: '`new` membuat object.' }],
          ['i', 'Nama penunjuk.', { arr: '`arr` adalah array-nya.', sekarang: '`sekarang` adalah jumlah.', terbaik: '`terbaik` adalah rekor.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
          ['1', 'Elemen pertama sudah dipakai. Mulai dari?', { '0': 'Elemen pertama bisa terhitung dua kali.', 'arr.length': 'Loop tidak jalan.', '-1': 'Indeks `-1` tidak ada.' }],
          ';',
          ['i', 'Kondisi: apa yang dibandingkan?', { sekarang: 'Bandingkan indeksnya.', terbaik: 'Loop dibatasi panjang array.', let: 'Sudah dideklarasikan.' }],
          ['<', 'Pembandingnya.', { '<=': 'Membaca di luar array.', '>': 'Loop tidak jalan.', '=': '`=` mengisi nilai.' }],
          ['arr.length', 'Batasnya.', { arr: 'Yang dibutuhkan panjangnya.', terbaik: 'Itu jumlah, bukan panjang.', '0': '`i < 0` tidak pernah benar.' }],
          ';',
          ['i', 'Yang diperbarui tiap putaran.', { sekarang: 'Diisi di badan loop.', terbaik: 'Diisi di badan loop.', arr: 'Array tidak bisa di-increment.' }],
          ['++', 'Bagaimana `i` berubah?', { '--': '`i` mundur terus, `i < arr.length` selalu benar, loop tidak berhenti.', '+': '`+` saja tidak mengubah `i`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
          ')', '{',
          ['sekarang', 'Apa yang diputuskan lebih dulu?', { terbaik: 'Rekor dicek setelah deretan diperbarui.', arr: 'Array tidak diubah.', return: 'Loop belum selesai.' }],
          ['=', 'Isi nilai barunya.', { '===': '`===` membandingkan.', '+=': 'Jumlah lama terhitung dua kali.', '-=': 'Jumlahnya jadi dikurangi.' }],
          ['Math.max', 'Pilih yang lebih besar.', { 'Math.min': 'Itu memilih yang lebih kecil.', 'Math.abs': 'Hanya melihat satu angka.', 'Math.floor': 'Hanya membulatkan.' }],
          '(',
          ['arr[i]', 'Pilihan pertama: mulai baru dari mana?', { i: 'Itu indeks, bukan angkanya.', 'arr[0]': 'Selalu elemen pertama.', terbaik: 'Rekor bukan awal deretan.' }],
          ',',
          ['sekarang', 'Pilihan kedua: lanjutkan apa?', { terbaik: 'Yang dilanjutkan deretan, bukan rekor.', arr: 'Itu seluruh array.', i: 'Itu indeks.' }],
          ['+', 'Gabungkan dengan elemen baru.', { '-': 'Elemen baru malah dikurangkan.', '*': 'Yang dicari jumlah.', '/': 'Yang dicari jumlah.' }],
          ['arr[i]', 'Elemen mana yang ditambahkan?', { i: 'Itu indeks.', 'arr[0]': 'Selalu elemen pertama.', terbaik: 'Itu rekor.' }],
          ')', ';',
          ['terbaik', 'Sekarang perbarui rekor.', { sekarang: 'Sudah diperbarui.', arr: 'Array tidak diubah.', return: 'Loop belum selesai.' }],
          ['=', 'Isi nilai barunya.', { '===': '`===` membandingkan.', '+=': 'Rekor malah ditumpuk.', '-=': 'Rekor malah berkurang.' }],
          ['Math.max', 'Rekor menyimpan yang…', { 'Math.min': 'Itu menyimpan yang terkecil.', 'Math.abs': 'Hanya melihat satu angka.', 'Math.round': 'Hanya membulatkan.' }],
          '(',
          ['terbaik', 'Bandingkan rekor lama…', { 'arr[0]': 'Rekor lama terlupakan.', i: 'Itu indeks.', arr: 'Itu seluruh array.' }],
          ',',
          ['sekarang', '…dengan apa?', { 'arr[i]': 'Itu satu elemen, bukan jumlah deretan.', i: 'Itu indeks.', arr: 'Itu seluruh array.' }],
          ')', ';', '}',
          ['return', 'Semua elemen sudah diperiksa.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['terbaik', 'Apa yang dikembalikan?', { sekarang: 'Itu deretan terakhir saja.', arr: 'Itu masukannya.', i: '`i` sudah tidak ada.' }],
          ';',
        ]),
        's2',
        {
          kadane: 'Kali ini cukup satu loop: di tiap angka, putuskan lanjut atau mulai baru. Apa nama variabel pertamanya?',
          nested: 'Kali ini coba semua deretan dari setiap titik awal. Di luar loop hanya rekornya yang disimpan. Apa namanya?',
        },
        'terbaik',
        { arr: '`arr` sudah dipakai parameter.', for: '`for` adalah keyword, bukan nama.' },
        [
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
            ['arr[0]', 'Rekor pertama?', { '0': 'Salah jika semua angka negatif.', arr: 'Itu seluruh array.', 'arr.length': 'Itu banyaknya elemen.' }],
            ';',
            ['for', 'Telusuri setiap titik awal deretan.', { if: '`if` hanya jalan sekali.', return: 'Belum ada hasil.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let', 'Siapkan penunjuk awal.', { const: '`const` tidak bisa dinaikkan.', new: '`new` membuat object.', return: 'Header loop belum selesai.' }],
            ['i', 'Nama penunjuk awal.', { arr: '`arr` adalah array-nya.', terbaik: '`terbaik` sudah dipakai untuk rekor.', '0': 'Angka bukan nama variabel.' }],
            ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
            ['0', 'Titik awal pertama di indeks berapa?', { '1': 'Deretan dari indeks `0` terlewat.', 'arr.length': 'Loop tidak jalan.', 'arr[0]': 'Itu isi array, bukan indeks.' }],
            ';',
            ['i', 'Kondisi: apa yang dibandingkan?', { arr: 'Bandingkan indeksnya.', terbaik: 'Loop dibatasi panjang array.', let: 'Sudah dideklarasikan.' }],
            ['<', 'Pembandingnya.', { '>': 'Loop tidak jalan.', '=': '`=` mengisi nilai.', '===': 'Loop hanya jalan jika array kosong.' }],
            ['arr.length', 'Batasnya.', { arr: 'Yang dibutuhkan panjangnya.', terbaik: 'Itu jumlah, bukan panjang.', '0': 'Loop tidak pernah jalan.' }],
            ';',
            ['i', 'Yang diperbarui tiap putaran.', { arr: 'Array tidak bisa di-increment.', terbaik: 'Rekor diisi di badan loop.', j: '`j` belum dibuat di sini.' }],
            ['++', 'Bagaimana `i` berubah?', { '--': '`i` mundur terus, loop tidak berhenti.', '+': '`+` saja tidak mengubah `i`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
            ')', '{',
            ['let', 'Tiap titik awal punya jumlah sendiri yang terus berubah.', { const: '`const` tidak bisa ditambah.', new: '`new` membuat object.', return: 'Deretannya belum dijumlahkan.' }],
            ['jumlah', 'Nama untuk total angka di deretan ini.', { terbaik: 'Rekor di luar loop jadi tertutupi.', arr: '`arr` sudah dipakai untuk masukan.', i: '`i` sudah dipakai untuk titik awal.' }],
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '-=': 'Belum punya nilai.' }],
            ['0', 'Sebelum menjumlahkan apa pun, nilainya?', { 'arr[i]': 'Angka itu jadi terhitung dua kali.', 'arr[0]': 'Elemen pertama ikut di tiap deretan.', terbaik: 'Rekor lama ikut terjumlah.' }],
            ';',
            ['for', 'Perpanjang deretan satu angka demi satu.', { if: '`if` hanya menambah satu angka.', return: 'Deretannya belum dijumlahkan.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let', 'Siapkan penunjuk ujung deretan.', { const: '`const` tidak bisa dinaikkan.', new: '`new` membuat object.', return: 'Header loop belum selesai.' }],
            ['j', 'Nama penunjuk ujung.', { i: '`i` masih dipakai loop luar.', arr: '`arr` adalah array-nya.', jumlah: '`jumlah` sudah dipakai.' }],
            ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
            ['i', 'Deretan ini dijumlahkan mulai dari indeks?', { '0': 'Selalu mulai dari depan, bukan dari titik awal.', 'i + 1': 'Angka di titik awal tidak ikut.', 'arr.length': 'Itu sudah di luar array.' }],
            ';',
            ['j', 'Kondisi: apa yang dibandingkan?', { i: '`i` tidak berubah di loop ini, jadi loop tidak berhenti.', arr: 'Bandingkan indeksnya.', jumlah: 'Loop dibatasi panjang array.' }],
            ['<', 'Pembandingnya.', { '<=': 'Membaca di luar array, jumlahnya jadi `NaN`.', '>': 'Loop tidak jalan.', '=': '`=` mengisi nilai.' }],
            ['arr.length', 'Batasnya.', { i: '`j` mulai dari `i`, loop tidak jalan.', arr: 'Yang dibutuhkan panjangnya.', terbaik: 'Itu jumlah, bukan panjang.' }],
            ';',
            ['j', 'Yang diperbarui tiap putaran.', { i: '`j` jadi tidak pernah maju.', arr: 'Array tidak bisa di-increment.', jumlah: 'Jumlah diisi di badan loop.' }],
            ['++', 'Bagaimana `j` berubah?', { '--': '`j` mundur ke luar array, loop tidak berhenti.', '+': '`+` saja tidak mengubah `j`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
            ')', '{',
            ['jumlah', 'Apa yang bertambah dulu?', { terbaik: 'Rekor bukan tempat menjumlahkan.', arr: 'Array masukan jangan diubah.', j: '`j` diubah oleh `for`.' }],
            ['+=', 'Tambahkan ke jumlah sebelumnya.', { '===': '`===` hanya membandingkan, nilainya tidak berubah.', '-=': 'Angkanya malah dikurangkan.', '*=': 'Yang dicari jumlah, bukan hasil kali.' }],
            ['arr[j]', 'Angka mana yang ditambahkan?', { 'arr[i]': 'Angka awal dijumlahkan berulang.', j: 'Itu indeks, bukan angkanya.', 'arr[0]': 'Selalu elemen pertama.' }],
            ';',
            ['terbaik', 'Sekarang perbarui rekor.', { jumlah: 'Jumlahnya jadi tertimpa.', i: '`i` diubah oleh `for`.', return: 'Loop belum selesai.' }],
            ['=', 'Isi nilai barunya.', { '===': '`===` membandingkan.', '+=': 'Rekor malah ditumpuk.', '-=': 'Rekor malah berkurang.' }],
            ['Math.max', 'Rekor menyimpan yang…', { 'Math.min': 'Itu menyimpan yang terkecil.', 'Math.abs': 'Hanya melihat satu angka.', 'Math.round': 'Hanya membulatkan.' }],
            '(',
            ['terbaik', 'Bandingkan rekor lama…', { 'arr[0]': 'Rekor lama terlupakan.', 'arr[j]': 'Itu satu angka, bukan rekor lama.', i: 'Itu indeks.' }],
            ',',
            ['jumlah', '…dengan apa?', { 'arr[j]': 'Itu satu angka, bukan jumlah deretan.', j: 'Itu indeks.', 'arr[i]': 'Itu hanya angka di titik awal.' }],
            ')', ';', '}', '}',
            ['return', 'Semua deretan sudah dicoba.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
            ['terbaik', 'Apa yang dikembalikan?', { jumlah: '`jumlah` hanya ada di dalam loop.', arr: 'Itu masukannya.', i: '`i` sudah tidak ada.' }],
            ';',
        ],
      ),
      pool: [],
      traceByBranch: { kadane: kadaneTrace, nested: pairTrace },
    },
    hard: {
      mission,
      starterCode: 'function jumlahMaks(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Di tiap elemen hanya ada dua pilihan: sambung ke deretan sebelumnya, atau mulai deretan baru dari elemen ini. Menyambung hanya menguntungkan kalau jumlah deretan sebelumnya positif.',
        'sekarang = arr[0]\nterbaik = arr[0]\nuntuk tiap indeks i mulai 1:\n  sekarang = terbesar dari arr[i] dan sekarang + arr[i]\n  terbaik = terbesar dari terbaik dan sekarang\nkembalikan terbaik',
      ],
      tests: [
        { label: '[3, -5, 4, -1, 2, -6]', args: [[3, -5, 4, -1, 2, -6]], expected: 5 },
        { label: '[2, 3, 4]', args: [[2, 3, 4]], expected: 9 },
        { label: 'Semua negatif: [-7, -2, -9]', args: [[-7, -2, -9]], expected: -2, isEdgeCase: true },
        { label: 'Satu elemen: [6]', args: [[6]], expected: 6, isEdgeCase: true },
        { label: 'Terbaik di depan: [8, -10, 3]', args: [[8, -10, 3]], expected: 8 },
      ],
      hiddenTests: [
        { label: '[-4, 5, -2, 6, -8, 1]', args: [[-4, 5, -2, 6, -8, 1]], expected: 9 },
        { label: '[-3, -8, 5]', args: [[-3, -8, 5]], expected: 5 },
        { label: '[-1]', args: [[-1]], expected: -1 },
      ],
      approaches: [
        { id: 'kadane', label: 'Kadane', complexity: 'O(n)', pattern: /^(?![\s\S]*\bfor\b[\s\S]*\b(for|while)\b)[\s\S]*(\bfor\b|\bwhile\b|\.reduce\b|\.forEach\b)/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\b(for|while)\b/, note: 'Benar, tetapi lambat untuk array besar. Coba putuskan di tiap elemen: lanjut atau mulai baru.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Kadane',
          code: 'function jumlahMaks(arr) {\n  let sekarang = arr[0];\n  let terbaik = arr[0];\n  for (let i = 1; i < arr.length; i++) {\n    sekarang = Math.max(arr[i], sekarang + arr[i]);\n    terbaik = Math.max(terbaik, sekarang);\n  }\n  return terbaik;\n}',
          expectPass: true,
        },
        {
          name: 'Dua loop',
          code: 'function jumlahMaks(arr) {\n  let terbaik = arr[0];\n  for (let i = 0; i < arr.length; i++) {\n    let jumlah = 0;\n    for (let j = i; j < arr.length; j++) {\n      jumlah += arr[j];\n      terbaik = Math.max(terbaik, jumlah);\n    }\n  }\n  return terbaik;\n}',
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function jumlahMaks(arr) {
  let terbaik = arr[0];
  for (let i = 0; i < arr.length; i++) {
    let jumlah = {{0}};
    for (let j = {{1}}; j < arr.length; j++) {
      jumlah {{2}} arr[j];
      terbaik = Math.max(terbaik, {{3}});
    }
  }
  return terbaik;
}`),
      blanks: [
        slot('Sebelum menjumlahkan deretan baru, nilainya?', '0', {
          'arr[i]': '`arr[i]` jadi terhitung dua kali.',
          terbaik: 'Rekor lama ikut terjumlah.',
          'arr[0]': 'Elemen pertama ikut terjumlah di tiap deretan.',
        }),
        slot('Deretan yang dimulai di `i` dijumlahkan dari indeks?', 'i', {
          '0': 'Selalu mulai dari depan, bukan dari `i`.',
          'i + 1': '`arr[i]` tidak ikut dijumlahkan.',
          'arr.length - 1': 'Hanya menambahkan elemen terakhir.',
        }),
        slot('Bagaimana `arr[j]` digabung ke `jumlah`?', '+=', {
          '=': '`jumlah` hanya berisi satu elemen.',
          '-=': 'Elemennya malah dikurangkan.',
          '*=': 'Yang dicari jumlah, bukan hasil kali.',
        }),
        slot('Apa yang dibandingkan dengan rekor?', 'jumlah', {
          'arr[j]': 'Hanya satu elemen, bukan jumlah deretan.',
          j: 'Itu nomor indeks.',
          'arr[i]': 'Hanya elemen awal deretan.',
        }),
      ],
      trace: pairTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function jumlahMaks(arr) {
  {{0}};
  for (let i = 0; i < arr.length; i++) {
    {{1}};
    for ({{2}}; j < arr.length; j++) {
      {{3}};
      {{4}};
    }
  }
  return terbaik;
}`),
      blanks: [
        slot('Siapkan rekor sementara.', 'let terbaik = arr[0]', {
          'let terbaik = 0': 'Jika semua negatif, hasilnya salah jadi `0`.',
          'const terbaik = arr[0]': '`const` tidak bisa diisi ulang.',
          'let terbaik = arr.length': 'Itu banyaknya elemen.',
        }),
        slot('Siapkan jumlah untuk deretan baru.', 'let jumlah = 0', {
          'let jumlah = arr[i]': '`arr[i]` jadi terhitung dua kali.',
          'let jumlah = arr[0]': 'Elemen pertama ikut di tiap deretan.',
          'const jumlah = 0': '`const` tidak bisa ditambah.',
        }),
        slot('Siapkan penunjuk ujung deretan.', 'let j = i', {
          'let j = i + 1': '`arr[i]` tidak ikut dijumlahkan.',
          'let j = 0': 'Selalu mulai dari depan, bukan dari `i`.',
          'const j = i': '`const` tidak bisa dinaikkan.',
        }),
        slot('Perpanjang deretan.', 'jumlah += arr[j]', {
          'jumlah = arr[j]': 'Jumlah sebelumnya hilang.',
          'jumlah += j': 'Yang dijumlahkan indeksnya.',
          'jumlah += arr[i]': 'Elemen awal dijumlahkan berulang.',
        }),
        slot('Simpan yang terbesar.', 'terbaik = Math.max(terbaik, jumlah)', {
          'terbaik = jumlah': 'Rekor lama tertimpa.',
          'terbaik = Math.min(terbaik, jumlah)': '`min` menyimpan yang terkecil.',
          'terbaik += jumlah': 'Jumlah semua deretan ditumpuk.',
        }),
      ],
      trace: pairTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function jumlahMaks(arr) {
  let terbaik = arr[0];
  {{0}} {
    {{1}};
    {{2}} {
      {{3}};
      {{4}};
    }
  }
  return terbaik;
}`),
      blanks: [
        slot('Baris loop untuk titik awal deretan.', 'for (let i = 0; i < arr.length; i++)', {
          'for (let i = 1; i < arr.length; i++)': 'Deretan dari indeks `0` terlewat.',
          'for (let i = 0; i < arr.length - 1; i++)': 'Deretan dari elemen terakhir terlewat.',
          'if (arr.length > 0)': '`if` tidak membuat `i`, jadi error.',
        }),
        slot('Baris untuk jumlah deretan baru.', 'let jumlah = 0', {
          'let jumlah = arr[i]': '`arr[i]` terhitung dua kali.',
          'const jumlah = 0': '`const` tidak bisa ditambah.',
          'let jumlah = terbaik': 'Rekor lama ikut terjumlah.',
        }),
        slot('Baris loop untuk ujung deretan.', 'for (let j = i; j < arr.length; j++)', {
          'for (let j = i + 1; j < arr.length; j++)': '`arr[i]` tidak ikut.',
          'for (let j = 0; j < arr.length; j++)': 'Tidak dimulai dari `i`.',
          'for (let j = i; j < i; j++)': 'Loop tidak pernah jalan.',
        }),
        slot('Baris yang memperpanjang deretan.', 'jumlah += arr[j]', {
          'jumlah = arr[j]': 'Jumlah sebelumnya hilang.',
          'jumlah += arr[i]': 'Elemen awal dijumlahkan berulang.',
          'jumlah += j': 'Yang dijumlahkan indeksnya.',
        }),
        slot('Baris yang menyimpan rekor.', 'terbaik = Math.max(terbaik, jumlah)', {
          'terbaik = jumlah': 'Rekor lama tertimpa.',
          'terbaik = Math.max(terbaik, arr[j])': 'Hanya melihat satu elemen.',
          'terbaik += jumlah': 'Jumlah semua deretan ditumpuk.',
        }),
      ],
      trace: pairTrace,
    }],
  },
  practice: {
    read: {
      args: [[3, -5, 4, -1, 2, -6]],
      predict: { answer: 5, wrong: [4, 9] },
      purpose: slot('`sekarang` dipakai untuk menyimpan apa?', 'Jumlah terbesar deretan yang berakhir di angka ini', {
        'Jumlah terbesar yang pernah ditemukan': 'Rekor itu disimpan di `terbaik`. `sekarang` bisa turun lagi.',
        'Jumlah semua angka yang sudah dilihat': '`sekarang` bisa membuang angka lama dan mulai baru.',
      }),
      frameLines: [[2, 3], [4, 5, 6], [4, 5, 6], [4, 5, 6], [4, 5, 6], [4, 5, 6, 8]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 2,
        option: 'sekarang = sekarang + arr[i]',
        inputs: [
          { args: [[5, -8, 3]], got: 5, expected: 5 },
          { args: [[-2, 4, 1]], got: 3, expected: 5 },
          { args: [[4, -1, 2]], got: 5, expected: 5 },
        ],
      },
      {
        tier: 'challenge',
        blank: 3,
        option: 'terbaik = sekarang',
        inputs: [
          { args: [[-4, 5]], got: 5, expected: 5 },
          { args: [[2, -5, 6]], got: 6, expected: 6 },
          { args: [[5, -9, 2]], got: 2, expected: 5 },
        ],
      },
    ],
    change: [
      {
        request: 'Sekarang cari jumlah yang paling kecil dari deretan angka yang bersebelahan.',
        tests: [
          { args: [[2, -3, 1, -4, 5]], expected: -6 },
          { args: [[-2, -3]], expected: -5 },
          { args: [[4, 1, 3]], expected: 1 },
          { args: [[-5, 9]], expected: -5 },
        ],
        edits: [
          {
            line: 5,
            answer: 'sekarang = Math.min(arr[i], sekarang + arr[i]);',
            wrongHints: {
              'sekarang = Math.min(arr[i], sekarang);': 'Angka tidak pernah dijumlahkan, jadi deretannya cuma satu angka.',
              'sekarang = sekarang + arr[i];': 'Tidak pernah mulai baru, angka positif di depan ikut terbawa.',
            },
          },
          {
            line: 6,
            answer: 'terbaik = Math.min(terbaik, sekarang);',
            wrongHints: {
              'terbaik = sekarang;': 'Rekor lama tertimpa, yang tersisa hanya deretan terakhir.',
              'terbaik = Math.min(terbaik, arr[i]);': 'Yang dicatat hanya satu angka, bukan jumlah deretan.',
            },
          },
        ],
        lineHints: {
          2: 'Deretan pertama tetap berisi angka pertama.',
          3: 'Angka pertama juga rekor awal yang pas untuk jumlah terkecil.',
          4: 'Semua angka tetap perlu diperiksa satu per satu.',
          8: '`terbaik` tetap yang dikembalikan. Yang perlu berubah adalah cara mengisinya.',
        },
        missed: 'Coba `[2, -3, 1, -4, 5]`. Jawabannya harus `-6`.',
        why: 'Di dua tempat memilih, pilih yang lebih kecil: saat memutuskan lanjut atau mulai baru, dan saat mencatat rekor.',
      },
      {
        request: 'Sekarang boleh tidak mengambil angka sama sekali, dan jumlahnya `0`. Jadi hasilnya tidak pernah di bawah `0`. Misalnya `[-4, -2]` menghasilkan `0`.',
        tests: [
          { args: [[-4, -2]], expected: 0 },
          { args: [[7, -9]], expected: 7 },
          { args: [[7]], expected: 7 },
          { args: [[-3]], expected: 0 },
          { args: [[3, -5, 4, -1, 2, -6]], expected: 5 },
        ],
        edits: [
          {
            line: 3,
            answer: 'let terbaik = Math.max(0, arr[0]);',
            wrongHints: {
              'let terbaik = 0;': 'Angka pertama tidak ikut dicatat: `[7, -9]` menghasilkan `0`.',
              'let terbaik = Math.min(0, arr[0]);': '`min` memilih yang lebih kecil, jadi rekor awalnya bisa negatif.',
            },
          },
        ],
        lineHints: {
          1: 'Masukannya tetap sama. Yang berubah hanya batas bawah hasilnya.',
        },
        alsoOk: {
          2: 'Bisa juga di sini, dengan mulai dari `0`. Tapi perulangannya dan satu baris lain harus ikut diganti.',
          4: 'Bisa juga di sini, dengan mengulang dari angka pertama. Tapi dua baris lain harus ikut diganti.',
          5: 'Bisa juga di sini, tapi nilai awal `sekarang` dan perulangannya harus ikut diganti.',
          6: 'Bisa juga di sini, dengan ikut membandingkan `0`. Tapi nilai awal `sekarang` dan perulangannya harus ikut diganti.',
          8: 'Bisa juga di sini dengan membatasi hasil akhirnya. Tapi coba buat `terbaik` benar sejak awal.',
        },
        missed: 'Coba `[-4, -2]` dan `[7, -9]`. Jawabannya harus `0` dan `7`.',
        why: 'Tanpa mengambil angka pun jumlahnya `0`, jadi rekor awal tidak boleh di bawah `0`. Angka pertama tetap ikut dibandingkan.',
      },
    ],
  },
  siblings: [
    {
      id: 'house-robber',
      title: 'Panen Tanpa Bersebelahan',
      fnName: 'hasilMaks',
      leetcode: { number: 198, slug: 'house-robber' },
      mission: 'Tiap `kebun[i]` adalah hasil panen (tidak negatif), dan dua kebun bersebelahan tidak boleh dipanen sekaligus. Kembalikan total panen terbesar, atau `0` jika tidak ada kebun.',
      starterCode: 'function hasilMaks(kebun) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Di tiap kebun ada dua pilihan. Lewati: total terbaik tetap. Panen: kebun tepat sebelumnya tidak boleh ikut, jadi ambil total terbaik sampai dua kebun ke belakang lalu tambah kebun ini.',
        'dua = 0\nsatu = 0\nuntuk tiap x di kebun:\n  baru = terbesar dari satu dan dua + x\n  dua = satu\n  satu = baru\nkembalikan satu',
      ],
      tests: [
        { label: '[4, 10, 3, 1, 5]', args: [[4, 10, 3, 1, 5]], expected: 15 },
        { label: '[6, 1, 2, 8]', args: [[6, 1, 2, 8]], expected: 14 },
        { label: 'Satu kebun: [7]', args: [[7]], expected: 7, isEdgeCase: true },
        { label: 'Tidak ada kebun', args: [[]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[5, 9]', args: [[5, 9]], expected: 9 },
        { label: '[3, 3, 4, 3, 3]', args: [[3, 3, 4, 3, 3]], expected: 10 },
      ],
      approaches: [
        { id: 'rolling', label: 'Dua variabel', complexity: 'O(n)', pattern: /^(?![\s\S]*(\w\[[^\]]*\]\s*=(?!=)|\.push\s*\())[\s\S]*(\bfor\b|\bwhile\b|\.reduce\b|\.forEach\b)/ },
        { id: 'table', label: 'Tabel DP', complexity: 'O(n)', pattern: /\w\[[^\]]*\]\s*=(?!=)|\.push\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Dua variabel', code: 'function hasilMaks(kebun) {\n  let dua = 0;\n  let satu = 0;\n  for (const x of kebun) {\n    const baru = Math.max(satu, dua + x);\n    dua = satu;\n    satu = baru;\n  }\n  return satu;\n}', expectPass: true },
      ],
    },
    {
      id: 'longest-increasing-run',
      title: 'Deretan Naik Terpanjang',
      fnName: 'naikTerpanjang',
      leetcode: { number: 674, slug: 'longest-continuous-increasing-subsequence' },
      mission: 'Kembalikan panjang deretan bersebelahan terpanjang di `arr` yang terus naik (tiap elemen lebih besar dari sebelumnya). Array kosong menghasilkan `0`.',
      starterCode: 'function naikTerpanjang(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Sama seperti Kadane: di tiap elemen, lanjutkan deretan kalau elemen ini lebih besar dari sebelumnya, kalau tidak mulai baru dengan panjang `1`.',
        'panjang = 0\nterbaik = 0\nuntuk tiap indeks i:\n  jika i > 0 dan arr[i] > arr[i-1]: panjang naik 1, jika tidak: panjang = 1\n  terbaik = terbesar dari terbaik dan panjang\nkembalikan terbaik',
      ],
      tests: [
        { label: '[2, 5, 9, 1, 3]', args: [[2, 5, 9, 1, 3]], expected: 3 },
        { label: 'Terpanjang di ujung: [8, 1, 4, 6, 7]', args: [[8, 1, 4, 6, 7]], expected: 4 },
        { label: 'Angka sama: [5, 5, 5]', args: [[5, 5, 5]], expected: 1, isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[9, 7, 4]', args: [[9, 7, 4]], expected: 1 },
        { label: '[1, 2, 2, 3, 4]', args: [[1, 2, 2, 3, 4]], expected: 3 },
      ],
      approaches: [
        { id: 'run', label: 'Penghitung deretan', complexity: 'O(n)', pattern: /^(?![\s\S]*\bfor\b[\s\S]*\b(for|while)\b)[\s\S]*(\bfor\b|\bwhile\b|\.reduce\b|\.forEach\b)/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*(\bfor\b|\bwhile\b)/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Penghitung', code: 'function naikTerpanjang(arr) {\n  let panjang = 0;\n  let terbaik = 0;\n  for (let i = 0; i < arr.length; i++) {\n    panjang = i > 0 && arr[i] > arr[i - 1] ? panjang + 1 : 1;\n    terbaik = Math.max(terbaik, panjang);\n  }\n  return terbaik;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
