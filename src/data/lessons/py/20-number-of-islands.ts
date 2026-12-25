import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../20-number-of-islands';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript. A negative position wraps around in Python, so both bounds are explicit.
const [area, fill] = js.siblings;

const mission =
  '`grid` berisi `1` (daratan) dan `0` (air). Kembalikan jumlah pulau. Daratan satu pulau bersambung ke atas, bawah, kiri, atau kanan, tidak secara diagonal. Grid boleh kosong.';

// Each grid is drawn as one row: index = row * 3 + column.
const floodTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { grid: '[[1, 1, 0], [0, 0, 1], [1, 0, 1]]', sel: '-', pulau: 0, darat: 5 }, array: [1, 1, 0, 0, 0, 1, 1, 0, 1], note: 'Grid 3×3 ditulis per baris: `110`, `001`, `101`. `darat` adalah jumlah sel daratan yang tersisa.' },
  { stepLabel: 'sel (0, 0)', variables: { grid: '[[0, 0, 0], [0, 0, 1], [1, 0, 1]]', sel: '(0, 0)', pulau: 1, darat: 3 }, array: [0, 0, 0, 0, 0, 1, 1, 0, 1], pointers: { sel: 0 }, note: '`sapu` menenggelamkan `(0, 0)` dan `(0, 1)` sekaligus.' },
  { stepLabel: 'sel (0, 1)', variables: { grid: '[[0, 0, 0], [0, 0, 1], [1, 0, 1]]', sel: '(0, 1)', pulau: 1, darat: 3 }, array: [0, 0, 0, 0, 0, 1, 1, 0, 1], pointers: { sel: 1 }, note: 'Sudah jadi air, `sapu` memberi `0`.' },
  { stepLabel: 'sel (1, 2)', variables: { grid: '[[0, 0, 0], [0, 0, 0], [1, 0, 0]]', sel: '(1, 2)', pulau: 2, darat: 1 }, array: [0, 0, 0, 0, 0, 0, 1, 0, 0], pointers: { sel: 5 }, note: 'Pulau baru: `(1, 2)` bersambung ke bawah dengan `(2, 2)`.' },
  { stepLabel: 'sel (2, 0)', variables: { grid: '[[0, 0, 0], [0, 0, 0], [0, 0, 0]]', sel: '(2, 0)', pulau: 3, darat: 0 }, array: [0, 0, 0, 0, 0, 0, 0, 0, 0], pointers: { sel: 6 }, note: 'Daratan terakhir berdiri sendiri. Total `3` pulau.' },
];

const stackTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { grid: '[[1, 1, 0], [0, 0, 1]]', diambil: '-', pulau: 0, darat: 3 }, array: [1, 1, 0, 0, 0, 1], note: 'Grid 2×3 ditulis per baris: `110`, `001`. `darat` adalah jumlah sel daratan yang tersisa.' },
  { stepLabel: 'ambil (0, 0)', variables: { grid: '[[0, 1, 0], [0, 0, 1]]', diambil: '(0, 0)', pulau: 1, darat: 2 }, array: [0, 1, 0, 0, 0, 1], pointers: { sel: 0 }, note: 'Ditenggelamkan, lalu empat tetangganya masuk tumpukan.' },
  { stepLabel: 'ambil (0, 1)', variables: { grid: '[[0, 0, 0], [0, 0, 1]]', diambil: '(0, 1)', pulau: 1, darat: 1 }, array: [0, 0, 0, 0, 0, 1], pointers: { sel: 1 }, note: 'Tetangga yang daratan ikut ditenggelamkan.' },
  { stepLabel: 'tumpukan habis', variables: { grid: '[[0, 0, 0], [0, 0, 1]]', diambil: '-', pulau: 1, darat: 1 }, array: [0, 0, 0, 0, 0, 1], note: 'Sisa isi tumpukan hanya air atau di luar grid.' },
  { stepLabel: 'ambil (1, 2)', variables: { grid: '[[0, 0, 0], [0, 0, 0]]', diambil: '(1, 2)', pulau: 2, darat: 0 }, array: [0, 0, 0, 0, 0, 0], pointers: { sel: 5 }, note: '`(1, 2)` hanya diagonal dari pulau pertama, jadi pulau baru.' },
];

const BOUNDS = '0 <= b < len(grid) and 0 <= k < len(grid[b])';

const flood = `def hitung_pulau(grid):
    def sapu(b, k):
        di_dalam = ${BOUNDS}
        if not di_dalam or grid[b][k] != 1:
            return 0
        grid[b][k] = 0
        sapu(b + 1, k)
        sapu(b - 1, k)
        sapu(b, k + 1)
        sapu(b, k - 1)
        return 1
    pulau = 0
    for b in range(len(grid)):
        for k in range(len(grid[b])):
            pulau += sapu(b, k)
    return pulau`;

const stack = `def hitung_pulau(grid):
    pulau = 0
    for b in range(len(grid)):
        for k in range(len(grid[b])):
            pulau += grid[b][k]
            tumpukan = [(b, k)]
            while tumpukan:
                x, y = tumpukan.pop()
                di_dalam = 0 <= x < len(grid) and 0 <= y < len(grid[x])
                if not di_dalam or grid[x][y] != 1:
                    continue
                grid[x][y] = 0
                tumpukan.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    return pulau`;

/** The code with `from` replaced by slots, in order. */
const stage = (code: string, swaps: [from: string, to: string][]) =>
  codeLines(swaps.reduce((text, [from, to], i) => text.replace(from, to.replace('?', `{{${i}}}`)), code), 'py');

// --- Pre-Hard ---

const assign = (wrong: Record<string, string> = {}): Link => ['=', 'Isi nilainya.', { '==': '`==` membandingkan.', '+=': 'Variabel baru belum punya nilai.', ':': '`:` membuka blok.', ...wrong }];

/** The two loops over every cell, shared by both paths. */
const loops = (): Link[] => [
  ['for', 'Telusuri setiap baris.', { if: '`if` hanya jalan sekali.', while: 'Dengan `while` nomornya harus dinaikkan sendiri.', return: 'Belum ada hasil.' }],
  ['b', 'Nama untuk nomor baris.', { grid: 'Nama itu sudah dipakai petanya.', pulau: 'Itu penghitung.', k: '`k` disimpan untuk kolom.' }],
  ['in', 'Ambil nomornya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['range(len(grid))', 'Deret nomor semua baris.', { grid: '`b` jadi berisi baris, bukan nomornya.', 'range(1, len(grid))': 'Baris pertama terlewat.', 'len(grid)': 'Satu angka tidak bisa diulang.' }],
  ':',
  ['for', 'Telusuri setiap kolom di baris ini.', { if: '`if` hanya jalan sekali.', while: 'Dengan `while` nomornya harus dinaikkan sendiri.', return: 'Belum selesai.' }],
  ['k', 'Nama untuk nomor kolom.', { b: '`b` sudah jadi nomor baris.', grid: 'Nama itu sudah dipakai petanya.', pulau: 'Itu penghitung.' }],
  ['in', 'Ambil nomornya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['range(len(grid[b]))', 'Deret nomor semua kolom.', { 'grid[b]': '`k` jadi berisi `0`/`1`, bukan nomor kolom.', 'range(len(grid))': 'Itu jumlah baris, kolom bisa lebih banyak.', 'range(1, len(grid[b]))': 'Kolom pertama terlewat.' }],
  ':',
];

/** `di_dalam = …` for the cell (row, col). */
const inside = (row: 'b' | 'x', col: 'k' | 'y'): Link[] => [
  ['di_dalam', 'Catat dulu apakah sel ini ada di dalam grid. Nama catatannya?', { grid: 'Nama itu sudah dipakai petanya.', pulau: 'Itu penghitung.', [OUT]: 'Pemeriksaan selnya belum ditulis.' }],
  assign(),
  [`0 <= ${row} < len(grid)`, 'Nomor baris yang sah?', { [`${row} < len(grid)`]: '`-1` lolos, dan Python membacanya sebagai baris terakhir.', [`0 <= ${row} <= len(grid)`]: '`len(grid)` sudah di luar grid, jadi `IndexError`.', [`0 < ${row} < len(grid)`]: 'Baris pertama dianggap di luar grid.' }],
  ['and', 'Baris dan kolom harus sah. Penghubungnya?', { or: 'Satu batas saja benar sudah dianggap di dalam.', '&&': 'Python tidak memakai `&&`.', ',': 'Hasilnya pasangan nilai, bukan satu jawaban.' }],
  [`0 <= ${col} < len(grid[${row}])`, 'Nomor kolom yang sah?', { [`${col} < len(grid[${row}])`]: '`-1` lolos, dan Python membacanya sebagai kolom terakhir.', [`0 <= ${col} < len(grid)`]: 'Itu jumlah baris, bukan jumlah kolom.', [`0 < ${col} < len(grid[${row}])`]: 'Kolom pertama dianggap di luar grid.' }],
  NL,
];

/** `if not di_dalam or cell != 1:` */
const guard = (cell: string, swapped: string): Link[] => [
  ['if', 'Periksa dulu selnya.', { elif: 'Belum ada `if` sebelumnya di blok ini.', for: 'Tidak ada yang diulang.', else: '`else` tidak menerima syarat.' }],
  ['not', 'Dilewati kalau di luar grid. Tulis apa dulu?', { di_dalam: 'Terbalik: sel di dalam grid yang dibuang.', True: 'Semua sel dilewati.', [cell]: 'Sel dibaca sebelum batasnya dipakai.' }],
  ['di_dalam', 'Apa yang dibalik?', { grid: 'Itu seluruh peta.', pulau: 'Itu penghitung.', True: '`not True` selalu `False`, batasnya tidak dipakai.' }],
  ['or', 'Salah satu saja sudah cukup untuk dilewati. Penghubungnya?', { and: 'Air di dalam grid ikut lolos.', not: '`not` hanya membalik satu nilai.', '||': 'Python tidak memakai `||`.' }],
  [cell, 'Sel mana yang dibaca?', { [swapped]: 'Baris dan kolom tertukar.', grid: 'Itu seluruh peta, tidak pernah sama dengan `1`.', di_dalam: 'Itu catatan batas, bukan isi selnya.' }],
  ['!=', 'Dilewati kalau bukan daratan.', { '==': 'Daratan malah dilewati.', '=': '`=` mengisi nilai.', '>': 'Air ikut lolos.' }],
  ['1', 'Angka untuk daratan.', { '0': 'Itu air.', b: 'Itu nomor baris.', k: 'Itu nomor kolom.' }],
  ':',
];

const sink = (cell: string, swapped: string): Link[] => [
  [cell, 'Tandai sel ini. Sel yang mana?', { [swapped]: 'Baris dan kolom tertukar.', grid: 'Itu seluruh peta, bukan satu sel.', [OUT]: 'Sel ini belum ditandai, jadi blok ini belum selesai.' }],
  assign({ '+=': 'Menambah `0` tidak mengubah sel.' }),
  ['0', 'Ubah jadi air. Angka untuk air?', { '1': 'Tetap daratan, dikunjungi terus.', b: '`b` itu nomor baris, bukan tanda air.', k: '`k` itu nomor kolom, bukan tanda air.' }],
  NL,
];

const sweep = (call: string, ask: string, wrong: Record<string, string>): Link[] => [[call, ask, wrong], NL];

const lastLine: Link[] = [
  ['return', 'Semua sel sudah diperiksa. Langkah terakhir?', { break: 'Sudah di luar loop.', print: '`print` hanya mencetak, tidak menyerahkan hasil.', if: 'Tidak ada yang diperiksa lagi.' }],
  ['pulau', 'Apa jawabannya?', { grid: 'Grid sudah jadi air semua.', b: '`b` hanya nomor baris terakhir.', True: 'Itu bukan jumlah yang diminta.' }],
];

const count: Link[] = [
  ['pulau', 'Penghitung untuk jawabannya. Namanya?', { grid: 'Sudah dipakai parameter.', for: '`for` adalah keyword, bukan nama.', return: 'Belum ada hasil.' }],
  assign(),
  ['0', 'Pulau sebelum mencari.', { '1': 'Grid tanpa daratan harus `0`.', '-1': 'Jumlah tidak negatif.', 'len(grid)': 'Itu jumlah baris.' }],
  NL,
];

const steps = pyChain([
  ['def', 'Buat fungsi bantu di dalam.', { return: 'Belum ada hasil.', for: 'Ada yang harus disiapkan dulu.' }],
  ['sapu', 'Nama fungsi yang menenggelamkan pulau.', { hitung_pulau: 'Itu nama fungsi luarnya.', grid: '`grid` sudah dipakai parameter.', pulau: '`pulau` untuk penghitung.' }],
  '(',
  ['b', 'Parameter pertama: nomor baris.', { grid: '`grid` sudah terlihat dari luar.', pulau: 'Itu penghitung.', sapu: 'Itu nama fungsinya.' }],
  ',',
  ['k', 'Parameter kedua: nomor kolom.', { b: '`b` sudah dipakai.', grid: '`grid` sudah terlihat dari luar.', pulau: 'Itu penghitung.' }],
  ')',
  ':',
  ...inside('b', 'k'),
  ...guard('grid[b][k]', 'grid[k][b]'),
  ['return', 'Keluar dari `sapu`.', { [OUT]: 'Cabang ini belum punya isi.', break: 'Hanya untuk loop.', continue: 'Hanya untuk loop.' }],
  ['0', 'Tidak ada pulau baru di sini.', { '1': 'Air ikut terhitung.', pulau: 'Bukan jumlah total.', None: '`None` tidak bisa dijumlahkan.' }],
  NL,
  leave('Penjaganya sudah lengkap. Lalu?', { else: '`else` harus sejajar dengan `if`, bukan di dalam isinya.', return: 'Ditulis di sini, baris itu tidak pernah jalan.', break: 'Tidak ada loop di sini.' }),
  ...sink('grid[b][k]', 'grid[k][b]'),
  ...sweep('sapu(b + 1, k)', 'Sapu tetangga bawah.', { 'sapu(b + 1, k + 1)': 'Itu diagonal.', 'sapu(k, b + 1)': 'Baris dulu, lalu kolom.', 'sapu(b, k)': 'Sel ini sudah jadi air.' }),
  ...sweep('sapu(b - 1, k)', 'Sapu tetangga atas.', { 'sapu(b + 1, k)': 'Bawah sudah disapu.', 'sapu(b - 1, k - 1)': 'Itu diagonal.', 'sapu(k - 1, b)': 'Baris dulu, lalu kolom.' }),
  ...sweep('sapu(b, k + 1)', 'Sapu tetangga kanan.', { 'sapu(b + 1, k + 1)': 'Itu diagonal.', 'sapu(b + 1, k)': 'Bawah sudah disapu.', [OUT]: 'Masih ada dua arah yang belum disapu.' }),
  ...sweep('sapu(b, k - 1)', 'Arah terakhir.', { 'sapu(b, k + 1)': 'Kanan sudah disapu.', 'sapu(b - 1, k - 1)': 'Itu diagonal.', [OUT]: 'Sisi kiri belum disapu.' }),
  ['return', 'Daratan sudah disapu. Beri tahu pemanggil.', { [OUT]: '`sapu` akan memberi `None` untuk pulau yang ditemukan.', print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Tidak ada loop di sini.' }],
  ['1', 'Satu pulau ditemukan.', { '0': 'Pulau tidak pernah terhitung.', pulau: '`pulau` sudah dijumlah di luar.', None: '`None` tidak bisa dijumlahkan.' }],
  NL,
  leave('`sapu` sudah selesai. Lalu?', { pulau: 'Ditulis di sini, baris itu tidak pernah jalan.', for: 'Kalau masih di dalam `sapu`, loop ini tidak pernah jalan.', else: '`else` harus langsung mengikuti isi `if`.' }),
  ...count,
  ...loops(),
  ['pulau', 'Yang diperbarui tiap sel.', { grid: 'Grid diubah oleh `sapu`.', sapu: 'Itu nama fungsi.', k: '`k` diubah oleh `for`.' }],
  ['+=', 'Tambahkan hasil sapuan.', { '==': '`==` hanya membandingkan.', '-=': 'Jumlahnya jadi negatif.', '*=': '`0` dikali apa pun tetap `0`.' }],
  ['sapu(b, k)', 'Tambah apa untuk sel ini?', { 'grid[b][k]': 'Yang terhitung sel daratan, bukan pulau.', 'sapu(k, b)': 'Baris dulu, lalu kolom.', '1': 'Semua sel terhitung, termasuk air.' }],
  NL,
  leave('Sel ini sudah dihitung. Lalu?', { return: '`return` di sini berhenti di sel pertama.', break: '`break` menghentikan loop kolom di sel pertama.', else: 'Tidak ada `if` di sini.' }),
  leave('Semua kolom di baris ini sudah. Lalu?', { return: '`return` di sini berhenti setelah baris pertama.', break: '`break` menghentikan loop di baris pertama.', else: 'Tidak ada `if` di sini.' }),
  ...lastLine,
]);

const lesson: AlgorithmLesson = {
  id: 'number-of-islands',
  fnName: 'hitung_pulau',
  langNotes: [
    'Di Python `grid[-1]` tidak error: itu baris terakhir. Di JavaScript hasilnya `undefined`. Karena itu `0 <=` harus diperiksa.',
    '`0 <= b < len(grid)` memeriksa dua batas sekaligus. Di JavaScript tulisan seperti itu tidak memeriksa rentang.',
    '`while tumpukan` berjalan selama list masih berisi. Di JavaScript array kosong `[]` tetap dianggap benar.',
  ],
  tiers: {
    easy: {
      mission,
      lines: stage(flood, [['grid[b][k] = 0', 'grid[b][k] = ?'], ['sapu(b, k - 1)', 'sapu(b, ?)'], ['pulau += sapu(b, k)', 'pulau += ?']]),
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
      lines: stage(flood, [['di_dalam or', 'di_dalam ?'], ['return 0', '? 0'], ['sapu(b - 1, k)', 'sapu(b ? 1, k)'], ['pulau +=', 'pulau ?']]),
      blanks: [
        slot('Sel dilewati kalau di luar grid, atau bukan daratan. Penghubungnya?', 'or', {
          and: 'Air ikut lolos dan sapuan sampai ke luar grid: `IndexError`.',
          '||': 'Python tidak memakai `||`, tulis `or`.',
          '&&': 'Python tidak memakai `&&`, dan artinya pun "dan".',
        }),
        slot('Keyword untuk keluar dari `sapu` sambil memberi nilai?', 'return', {
          break: '`break` hanya untuk loop.',
          continue: '`continue` hanya untuk loop.',
          yield: '`sapu` jadi generator, hasilnya tidak bisa dijumlahkan.',
        }),
        slot('Bawah sudah `b + 1`. Bagaimana tetangga atas?', '-', {
          '+': 'Bawah disapu dua kali, atas tidak pernah.',
          '*': '`b * 1` tetap baris yang sama.',
          '//': '`b // 1` tetap baris yang sama.',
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
      lines: stage(flood, [
        ['not di_dalam or grid[b][k] != 1', '?'],
        ['grid[b][k] = 0', '?'],
        ['sapu(b + 1, k)', '?'],
        ['sapu(b, k - 1)', '?'],
        ['return 1', 'return ?'],
        ['for k in range(len(grid[b]))', 'for k in ?'],
      ]),
      blanks: [
        slot('Kapan sel ini dilewati?', 'not di_dalam or grid[b][k] != 1', {
          'grid[b][k] != 1': 'Di luar grid tidak dicek, jadi `IndexError` atau berputar ke belakang.',
          'not di_dalam and grid[b][k] != 1': 'Air ikut lolos dan sapuan sampai ke luar grid: `IndexError`.',
          'not di_dalam': 'Air ikut lolos, lalu disapu terus tanpa henti.',
        }),
        slot('Tandai sel ini supaya tidak dikunjungi lagi.', 'grid[b][k] = 0', {
          'grid[b][k] == 0': 'Itu membandingkan, sel tidak berubah.',
          'grid[b] = 0': 'Satu baris jadi angka, lalu `len(grid[b])` error.',
          'grid[k][b] = 0': 'Baris dan kolom tertukar.',
        }),
        slot('Sapu tetangga di bawah.', 'sapu(b + 1, k)', {
          'sapu(b - 1, k)': 'Itu atas, yang sudah ditulis di baris berikutnya.',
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
          'pulau + 1': '`pulau` sudah dijumlah di luar, jadi hitungannya membengkak.',
        }),
        slot('Nomor kolom mana saja yang ditelusuri?', 'range(len(grid[b]))', {
          'range(len(grid))': 'Itu jumlah baris, kolom bisa lebih banyak.',
          'range(len(grid[b]) - 1)': 'Kolom terakhir tidak pernah dimulai.',
          'range(b)': 'Hanya sebagian kolom yang dilihat.',
        }),
      ],
      trace: floodTrace,
    },
    challenge: {
      mission,
      lines: stage(flood, [
        [`di_dalam = ${BOUNDS}`, '?'],
        ['if not di_dalam or grid[b][k] != 1', '?'],
        ['grid[b][k] = 0', '?'],
        ['sapu(b + 1, k)', '?'],
        ['for k in range(len(grid[b]))', '?'],
        ['pulau += sapu(b, k)', '?'],
      ]),
      blanks: [
        slot('Baris pertama `sapu`: apakah sel ini ada di dalam grid?', `di_dalam = ${BOUNDS}`, {
          'di_dalam = b < len(grid) and k < len(grid[b])': '`-1` lolos, dan Python membacanya dari ujung lain.',
          'di_dalam = 0 <= b <= len(grid) and 0 <= k < len(grid[b])': '`b` boleh sama dengan `len(grid)`, lalu `grid[b]` error.',
          'di_dalam = 0 <= b < len(grid) and 0 <= k < len(grid)': 'Batas kolom memakai jumlah baris.',
        }),
        slot('Baris penjaga: kapan sel ini dilewati?', 'if not di_dalam or grid[b][k] != 1', {
          'if grid[b][k] != 1 or not di_dalam': 'Sel dibaca sebelum batas dipakai, jadi bisa `IndexError`.',
          'if not di_dalam and grid[b][k] != 1': 'Air ikut lolos dan sapuan sampai ke luar grid: `IndexError`.',
          'if di_dalam or grid[b][k] != 1': 'Semua sel di dalam grid ditolak, hasilnya `0`.',
        }),
        slot('Baris yang mencegah kunjungan ulang.', 'grid[b][k] = 0', {
          'grid[b][k] = 1': 'Tetap daratan, dikunjungi terus.',
          'grid[b] = []': 'Seluruh baris ikut hilang.',
          'grid[k][b] = 0': 'Baris dan kolom tertukar.',
        }),
        slot('Sapuan ke tetangga bawah.', 'sapu(b + 1, k)', {
          'sapu(b - 1, k)': 'Itu atas, yang sudah ditulis di baris berikutnya.',
          'sapu(b + 1, k + 1)': 'Itu diagonal.',
          'sapu(k + 1, b)': 'Argumennya baris dulu, lalu kolom.',
        }),
        slot('Loop untuk setiap kolom di baris `b`.', 'for k in range(len(grid[b]))', {
          'for k in range(len(grid))': 'Itu jumlah baris, kolom bisa lebih banyak.',
          'for k in range(1, len(grid[b]))': 'Kolom pertama tidak pernah dimulai.',
          'for k in grid[b]': '`k` jadi berisi `0`/`1`, bukan nomor kolom.',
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
      lang: 'py',
      mission,
      headerLine: 'def hitung_pulau(grid):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's1',
        {
          flood: 'Kali ini pakai fungsi bantu yang memanggil dirinya sendiri untuk menenggelamkan daratan. Apa kata pertamanya?',
          stack: 'Kali ini tanpa fungsi bantu: sel yang harus dikunjungi disimpan di tumpukan. Yang disiapkan paling dulu apa?',
        },
        'pulau',
        { return: 'Belum ada hasil.', for: 'Ada yang harus disiapkan dulu.' },
        [
          assign(),
          ['0', 'Pulau sebelum mencari.', { '1': 'Grid tanpa daratan harus `0`.', '-1': 'Jumlah tidak negatif.', 'len(grid)': 'Itu jumlah baris.' }],
          NL,
          ...loops(),
          ['pulau', 'Sel daratan yang belum dikunjungi berarti satu temuan baru. Variabel mana yang bertambah?', { grid: 'Grid bukan penghitung.', k: '`k` diubah oleh `for`.', b: '`b` diubah oleh `for`.' }],
          ['+=', 'Tambahkan isi selnya.', { '==': '`==` hanya membandingkan.', '-=': 'Jumlahnya jadi negatif.', '*=': '`0` dikali apa pun tetap `0`.' }],
          ['grid[b][k]', 'Tambah berapa untuk sel ini?', { 'grid[b]': 'Itu satu baris penuh.', 'grid[k][b]': 'Baris dan kolom tertukar.', '1': 'Air ikut terhitung.' }],
          NL,
          ['tumpukan', 'Nama untuk list sel yang harus dikunjungi.', { grid: '`grid` sudah dipakai parameter.', pulau: '`pulau` untuk penghitung.', [OUT]: 'Sel ini belum ditenggelamkan.' }],
          assign(),
          ['[(b, k)]', 'Sel apa yang pertama masuk?', { '[]': 'Kosong, jadi sel ini tidak pernah diproses.', '[b, k]': 'Itu dua angka, bukan list berisi satu pasangan.', '[(k, b)]': 'Urutannya baris dulu, lalu kolom.' }],
          NL,
          ['while', 'Ulang selama tumpukan masih berisi.', { if: '`if` hanya memproses satu sel.', for: '`for` butuh `in` dan isi yang ditelusuri.', return: 'Selnya belum diproses.' }],
          ['tumpukan', 'Selama apa masih berisi?', { pulau: 'Loop tidak peduli isi tumpukan, `pop` bisa gagal: `IndexError`.', grid: '`grid` tetap berisi, jadi `pop` pada list kosong: `IndexError`.', True: 'Tidak pernah berhenti sendiri: akhirnya `IndexError`.' }],
          ':',
          ['x, y', 'Pecah sel yang diambil jadi baris dan kolom.', { 'y, x': 'Baris dan kolom tertukar.', 'b, k': 'Nama itu sudah berarti sel awal.', x: '`x` jadi berisi pasangan, bukan nomor baris.' }],
          assign(),
          ['tumpukan.pop', 'Ambil dan keluarkan sel teratas.', { 'tumpukan.append': '`append` menambah, bukan mengambil.', 'tumpukan.remove': '`remove` mencari isi tertentu.', 'tumpukan.peek': 'List di Python tidak punya `peek`.' }],
          '(',
          ')',
          NL,
          ...inside('x', 'y'),
          ...guard('grid[x][y]', 'grid[y][x]'),
          ['continue', 'Lewati sel ini, lanjut ke sel berikutnya.', { break: 'Sisa tumpukan ditinggalkan.', 'return 0': 'Seluruh fungsi selesai terlalu cepat.', [OUT]: 'Cabang ini belum punya isi.' }],
          NL,
          leave('Sel yang tidak perlu sudah dilewati. Lalu?', { else: '`else` harus sejajar dengan `if`, bukan di dalam isinya.', break: 'Ditulis di sini, baris itu tidak pernah jalan.', return: 'Ditulis di sini, baris itu tidak pernah jalan.' }),
          ...sink('grid[x][y]', 'grid[y][x]'),
          ['tumpukan.extend', 'Taruh keempat tetangganya sekaligus.', { 'tumpukan.append': '`append` memasukkan seluruh list sebagai satu isi.', 'tumpukan.pop': '`pop` mengeluarkan, bukan menaruh.', 'tumpukan.add': '`add` milik set.' }],
          '(',
          '[',
          ['(x + 1, y), (x - 1, y)', 'Tetangga atas dan bawah.', { '(x + 1, y + 1), (x - 1, y - 1)': 'Itu diagonal.', '(y, x + 1), (y, x - 1)': 'Baris dan kolom tertukar.', '(x, y), (x, y)': 'Itu sel yang sama, sudah jadi air.' }],
          ',',
          ['(x, y + 1), (x, y - 1)', 'Dua tetangga sisanya.', { '(x + 1, y), (x - 1, y)': 'Atas dan bawah sudah ditaruh.', '(x + 1, y - 1), (x - 1, y + 1)': 'Itu diagonal.', '(x, y), (x, y)': 'Itu sel yang sama, sudah jadi air.' }],
          ']',
          ')',
          NL,
          leave('Tetangga sudah ditaruh. Lalu?', { return: '`return` di sini berhenti di daratan pertama.', break: '`break` meninggalkan sisa tumpukan.', else: '`else` harus langsung mengikuti isi `if`.' }),
          leave('Tumpukan sudah habis. Lalu?', { return: '`return` di sini berhenti di sel pertama.', break: '`break` menghentikan loop kolom di sel pertama.', else: 'Tidak ada `if` di sini.' }),
          leave('Semua kolom di baris ini sudah. Lalu?', { return: '`return` di sini berhenti setelah baris pertama.', break: '`break` menghentikan loop di baris pertama.', else: 'Tidak ada `if` di sini.' }),
          ...lastLine,
        ],
        pyChain,
      ),
      pool: [],
      traceByBranch: { flood: floodTrace, stack: stackTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def hitung_pulau(grid):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        js.tiers.hard.hints[0],
        'fungsi sapu(b, k):\n  jika di luar grid atau bukan daratan: kembalikan 0\n  ubah sel jadi 0\n  sapu atas, bawah, kiri, kanan\n  kembalikan 1\nuntuk tiap sel: pulau += sapu(b, k)\nkembalikan pulau',
      ],
      hiddenTests: [...js.tiers.hard.hiddenTests, { label: 'Atas dan bawah terpisah', args: [[[1], [0], [1]]], expected: 2 }],
      approaches: [
        { id: 'stack', label: 'Tumpukan / antrean', complexity: 'O(baris × kolom)', pattern: /\.(pop|popleft)\s*\(/ },
        { id: 'dfs', label: 'DFS rekursif', complexity: 'O(baris × kolom)', pattern: /\bdef\b[\s\S]*\bdef\b/ },
      ],
      bestPracticeRules: [],
      samples: [
        { name: 'DFS rekursif', code: flood, expectPass: true },
        { name: 'Tumpukan', code: stack, expectPass: true },
        { name: 'Demo Bug (lupa batas 0)', code: flood.replace(BOUNDS, 'b < len(grid) and k < len(grid[b])'), expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: stage(stack, [['while tumpukan', '? tumpukan'], ['tumpukan.pop', 'tumpukan.?'], ['continue', '?'], ['tumpukan.extend', 'tumpukan.?']]),
      blanks: [
        slot('Ulang selama tumpukan masih berisi. Keyword apa?', 'while', {
          if: 'Hanya satu sel yang diproses.',
          for: '`for` butuh `in`, jadi ini error.',
          with: '`with` bukan untuk mengulang.',
        }),
        slot('Method untuk mengambil yang teratas?', 'pop', {
          append: '`append` menaruh dan butuh satu isi.',
          remove: '`remove` butuh isi yang mau dibuang.',
          peek: 'List di Python tidak punya `peek`.',
        }),
        slot('Sel ini tidak perlu diproses. Apa yang dilakukan?', 'continue', {
          break: 'Sisa tumpukan ditinggalkan, sebagian pulau tak disapu.',
          'return 0': 'Seluruh fungsi selesai terlalu cepat.',
          'return pulau': 'Fungsi selesai sebelum grid habis.',
        }),
        slot('Method untuk menaruh empat tetangga sekaligus?', 'extend', {
          append: 'Seluruh list masuk sebagai satu isi, lalu `x, y = …` error.',
          add: '`add` milik set, list tidak punya.',
          push: 'List di Python tidak punya `push`.',
        }),
      ],
      trace: stackTrace,
    }],
    advanced: [{
      mission,
      lines: stage(stack, [
        ['pulau += grid[b][k]', '?'],
        ['[(b, k)]', '?'],
        ['tumpukan.pop()', '?'],
        ['not di_dalam or grid[x][y] != 1', '?'],
        ['grid[x][y] = 0', '?'],
      ]),
      blanks: [
        slot('Sel `1` yang masih tersisa berarti pulau baru.', 'pulau += grid[b][k]', {
          'pulau += 1': 'Semua sel terhitung, termasuk air.',
          'pulau = grid[b][k]': 'Hitungan sebelumnya tertimpa.',
          'pulau += grid[k][b]': 'Baris dan kolom tertukar.',
        }),
        slot('Isi awal tumpukan: sel ini saja.', '[(b, k)]', {
          '[]': 'Kosong, loop tidak jalan dan sel tidak ditenggelamkan.',
          '[b, k]': 'Itu dua angka, bukan satu pasangan koordinat.',
          '[(k, b)]': 'Urutannya baris dulu, lalu kolom.',
        }),
        slot('Keluarkan sel teratas.', 'tumpukan.pop()', {
          'tumpukan[-1]': 'Sel teratas tidak dikeluarkan, jadi tumpukan tidak pernah habis.',
          'tumpukan.pop': 'Tanpa `()` method tidak dijalankan, lalu `x, y` gagal.',
          'len(tumpukan)': 'Itu angka, tidak bisa dipecah jadi `x` dan `y`.',
        }),
        slot('Kapan sel ini dilewati?', 'not di_dalam or grid[x][y] != 1', {
          'grid[x][y] != 1': 'Di luar grid tidak dicek, jadi `IndexError` atau berputar ke belakang.',
          'not di_dalam or grid[x][y] == 1': 'Daratan malah dilewati.',
          'not di_dalam and grid[x][y] != 1': 'Air ikut lolos, dan sel di luar grid tetap dibaca: `IndexError`.',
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
      lines: stage(stack, [
        ['tumpukan = [(b, k)]', '?'],
        ['while tumpukan', '?'],
        ['x, y = tumpukan.pop()', '?'],
        ['di_dalam = 0 <= x < len(grid) and 0 <= y < len(grid[x])', '?'],
        ['if not di_dalam or grid[x][y] != 1', '?'],
        ['tumpukan.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])', '?'],
      ]),
      blanks: [
        slot('Baris menyiapkan tumpukan berisi sel ini.', 'tumpukan = [(b, k)]', {
          'tumpukan = []': 'Kosong, sel tidak pernah ditenggelamkan.',
          'tumpukan = [b, k]': 'Itu dua angka, bukan satu pasangan.',
          'tumpukan = grid[b]': 'Itu baris grid, bukan list koordinat.',
        }),
        slot('Baris loop selama masih ada isi.', 'while tumpukan', {
          'if tumpukan': 'Hanya sel awal yang diproses.',
          'while len(tumpukan) > 1': 'Tumpukan awal hanya berisi satu sel, jadi loop tidak jalan.',
          'while not tumpukan': 'Tumpukan berisi satu, jadi loop tidak jalan.',
        }),
        slot('Baris mengambil koordinat teratas.', 'x, y = tumpukan.pop()', {
          'x, y = tumpukan[-1]': 'Sel tidak dikeluarkan, jadi tumpukan tidak pernah habis.',
          'y, x = tumpukan.pop()': 'Baris dan kolom tertukar.',
          'x, y = b, k': 'Selalu sel awal, tidak ada yang keluar, jadi tidak berhenti.',
        }),
        slot('Apakah sel yang diambil ada di dalam grid?', 'di_dalam = 0 <= x < len(grid) and 0 <= y < len(grid[x])', {
          'di_dalam = x < len(grid) and y < len(grid[x])': '`-1` lolos, dan Python membacanya dari ujung lain.',
          'di_dalam = 0 <= x <= len(grid) and 0 <= y < len(grid[x])': '`x` boleh sama dengan `len(grid)`, lalu `grid[x]` error.',
          'di_dalam = 0 <= x < len(grid) and 0 <= y < len(grid)': 'Batas kolom memakai jumlah baris.',
        }),
        slot('Baris yang membuang air dan luar grid.', 'if not di_dalam or grid[x][y] != 1', {
          'if grid[x][y] != 1': 'Di luar grid tidak dicek, jadi `IndexError` atau berputar ke belakang.',
          'if not di_dalam and grid[x][y] != 1': 'Air ikut lolos, dan sel di luar grid tetap dibaca: `IndexError`.',
          'if not di_dalam or grid[x][y] == 1': 'Daratan malah dilewati.',
        }),
        slot('Baris menaruh empat tetangga.', 'tumpukan.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])', {
          'tumpukan.extend([(x + 1, y), (x, y + 1)])': 'Atas dan kiri tidak pernah dikunjungi.',
          'tumpukan.extend([(x + 1, y + 1), (x - 1, y - 1)])': 'Itu tetangga diagonal.',
          'tumpukan.append([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])': 'List masuk sebagai satu isi, lalu tidak bisa dipecah jadi `x, y`.',
        }),
      ],
      trace: stackTrace,
    }],
  },
  practice: {
    read: {
      args: js.practice.read.args,
      predict: js.practice.read.predict,
      purpose: js.practice.read.purpose,
      frameLines: [[12], [13, 14, 15, 3, 4, 5, 6, 7, 8, 9, 10, 11], [14, 15, 3, 4, 5], [13, 14, 15, 3, 4, 5, 6, 7, 8, 9, 10, 11], [13, 14, 15, 3, 4, 5, 6, 7, 8, 9, 10, 11, 16]],
    },
    test: [
      { ...js.practice.test[0], blank: 4, option: 'for k in range(len(grid))' },
      {
        tier: 'challenge',
        blank: 0,
        option: 'di_dalam = b < len(grid) and k < len(grid[b])',
        inputs: [
          { args: [[[1], [1], [0]]], got: 1, expected: 1 },
          { args: [[[1], [0], [0]]], got: 1, expected: 1 },
          { args: [[[1], [0], [1]]], got: 1, expected: 2 },
        ],
      },
    ],
    change: [
      {
        request: js.practice.change[0].request.replace('punya 1 kolam', 'berisi 1 kolam'),
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 4,
            answer: 'if not di_dalam or grid[b][k] != 0:',
            wrongHints: {
              'if not di_dalam or grid[b][k] == 0:': 'Terbalik: air malah dilewati, dan yang disapu daratan.',
              'if not di_dalam and grid[b][k] != 0:': 'Sel apa pun di dalam grid lolos, sapuan sampai keluar: `IndexError`.',
            },
          },
          {
            line: 6,
            answer: 'grid[b][k] = 1',
            wrongHints: {
              'grid[b][k] == 1': 'Itu hanya membandingkan, selnya tidak ditandai.',
              'grid[k][b] = 1': 'Baris dan kolom tertukar, jadi sel yang salah yang ditandai.',
            },
          },
        ],
        lineHints: {
          7: 'Kolam juga bersambung ke atas dan bawah.',
          11: 'Satu sapuan tetap bernilai `1`, sekarang untuk satu kolam.',
          15: 'Semua sel tetap diberikan ke `sapu`. Di sana diputuskan dihitung atau tidak.',
        },
        alsoOk: { 3: 'Bisa juga di sini, tapi penjaga di bawahnya tetap harus ikut diganti.' },
        missed: 'Coba `[[0, 0], [0, 0]]`. Itu satu kolam, jadi jawabannya harus `1`.',
        why: 'Yang disapu sekarang air. Sel yang sudah dihitung ditandai `1` supaya tidak dihitung lagi.',
      },
      {
        request: js.practice.change[1].request.replace("`[['1','0'],['0','1']]` punya", "`[['1', '0'], ['0', '1']]` berisi"),
        tests: js.practice.change[1].tests,
        edits: [
          {
            line: 4,
            answer: "if not di_dalam or grid[b][k] != '1':",
            wrongHints: {
              "if not di_dalam or grid[b][k] != '0':": 'Terbalik: yang disapu dan dihitung justru air.',
              "if not di_dalam or grid[b][k] == '0':": "Sel yang ditandai berisi angka `0`, bukan `'0'`, jadi disapu terus.",
            },
          },
        ],
        lineHints: {
          11: '`sapu` tetap memberi angka, supaya bisa dijumlahkan.',
          15: '`sapu` mengembalikan angka untuk dijumlahkan, bukan isi peta.',
        },
        alsoOk: {
          3: 'Bisa juga di sini, tapi ada cara yang cukup mengganti satu baris.',
          6: "Bisa juga diganti, tapi angka `0` sudah cukup: yang penting bukan `'1'` lagi.",
        },
        missed: "Coba `[['1']]`. Itu satu pulau.",
        why: "Teks `'1'` tidak sama dengan angka `1`, jadi penjaga di `sapu` harus membandingkan dengan `'1'`.",
      },
    ],
  },
  siblings: [
    {
      ...area,
      fnName: 'luas_terbesar',
      mission: '`grid` berisi `1` (daratan) dan `0` (air). Kembalikan jumlah sel pada pulau terbesar (sambungan atas, bawah, kiri, kanan), atau `0` jika tidak ada daratan.',
      starterCode: 'def luas_terbesar(grid):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        area.hints[0],
        'fungsi luas(b, k):\n  jika di luar grid atau bukan daratan: kembalikan 0\n  tenggelamkan\n  kembalikan 1 + luas keempat tetangga\nambil yang terbesar dari semua sel',
      ],
      approaches: [
        { id: 'stack', label: 'Tumpukan / antrean', complexity: 'O(baris × kolom)', pattern: /\.(pop|popleft)\s*\(/ },
        { id: 'dfs', label: 'DFS rekursif', complexity: 'O(baris × kolom)', pattern: /\bdef\b[\s\S]*\bdef\b/ },
      ],
      bestPracticeRules: [],
      samples: [
        { name: 'DFS', code: `def luas_terbesar(grid):\n    def luas(b, k):\n        di_dalam = ${BOUNDS}\n        if not di_dalam or grid[b][k] != 1:\n            return 0\n        grid[b][k] = 0\n        return 1 + luas(b + 1, k) + luas(b - 1, k) + luas(b, k + 1) + luas(b, k - 1)\n    terbesar = 0\n    for b in range(len(grid)):\n        for k in range(len(grid[b])):\n            terbesar = max(terbesar, luas(b, k))\n    return terbesar`, expectPass: true },
      ],
    },
    {
      ...fill,
      fnName: 'warnai_ulang',
      starterCode: 'def warnai_ulang(grid, b, k, warna):\n    # tulis kodemu di sini\n    pass\n',
      hiddenTests: [...fill.hiddenTests, { label: 'Ujung baris tidak tersambung', args: [[[5, 0, 5]], 0, 0, 9], expected: [[9, 0, 5]] }],
      hints: [
        fill.hints[0],
        'lama = grid[b][k]\njika lama == warna: kembalikan grid\nfungsi cat(x, y):\n  jika di luar grid atau bukan warna lama: berhenti\n  ubah jadi warna\n  cat keempat tetangga\ncat(b, k), kembalikan grid',
      ],
      approaches: [
        { id: 'stack', label: 'Tumpukan / antrean', complexity: 'O(baris × kolom)', pattern: /\.(pop|popleft)\s*\(/ },
        { id: 'dfs', label: 'DFS rekursif', complexity: 'O(baris × kolom)', pattern: /\bdef\b[\s\S]*\bdef\b/ },
      ],
      bestPracticeRules: [],
      samples: [
        { name: 'DFS', code: 'def warnai_ulang(grid, b, k, warna):\n    lama = grid[b][k]\n    if lama == warna:\n        return grid\n    def cat(x, y):\n        di_dalam = 0 <= x < len(grid) and 0 <= y < len(grid[x])\n        if not di_dalam or grid[x][y] != lama:\n            return\n        grid[x][y] = warna\n        cat(x + 1, y)\n        cat(x - 1, y)\n        cat(x, y + 1)\n        cat(x, y - 1)\n    cat(b, k)\n    return grid', expectPass: true },
      ],
    },
  ],
};

export default lesson;
