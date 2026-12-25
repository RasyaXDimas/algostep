import type { AlgorithmLesson, AtomicStep, TraceFrame } from '../../types/curriculum';
import { addPath, codeLines, slot } from './helpers';

const mission =
  'Kembalikan array tanpa nilai ganda, urutan kemunculan pertama dipertahankan.';
const array = [3, 1, 3, 2];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', hasil: '[]' }, array, note: 'Input `[3, 1, 3, 2]`, penampung masih kosong.' },
  { stepLabel: 'x = 3', variables: { x: 3, hasil: '[3]' }, array, pointers: { x: 0 }, note: '`3` belum ada, simpan.' },
  { stepLabel: 'x = 1', variables: { x: 1, hasil: '[3,1]' }, array, pointers: { x: 1 }, note: '`1` belum ada, simpan.' },
  { stepLabel: 'x = 3', variables: { x: 3, hasil: '[3,1]' }, array, pointers: { x: 2 }, note: '`3` sudah ada, lewati.' },
  { stepLabel: 'x = 2', variables: { x: 2, hasil: '[3,1,2]' }, array, pointers: { x: 3 }, note: '`2` belum ada, simpan.' },
  { stepLabel: 'Selesai', variables: { x: 2, hasil: '[3,1,2]' }, array, note: 'Urutan kemunculan pertama tetap terjaga.' },
];

// Variant: `while` with an index and `indexOf`.
const indexTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: 0, hasil: '[]' }, array, pointers: { i: 0 }, note: 'Input `[3, 1, 3, 2]`, `i` mulai dari indeks pertama.' },
  { stepLabel: 'Putaran 1', variables: { i: 1, hasil: '[3]' }, array, pointers: { i: 1 }, note: '`hasil.indexOf(3)` bernilai `-1`, simpan `3`.' },
  { stepLabel: 'Putaran 2', variables: { i: 2, hasil: '[3,1]' }, array, pointers: { i: 2 }, note: '`hasil.indexOf(1)` bernilai `-1`, simpan `1`.' },
  { stepLabel: 'Putaran 3', variables: { i: 3, hasil: '[3,1]' }, array, pointers: { i: 3 }, note: '`hasil.indexOf(3)` bernilai `0`, `3` dilewati.' },
  { stepLabel: 'Putaran 4', variables: { i: 4, hasil: '[3,1,2]' }, array, note: '`hasil.indexOf(2)` bernilai `-1`, simpan `2`.' },
  { stepLabel: 'Selesai', variables: { i: 4, hasil: '[3,1,2]' }, array, note: '`i < arr.length` salah, `hasil` dikembalikan.' },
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
const dot: Link = ['Akses method array itu.', '.', { '[': 'Method diakses dengan titik.', '=': 'Jangan menimpa array.' }];

const steps = chain([
  ['Deklarasikan penampung hasil. Referensinya tidak akan diganti.', 'const', { var: '`var` bercakupan fungsi, hindari.', function: 'Yang dibuat variabel, bukan fungsi.' }],
  ['Nama penampung nilai unik.', 'hasil', { arr: '`arr` sudah dipakai sebagai parameter.', x: 'Satu huruf tidak menjelaskan bahwa isinya kumpulan nilai unik.' }],
  ['Beri nilai awal.', '=', { '===': '`===` membandingkan, bukan mengisi nilai.', '+=': 'Variabel baru belum punya nilai.' }],
  ['Nilai awal: array kosong.', '[]', { '{}': '`{}` adalah object, tidak punya `push`.', arr: 'Itu hanya referensi ke input, duplikatnya ikut.' }],
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', '{': 'Tidak ada blok yang dibuka.' }, NL],
  ['Telusuri semua elemen input.', 'for', { if: '`if` hanya jalan sekali.', while: '`while` tidak punya bentuk `of`.' }],
  openParen,
  ['Elemen tiap putaran tidak diisi ulang. Keyword apa?', 'const', { var: '`var` bocor keluar loop.', function: 'Yang dibuat variabel.' }],
  ['Nama variabel untuk tiap elemen.', 'x', { arr: '`arr` adalah array-nya.', hasil: '`hasil` adalah penampung.' }],
  ['Keyword untuk mengambil nilai tiap elemen.', 'of', { in: '`for...in` memberi key string, bukan nilai.', '=': 'Tidak ada assignment manual di bentuk loop ini.' }],
  ['Sumber elemen yang ditelusuri.', 'arr', { hasil: '`hasil` masih kosong.', x: '`x` adalah elemennya.' }],
  closeParen,
  openBlock,
  ['Periksa sekali apakah elemen perlu disimpan.', 'if', { while: 'Cukup cek sekali per elemen.', else: 'Belum ada `if` sebelumnya.' }],
  openParen,
  ['Syaratnya "BELUM ada". Mulai dengan operator negasi.', '!', { '-': '`-` adalah minus, bukan negasi boolean.', x: 'Cek keanggotaan dimulai dari penampung, dibalik dulu.' }],
  ['Di mana kita mencari?', 'hasil', { arr: '`arr` pasti berisi `x`, jadi selalu ditemukan.', x: '`x` yang dicari, bukan tempatnya.' }],
  dot,
  ['Method cek keanggotaan yang bernilai boolean.', 'includes', { has: '`has` milik `Set`, bukan array.', find: '`find` butuh fungsi sebagai argumen.' }],
  openParen,
  ['Nilai yang dicari.', 'x', { arr: 'Cari satu elemen, bukan seluruh array.', hasil: 'Cari elemen saat ini.' }],
  closeParen,
  closeParen,
  openBlock,
  ['Array mana yang diisi?', 'hasil', { arr: 'Array input tidak diubah.', x: '`x` adalah elemen.' }],
  dot,
  ['Method untuk menambah di akhir array.', 'push', { pop: '`pop` membuang elemen terakhir.', unshift: '`unshift` menambah di depan, urutan jadi terbalik.' }],
  openParen,
  ['Nilai yang disimpan.', 'x', { arr: 'Simpan satu elemen saja.', hasil: 'Array tidak dimasukkan ke dirinya sendiri.' }],
  closeParen,
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', ')': 'Tidak ada kurung yang perlu ditutup.' }, DEDENT],
  ['Tutup blok terdalam.', '}', { ')': 'Blok ditutup dengan kurung kurawal.', ']': 'Blok ditutup dengan kurung kurawal.' }, DEDENT],
  ['Apa lagi yang masih terbuka?', '}', { ')': 'Badan loop ditutup dengan kurung kurawal.', ']': 'Badan loop ditutup dengan kurung kurawal.' }, NL],
  ['Serahkan hasil ke pemanggil.', 'return', { 'console.log': 'Pemanggil akan menerima `undefined`.', let: 'Tidak perlu variabel baru.' }],
  ['Nilai yang diserahkan.', 'hasil', { arr: '`arr` masih berisi duplikat.', x: '`x` hanya elemen.' }],
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', ')': 'Tidak ada kurung yang perlu ditutup.' }],
]);

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const initSlot = () => slot('Nilai awal penampung?', '[]', {
  '{}': '`{}` adalah object, tidak punya `push`.',
  arr: 'Itu referensi ke input, duplikatnya ikut terbawa.',
  "''": 'String tidak punya `push`.',
});
const ofSlot = () => slot('Keyword untuk mengambil nilai tiap elemen?', 'of', {
  in: '`for...in` memberi key string, bukan nilai.',
  from: '`from` dipakai pada `import`, bukan loop.',
  '=': 'Itu mengisi nilai, bukan menelusuri array.',
});
const seenSlot = () => slot('Kapan elemen perlu disimpan?', '!hasil.includes(x)', {
  'hasil.includes(x)': 'Terbalik: ini hanya menyimpan yang sudah ada.',
  '!arr.includes(x)': '`x` berasal dari `arr`, jadi selalu ditemukan.',
  '!hasil.includes(arr)': 'Yang dicari seluruh array, jadi elemen ganda tetap masuk.',
});
const whileSlot = () => slot('Keyword perulangan?', 'while', {
  if: '`if` hanya memeriksa satu elemen.',
  for: 'Header `for` butuh tiga bagian yang dipisah titik koma.',
  switch: '`switch` memilih kasus, tidak mengulang.',
});
const boundSlot = () => slot('Lanjut selama indeks masih di dalam array. Syaratnya?', 'i < arr.length', {
  'i <= arr.length': 'Off-by-one: `arr[arr.length]` bernilai `undefined` dan ikut tersimpan.',
  'i < hasil.length': '`hasil` masih kosong, loop tidak pernah jalan.',
  'i < arr.length - 1': 'Elemen terakhir tidak pernah diperiksa.',
});
const nextSlot = () => slot('Pindah ke elemen berikutnya.', 'i++', {
  'i--': '`i` menjadi negatif, tidak pernah mencapai `arr.length`, loop tidak berhenti.',
  'i = 1': '`i` macet di `1`, loop tidak berhenti.',
  'i + 1': 'Hasilnya tidak disimpan, `i` tidak pernah berubah.',
});

const lesson: AlgorithmLesson = {
  id: 'remove-duplicates',
  fnName: 'hapusDuplikat',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function hapusDuplikat(arr) {
  const hasil = {{0}};
  for (const x of arr) {
    if (!hasil.includes({{1}})) {
      hasil.push(x);
    }
  }
  return {{2}};
}`),
      blanks: [
        slot('Nilai awal penampung?', '[]', {
          '{}': '`{}` adalah object, tidak punya `push`.',
          arr: 'Itu referensi ke input, duplikatnya ikut terbawa.',
        }),
        slot('Nilai apa yang dicek keberadaannya?', 'x', {
          arr: 'Cek satu elemen, bukan seluruh array.',
          hasil: 'Yang dicari elemen saat ini.',
        }),
        slot('Apa yang dikembalikan?', 'hasil', {
          arr: '`arr` masih berisi duplikat.',
          x: '`x` hanya hidup di dalam loop.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`function hapusDuplikat(arr) {
  const hasil = {{0}};
  for (const x {{1}} arr) {
    if ({{2}}) {
      hasil.{{3}}({{4}});
    }
  }
  return hasil;
}`),
      blanks: [
        initSlot(),
        ofSlot(),
        seenSlot(),
        slot('Method untuk menambah di akhir array?', 'push', {
          pop: '`pop` membuang elemen terakhir.',
          unshift: '`unshift` menambah di depan, urutan jadi terbalik.',
          concat: '`concat` membuat array baru, `hasil` tidak berubah.',
        }),
        slot('Apa yang disimpan?', 'x', {
          arr: 'Simpan satu elemen saja.',
          hasil: 'Array tidak dimasukkan ke dirinya sendiri.',
          'hasil.length': 'Itu jumlah isi `hasil`, bukan nilai elemen.',
        }),
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`function hapusDuplikat(arr) {
  const hasil = {{0}};
  {{1}} (const x {{2}} {{3}}) {
    if ({{4}}) {
      {{5}};
    }
  }
  {{6}};
}`),
      blanks: [
        initSlot(),
        slot('Keyword perulangan?', 'for', {
          while: 'Bentuk `of` hanya dimiliki `for`.',
          if: '`if` bukan perulangan.',
          switch: '`switch` memilih kasus, tidak mengulang.',
        }),
        ofSlot(),
        slot('Array yang ditelusuri?', 'arr', {
          hasil: '`hasil` masih kosong.',
          x: '`x` adalah elemennya.',
          'arr.length': 'Angka tidak bisa ditelusuri dengan `of`.',
        }),
        seenSlot(),
        slot('Simpan elemen baru.', 'hasil.push(x)', {
          'arr.push(x)': 'Yang diubah input, `hasil` tetap kosong.',
          'hasil.push(arr)': 'Simpan elemen, bukan seluruh array.',
          'hasil = x': '`const` tidak bisa diisi ulang.',
        }),
        slot('Statement penutup fungsi?', 'return hasil', {
          'return arr': '`arr` masih berisi duplikat.',
          'return x': '`x` hanya hidup di dalam loop.',
          'return hasil.length': 'Yang diminta array, bukan jumlahnya.',
        }),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`function hapusDuplikat(arr) {
  {{0}};
  {{1}} {
    {{2}} {
      {{3}};
    }
  }
  {{4}};
}`),
      blanks: [
        slot('Siapkan penampung nilai unik.', 'const hasil = []', {
          'const hasil = {}': '`{}` adalah object, tidak punya `push`.',
          'const hasil = arr': 'Itu referensi ke input, duplikatnya ikut terbawa.',
          "const hasil = ''": 'String tidak punya `push`.',
        }),
        slot('Telusuri semua nilai.', 'for (const x of arr)', {
          'for (const x in arr)': '`for...in` memberi key string, bukan nilai.',
          'for (const x of arr.slice(1))': 'Isi pertama terlewat.',
          'for (const arr of x)': 'Terbalik: `x` elemennya, `arr` sumbernya.',
        }),
        slot('Syarat untuk menyimpan?', 'if (!hasil.includes(x))', {
          'if (hasil.includes(x))': 'Terbalik: ini hanya menyimpan yang sudah ada.',
          'if (!arr.includes(x))': '`x` berasal dari `arr`, jadi selalu ditemukan.',
          'if (!hasil.includes(arr))': 'Yang dicari seluruh array, jadi elemen ganda tetap masuk.',
        }),
        slot('Simpan elemen baru.', 'hasil.push(x)', {
          'arr.push(x)': 'Yang diubah input, `hasil` tetap kosong.',
          'hasil.push(arr)': 'Simpan elemen, bukan seluruh array.',
          'hasil = x': '`const` tidak bisa diisi ulang.',
        }),
        slot('Serahkan hasil.', 'return hasil', {
          'return arr': '`arr` masih berisi duplikat.',
          'return hasil.length': 'Yang diminta array, bukan jumlahnya.',
          'return x': '`x` hanya hidup di dalam loop.',
        }),
      ],
      trace,
    },
    prehard: {
      mission: 'Kosong total! Susun `hapusDuplikat(arr)` token demi token.',
      headerLine: 'function hapusDuplikat(arr) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        steps,
        's6',
        {
          forof: 'Kali ini ambil nilainya langsung satu per satu, tanpa nomor posisi. Mulai dengan apa?',
          while: 'Kali ini telusuri memakai nomor posisi yang kamu atur sendiri. Mulai dengan apa?',
        },
        'let',
        { if: '`if` hanya jalan sekali.', while: '`while` butuh posisi yang sudah disiapkan, padahal belum ada.' },
        [
          ['i', 'Nama untuk nomor posisi.', { arr: '`arr` sudah dipakai sebagai parameter.', hasil: '`hasil` adalah penampung.', '0': 'Angka bukan nama variabel.' }],
          ['=', 'Beri nilai awal.', { '===': '`===` membandingkan, bukan mengisi nilai.', '+=': 'Variabel baru belum punya nilai.', '<': 'Ini bukan kondisi.' }],
          ['0', 'Posisi elemen paling pertama.', { '1': 'Elemen pertama terlewat.', '-1': '`-1` bukan posisi yang ada di array.', arr: 'Itu array, bukan posisi.' }],
          ';',
          ['while', 'Ulangi selama posisinya masih di dalam array. Keyword?', { if: '`if` hanya jalan sekali.', for: '`for` dipakai kalau penghitungnya dibuat di header. Di sini sudah dibuat.', return: 'Belum ada yang diperiksa.' }],
          '(',
          ['i', 'Apa yang diuji oleh syaratnya?', { arr: 'Syarat loop menguji posisi.', hasil: 'Syarat loop menguji posisi.', '0': 'Angka tetap tidak pernah berubah.' }],
          ['<', 'Lanjut selama posisi masih di dalam array.', { '<=': 'Satu posisi di luar array ikut terbaca.', '>': 'Syarat langsung salah, loop tidak jalan.', '===': 'Loop hanya jalan jika array kosong.' }],
          ['arr', 'Batas diambil dari mana?', { hasil: '`hasil` masih kosong saat loop mulai.', i: 'Posisi tidak bisa menjadi batasnya sendiri.', '0': 'Dengan batas `0` loop tidak jalan.' }],
          '.',
          ['length', 'Properti jumlah elemen.', { size: '`size` milik `Set`/`Map`, bukan array.', count: 'Array tidak punya properti `count`.', push: '`push` menambah elemen.' }],
          ')', '{',
          ['if', 'Periksa sekali apakah elemen perlu disimpan.', { for: 'Tidak perlu loop kedua.', else: 'Belum ada `if` sebelumnya.', return: 'Periksa dulu.' }],
          '(',
          ['hasil', 'Di mana kita mencari?', { arr: '`arr` pasti berisi elemennya sendiri.', i: '`i` hanya angka posisi.', length: '`length` bukan variabel di sini.' }],
          '.',
          ['indexOf', 'Method yang memberi posisi sebuah nilai.', { push: '`push` menambah, bukan mencari.', find: '`find` butuh fungsi sebagai argumen.', has: '`has` milik `Set`, bukan array.' }],
          '(',
          ['arr', 'Elemen yang sedang dicek diambil dari mana?', { hasil: '`hasil` hanya berisi yang sudah disimpan.', i: '`i` hanya angka posisi.', '0': 'Angka bukan sumber elemen.' }],
          '[',
          ['i', 'Posisi mana?', { '0': 'Itu selalu elemen pertama.', hasil: '`hasil` bukan angka posisi.', length: '`length` bukan variabel di sini.' }],
          ']',
          ')',
          ['===', 'Harus tepat sama dengan penanda "tidak ada".', { '!==': 'Terbalik: yang sudah ada malah disimpan lagi.', '=': '`=` mengisi nilai, bukan membandingkan.', '>': 'Posisi tidak pernah lebih besar dari penanda itu saat nilainya belum ada.' }],
          ['-1', 'Hasil pencarian saat nilainya belum ada?', { '0': '`0` berarti ditemukan di posisi pertama.', '1': '`1` berarti ditemukan di posisi kedua.', false: 'Method itu memberi angka, bukan boolean.' }],
          ')', '{',
          ['hasil', 'Array mana yang diisi?', { arr: 'Array input tidak diubah.', i: '`i` hanya angka posisi.', length: '`length` bukan variabel di sini.' }],
          '.',
          ['push', 'Method untuk menambah di akhir array.', { pop: '`pop` membuang elemen terakhir.', unshift: '`unshift` menambah di depan, urutan jadi terbalik.', indexOf: '`indexOf` hanya mencari.' }],
          '(',
          ['arr', 'Elemen yang sedang dicek diambil dari mana?', { hasil: '`hasil` hanya berisi yang sudah disimpan.', i: '`i` hanya angka posisi.', '0': 'Angka bukan sumber elemen.' }],
          '[',
          ['i', 'Posisi mana?', { '0': 'Itu selalu elemen pertama.', hasil: '`hasil` bukan angka posisi.', length: '`length` bukan variabel di sini.' }],
          ']',
          ')', ';', '}',
          ['i', 'Lanjut ke elemen berikutnya. Variabel mana?', { arr: 'Array tidak diubah.', hasil: '`hasil` tidak digeser.', '0': 'Angka tetap tidak bisa diubah.' }],
          ['++', 'Maju satu posisi.', { '--': 'Posisi jadi negatif, loop tidak berhenti.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '+': '`+` saja tidak menyimpan nilai baru.' }],
          ';', '}',
          ['return', 'Serahkan hasil ke pemanggil.', { 'console.log': 'Pemanggil akan menerima `undefined`.', let: 'Tidak perlu variabel baru.', break: 'Sudah di luar loop.' }],
          ['hasil', 'Nilai yang diserahkan.', { arr: '`arr` masih berisi duplikat.', i: '`i` hanya angka posisi.', length: '`length` bukan variabel di sini.' }],
          ';',
        ],
      ),
      // No `let`, `indexOf`, `new`, `Set`, `hasil`, `return`: each could be a fair alternative at some step.
      pool: [
        'switch', 'break', 'continue', ':', '=>', 'size', 'count', 'add', 'null', 'undefined',
        '>', '!==', '*', '/', '+', 'concat',
      ],
      traceByBranch: { forof: trace, while: indexTrace },
    },
    hard: {
      mission: 'Tulis `hapusDuplikat(arr)` secara bebas. Kembalikan array tanpa nilai ganda dengan urutan kemunculan pertama.',
      starterCode: 'function hapusDuplikat(arr) {\n  // Tulis algoritma versimu sendiri di sini\n  \n}',
      hints: [
        'Sebuah nilai hanya disimpan saat pertama kali terlihat.',
        'hasil = kosong\nuntuk tiap elemen:\n  jika belum ada di hasil: tambahkan\nkembalikan hasil',
      ],
      tests: [
        { label: '[1, 2, 2, 3, 1]', args: [[1, 2, 2, 3, 1]], expected: [1, 2, 3] },
        { label: 'Urutan dijaga: [3, 1, 3, 2, 1]', args: [[3, 1, 3, 2, 1]], expected: [3, 1, 2] },
        { label: 'Teks: ["b", "a", "b"]', args: [['b', 'a', 'b']], expected: ['b', 'a'] },
        { label: 'Array kosong: []', args: [[]], expected: [], isEdgeCase: true },
        { label: 'Satu elemen: [5]', args: [[5]], expected: [5], isEdgeCase: true },
        { label: 'Sama semua: [7, 7, 7]', args: [[7, 7, 7]], expected: [7], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[0, -1, 0, 4, -1]', args: [[0, -1, 0, 4, -1]], expected: [0, -1, 4] },
        { label: '[9, 8, 7, 9, 6]', args: [[9, 8, 7, 9, 6]], expected: [9, 8, 7, 6] },
        { label: '["x", "y", "x", "z"]', args: [['x', 'y', 'x', 'z']], expected: ['x', 'y', 'z'] },
      ],
      approaches: [
        { id: 'set', label: 'Set', complexity: 'O(n)', pattern: /new\s+Set\b/ },
        { id: 'lookup', label: 'Catatan object/Map', complexity: 'O(n)', pattern: /new\s+Map\b|=\s*\{\s*\}|Object\.create/ },
        { id: 'filter', label: 'Array.filter', complexity: 'O(n²)', pattern: /\.filter\s*\(/ },
        { id: 'for-of', label: 'for...of + includes', complexity: 'O(n²)', pattern: /\bfor\s*\(\s*(const|let|var)\s+\w+\s+of\b/ },
        { id: 'for', label: 'for loop', complexity: 'O(n²)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n²)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        noVar,
        { id: 'no-sort', pattern: /\.sort\s*\(/, message: '`sort` merusak urutan kemunculan pertama.', severity: 'bug' },
      ],
      samples: [
        { name: 'Set', code: 'function hapusDuplikat(arr) {\n  return [...new Set(arr)];\n}', expectPass: true },
        { name: 'for + includes', code: 'function hapusDuplikat(arr) {\n  const hasil = [];\n  for (let i = 0; i < arr.length; i++) {\n    if (!hasil.includes(arr[i])) {\n      hasil.push(arr[i]);\n    }\n  }\n  return hasil;\n}', expectPass: true },
        { name: 'filter', code: 'function hapusDuplikat(arr) {\n  return arr.filter((x, i) => arr.indexOf(x) === i);\n}', expectPass: true },
        { name: 'Demo Bug (hanya cek tetangga)', code: 'function hapusDuplikat(arr) {\n  return arr.filter((x, i) => x !== arr[i - 1]);\n}', expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function hapusDuplikat(arr) {
  const hasil = [];
  let i = 0;
  {{0}} ({{1}}) {
    if (hasil.indexOf(arr[i]) === {{2}}) {
      hasil.push({{3}});
    }
    {{4}};
  }
  return hasil;
}`),
      blanks: [
        whileSlot(),
        boundSlot(),
        slot('Nilai `indexOf` saat elemen tidak ditemukan?', '-1', {
          '0': '`0` berarti ditemukan di posisi pertama.',
          false: '`indexOf` mengembalikan angka, `===` dengan `false` selalu salah.',
          '1': '`1` berarti ditemukan di posisi kedua.',
        }),
        slot('Apa yang disimpan?', 'arr[i]', {
          i: '`i` hanya posisi, bukan nilainya.',
          arr: 'Simpan satu elemen saja.',
          'hasil[i]': 'Mengambil dari `hasil`, bukan dari input.',
        }),
        nextSlot(),
      ],
      trace: indexTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function hapusDuplikat(arr) {
  const hasil = {{0}};
  let i = 0;
  {{1}} ({{2}}) {
    if ({{3}}) {
      {{4}};
    }
    {{5}};
  }
  {{6}};
}`),
      blanks: [
        initSlot(),
        whileSlot(),
        boundSlot(),
        slot('Kapan `arr[i]` belum ada di penampung?', 'hasil.indexOf(arr[i]) === -1', {
          'hasil.indexOf(arr[i]) !== -1': 'Terbalik: ini hanya menyimpan yang sudah ada.',
          'arr.indexOf(arr[i]) === -1': '`arr[i]` berasal dari `arr`, jadi selalu ditemukan.',
          'hasil.indexOf(i) === -1': 'Yang dicari posisi `i`, padahal isi `hasil` adalah nilai.',
        }),
        slot('Simpan elemen baru.', 'hasil.push(arr[i])', {
          'hasil.push(i)': '`i` hanya posisi, bukan nilainya.',
          'arr.push(arr[i])': 'Yang diubah input, `hasil` tetap kosong.',
          'hasil.push(arr)': 'Simpan elemen, bukan seluruh array.',
        }),
        nextSlot(),
        slot('Statement penutup fungsi?', 'return hasil', {
          'return arr': '`arr` masih berisi duplikat.',
          'return i': '`i` hanya angka indeks.',
          'return hasil.length': 'Yang diminta array, bukan jumlahnya.',
        }),
      ],
      trace: indexTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function hapusDuplikat(arr) {
  {{0}};
  let i = 0;
  {{1}} {
    {{2}} {
      {{3}};
    }
    {{4}};
  }
  {{5}};
}`),
      blanks: [
        slot('Siapkan penampung nilai unik.', 'const hasil = []', {
          'const hasil = {}': '`{}` adalah object, tidak punya `push`.',
          'const hasil = arr': 'Itu referensi ke input, duplikatnya ikut terbawa.',
          "const hasil = ''": 'String tidak punya `push`.',
        }),
        slot('Telusuri semua indeks.', 'while (i < arr.length)', {
          'while (i <= arr.length)': 'Off-by-one: `undefined` ikut tersimpan.',
          'if (i < arr.length)': '`if` hanya memeriksa satu elemen.',
          'while (i < hasil.length)': '`hasil` masih kosong, loop tidak pernah jalan.',
        }),
        slot('Syarat untuk menyimpan?', 'if (hasil.indexOf(arr[i]) === -1)', {
          'if (hasil.indexOf(arr[i]) !== -1)': 'Terbalik: ini hanya menyimpan yang sudah ada.',
          'if (arr.indexOf(arr[i]) === -1)': '`arr[i]` berasal dari `arr`, jadi selalu ditemukan.',
          'if (hasil.indexOf(i) === -1)': 'Yang dicari posisi `i`, padahal isi `hasil` adalah nilai.',
        }),
        slot('Simpan elemen baru.', 'hasil.push(arr[i])', {
          'hasil.push(i)': '`i` hanya posisi, bukan nilainya.',
          'arr.push(arr[i])': 'Yang diubah input, `hasil` tetap kosong.',
          'hasil.push(arr)': 'Simpan elemen, bukan seluruh array.',
        }),
        nextSlot(),
        slot('Serahkan hasil.', 'return hasil', {
          'return arr': '`arr` masih berisi duplikat.',
          'return hasil.length': 'Yang diminta array, bukan jumlahnya.',
          'return i': '`i` hanya angka indeks.',
        }),
      ],
      trace: indexTrace,
    }],
  },
  practice: {
    read: {
      args: [[3, 1, 3, 2]],
      predict: { answer: [3, 1, 2], wrong: [[3, 1, 3, 2], [1, 2]] },
      purpose: slot('`hasil` dipakai untuk menyimpan apa?', 'Tiap nilai yang berbeda, masing-masing sekali', {
        'Semua nilai yang sudah dibaca': 'Nilai yang sudah ada dilewati, jadi tidak semuanya masuk.',
        'Hanya nilai yang muncul lebih dari sekali': '`1` hanya muncul sekali, tapi tetap masuk `hasil`.',
      }),
      frameLines: [[2], [3, 4, 5], [3, 4, 5], [3, 4], [3, 4, 5], [8]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'for (const x of arr.slice(1))',
        inputs: [
          { args: [[3, 3, 1]], got: [3, 1], expected: [3, 1] },
          { args: [[1, 2, 2]], got: [2], expected: [1, 2] },
          { args: [[5, 5]], got: [5], expected: [5] },
        ],
      },
      {
        tier: 'challenge',
        blank: 4,
        option: 'return arr',
        inputs: [
          { args: [[5, 6, 7]], got: [5, 6, 7], expected: [5, 6, 7] },
          { args: [[1, -1]], got: [1, -1], expected: [1, -1] },
          { args: [[8, 9, 8]], got: [8, 9, 8], expected: [8, 9] },
        ],
      },
    ],
    change: [
      {
        request: 'Sekarang yang dibuang hanya kembar yang bersebelahan. Contoh: `[1, 1, 2, 1]` → `[1, 2, 1]`.',
        tests: [
          { args: [[1, 1, 2, 1]], expected: [1, 2, 1] },
          { args: [[3, 1, 3]], expected: [3, 1, 3] },
          { args: [[0, 0, 0]], expected: [0] },
          { args: [[]], expected: [] },
        ],
        edits: [
          {
            line: 4,
            answer: 'if (hasil[hasil.length - 1] !== x) {',
            wrongHints: {
              'if (hasil[0] !== x) {': 'Yang dibandingkan isi pertama `hasil`, bukan yang terakhir disimpan.',
              'if (hasil[hasil.length] !== x) {': 'Posisi itu selalu kosong, jadi semua nilai disimpan.',
            },
          },
        ],
        lineHints: {
          1: 'Masukannya tetap satu array.',
          2: 'Penampungnya tetap mulai kosong.',
        },
        alsoOk: {
          3: 'Bisa juga di sini, tapi syaratnya harus ikut diganti. Ada cara satu baris.',
          5: 'Ikut diganti kalau perulangannya memakai nomor posisi. Tapi ada cara satu baris.',
          8: 'Bisa juga di sini dengan `filter`, tapi perulangannya jadi tidak terpakai.',
        },
        missed: 'Coba `[1, 1, 2, 1]`. Angka `1` yang di ujung harus tetap ada.',
        why: 'Cukup bandingkan dengan yang terakhir disimpan, bukan dengan seluruh isi `hasil`.',
      },
      {
        request: 'Dari nilai yang kembar, yang disimpan sekarang yang paling akhir. Contoh: `[3, 1, 3, 2]` → `[1, 3, 2]`.',
        tests: [
          { args: [[3, 1, 3, 2]], expected: [1, 3, 2] },
          { args: [[1, 2, 1]], expected: [2, 1] },
          { args: [[4, 7]], expected: [4, 7] },
          { args: [[5, 5]], expected: [5] },
        ],
        edits: [
          {
            line: 3,
            answer: 'for (const x of [...arr].reverse()) {',
            wrongHints: {
              'for (const x of [...arr].sort()) {': 'Nilainya diurutkan dulu, urutan aslinya hilang.',
              'for (const x of arr.slice(1)) {': 'Isi pertama dilewati, dan bacanya tetap dari depan.',
            },
          },
          {
            line: 5,
            answer: 'hasil.unshift(x);',
            wrongHints: {
              'hasil.unshift(arr);': 'Yang disisipkan seluruh array, bukan satu nilai.',
              'hasil.shift(x);': '`shift` membuang isi pertama, tidak menambah apa pun.',
            },
          },
        ],
        lineHints: {
          1: 'Masukannya tetap satu array.',
          2: 'Penampungnya tetap mulai kosong.',
        },
        alsoOk: {
          4: 'Bisa juga di sini: simpan `x` kalau tidak muncul lagi. Tapi perlu nomor posisi.',
          8: 'Bisa juga di sini, dengan membalik hasilnya atau memakai `lastIndexOf`.',
        },
        missed: 'Coba `[3, 1, 3, 2]`. Hasilnya harus `[1, 3, 2]`, urutannya juga.',
        why: 'Dibaca dari belakang, yang ditemukan lebih dulu adalah yang paling akhir. `unshift` menaruhnya di depan supaya urutannya tidak terbalik.',
      },
    ],
  },
  siblings: [
    {
      id: 'intersection',
      title: 'Irisan Dua Array',
      fnName: 'irisan',
      leetcode: { number: 349, slug: 'intersection-of-two-arrays' },
      mission: 'Kembalikan nilai yang ada di `a` dan juga di `b`, tanpa nilai ganda, urut sesuai kemunculan pertamanya di `a`.',
      starterCode: 'function irisan(a, b) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Ada dua pertanyaan keanggotaan untuk tiap nilai `a`: ada di `b`? Sudah tersimpan?',
        'hasil = kosong\nuntuk tiap x di a:\n  jika x ada di b dan belum ada di hasil: tambahkan x\nkembalikan hasil',
      ],
      tests: [
        { label: '[5, 2, 8, 2] dan [2, 5]', args: [[5, 2, 8, 2], [2, 5]], expected: [5, 2] },
        { label: '[1, 2, 3] dan [3, 4]', args: [[1, 2, 3], [3, 4]], expected: [3] },
        { label: 'Tidak ada yang sama', args: [[1], [2]], expected: [], isEdgeCase: true },
        { label: 'Array kosong', args: [[], [1, 2]], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[7, 7, 7] dan [7, 7]', args: [[7, 7, 7], [7, 7]], expected: [7] },
        { label: '[0, -3, 6, 9] dan [9, 0, 1]', args: [[0, -3, 6, 9], [9, 0, 1]], expected: [0, 9] },
      ],
      approaches: [
        { id: 'set', label: 'Set', complexity: 'O(n + m)', pattern: /new\s+Set\b/ },
        { id: 'scan', label: 'includes / indexOf', complexity: 'O(n × m)', pattern: /\.(includes|indexOf)\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n × m)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'includes', code: 'function irisan(a, b) {\n  const hasil = [];\n  for (const x of a) {\n    if (b.includes(x) && !hasil.includes(x)) hasil.push(x);\n  }\n  return hasil;\n}', expectPass: true },
      ],
    },
    {
      id: 'sum-of-unique',
      title: 'Jumlah Angka Tunggal',
      fnName: 'jumlahTunggal',
      leetcode: { number: 1748, slug: 'sum-of-unique-elements' },
      mission: 'Jumlahkan hanya angka yang muncul tepat satu kali di `arr`. Jika tidak ada, hasilnya `0`.',
      starterCode: 'function jumlahTunggal(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Kali ini tidak cukup tahu "sudah pernah ada": angka yang kembar harus dibuang sama sekali.',
        'total = 0\nuntuk tiap x di arr:\n  jika posisi pertama x sama dengan posisi terakhirnya: total += x\nkembalikan total',
      ],
      tests: [
        { label: '[4, 6, 4, 9]', args: [[4, 6, 4, 9]], expected: 15 },
        { label: '[2, 3, 5]', args: [[2, 3, 5]], expected: 10 },
        { label: 'Semua kembar: [8, 8, 8]', args: [[8, 8, 8]], expected: 0, isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[1, 2, 1, 2, 7]', args: [[1, 2, 1, 2, 7]], expected: 7 },
        { label: '[-5, 3, 3, 10]', args: [[-5, 3, 3, 10]], expected: 5 },
      ],
      approaches: [
        { id: 'map', label: 'Hitung frekuensi', complexity: 'O(n)', pattern: /new\s+Map\b|\{\s*\}/ },
        { id: 'index', label: 'indexOf + lastIndexOf', complexity: 'O(n²)', pattern: /\.lastIndexOf\s*\(/ },
        { id: 'scan', label: 'Hitung ulang tiap angka', complexity: 'O(n²)', pattern: /\.filter\s*\(|\bfor\b[\s\S]*\bfor\b/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'indexOf', code: 'function jumlahTunggal(arr) {\n  let total = 0;\n  for (const x of arr) {\n    if (arr.indexOf(x) === arr.lastIndexOf(x)) total += x;\n  }\n  return total;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
