import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  'Sebuah tangga punya `n` anak tangga (`n` minimal `1`), dan tiap langkah naik `1` atau `2`. Kembalikan banyaknya cara berbeda untuk sampai ke atas.';

const rollingTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 6, sebelum: 1, sekarang: 1 }, note: '`sebelum` cara untuk `0` anak tangga, `sekarang` cara untuk `1` anak tangga.' },
  { stepLabel: 'i = 2', variables: { n: 6, sebelum: 1, sekarang: 2 }, note: 'Tangga `2`: `1 + 1 = 2` cara.' },
  { stepLabel: 'i = 3', variables: { n: 6, sebelum: 2, sekarang: 3 }, note: 'Tangga `3`: `1 + 2 = 3` cara.' },
  { stepLabel: 'i = 4', variables: { n: 6, sebelum: 3, sekarang: 5 }, note: 'Tangga `4`: `2 + 3 = 5` cara.' },
  { stepLabel: 'i = 5', variables: { n: 6, sebelum: 5, sekarang: 8 }, note: 'Tangga `5`: `3 + 5 = 8` cara.' },
  { stepLabel: 'i = 6', variables: { n: 6, sebelum: 8, sekarang: 13 }, note: 'Tangga `6`: `5 + 8 = 13` cara. Hasil: `13`.' },
];

const tableTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 6, i: '-', cara: '[1, 1]' }, array: [1, 1], note: '`cara[0]` dan `cara[1]` sama-sama `1`.' },
  { stepLabel: 'i = 2', variables: { n: 6, i: 2, cara: '[1, 1, 2]' }, array: [1, 1, 2], pointers: { i: 2 }, note: '`cara[2] = cara[1] + cara[0]`.' },
  { stepLabel: 'i = 3', variables: { n: 6, i: 3, cara: '[1, 1, 2, 3]' }, array: [1, 1, 2, 3], pointers: { i: 3 }, note: '`cara[3] = 2 + 1`.' },
  { stepLabel: 'i = 4', variables: { n: 6, i: 4, cara: '[1, 1, 2, 3, 5]' }, array: [1, 1, 2, 3, 5], pointers: { i: 4 }, note: '`cara[4] = 3 + 2`.' },
  { stepLabel: 'i = 5', variables: { n: 6, i: 5, cara: '[1, 1, 2, 3, 5, 8]' }, array: [1, 1, 2, 3, 5, 8], pointers: { i: 5 }, note: '`cara[5] = 5 + 3`.' },
  { stepLabel: 'i = 6', variables: { n: 6, i: 6, cara: '[1, 1, 2, 3, 5, 8, 13]' }, array: [1, 1, 2, 3, 5, 8, 13], pointers: { i: 6 }, note: '`cara[6] = 8 + 5`. Hasil: `13`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'climbing-stairs',
  fnName: 'caraNaik',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function caraNaik(n) {
  let sebelum = {{0}};
  let sekarang = 1;
  for (let i = {{1}}; i <= n; i++) {
    const baru = sebelum + sekarang;
    sebelum = {{2}};
    sekarang = baru;
  }
  return sekarang;
}`),
      blanks: [
        slot('Ada berapa cara untuk `0` anak tangga (diam di bawah)?', '1', {
          '0': 'Tidak melangkah sama sekali tetap dihitung satu cara. Dengan `0`, `n = 2` hasilnya `1`, padahal ada dua cara.',
          n: '`n` adalah tinggi tangga, bukan banyaknya cara awal.',
        }),
        slot('Tangga `1` sudah diketahui. Mulai menghitung dari?', '2', {
          '1': 'Satu putaran kelebihan: `n = 1` jadi `2`.',
          '0': 'Dua putaran kelebihan, hasilnya terlalu besar.',
        }),
        slot('Untuk putaran berikutnya, `sebelum` diisi apa?', 'sekarang', {
          baru: 'Kedua variabel jadi sama, hasilnya berlipat dua terus.',
          sebelum: '`sebelum` tidak pernah bergeser.',
        }),
      ],
      trace: rollingTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function caraNaik(n) {
  let sebelum = 1;
  {{0}} sekarang = 1;
  for (let i = 2; i {{1}} n; i++) {
    const baru = sebelum {{2}} sekarang;
    sebelum = sekarang;
    sekarang = baru;
  }
  return {{3}};
}`),
      blanks: [
        slot('Keyword untuk variabel yang terus diisi ulang?', 'let', {
          const: '`const` tidak bisa diisi ulang di dalam loop.',
          return: '`return` langsung mengakhiri fungsi.',
          if: '`if` memeriksa syarat, bukan membuat variabel.',
        }),
        slot('Loop harus berjalan sampai anak tangga ke-`n`.', '<=', {
          '<': 'Anak tangga ke-`n` tidak pernah dihitung.',
          '>=': 'Untuk `n` besar, loop tidak jalan sama sekali.',
          '===': 'Hanya jalan jika `n` sama dengan `2`.',
        }),
        slot('Cara dari dua anak tangga sebelumnya digabung dengan?', '+', {
          '*': 'Jalur yang berbeda dijumlahkan, bukan dikalikan.',
          '-': 'Banyaknya cara tidak boleh berkurang.',
          '%': 'Sisa bagi tidak menghitung banyaknya cara.',
        }),
        slot('Variabel mana yang berisi jawaban untuk `n`?', 'sekarang', {
          sebelum: 'Itu jawaban untuk `n - 1` anak tangga.',
          baru: '`baru` hanya ada di dalam loop.',
          n: '`n` adalah tinggi tangga, bukan banyaknya cara.',
        }),
      ],
      trace: rollingTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function caraNaik(n) {
  {{0}};
  {{1}};
  for (let i = 2; {{2}}; i++) {
    const baru = {{3}};
    {{4}};
    {{5}};
  }
  return sekarang;
}`),
      blanks: [
        slot('Siapkan cara untuk `0` anak tangga.', 'let sebelum = 1', {
          'let sebelum = 0': 'Diam di bawah tetap dihitung satu cara. Dengan `0`, `n = 2` hasilnya `1`, padahal seharusnya `2`.',
          'const sebelum = 1': '`const` tidak bisa diisi ulang.',
          'let sebelum = n': '`n` bukan banyaknya cara.',
        }),
        slot('Siapkan cara untuk `1` anak tangga.', 'let sekarang = 1', {
          'let sekarang = 2': '`1` anak tangga hanya punya satu cara.',
          'const sekarang = 1': '`const` tidak bisa diisi ulang.',
          'let sekarang = 0': '`1` anak tangga punya satu cara, bukan nol.',
        }),
        slot('Kapan loop masih berjalan?', 'i <= n', {
          'i < n': 'Anak tangga ke-`n` tidak dihitung.',
          'i >= n': 'Untuk `n` besar, loop tidak jalan.',
          'i <= n + 1': 'Kelebihan satu anak tangga.',
        }),
        slot('Langkah terakhir bisa `1` atau `2`. Totalnya?', 'sebelum + sekarang', {
          'sekarang + 1': 'Tambahannya bukan selalu `1`.',
          'sebelum + i': '`i` nomor anak tangga, bukan banyaknya cara.',
          'sekarang * 2': 'Langkah `2` berasal dari `sebelum`, bukan `sekarang`.',
        }),
        slot('Geser nilai yang lebih lama.', 'sebelum = sekarang', {
          'sekarang = sebelum': 'Arahnya terbalik, `sebelum` tidak berubah.',
          'sebelum = baru': '`sebelum` jadi terlalu maju satu langkah.',
          'sebelum += 1': '`sebelum` harus mengambil nilai lama `sekarang`.',
        }),
        slot('Simpan hasil baru.', 'sekarang = baru', {
          'sekarang = sebelum': '`sekarang` tidak pernah bertambah.',
          'baru = sekarang': '`baru` dibuat dengan `const`, tidak bisa diisi ulang.',
          'sekarang += baru': 'Nilai lama `sekarang` terhitung dua kali.',
        }),
      ],
      trace: rollingTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function caraNaik(n) {
  {{0}};
  let sekarang = 1;
  {{1}} {
    {{2}};
    {{3}};
    {{4}};
  }
  return sekarang;
}`),
      blanks: [
        slot('Baris untuk cara `0` anak tangga.', 'let sebelum = 1', {
          'let sebelum = 0': 'Diam di bawah tetap dihitung satu cara. Dengan `0`, `n = 2` hasilnya `1`, padahal seharusnya `2`.',
          'const sebelum = 1': '`const` tidak bisa diisi ulang.',
          'let sebelum = n': '`n` bukan banyaknya cara.',
        }),
        slot('Baris loop dari anak tangga `2` sampai `n`.', 'for (let i = 2; i <= n; i++)', {
          'for (let i = 1; i <= n; i++)': 'Kelebihan satu putaran.',
          'for (let i = 2; i < n; i++)': 'Anak tangga ke-`n` terlewat.',
          'if (n >= 2)': '`if` hanya menghitung satu kali.',
        }),
        slot('Baris yang menghitung cara baru.', 'const baru = sebelum + sekarang', {
          'const baru = sekarang + 1': 'Tambahannya bukan selalu `1`.',
          'const baru = sebelum * sekarang': 'Cara dijumlahkan, bukan dikalikan.',
          'const baru = sekarang + sekarang': 'Langkah `2` berasal dari `sebelum`.',
        }),
        slot('Baris yang menggeser nilai lama.', 'sebelum = sekarang', {
          'sekarang = sebelum': 'Arahnya terbalik.',
          'sebelum = baru': '`sebelum` terlalu maju satu langkah.',
          'sebelum += sekarang': '`sebelum` cukup diganti, bukan ditambah.',
        }),
        slot('Baris terakhir di dalam loop.', 'sekarang = baru', {
          'sekarang = sebelum': '`sekarang` tidak pernah bertambah.',
          'sekarang++': 'Cara bertambah sebesar `sebelum`, bukan `1`.',
          'sekarang += baru': 'Nilai lama terhitung dua kali.',
        }),
      ],
      trace: rollingTrace,
    },
    prehard: {
      mission,
      headerLine: 'function caraNaik(n) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        chain([
          ['let', 'Siapkan cara untuk `0` anak tangga.', { const: '`const` tidak bisa diisi ulang.', var: 'Hindari `var`.', return: 'Belum ada yang dikembalikan.' }],
          ['sebelum', 'Nama untuk nilai dua langkah di belakang.', { n: '`n` sudah dipakai parameter.', for: '`for` adalah keyword.', return: '`return` adalah keyword.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['1', 'Diam di bawah dihitung berapa cara?', { '0': 'Tidak melangkah tetap satu cara. Dengan `0`, hasil `n = 2` jadi salah.', '2': 'Hanya ada satu cara diam.', n: '`n` bukan banyaknya cara.' }],
          ';',
          ['let', 'Siapkan cara untuk `1` anak tangga.', { const: '`const` tidak bisa diisi ulang.', var: 'Hindari `var`.', if: 'Belum ada yang diperiksa.' }],
          ['sekarang', 'Nama untuk nilai terbaru.', { sebelum: '`sebelum` sudah dipakai.', n: '`n` sudah dipakai.', return: '`return` adalah keyword.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '-=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['1', 'Berapa cara naik `1` anak tangga?', { '0': 'Satu anak tangga bisa dinaiki dengan satu langkah, jadi caranya tidak nol.', '2': 'Langkah `2` terlalu jauh.', n: '`n` bukan banyaknya cara.' }],
          ';',
          ['for', 'Hitung anak tangga berikutnya satu per satu.', { if: '`if` hanya sekali.', return: 'Belum selesai.', const: '`const` membuat variabel.' }],
          '(',
          ['let', 'Siapkan penghitung.', { const: '`const` tidak bisa dinaikkan.', var: '`var` bocor keluar loop.', new: '`new` membuat object.' }],
          ['i', 'Nama penghitung.', { n: '`n` adalah tujuannya.', sebelum: 'Itu banyaknya cara.', sekarang: 'Itu banyaknya cara.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
          ['2', 'Mulai dari anak tangga ke?', { '1': 'Tangga `1` sudah dihitung.', '0': 'Tangga `0` sudah dihitung.', n: 'Loop hanya jalan sekali.' }],
          ';',
          ['i', 'Kondisi: apa yang dibandingkan?', { sekarang: 'Bandingkan nomor anak tangga.', sebelum: 'Bandingkan nomor anak tangga.', let: 'Sudah dideklarasikan.' }],
          ['<=', 'Anak tangga ke-`n` harus ikut.', { '<': 'Anak tangga ke-`n` terlewat.', '>': 'Loop tidak jalan untuk `n` besar.', '=': '`=` mengisi nilai.' }],
          ['n', 'Batasnya.', { sekarang: 'Itu banyaknya cara.', '2': 'Loop berhenti di tangga `2`.', sebelum: 'Itu banyaknya cara.' }],
          ';',
          ['i', 'Yang diperbarui tiap putaran.', { n: '`n` tetap.', sekarang: 'Diisi di badan loop.', sebelum: 'Diisi di badan loop.' }],
          ['++', 'Bagaimana `i` berubah?', { '--': '`i` mundur terus, `i <= n` selalu benar, loop tidak berhenti.', '+': '`+` saja tidak mengubah `i`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
          ')', '{',
          ['const', 'Simpan hasil baru. Tidak diisi ulang di putaran ini.', { return: 'Belum selesai.', if: 'Tidak ada syarat di sini.', var: 'Hindari `var`.' }],
          ['baru', 'Nama untuk cara anak tangga ke-`i`.', { sekarang: 'Nilai lamanya masih dibutuhkan.', sebelum: 'Nilai lamanya masih dibutuhkan.', i: '`i` sudah dipakai.' }],
          ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '<=': '`<=` membandingkan.' }],
          ['sebelum', 'Cara yang diakhiri langkah `2` berasal dari?', { i: '`i` nomor anak tangga.', n: '`n` tinggi tangga.', baru: 'Itu yang sedang dihitung.' }],
          ['+', 'Gabungkan dua jenis langkah terakhir.', { '*': 'Cara dijumlahkan, bukan dikalikan.', '-': 'Banyaknya cara tidak berkurang.', '/': 'Tidak ada pembagian di sini.' }],
          ['sekarang', 'Cara yang diakhiri langkah `1` berasal dari?', { i: '`i` nomor anak tangga.', n: '`n` tinggi tangga.', baru: 'Itu yang sedang dihitung.' }],
          ';',
          ['sebelum', 'Geser: variabel mana yang diisi dulu?', { baru: '`baru` dibuat dengan `const`.', n: '`n` tetap.', i: 'Loop yang mengurus `i`.' }],
          ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Cukup diganti, bukan ditambah.', '-=': 'Cukup diganti, bukan dikurangi.' }],
          ['sekarang', 'Diisi nilai yang mana?', { baru: 'Terlalu maju satu langkah.', i: 'Itu nomor anak tangga.', n: 'Itu tinggi tangga.' }],
          ';',
          ['sekarang', 'Lalu variabel terbaru.', { sebelum: 'Baru saja diisi.', baru: '`baru` dibuat dengan `const`.', n: '`n` tetap.' }],
          ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Nilai lama terhitung dua kali.', '-=': 'Cukup diganti, bukan dikurangi.' }],
          ['baru', 'Diisi nilai yang mana?', { sebelum: '`sekarang` tidak akan bertambah.', i: 'Itu nomor anak tangga.', n: 'Itu tinggi tangga.' }],
          ';', '}',
          ['return', 'Sudah sampai anak tangga ke-`n`.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['sekarang', 'Apa jawabannya?', { sebelum: 'Itu jawaban untuk `n - 1`.', baru: '`baru` tidak ada di luar loop.', n: 'Itu tinggi tangga.' }],
          ';',
        ]),
        's1',
        {
          rolling: 'Kali ini cukup ingat dua angka yang terus diganti. Keyword apa untuk yang pertama?',
          table: 'Kali ini simpan semua jawaban dalam satu daftar, yang tidak pernah diganti dengan daftar lain. Keyword apa?',
        },
        'const',
        { var: 'Hindari `var`.', return: 'Belum ada yang dikembalikan.' },
        [
            ['cara', 'Beri nama daftarnya.', { n: '`n` sudah dipakai parameter.', for: '`for` adalah keyword, bukan nama.', return: '`return` adalah keyword, bukan nama.' }],
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
            '[',
            ['1', 'Berapa cara untuk `0` anak tangga?', { '0': 'Tidak melangkah tetap dihitung satu cara.', '2': 'Hanya ada satu cara diam di bawah.', n: '`n` adalah tinggi tangga, bukan banyaknya cara.' }],
            ',',
            ['1', 'Berapa cara untuk `1` anak tangga?', { '0': 'Satu anak tangga bisa dinaiki, jadi caranya tidak nol.', '2': 'Langkah `2` terlalu jauh untuk satu anak tangga.', n: '`n` adalah tinggi tangga, bukan banyaknya cara.' }],
            ']', ';',
            ['for', 'Isi daftar untuk anak tangga berikutnya.', { if: '`if` hanya jalan sekali.', return: 'Daftarnya belum lengkap.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let', 'Siapkan penghitung anak tangga.', { const: '`const` tidak bisa dinaikkan.', new: '`new` membuat object.', return: 'Header loop belum selesai.' }],
            ['i', 'Nama penghitung.', { n: '`n` adalah tujuannya.', cara: '`cara` sudah dipakai untuk daftar.', return: '`return` adalah keyword, bukan nama.' }],
            ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
            ['2', 'Anak tangga pertama yang belum ada di daftar?', { '1': 'Anak tangga `1` sudah terisi.', '0': 'Anak tangga `0` sudah terisi.', n: 'Anak tangga di bawah `n` tidak pernah diisi.' }],
            ';',
            ['i', 'Kondisi: apa yang dibandingkan?', { n: '`n` tidak berubah, jadi loop tidak pernah berhenti.', cara: 'Bandingkan nomor anak tangga, bukan daftarnya.', let: 'Sudah dideklarasikan.' }],
            ['<=', 'Anak tangga ke-`n` harus ikut.', { '<': 'Anak tangga ke-`n` terlewat.', '>': 'Loop tidak jalan untuk `n` besar.', '=': '`=` mengisi nilai, bukan membandingkan.' }],
            ['n', 'Batasnya.', { '2': 'Loop berhenti di anak tangga `2`.', 'cara.length': 'Daftarnya ikut memanjang, jadi loop tidak berhenti.', '1': 'Loop tidak pernah jalan.' }],
            ';',
            ['i', 'Yang diperbarui tiap putaran.', { n: '`n` tetap.', cara: 'Daftarnya diisi di badan loop.', let: 'Sudah dideklarasikan.' }],
            ['++', 'Bagaimana `i` berubah?', { '--': '`i` mundur terus, loop tidak berhenti.', '+': '`+` saja tidak mengubah `i`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
            ')', '{',
            ['cara[i]', 'Kotak mana yang diisi?', { 'cara[n]': 'Yang diisi harus anak tangga yang sedang dihitung.', cara: 'Itu seluruh daftar, dan `const` tidak bisa diisi ulang.', return: 'Daftarnya belum lengkap.' }],
            ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Kotaknya masih kosong, hasilnya `NaN`.', '-=': 'Kotaknya masih kosong, hasilnya `NaN`.' }],
            ['cara[i - 1]', 'Cara yang diakhiri langkah `1` datang dari mana?', { 'cara[i]': 'Kotak itu justru sedang dihitung.', 'cara[i + 1]': 'Anak tangga di atas belum dihitung.', 'cara[n]': 'Kotak `n` belum tentu sudah terisi.' }],
            ['+', 'Gabungkan dua jenis langkah terakhir.', { '*': 'Cara dijumlahkan, bukan dikalikan.', '-': 'Banyaknya cara tidak berkurang.', '/': 'Tidak ada pembagian di sini.' }],
            ['cara[i - 2]', 'Cara yang diakhiri langkah `2` datang dari mana?', { 'cara[i - 1]': 'Sumber itu jadi terhitung dua kali.', 'cara[i - 3]': 'Langkah `3` tidak diperbolehkan.', 'cara[0]': 'Itu selalu anak tangga paling bawah.' }],
            ';', '}',
            ['return', 'Daftar sudah lengkap.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
            ['cara[n]', 'Kotak mana jawabannya?', { 'cara[n - 1]': 'Itu jawaban untuk satu anak tangga lebih sedikit.', cara: 'Itu seluruh daftar.', n: 'Itu tinggi tangga.' }],
            ';',
        ],
      ),
      pool: [],
      traceByBranch: { rolling: rollingTrace, table: tableTrace },
    },
    hard: {
      mission,
      starterCode: 'function caraNaik(n) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Langkah terakhir hanya bisa `1` atau `2`. Jadi cara ke anak tangga `i` = cara ke `i - 1` ditambah cara ke `i - 2`.',
        'sebelum = 1\nsekarang = 1\nuntuk i dari 2 sampai n:\n  baru = sebelum + sekarang\n  sebelum = sekarang\n  sekarang = baru\nkembalikan sekarang',
      ],
      tests: [
        { label: 'n = 1', args: [1], expected: 1, isEdgeCase: true },
        { label: 'n = 2', args: [2], expected: 2, isEdgeCase: true },
        { label: 'n = 3', args: [3], expected: 3 },
        { label: 'n = 5', args: [5], expected: 8 },
        { label: 'n = 7', args: [7], expected: 21 },
      ],
      hiddenTests: [
        { label: 'n = 4', args: [4], expected: 5 },
        { label: 'n = 10', args: [10], expected: 89 },
        { label: 'n = 20', args: [20], expected: 10946 },
      ],
      approaches: [
        { id: 'rolling', label: 'Dua variabel', complexity: 'O(n)', pattern: /^(?![\s\S]*\w\[)[\s\S]*(\bfor\b|\bwhile\b)/ },
        { id: 'table', label: 'Array DP', complexity: 'O(n)', pattern: /\w\[/, note: 'Benar. Cukup dua variabel, karena yang dibaca hanya dua nilai terakhir.' },
        { id: 'recursion', label: 'Rekursi polos', complexity: 'O(2ⁿ)', pattern: /caraNaik\s*\(\s*n\s*-/, note: 'Benar, tetapi nilai yang sama dihitung berulang-ulang.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Dua variabel',
          code: 'function caraNaik(n) {\n  let sebelum = 1;\n  let sekarang = 1;\n  for (let i = 2; i <= n; i++) {\n    const baru = sebelum + sekarang;\n    sebelum = sekarang;\n    sekarang = baru;\n  }\n  return sekarang;\n}',
          expectPass: true,
        },
        {
          name: 'Array DP',
          code: 'function caraNaik(n) {\n  const cara = [1, 1];\n  for (let i = 2; i <= n; i++) {\n    cara[i] = cara[i - 1] + cara[i - 2];\n  }\n  return cara[n];\n}',
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function caraNaik(n) {
  const cara = {{0}};
  for (let i = 2; i <= n; i++) {
    cara[i] = cara[{{1}}] + cara[{{2}}];
  }
  return cara[{{3}}];
}`),
      blanks: [
        slot('Isi awal: cara untuk `0` dan `1` anak tangga.', '[1, 1]', {
          '[0, 1]': 'Diam di bawah dihitung satu cara, bukan nol.',
          '[1, 2]': 'Indeks `1` berarti satu anak tangga: hanya satu cara.',
          '[]': 'Tanpa nilai awal, penjumlahannya jadi `NaN`.',
        }),
        slot('Datang dengan langkah `1` dari indeks?', 'i - 1', {
          i: '`cara[i]` sendiri belum dihitung.',
          'i + 1': 'Anak tangga di atas belum dihitung.',
          'n - 1': 'Harus relatif ke `i`, bukan ke `n`.',
        }),
        slot('Datang dengan langkah `2` dari indeks?', 'i - 2', {
          'i - 1': 'Sumber yang sama dihitung dua kali.',
          '0': 'Selalu mengambil anak tangga paling bawah.',
          'i - 3': 'Langkah `3` tidak diperbolehkan.',
        }),
        slot('Indeks mana yang berisi jawabannya?', 'n', {
          'n - 1': 'Itu jawaban untuk satu anak tangga lebih sedikit.',
          i: '`i` sudah tidak ada di luar loop.',
          'n + 1': 'Indeks itu belum pernah diisi.',
        }),
      ],
      trace: tableTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function caraNaik(n) {
  {{0}};
  for ({{1}}; {{2}}; i++) {
    {{3}};
  }
  {{4}};
}`),
      blanks: [
        slot('Siapkan tabel untuk `0` dan `1` anak tangga.', 'const cara = [1, 1]', {
          'const cara = [0, 1]': 'Diam di bawah dihitung satu cara.',
          'const cara = [1, 2]': 'Satu anak tangga hanya punya satu cara.',
          'const cara = [n]': 'Tabel berisi banyaknya cara, bukan `n`.',
        }),
        slot('Indeks pertama yang belum terisi.', 'let i = 2', {
          'let i = 1': 'Membaca `cara[-1]`, hasilnya `NaN`.',
          'let i = 0': 'Membaca indeks negatif, hasilnya `NaN`.',
          'const i = 2': '`const` tidak bisa dinaikkan.',
        }),
        slot('Kapan loop masih berjalan?', 'i <= n', {
          'i < n': '`cara[n]` tidak pernah diisi.',
          'i >= n': 'Untuk `n` besar, loop tidak jalan.',
          'i <= cara.length': 'Tabel terus tumbuh, loop tidak selesai.',
        }),
        slot('Isi cara untuk anak tangga ke-`i`.', 'cara[i] = cara[i - 1] + cara[i - 2]', {
          'cara[i] = cara[i - 1] + 1': 'Tambahannya bukan selalu `1`.',
          'cara[i] = cara[i - 1] * 2': 'Langkah `2` berasal dari `cara[i - 2]`.',
          'cara[n] = cara[i - 1] + cara[i - 2]': 'Yang diisi harus indeks `i`.',
        }),
        slot('Baris terakhir fungsi.', 'return cara[n]', {
          'return cara[n - 1]': 'Kurang satu anak tangga.',
          'return cara': 'Itu seluruh tabel.',
          'return cara.length': 'Itu banyaknya isi tabel.',
        }),
      ],
      trace: tableTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function caraNaik(n) {
  {{0}};
  {{1}} {
    {{2}};
  }
  {{3}};
}`),
      blanks: [
        slot('Baris untuk menyiapkan tabel.', 'const cara = [1, 1]', {
          'const cara = [0, 1]': 'Diam di bawah dihitung satu cara.',
          'const cara = [1, 2]': 'Satu anak tangga hanya punya satu cara.',
          'const cara = []': 'Tanpa nilai awal, hasilnya `NaN`.',
        }),
        slot('Baris loop untuk mengisi tabel.', 'for (let i = 2; i <= n; i++)', {
          'for (let i = 2; i < n; i++)': '`cara[n]` tidak pernah diisi.',
          'for (let i = 0; i <= n; i++)': 'Nilai awal tertimpa `NaN`.',
          'if (n >= 2)': '`if` tidak membuat `i`, jadi error.',
        }),
        slot('Baris yang mengisi satu kotak.', 'cara[i] = cara[i - 1] + cara[i - 2]', {
          'cara[i] = cara[i - 1] + 1': 'Tambahannya bukan selalu `1`.',
          'cara[i] = cara[i - 1] * 2': 'Langkah `2` berasal dari `cara[i - 2]`.',
          'cara[i] = i': 'Banyaknya cara bukan nomor anak tangga.',
        }),
        slot('Baris terakhir fungsi.', 'return cara[n]', {
          'return cara[n - 1]': 'Kurang satu anak tangga.',
          'return cara': 'Itu seluruh tabel.',
          'return n': 'Itu tinggi tangga.',
        }),
      ],
      trace: tableTrace,
    }],
  },
  practice: {
    read: {
      args: [6],
      predict: { answer: 13, wrong: [8, 21] },
      purpose: slot('`sekarang` dipakai untuk menyimpan apa?', 'Banyaknya cara ke anak tangga terbaru yang sudah dihitung', {
        'Banyaknya cara ke anak tangga di belakangnya': 'Itu isi `sebelum`, selalu satu anak tangga di belakang `sekarang`.',
        'Nomor anak tangga yang sedang dihitung': 'Nomor anak tangga ada di `i`.',
      }),
      frameLines: [[2, 3], [4, 5, 6, 7], [4, 5, 6, 7], [4, 5, 6, 7], [4, 5, 6, 7], [4, 5, 6, 7, 9]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'if (n >= 2)',
        inputs: [
          { args: [2], got: 2, expected: 2 },
          { args: [5], got: 2, expected: 8 },
          { args: [1], got: 1, expected: 1 },
        ],
      },
      {
        tier: 'challenge',
        blank: 2,
        option: 'const baru = sekarang + 1',
        inputs: [
          { args: [3], got: 3, expected: 3 },
          { args: [4], got: 4, expected: 5 },
          { args: [2], got: 2, expected: 2 },
        ],
      },
    ],
    change: [
      {
        request: 'Lompatan naik `2` anak tangga sekarang punya dua gaya, lompat biasa dan lompat berputar, yang dihitung sebagai cara berbeda. Naik `1` tetap satu gaya. Contoh: untuk `2` anak tangga ada `3` cara.',
        tests: [
          { args: [2], expected: 3 },
          { args: [1], expected: 1 },
          { args: [3], expected: 5 },
          { args: [4], expected: 11 },
          { args: [5], expected: 21 },
        ],
        edits: [
          {
            line: 5,
            answer: 'const baru = sebelum * 2 + sekarang;',
            wrongHints: {
              'const baru = sebelum + sekarang * 2;': 'Yang jadi dua kali malah cara yang diakhiri langkah `1`: `n = 3` jadi `7`.',
              'const baru = (sebelum + sekarang) * 2;': 'Langkah `1` ikut dihitung dua kali: `n = 2` jadi `4`.',
            },
          },
        ],
        lineHints: {
          3: '`1` anak tangga tetap hanya punya satu cara: satu langkah biasa.',
          4: 'Anak tangga yang dihitung tetap dari `2` sampai `n`.',
        },
        alsoOk: {
          2: 'Bisa juga di sini, tapi ini saja belum cukup: `sebelum` di tiap putaran juga harus diisi dua kali lipat.',
          6: 'Bisa juga di sini, tapi ini saja belum cukup: nilai awal `sebelum` juga harus dua kali lipat.',
          7: 'Bisa juga di sini, tapi `sebelum` sudah berisi angka yang lebih baru, jadi hitungannya lebih berbelit.',
        },
        missed: 'Coba `2` dan `3` anak tangga. Apakah hasilnya sudah `3` dan `5`?',
        why: 'Cara yang diakhiri lompatan `2` datang dari `sebelum`. Ada dua gaya, jadi angka itu dihitung dua kali.',
      },
      {
        request: 'Anak tangga ke-`4` rusak: tidak boleh diinjak, tapi boleh dilompati. Kalau tujuannya anak tangga ke-`4`, hasilnya `0`. Contoh: untuk `5` anak tangga ada `3` cara.',
        tests: [
          { args: [5], expected: 3 },
          { args: [3], expected: 3 },
          { args: [4], expected: 0 },
          { args: [6], expected: 3 },
          { args: [7], expected: 6 },
          { args: [8], expected: 9 },
        ],
        edits: [
          {
            line: 7,
            answer: 'sekarang = i === 4 ? 0 : baru;',
            wrongHints: {
              'sekarang = n === 4 ? 0 : baru;': '`n` itu tujuan, bukan anak tangga yang sedang dihitung: `n = 5` tetap `8`.',
              'if (i !== 4) sekarang = baru;': 'Angka anak tangga ke-`3` terbawa ke anak tangga ke-`4`: hasilnya `3`, bukan `0`.',
            },
          },
        ],
        lineHints: {
          4: 'Semua anak tangga tetap dihitung berurutan. Melewati putaran ke-`4` tidak membuat caranya jadi `0`.',
          6: '`sebelum` tetap mengambil angka lama. Yang harus jadi `0` adalah angka milik anak tangga ke-`4`.',
          9: 'Mengubah hasil akhir saja hanya membereskan `n = 4`. Untuk `n = 5`, anak tangga ke-`4` masih ikut dipakai.',
        },
        alsoOk: {
          5: 'Bisa juga di sini, tapi syaratnya harus memakai `i`: kalau `baru` jadi `0`, `sekarang` ikut `0`.',
        },
        missed: 'Coba `4` dan `5` anak tangga. Apakah anak tangga ke-`4` sudah benar-benar tidak diinjak?',
        why: 'Banyaknya cara untuk menginjak anak tangga ke-`4` adalah `0`. Angka `0` itu lalu ikut dipakai anak tangga berikutnya.',
      },
    ],
  },
  siblings: [
    {
      id: 'fibonacci',
      title: 'Bilangan Fibonacci',
      fnName: 'fibo',
      leetcode: { number: 509, slug: 'fibonacci-number' },
      mission: 'Deret Fibonacci dimulai `0, 1`, dan tiap angka berikutnya jumlah dua angka sebelumnya. Kembalikan angka pada indeks `n` (`n` mulai dari `0`).',
      starterCode: 'function fibo(n) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Polanya sama dengan naik tangga, hanya nilai awalnya `0` dan `1`.',
        'a = 0\nb = 1\nulangi n kali:\n  baru = a + b\n  a = b\n  b = baru\nkembalikan a',
      ],
      tests: [
        { label: 'n = 0', args: [0], expected: 0, isEdgeCase: true },
        { label: 'n = 1', args: [1], expected: 1, isEdgeCase: true },
        { label: 'n = 6', args: [6], expected: 8 },
        { label: 'n = 9', args: [9], expected: 34 },
      ],
      hiddenTests: [
        { label: 'n = 2', args: [2], expected: 1 },
        { label: 'n = 12', args: [12], expected: 144 },
      ],
      approaches: [
        { id: 'rolling', label: 'Dua variabel', complexity: 'O(n)', pattern: /^(?![\s\S]*\w\[)[\s\S]*(\bfor\b|\bwhile\b)/ },
        { id: 'table', label: 'Array DP', complexity: 'O(n)', pattern: /\w\[/ },
        { id: 'recursion', label: 'Rekursi polos', complexity: 'O(2ⁿ)', pattern: /fibo\s*\(\s*n\s*-/, note: 'Benar, tetapi sangat lambat untuk `n` besar.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Dua variabel', code: 'function fibo(n) {\n  let a = 0;\n  let b = 1;\n  for (let i = 0; i < n; i++) {\n    const baru = a + b;\n    a = b;\n    b = baru;\n  }\n  return a;\n}', expectPass: true },
      ],
    },
    {
      id: 'min-cost-stairs',
      title: 'Tangga Termurah',
      fnName: 'biayaNaik',
      leetcode: { number: 746, slug: 'min-cost-climbing-stairs' },
      mission: '`biaya[i]` dibayar saat melangkah naik `1` atau `2` dari anak tangga ke-`i`, mulai dari indeks `0` atau `1`. Kembalikan biaya termurah untuk melewati anak tangga terakhir (`biaya` minimal dua angka).',
      starterCode: 'function biayaNaik(biaya) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Suatu tempat hanya bisa dicapai dari satu atau dua anak tangga di bawahnya. Untuk tiap asal, jumlahkan total termurah ke sana dengan biaya melangkah darinya, lalu pilih yang lebih kecil.',
        'dua = 0\nsatu = 0\nuntuk i dari 2 sampai panjang biaya:\n  baru = terkecil dari satu + biaya[i-1] dan dua + biaya[i-2]\n  dua = satu\n  satu = baru\nkembalikan satu',
      ],
      tests: [
        { label: '[5, 8, 3, 9]', args: [[5, 8, 3, 9]], expected: 8 },
        { label: '[4, 1, 6, 2, 7]', args: [[4, 1, 6, 2, 7]], expected: 3 },
        { label: 'Dua anak tangga: [9, 4]', args: [[9, 4]], expected: 4, isEdgeCase: true },
        { label: 'Gratis: [0, 0, 0]', args: [[0, 0, 0]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[3, 12, 5]', args: [[3, 12, 5]], expected: 8 },
        { label: '[2, 2, 9, 1, 1, 6]', args: [[2, 2, 9, 1, 1, 6]], expected: 4 },
      ],
      approaches: [
        { id: 'rolling', label: 'Dua variabel', complexity: 'O(n)', pattern: /^(?![\s\S]*(\w\[[^\]]*\]\s*\+?=(?!=)|\.push\s*\())[\s\S]*(\bfor\b|\bwhile\b)/ },
        { id: 'table', label: 'Array DP', complexity: 'O(n)', pattern: /\w\[[^\]]*\]\s*\+?=(?!=)|\.push\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Dua variabel', code: 'function biayaNaik(biaya) {\n  let dua = 0;\n  let satu = 0;\n  for (let i = 2; i <= biaya.length; i++) {\n    const baru = Math.min(satu + biaya[i - 1], dua + biaya[i - 2]);\n    dua = satu;\n    satu = baru;\n  }\n  return satu;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
