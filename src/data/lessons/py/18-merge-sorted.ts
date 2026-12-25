import type { AlgorithmLesson } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../18-merge-sorted';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [intersection, squares] = js.siblings;

const mission =
  '`a` dan `b` sudah urut naik. Kembalikan list baru berisi semua angka keduanya, tetap urut naik. Salah satunya boleh kosong, dan angka kembar ikut semua.';

// The runs take the same steps with the same values as in JavaScript.
const mergeTrace = js.tiers.easy.trace;
const loopTrace = js.altTiers.medium[0].trace;
const insertTrace = js.altTiers.challenge[0].trace;

// --- Slots ---

const elseSlot = () => slot('Kata untuk cabang saat syaratnya salah?', 'else', {
  elif: '`elif` butuh syarat, jadi kodenya error.',
  except: '`except` hanya berpasangan dengan `try`, jadi error.',
  while: '`while` butuh syarat, jadi kodenya error.',
});

// --- Pre-Hard ---

const assign = (ask: string): Link => ['=', ask, { '==': '`==` hanya membandingkan.', '+=': 'Variabel baru belum punya nilai.', ':': '`:` tidak mengisi nilai.' }];

const plusOne = (name: string): Link[] => [
  ['+=', 'Naikkan penunjuknya dengan?', { '-=': 'Penunjuknya malah mundur.', '==': '`==` hanya membandingkan, penunjuk diam.', '+': '`+` saja tidak menyimpan hasilnya.' }],
  ['1', 'Maju berapa langkah?', { '0': 'Penunjuknya tidak bergerak.', '2': 'Satu angka terlewat.', [name]: 'Nilainya masih `0`, jadi tidak pernah maju: loop tidak berhenti.' }],
  NL,
];

const and: Link = ['and', 'Gabungkan dua syarat.', { or: 'Cukup satu benar, lalu list yang habis ikut dibaca.', '&&': '`&&` bukan kata Python.', not: '`not` tidak bisa menggabungkan dua syarat.' }];

const ending: Link[] = [
  ['return', 'Semua sudah siap. Serahkan hasilnya dengan?', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan list jadi.' }],
  ['hasil', 'Apa yang diserahkan lebih dulu?', { a: '`a` saja tidak berisi angka `b`.', b: '`b` saja tidak berisi angka `a`.', len: '`len` bukan list hasil.' }],
];

const plus: Link = ['+', 'Sambung dengan list berikutnya.', { '-': 'List tidak bisa dikurangi: error.', ',': 'Hasilnya beberapa list terpisah, bukan satu.', and: '`and` tidak menyambung list.' }];

const steps = pyChain([
  ['hasil', 'Siapkan penampung hasil. Namanya?', { a: '`a` sudah dipakai parameter.', b: '`b` sudah dipakai parameter.', i: '`i` biasanya untuk posisi, bukan penampung.' }],
  assign('Beri nilai awal.'),
  ['[', 'Mulai dari list kosong. Tanda pertamanya?', { '{': '`{}` membuat dict, tidak punya `append`.', '(': '`()` membuat tuple, tidak bisa ditambah.', '0': '`0` bukan list.' }],
  ']',
  NL,
  ['i', 'Nama penunjuk untuk `a`?', { a: '`a` adalah list masukan.', b: '`b` adalah list masukan.', hasil: 'Sudah dipakai untuk penampung.' }],
  assign('Isi nilai awalnya.'),
  ['0', 'Mulai dari posisi berapa?', { '1': 'Angka pertama terlewat.', '-1': 'Posisi `-1` adalah isi paling belakang.', 'len(a)': 'Sudah di ujung, `a` tidak pernah dibandingkan.' }],
  NL,
  ['j', 'Nama penunjuk untuk `b`?', { i: '`i` sudah dipakai untuk `a`.', b: '`b` adalah list masukan.', hasil: 'Sudah dipakai untuk penampung.' }],
  assign('Isi nilai awalnya.'),
  ['0', 'Mulai dari posisi berapa?', { '1': 'Angka pertama terlewat.', '-1': 'Posisi `-1` adalah isi paling belakang.', 'len(b)': 'Sudah di ujung, `b` tidak pernah dibandingkan.' }],
  NL,
  ['while', 'Ulang selama masih bisa membandingkan.', { if: '`if` hanya jalan sekali.', for: '`for` butuh `in`, bukan syarat.', return: 'Belum ada yang digabung.' }],
  ['i < len(a)', '`a` masih punya angka.', { 'i <= len(a)': 'Bisa membaca di luar `a`: `IndexError`.', 'i < len(b)': '`i` menunjuk `a`, bukan `b`.', 'i > len(a)': 'Langsung salah.' }],
  and,
  ['j < len(b)', '`b` masih punya angka.', { 'j <= len(b)': 'Bisa membaca di luar `b`: `IndexError`.', 'j < len(a)': '`j` menunjuk `b`, bukan `a`.', 'j > len(b)': 'Langsung salah.' }],
  ':',
  ['if', 'Pilih salah satu angka depan.', { [OUT]: 'Loop ini belum punya isi.', while: 'Terus mengambil dari `a` tanpa memeriksa batasnya, bisa `IndexError`.', for: '`for` butuh `in`, kodenya error.' }],
  ['a[i]', 'Angka depan `a`?', { i: 'Itu posisi, bukan angka.', a: 'Itu seluruh list.', 'a[j]': '`j` milik `b`.' }],
  ['<=', 'Ambil dari `a` saat…', { '>=': 'Yang besar diambil dulu.', '=': '`=` tidak boleh di dalam syarat.', and: '`and` tidak membandingkan besar angka.' }],
  ['b[j]', 'Angka depan `b`?', { j: 'Itu posisi, bukan angka.', b: 'Angka tidak bisa dibandingkan dengan list.', 'b[i]': '`i` milik `a`.' }],
  ':',
  ['hasil.append', 'Tambahkan di belakang.', { [OUT]: 'Cabang ini belum punya isi.', 'hasil.insert': '`insert` butuh posisi dan nilai: error.', 'a.append': 'Angkanya masuk ke `a`, bukan ke `hasil`.' }],
  '(',
  ['a[i]', 'Angka yang lebih kecil atau sama?', { 'b[j]': 'Di cabang ini `a[i]` yang menang.', i: 'Yang masuk posisinya, bukan angkanya.', a: 'Seluruh list masuk sebagai satu isi.' }],
  ')',
  NL,
  ['i', 'Angka `a` sudah dipakai. Apa yang maju?', { [OUT]: 'Penunjuk `a` belum maju.', j: '`b[j]` belum diambil.', hasil: '`hasil` itu list, bukan penunjuk.' }],
  ...plusOne('i'),
  leave('Cabang ini sudah lengkap. Lalu?', { j: '`b[j]` belum diambil, `j` jangan maju.', return: 'Fungsi keluar di putaran pertama yang mengambil `a`.', else: '`else` harus sejajar dengan `if`, bukan di dalamnya.' }),
  ['else', 'Kalau sebaliknya.', { [OUT]: 'Cabang untuk `b` belum ditulis.', elif: '`elif` butuh syarat.', if: '`if` butuh syarat.' }],
  ':',
  ['hasil.append', 'Tambahkan di belakang.', { [OUT]: 'Cabang ini belum punya isi.', 'hasil.insert': '`insert` butuh posisi dan nilai: error.', 'b.append': 'Angkanya masuk ke `b`, bukan ke `hasil`.' }],
  '(',
  ['b[j]', 'Angka yang lebih kecil?', { 'a[i]': 'Di cabang ini `a[i]` lebih besar.', j: 'Yang masuk posisinya, bukan angkanya.', b: 'Seluruh list masuk sebagai satu isi.' }],
  ')',
  NL,
  ['j', 'Angka `b` sudah dipakai. Apa yang maju?', { [OUT]: 'Penunjuk `b` belum maju.', i: '`a[i]` belum diambil.', hasil: '`hasil` itu list, bukan penunjuk.' }],
  ...plusOne('j'),
  leave('Cabang `else` sudah lengkap. Lalu?', { i: '`a[i]` belum diambil, `i` jangan maju.', return: 'Fungsi keluar begitu satu angka `b` diambil.', else: 'Satu `if` hanya punya satu `else`.' }),
  leave('Isi loop sudah lengkap. Lalu?', { return: 'Kalau `return` di dalam loop, hanya satu putaran yang jalan.', else: 'Tidak ada lagi syarat yang perlu dibalas.', break: '`break` menghentikan loop di putaran pertama.' }),
  ...ending,
  plus,
  ['a[i:]', 'Sisa `a` yang belum diambil?', { 'a[j:]': '`j` milik `b`.', a: 'Angka yang sudah diambil masuk lagi.', 'a[i]': 'Itu satu angka, tidak bisa disambung ke list.' }],
  plus,
  ['b[j:]', 'Sisa `b` yang belum diambil?', { 'b[i:]': '`i` milik `a`.', b: 'Angka yang sudah diambil masuk lagi.', 'b[j]': 'Itu satu angka, tidak bisa disambung ke list.' }],
]);

const insertRest: Link[] = [
  '(',
  ')',
  NL,
  ['for', 'Ambil angka `b` satu per satu.', { if: '`if` tidak membuat `x`, jadi muncul `NameError`.', while: '`while` tidak membuat `x`, jadi muncul `NameError`.', return: 'Angka `b` belum masuk.' }],
  ['x', 'Nama untuk tiap angka?', { a: '`a` adalah list masukan.', b: '`b` adalah list yang ditelusuri.', hasil: 'Sudah dipakai untuk penampung.' }],
  ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['b', 'Angkanya diambil dari mana?', { a: 'Angka `a` sudah ada di `hasil`.', hasil: 'Isinya terus bertambah, loop tidak selesai.', len: '`len` tidak bisa ditelusuri.' }],
  ':',
  ['posisi', 'Siapkan tempat sisipan. Namanya?', { [OUT]: 'Loop ini belum punya isi.', x: '`x` sudah dipakai untuk angkanya.', hasil: '`hasil` sudah dipakai untuk penampung.' }],
  assign('Isi nilai awalnya.'),
  ['len(hasil)', 'Mulai mencari dari paling belakang, yaitu posisi?', { '0': 'Tidak bisa mundur, `x` selalu di depan.', 'len(hasil) - 1': 'Angka terbesar tidak bisa ditaruh paling belakang.', 'len(a)': '`hasil` bisa sudah lebih panjang dari `a`.' }],
  NL,
  ['while', 'Mundur terus selama belum ketemu tempatnya.', { if: '`if` hanya mundur sekali.', [OUT]: 'Tempat yang pas belum dicari.', for: '`for` butuh `in`, bukan syarat.' }],
  ['posisi', 'Syarat pertama: apa yang belum boleh habis?', { hasil: 'List tidak bisa dibandingkan dengan angka.', x: 'Yang dijaga tempatnya, bukan angkanya.', b: 'Itu seluruh list.' }],
  ['>', 'Masih ada angka di kiri kalau tempatnya…', { '<': 'Tidak pernah benar, tidak bisa mundur.', '==': 'Salah di awal, jadi tidak mundur.', '=': '`=` tidak boleh di dalam syarat.' }],
  ['0', 'Batas paling kiri?', { '1': 'Angka paling depan tidak pernah dilewati.', 'len(hasil)': 'Tidak pernah benar, tidak bisa mundur.', 'len(b)': 'Panjang `b` bukan batas tempat.' }],
  and,
  ['hasil[posisi - 1]', 'Angka mana yang dibandingkan?', { 'hasil[posisi]': 'Di awal posisi itu di luar list: `IndexError`.', 'posisi - 1': 'Itu nomor tempat, bukan angkanya.', 'b[posisi - 1]': 'Yang dilewati adalah isi `hasil`, bukan `b`.' }],
  ['>', 'Mundur selama angka di kiri…', { '<': 'Arahnya terbalik.', '==': 'Hanya melewati angka yang sama.', '!=': 'Angka yang lebih kecil ikut dilewati.' }],
  ['x', 'Dibandingkan dengan apa?', { '0': 'Yang dicari tempat angka ini, bukan tempat `0`.', posisi: 'Itu nomor tempat, bukan angkanya.', b: 'Angka tidak bisa dibandingkan dengan list.' }],
  ':',
  ['posisi', 'Apa yang digeser?', { [OUT]: '`while` ini belum punya isi.', hasil: 'List tidak bisa dikurangi `1`.', x: 'Angkanya berubah, tempatnya diam.' }],
  ['-=', 'Geser ke kiri dengan?', { '+=': 'Malah maju ke kanan.', '==': '`==` hanya membandingkan.', '-': '`-` saja tidak menyimpan hasilnya.' }],
  ['1', 'Geser berapa langkah?', { '0': 'Tidak bergerak, loop tidak selesai.', '2': 'Satu tempat terlewat.', posisi: 'Langsung lompat ke `0`.' }],
  NL,
  leave('Isi `while` sudah lengkap. Lalu?', { x: '`x` sudah diisi oleh `for`.', return: 'Fungsi keluar sebelum `x` disisipkan.', else: 'Tidak ada yang dikerjakan untuk cabang lain.' }),
  ['hasil.insert', 'Tempatnya ketemu. Sisipkan.', { [OUT]: '`x` belum disisipkan.', 'hasil.append': '`append` hanya menerima satu nilai: error.', 'a.insert': '`x` masuk ke `a`, bukan ke `hasil`.' }],
  '(',
  ['posisi', 'Sisipkan di mana?', { x: 'Itu angkanya, bukan tempatnya.', '0': 'Selalu di paling depan.', 'len(hasil)': 'Selalu di paling belakang.' }],
  ',',
  ['x', 'Apa yang dimasukkan?', { b: 'Yang masuk seluruh list.', posisi: 'Itu nomor tempat.', '[x]': 'Yang masuk list, bukan angka.' }],
  ')',
  NL,
  leave('Angka ini sudah masuk. Lalu?', { posisi: '`posisi` disiapkan lagi oleh putaran berikutnya.', return: 'Kalau `return` di dalam loop, hanya satu angka `b` yang masuk.', else: 'Tidak ada syarat yang perlu dibalas.' }),
  ['return', 'Semua angka `b` sudah masuk. Serahkan dengan?', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan list jadi.' }],
  ['hasil', 'Apa yang diserahkan?', { a: '`a` tidak berisi angka `b`.', b: '`b` tidak berisi angka `a`.', len: '`len` bukan list hasil.' }],
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'merge-sorted',
  fnName: 'gabung_urut',
  langNotes: [
    'Membaca `a[len(a)]` di Python berhenti dengan `IndexError`. Di JavaScript hasilnya hanya `undefined`, jadi di Python jaga dulu posisinya.',
    '`a[i:]` berarti isi `a` mulai posisi `i`. Kalau `i` sudah sampai ujung, hasilnya list kosong.',
    '`+` di antara dua list menyambungnya jadi list baru. Di JavaScript `+` seperti itu malah menghasilkan teks.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def gabung_urut(a, b):
    hasil = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= {{0}}:
            hasil.append(a[i])
            i += 1
        else:
            hasil.append({{1}})
            j += 1
    return hasil + a[i:] + b[{{2}}:]`, 'py'),
      blanks: [
        slot('`a[i]` dibandingkan dengan siapa?', 'b[j]', {
          'b[i]': '`b` punya penunjuk sendiri, yaitu `j`.',
          j: '`j` adalah posisi, bukan angka di `b`.',
        }),
        slot('Cabang `else`: angka mana yang lebih kecil?', 'b[j]', {
          'a[i]': 'Di cabang ini `a[i]` justru lebih besar.',
          j: 'Yang dimasukkan angkanya, bukan posisinya.',
        }),
        slot('Sisa `b` dimulai dari posisi mana?', 'j', {
          i: '`i` adalah penunjuk milik `a`.',
          '0': 'Angka `b` yang sudah diambil ikut masuk lagi.',
        }),
      ],
      trace: mergeTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def gabung_urut(a, b):
    hasil = []
    i = 0
    j = 0
    {{0}} i < len(a) {{1}} j < len(b):
        if a[i] <= b[j]:
            hasil.{{2}}(a[i])
            i += 1
        {{3}}:
            hasil.append(b[j])
            j += 1
    return hasil + a[i:] + b[j:]`, 'py'),
      blanks: [
        slot('Kata untuk mengulang selama syaratnya benar?', 'while', {
          if: '`if` hanya jalan sekali.',
          for: '`for` butuh `in`, bukan syarat: error.',
          until: 'Python tidak punya `until`: error.',
        }),
        slot('Kedua list harus masih punya angka. Dua syaratnya digabung dengan?', 'and', {
          or: 'Saat satu habis, list itu masih dibaca: `IndexError`.',
          '&&': '`&&` bukan kata Python, kodenya error.',
          not: '`not` tidak bisa menggabungkan dua syarat: error.',
        }),
        slot('Method untuk menambah di belakang list?', 'append', {
          push: 'List tidak punya `push`: `AttributeError`.',
          add: '`add` milik set, list tidak punya.',
          insert: '`insert` butuh posisi dan nilai: `TypeError`.',
        }),
        elseSlot(),
      ],
      trace: mergeTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def gabung_urut(a, b):
    hasil = []
    i = 0
    j = 0
    while {{0}}:
        if {{1}}:
            {{2}}
            i += 1
        else:
            hasil.append(b[j])
            {{3}}
    return {{4}}`, 'py'),
      blanks: [
        slot('Sampai kapan membandingkan?', 'i < len(a) and j < len(b)', {
          'i < len(a) or j < len(b)': 'Saat satu habis, list itu masih dibaca: `IndexError`.',
          'i < len(a)': '`j` bisa keluar dari `b`: `IndexError`.',
          'i <= len(a) and j <= len(b)': 'Satu langkah terlalu jauh: `IndexError`.',
        }),
        slot('Kapan angka dari `a` yang diambil?', 'a[i] <= b[j]', {
          'a[i] >= b[j]': 'Yang lebih besar diambil dulu, urutannya rusak.',
          'i <= j': 'Membandingkan posisi, bukan angkanya.',
          'a[i] <= b[i]': '`b` dibaca dengan `j`.',
        }),
        slot('Masukkan angka dari `a`.', 'hasil.append(a[i])', {
          'hasil.append(i)': 'Yang masuk posisinya, bukan angkanya.',
          'hasil.append(b[j])': 'Di cabang ini `a[i]` yang lebih kecil atau sama.',
          'hasil.insert(0, a[i])': '`insert(0, …)` menaruh di depan, urutannya terbalik.',
        }),
        slot('Angka `b` sudah diambil. Apa yang maju?', 'j += 1', {
          'i += 1': '`a[i]` belum diambil, jangan dilewati.',
          'j -= 1': 'Penunjuk `b` mundur, angka `b` terambil lagi.',
          'j + 1': 'Hanya menghitung. `j` tetap, angka `b` yang sama diambil terus.',
        }),
        slot('Apa yang masih belum masuk ke `hasil`?', 'hasil + a[i:] + b[j:]', {
          'hasil + a[i:]': 'Sisa `b` hilang saat `a` habis lebih dulu.',
          'hasil + a + b': 'Semua angka masuk lagi, termasuk yang sudah diambil.',
          'hasil + a[j:] + b[j:]': 'Sisa `a` harus dipotong dari `i`, bukan `j`.',
        }),
      ],
      trace: mergeTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def gabung_urut(a, b):
    hasil = []
    i = 0
    j = 0
    {{0}}:
        {{1}}:
            {{2}}
            i += 1
        else:
            {{3}}
            j += 1
    {{4}}`, 'py'),
      blanks: [
        slot('Baris loop selama dua list masih punya angka.', 'while i < len(a) and j < len(b)', {
          'while i < len(a) or j < len(b)': 'Saat satu habis, list itu masih dibaca: `IndexError`.',
          'if i < len(a) and j < len(b)': 'Hanya mengambil satu angka.',
          'while i < len(a)': '`j` bisa keluar dari `b`: `IndexError`.',
        }),
        slot('Baris yang memilih angka dari `a`.', 'if a[i] <= b[j]', {
          'if a[i] >= b[j]': 'Yang lebih besar diambil dulu.',
          'if i <= j': 'Membandingkan posisi, bukan angkanya.',
          'if a[j] <= b[i]': 'Penunjuknya tertukar: `a` pakai `i`.',
        }),
        slot('Baris yang memasukkan angka dari `a`.', 'hasil.append(a[i])', {
          'hasil.append(i)': 'Yang masuk posisinya.',
          'hasil.append(a[j])': '`j` adalah penunjuk milik `b`.',
          'hasil.insert(0, a[i])': 'Ditaruh di depan, urutannya terbalik.',
        }),
        slot('Baris yang memasukkan angka dari `b`.', 'hasil.append(b[j])', {
          'hasil.append(j)': 'Yang masuk posisinya.',
          'hasil.append(b[i])': '`i` adalah penunjuk milik `a`.',
          'hasil.append(a[i])': 'Di cabang ini `a[i]` lebih besar.',
        }),
        slot('Baris terakhir: sambung sisanya.', 'return hasil + a[i:] + b[j:]', {
          'return hasil': 'Sisa dari list yang belum habis hilang.',
          'return hasil + a + b': 'Angka yang sudah diambil masuk dua kali.',
          'return hasil + a[i:]': 'Sisa `b` hilang.',
        }),
      ],
      trace: mergeTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def gabung_urut(a, b):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's3',
        {
          penunjuk: 'Kali ini ambil angka terkecil dari depan `a` atau `b` dengan dua penunjuk. Penampungnya diisi apa dulu?',
          sisip: 'Kali ini sisipkan angka `b` satu per satu ke tempatnya. `hasil` mulai dengan apa, tanpa mengubah list masukan?',
        },
        'a.copy',
        { '{': '`{}` membuat dict, bukan list.', '0': 'Hasilnya harus list.' },
        insertRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { penunjuk: mergeTrace, sisip: insertTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def gabung_urut(a, b):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Karena keduanya sudah urut, angka terkecil yang tersisa pasti ada di depan `a` atau di depan `b`.',
        'hasil kosong, i = 0, j = 0\nselama a dan b masih punya angka:\n  jika a[i] <= b[j]: ambil a[i], i naik\n  selain itu: ambil b[j], j naik\nsambung sisa a dan sisa b\nkembalikan hasil',
      ],
      approaches: [
        { id: 'sort', label: 'Gabung lalu urutkan', complexity: 'O(n log n)', pattern: /\bsorted\s*\(|\.sort\s*\(/, note: 'Benar, tetapi tidak memanfaatkan bahwa keduanya sudah urut.' },
        { id: 'insert', label: 'Sisipkan satu-satu', complexity: 'O(n·m)', pattern: /\.insert\s*\(/ },
        { id: 'pointers', label: 'Two pointers', complexity: 'O(n + m)', pattern: /\b(while|for)\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Two pointers', code: 'def gabung_urut(a, b):\n    hasil = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            hasil.append(a[i])\n            i += 1\n        else:\n            hasil.append(b[j])\n            j += 1\n    return hasil + a[i:] + b[j:]', expectPass: true },
        { name: 'sorted', code: 'def gabung_urut(a, b):\n    return sorted(a + b)', expectPass: true },
        { name: 'Demo Bug (sisa tidak ditempel)', code: 'def gabung_urut(a, b):\n    hasil = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            hasil.append(a[i])\n            i += 1\n        else:\n            hasil.append(b[j])\n            j += 1\n    return hasil', expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def gabung_urut(a, b):
    hasil = []
    i = 0
    j = 0
    for k in range(len(a) {{0}} len(b)):
        if j {{1}} len(b) {{2}} (i < len(a) and a[i] <= b[j]):
            hasil.append(a[i])
            i += 1
        {{3}}:
            hasil.append(b[j])
            j += 1
    return hasil`, 'py'),
      blanks: [
        slot('Berapa banyak angka yang harus masuk seluruhnya?', '+', {
          '-': 'Selisih panjang terlalu sedikit putaran.',
          '*': 'Itu hasil kali, bukan total angka.',
          and: '`and` tidak menjumlahkan, jadi putarannya kurang.',
        }),
        slot('Perbandingan apa yang berarti `b` sudah habis?', '>=', {
          '>': '`j == len(b)` sudah habis tapi lolos, lalu `b[j]`: `IndexError`.',
          '<': '`b` masih ada, tetapi malah `a` yang diambil.',
          '<=': 'Selalu benar, angka `b` tidak pernah diambil.',
        }),
        slot('Kapan boleh mengambil dari `a`: salah satu atau keduanya?', 'or', {
          and: 'Saat `b` habis, `b[j]` tetap dibaca: `IndexError`.',
          '||': '`||` bukan kata Python, kodenya error.',
          not: '`not` tidak bisa menggabungkan dua syarat: error.',
        }),
        elseSlot(),
      ],
      trace: loopTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def gabung_urut(a, b):
    hasil = []
    i = 0
    j = 0
    for k in {{0}}:
        if {{1}}:
            {{2}}
            {{3}}
        else:
            {{4}}
            j += 1
    return {{5}}`, 'py'),
      blanks: [
        slot('Loop jalan sekali untuk setiap angka.', 'range(len(a) + len(b))', {
          'range(len(a))': 'Angka sebanyak `len(b)` tertinggal.',
          'range(len(a) + len(b) + 1)': 'Satu putaran lebih: `IndexError`.',
          'range(max(len(a), len(b)))': 'Hanya sepanjang list terpanjang, sisanya hilang.',
        }),
        slot('Kapan angka `a` yang diambil, termasuk saat `b` habis?', 'j >= len(b) or (i < len(a) and a[i] <= b[j])', {
          'i < len(a) and a[i] <= b[j]': 'Saat `b` habis, `b[j]` dibaca: `IndexError`.',
          'i >= len(a) or (j < len(b) and a[i] <= b[j])': 'Saat `a` habis, malah membaca `a[i]`: `IndexError`.',
          'j > len(b) or (i < len(a) and a[i] <= b[j])': '`j == len(b)` sudah berarti `b` habis.',
        }),
        slot('Masukkan angka `a`.', 'hasil.append(a[i])', {
          'hasil.append(i)': 'Yang masuk posisinya, bukan angkanya.',
          'hasil.append(a[k])': '`k` menghitung posisi hasil, bukan posisi di `a`.',
          'hasil.append(b[j])': 'Di cabang ini giliran angka `a`.',
        }),
        slot('Lalu majukan penunjuk yang mana?', 'i += 1', {
          'j += 1': 'Yang baru diambil angka `a`, bukan `b`.',
          'i + 1': 'Hanya menghitung, `i` tidak pernah maju.',
          'i -= 1': 'Penunjuk `a` mundur ke `-1`, yaitu isi paling belakang, bukan angka berikutnya.',
        }),
        slot('Masukkan angka `b`.', 'hasil.append(b[j])', {
          'hasil.append(j)': 'Yang masuk posisinya, bukan angkanya.',
          'hasil.append(b[k])': '`k` bukan penunjuk `b`.',
          'hasil.append(a[i])': 'Di cabang ini `a` habis atau `a[i]` lebih besar.',
        }),
        slot('Setelah loop, apa yang dikembalikan?', 'hasil', {
          'hasil + a': 'Semua angka sudah masuk, angka `a` jadi dobel.',
          'a + b': 'Hanya disambung, tidak terurut.',
          'hasil.reverse()': '`reverse` mengembalikan `None`, bukan list.',
        }),
      ],
      trace: loopTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def gabung_urut(a, b):
    {{0}}
    for x in b:
        {{1}}
        {{2}}:
            posisi -= 1
        {{3}}
    return hasil`, 'py'),
      blanks: [
        slot('Baris awal: `hasil` berisi semua angka `a`.', 'hasil = a.copy()', {
          'hasil = []': 'Angka dari `a` tidak pernah masuk.',
          'hasil = [a]': 'List `a` jadi satu isi di dalam list.',
          'hasil = b.copy()': 'Angka `b` masuk dua kali, `a` hilang.',
        }),
        slot('Baris tempat awal mencari: paling belakang.', 'posisi = len(hasil)', {
          'posisi = 0': 'Loop mundur langsung berhenti, `x` selalu di depan.',
          'posisi = len(hasil) - 1': '`x` terbesar tidak bisa ditaruh paling belakang.',
          'posisi = len(a)': '`hasil` bertambah panjang, tempat awalnya tidak ikut.',
        }),
        slot('Baris yang mundur selama angka di kiri lebih besar.', 'while posisi > 0 and hasil[posisi - 1] > x', {
          'if posisi > 0 and hasil[posisi - 1] > x': 'Hanya mundur sekali.',
          'while posisi > 0 and hasil[posisi - 1] < x': 'Arah pembandingnya terbalik.',
          'while posisi > 0 and hasil[posisi] > x': 'Di awal, posisi itu di luar list: `IndexError`.',
        }),
        slot('Baris yang menyisipkan `x` tanpa membuang apa pun.', 'hasil.insert(posisi, x)', {
          'hasil[posisi] = x': 'Menimpa angka, atau `IndexError` kalau di paling belakang.',
          'hasil.append(x)': 'Selalu di belakang, urutan rusak.',
          'hasil.insert(x, posisi)': 'Terbalik: yang disisipkan malah nomor tempatnya.',
        }),
      ],
      trace: insertTrace,
    }],
  },
  practice: {
    read: {
      ...js.practice.read,
      purpose: slot('`i` dipakai untuk menyimpan apa?', 'Posisi angka `a` berikutnya yang belum diambil', {
        'Angka terkecil di `a`': '`i` menyimpan posisi. Angkanya dibaca lewat `a[i]`.',
        'Banyaknya angka di `hasil`': '`i` hanya naik saat angka diambil dari `a`, angka dari `b` tidak dihitung.',
      }),
      frameLines: [[2, 3, 4], [5, 6, 9, 10, 11], [5, 6, 7, 8], [5, 6, 7, 8], [5, 6, 9, 10, 11], [5, 12]],
    },
    test: [
      { ...js.practice.test[0], option: 'return hasil + a[i:]' },
      { ...js.practice.test[1], option: 'if i < len(a) and j < len(b)' },
    ],
    change: [
      {
        request: 'Kedua list sekarang urut dari besar ke kecil, dan hasilnya juga begitu. Contoh: `[9, 4]` dan `[6]` → `[9, 6, 4]`.',
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 6,
            answer: 'if a[i] >= b[j]:',
            wrongHints: {
              'if b[j] >= a[i]:': 'Artinya sama dengan `a[i] <= b[j]`: yang diambil tetap yang lebih kecil.',
              'if a[j] >= b[i]:': 'Penunjuknya tertukar: `a` dibaca dengan `i`, `b` dengan `j`.',
            },
          },
        ],
        lineHints: {
          3: 'Angka terbesar sekarang ada di depan, jadi `a` tetap dibaca mulai posisi `0`.',
          5: 'Syarat ini hanya memeriksa apakah angka masih ada. Urutannya tidak berpengaruh.',
          7: 'Angka yang terpilih tetap ditaruh di belakang `hasil`.',
        },
        alsoOk: {
          12: 'Bisa juga di sini, tapi dengan `sorted` perulangan di atasnya jadi tidak berguna.',
        },
        missed: js.practice.change[0].missed,
        why: 'Di depan sekarang ada angka terbesar, jadi yang diambil harus yang lebih besar. Sisanya sudah urut turun dan tinggal disambung.',
      },
      {
        request: 'Kedua list masih urut naik, tetapi hasilnya sekarang diminta urut dari besar ke kecil. Contoh: `[1, 4]` dan `[2]` → `[4, 2, 1]`.',
        tests: js.practice.change[1].tests,
        edits: [
          {
            line: 12,
            answer: 'return (hasil + a[i:] + b[j:])[::-1]',
            wrongHints: {
              'return (hasil + a[i:] + b[j:]).reverse()': '`reverse` membalik di tempat dan mengembalikan `None`.',
              'return hasil[::-1] + a[i:] + b[j:]': 'Sisanya disambung sesudah dibalik, jadi angka terbesar ada di belakang.',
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
        missed: js.practice.change[1].missed,
        why: 'Gabungkan seperti biasa, lalu balik seluruh hasilnya. `[::-1]` membuat salinan yang terbalik, dipasang sesudah sisanya disambung.',
      },
    ],
  },
  siblings: [
    {
      ...intersection,
      hints: [intersection.hints[0].replace('array lain', 'list lain'), intersection.hints[1]],
      starterCode: 'def irisan(a, b):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'pointers', label: 'Two pointers', complexity: 'O(n + m)', pattern: /\bwhile\b/ },
        { id: 'map', label: 'Hitung frekuensi', complexity: 'O(n + m)', pattern: /\bdict\b|\bCounter\b|\{\s*\}|\.get\s*\(/ },
        { id: 'search', label: 'Cari satu-satu', complexity: 'O(n·m)', pattern: /\bfor\b|\.(index|count)\s*\(/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Two pointers', code: 'def irisan(a, b):\n    hasil = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] < b[j]:\n            i += 1\n        elif a[i] > b[j]:\n            j += 1\n        else:\n            hasil.append(a[i])\n            i += 1\n            j += 1\n    return hasil', expectPass: true },
      ],
    },
    {
      ...squares,
      fnName: 'kuadrat_urut',
      starterCode: 'def kuadrat_urut(arr):\n    # tulis kodemu di sini\n    pass\n',
      tests: squares.tests.map((t) => (t.label === 'Array kosong' ? { ...t, label: 'List kosong' } : t)),
      approaches: [
        { id: 'sort', label: 'Kuadratkan lalu urutkan', complexity: 'O(n log n)', pattern: /\bsorted\s*\(|\.sort\s*\(/ },
        { id: 'pointers', label: 'Two pointers', complexity: 'O(n)', pattern: /\b(for|while)\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Two pointers', code: 'def kuadrat_urut(arr):\n    hasil = [0] * len(arr)\n    kiri = 0\n    kanan = len(arr) - 1\n    for posisi in range(len(arr) - 1, -1, -1):\n        if abs(arr[kiri]) > abs(arr[kanan]):\n            hasil[posisi] = arr[kiri] ** 2\n            kiri += 1\n        else:\n            hasil[posisi] = arr[kanan] ** 2\n            kanan -= 1\n    return hasil', expectPass: true },
        { name: 'sorted', code: 'def kuadrat_urut(arr):\n    return sorted([x * x for x in arr])', expectPass: true },
      ],
    },
  ],
};

export default lesson;
