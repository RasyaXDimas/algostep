import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../19-product-except-self';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [pivot, running] = js.siblings;

const mission =
  'Kembalikan list baru: posisi `i` berisi hasil kali semua angka di `arr` kecuali `arr[i]`, tanpa memakai pembagian. Untuk list kosong kembalikan `[]`, untuk list berisi satu angka kembalikan `[1]`.';

const input = [2, 3, 4, 5];

const sweepTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { kiri: 1, kanan: '-', hasil: '[]' }, array: input, note: 'Belum ada angka di kiri maupun kanan, jadi mulai dari `1`.' },
  { stepLabel: 'maju x = 3', variables: { kiri: 6, kanan: '-', hasil: '[1, 2]' }, array: input, pointers: { x: 1 }, note: 'Simpan hasil kali di kiri (`2`), baru kalikan `3` ke `kiri`.' },
  { stepLabel: 'maju selesai', variables: { kiri: 120, kanan: '-', hasil: '[1, 2, 6, 24]' }, array: input, pointers: { x: 3 }, note: 'Tiap posisi sekarang berisi hasil kali semua di kirinya.' },
  { stepLabel: 'mundur i = 3', variables: { kiri: 120, kanan: 5, hasil: '[1, 2, 6, 24]' }, array: input, pointers: { i: 3 }, note: '`24 * 1`: di kanan posisi `3` tidak ada angka.' },
  { stepLabel: 'mundur i = 2', variables: { kiri: 120, kanan: 20, hasil: '[1, 2, 30, 24]' }, array: input, pointers: { i: 2 }, note: '`6 * 5 = 30`, lalu `kanan` ikut mengambil `4`.' },
  { stepLabel: 'mundur selesai', variables: { kiri: 120, kanan: 120, hasil: '[60, 40, 30, 24]' }, array: input, pointers: { i: 0 }, note: 'Kiri kali kanan sudah lengkap di semua posisi.' },
];

// The second shape makes the same values step by step as in JavaScript.
const pairTrace = js.altTiers.medium[0].trace;

// --- Slots ---

const combineSlot = () => slot('Lengkapi posisi ini dengan sisi kanan.', 'hasil[i] *= kanan', {
  'hasil[i] = kanan': 'Sisi kiri yang sudah disimpan hilang.',
  'hasil[i] += kanan': 'Dua sisi harus dikalikan, bukan dijumlah.',
  'hasil[i] *= arr[i]': 'Angka di posisi itu sendiri malah ikut dikalikan.',
});
const rightSlot = (wrong: Record<string, string>) => slot('Siapkan `kanan` untuk posisi berikutnya.', 'kanan *= arr[i]', {
  'kanan += arr[i]': 'Yang diminta hasil kali, bukan jumlah.',
  'kanan = arr[i]': 'Angka yang lebih kanan terlupakan.',
  ...wrong,
});
const oneSlot = () => slot('Siapkan pengali baru untuk posisi `i`.', 'kali = 1', {
  'kali = 0': 'Semua hasil jadi `0`.',
  'kali = arr[i]': 'Angka di posisi itu sendiri ikut masuk.',
  'kali = i': 'Posisi malah ikut terkali, dan untuk `i` = `0` hasilnya `0`.',
});

// --- Pre-Hard ---

const assign = (wrong: Record<string, string> = {}): Link => ['=', 'Isi nilai awalnya.', { '==': '`==` hanya membandingkan.', '+=': 'Variabel baru belum punya nilai.', ':': '`:` tidak mengisi nilai.', ...wrong }];

const times: Link = ['*=', 'Kalikan dan simpan.', { '+=': 'Yang diminta hasil kali, bukan jumlah.', '==': '`==` hanya membandingkan, nilainya tidak berubah.', '*': '`*` saja menghitung, tapi hasilnya tidak disimpan.' }];

const append: Link = ['append', 'Method untuk menambah satu isi di akhir list?', { push: 'List Python tidak punya `push`: error.', extend: '`extend` butuh list, diberi satu angka: error.', add: '`add` milik set, bukan list: error.' }];

const forEach = (prompt: string): Link => ['for', prompt, { if: '`if` tidak mengisi nama sesudahnya: error.', while: '`while` membaca `in` sebagai syarat, dan nama sesudahnya belum punya nilai: error.', return: 'Belum semua posisi dihitung.' }];

const inWord: Link = ['in', 'Ambil satu per satu dari sebuah deret.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }];

const range: Link = ['range', 'Pembuat deret angka posisi?', { len: '`len` menghitung banyaknya, tidak membuat deret: error.', list: '`list` tidak membuat deret angka: error.', arr: '`arr` bukan fungsi: error.' }];

const lenOf = (wrong: Record<string, string>): Link[] => [
  ['len', 'Banyaknya isi dihitung dengan?', { sum: 'Yang didapat jumlah isinya, bukan banyaknya.', arr: '`arr` bukan fungsi: error.', range: '`range` butuh angka, bukan list: error.' }],
  '(',
  ['arr', 'Banyaknya isi dari apa?', wrong],
  ')',
];

const position = (name: 'i' | 'j', prompt: string, wrong: Record<string, string>): Link[] => ['[', [name, prompt, wrong], ']'];

const steps = pyChain([
  ['hasil', 'Siapkan penampung jawaban. Namanya?', { arr: '`arr` sudah dipakai parameter.', return: '`return` bukan nama variabel.', let: 'Python tidak memakai `let`.' }],
  assign(),
  ['[]', 'Mulai dari list kosong.', { '{}': '`{}` adalah dict, tidak punya `append`.', '0': 'Angka tidak punya `append`: error.', None: '`None` tidak punya `append`: error.' }],
  NL,
  ['kiri', 'Siapkan hasil kali sisi yang sudah dilewati. Namanya?', { kanan: '`kanan` dipakai di putaran kedua.', arr: 'List masukan jadi tertimpa.', hasil: 'Penampung jawaban jadi tertimpa.' }],
  assign(),
  ['1', 'Di kiri angka pertama belum ada apa-apa.', { '0': 'Apa pun dikali `0` hasilnya `0`.', 'arr[0]': 'Angka pertama ikut terkali ke posisinya sendiri.', '-1': 'Tandanya jadi terbalik.' }],
  NL,
  forEach('Semua angka dilihat dari depan. Mulai dengan?'),
  ['x', 'Nama untuk satu angka?', { arr: 'List masukan jadi tertimpa.', hasil: 'Penampung jawaban jadi tertimpa.', kiri: '`kiri` jadi tertimpa oleh angkanya.' }],
  inWord,
  ['arr', 'Yang ditelusuri?', { hasil: '`hasil` masih kosong, tidak ada yang ditelusuri.', kiri: 'Itu satu angka, tidak bisa ditelusuri.', len: '`len` bukan sesuatu yang bisa ditelusuri.' }],
  ':',
  ['hasil', 'Sisi kiri disimpan di mana?', { [OUT]: 'Loop ini belum punya isi.', kanan: '`kanan` belum dibuat: error.', kiri: 'Angka tidak punya `append`: error.' }],
  '.',
  append,
  '(',
  ['kiri', 'Apa yang disimpan?', { x: 'Angka itu sendiri harus dikecualikan.', arr: 'Yang tersimpan seluruh list.', '1': 'Sisi kiri diabaikan.' }],
  ')',
  NL,
  ['kiri', 'Siapkan untuk posisi berikutnya. Apa yang diubah?', { [OUT]: '`kiri` tidak pernah berubah, sisi kiri selalu `1`.', x: '`for` akan mengganti `x`, `kiri` tetap.', hasil: '`hasil` diisi angkanya, bukan dikali.' }],
  times,
  ['x', 'Faktor barunya?', { kiri: '`kiri` tetap `1`, angka di `arr` tidak ikut.', hasil: '`hasil` itu list, bukan angka.', '1': '`kiri` tidak pernah berubah.' }],
  NL,
  leave('Dua pekerjaan untuk satu angka sudah selesai. Lalu?', { x: '`for` sudah mengganti `x`.', hasil: 'Angkanya cukup disimpan satu kali.', return: 'Fungsi keluar setelah satu angka saja.' }),
  ['kanan', 'Sekarang hasil kali dari sisi lain. Namanya?', { kiri: '`kiri` menyimpan sisi kiri, sisi lain sebaiknya punya nama sendiri.', hasil: 'Jawaban sisi kiri jadi hilang.', arr: 'List masukan jadi tertimpa.' }],
  assign(),
  ['1', 'Di kanan angka terakhir belum ada apa-apa.', { '0': 'Semua hasil jadi `0`.', kiri: '`kiri` sudah berisi hasil kali seluruh list.', '-1': 'Tandanya jadi terbalik.' }],
  NL,
  forEach('Sekarang posisinya dilihat dari belakang. Mulai dengan?'),
  ['i', 'Nama untuk posisinya?', { x: '`i` tidak pernah dibuat: error.', arr: 'List masukan jadi tertimpa.', hasil: 'Penampung jawaban jadi tertimpa.' }],
  inWord,
  range,
  '(',
  ...lenOf({ x: '`x` itu satu angka, tidak punya panjang.', kiri: 'Angka tidak punya panjang: error.', i: '`i` belum punya nilai.' }),
  ['-', 'Posisi terakhir adalah banyaknya isi…', { '+': 'Mulai di luar list: `IndexError`.', '*': 'Dikali `1` tetap di luar list: `IndexError`.', '//': 'Dibagi `1` tetap di luar list: `IndexError`.' }],
  ['1', 'Dikurangi berapa?', { '0': 'Mulai di luar list: `IndexError`.', '2': 'Posisi terakhir tidak pernah diproses.', i: '`i` belum punya nilai.' }],
  ',',
  ['-1', 'Batas berhenti, yang tidak ikut dihitung?', { '0': 'Posisi `0` tidak pernah diproses.', '1': 'Posisi `0` dan `1` terlewat.', 'len(arr)': 'Loop mundur tidak jalan sama sekali.' }],
  ',',
  ['-1', 'Besar langkahnya supaya mundur?', { '1': 'Deretnya maju, jadi kosong.', '0': 'Langkah `0` membuat `ValueError`.', '-2': 'Loncat dua, sebagian posisi terlewat.' }],
  ')',
  ':',
  ['hasil', 'Posisi mana yang dilengkapi? Mulai dari list-nya.', { [OUT]: 'Loop ini belum punya isi.', arr: 'List masukan yang berubah, jawabannya tidak.', kanan: '`kanan` itu angka, tidak punya posisi.' }],
  ...position('i', 'Posisi yang mana?', { '0': 'Selalu posisi pertama yang diubah.', x: '`x` berisi angka, bukan posisi ini.', kanan: '`kanan` berisi hasil kali, bukan posisi.' }),
  times,
  ['kanan', 'Faktor dari sisi kanan?', { kiri: '`kiri` berisi hasil kali seluruh list.', i: 'Itu posisi, bukan hasil kali.', arr: '`arr` itu list, bukan angka.' }],
  NL,
  ['kanan', 'Siapkan untuk posisi berikutnya. Apa yang diubah?', { [OUT]: '`kanan` tidak pernah berubah, sisi kanan selalu `1`.', kiri: '`kanan` tetap `1`.', hasil: 'Isi list malah diulang-ulang, bukan angkanya yang dikali.' }],
  times,
  ['arr', 'Faktor barunya diambil dari?', { hasil: 'Itu jawaban, bukan angka masukan.', kiri: '`kiri` itu angka, tidak punya posisi.', x: '`x` itu angka, tidak punya posisi.' }],
  ...position('i', 'Posisi yang mana?', { '0': 'Selalu angka pertama yang diambil.', x: '`x` berisi angka, bukan posisi ini.', kanan: '`kanan` berisi hasil kali, bukan posisi.' }),
  NL,
  leave('Sisi kanan sudah diperbarui. Lalu?', { i: '`for` sudah menggerakkan `i`.', hasil: 'Posisi ini sudah lengkap.', return: 'Fungsi keluar setelah satu posisi saja.' }),
  ['return', 'Semua posisi sudah lengkap.', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan list jadi.' }],
  ['hasil', 'Apa jawabannya?', { arr: 'Itu list masukan.', kiri: 'Itu hanya satu angka.', kanan: 'Itu hanya satu angka.' }],
]);

const outerArr = { hasil: '`hasil` masih kosong, loop tidak jalan.', i: '`i` belum punya nilai.', len: '`len` tidak punya panjang: error.' };

const nestedRest: Link[] = [
  ['i', 'Nama untuk posisi jawaban?', { x: '`i` tidak pernah dibuat: error.', arr: 'List masukan jadi tertimpa.', hasil: 'Penampung jawaban jadi tertimpa.' }],
  inWord,
  range,
  '(',
  ...lenOf(outerArr),
  ')',
  ':',
  ['kali', 'Nama untuk angka yang terus dikalikan di posisi ini?', { [OUT]: 'Loop ini belum punya isi.', hasil: 'Penampung jawaban jadi tertimpa.', i: 'Posisi jawabannya jadi tertimpa.' }],
  assign(),
  ['1', 'Hasil kali dimulai dari berapa?', { '0': 'Apa pun dikali `0` hasilnya `0`.', 'arr[i]': 'Angka itu justru harus dikecualikan.', i: 'Posisi bukan faktor perkalian.' }],
  NL,
  forEach('Untuk posisi ini, lihat semua angka. Mulai dengan?'),
  ['j', 'Nama penghitung kedua?', { i: '`j` tidak pernah dibuat: error.', arr: 'List masukan jadi tertimpa.', kali: '`j` tidak pernah dibuat: error.' }],
  inWord,
  range,
  '(',
  ...lenOf({ hasil: 'Hanya angka di kiri `i` yang terlihat.', i: 'Angka tidak punya panjang: error.', kali: 'Angka tidak punya panjang: error.' }),
  ')',
  ':',
  ['if', 'Saring angkanya.', { [OUT]: 'Loop ini belum punya isi.', for: '`for` butuh `in`: error.', return: 'Fungsi keluar sebelum ada jawaban.' }],
  ['j', 'Posisi yang diperiksa?', { arr: 'List selalu berbeda dari angka: semua ikut dikalikan.', kali: 'Hasil kali dibandingkan dengan posisi, bukan posisinya.', x: '`x` tidak pernah dibuat.' }],
  ['!=', 'Angka di posisi mana yang ikut dikalikan?', { '==': 'Hanya angka itu sendiri yang dikalikan.', '>': 'Angka di kiri terlewat.', '<': 'Angka di kanan terlewat.' }],
  ['i', 'Dibandingkan dengan apa?', { '0': 'Yang dilewati selalu posisi pertama.', j: 'Tidak pernah berbeda dari dirinya sendiri.', arr: 'List selalu berbeda dari angka: semua ikut dikalikan.' }],
  ':',
  ['kali', 'Syaratnya lolos. Apa yang diperbarui?', { [OUT]: 'Cabang ini belum punya isi.', arr: 'List masukan jangan diubah.', hasil: '`hasil` itu list, bukan angka pengali.' }],
  times,
  ['arr', 'Faktor barunya diambil dari?', { hasil: 'Itu jawaban, bukan angka masukan.', kali: 'Itu angka, tidak punya posisi.', j: 'Itu posisi, bukan list.' }],
  ...position('j', 'Posisi yang mana?', { i: 'Itu angka yang harus dikecualikan.', '0': 'Selalu angka pertama yang diambil.', '1': 'Selalu angka kedua yang diambil.' }),
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { kali: 'Cukup dikalikan satu kali.', j: '`for` sudah menggerakkan `j`.', return: 'Fungsi keluar sebelum ada jawaban.' }),
  leave('Setelah `if`, tidak ada lagi yang dikerjakan untuk satu `j`. Lalu?', { hasil: 'Kalau disimpan di loop dalam, `hasil` terisi terlalu banyak.', j: '`for` sudah menggerakkan `j`.', return: 'Fungsi keluar sebelum ada jawaban.' }),
  ['hasil', 'Semua angka lain sudah dikalikan. Simpan di mana?', { [OUT]: 'Jawaban posisi ini tidak disimpan.', arr: 'List masukan jadi bertambah panjang.', kali: 'Angka tidak punya `append`: error.' }],
  '.',
  append,
  '(',
  ['kali', 'Apa yang disimpan?', { 'arr[i]': 'Yang disimpan harus hasil kalinya.', i: 'Itu posisi.', '1': 'Perkaliannya jadi percuma.' }],
  ')',
  NL,
  leave('Jawaban posisi ini sudah tersimpan. Lalu?', { i: '`for` sudah menggerakkan `i`.', kali: '`kali` disiapkan lagi di awal putaran.', return: 'Fungsi keluar setelah satu posisi saja.' }),
  ['return', 'Semua posisi sudah lengkap.', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan list jadi.' }],
  ['hasil', 'Apa jawabannya?', { arr: 'Itu list masukan.', kali: 'Itu hanya satu angka.', i: 'Itu posisi terakhir.' }],
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };

const emptyLabel = (tests: AlgorithmLesson['tiers']['hard']['tests']) => tests.map((t) => (t.label === 'Array kosong' ? { ...t, label: 'List kosong' } : t));

const lesson: AlgorithmLesson = {
  id: 'product-except-self',
  fnName: 'kali_tanpa_diri',
  langNotes: [
    'Di Python `hasil[i] = kiri` pada list kosong error (`IndexError`). Isi baru ditambahkan dengan `hasil.append(kiri)`.',
    'Loop mundur ditulis `range(len(arr) - 1, -1, -1)`. `-1` yang tengah adalah batas yang tidak ikut, jadi posisi `0` tetap diproses.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def kali_tanpa_diri(arr):
    hasil = []
    kiri = {{0}}
    for x in arr:
        hasil.append(kiri)
        kiri *= {{1}}
    kanan = 1
    for i in range(len(arr) - 1, -1, -1):
        hasil[i] *= {{2}}
        kanan *= arr[i]
    return hasil`, 'py'),
      blanks: [
        slot('Di kiri angka pertama belum ada apa-apa. Mulai dari?', '1', {
          '0': 'Apa pun dikali `0` hasilnya `0`.',
          'arr[0]': 'Angka pertama ikut terkali, dan list kosong jadi error.',
        }),
        slot('Apa yang ikut dikalikan ke `kiri`?', 'x', {
          kiri: '`kiri` tetap `1`, angka di `arr` tidak ikut.',
          'len(arr)': 'Itu banyaknya isi, bukan angka yang sedang dibaca.',
        }),
        slot('`hasil[i]` sudah berisi sisi kiri. Kalikan dengan?', 'kanan', {
          'arr[i]': 'Angka itu sendiri justru harus dikecualikan.',
          kiri: '`kiri` sekarang berisi hasil kali seluruh list.',
        }),
      ],
      trace: sweepTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def kali_tanpa_diri(arr):
    hasil = []
    kiri = 1
    for x in arr:
        hasil.{{0}}(kiri)
        kiri {{1}} x
    kanan = 1
    for i in range(len(arr) - 1, {{2}}, {{3}}):
        hasil[i] *= kanan
        kanan *= arr[i]
    return hasil`, 'py'),
      blanks: [
        slot('Method untuk menambah satu isi di akhir list?', 'append', {
          push: 'List Python tidak punya `push`: error.',
          extend: '`extend` butuh list, diberi satu angka: error.',
          add: '`add` milik set, bukan list: error.',
        }),
        slot('Operator untuk menambah faktor ke `kiri`?', '*=', {
          '+=': 'Yang diminta hasil kali, bukan jumlah.',
          '=': '`kiri` hanya mengingat satu angka terakhir.',
          '//=': 'Itu membagi, hasil kalinya tidak terkumpul.',
        }),
        slot('Posisi `0` harus ikut. Batas berhentinya (tidak ikut dihitung)?', '-1', {
          '0': 'Posisi `0` tidak pernah mendapat sisi kanan.',
          '1': 'Posisi `0` dan `1` terlewat.',
          'len(arr)': 'Loop mundur tidak jalan sama sekali.',
        }),
        slot('Besar langkah supaya `i` berjalan mundur?', '-1', {
          '1': 'Deretnya maju, jadi kosong: sisi kanan tidak pernah dipakai.',
          '0': 'Langkah `0` membuat `ValueError`.',
          '-2': 'Loncat dua, sebagian posisi terlewat.',
        }),
      ],
      trace: sweepTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def kali_tanpa_diri(arr):
    hasil = []
    kiri = 1
    for x in arr:
        {{0}}
        {{1}}
    kanan = 1
    for i in {{2}}:
        {{3}}
        {{4}}
    return {{5}}`, 'py'),
      blanks: [
        slot('Simpan hasil kali semua angka di kiri.', 'hasil.append(kiri)', {
          'hasil.append(x)': 'Itu angka itu sendiri, yang harus dikecualikan.',
          'hasil[-1] *= kiri': 'List masih kosong: `IndexError`.',
          'kiri = hasil[-1]': 'List masih kosong: `IndexError`.',
        }),
        slot('Sesudahnya, siapkan `kiri` untuk posisi berikutnya.', 'kiri *= x', {
          'kiri += x': 'Yang diminta hasil kali, bukan jumlah.',
          'kiri = x': 'Angka yang lebih kiri terlupakan.',
          'kiri *= len(arr)': 'Yang dikalikan isinya, bukan banyaknya.',
        }),
        slot('Posisi dari yang terakhir mundur sampai `0`.', 'range(len(arr) - 1, -1, -1)', {
          'range(len(arr), -1, -1)': 'Mulai di luar list: `IndexError`.',
          'range(len(arr) - 1, 0, -1)': 'Posisi `0` tidak mendapat sisi kanan.',
          'range(len(arr))': 'Jalan dari depan: `kanan` berisi angka sisi kiri.',
        }),
        combineSlot(),
        rightSlot({ 'kanan *= hasil[i]': '`hasil[i]` bukan angka di `arr`.' }),
        slot('Apa yang dikembalikan?', 'hasil', {
          arr: 'Yang keluar list masukan.',
          kiri: '`kiri` hanya satu angka: hasil kali seluruh list.',
          'hasil[::-1]': 'Urutan jawabannya jadi terbalik.',
        }),
      ],
      trace: sweepTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def kali_tanpa_diri(arr):
    hasil = []
    kiri = 1
    {{0}}:
        {{1}}
        kiri *= x
    {{2}}
    {{3}}:
        {{4}}
        {{5}}
    return hasil`, 'py'),
      blanks: [
        slot('Baris loop pertama, dari depan ke belakang.', 'for x in arr', {
          'for x in range(len(arr))': '`x` jadi posisi, bukan isi list.',
          'for x in arr[:-1]': '`hasil` kurang satu isi, loop mundur kena `IndexError`.',
          'while x in arr': '`x` belum punya nilai: error.',
        }),
        slot('Baris yang menyimpan sisi kiri.', 'hasil.append(kiri)', {
          'hasil.append(x)': 'Angka itu sendiri harus dikecualikan.',
          'hasil.append(1)': 'Sisi kiri diabaikan.',
          'hasil[-1] *= kiri': 'List masih kosong: `IndexError`.',
        }),
        slot('Baris persiapan sebelum loop mundur.', 'kanan = 1', {
          'kanan = 0': 'Semua hasil jadi `0`.',
          'kanan = kiri': '`kiri` berisi hasil kali seluruh list.',
          'kanan = arr[-1]': 'Angka terakhir ikut terkali ke posisinya sendiri.',
        }),
        slot('Baris loop kedua, dari belakang ke depan.', 'for i in range(len(arr) - 1, -1, -1)', {
          'for i in range(len(arr) - 1, 0, -1)': 'Posisi `0` tidak mendapat sisi kanan.',
          'for i in range(len(arr))': '`kanan` jadi berisi angka sisi kiri, bukan kanan.',
          'for i in range(len(arr), -1, -1)': 'Posisi `len(arr)` di luar list: `IndexError`.',
        }),
        combineSlot(),
        rightSlot({ 'kiri *= arr[i]': '`kanan` tidak pernah berubah.' }),
      ],
      trace: sweepTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def kali_tanpa_diri(arr):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's4',
        {
          sweep: 'Kali ini jalan dua arah: dari depan, lalu dari belakang. Siapkan dulu hasil kali angka yang sudah dilewati. Namanya?',
          nested: 'Kali ini untuk tiap posisi, kalikan semua angka lain satu per satu. Kata apa yang memulai penelusuran posisinya?',
        },
        'for',
        { arr: 'List masukan jadi tertimpa.', return: 'Belum ada yang dihitung.' },
        nestedRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { sweep: sweepTrace, nested: pairTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def kali_tanpa_diri(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        js.tiers.hard.hints[0],
        'hasil = [], kiri = 1\nmaju: masukkan kiri ke hasil, lalu kiri *= angka\nkanan = 1\nmundur: hasil[i] *= kanan, lalu kanan *= arr[i]\nkembalikan hasil',
      ],
      tests: emptyLabel(js.tiers.hard.tests),
      approaches: [
        { id: 'division', label: 'Pakai pembagian', complexity: 'O(n)', pattern: /[\w)\]]\s*\/\/?=?\s*[\w(]/, note: 'Soal ini melarang pembagian, dan cara itu rusak saat ada `0`.' },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*(\b[ijk]\s*[!=]=\s*[ijk]\b|\bj\s*[!=]=|arr\[:i\])/, note: 'Benar, tetapi lambat untuk list besar.' },
        { id: 'sweep', label: 'Prefix & suffix', complexity: 'O(n)', pattern: /\b(for|while)\b|\baccumulate\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Prefix & suffix', code: 'def kali_tanpa_diri(arr):\n    hasil = []\n    kiri = 1\n    for x in arr:\n        hasil.append(kiri)\n        kiri *= x\n    kanan = 1\n    for i in range(len(arr) - 1, -1, -1):\n        hasil[i] *= kanan\n        kanan *= arr[i]\n    return hasil', expectPass: true },
        { name: 'Dua loop', code: 'def kali_tanpa_diri(arr):\n    hasil = []\n    for i in range(len(arr)):\n        kali = 1\n        for j in range(len(arr)):\n            if j != i:\n                kali *= arr[j]\n        hasil.append(kali)\n    return hasil', expectPass: true },
        { name: 'Demo Bug (posisi 0 terlewat)', code: 'def kali_tanpa_diri(arr):\n    hasil = []\n    kiri = 1\n    for x in arr:\n        hasil.append(kiri)\n        kiri *= x\n    kanan = 1\n    for i in range(len(arr) - 1, 0, -1):\n        hasil[i] *= kanan\n        kanan *= arr[i]\n    return hasil', expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def kali_tanpa_diri(arr):
    hasil = []
    for i in range(len(arr)):
        kali = {{0}}
        for j in range(len(arr)):
            {{1}} j {{2}} i:
                kali *= arr[j]
        hasil.{{3}}(kali)
    return hasil`, 'py'),
      blanks: [
        slot('Hasil kali dimulai dari berapa?', '1', {
          '0': 'Apa pun dikali `0` hasilnya `0`.',
          'arr[i]': 'Angka itu justru harus dikecualikan.',
          i: 'Posisi bukan faktor perkalian.',
        }),
        slot('Kata untuk memeriksa satu kali?', 'if', {
          else: '`else` tidak punya syarat: error.',
          for: '`for` butuh `in`: error.',
          elif: '`elif` butuh `if` sebelumnya: error.',
        }),
        slot('Posisi `j` mana yang ikut dikalikan?', '!=', {
          '==': 'Hanya angka itu sendiri yang dikalikan.',
          '>': 'Angka di kiri `i` terlewat.',
          '<': 'Angka di kanan `i` terlewat.',
        }),
        slot('Method untuk menambah satu isi di akhir list?', 'append', {
          push: 'List Python tidak punya `push`: error.',
          extend: '`extend` butuh list, diberi satu angka: error.',
          add: '`add` milik set, bukan list: error.',
        }),
      ],
      trace: pairTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def kali_tanpa_diri(arr):
    hasil = []
    for i in {{0}}:
        {{1}}
        for j in {{2}}:
            if {{3}}:
                {{4}}
        hasil.append(kali)
    return hasil`, 'py'),
      blanks: [
        slot('Semua posisi jawaban.', 'range(len(arr))', {
          'range(1, len(arr))': 'Jawaban untuk posisi `0` tidak dibuat.',
          'range(len(arr) - 1)': 'Posisi terakhir tidak dibuat.',
          arr: '`i` jadi berisi angka, bukan posisi.',
        }),
        oneSlot(),
        slot('`j` harus melihat semua posisi.', 'range(len(arr))', {
          'range(i)': 'Angka di kanan `i` terlewat.',
          'range(len(arr) - 1)': 'Angka terakhir terlewat.',
          'range(i + 1, len(arr))': 'Angka di kiri `i` terlewat.',
        }),
        slot('Kapan `arr[j]` ikut dikalikan?', 'j != i', {
          'j == i': 'Hanya angka itu sendiri yang dikalikan.',
          'arr[j] != arr[i]': 'Angka kembar di posisi lain ikut terbuang.',
          'j > i': 'Angka di kiri terlewat.',
        }),
        slot('Tambahkan faktornya.', 'kali *= arr[j]', {
          'kali += arr[j]': 'Yang diminta hasil kali, bukan jumlah.',
          'kali *= arr[i]': 'Yang diambil harus angka di `j`.',
          'kali *= j': '`j` adalah posisi, bukan angkanya.',
        }),
      ],
      trace: pairTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def kali_tanpa_diri(arr):
    hasil = []
    for i in range(len(arr)):
        {{0}}
        {{1}}:
            {{2}}:
                {{3}}
        {{4}}
    return hasil`, 'py'),
      blanks: [
        oneSlot(),
        slot('Baris loop yang melihat semua posisi.', 'for j in range(len(arr))', {
          'for j in range(i, len(arr))': 'Angka di kiri `i` terlewat.',
          'for j in range(i)': 'Angka di kanan `i` terlewat.',
          'for j in range(1, len(arr))': 'Angka pertama terlewat.',
        }),
        slot('Syarat: lewati angka itu sendiri.', 'if j != i', {
          'if j == i': 'Terbalik: hanya angka itu sendiri.',
          'if j > i': 'Angka di kiri terlewat.',
          'if arr[j] != arr[i]': 'Angka kembar di posisi lain ikut terbuang.',
        }),
        slot('Apa yang dilakukan kalau lolos?', 'kali *= arr[j]', {
          'kali += arr[j]': 'Yang diminta hasil kali, bukan jumlah.',
          'kali *= arr[i]': 'Yang diambil harus angka di `j`.',
          'kali = arr[j]': 'Faktor sebelumnya terlupakan.',
        }),
        slot('Baris yang menyimpan jawaban posisi ini.', 'hasil.append(kali)', {
          'hasil.append(arr[i])': 'Yang disimpan harus hasil kalinya.',
          'hasil.insert(0, kali)': 'Urutannya jadi terbalik.',
          'hasil = kali': '`hasil` jadi satu angka, bukan list.',
        }),
      ],
      trace: pairTrace,
    }],
  },
  practice: {
    read: {
      args: [input],
      predict: js.practice.read.predict,
      purpose: slot('`kiri` dipakai untuk menyimpan apa?', 'Hasil kali angka yang sudah dilewati dari depan', {
        'Jumlah angka yang sudah dilewati dari depan': '`kiri *= x` mengalikan, bukan menjumlah.',
        'Angka yang sedang diperiksa': 'Saat loop pertama, angka yang sedang diperiksa ada di `x`.',
      }),
      frameLines: [[2, 3], [4, 5, 6], [4, 5, 6], [7, 8, 9, 10], [8, 9, 10], [8, 9, 10, 11]],
    },
    test: [
      { ...js.practice.test[0], option: 'for i in range(len(arr) - 1, 0, -1)' },
      { ...js.practice.test[1], option: 'kanan = arr[i]' },
    ],
    change: [
      {
        request: js.practice.change[0].request.replace('Array', 'List'),
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 11,
            answer: 'return max(hasil)',
            wrongHints: {
              'return max(arr)': 'Itu angka terbesar di `arr`, bukan hasil kali terbesar.',
              'return kiri': '`kiri` itu hasil kali semua angka, tidak ada yang dikecualikan.',
            },
          },
        ],
        lineHints: {
          2: 'Semua jawaban tetap dikumpulkan dulu, baru dipilih yang terbesar.',
          5: 'Di sini baru sisi kiri yang disimpan, jawaban posisi ini belum lengkap.',
        },
        alsoOk: { 9: js.practice.change[0].alsoOk![10] },
        missed: js.practice.change[0].missed,
        why: js.practice.change[0].why,
      },
      {
        request: js.practice.change[1].request.replace('Array', 'List'),
        tests: js.practice.change[1].tests,
        edits: [],
        lineHints: {
          3: js.practice.change[1].lineHints[3],
          5: js.practice.change[1].lineHints[5],
          9: js.practice.change[1].lineHints[10],
        },
        why: js.practice.change[1].why,
      },
    ],
  },
  siblings: [
    {
      ...pivot,
      fnName: 'indeks_tengah',
      starterCode: 'def indeks_tengah(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Hitung total seluruh list sekali. Sambil berjalan, sisi kanan tinggal total dikurangi sisi kiri dan angka sekarang.',
        'total = jumlah semua, kiri = 0\nuntuk tiap posisi i:\n  kanan = total - kiri - arr[i]\n  jika kiri sama dengan kanan: kembalikan i\n  kiri += arr[i]\nkembalikan -1',
      ],
      tests: emptyLabel(pivot.tests),
      approaches: [
        { id: 'prefix', label: 'Jumlah berjalan', complexity: 'O(n)', pattern: /^(?![\s\S]*\[[^\]\n]*:)[\s\S]*(\btotal\b|\bsum\s*\(\s*arr\s*\))/ },
        { id: 'brute', label: 'Jumlahkan ulang', complexity: 'O(n²)', pattern: /\bsum\s*\(\s*arr\s*\[|\bfor\b[\s\S]*\bfor\b/ },
        { id: 'other', label: 'Satu loop', complexity: 'O(n)', pattern: /\b(for|while)\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Jumlah berjalan', code: 'def indeks_tengah(arr):\n    total = sum(arr)\n    kiri = 0\n    for i, x in enumerate(arr):\n        if kiri == total - kiri - x:\n            return i\n        kiri += x\n    return -1', expectPass: true },
      ],
    },
    {
      ...running,
      fnName: 'jumlah_berjalan',
      mission: 'Kembalikan list yang posisi `i`-nya berisi jumlah `arr[0]` sampai `arr[i]`.',
      starterCode: 'def jumlah_berjalan(arr):\n    # tulis kodemu di sini\n    pass\n',
      tests: emptyLabel(running.tests),
      approaches: [
        { id: 'brute', label: 'Jumlahkan ulang', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b|\bsum\s*\(\s*arr\s*\[/ },
        { id: 'prefix', label: 'Prefix sum', complexity: 'O(n)', pattern: /\b(for|while)\b|\baccumulate\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Prefix sum', code: 'def jumlah_berjalan(arr):\n    hasil = []\n    total = 0\n    for x in arr:\n        total += x\n        hasil.append(total)\n    return hasil', expectPass: true },
      ],
    },
  ],
};

export default lesson;
