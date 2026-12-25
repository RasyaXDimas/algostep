import type { AlgorithmLesson, AtomicStep, TraceFrame } from '../../types/curriculum';
import { addPath, codeLines, slot } from './helpers';

const mission = 'Kembalikan `str` dengan urutan karakternya terbalik. Huruf besar/kecil tetap, dan teks boleh kosong.';

const chars = ['a', 'b', 'c'];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { str: 'abc', i: '-', hasil: '' }, array: chars, note: '`hasil` dimulai sebagai teks kosong.' },
  { stepLabel: 'i = 2', variables: { str: 'abc', i: 2, hasil: 'c' }, array: chars, pointers: { i: 2 }, note: 'Mulai dari karakter terakhir, `str[2]`.' },
  { stepLabel: 'i = 1', variables: { str: 'abc', i: 1, hasil: 'cb' }, array: chars, pointers: { i: 1 }, note: 'Tambahkan `str[1]` di belakang `hasil`.' },
  { stepLabel: 'i = 0', variables: { str: 'abc', i: 0, hasil: 'cba' }, array: chars, pointers: { i: 0 }, note: 'Karakter paling depan ditambahkan terakhir.' },
  { stepLabel: 'Selesai', variables: { str: 'abc', i: -1, hasil: 'cba' }, array: chars, note: '`i >= 0` salah, hasilnya `"cba"`.' },
];

const countDownTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { str: 'abc', i: '-', hasil: '' }, array: chars, note: '`hasil` dimulai sebagai teks kosong.' },
  { stepLabel: 'i = 3', variables: { str: 'abc', i: 3, hasil: 'c' }, array: chars, pointers: { 'i - 1': 2 }, note: 'Ambil `str[i - 1]`, yaitu `str[2]`.' },
  { stepLabel: 'i = 2', variables: { str: 'abc', i: 2, hasil: 'cb' }, array: chars, pointers: { 'i - 1': 1 }, note: 'Tambahkan `str[1]` di belakang `hasil`.' },
  { stepLabel: 'i = 1', variables: { str: 'abc', i: 1, hasil: 'cba' }, array: chars, pointers: { 'i - 1': 0 }, note: 'Tambahkan `str[0]`, karakter paling depan.' },
  { stepLabel: 'Selesai', variables: { str: 'abc', i: 0, hasil: 'cba' }, array: chars, note: '`i > 0` salah, hasilnya `"cba"`.' },
];

const forwardTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { str: 'abc', i: '-', hasil: '' }, array: chars, note: '`hasil` dimulai sebagai teks kosong.' },
  { stepLabel: 'i = 0', variables: { str: 'abc', i: 0, hasil: 'a' }, array: chars, pointers: { i: 0 }, note: '`str[0]` ditaruh di depan `hasil`.' },
  { stepLabel: 'i = 1', variables: { str: 'abc', i: 1, hasil: 'ba' }, array: chars, pointers: { i: 1 }, note: '`str[1]` ditaruh di depan `a`.' },
  { stepLabel: 'i = 2', variables: { str: 'abc', i: 2, hasil: 'cba' }, array: chars, pointers: { i: 2 }, note: '`str[2]` ditaruh paling depan.' },
  { stepLabel: 'Selesai', variables: { str: 'abc', i: 3, hasil: 'cba' }, array: chars, note: '`i < str.length` salah, hasilnya `"cba"`.' },
];

const letSlot = slot('Keyword untuk variabel yang nilainya berubah:', 'let', {
  const: '`hasil` terus diubah di dalam loop, `const` tidak bisa diubah.',
  var: '`var` berlaku di seluruh fungsi, gunakan `let`.',
  return: '`return` mengakhiri fungsi, bukan membuat variabel.',
});
const emptySlot = slot('Nilai awal `hasil`:', "''", {
  '0': 'Angka `0` akan ikut muncul di hasil.',
  str: '`hasil` sudah berisi teks asli.',
  '[]': 'Itu array; untuk teks kosong hasilnya `[]`, bukan teks.',
});
const forSlot = slot('Keyword perulangan:', 'for', {
  while: '`while` tidak punya header tiga bagian.',
  if: '`if` bukan perulangan.',
  switch: '`switch` memilih kasus, bukan mengulang.',
});
const condSlot = slot('Sampai kapan loop mundur berjalan?', 'i >= 0', {
  'i > 0': 'Karakter pertama akan terlewat.',
  'i <= 0': 'Loop tidak jalan untuk teks lebih dari satu karakter.',
  'i < str.length': 'Selalu benar saat mundur: infinite loop.',
});
const stepSlot = slot('Bagaimana `i` bergerak?', 'i--', {
  'i++': 'Posisi naik, syarat tetap benar: infinite loop.',
  'i - 1': 'Nilai `i` tidak berubah: infinite loop.',
  'i -= 2': 'Satu karakter dilompati di tiap putaran.',
});
const appendSlot = slot('Tambahkan karakter ke hasil:', 'hasil += str[i]', {
  'hasil = str[i]': 'Menimpa isi lama, hanya satu karakter tersisa.',
  'hasil += i': 'Itu menyambung angka posisi, bukan karakternya.',
  'hasil = str[i] + hasil': 'Menaruh di depan saat jalan mundur membuat urutannya seperti semula.',
});

// --- Pre-Hard ---

const step = (
  prompt: string,
  accept: AtomicStep['accept'],
  wrongHints: Record<string, string>,
  extra: Partial<AtomicStep> = {}
): AtomicStep => ({ prompt, accept, wrongHints, options: [...Object.keys(accept), ...Object.keys(wrongHints)], ...extra });

const OPEN = { newlineAfter: true, indentDelta: 1 };
const DEDENT = { newlineAfter: true, indentDelta: -1 };
const NL = { newlineAfter: true };

const steps: Record<string, AtomicStep> = {
  a1: step('Mulai deklarasi penampung teks yang akan terus bertambah.', { let: 'a2' }, {
    const: 'Penampung ini akan terus diisi ulang, `const` membuat assignment berikutnya error.',
    var: '`var` berlaku di seluruh fungsi dan rawan bug.',
  }),
  a2: step('Nama penampung teks yang akan dibalik.', { hasil: 'a3' }, {
    str: '`str` sudah dipakai sebagai parameter input.',
    i: '`i` lazimnya untuk posisi, bukan teks hasil.',
  }),
  a3: step('Beri penampung itu nilai awal.', { '=': 'a4' }, {
    '===': '`===` membandingkan, bukan memberi nilai.',
    '+=': 'Belum ada nilai lama yang bisa ditambah.',
  }),
  a4: step('Nilai awal sebelum ada satu karakter pun?', { "''": 'a5' }, {
    '0': 'Awalan angka `0` akan ikut muncul di hasil.',
    str: '`hasil` sudah berisi teks asli sebelum diisi.',
  }),
  a5: step('Akhiri statement ini.', { ';': 'a6' }, {
    ',': 'Koma akan menyambung ke deklarasi lain.',
    '{': 'Tidak ada blok yang dibuka di sini.',
  }, NL),
  a6: step('Ulangi untuk tiap karakter dengan loop yang header-nya sekaligus mengatur posisi.', { for: 'f1' }, {
    if: '`if` cuma mengecek satu kali.',
    while: 'Header `while` hanya berisi kondisi; posisinya harus kamu atur sendiri.',
  }),
  f1: step('Buka header perulangan.', { '(': 'f2' }, {
    '{': 'Header loop dibuka dengan kurung biasa dulu.',
    '[': 'Kurung siku untuk array atau indeks.',
  }),
  f2: step('Deklarasikan variabel posisi yang akan berubah.', { let: 'f3' }, {
    const: 'Posisi berubah tiap putaran, tidak bisa `const`.',
    var: '`var` bocor ke luar loop.',
  }),
  f3: step('Nama variabel posisi.', { i: 'f4' }, {
    str: '`str` adalah teks input.',
    hasil: '`hasil` sudah dipakai.',
  }),
  f4: step('Beri posisi awal.', { '=': 'f5' }, {
    '===': '`===` membandingkan, bukan memberi nilai.',
    of: '`of` tidak memberi posisi.',
  }),
  f5: step('Posisi awal dihitung dari teks yang mana?', { str: 'f6' }, {
    '0': 'Mulai dari `0` berarti jalan maju, padahal kita ingin dari belakang.',
    hasil: '`hasil` masih kosong.',
  }),
  f6: step('Akses properti dari teks itu.', { '.': 'f7' }, {
    '[': 'Yang dibutuhkan properti bernama, bukan karakter.',
    '(': 'Teks bukan fungsi.',
  }),
  f7: step('Properti jumlah karakter.', { length: 'f8' }, {
    size: '`size` milik `Set`/`Map`, bukan string.',
    count: 'String tidak punya properti `count`.',
  }),
  f8: step('Posisi terakhir tidak sama dengan jumlah karakter. Koreksi dengan operator apa?', { '-': 'f9' }, {
    '+': 'Menambah membuat posisi makin jauh di luar teks.',
    ';': 'Posisi sebesar jumlah karakter ada di luar teks (`undefined`).',
  }),
  f9: step('Selisih antara jumlah karakter dan posisi terakhir.', { '1': 'f10' }, {
    '0': 'Tidak mengubah apa pun, tetap di luar teks.',
    '2': 'Karakter terakhir akan terlewat.',
  }),
  f10: step('Pisahkan bagian awal header.', { ';': 'f11' }, {
    ',': 'Bagian header loop dipisahkan titik koma.',
    ')': 'Header belum selesai.',
  }),
  f11: step('Variabel yang diuji oleh syarat lanjut.', { i: 'f12' }, {
    str: 'Syarat loop menguji posisi.',
    hasil: 'Syarat loop menguji posisi.',
  }),
  f12: step('Lanjut selama posisi belum melewati karakter pertama.', { '>=': 'f13' }, {
    '>': 'Karakter pertama (posisi `0`) akan terlewat.',
    '<=': 'Syarat langsung salah untuk teks yang panjang.',
    '<': 'Syarat langsung salah, loop tidak pernah jalan.',
  }),
  f13: step('Posisi terkecil yang masih valid.', { '0': 'f14' }, {
    '1': 'Karakter pertama akan terlewat.',
    str: 'Batasnya angka posisi.',
  }),
  f14: step('Pisahkan syarat dari langkah perulangan.', { ';': 'f15' }, {
    ')': 'Masih ada bagian langkah perulangan.',
    ',': 'Gunakan titik koma di header loop.',
  }),
  f15: step('Variabel yang digerakkan tiap putaran.', { i: 'f16' }, {
    str: 'Teks input tidak digerakkan.',
    hasil: '`hasil` hanya berubah di dalam badan loop.',
  }),
  f16: step('Bergerak satu posisi ke arah depan teks.', { '--': 'f17' }, {
    '++': 'Posisi naik terus dan loop tidak pernah berhenti.',
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
  }),
  f17: step('Selesaikan header perulangan.', { ')': 'f18' }, {
    ']': 'Pasangan `(` adalah `)`.',
    ';': 'Tidak perlu titik koma setelah langkah terakhir.',
  }),
  f18: step('Mulai badan perulangan.', { '{': 'b1' }, {
    ';': 'Bug klasik: titik koma setelah header membuat badan loop kosong.',
    '(': 'Badan loop memakai kurung kurawal.',
  }, OPEN),
  b1: step('Variabel mana yang diperbarui?', { hasil: 'b2' }, {
    str: 'String tidak bisa diubah di tempat.',
    i: 'Posisi sudah diatur oleh header loop.',
  }),
  b2: step('Sambungkan karakter baru di belakang isi lama.', { '+=': 'b3' }, {
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
    '-=': 'Teks tidak bisa dikurangi.',
  }),
  b3: step('Sumber karakter yang diambil.', { str: 'b4' }, {
    hasil: 'Ambil karakter dari teks input.',
    i: '`i` hanya angka posisi.',
  }),
  b4: step('Bagaimana mengambil satu karakter?', { '[': 'b5' }, {
    '(': 'Teks bukan fungsi.',
    ';': 'Seluruh teks akan tersambung, ambil satu karakter.',
  }),
  b5: step('Posisi mana?', { i: 'b6' }, {
    '0': 'Itu selalu karakter pertama.',
    length: '`str[length]` di luar teks.',
  }),
  b6: step('Selesaikan akses karakter.', { ']': 'b7' }, {
    ')': 'Pasangan `[` adalah `]`.',
    '}': '`}` menutup blok.',
  }),
  b7: step('Akhiri statement ini.', { ';': 'e1' }, {
    ',': 'Statement diakhiri titik koma.',
    ')': 'Tidak ada kurung yang perlu ditutup.',
  }, DEDENT),
  e1: step('Isi loop sudah lengkap.', { '}': 'e2' }, {
    return: 'Tutup loop dulu, `return` di dalamnya berhenti di putaran pertama.',
    ')': 'Blok ditutup dengan kurung kurawal.',
  }, NL),
  e2: step('Serahkan hasil ke pemanggil fungsi.', { return: 'e3' }, {
    'console.log': '`console.log` hanya menampilkan, pemanggil tetap menerima `undefined`.',
    let: 'Tidak perlu variabel baru.',
  }),
  e3: step('Nilai yang diserahkan.', { hasil: 'e4' }, {
    str: 'Itu teks asli, belum dibalik.',
    i: '`i` hanya hidup di dalam loop.',
  }),
  e4: step('Akhiri statement ini.', { ';': null }, {
    ',': 'Statement diakhiri titik koma.',
    ')': 'Tidak ada kurung yang perlu ditutup.',
  }),
};

const lesson: AlgorithmLesson = {
  id: 'reverse-string',
  fnName: 'balikTeks',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function balikTeks(str) {
  let hasil = {{0}};
  for (let i = str.length - {{1}}; i >= 0; i--) {
    hasil += str[{{2}}];
  }
  return hasil;
}`),
      blanks: [
        slot('Nilai awal `hasil`:', "''", {
          '0': 'Angka `0` akan ikut muncul di awal teks hasil.',
          str: '`hasil` sudah berisi teks asli sebelum diisi.',
        }),
        slot('Berapa yang dikurangkan agar `i` menunjuk karakter terakhir?', '1', {
          '0': '`str[str.length]` ada di luar teks dan bernilai `undefined`.',
          '2': 'Karakter terakhir akan terlewat.',
        }),
        slot('Posisi karakter yang diambil di tiap putaran:', 'i', {
          '0': 'Itu selalu karakter pertama.',
          str: 'Posisi harus berupa angka.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`function balikTeks(str) {
  let hasil = {{0}};
  for (let i = {{1}}; {{2}}; {{3}}) {
    {{4}};
  }
  return hasil;
}`),
      blanks: [
        emptySlot,
        slot('Posisi karakter terakhir:', 'str.length - 1', {
          'str.length': '`str[str.length]` bernilai `undefined` dan ikut tersambung.',
          '0': 'Mulai dari depan lalu mundur: hanya karakter pertama terambil.',
          'str.length - 2': 'Karakter terakhir akan terlewat.',
        }),
        condSlot,
        stepSlot,
        appendSlot,
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`function balikTeks(str) {
  {{0}} hasil = {{1}};
  {{2}} ({{3}}; {{4}}; {{5}}) {
    {{6}};
  }
  return hasil;
}`),
      blanks: [
        letSlot,
        emptySlot,
        forSlot,
        slot('Deklarasikan posisi di karakter terakhir:', 'let i = str.length - 1', {
          'let i = str.length': 'Posisi itu ada di luar teks.',
          'const i = str.length - 1': '`i` harus berkurang, `const` tidak bisa diubah.',
          'let i = 0': 'Mulai dari depan lalu mundur: hanya karakter pertama terambil.',
        }),
        condSlot,
        stepSlot,
        slot('Tambahkan karakter ke hasil:', 'hasil += str[i]', {
          'hasil = str[i]': 'Menimpa isi lama, hanya satu karakter tersisa.',
          'hasil += i': 'Itu menyambung angka posisi.',
          'str[i] += hasil': 'Karakter string tidak bisa diubah, dan `hasil` tetap kosong.',
        }),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`function balikTeks(str) {
  {{0}};
  {{1}}; {{2}}; {{3}}) {
    {{4}};
  }
  return hasil;
}`),
      blanks: [
        slot('Siapkan penampung teks:', "let hasil = ''", {
          'let hasil = 0': 'Angka `0` akan ikut muncul di hasil.',
          "const hasil = ''": '`hasil` terus diubah, `const` membuat error.',
          'let hasil = str': '`hasil` sudah berisi teks asli.',
        }),
        slot('Buka loop dari karakter terakhir:', 'for (let i = str.length - 1', {
          'for (let i = str.length': 'Posisi itu ada di luar teks.',
          'for (const i = str.length - 1': '`i` harus berkurang, `const` tidak bisa diubah.',
          'for (let i = 0': 'Dari depan, loop mundur hanya mengambil karakter pertama.',
        }),
        condSlot,
        stepSlot,
        slot('Satu baris di dalam loop:', 'hasil += str[i]', {
          'hasil = str[i]': 'Menimpa isi lama, hanya satu karakter tersisa.',
          'hasil += i': 'Itu menyambung angka posisi.',
          'hasil = str[i] + hasil': 'Menaruh di depan saat jalan mundur membuat urutannya seperti semula.',
        }),
      ],
      trace,
    },
    prehard: {
      mission,
      headerLine: 'function balikTeks(str) {',
      footerLine: '}',
      startStep: 'a1',
      steps: addPath(
        steps,
        'f5',
        {
          for: 'Kali ini jalan mundur dari belakang. Posisi awal dihitung dari mana?',
          maju: 'Kali ini jalan maju dari depan. Posisi awal diisi apa?',
        },
        '0',
        { hasil: '`hasil` masih kosong.', '-1': '`-1` bukan posisi karakter yang ada.' },
        [
          [';', 'Pisahkan bagian awal header.', { ',': 'Bagian header loop dipisahkan titik koma.', ')': 'Header belum selesai.', ':': 'Titik dua bukan pemisah header loop.' }],
          ['i', 'Variabel yang diuji oleh syarat lanjut.', { str: 'Syarat loop menguji posisi.', hasil: 'Syarat loop menguji posisi.', let: 'Variabelnya sudah dideklarasikan.' }],
          ['<', 'Lanjut selama posisi masih di dalam teks.', { '<=': 'Satu posisi di luar teks ikut terbaca.', '>': 'Syarat langsung salah, loop tidak jalan.', '===': 'Syarat langsung salah untuk teks yang panjang.' }],
          ['str', 'Batas diambil dari teks yang mana?', { hasil: '`hasil` masih pendek saat loop berjalan.', i: 'Posisi tidak bisa menjadi batasnya sendiri.', length: '`length` harus diambil dari sebuah teks.' }],
          '.',
          ['length', 'Properti jumlah karakter.', { size: '`size` milik `Set`/`Map`, bukan string.', count: 'String tidak punya properti `count`.', push: '`push` milik array.' }],
          [';', 'Pisahkan syarat dari langkah perulangan.', { ',': 'Gunakan titik koma di header loop.', ')': 'Masih ada bagian langkah perulangan.', ':': 'Titik dua bukan pemisah header loop.' }],
          ['i', 'Variabel yang digerakkan tiap putaran.', { str: 'Teks input tidak digerakkan.', hasil: '`hasil` hanya berubah di dalam badan loop.', let: 'Variabelnya sudah dideklarasikan.' }],
          ['++', 'Bergerak satu posisi ke arah belakang teks.', { '--': 'Posisi turun ke angka negatif, loop tidak berhenti.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '+': '`+` saja tidak menyimpan nilai baru.' }],
          ')', '{',
          ['hasil', 'Variabel mana yang diperbarui?', { str: 'String tidak bisa diubah di tempat.', i: 'Posisi sudah diatur oleh header loop.', length: '`length` bukan variabel di sini.' }],
          ['=', 'Ganti isinya dengan susunan baru.', { '===': '`===` membandingkan, bukan memberi nilai.', '*=': 'Teks tidak bisa dikalikan.', '-=': 'Teks tidak bisa dikurangi.' }],
          ['str', 'Susunan baru diawali karakter yang sedang dibaca. Dari mana?', { hasil: 'Isi lama harus berada di belakang.', i: '`i` hanya angka posisi.', length: '`length` adalah jumlah karakter.' }],
          '[',
          ['i', 'Posisi mana?', { '0': 'Itu selalu karakter pertama.', length: '`length` bukan variabel di sini.', hasil: '`hasil` bukan angka posisi.' }],
          ']',
          ['+', 'Gabungkan dengan bagian lain.', { '-': 'Teks tidak bisa dikurangi.', '*': 'Teks tidak bisa dikalikan.', '||': 'Itu memilih salah satu, bukan menggabungkan.' }],
          ['hasil', 'Apa yang diletakkan di belakang karakter baru?', { str: 'Seluruh teks asli ikut tertempel.', i: 'Angka posisi ikut tertempel.', "''": 'Karakter yang sudah terkumpul jadi hilang.' }],
          ';', '}',
          ['return', 'Serahkan hasil ke pemanggil fungsi.', { 'console.log': '`console.log` hanya menampilkan, pemanggil tetap menerima `undefined`.', let: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['hasil', 'Nilai yang diserahkan.', { str: 'Itu teks asli, belum dibalik.', i: '`i` hanya hidup di dalam loop.', length: '`length` bukan variabel di sini.' }],
          ';',
        ],
      ),
      // No `""`, `-1` or `charAt`: each of those would be a fair alternative.
      pool: [
        'if', 'else', 'switch', 'in', ':', '=>', 'Infinity', '==', '*', '/', '%',
        'function', 'new', 'break', 'continue', ',', 'push', 'null', '!',
      ],
      traceByBranch: { for: trace, maju: forwardTrace },
    },
    hard: {
      mission,
      starterCode: 'function balikTeks(str) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Karakter paling belakang harus muncul paling depan di hasil.',
        'hasil = teks kosong\nuntuk posisi dari terakhir sampai pertama:\n  sambungkan karakternya ke hasil\nkembalikan hasil',
      ],
      tests: [
        { label: '"kopi"', args: ['kopi'], expected: 'ipok' },
        { label: '"dua kata"', args: ['dua kata'], expected: 'atak aud' },
        { label: 'Huruf kapital: "AlgoStep"', args: ['AlgoStep'], expected: 'petSoglA', isEdgeCase: true },
        { label: 'Teks kosong', args: [''], expected: '', isEdgeCase: true },
        { label: 'Satu karakter: "a"', args: ['a'], expected: 'a', isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"sapi"', args: ['sapi'], expected: 'ipas' },
        { label: '"ab!"', args: ['ab!'], expected: '!ba' },
        { label: '"12 34"', args: ['12 34'], expected: '43 21' },
      ],
      approaches: [
        { id: 'reverse', label: 'split + reverse + join', complexity: 'O(n)', pattern: /\.reverse\s*\(/ },
        { id: 'for-of', label: 'for...of prepend', complexity: 'O(n)', pattern: /\bfor\s*\(\s*(const|let|var)\s+\w+\s+of\b/ },
        { id: 'for', label: 'for loop mundur', complexity: 'O(n)', pattern: /\bfor\s*\([^)]*(--|-=)/ },
        { id: 'for-forward', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' },
      ],
      samples: [
        { name: 'for mundur', code: "function balikTeks(str) {\n  let hasil = '';\n  for (let i = str.length - 1; i >= 0; i--) {\n    hasil += str[i];\n  }\n  return hasil;\n}", expectPass: true },
        { name: 'for...of prepend', code: "function balikTeks(str) {\n  let hasil = '';\n  for (const huruf of str) {\n    hasil = huruf + hasil;\n  }\n  return hasil;\n}", expectPass: true },
        { name: 'split reverse join', code: "function balikTeks(str) {\n  return str.split('').reverse().join('');\n}", expectPass: true },
        { name: 'Demo Bug (i > 0)', code: "function balikTeks(str) {\n  let hasil = '';\n  for (let i = str.length - 1; i > 0; i--) {\n    hasil += str[i];\n  }\n  return hasil;\n}", expectPass: false },
      ],
    },
  },
  altTiers: {
    // while loop backwards
    medium: [{
      mission,
      lines: codeLines(`function balikTeks(str) {
  let hasil = {{0}};
  let i = {{1}};
  {{2}} ({{3}}) {
    {{4}};
    i--;
  }
  return hasil;
}`),
      blanks: [
        emptySlot,
        slot('Posisi karakter terakhir:', 'str.length - 1', {
          'str.length': '`str[str.length]` bernilai `undefined` dan ikut tersambung.',
          '0': 'Mulai dari depan lalu mundur: hanya karakter pertama terambil.',
          'str.length - 2': 'Karakter terakhir akan terlewat.',
        }),
        slot('Keyword yang mengulang selama syaratnya benar:', 'while', {
          if: '`if` hanya menjalankan blok satu kali.',
          for: '`for` butuh header tiga bagian, di sini hanya ada satu kondisi.',
          switch: '`switch` memilih kasus, bukan mengulang.',
        }),
        condSlot,
        appendSlot,
      ],
      trace,
    }],
    // i counts the characters left (length..1), read str[i - 1]
    advanced: [{
      mission,
      lines: codeLines(`function balikTeks(str) {
  {{0}} hasil = {{1}};
  {{2}} ({{3}}; {{4}}; {{5}}) {
    {{6}};
  }
  return hasil;
}`),
      blanks: [
        letSlot,
        emptySlot,
        forSlot,
        slot('Kali ini `i` menghitung sisa karakter. Nilai awalnya:', 'let i = str.length', {
          'let i = str.length - 1': 'Karena yang diambil `str[i - 1]`, karakter terakhir terlewat.',
          'const i = str.length': '`i` harus berkurang, `const` tidak bisa diubah.',
          'let i = 0': 'Sisa `0` karakter, loop langsung selesai.',
        }),
        slot('Sampai kapan masih ada sisa karakter?', 'i > 0', {
          'i >= 0': 'Saat `i` bernilai `0`, `str[-1]` yang `undefined` ikut tersambung.',
          'i > 1': 'Karakter pertama akan terlewat.',
          'i < str.length': 'Salah sejak awal karena `i` sama dengan panjang teks.',
        }),
        slot('Bagaimana `i` bergerak?', 'i--', {
          'i++': 'Sisa karakter bertambah terus: infinite loop.',
          'i - 1': 'Nilai `i` tidak berubah: infinite loop.',
          'i -= 2': 'Satu karakter dilompati di tiap putaran.',
        }),
        slot('Tambahkan karakter ke hasil:', 'hasil += str[i - 1]', {
          'hasil += str[i]': '`str[i]` pertama ada di luar teks, karakter depan hilang.',
          'hasil = str[i - 1]': 'Menimpa isi lama, hanya satu karakter tersisa.',
          'hasil += i - 1': 'Itu menyambung angka posisi.',
        }),
      ],
      trace: countDownTrace,
    }],
    // forward for, each character goes to the front
    challenge: [{
      mission,
      lines: codeLines(`function balikTeks(str) {
  {{0}};
  {{1}}; {{2}}; {{3}}) {
    {{4}};
  }
  return hasil;
}`),
      blanks: [
        slot('Siapkan penampung teks:', "let hasil = ''", {
          'let hasil = 0': 'Angka `0` akan ikut muncul di hasil.',
          "const hasil = ''": '`hasil` terus diubah, `const` membuat error.',
          'let hasil = str': '`hasil` sudah berisi teks asli.',
        }),
        slot('Kali ini jalan maju. Buka loop dari karakter pertama:', 'for (let i = 0', {
          'for (let i = 1': 'Karakter pertama akan terlewat.',
          'for (const i = 0': '`i` harus bertambah, `const` tidak bisa diubah.',
          'for (let i = str.length - 1': 'Loop maju dari posisi terakhir hanya mengambil satu karakter.',
        }),
        slot('Syarat lanjut loop maju:', 'i < str.length', {
          'i <= str.length': '`str[str.length]` yang `undefined` ikut masuk ke hasil.',
          'i < str.length - 1': 'Karakter terakhir akan terlewat.',
          'i > str.length': 'Loop tidak pernah jalan.',
        }),
        slot('Langkah tiap putaran:', 'i++', {
          'i--': 'Posisi mundur keluar dari teks: infinite loop.',
          'i + 1': 'Nilai `i` tidak berubah: infinite loop.',
          'i += 2': 'Satu karakter dilompati di tiap putaran.',
        }),
        slot('Karakter yang lebih belakang harus berada lebih depan:', 'hasil = str[i] + hasil', {
          'hasil += str[i]': 'Menyambung di belakang saat jalan maju hanya menyalin teks asli.',
          'hasil = hasil + str[i]': 'Karakter baru ditaruh di belakang, teksnya tidak terbalik.',
          'hasil = str[i]': 'Menimpa isi lama, hanya satu karakter tersisa.',
        }),
      ],
      trace: forwardTrace,
    }],
  },
  practice: {
    read: {
      args: ['abc'],
      predict: { answer: 'cba', wrong: ['abc', 'cb'] },
      purpose: slot('`hasil` dipakai untuk menyimpan apa?', 'Huruf yang sudah disusun terbalik', {
        'Posisi huruf yang sedang dibaca': 'Posisi ada di `i`. `hasil` berisi teks.',
        'Salinan utuh teks aslinya': '`hasil` mulai kosong, lalu diisi dari huruf paling belakang.',
      }),
      frameLines: [[2], [3, 4], [3, 4], [3, 4], [3, 6]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 4,
        option: 'hasil = str[i] + hasil',
        inputs: [
          { args: ['katak'], got: 'katak', expected: 'katak' },
          { args: ['kata'], got: 'kata', expected: 'atak' },
          { args: ['ana'], got: 'ana', expected: 'ana' },
        ],
      },
      {
        tier: 'challenge',
        blank: 3,
        option: 'i -= 2',
        inputs: [
          { args: ['a'], got: 'a', expected: 'a' },
          { args: ['7'], got: '7', expected: '7' },
          { args: ['aa'], got: 'a', expected: 'aa' },
        ],
      },
    ],
    change: [
      {
        request: 'Tiap huruf sekarang muncul dua kali, tetap dengan urutan terbalik: `abc` → `ccbbaa`.',
        tests: [
          { args: ['abc'], expected: 'ccbbaa' },
          { args: ['aB'], expected: 'BBaa' },
          { args: [''], expected: '' },
          { args: ['a b'], expected: 'bb  aa' },
        ],
        edits: [
          {
            line: 4,
            answer: 'hasil += str[i] + str[i];',
            wrongHints: {
              'hasil = str[i] + str[i];': 'Isi lama tertimpa: yang tersisa hanya huruf terakhir yang dibaca, dua kali.',
              'hasil += str[i] + hasil;': 'Yang ikut disalin seluruh `hasil`, bukan huruf yang sedang dibaca.',
            },
          },
        ],
        lineHints: {
          1: 'Yang masuk tetap satu teks yang sama. Yang berubah cuma hasilnya.',
          2: '`hasil` tetap mulai kosong. Belum ada huruf yang perlu digandakan.',
        },
        alsoOk: {
          3: 'Bisa juga di sini kalau arah bacanya ikut dibalik, tapi baris yang menyambungkan huruf tetap harus berubah.',
          6: 'Bisa juga di sini, tapi lebih mudah menggandakan tiap huruf saat disambungkan.',
        },
        missed: 'Coba `"abc"`. Apakah hasilnya `ccbbaa`, bukan `cbacba`?',
        why: 'Cukup sambungkan huruf yang sedang dibaca dua kali. Arah perulangannya tetap.',
      },
      {
        request: 'Hasilnya sekarang diawali tanda `>`, juga kalau teksnya kosong: `abc` → `>cba`, teks kosong → `>`.',
        tests: [
          { args: ['abc'], expected: '>cba' },
          { args: [''], expected: '>' },
          { args: ['ok'], expected: '>ko' },
        ],
        edits: [
          {
            line: 2,
            answer: "let hasil = '>';",
            wrongHints: {
              "let hasil = str + '>';": 'Teks asli ikut muncul di depan tanda `>`.',
              "let hasil = '> ';": 'Ada spasi yang tidak diminta: `> cba`.',
            },
          },
        ],
        lineHints: {
          3: 'Huruf yang dibaca tetap sama. Untuk teks kosong, perulangan ini tidak jalan sama sekali.',
          4: 'Untuk teks kosong baris ini tidak pernah jalan, padahal `>` tetap harus muncul.',
        },
        alsoOk: {
          6: 'Bisa juga di sini, tapi tanda itu bisa dipasang sejak `hasil` dibuat.',
        },
        missed: 'Coba teks kosong. Apakah tanda `>` tetap muncul?',
        why: '`hasil` boleh mulai dengan isi. Huruf-huruf berikutnya disambungkan di belakang tanda itu.',
      },
    ],
  },
  siblings: [
    {
      id: 'reverse-words',
      title: 'Balik Huruf Tiap Kata',
      fnName: 'balikKata',
      leetcode: { number: 557, slug: 'reverse-words-in-a-string-iii' },
      mission: '`teks` berisi kata-kata yang dipisahkan tepat satu spasi, tanpa spasi di awal atau akhir (teks boleh kosong). Balikkan huruf di tiap kata, tetapi urutan katanya tetap.',
      starterCode: 'function balikKata(teks) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Membalik satu kata sudah kamu kuasai. Lakukan itu untuk tiap kata, lalu gabungkan lagi.',
        'hasil = teks kosong, kata = teks kosong\nuntuk tiap huruf:\n  jika spasi: tambahkan kata dan spasi ke hasil, kosongkan kata\n  selain itu: taruh huruf di depan kata\nkembalikan hasil + kata',
      ],
      tests: [
        { label: '"kopi susu"', args: ['kopi susu'], expected: 'ipok usus' },
        { label: '"Hari Ini Cerah"', args: ['Hari Ini Cerah'], expected: 'iraH inI hareC' },
        { label: 'Satu huruf: "a"', args: ['a'], expected: 'a', isEdgeCase: true },
        { label: 'Teks kosong', args: [''], expected: '', isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"belajar kode"', args: ['belajar kode'], expected: 'rajaleb edok' },
        { label: '"a bc def"', args: ['a bc def'], expected: 'a cb fed' },
      ],
      approaches: [
        { id: 'split', label: 'split per kata', complexity: 'O(n)', pattern: /\.split\s*\(\s*(['"\x60] ['"\x60]|\/)/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' },
      ],
      samples: [
        { name: 'split map', code: "function balikKata(teks) {\n  return teks.split(' ').map((k) => k.split('').reverse().join('')).join(' ');\n}", expectPass: true },
        { name: 'satu loop', code: "function balikKata(teks) {\n  let hasil = '';\n  let kata = '';\n  for (const huruf of teks) {\n    if (huruf === ' ') {\n      hasil += kata + ' ';\n      kata = '';\n    } else {\n      kata = huruf + kata;\n    }\n  }\n  return hasil + kata;\n}", expectPass: true },
      ],
    },
    {
      id: 'reverse-integer',
      title: 'Balik Angka',
      fnName: 'balikAngka',
      leetcode: { number: 7, slug: 'reverse-integer' },
      mission: 'Balikkan urutan digit bilangan bulat `n`. Tanda minus tetap di depan, nol di depan hasil dibuang, dan `0` tetap `0`.',
      starterCode: 'function balikAngka(n) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Pisahkan tandanya dulu, balik digitnya, lalu pasang tandanya lagi.',
        'sisa = nilai mutlak n, hasil = 0\nselama sisa lebih dari 0:\n  hasil = hasil * 10 + digit terakhir sisa\n  buang digit terakhir sisa\nkembalikan hasil, beri minus jika n negatif',
      ],
      tests: [
        { label: 'n = 4071', args: [4071], expected: 1704 },
        { label: 'n = -58', args: [-58], expected: -85 },
        { label: 'Akhiran nol: n = 9000', args: [9000], expected: 9, isEdgeCase: true },
        { label: 'n = 0', args: [0], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'n = -2600', args: [-2600], expected: -62 },
        { label: 'n = 35042', args: [35042], expected: 24053 },
        { label: 'n = 7', args: [7], expected: 7 },
        { label: 'n = -19', args: [-19], expected: -91 },
      ],
      approaches: [
        { id: 'string', label: 'Lewat teks', complexity: 'O(d)', pattern: /String\s*\(|toString\s*\(|\$\{/ },
        { id: 'math', label: 'Ambil digit dengan % 10', complexity: 'O(d)', pattern: /%\s*10\b/ },
      ],
      bestPracticeRules: [
        { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' },
      ],
      samples: [
        { name: '% 10', code: 'function balikAngka(n) {\n  let sisa = Math.abs(n);\n  let hasil = 0;\n  while (sisa > 0) {\n    hasil = hasil * 10 + (sisa % 10);\n    sisa = Math.floor(sisa / 10);\n  }\n  return n < 0 ? -hasil : hasil;\n}', expectPass: true },
        { name: 'Lewat teks', code: "function balikAngka(n) {\n  const hasil = Number(String(Math.abs(n)).split('').reverse().join(''));\n  return n < 0 ? -hasil : hasil;\n}", expectPass: true },
      ],
    },
  ],
};

export default lesson;
