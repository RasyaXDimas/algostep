import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  '`grid` berisi `1` (daratan) dan `0` (air). Kembalikan jumlah pulau. Daratan satu pulau bersambung ke atas, bawah, kiri, atau kanan, tidak secara diagonal. Grid boleh kosong.';

// Each grid is drawn as one row: index = row * 3 + column.
const floodTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { grid: '[[1,1,0],[0,0,1],[1,0,1]]', sel: '-', pulau: 0, darat: 5 }, array: [1, 1, 0, 0, 0, 1, 1, 0, 1], note: 'Grid 3×3 ditulis per baris: `110`, `001`, `101`. `darat` adalah jumlah sel daratan yang tersisa.' },
  { stepLabel: 'sel (0,0)', variables: { grid: '[[0,0,0],[0,0,1],[1,0,1]]', sel: '(0,0)', pulau: 1, darat: 3 }, array: [0, 0, 0, 0, 0, 1, 1, 0, 1], pointers: { sel: 0 }, note: '`sapu` menenggelamkan `(0,0)` dan `(0,1)` sekaligus.' },
  { stepLabel: 'sel (0,1)', variables: { grid: '[[0,0,0],[0,0,1],[1,0,1]]', sel: '(0,1)', pulau: 1, darat: 3 }, array: [0, 0, 0, 0, 0, 1, 1, 0, 1], pointers: { sel: 1 }, note: 'Sudah jadi air, tidak dihitung lagi.' },
  { stepLabel: 'sel (1,2)', variables: { grid: '[[0,0,0],[0,0,0],[1,0,0]]', sel: '(1,2)', pulau: 2, darat: 1 }, array: [0, 0, 0, 0, 0, 0, 1, 0, 0], pointers: { sel: 5 }, note: 'Pulau baru: `(1,2)` bersambung ke bawah dengan `(2,2)`.' },
  { stepLabel: 'sel (2,0)', variables: { grid: '[[0,0,0],[0,0,0],[0,0,0]]', sel: '(2,0)', pulau: 3, darat: 0 }, array: [0, 0, 0, 0, 0, 0, 0, 0, 0], pointers: { sel: 6 }, note: 'Daratan terakhir berdiri sendiri. Total `3` pulau.' },
];

const stackTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { grid: '[[1,1,0],[0,0,1]]', diambil: '-', pulau: 0, darat: 3 }, array: [1, 1, 0, 0, 0, 1], note: 'Grid 2×3 ditulis per baris: `110`, `001`. `darat` adalah jumlah sel daratan yang tersisa.' },
  { stepLabel: 'ambil (0,0)', variables: { grid: '[[0,1,0],[0,0,1]]', diambil: '(0,0)', pulau: 1, darat: 2 }, array: [0, 1, 0, 0, 0, 1], pointers: { sel: 0 }, note: 'Ditenggelamkan, lalu empat tetangganya masuk tumpukan.' },
  { stepLabel: 'ambil (0,1)', variables: { grid: '[[0,0,0],[0,0,1]]', diambil: '(0,1)', pulau: 1, darat: 1 }, array: [0, 0, 0, 0, 0, 1], pointers: { sel: 1 }, note: 'Tetangga yang daratan ikut ditenggelamkan.' },
  { stepLabel: 'tumpukan habis', variables: { grid: '[[0,0,0],[0,0,1]]', diambil: '-', pulau: 1, darat: 1 }, array: [0, 0, 0, 0, 0, 1], note: 'Sisa isi tumpukan hanya air atau di luar grid.' },
  { stepLabel: 'ambil (1,2)', variables: { grid: '[[0,0,0],[0,0,0]]', diambil: '(1,2)', pulau: 2, darat: 0 }, array: [0, 0, 0, 0, 0, 0], pointers: { sel: 5 }, note: '`(1,2)` hanya diagonal dari pulau pertama, jadi pulau baru.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'number-of-islands',
  fnName: 'hitungPulau',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function hitungPulau(grid) {
  function sapu(b, k) {
    if (grid[b]?.[k] !== 1) return 0;
    grid[b][k] = {{0}};
    sapu(b + 1, k); sapu(b - 1, k);
    sapu(b, k + 1); sapu(b, {{1}});
    return 1;
  }
  let pulau = 0;
  for (let b = 0; b < grid.length; b++) {
    for (let k = 0; k < grid[b].length; k++) pulau += {{2}};
  }
  return pulau;
}`),
      blanks: [
        slot('Daratan yang sudah dikunjungi diubah jadi apa?', '0', {
          '1': 'Tetap daratan, jadi dikunjungi terus tanpa henti.',
          b: '`b` adalah nomor baris. Di baris `1` sel itu tetap daratan.',
        }),
        slot('Sudah ada bawah, atas, dan kanan. Arah terakhir?', 'k - 1', {
          'k + 1': 'Kanan sudah ada, sisi kiri tidak pernah disapu.',
          k: 'Itu sel yang sama, sudah jadi air.',
        }),
        slot('Apa yang ditambahkan ke `pulau` untuk tiap sel?', 'sapu(b, k)', {
          'grid[b][k]': 'Yang terhitung jadi jumlah sel daratan, bukan pulau.',
          '1': 'Semua sel terhitung, termasuk air.',
        }),
      ],
      trace: floodTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function hitungPulau(grid) {
  function sapu(b, k) {
    if (grid[b]?.[k] {{0}} 1) {{1}} 0;
    grid[b][k] = 0;
    sapu(b + 1, k); sapu(b {{2}} 1, k);
    sapu(b, k + 1); sapu(b, k - 1);
    return 1;
  }
  let pulau = 0;
  for (let b = 0; b < grid.length; b++) {
    for (let k = 0; k < grid[b].length; k++) pulau {{3}} sapu(b, k);
  }
  return pulau;
}`),
      blanks: [
        slot('Kapan sapuan harus berhenti?', '!==', {
          '===': 'Terbalik: berhenti tepat saat ketemu daratan.',
          '>': 'Air dan luar grid lolos dari pemeriksaan, sapuan berlanjut sampai error.',
          '>=': 'Daratan malah berhenti, sedangkan air dan luar grid lolos.',
        }),
        slot('Keyword untuk keluar dari `sapu` sambil memberi nilai?', 'return', {
          break: '`break` hanya untuk loop dan `switch`.',
          continue: '`continue` hanya untuk loop.',
          yield: '`yield` hanya untuk fungsi generator.',
        }),
        slot('Bawah sudah `b + 1`. Bagaimana tetangga atas?', '-', {
          '+': 'Bawah disapu dua kali, atas tidak pernah.',
          '*': '`b * 1` tetap baris yang sama.',
          '/': '`b / 1` tetap baris yang sama.',
        }),
        slot('Operator untuk menambahkan hasil `sapu` ke `pulau`?', '+=', {
          '=': 'Hanya hasil sel terakhir yang tersimpan.',
          '-=': 'Jumlah pulau jadi negatif.',
          '*=': '`0` dikali apa pun tetap `0`.',
        }),
      ],
      trace: floodTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function hitungPulau(grid) {
  function sapu(b, k) {
    if ({{0}}) return 0;
    {{1}};
    {{2}}; sapu(b - 1, k);
    sapu(b, k + 1); {{3}};
    return {{4}};
  }
  let pulau = 0;
  for (let b = 0; b < grid.length; b++) {
    for (let k = 0; {{5}}; k++) pulau += sapu(b, k);
  }
  return pulau;
}`),
      blanks: [
        slot('Berhenti kalau sel di luar grid atau bukan daratan.', 'grid[b]?.[k] !== 1', {
          'grid[b][k] !== 1': 'Saat `b` di luar grid, `grid[b]` kosong dan error.',
          'grid[b]?.[k] === 0': 'Di luar grid nilainya `undefined`, bukan `0`, jadi lolos lalu error saat diisi.',
          'b < 0 || k < 0': 'Air dan batas bawah atau kanan tidak diperiksa.',
        }),
        slot('Tandai sel ini supaya tidak dikunjungi lagi.', 'grid[b][k] = 0', {
          'grid[b][k] === 0': 'Itu membandingkan, sel tidak berubah.',
          'grid[b] = 0': 'Seluruh baris ikut hilang.',
          'grid[k][b] = 0': 'Baris dan kolom tertukar.',
        }),
        slot('Sapu tetangga di bawah.', 'sapu(b + 1, k)', {
          'sapu(b - 1, k)': 'Itu atas, yang sudah ada di sebelahnya.',
          'sapu(b + 1, k + 1)': 'Itu diagonal, bukan bawah.',
          'sapu(k + 1, b)': 'Urutan argumennya baris dulu, lalu kolom.',
        }),
        slot('Sapu tetangga di kiri.', 'sapu(b, k - 1)', {
          'sapu(b - 1, k - 1)': 'Itu diagonal, bukan kiri.',
          'sapu(b - 1, k)': 'Itu atas, sudah disapu.',
          'sapu(b, k)': 'Sel ini sudah jadi air, tidak menjangkau apa pun.',
        }),
        slot('Panggilan ini menemukan daratan. Kembalikan berapa?', '1', {
          '0': 'Pulau yang ditemukan tidak pernah terhitung.',
          'grid[b][k]': 'Sel itu baru saja diubah jadi `0`.',
          'pulau + 1': '`pulau` sudah ditambah di luar, jadi hitungannya membengkak.',
        }),
        slot('Sampai kolom mana?', 'k < grid[b].length', {
          'k < grid.length': 'Itu jumlah baris, kolom bisa lebih banyak.',
          'k < grid[b].length - 1': 'Kolom terakhir tidak pernah dimulai.',
          'k < b': 'Hanya kolom di bawah diagonal yang dilihat.',
        }),
      ],
      trace: floodTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function hitungPulau(grid) {
  function sapu(b, k) {
    {{0}};
    {{1}};
    {{2}}; sapu(b - 1, k);
    sapu(b, k + 1); sapu(b, k - 1);
    return 1;
  }
  let pulau = 0;
  {{3}} {
    {{4}} {{5}};
  }
  return pulau;
}`),
      blanks: [
        slot('Baris pertama `sapu`: kapan berhenti?', 'if (grid[b]?.[k] !== 1) return 0', {
          'if (grid[b][k] !== 1) return 0': '`grid[b]` di luar grid kosong, jadi error.',
          'if (grid[b]?.[k] === 0) return 0': 'Di luar grid nilainya `undefined`, bukan `0`, jadi lolos lalu error saat diisi.',
          'if (grid[b]?.[k] !== 1) return 1': 'Air ikut terhitung sebagai pulau.',
        }),
        slot('Baris yang mencegah kunjungan ulang.', 'grid[b][k] = 0', {
          'grid[b][k] = 1': 'Tetap daratan, dikunjungi terus.',
          'grid[b] = []': 'Seluruh baris ikut hilang.',
          'grid[k][b] = 0': 'Baris dan kolom tertukar.',
        }),
        slot('Sapuan ke tetangga bawah.', 'sapu(b + 1, k)', {
          'sapu(b - 1, k)': 'Itu atas, yang sudah ada di sebelahnya.',
          'sapu(b + 1, k + 1)': 'Itu diagonal.',
          'sapu(k + 1, b)': 'Argumennya baris dulu, lalu kolom.',
        }),
        slot('Baris loop untuk setiap baris grid.', 'for (let b = 0; b < grid.length; b++)', {
          'for (let b = 1; b < grid.length; b++)': 'Baris pertama tidak pernah dimulai.',
          'for (const b of grid)': '`b` jadi berisi baris, bukan nomornya.',
          'for (let b = 0; b < grid[0].length; b++)': 'Itu jumlah kolom, dan error saat grid kosong.',
        }),
        slot('Loop untuk setiap kolom di baris `b`.', 'for (let k = 0; k < grid[b].length; k++)', {
          'for (let k = 0; k < grid.length; k++)': 'Itu jumlah baris, kolom bisa lebih banyak.',
          'for (let k = 1; k < grid[b].length; k++)': 'Kolom pertama tidak pernah dimulai.',
          'for (const k of grid[b])': '`k` jadi berisi `0`/`1`, bukan nomor kolom.',
        }),
        slot('Apa yang dilakukan untuk tiap sel?', 'pulau += sapu(b, k)', {
          'pulau += grid[b][k]': 'Menghitung sel daratan, bukan pulau.',
          'pulau = sapu(b, k)': 'Hanya hasil sel terakhir yang tersimpan.',
          'pulau += sapu(k, b)': 'Argumennya baris dulu, lalu kolom.',
        }),
      ],
      trace: floodTrace,
    },
    prehard: {
      mission,
      headerLine: 'function hitungPulau(grid) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        chain([
          ['function', 'Buat fungsi bantu di dalam.', { const: '`const` butuh `=` sesudah nama.', return: 'Belum ada hasil.', for: 'Siapkan fungsinya dulu.' }],
          ['sapu', 'Nama fungsi yang menenggelamkan pulau.', { hitungPulau: 'Itu nama fungsi luarnya.', grid: '`grid` sudah dipakai parameter.', pulau: '`pulau` untuk penghitung.' }],
          '(',
          ['b', 'Parameter pertama: nomor baris.', { grid: '`grid` sudah terlihat dari luar.', pulau: 'Itu penghitung.', sapu: 'Itu nama fungsinya.' }],
          ',',
          ['k', 'Parameter kedua: nomor kolom.', { b: '`b` sudah dipakai.', grid: '`grid` sudah terlihat dari luar.', pulau: 'Itu penghitung.' }],
          ')', '{',
          ['if', 'Penjaga di awal.', { while: 'Cukup diperiksa sekali.', for: 'Tidak ada yang diulang.', return: 'Periksa dulu selnya.' }],
          '(',
          ['grid[b]?.[k]', 'Baca sel dengan aman.', { 'grid[b][k]': 'Error saat `b` di luar grid.', 'grid[k]?.[b]': 'Baris dan kolom tertukar.', 'grid[b]': 'Itu satu baris penuh.' }],
          ['!==', 'Berhenti kalau bukan daratan.', { '===': 'Berhenti tepat di daratan.', '>': 'Air ikut lolos.', '=': '`=` mengisi nilai.' }],
          ['1', 'Angka untuk daratan.', { '0': 'Itu air.', b: 'Itu nomor baris.', k: 'Itu nomor kolom.' }],
          ')',
          ['return', 'Keluar dari `sapu`.', { break: 'Hanya untuk loop.', continue: 'Hanya untuk loop.', yield: 'Hanya untuk generator.' }],
          ['0', 'Tidak ada pulau baru di sini.', { '1': 'Air ikut terhitung.', pulau: 'Bukan jumlah total.', false: 'Yang dijumlahkan angka.' }],
          ';',
          ['grid[b][k]', 'Sel yang ditandai.', { 'grid[b]': 'Seluruh baris ikut hilang.', 'grid[k][b]': 'Baris dan kolom tertukar.', grid: 'Itu seluruh grid.' }],
          ['=', 'Ubah nilainya.', { '===': '`===` hanya membandingkan.', '!==': '`!==` hanya membandingkan.', '+=': 'Menambah `0` tidak mengubah sel, tetap daratan.' }],
          ['0', 'Ubah jadi air sebagai tanda sudah dikunjungi. Angka untuk air?', { '1': 'Dikunjungi terus tanpa henti.', b: '`b` itu nomor baris, bukan tanda air.', k: '`k` itu nomor kolom, bukan tanda air.' }],
          ';',
          ['sapu', 'Sapu tetangga pertama.', { hitungPulau: 'Fungsi luar akan menghitung dari awal.', pulau: 'Itu angka, bukan fungsi.', grid: '`grid` itu data, bukan fungsi.' }],
          '(',
          ['b + 1, k', 'Tetangga bawah.', { 'b + 1, k + 1': 'Itu diagonal.', 'k, b + 1': 'Baris dulu, lalu kolom.', 'b, k': 'Sel ini sudah jadi air.' }],
          ')', ';',
          ['sapu', 'Sapu tetangga berikutnya.', { hitungPulau: 'Fungsi luar akan menghitung dari awal.', pulau: 'Itu angka, bukan fungsi.', grid: '`grid` itu data, bukan fungsi.' }],
          '(',
          ['b - 1, k', 'Tetangga atas.', { 'b + 1, k': 'Bawah sudah disapu.', 'b - 1, k - 1': 'Itu diagonal.', 'k - 1, b': 'Baris dulu, lalu kolom.' }],
          ')', ';',
          ['sapu', 'Masih ada dua arah.', { hitungPulau: 'Fungsi luar akan menghitung dari awal.', pulau: 'Itu angka, bukan fungsi.', grid: '`grid` itu data, bukan fungsi.' }],
          '(',
          ['b, k + 1', 'Tetangga kanan.', { 'b + 1, k + 1': 'Itu diagonal.', 'b + 1, k': 'Bawah sudah disapu.', 'b, k': 'Sel ini sudah jadi air.' }],
          ')', ';',
          ['sapu', 'Arah terakhir.', { hitungPulau: 'Fungsi luar akan menghitung dari awal.', pulau: 'Itu angka, bukan fungsi.', grid: '`grid` itu data, bukan fungsi.' }],
          '(',
          ['b, k - 1', 'Tetangga kiri.', { 'b, k + 1': 'Kanan sudah disapu.', 'b - 1, k - 1': 'Itu diagonal.', 'b - 1, k': 'Atas sudah disapu.' }],
          ')', ';',
          ['return', 'Daratan sudah disapu. Beri tahu pemanggil.', { break: 'Hanya untuk loop.', const: 'Tidak perlu variabel baru.', continue: 'Hanya untuk loop.' }],
          ['1', 'Satu pulau ditemukan.', { '0': 'Pulau tidak pernah terhitung.', pulau: '`pulau` sudah ditambah di luar.', k: 'Itu nomor kolom.' }],
          ';', '}',
          ['let', 'Penghitung pulau akan bertambah.', { const: '`const` tidak bisa ditambah.', var: 'Hindari `var`.', return: 'Belum ada hasil.' }],
          ['pulau', 'Nama penghitung.', { sapu: 'Itu nama fungsi.', grid: 'Sudah dipakai.', b: '`b` untuk nomor baris.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '<': 'Ini bukan kondisi.' }],
          ['0', 'Pulau sebelum mencari.', { '1': 'Grid tanpa daratan harus `0`.', '-1': 'Jumlah tidak negatif.', 'grid.length': 'Itu jumlah baris.' }],
          ';',
          ['for', 'Telusuri setiap baris.', { if: '`if` hanya sekali.', while: 'Butuh penghitung dengan tiga bagian.', return: 'Belum selesai.' }],
          '(',
          ['let b = 0', 'Mulai dari baris pertama.', { 'const b = 0': '`const` tidak bisa dinaikkan.', 'let b = 1': 'Baris pertama terlewat.', 'let k = 0': '`k` untuk kolom.' }],
          ';',
          ['b < grid.length', 'Sampai baris terakhir.', { 'b <= grid.length': 'Satu baris di luar grid, `grid[b]` kosong.', 'b < grid[0].length': 'Itu jumlah kolom.', 'b > grid.length': 'Langsung salah.' }],
          ';',
          ['b++', 'Baris berikutnya.', { 'k++': '`k` milik loop dalam.', 'b--': 'Mundur ke baris yang tidak ada.', 'b + 1': 'Tidak mengubah `b`.' }],
          ')', '{',
          ['for', 'Telusuri setiap kolom.', { if: '`if` hanya sekali.', while: 'Butuh penghitung dengan tiga bagian.', return: 'Belum selesai.' }],
          '(',
          ['let k = 0', 'Mulai dari kolom pertama.', { 'const k = 0': '`const` tidak bisa dinaikkan.', 'let k = 1': 'Kolom pertama terlewat.', 'let b = 0': '`b` sudah jadi nomor baris.' }],
          ';',
          ['k < grid[b].length', 'Sampai kolom terakhir.', { 'k < grid.length': 'Itu jumlah baris.', 'k < b': 'Hanya sebagian kolom yang dilihat.', 'k > grid[b].length': 'Langsung salah.' }],
          ';',
          ['k++', 'Kolom berikutnya.', { 'b++': '`b` milik loop luar.', 'k--': 'Mundur ke kolom yang tidak ada.', 'k + 1': 'Tidak mengubah `k`.' }],
          ')',
          ['pulau', 'Yang diperbarui tiap sel.', { grid: 'Grid diubah oleh `sapu`.', sapu: 'Itu fungsi.', k: '`k` diubah oleh `for`.' }],
          ['+=', 'Tambahkan hasil sapuan.', { '*=': 'Dimulai dari `0`, hasil kalinya tetap `0`.', '-=': 'Jumlahnya jadi negatif.', '===': '`===` hanya membandingkan.' }],
          ['sapu', 'Fungsi yang dipanggil.', { hitungPulau: 'Itu fungsi luarnya.', grid: '`grid` bukan fungsi.', pulau: 'Itu angka.' }],
          '(',
          ['b', 'Argumen pertama: baris.', { k: 'Baris dulu, baru kolom.', grid: '`sapu` butuh nomor baris.', pulau: 'Itu penghitung.' }],
          ',',
          ['k', 'Argumen kedua: kolom.', { b: 'Itu nomor baris.', grid: '`sapu` butuh nomor kolom.', pulau: 'Itu penghitung.' }],
          ')', ';', '}',
          ['return', 'Semua sel sudah diperiksa.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['pulau', 'Apa jawabannya?', { grid: 'Grid sudah jadi air semua.', sapu: 'Itu fungsi.', b: '`b` hanya ada di dalam loop.' }],
          ';',
        ]),
        's1',
        {
          flood: 'Kali ini pakai fungsi bantu yang memanggil dirinya sendiri untuk menenggelamkan pulau. Apa kata pertamanya?',
          stack: 'Kali ini tanpa fungsi bantu: sel yang harus dikunjungi disimpan di tumpukan. Siapkan dulu penghitung pulau. Keyword apa?',
        },
        'let',
        { return: 'Belum ada hasil.', for: 'Masih ada yang harus disiapkan sebelum menelusuri grid.' },
        [
            ['pulau', 'Nama penghitung.', { grid: '`grid` sudah dipakai parameter.', for: '`for` adalah keyword, bukan nama.', return: '`return` adalah keyword, bukan nama.' }],
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '<': 'Ini bukan kondisi.' }],
            ['0', 'Pulau sebelum mencari.', { '1': 'Grid tanpa daratan harus `0`.', '-1': 'Jumlah tidak negatif.', 'grid.length': 'Itu jumlah baris.' }],
            ';',
            ['for', 'Telusuri setiap baris.', { if: '`if` hanya jalan sekali.', return: 'Belum selesai.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let b = 0', 'Mulai dari baris pertama.', { 'const b = 0': '`const` tidak bisa dinaikkan.', 'let b = 1': 'Baris pertama terlewat.', 'let k = 0': '`k` untuk kolom.' }],
            ';',
            ['b < grid.length', 'Sampai baris terakhir.', { 'b <= grid.length': 'Satu baris di luar grid, `grid[b]` kosong.', 'b < grid[0].length': 'Itu jumlah kolom.', 'b > grid.length': 'Langsung salah.' }],
            ';',
            ['b++', 'Baris berikutnya.', { 'k++': '`k` belum dibuat di sini.', 'b--': 'Mundur ke baris yang tidak ada.', 'b + 1': 'Tidak mengubah `b`.' }],
            ')', '{',
            ['for', 'Telusuri setiap kolom.', { if: '`if` hanya jalan sekali.', return: 'Belum selesai.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let k = 0', 'Mulai dari kolom pertama.', { 'const k = 0': '`const` tidak bisa dinaikkan.', 'let k = 1': 'Kolom pertama terlewat.', 'let b = 0': '`b` sudah jadi nomor baris.' }],
            ';',
            ['k < grid[b].length', 'Sampai kolom terakhir.', { 'k < grid.length': 'Itu jumlah baris.', 'k < b': 'Hanya sebagian kolom yang dilihat.', 'k > grid[b].length': 'Langsung salah.' }],
            ';',
            ['k++', 'Kolom berikutnya.', { 'b++': '`k` jadi tidak pernah maju.', 'k--': 'Mundur ke kolom yang tidak ada.', 'k + 1': 'Tidak mengubah `k`.' }],
            ')', '{',
            ['pulau', 'Sel daratan yang belum dikunjungi berarti satu temuan baru. Variabel mana yang bertambah?', { grid: 'Grid bukan penghitung.', k: '`k` diubah oleh `for`.', b: '`b` diubah oleh `for`.' }],
            ['+=', 'Tambahkan isi selnya.', { '*=': 'Dimulai dari `0`, hasil kalinya tetap `0`.', '-=': 'Jumlahnya jadi negatif.', '===': '`===` hanya membandingkan.' }],
            ['grid[b][k]', 'Tambah berapa untuk sel ini?', { 'grid[b]': 'Itu satu baris penuh.', 'grid[k][b]': 'Baris dan kolom tertukar.', '1': 'Air ikut terhitung.' }],
            ';',
            ['const', 'Siapkan tumpukan untuk sel ini. Variabelnya tidak diganti.', { return: 'Belum selesai.', new: '`new` membuat object.', if: 'Siapkan tumpukannya dulu.' }],
            ['tumpukan', 'Nama untuk daftar sel yang harus dikunjungi.', { grid: '`grid` sudah dipakai parameter.', pulau: '`pulau` untuk penghitung.', b: '`b` untuk nomor baris.' }],
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
            ['[[b, k]]', 'Sel apa yang pertama masuk?', { '[]': 'Kosong, jadi sel ini tidak pernah diproses.', '[b, k]': 'Itu dua angka, bukan daftar berisi satu pasangan.', '[[k, b]]': 'Urutannya baris dulu, lalu kolom.' }],
            ';',
            ['while', 'Ulang selama tumpukan masih berisi.', { if: '`if` hanya memproses satu sel.', return: 'Selnya belum diproses.', const: 'Tidak perlu variabel baru.' }],
            '(',
            ['tumpukan.length > 0', 'Kapan masih ada isinya?', { 'tumpukan.length > 1': 'Isi awalnya satu, loop tidak jalan.', 'tumpukan.length === 0': 'Itu saat kosong.', 'tumpukan.length >= 0': 'Selalu benar, lalu mengambil dari tumpukan kosong.' }],
            ')', '{',
            ['const [x, y]', 'Pecah sel yang diambil jadi baris dan kolom.', { 'const [y, x]': 'Baris dan kolom tertukar.', 'const x, y': 'Tanpa kurung siku, pasangannya tidak terpecah.', 'const [b, k]': 'Nama itu sudah berarti sel awal.' }],
            ['=', 'Isi dari tumpukan.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
            ['tumpukan.pop', 'Ambil dan keluarkan sel teratas.', { 'tumpukan.push': '`push` menambah, bukan mengambil.', 'tumpukan.at': '`at` tidak mengeluarkan item.', 'tumpukan.slice': '`slice` hanya menyalin.' }],
            '(', ')', ';',
            ['if', 'Periksa sel itu dulu.', { while: 'Cukup diperiksa sekali.', for: 'Ini diperiksa sekali, bukan diulang.', return: 'Periksa dulu selnya.' }],
            '(',
            ['grid[x]?.[y]', 'Baca sel dengan aman.', { 'grid[x][y]': 'Error saat `x` di luar grid.', 'grid[y]?.[x]': 'Baris dan kolom tertukar.', 'grid[b]?.[k]': 'Itu sel awal, bukan sel yang diambil.' }],
            ['!==', 'Lewati kalau bukan daratan.', { '===': 'Daratan malah dilewati.', '>': 'Air ikut lolos.', '=': '`=` mengisi nilai.' }],
            ['1', 'Angka untuk daratan.', { '0': 'Itu air.', b: 'Itu nomor baris.', x: 'Itu nomor baris sel ini.' }],
            ')',
            ['continue', 'Bukan daratan. Lanjut ke sel berikutnya.', { break: 'Sisa tumpukan ditinggalkan.', 'return 0': 'Seluruh fungsi selesai terlalu cepat.', 'return pulau': 'Fungsi selesai sebelum grid habis.' }],
            ';',
            ['grid[x][y]', 'Sel mana yang ditandai?', { 'grid[b][k]': 'Selalu sel awal, tetangga diproses berulang.', 'grid[y][x]': 'Baris dan kolom tertukar.', 'grid[x]': 'Seluruh baris ikut hilang.' }],
            ['=', 'Ubah nilainya.', { '===': '`===` hanya membandingkan.', '!==': '`!==` hanya membandingkan.', '+=': 'Menambah `0` tidak mengubah sel.' }],
            ['0', 'Ubah jadi air sebagai tanda sudah dikunjungi. Angka untuk air?', { '1': 'Tetap daratan, diproses terus.', x: '`x` itu nomor baris, bukan tanda air.', b: '`b` itu nomor baris, bukan tanda air.' }],
            ';',
            ['tumpukan.push', 'Taruh tetangganya.', { 'tumpukan.pop': '`pop` mengeluarkan, bukan menaruh.', 'tumpukan.concat': '`concat` membuat array baru, tumpukan tidak berubah.', 'tumpukan.add': '`add` milik `Set`.' }],
            '(',
            ['[x + 1, y], [x - 1, y]', 'Tetangga atas dan bawah.', { '[x + 1, y + 1], [x - 1, y - 1]': 'Itu diagonal.', '[y, x + 1], [y, x - 1]': 'Baris dan kolom tertukar.', '[x, y], [x, y]': 'Itu sel yang sama, sudah jadi air.' }],
            ',',
            ['[x, y + 1], [x, y - 1]', 'Dua tetangga sisanya.', { '[x + 1, y], [x - 1, y]': 'Atas dan bawah sudah ditaruh.', '[x + 1, y - 1], [x - 1, y + 1]': 'Itu diagonal.', '[x, y], [x, y]': 'Itu sel yang sama, sudah jadi air.' }],
            ')', ';', '}', '}', '}',
            ['return', 'Semua sel sudah diperiksa.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
            ['pulau', 'Apa jawabannya?', { grid: 'Grid sudah jadi air semua.', tumpukan: '`tumpukan` hanya ada di dalam loop.', b: '`b` hanya ada di dalam loop.' }],
            ';',
        ],
      ),
      pool: [],
      traceByBranch: { flood: floodTrace, stack: stackTrace },
    },
    hard: {
      mission,
      starterCode: 'function hitungPulau(grid) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Setiap kali menemukan daratan yang belum dikunjungi, itu satu pulau baru. Tenggelamkan seluruh sambungannya supaya tidak terhitung lagi.',
        'fungsi sapu(b, k):\n  jika sel bukan daratan: kembalikan 0\n  ubah sel jadi 0\n  sapu atas, bawah, kiri, kanan\n  kembalikan 1\nuntuk tiap sel: pulau += sapu(b, k)\nkembalikan pulau',
      ],
      tests: [
        { label: 'Tiga pulau 3×3', args: [[[1, 1, 0], [0, 0, 1], [1, 0, 1]]], expected: 3 },
        { label: 'Cincin daratan', args: [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], expected: 1 },
        { label: 'Diagonal tidak bersambung', args: [[[1, 0], [0, 1]]], expected: 2, isEdgeCase: true },
        { label: 'Hanya air', args: [[[0, 0, 0], [0, 0, 0]]], expected: 0, isEdgeCase: true },
        { label: 'Grid kosong', args: [[]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'Bentuk U (perlu naik)', args: [[[1, 0, 1], [1, 0, 1], [1, 1, 1]]], expected: 1 },
        { label: 'Siku ke kiri', args: [[[0, 0, 0, 1], [1, 1, 1, 1]]], expected: 1 },
        { label: 'Satu baris', args: [[[1, 0, 1, 1, 0, 1]]], expected: 3 },
        { label: 'Bentuk U pendek', args: [[[1, 0, 1], [1, 1, 1]]], expected: 1 },
      ],
      approaches: [
        { id: 'stack', label: 'Tumpukan / antrean', complexity: 'O(baris × kolom)', pattern: /\.(pop|shift)\s*\(/ },
        { id: 'dfs', label: 'DFS rekursif', complexity: 'O(baris × kolom)', pattern: /\bfunction\b[\s\S]*\bfunction\b|=>/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'DFS rekursif',
          code: 'function hitungPulau(grid) {\n  function sapu(b, k) {\n    if (grid[b]?.[k] !== 1) return 0;\n    grid[b][k] = 0;\n    sapu(b + 1, k); sapu(b - 1, k);\n    sapu(b, k + 1); sapu(b, k - 1);\n    return 1;\n  }\n  let pulau = 0;\n  for (let b = 0; b < grid.length; b++) {\n    for (let k = 0; k < grid[b].length; k++) pulau += sapu(b, k);\n  }\n  return pulau;\n}',
          expectPass: true,
        },
        {
          name: 'Tumpukan',
          code: 'function hitungPulau(grid) {\n  let pulau = 0;\n  for (let b = 0; b < grid.length; b++) {\n    for (let k = 0; k < grid[b].length; k++) {\n      pulau += grid[b][k];\n      const tumpukan = [[b, k]];\n      while (tumpukan.length > 0) {\n        const [x, y] = tumpukan.pop();\n        if (grid[x]?.[y] !== 1) continue;\n        grid[x][y] = 0;\n        tumpukan.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);\n      }\n    }\n  }\n  return pulau;\n}',
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function hitungPulau(grid) {
  let pulau = 0;
  for (let b = 0; b < grid.length; b++) {
    for (let k = 0; k < grid[b].length; k++) {
      pulau += grid[b][k];
      const tumpukan = [[b, k]];
      {{0}} (tumpukan.length > 0) {
        const [x, y] = tumpukan.{{1}}();
        if (grid[x]?.[y] !== 1) {{2}};
        grid[x][y] = 0;
        tumpukan.{{3}}([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
    }
  }
  return pulau;
}`),
      blanks: [
        slot('Ulang selama tumpukan masih berisi. Keyword apa?', 'while', {
          if: 'Hanya satu sel yang diproses.',
          for: '`for` butuh tiga bagian.',
          switch: '`switch` memilih cabang, bukan mengulang.',
        }),
        slot('Method untuk mengambil item teratas tumpukan?', 'pop', {
          push: '`push` menambah, bukan mengambil.',
          slice: '`slice` menyalin, tumpukan tidak pernah berkurang.',
          at: '`at` butuh indeks dan tidak mengeluarkan item.',
        }),
        slot('Sel ini bukan daratan. Apa yang dilakukan?', 'continue', {
          break: 'Sisa tumpukan ditinggalkan, sebagian pulau tak disapu.',
          'return 0': 'Seluruh fungsi selesai terlalu cepat.',
          'return pulau': 'Fungsi selesai sebelum grid habis.',
        }),
        slot('Method untuk menaruh empat tetangga ke tumpukan?', 'push', {
          pop: '`pop` mengeluarkan item dan mengabaikan argumen.',
          add: '`add` milik `Set`.',
          concat: '`concat` membuat array baru, tumpukan tidak berubah.',
        }),
      ],
      trace: stackTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function hitungPulau(grid) {
  let pulau = 0;
  for (let b = 0; b < grid.length; b++) {
    for (let k = 0; k < grid[b].length; k++) {
      {{0}};
      const tumpukan = {{1}};
      while (tumpukan.length > 0) {
        const [x, y] = {{2}};
        if ({{3}}) continue;
        {{4}};
        tumpukan.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
    }
  }
  return pulau;
}`),
      blanks: [
        slot('Sel `1` yang masih tersisa berarti pulau baru.', 'pulau += grid[b][k]', {
          'pulau++': 'Semua sel terhitung, termasuk air.',
          'pulau = grid[b][k]': 'Hitungan sebelumnya tertimpa.',
          'pulau += grid[k][b]': 'Baris dan kolom tertukar.',
        }),
        slot('Isi awal tumpukan: sel ini saja.', '[[b, k]]', {
          '[]': 'Kosong, loop tidak jalan dan sel tidak ditenggelamkan.',
          '[b, k]': 'Itu dua angka, bukan satu pasangan koordinat.',
          '[[k, b]]': 'Urutannya baris dulu, lalu kolom.',
        }),
        slot('Keluarkan sel teratas.', 'tumpukan.pop()', {
          'tumpukan[0]': 'Sel teratas tidak dikeluarkan, jadi tumpukan tidak pernah habis.',
          'tumpukan.length': 'Itu angka, tidak bisa dipecah jadi `x` dan `y`.',
          'tumpukan.at(-1)': '`at` hanya membaca: sel tetap di tumpukan, jadi loop tidak berhenti.',
        }),
        slot('Kapan sel ini dilewati?', 'grid[x]?.[y] !== 1', {
          'grid[x][y] !== 1': 'Error saat `x` di luar grid.',
          'grid[x]?.[y] === 0': 'Di luar grid bukan `0`, tumpukan tumbuh terus.',
          'grid[x]?.[y] === 1': 'Daratan malah dilewati.',
        }),
        slot('Tenggelamkan sel ini.', 'grid[x][y] = 0', {
          'grid[b][k] = 0': 'Yang tenggelam selalu sel awal, tetangga diulang terus.',
          'grid[x][y] = 1': 'Tetap daratan, diproses terus.',
          'grid[x] = []': 'Seluruh baris ikut hilang.',
        }),
      ],
      trace: stackTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function hitungPulau(grid) {
  let pulau = 0;
  for (let b = 0; b < grid.length; b++) {
    for (let k = 0; k < grid[b].length; k++) {
      pulau += grid[b][k];
      {{0}};
      {{1}} {
        {{2}};
        {{3}};
        grid[x][y] = 0;
        {{4}};
      }
    }
  }
  return pulau;
}`),
      blanks: [
        slot('Baris menyiapkan tumpukan berisi sel ini.', 'const tumpukan = [[b, k]]', {
          'const tumpukan = []': 'Kosong, sel tidak pernah ditenggelamkan.',
          'const tumpukan = [b, k]': 'Itu dua angka, bukan satu pasangan.',
          'const tumpukan = grid[b]': 'Itu baris grid, bukan daftar koordinat.',
        }),
        slot('Baris loop selama masih ada isi.', 'while (tumpukan.length > 0)', {
          'if (tumpukan.length > 0)': 'Hanya sel awal yang diproses.',
          'while (tumpukan.length > 1)': 'Tumpukan awal hanya berisi satu sel, jadi loop tidak jalan sama sekali.',
          'while (tumpukan.length === 0)': 'Tumpukan berisi satu, loop tidak jalan.',
        }),
        slot('Baris mengambil koordinat teratas.', 'const [x, y] = tumpukan.pop()', {
          'const [x, y] = tumpukan[0]': 'Sel tidak dikeluarkan, jadi tumpukan tidak pernah habis.',
          'const [y, x] = tumpukan.pop()': 'Baris dan kolom tertukar.',
          'const [x, y] = [b, k]': 'Selalu sel awal dan tidak ada yang dikeluarkan, jadi loop tidak berhenti.',
        }),
        slot('Baris yang membuang air dan luar grid.', 'if (grid[x]?.[y] !== 1) continue', {
          'if (grid[x]?.[y] !== 1) break': 'Sisa tumpukan ditinggalkan.',
          'if (grid[x][y] !== 1) continue': 'Error saat `x` di luar grid.',
          'if (grid[x]?.[y] === 0) continue': 'Luar grid lolos, tumpukan tumbuh terus.',
        }),
        slot('Baris menaruh empat tetangga.', 'tumpukan.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])', {
          'tumpukan.push([x + 1, y], [x, y + 1])': 'Atas dan kiri tidak pernah dikunjungi.',
          'tumpukan.push([x + 1, y + 1], [x - 1, y - 1])': 'Itu tetangga diagonal.',
          'tumpukan.push([x, y])': 'Hanya sel sendiri, tetangga tidak dijangkau.',
        }),
      ],
      trace: stackTrace,
    }],
  },
  practice: {
    read: {
      args: [[[1, 1, 0], [0, 0, 1], [1, 0, 1]]],
      predict: { answer: 3, wrong: [5, 2] },
      purpose: slot('`pulau` dipakai untuk menyimpan apa?', 'Banyaknya pulau yang sudah ditemukan', {
        'Banyaknya sel daratan yang sudah dikunjungi': 'Satu sapuan menambah `1` saja, berapa pun sel yang ditenggelamkan.',
        'Nomor baris pulau yang terakhir': 'Nomor baris disimpan di `b`, bukan di `pulau`.',
      }),
      frameLines: [[9], [10, 11, 3, 4, 5, 6, 7], [11, 3], [10, 11, 3, 4, 5, 6, 7], [10, 11, 3, 4, 5, 6, 7, 13]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 4,
        option: 'for (let k = 0; k < grid.length; k++)',
        inputs: [
          { args: [[[1, 1, 1]]], got: 1, expected: 1 },
          { args: [[[1, 0, 1]]], got: 1, expected: 2 },
          { args: [[[1, 0, 0]]], got: 1, expected: 1 },
        ],
      },
      {
        tier: 'challenge',
        blank: 2,
        option: 'sapu(b + 1, k + 1)',
        inputs: [
          { args: [[[1, 1], [0, 1]]], got: 1, expected: 1 },
          { args: [[[1, 0], [1, 1]]], got: 1, expected: 1 },
          { args: [[[1, 0], [0, 1]]], got: 1, expected: 2 },
        ],
      },
    ],
    change: [
      {
        request: 'Sekarang hitung kolam, bukan pulau: kumpulan sel `0` yang bersambung ke atas, bawah, kiri, atau kanan. Contoh: `[[1,1],[1,0]]` punya 1 kolam.',
        tests: [
          { args: [[[1, 1, 0], [0, 0, 1], [1, 0, 1]]], expected: 2 },
          { args: [[[0, 0], [0, 0]]], expected: 1 },
          { args: [[[1, 0], [0, 1]]], expected: 2 },
          { args: [[[1, 1]]], expected: 0 },
        ],
        edits: [
          {
            line: 3,
            answer: 'if (grid[b]?.[k] !== 0) return 0;',
            wrongHints: {
              'if (grid[b]?.[k] === 1) return 0;': 'Sel di luar grid bukan `1`, jadi ikut lolos dan sapuan melewati tepi.',
              'if (grid[b][k] !== 0) return 0;': '`grid[b]` di luar grid kosong, jadi error.',
            },
          },
          {
            line: 4,
            answer: 'grid[b][k] = 1;',
            wrongHints: {
              'grid[b][k] === 1;': 'Itu hanya membandingkan, selnya tidak ditandai.',
              'grid[k][b] = 1;': 'Baris dan kolom tertukar, jadi sel yang salah yang ditandai.',
            },
          },
        ],
        lineHints: {
          5: 'Kolam juga bersambung ke atas dan bawah.',
          7: 'Satu sapuan tetap bernilai `1`, sekarang untuk satu kolam.',
          11: 'Semua sel tetap diberikan ke `sapu`. Di sana diputuskan dihitung atau tidak.',
        },
        missed: 'Coba `[[0,0],[0,0]]`. Itu satu kolam, jadi jawabannya harus `1`.',
        why: 'Yang disapu sekarang air. Sel yang sudah dihitung ditandai `1` supaya tidak dihitung lagi.',
      },
      {
        request: "Isi petanya sekarang teks `'1'` dan `'0'`, bukan angka. Contoh: `[['1','0'],['0','1']]` punya 2 pulau.",
        tests: [
          { args: [[['1', '1', '0'], ['0', '0', '1']]], expected: 2 },
          { args: [[['1', '0'], ['0', '1']]], expected: 2 },
          { args: [[['0', '0']]], expected: 0 },
          { args: [[]], expected: 0 },
        ],
        edits: [
          {
            line: 3,
            answer: "if (grid[b]?.[k] !== '1') return 0;",
            wrongHints: {
              "if (grid[b]?.[k] !== '0') return 0;": 'Terbalik: yang disapu dan dihitung justru air.',
              "if (grid[b]?.[k] === '0') return 0;": "Sel di luar grid bukan `'0'`, jadi ikut lolos lalu error.",
            },
          },
        ],
        lineHints: {
          4: "Tandanya boleh tetap angka `0`. Yang penting bukan `'1'` lagi.",
          7: '`sapu` mengembalikan angka untuk dijumlahkan, bukan isi peta.',
          11: 'Yang dijumlahkan hasil `sapu`, bukan teks di peta.',
        },
        missed: "Coba `[['1']]`. Itu satu pulau.",
        why: "Teks `'1'` tidak sama dengan angka `1`, jadi syarat di awal `sapu` harus membandingkan dengan `'1'`.",
      },
    ],
  },
  siblings: [
    {
      id: 'max-island-area',
      title: 'Pulau Terluas',
      fnName: 'luasTerbesar',
      leetcode: { number: 695, slug: 'max-area-of-island' },
      mission: '`grid` berisi `1` (daratan) dan `0` (air). Kembalikan jumlah sel pada pulau terbesar (sambungan atas, bawah, kiri, kanan), atau `0` jika tidak ada daratan.',
      starterCode: 'function luasTerbesar(grid) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Sapuannya sama. Bedanya, tiap panggilan mengembalikan banyaknya sel yang ia tenggelamkan.',
        'fungsi luas(b, k):\n  jika bukan daratan: kembalikan 0\n  tenggelamkan\n  kembalikan 1 + luas keempat tetangga\nambil yang terbesar dari semua sel',
      ],
      tests: [
        { label: 'Pulau 3 sel dan 1 sel', args: [[[1, 1, 0], [0, 1, 0], [0, 0, 1]]], expected: 3 },
        { label: 'Semua daratan 2×3', args: [[[1, 1, 1], [1, 1, 1]]], expected: 6 },
        { label: 'Hanya air', args: [[[0, 0], [0, 0]]], expected: 0, isEdgeCase: true },
        { label: 'Grid kosong', args: [[]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'Pulau terbesar di akhir', args: [[[1, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 1]]], expected: 6 },
        { label: 'Bentuk U', args: [[[1, 0, 1], [1, 1, 1]]], expected: 5 },
        { label: 'Satu baris', args: [[[0, 1, 1]]], expected: 2 },
      ],
      approaches: [
        { id: 'stack', label: 'Tumpukan / antrean', complexity: 'O(baris × kolom)', pattern: /\.(pop|shift)\s*\(/ },
        { id: 'dfs', label: 'DFS rekursif', complexity: 'O(baris × kolom)', pattern: /\bfunction\b[\s\S]*\bfunction\b|=>/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'DFS', code: 'function luasTerbesar(grid) {\n  function luas(b, k) {\n    if (grid[b]?.[k] !== 1) return 0;\n    grid[b][k] = 0;\n    return 1 + luas(b + 1, k) + luas(b - 1, k) + luas(b, k + 1) + luas(b, k - 1);\n  }\n  let terbesar = 0;\n  for (let b = 0; b < grid.length; b++) {\n    for (let k = 0; k < grid[b].length; k++) terbesar = Math.max(terbesar, luas(b, k));\n  }\n  return terbesar;\n}', expectPass: true },
      ],
    },
    {
      id: 'flood-fill',
      title: 'Ember Cat',
      fnName: 'warnaiUlang',
      leetcode: { number: 733, slug: 'flood-fill' },
      mission: 'Ubah warna sel `(b, k)` dan semua sel sewarna yang bersambung dengannya (atas, bawah, kiri, kanan) menjadi `warna`, lalu kembalikan `grid`. `(b, k)` selalu ada di dalam grid, dan `warna` boleh sama dengan warna lama.',
      starterCode: 'function warnaiUlang(grid, b, k, warna) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Ingat warna lamanya, lalu sapu hanya sel yang berwarna itu. Kalau warna baru sama dengan warna lama, sel yang sudah dicat tidak bisa dibedakan, jadi sapuan tidak berhenti.',
        'lama = grid[b][k]\njika lama == warna: kembalikan grid\nfungsi cat(x, y):\n  jika sel bukan warna lama: berhenti\n  ubah jadi warna\n  cat keempat tetangga\ncat(b, k), kembalikan grid',
      ],
      tests: [
        { label: 'Isi daerah 2 jadi 5', args: [[[2, 2, 0], [2, 0, 2], [2, 2, 2]], 0, 0, 5], expected: [[5, 5, 0], [5, 0, 5], [5, 5, 5]] },
        { label: 'Diagonal tidak ikut', args: [[[1, 3], [3, 1]], 0, 0, 7], expected: [[7, 3], [3, 1]] },
        { label: 'Warna baru sama dengan lama', args: [[[4, 4], [4, 0]], 0, 1, 4], expected: [[4, 4], [4, 0]], isEdgeCase: true },
        { label: 'Grid satu sel', args: [[[0]], 0, 0, 9], expected: [[9]], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'Mulai dari tengah', args: [[[0, 1, 0], [1, 1, 1], [0, 1, 0]], 1, 1, 2], expected: [[0, 2, 0], [2, 2, 2], [0, 2, 0]] },
        { label: 'Harus naik dan ke kiri', args: [[[6, 6, 6], [1, 1, 6], [6, 6, 6]], 2, 0, 8], expected: [[8, 8, 8], [1, 1, 8], [8, 8, 8]] },
      ],
      approaches: [
        { id: 'stack', label: 'Tumpukan / antrean', complexity: 'O(baris × kolom)', pattern: /\.(pop|shift)\s*\(/ },
        { id: 'dfs', label: 'DFS rekursif', complexity: 'O(baris × kolom)', pattern: /\bfunction\b[\s\S]*\bfunction\b|=>/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'DFS', code: 'function warnaiUlang(grid, b, k, warna) {\n  const lama = grid[b][k];\n  if (lama === warna) return grid;\n  function cat(x, y) {\n    if (grid[x]?.[y] !== lama) return;\n    grid[x][y] = warna;\n    cat(x + 1, y); cat(x - 1, y);\n    cat(x, y + 1); cat(x, y - 1);\n  }\n  cat(b, k);\n  return grid;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
