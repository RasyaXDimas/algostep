import type { AlgorithmLesson, AtomicStep, TraceFrame } from '../../types/curriculum';
import { addPath, codeLines, slot } from './helpers';

const mission =
  'Kembalikan array teks untuk 1 sampai `n`: kelipatan 3 jadi `Fizz`, kelipatan 5 jadi `Buzz`, keduanya jadi `FizzBuzz`.';

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 5, i: '-', hasil: '[]' }, note: '`hasil` dimulai sebagai array kosong.' },
  { stepLabel: 'i = 1', variables: { n: 5, i: 1, hasil: '["1"]' }, note: 'Bukan kelipatan 3 atau 5, simpan `"1"` sebagai string.' },
  { stepLabel: 'i = 2', variables: { n: 5, i: 2, hasil: '["1","2"]' }, note: 'Simpan `"2"`.' },
  { stepLabel: 'i = 3', variables: { n: 5, i: 3, hasil: '["1","2","Fizz"]' }, note: '`3 % 3 === 0`, simpan `"Fizz"`.' },
  { stepLabel: 'i = 4', variables: { n: 5, i: 4, hasil: '["1","2","Fizz","4"]' }, note: 'Simpan `"4"`.' },
  { stepLabel: 'i = 5', variables: { n: 5, i: 5, hasil: '["1","2","Fizz","4","Buzz"]' }, note: '`5 % 5 === 0`, simpan `"Buzz"`. Pada `i = 15`, cabang `% 15` harus dicek lebih dulu.' },
];

// Variant: build the label by concatenation.
const concatTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 15, i: '-', label: '-' }, note: 'Beberapa putaran penting saja yang ditampilkan.' },
  { stepLabel: 'i = 1', variables: { n: 15, i: 1, label: '""' }, note: 'Kedua syarat gagal, `""` bernilai falsy sehingga `"1"` yang disimpan.' },
  { stepLabel: 'i = 3', variables: { n: 15, i: 3, label: '"Fizz"' }, note: '`3 % 3 === 0`, `"Fizz"` ditempel ke `label`.' },
  { stepLabel: 'i = 5', variables: { n: 15, i: 5, label: '"Buzz"' }, note: '`5 % 5 === 0`, `"Buzz"` ditempel ke `label`.' },
  { stepLabel: 'i = 15', variables: { n: 15, i: 15, label: '"FizzBuzz"' }, note: 'Kedua `if` jalan berurutan, tanpa perlu cek `% 15`.' },
];

// --- Pre-Hard ---

type Link = [prompt: string, token: string, wrong: Record<string, string>, extra?: Partial<AtomicStep>];

const chain = (links: Link[]): Record<string, AtomicStep> =>
  Object.fromEntries(
    links.map(([prompt, token, wrongHints, extra], i) => [
      `s${i + 1}`,
      {
        prompt,
        accept: { [token]: i + 1 < links.length ? `s${i + 2}` : null },
        options: [token, ...Object.keys(wrongHints)],
        wrongHints,
        ...extra,
      },
    ])
  );

const OPEN = { newlineAfter: true, indentDelta: 1 };
const DEDENT = { newlineAfter: true, indentDelta: -1 };
const NL = { newlineAfter: true };

const openParen: Link = ['Buka kurung.', '(', { '{': 'Gunakan kurung biasa di sini.', '[': 'Kurung siku untuk array atau indeks.' }];
const closeParen: Link = ['Tutup kurung.', ')', { ']': 'Pasangan `(` adalah `)`.', '}': '`}` menutup blok.' }];
const openBlock: Link = ['Buka blok.', '{', { ';': 'Titik koma di sini membuat blok kosong.', '(': 'Blok memakai kurung kurawal.' }, OPEN];
const endLast = (extra: Partial<AtomicStep>): Link => ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', '{': 'Tidak ada blok yang dibuka.' }, extra];
const closeBranch: Link = ['Tutup blok cabang ini, rantai kondisi masih berlanjut.', '}', { ')': 'Blok ditutup dengan kurung kurawal.', ']': 'Blok ditutup dengan kurung kurawal.' }];

const pushInto = (valueLinks: Link[]): Link[] => [
  ['Array mana yang diisi?', 'hasil', { n: '`n` hanya angka batas.', i: '`i` hanya angka saat ini.' }],
  ['Akses method array itu.', '.', { '[': 'Method diakses dengan titik.', '=': 'Jangan menimpa array.' }],
  ['Method untuk menambah di akhir array.', 'push', { pop: '`pop` membuang elemen terakhir.', unshift: '`unshift` menambah di depan, bukan di akhir.' }],
  openParen,
  ...valueLinks,
  closeParen,
  endLast(DEDENT),
];

const divisible = (prompt: string, divisor: string, wrong: Record<string, string>): Link[] => [
  openParen,
  ['Angka yang sedang diperiksa.', 'i', { n: '`n` adalah batas, bukan angka saat ini.', hasil: '`hasil` adalah array.' }],
  ['Operator sisa bagi.', '%', { '/': '`/` memberi hasil bagi, bukan sisa.', '*': 'Perkalian tidak memberi tahu habis dibagi atau tidak.' }],
  [prompt, divisor, wrong],
  ['Operator pembanding.', '===', { '=': '`=` mengisi nilai, bukan membandingkan.', '!==': 'Itu mencari yang TIDAK habis dibagi.' }],
  ['Sisa bagi yang menandakan habis dibagi.', '0', { '1': 'Sisa `1` berarti tidak habis dibagi.', i: 'Bandingkan dengan angka sisa.' }],
  closeParen,
  openBlock,
];

const elseIf: Link[] = [
  ['Lanjutkan rantai kondisi: jalan hanya jika cabang sebelumnya gagal.', 'else', { if: '`if` baru memulai rantai terpisah, satu angka bisa masuk dua kali.', return: '`return` langsung mengakhiri fungsi, sisa angka tidak diproses.' }],
  ['Cabang ini masih butuh syarat.', 'if', { '{': 'Cabang ini punya syarat sendiri.', while: '`else while` akan mengulang, bukan memilih.' }],
];

const steps = chain([
  ['Deklarasikan penampung hasil. Referensinya tidak akan diganti.', 'const', { var: '`var` berlaku di seluruh fungsi, hindari.', function: 'Yang dibuat variabel, bukan fungsi.' }],
  ['Nama penampung hasil.', 'hasil', { n: '`n` sudah dipakai sebagai parameter.', fizzBuzz: 'Itu nama fungsinya.' }],
  ['Beri nilai awal.', '=', { '===': '`===` membandingkan, bukan mengisi nilai.', '+=': 'Variabel baru belum punya nilai.' }],
  ['Nilai awal sebelum ada satu hasil pun?', '[]', { '{}': '`{}` adalah object, tidak punya `push`.', '0': 'Hasilnya harus array.' }],
  endLast(NL),
  ['Ulangi untuk setiap angka dari 1 sampai batas.', 'for', { if: '`if` hanya jalan sekali.', while: '`while` tidak punya header tiga bagian.' }],
  openParen,
  ['Deklarasikan penghitung.', 'let', { const: '`const` tidak bisa dinaikkan.', var: '`var` bocor keluar loop.' }],
  ['Nama penghitung.', 'i', { n: '`n` adalah batas.', hasil: '`hasil` adalah array.' }],
  ['Beri nilai awal.', '=', { '===': '`===` membandingkan.', of: '`of` untuk menelusuri array.' }],
  ['Angka pertama yang diproses.', '1', { '0': 'FizzBuzz dimulai dari `1`.', n: 'Mulai dari batas melewatkan angka lain.' }],
  ['Pisahkan bagian header.', ';', { ',': 'Header `for` dipisah titik koma.', ')': 'Header belum selesai.' }],
  ['Variabel yang diuji.', 'i', { hasil: 'Syarat menguji penghitung.', '1': 'Syarat harus memakai penghitung.' }],
  ['Lanjut sampai batas, dan batasnya ikut diproses.', '<=', { '<': 'Off-by-one: angka `n` terlewat.', '>': 'Syarat langsung salah.' }],
  ['Batas perulangan.', 'n', { '15': 'Batasnya sesuai input, bukan angka tetap.', hasil: '`hasil` adalah array.' }],
  ['Pisahkan bagian header.', ';', { ',': 'Header `for` dipisah titik koma.', ')': 'Header belum selesai.' }],
  ['Variabel yang digerakkan.', 'i', { n: 'Batas tidak diubah.', hasil: 'Array tidak digerakkan.' }],
  ['Naik satu tiap putaran.', '++', { '--': 'Loop tidak akan berhenti.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
  closeParen,
  openBlock,
  ['Mulai pengecekan, syarat paling spesifik dulu.', 'if', { while: 'Cukup dicek sekali per angka.', else: 'Belum ada `if` sebelumnya.' }],
  ...divisible('Pembagi untuk label gabungan FizzBuzz.', '15', { '8': 'Habis dibagi 3 dan 5 berarti kelipatan `3 × 5`.', n: 'Pembaginya angka tetap.' }),
  ...pushInto([['Label untuk kelipatan 3 sekaligus 5.', "'FizzBuzz'", { "'Fizz Buzz'": 'Tanpa spasi.', "'fizzbuzz'": 'Huruf kapital harus tepat.' }]]),
  closeBranch,
  ...elseIf,
  ...divisible('Pembagi untuk label Fizz.', '3', { '15': 'Sudah ditangani cabang pertama.', n: 'Pembaginya angka tetap.' }),
  ...pushInto([['Label untuk kelipatan ini.', "'Fizz'", { "'FizzBuzz'": 'Label gabungan hanya untuk kelipatan 15.', "'Buzz'": '`Buzz` untuk kelipatan 5.' }]]),
  closeBranch,
  ...elseIf,
  ...divisible('Pembagi untuk label Buzz.', '5', { '15': 'Sudah ditangani cabang pertama.', n: 'Pembaginya angka tetap.' }),
  ...pushInto([['Label untuk kelipatan ini.', "'Buzz'", { "'FizzBuzz'": 'Label gabungan hanya untuk kelipatan 15.', "'Fizz'": '`Fizz` untuk kelipatan 3.' }]]),
  closeBranch,
  ['Tangani sisa angka yang tidak cocok syarat mana pun.', 'else', { if: 'Tidak perlu syarat lagi, ini cabang sisanya.', return: '`return` langsung mengakhiri fungsi, sisa angka tidak diproses.' }],
  openBlock,
  ...pushInto([
    ['Ubah angka menjadi teks. Pakai konverter apa?', 'String', { Number: 'Hasilnya tetap angka, padahal diminta string.', parseInt: '`parseInt` menghasilkan angka.' }],
    openParen,
    ['Angka yang dikonversi.', 'i', { n: '`n` adalah batas, bukan angka saat ini.', hasil: 'Yang dikonversi angkanya.' }],
    closeParen,
  ]),
  ['Tutup blok cabang terakhir.', '}', { ')': 'Blok ditutup dengan kurung kurawal.', ']': 'Blok ditutup dengan kurung kurawal.' }, DEDENT],
  ['Apa lagi yang masih terbuka?', '}', { ')': 'Badan loop ditutup dengan kurung kurawal.', ']': 'Badan loop ditutup dengan kurung kurawal.' }, NL],
  ['Serahkan hasil ke pemanggil.', 'return', { 'console.log': 'Pemanggil akan menerima `undefined`.', let: 'Tidak perlu variabel baru.' }],
  ['Nilai yang diserahkan.', 'hasil', { i: '`i` sudah di luar cakupan.', n: '`n` hanya batas.' }],
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', ')': 'Tidak ada kurung yang perlu ditutup.' }],
]);

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const limitSlot = () => slot('Syarat lanjut loop?', 'i <= n', {
  'i < n': 'Off-by-one: angka `n` terlewat.',
  'i > n': 'Syarat langsung salah, loop tidak jalan.',
  'i >= n': 'Untuk `n` di atas 1 syaratnya langsung salah.',
});
const firstSlot = () => slot('Syarat paling spesifik dicek pertama. Yang mana?', 'i % 15 === 0', {
  'i % 3 === 0': 'Semua kelipatan 3, termasuk `3` sendiri, malah jadi `FizzBuzz`.',
  'i % 8 === 0': '`3 + 5` salah, yang dibutuhkan `3 × 5`.',
  'i / 15 === 0': '`/` memberi hasil bagi, gunakan `%`.',
});
const chainSlot = () => slot('Cek berikutnya hanya jika syarat pertama gagal. Keyword?', 'else if', {
  if: '`if` terpisah membuat kelipatan 15 masuk dua kali.',
  else: '`else` tidak menerima kondisi.',
  while: '`while` bukan cabang lanjutan setelah blok `if`.',
});
const restSlot = () => slot('Cabang untuk angka lainnya?', 'else', {
  'else if': '`else if` butuh kondisi.',
  if: '`if` butuh kondisi dan memulai rantai baru.',
  while: '`while` butuh kondisi.',
});
const labelInitSlot = () => slot('Nilai awal `label` di tiap putaran?', "''", {
  '0': "`0 + 'Fizz'` menghasilkan `\"0Fizz\"`.",
  '[]': 'Array kosong bernilai truthy, angka biasa tidak pernah diubah jadi teksnya.',
  "' '": 'Spasi ikut tertempel, dan bernilai truthy untuk angka biasa.',
});
const fizzSlot = () => slot('Syarat menempelkan `Fizz`?', 'i % 3 === 0', {
  'i % 5 === 0': 'Cabang ini menempelkan `Fizz`, milik kelipatan 3.',
  'i / 3 === 0': '`/` memberi hasil bagi, gunakan `%`.',
  'i % 15 === 0': 'Kelipatan 3 biasa seperti `6` tidak mendapat `Fizz`.',
});
const secondIfSlot = () => slot('Cek `Buzz` harus tetap jalan walau `Fizz` sudah cocok. Keyword?', 'if', {
  'else if': 'Untuk kelipatan 15, `Buzz` tidak pernah ditempel.',
  while: '`label` ditempeli terus tanpa henti.',
  else: '`else` tidak menerima kondisi.',
});
const buzzSlot = () => slot('Syarat menempelkan `Buzz`?', 'i % 5 === 0', {
  'i % 3 === 0': 'Itu syarat `Fizz`, bukan `Buzz`.',
  'i % 15 === 0': 'Kelipatan 5 biasa seperti `10` tidak mendapat `Buzz`.',
  'i / 5 === 0': '`/` memberi hasil bagi, gunakan `%`.',
});

const lesson: AlgorithmLesson = {
  id: 'fizzbuzz',
  fnName: 'fizzBuzz',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function fizzBuzz(n) {
  const hasil = [];
  for (let i = {{0}}; i <= n; i++) {
    if (i % {{1}} === 0) {
      hasil.push('FizzBuzz');
    } else if (i % 3 === 0) {
      hasil.push('Fizz');
    } else if (i % 5 === 0) {
      hasil.push('Buzz');
    } else {
      hasil.push(String({{2}}));
    }
  }
  return hasil;
}`),
      blanks: [
        slot('Angka pertama yang diproses?', '1', {
          '0': 'FizzBuzz dimulai dari `1`, bukan `0`.',
          '2': 'Angka `1` akan terlewat.',
        }),
        slot('Satu pembagi untuk mengecek kelipatan 3 sekaligus 5?', '15', {
          '8': '`3 + 5` salah, yang dibutuhkan `3 × 5`.',
          '3': 'Itu baru syarat `Fizz`.',
        }),
        slot('Apa yang diubah menjadi string?', 'i', {
          n: '`n` adalah batas, semua angka biasa jadi sama dengan `n`.',
          hasil: 'Yang disimpan angka saat ini, bukan arraynya.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`function fizzBuzz(n) {
  const hasil = [];
  for (let i = 1; {{0}}; i++) {
    if ({{1}}) {
      hasil.push('FizzBuzz');
    } {{2}} (i % 3 === 0) {
      hasil.push('Fizz');
    } else if (i % 5 === 0) {
      hasil.push({{3}});
    } else {
      hasil.push({{4}});
    }
  }
  return hasil;
}`),
      blanks: [
        limitSlot(),
        firstSlot(),
        chainSlot(),
        slot('Teks untuk kelipatan 5?', "'Buzz'", {
          "'Fizz'": '`Fizz` untuk kelipatan 3.',
          "'FizzBuzz'": 'Hanya untuk kelipatan 15.',
          "'buzz'": 'Huruf kapital harus tepat.',
        }),
        slot('Hasil harus berupa string. Apa yang disimpan?', 'String(i)', {
          i: 'Itu menyimpan number, padahal diminta string.',
          'String(n)': '`n` adalah batas, bukan angka saat ini.',
          "'i'": "`'i'` adalah huruf i, bukan angka saat ini.",
        }),
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`function fizzBuzz(n) {
  const hasil = {{0}};
  for (let i = 1; {{1}}; i++) {
    if ({{2}}) {
      hasil.{{3}}('FizzBuzz');
    } {{4}} (i % 3 === 0) {
      hasil.push('Fizz');
    } else if (i % 5 === 0) {
      hasil.push('Buzz');
    } {{5}} {
      {{6}};
    }
  }
  return hasil;
}`),
      blanks: [
        slot('Nilai awal `hasil`?', '[]', {
          '{}': '`{}` adalah object, tidak punya `push`.',
          "''": 'Hasilnya harus array, bukan string.',
          '[n]': 'Array jadi sudah berisi `n` sejak awal.',
        }),
        limitSlot(),
        firstSlot(),
        slot('Method untuk menambah di akhir array?', 'push', {
          pop: '`pop` membuang elemen terakhir.',
          unshift: '`unshift` menambah di depan, bukan di akhir.',
          concat: '`concat` membuat array baru, `hasil` tidak berubah.',
        }),
        chainSlot(),
        restSlot(),
        slot('Simpan angka sebagai string.', 'hasil.push(String(i))', {
          'hasil.push(i)': 'Itu menyimpan number, padahal diminta string.',
          'return String(i)': '`return` langsung mengakhiri fungsi, sisa angka tidak diproses.',
          'hasil = String(i)': '`const` tidak bisa diisi ulang.',
        }),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`function fizzBuzz(n) {
  {{0}};
  for (let i = 1; i <= n; i++) {
    {{1}} {
      hasil.push('FizzBuzz');
    } {{2}} {
      hasil.push('Fizz');
    } {{3}} {
      hasil.push('Buzz');
    } else {
      {{4}};
    }
  }
  return hasil;
}`),
      blanks: [
        slot('Siapkan array hasil.', 'const hasil = []', {
          'const hasil = {}': '`{}` adalah object, tidak punya `push`.',
          "const hasil = ''": 'Hasilnya harus array.',
          'const hasil = [n]': 'Array jadi sudah berisi `n` sejak awal.',
        }),
        slot('Syarat untuk `FizzBuzz`?', 'if (i % 15 === 0)', {
          'if (i % 3 === 0)': 'Semua kelipatan 3, termasuk `3` sendiri, malah jadi `FizzBuzz`.',
          'if (i % 8 === 0)': '`3 + 5` salah, yang dibutuhkan `3 × 5`.',
          'if (n % 15 === 0)': '`n` adalah batas, yang diperiksa harus `i`.',
        }),
        slot('Syarat untuk `Fizz`?', 'else if (i % 3 === 0)', {
          'else (i % 3 === 0)': '`else` tidak menerima kondisi.',
          'else if (i % 5 === 0)': 'Cabang ini menyimpan `Fizz`, milik kelipatan 3.',
          'else if (i / 3 === 0)': '`/` memberi hasil bagi, gunakan `%`.',
        }),
        slot('Syarat untuk `Buzz`?', 'else if (i % 5 === 0)', {
          'else if (i % 3 === 0)': 'Kelipatan 3 sudah ditangani cabang sebelumnya.',
          'else if (i / 5 === 0)': '`/` memberi hasil bagi, gunakan `%`.',
          'else if (n % 5 === 0)': '`n` adalah batas, yang diperiksa harus `i`.',
        }),
        slot('Simpan angka biasa.', 'hasil.push(String(i))', {
          'hasil.push(i)': 'Itu menyimpan number, padahal diminta string.',
          'return String(i)': '`return` langsung mengakhiri fungsi, sisa angka tidak diproses.',
          "hasil.push('i')": "`'i'` adalah huruf i, bukan angka saat ini.",
        }),
      ],
      trace,
    },
    prehard: {
      mission: 'Kosong total! Susun `fizzBuzz(n)` token demi token.',
      headerLine: 'function fizzBuzz(n) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        steps,
        's21',
        {
          for: 'Kali ini satu cabang untuk tiap jenis angka, yang paling khusus dulu. Baris pertamanya?',
          sambung: 'Kali ini teksnya dirakit sedikit demi sedikit. Baris pertama di dalam loop?',
        },
        'let',
        { while: 'Di sini tidak perlu pengulangan lagi.', else: 'Belum ada `if` sebelumnya.' },
        [
          ['label', 'Nama teks yang dirakit untuk angka ini.', { hasil: '`hasil` sudah dipakai untuk array.', n: '`n` sudah dipakai parameter.', i: '`i` sudah dipakai penghitung.' }],
          ['=', 'Beri nilai awal.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['\'\'', 'Teksnya belum berisi apa pun. Nilai awalnya?', { "' '": 'Spasi ikut tertempel di hasil.', '0': 'Angka `0` ikut tertempel di depan teks.', '[]': 'Array kosong bukan teks kosong.' }],
          ';',
          ['if', 'Periksa kelipatan pertama.', { for: 'Tidak perlu loop lagi.', return: 'Belum ada yang diserahkan.', else: 'Belum ada `if` sebelumnya.' }],
          ['(', 'Buka kurung.', { '{': 'Gunakan kurung biasa di sini.', '[': 'Kurung siku untuk array atau indeks.', '<': '`<` adalah pembanding, bukan kurung.' }],
          ['i', 'Angka yang sedang diperiksa.', { n: '`n` adalah batas, bukan angka saat ini.', hasil: '`hasil` adalah array.', label: '`label` berisi teks, bukan angka.' }],
          ['%', 'Operator sisa bagi.', { '/': '`/` memberi hasil bagi, bukan sisa.', '*': 'Perkalian tidak memberi tahu habis dibagi atau tidak.', '+': 'Penjumlahan tidak memberi tahu habis dibagi atau tidak.' }],
          ['3', 'Kelipatan yang namanya ditempel paling depan?', { '5': 'Nama untuk kelipatan 5 ada di bagian belakang.', '15': 'Kelipatan 3 biasa seperti `6` jadi terlewat.', n: 'Pembaginya angka tetap.' }],
          ['===', 'Operator pembanding.', { '=': '`=` mengisi nilai, bukan membandingkan.', '!==': 'Itu mencari yang TIDAK habis dibagi.', '>': 'Yang dicari sisa tertentu, bukan yang lebih besar.' }],
          ['0', 'Sisa bagi yang menandakan habis dibagi.', { '1': 'Sisa `1` berarti tidak habis dibagi.', i: 'Bandingkan dengan angka sisa.', n: '`n` adalah batas, bukan sisa bagi.' }],
          ')', '{',
          ['label', 'Teks mana yang ditambahi?', { hasil: '`hasil` diisi sekali di akhir putaran.', i: '`i` adalah penghitung loop.', n: '`n` adalah batas.' }],
          ['+=', 'Tempelkan di belakang isi yang ada.', { '===': '`===` hanya membandingkan.', '-=': 'Teks tidak bisa dikurangi.', '=>': '`=>` membuat fungsi.' }],
          ['\'Fizz\'', 'Teks untuk kelipatan ini.', { "'Buzz'": '`Buzz` untuk kelipatan 5.', "'FizzBuzz'": 'Teks gabungan terbentuk sendiri dari dua potongan.', "'fizz'": 'Huruf kapital harus tepat.' }],
          ';', '}',
          ['if', 'Kelipatan kedua diperiksa sendiri, tidak bergantung pada yang pertama.', { else: 'Dengan `else`, angka seperti `15` hanya dapat satu potongan.', return: 'Angkanya belum disimpan.', for: 'Tidak perlu loop lagi.' }],
          ['(', 'Buka kurung.', { '{': 'Gunakan kurung biasa di sini.', '[': 'Kurung siku untuk array atau indeks.', '<': '`<` adalah pembanding, bukan kurung.' }],
          ['i', 'Angka yang sedang diperiksa.', { n: '`n` adalah batas, bukan angka saat ini.', hasil: '`hasil` adalah array.', label: '`label` berisi teks, bukan angka.' }],
          ['%', 'Operator sisa bagi.', { '/': '`/` memberi hasil bagi, bukan sisa.', '*': 'Perkalian tidak memberi tahu habis dibagi atau tidak.', '+': 'Penjumlahan tidak memberi tahu habis dibagi atau tidak.' }],
          ['5', 'Kelipatan yang kedua?', { '3': 'Kelipatan 3 sudah diperiksa.', '15': 'Kelipatan 5 biasa seperti `10` jadi terlewat.', n: 'Pembaginya angka tetap.' }],
          ['===', 'Operator pembanding.', { '=': '`=` mengisi nilai, bukan membandingkan.', '!==': 'Itu mencari yang TIDAK habis dibagi.', '>': 'Yang dicari sisa tertentu, bukan yang lebih besar.' }],
          ['0', 'Sisa bagi yang menandakan habis dibagi.', { '1': 'Sisa `1` berarti tidak habis dibagi.', i: 'Bandingkan dengan angka sisa.', n: '`n` adalah batas, bukan sisa bagi.' }],
          ')', '{',
          ['label', 'Teks mana yang ditambahi?', { hasil: '`hasil` diisi sekali di akhir putaran.', i: '`i` adalah penghitung loop.', n: '`n` adalah batas.' }],
          ['+=', 'Tempelkan di belakang isi yang ada.', { '*=': 'Teks tidak bisa dikalikan.', '===': '`===` hanya membandingkan.', '-=': 'Teks tidak bisa dikurangi.' }],
          ['\'Buzz\'', 'Teks untuk kelipatan ini.', { "'Fizz'": '`Fizz` untuk kelipatan 3.', "'FizzBuzz'": 'Teks gabungan terbentuk sendiri dari dua potongan.', "'buzz'": 'Huruf kapital harus tepat.' }],
          ';', '}',
          ['hasil', 'Teks angka ini sudah siap. Array mana yang diisi?', { label: '`label` hanya teks untuk satu angka.', i: '`i` hanya angka saat ini.', n: '`n` hanya angka batas.' }],
          '.',
          ['push', 'Method untuk menambah di akhir array.', { pop: '`pop` membuang elemen terakhir.', unshift: '`unshift` menambah di depan, bukan di akhir.', concat: '`concat` membuat array baru, array lama tidak berubah.' }],
          '(',
          ['label', 'Apa yang dicoba disimpan lebih dulu?', { hasil: 'Array tidak dimasukkan ke dirinya sendiri.', i: 'Yang tersimpan jadi angka untuk semua putaran.', n: '`n` hanya angka batas.' }],
          ['||', 'Kalau teksnya masih kosong, pakai cadangan. Operatornya?', { '&&': 'Teks kosong tetap tersimpan kosong.', '+': 'Angkanya ikut menempel di belakang `Fizz`.', '??': 'Teks kosong tidak dianggap tidak ada, jadi cadangan tidak dipakai.' }],
          ['String', 'Cadangannya angka yang diubah menjadi teks. Pakai konverter apa?', { Number: 'Hasilnya tetap angka, padahal diminta string.', parseInt: '`parseInt` menghasilkan angka.', hasil: '`hasil` bukan fungsi.' }],
          '(',
          ['i', 'Angka yang dikonversi.', { n: '`n` adalah batas, bukan angka saat ini.', label: '`label` sedang kosong di sini.', hasil: 'Yang dikonversi angkanya.' }],
          ')', ')', ';', '}',
          ['return', 'Serahkan hasil ke pemanggil.', { 'console.log': 'Pemanggil akan menerima `undefined`.', let: 'Tidak perlu variabel baru.', break: 'Sudah di luar loop.' }],
          ['hasil', 'Nilai yang diserahkan.', { i: '`i` sudah di luar cakupan.', n: '`n` hanya batas.', label: '`label` sudah di luar cakupan.' }],
          ';',
        ],
      ),
      // No `let`, `==`, `++`, `+=`, `hasil`, `return`: each would be a fair alternative at some step.
      pool: [
        'switch', 'function', 'new', 'break', 'continue', 'in', 'of', ':', '=>', 'size', 'count',
        'add', 'null', 'undefined', '>', '!==', '*', '/', '+', 'concat', 'Number',
      ],
      traceByBranch: { for: trace, sambung: concatTrace },
    },
    hard: {
      mission: 'Tulis `fizzBuzz(n)`: kembalikan array string untuk 1..n. Kelipatan 3 jadi `Fizz`, kelipatan 5 jadi `Buzz`, kelipatan keduanya `FizzBuzz`, selain itu angkanya. Jika `n = 0`, kembalikan `[]`.',
      starterCode: 'function fizzBuzz(n) {\n  // Tulis algoritma versimu sendiri di sini\n  \n}',
      hints: [
        'Kelipatan 3 sekaligus 5 harus dikenali sebelum aturan tunggalnya mengambil alih.',
        'untuk i dari 1 sampai n:\n  jika habis dibagi 15: FizzBuzz\n  selain itu jika habis dibagi 3: Fizz\n  selain itu jika habis dibagi 5: Buzz\n  selain itu: teks dari i',
      ],
      tests: [
        { label: 'n = 4', args: [4], expected: ['1', '2', 'Fizz', '4'] },
        { label: 'n = 7', args: [7], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7'] },
        {
          label: 'n = 16 (ada FizzBuzz)',
          args: [16],
          expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz', '16'],
        },
        { label: 'n = 1', args: [1], expected: ['1'], isEdgeCase: true },
        { label: 'n = 0', args: [0], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'n = 6', args: [6], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz'] },
        { label: 'n = 10', args: [10], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz'] },
      ],
      approaches: [
        { id: 'concat', label: 'Gabung string', complexity: 'O(n)', pattern: /\+=\s*['"`](Fizz|Buzz)/ },
        { id: 'else-if', label: 'if / else if', complexity: 'O(n)', pattern: /\belse\s+if\b/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        noVar,
        { id: 'console', pattern: /console\.log/, message: 'Kembalikan array, `console.log` tidak dinilai.', severity: 'warn' },
      ],
      samples: [
        { name: 'if/else if', code: "function fizzBuzz(n) {\n  const hasil = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 15 === 0) {\n      hasil.push('FizzBuzz');\n    } else if (i % 3 === 0) {\n      hasil.push('Fizz');\n    } else if (i % 5 === 0) {\n      hasil.push('Buzz');\n    } else {\n      hasil.push(String(i));\n    }\n  }\n  return hasil;\n}", expectPass: true },
        { name: 'String concat', code: "function fizzBuzz(n) {\n  const hasil = [];\n  for (let i = 1; i <= n; i++) {\n    let out = '';\n    if (i % 3 === 0) out += 'Fizz';\n    if (i % 5 === 0) out += 'Buzz';\n    hasil.push(out || String(i));\n  }\n  return hasil;\n}", expectPass: true },
        { name: 'Demo Bug (% 3 dicek duluan)', code: "function fizzBuzz(n) {\n  const hasil = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 3 === 0) hasil.push('Fizz');\n    else if (i % 5 === 0) hasil.push('Buzz');\n    else if (i % 15 === 0) hasil.push('FizzBuzz');\n    else hasil.push(String(i));\n  }\n  return hasil;\n}", expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission: 'Lengkapi `fizzBuzz(n)` (array string untuk 1..n) dengan variabel `label`. Kelipatan 3 ditempeli `Fizz`, kelipatan 5 ditempeli `Buzz`; kalau `label` kosong, simpan angkanya sebagai string.',
      lines: codeLines(`function fizzBuzz(n) {
  const hasil = [];
  for (let i = 1; {{0}}; i++) {
    let label = {{1}};
    if ({{2}}) {
      label += 'Fizz';
    }
    {{3}} (i % 5 === 0) {
      label += 'Buzz';
    }
    hasil.push({{4}});
  }
  return hasil;
}`),
      blanks: [
        limitSlot(),
        labelInitSlot(),
        fizzSlot(),
        secondIfSlot(),
        slot('`label` kosong harus diganti angka sebagai string. Apa yang disimpan?', 'label || String(i)', {
          'label && String(i)': '`&&` terbalik: `label` kosong tetap tersimpan kosong.',
          'label + String(i)': 'Hasilnya jadi gabungan seperti `"Fizz3"`.',
          'String(i) || label': '`String(i)` selalu truthy, jadi label tidak pernah dipakai.',
        }),
      ],
      trace: concatTrace,
    }],
    advanced: [{
      mission: 'Susun `fizzBuzz(n)` (array string untuk 1..n) dengan variabel `label`. Kelipatan 3 ditempeli `Fizz`, kelipatan 5 ditempeli `Buzz`; kalau `label` kosong, simpan angkanya sebagai string.',
      lines: codeLines(`function fizzBuzz(n) {
  const hasil = [];
  for (let i = 1; {{0}}; i++) {
    let label = {{1}};
    if ({{2}}) {
      {{3}};
    }
    {{4}} ({{5}}) {
      label += 'Buzz';
    }
    {{6}};
  }
  return hasil;
}`),
      blanks: [
        limitSlot(),
        labelInitSlot(),
        fizzSlot(),
        slot('Tambahkan `Fizz` ke `label`.', "label += 'Fizz'", {
          "label -= 'Fizz'": 'Mengurangi teks menghasilkan `NaN`.',
          "hasil.push('Fizz')": 'Kelipatan 3 menambah dua elemen: `Fizz` lalu angkanya.',
          "label === 'Fizz'": '`===` hanya membandingkan, `label` tidak berubah.',
        }),
        secondIfSlot(),
        buzzSlot(),
        slot('Simpan label, atau angkanya jika label kosong.', 'hasil.push(label || String(i))', {
          'hasil.push(label)': 'Angka biasa tersimpan sebagai teks kosong.',
          'hasil.push(label || i)': 'Itu menyimpan number, padahal diminta string.',
          'hasil.push(label && String(i))': '`&&` terbalik: `label` kosong tetap tersimpan kosong.',
        }),
      ],
      trace: concatTrace,
    }],
    challenge: [{
      mission: 'Susun `fizzBuzz(n)` (array string untuk 1..n) baris demi baris. Kelipatan 3 ditempeli `Fizz`, kelipatan 5 ditempeli `Buzz`; kalau `label` kosong, simpan angkanya sebagai string.',
      lines: codeLines(`function fizzBuzz(n) {
  {{0}};
  for (let i = 1; i <= n; i++) {
    {{1}};
    {{2}} {
      label += 'Fizz';
    }
    {{3}} {
      label += 'Buzz';
    }
    {{4}};
  }
  return hasil;
}`),
      blanks: [
        slot('Siapkan array hasil.', 'const hasil = []', {
          'const hasil = {}': '`{}` adalah object, tidak punya `push`.',
          "const hasil = ''": 'Hasilnya harus array.',
          'const hasil = [n]': 'Array jadi sudah berisi `n` sejak awal.',
        }),
        slot('Siapkan label kosong yang bisa ditempeli.', "let label = ''", {
          "const label = ''": '`const` tidak bisa ditambah dengan `+=`.',
          'let label = 0': "`0 + 'Fizz'` menghasilkan `\"0Fizz\"`.",
          'let label': "`undefined + 'Fizz'` menjadi `\"undefinedFizz\"`.",
        }),
        slot('Syarat menempelkan `Fizz`?', 'if (i % 3 === 0)', {
          'if (i % 5 === 0)': 'Cabang ini menempelkan `Fizz`, milik kelipatan 3.',
          'if (i / 3 === 0)': '`/` memberi hasil bagi, gunakan `%`.',
          'if (n % 3 === 0)': '`n` adalah batas, yang diperiksa harus `i`.',
        }),
        slot('Cek `Buzz` secara terpisah dari `Fizz`.', 'if (i % 5 === 0)', {
          'else if (i % 5 === 0)': 'Untuk kelipatan 15, `Buzz` tidak pernah ditempel.',
          'if (i % 3 === 0)': 'Itu syarat `Fizz`, bukan `Buzz`.',
          'if (n % 5 === 0)': '`n` adalah batas, yang diperiksa harus `i`.',
        }),
        slot('Simpan label, atau angkanya jika label kosong.', 'hasil.push(label || String(i))', {
          'hasil.push(label)': 'Angka biasa tersimpan sebagai teks kosong.',
          'hasil.push(label || i)': 'Itu menyimpan number, padahal diminta string.',
          'hasil.push(label && String(i))': '`&&` terbalik: `label` kosong tetap tersimpan kosong.',
        }),
      ],
      trace: concatTrace,
    }],
  },
  practice: {
    read: {
      args: [5],
      predict: {
        answer: ['1', '2', 'Fizz', '4', 'Buzz'],
        wrong: [['1', '2', 'Fizz', '4'], ['1', '2', '3', '4', '5']],
      },
      purpose: slot('`hasil` dipakai untuk menyimpan apa?', 'Semua angka dan kata yang sudah dibuat', {
        'Angka yang sedang diperiksa': 'Angka yang sedang diperiksa ada di `i`.',
        'Batas angka terakhir': 'Batas angka terakhir ada di `n`.',
      }),
      frameLines: [[2], [3, 4, 6, 8, 10, 11], [3, 4, 6, 8, 10, 11], [3, 4, 6, 7], [3, 4, 6, 8, 10, 11], [3, 4, 6, 8, 9, 14]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'if (i % 3 === 0)',
        inputs: [
          { args: [2], got: ['1', '2'], expected: ['1', '2'] },
          { args: [3], got: ['1', '2', 'FizzBuzz'], expected: ['1', '2', 'Fizz'] },
          { args: [1], got: ['1'], expected: ['1'] },
        ],
      },
      {
        tier: 'challenge',
        blank: 3,
        option: 'else if (i / 5 === 0)',
        inputs: [
          { args: [4], got: ['1', '2', 'Fizz', '4'], expected: ['1', '2', 'Fizz', '4'] },
          { args: [3], got: ['1', '2', 'Fizz'], expected: ['1', '2', 'Fizz'] },
          { args: [5], got: ['1', '2', 'Fizz', '4', '5'], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
        ],
      },
    ],
    change: [
      {
        request: '`Buzz` sekarang untuk kelipatan 4, bukan 5. `FizzBuzz` tetap untuk angka yang dapat `Fizz` dan `Buzz` sekaligus.',
        tests: [
          { args: [4], expected: ['1', '2', 'Fizz', 'Buzz'] },
          { args: [5], expected: ['1', '2', 'Fizz', 'Buzz', '5'] },
          { args: [12], expected: ['1', '2', 'Fizz', 'Buzz', '5', 'Fizz', '7', 'Buzz', 'Fizz', '10', '11', 'FizzBuzz'] },
          { args: [15], expected: ['1', '2', 'Fizz', 'Buzz', '5', 'Fizz', '7', 'Buzz', 'Fizz', '10', '11', 'FizzBuzz', '13', '14', 'Fizz'] },
        ],
        edits: [
          {
            line: 4,
            answer: 'if (i % 12 === 0) {',
            wrongHints: {
              'if (i % 7 === 0) {': '7 itu 3 + 4. Cari angka yang habis dibagi 3 dan juga 4.',
              'if (i % 4 === 0) {': 'Semua kelipatan 4, termasuk 4 sendiri, jadi `FizzBuzz`.',
            },
          },
          {
            line: 8,
            answer: '} else if (i % 4 === 0) {',
            wrongHints: {
              '} else if (i % 12 === 0) {': 'Angka 12 itu untuk `FizzBuzz`. `Buzz` saja cukup kelipatan 4.',
              '} else if (i / 4 === 0) {': '`/` memberi hasil bagi, bukan sisa bagi.',
            },
          },
        ],
        lineHints: {
          5: 'Kata yang disimpan tetap `FizzBuzz`. Yang berubah: angka mana yang mendapatkannya.',
          6: 'Aturan `Fizz` tidak berubah, tetap kelipatan 3.',
          9: 'Kata yang disimpan tetap `Buzz`. Cari baris yang menentukan kapan `Buzz` dipakai.',
        },
        missed: 'Coba hitung angka 4 dan 12. Apakah keduanya sudah mendapat kata yang benar?',
        why: 'Ada dua tempat: syarat `Buzz`, dan angka gabungannya, yang sekarang 3 × 4 = 12.',
      },
      {
        request: 'Kalau inputnya `0`, hasilnya harus array kosong.',
        tests: [
          { args: [0], expected: [] },
          { args: [1], expected: ['1'] },
          { args: [3], expected: ['1', '2', 'Fizz'] },
        ],
        edits: [],
        lineHints: {
          2: 'Array ini memang mulai kosong. Kalau perulangan tidak jalan, ia tetap kosong.',
          3: 'Untuk `0`, syarat `1 <= 0` langsung salah. Perulangannya sudah tidak jalan.',
          14: 'Array itu sudah benar untuk dikembalikan, kosong maupun berisi.',
        },
        why: 'Tidak ada yang perlu diganti. Untuk `0`, perulangan tidak jalan sama sekali, jadi yang keluar array kosong.',
      },
    ],
  },
  siblings: [
    {
      id: 'letter-grade',
      title: 'Nilai Huruf',
      fnName: 'nilaiHuruf',
      mission: 'Ubah `nilai` (0–100) menjadi huruf: `A` jika ≥ 85, `B` jika ≥ 70, `C` jika ≥ 55, `D` jika ≥ 40, selain itu `E`.',
      starterCode: 'function nilaiHuruf(nilai) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Satu nilai bisa lolos beberapa batas sekaligus, jadi urutan pengecekan menentukan hasilnya.',
        'jika nilai >= 85: A\nselain itu jika nilai >= 70: B\nselain itu jika nilai >= 55: C\nselain itu jika nilai >= 40: D\nselain itu: E',
      ],
      tests: [
        { label: 'nilai 92', args: [92], expected: 'A' },
        { label: 'nilai 63', args: [63], expected: 'C' },
        { label: 'Tepat di batas: 85', args: [85], expected: 'A', isEdgeCase: true },
        { label: 'Tepat di batas: 40', args: [40], expected: 'D', isEdgeCase: true },
        { label: 'nilai 0', args: [0], expected: 'E', isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'nilai 70', args: [70], expected: 'B' },
        { label: 'nilai 84', args: [84], expected: 'B' },
        { label: 'nilai 55', args: [55], expected: 'C' },
        { label: 'nilai 39', args: [39], expected: 'E' },
      ],
      approaches: [
        { id: 'if', label: 'Rantai kondisi', complexity: 'O(1)', pattern: /\bif\s*\(|\?/ },
        { id: 'switch', label: 'switch', complexity: 'O(1)', pattern: /\bswitch\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'if berurutan', code: "function nilaiHuruf(nilai) {\n  if (nilai >= 85) return 'A';\n  if (nilai >= 70) return 'B';\n  if (nilai >= 55) return 'C';\n  if (nilai >= 40) return 'D';\n  return 'E';\n}", expectPass: true },
      ],
    },
    {
      id: 'leap-year',
      title: 'Tahun Kabisat',
      fnName: 'kabisat',
      mission: 'Kembalikan `true` jika `tahun` kabisat: habis dibagi 4, kecuali kelipatan 100 yang tidak habis dibagi 400.',
      starterCode: 'function kabisat(tahun) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Ada aturan, pengecualian, dan pengecualian dari pengecualian. Periksa yang paling spesifik dulu.',
        'jika habis dibagi 400: true\njika habis dibagi 100: false\nkembalikan apakah habis dibagi 4',
      ],
      tests: [
        { label: '2024', args: [2024], expected: true },
        { label: '2023', args: [2023], expected: false },
        { label: 'Kelipatan 100: 1900', args: [1900], expected: false, isEdgeCase: true },
        { label: 'Kelipatan 400: 2000', args: [2000], expected: true, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '1996', args: [1996], expected: true },
        { label: '2100', args: [2100], expected: false },
        { label: '1600', args: [1600], expected: true },
      ],
      approaches: [
        { id: 'if', label: 'Rantai kondisi', complexity: 'O(1)', pattern: /\bif\s*\(/ },
        { id: 'boolean', label: 'Satu ekspresi boolean', complexity: 'O(1)', pattern: /&&|\|\|/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Urutan kondisi', code: 'function kabisat(tahun) {\n  if (tahun % 400 === 0) return true;\n  if (tahun % 100 === 0) return false;\n  return tahun % 4 === 0;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
