import type { AlgorithmLesson, AtomicStep, TraceFrame } from '../../types/curriculum';
import { addPath, codeLines, slot } from './helpers';

const mission = 'Kembalikan posisi pertama `target` di `arr`, atau `-1` jika tidak ada.';
const array = [9, 4, 7, 2, 6];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { target: 2, i: '-', 'arr[i]': '-' }, array, note: 'Cari `2` di `[9, 4, 7, 2, 6]`.' },
  { stepLabel: 'i = 0', variables: { target: 2, i: 0, 'arr[i]': 9 }, array, pointers: { i: 0 }, note: '`9` bukan target.' },
  { stepLabel: 'i = 1', variables: { target: 2, i: 1, 'arr[i]': 4 }, array, pointers: { i: 1 }, note: '`4` bukan target.' },
  { stepLabel: 'i = 2', variables: { target: 2, i: 2, 'arr[i]': 7 }, array, pointers: { i: 2 }, note: '`7` bukan target.' },
  { stepLabel: 'i = 3', variables: { target: 2, i: 3, 'arr[i]': 2 }, array, pointers: { i: 3 }, note: '`arr[3] === target` benar, fungsi langsung mengembalikan `3`. `6` tidak diperiksa.' },
];

const posisiTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { target: 2, i: '-', 'arr[i]': '-', posisi: -1 }, array, note: 'Cari `2`. `posisi` dimulai dari `-1`: belum ketemu.' },
  { stepLabel: 'i = 0', variables: { target: 2, i: 0, 'arr[i]': 9, posisi: -1 }, array, pointers: { i: 0 }, note: '`9` bukan target.' },
  { stepLabel: 'i = 1', variables: { target: 2, i: 1, 'arr[i]': 4, posisi: -1 }, array, pointers: { i: 1 }, note: '`4` bukan target.' },
  { stepLabel: 'i = 2', variables: { target: 2, i: 2, 'arr[i]': 7, posisi: -1 }, array, pointers: { i: 2 }, note: '`7` bukan target.' },
  { stepLabel: 'i = 3', variables: { target: 2, i: 3, 'arr[i]': 2, posisi: 3 }, array, pointers: { i: 3 }, note: 'Cocok: simpan posisi lalu `break`.' },
];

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
  a1: step('Telusuri array dengan loop yang header-nya sekaligus mengatur posisi.', { for: 'f1' }, {
    if: '`if` cuma mengecek satu kali.',
    while: 'Header `while` hanya berisi kondisi; posisinya harus kamu atur sendiri.',
  }, { branchOn: { for: 'for' } }),
  f1: step('Buka header perulangan.', { '(': 'f2' }, {
    '{': 'Header loop dibuka dengan kurung biasa dulu.',
    '[': 'Kurung siku untuk array atau indeks.',
  }),
  f2: step('Deklarasikan variabel posisi yang akan berubah.', { let: 'f3' }, {
    const: 'Posisi berubah tiap putaran, tidak bisa `const`.',
    var: '`var` bocor ke luar loop.',
  }),
  f3: step('Nama variabel posisi.', { i: 'f4' }, {
    arr: '`arr` adalah array-nya.',
    target: '`target` adalah nilai yang dicari.',
  }),
  f4: step('Beri posisi awal.', { '=': 'f5' }, {
    '===': '`===` membandingkan, bukan memberi nilai.',
    of: '`of` memberi nilai elemen, padahal kita butuh posisinya.',
  }),
  f5: step('Posisi elemen paling pertama.', { '0': 'f6' }, {
    '1': 'Elemen pertama akan terlewat.',
    '-1': '`-1` bukan posisi yang ada di array.',
  }),
  f6: step('Pisahkan bagian awal header.', { ';': 'f7' }, {
    ',': 'Bagian header loop dipisahkan titik koma.',
    ')': 'Header belum selesai.',
  }),
  f7: step('Variabel yang diuji oleh syarat lanjut.', { i: 'f8' }, {
    arr: 'Syarat loop menguji posisi.',
    target: 'Syarat loop menguji posisi.',
  }),
  f8: step('Lanjut selama posisi masih di dalam array.', { '<': 'f9' }, {
    '<=': 'Off-by-one: akan membaca `arr[arr.length]` yang `undefined`.',
    '>': 'Syarat langsung salah, loop tidak pernah jalan.',
  }),
  f9: step('Batas diambil dari mana?', { arr: 'f10' }, {
    target: '`target` bukan ukuran array.',
    '0': 'Dengan batas `0` loop tidak jalan.',
  }),
  f10: step('Akses properti dari array itu.', { '.': 'f11' }, {
    '[': 'Yang dibutuhkan properti bernama, bukan elemen.',
    '(': 'Array bukan fungsi.',
  }),
  f11: step('Properti jumlah elemen.', { length: 'f12' }, {
    size: '`size` milik `Set`/`Map`, bukan array.',
    count: 'Array tidak punya properti `count`.',
  }),
  f12: step('Pisahkan syarat dari langkah perulangan.', { ';': 'f13' }, {
    ')': 'Masih ada bagian langkah perulangan.',
    ',': 'Gunakan titik koma di header loop.',
  }),
  f13: step('Variabel yang digerakkan tiap putaran.', { i: 'f14' }, {
    arr: 'Array tidak digerakkan.',
    target: 'Nilai yang dicari tidak berubah.',
  }),
  f14: step('Maju satu posisi.', { '++': 'f15' }, {
    '--': 'Posisi akan mundur dan keluar dari array.',
    '===': '`===` hanya membandingkan, nilainya tidak berubah.',
  }),
  f15: step('Selesaikan header perulangan.', { ')': 'f16' }, {
    ']': 'Pasangan `(` adalah `)`.',
    ';': 'Tidak perlu titik koma setelah langkah terakhir.',
  }),
  f16: step('Mulai badan perulangan.', { '{': 'c1' }, {
    ';': 'Bug klasik: titik koma setelah header membuat badan loop kosong.',
    '(': 'Badan loop memakai kurung kurawal.',
  }, OPEN),
  c1: step('Periksa sekali apakah elemen ini yang dicari.', { if: 'c2' }, {
    while: 'Cukup cek sekali per elemen.',
    return: 'Cek dulu, jangan langsung keluar.',
  }),
  c2: step('Buka kondisi.', { '(': 'c3' }, {
    '{': 'Kondisi dibungkus kurung biasa dulu.',
    '[': 'Kurung siku bukan pembungkus kondisi.',
  }),
  c3: step('Mulai dari sumber elemen yang sedang dicek.', { arr: 'c4' }, {
    i: '`i` hanya posisi, bukan nilainya.',
    length: '`length` adalah jumlah elemen.',
  }),
  c4: step('Ambil satu elemen.', { '[': 'c5' }, {
    '(': 'Array bukan fungsi.',
    '.': 'Indeks angka memakai kurung siku.',
  }),
  c5: step('Posisi mana?', { i: 'c6' }, {
    '0': 'Itu selalu elemen pertama.',
    target: '`target` adalah nilai, bukan posisi.',
  }),
  c6: step('Selesaikan akses elemen.', { ']': 'c7' }, {
    ')': 'Pasangan `[` adalah `]`.',
    '}': '`}` menutup blok.',
  }),
  c7: step('Operator untuk memastikan nilainya persis sama.', { '===': 'c8' }, {
    '=': '`=` menimpa elemen array, bukan membandingkan.',
    '==': '`==` mengubah tipe diam-diam, gunakan perbandingan ketat.',
    '<': 'Yang dicari nilai yang sama.',
  }),
  c8: step('Dibandingkan dengan apa?', { target: 'c9' }, {
    i: 'Jangan bandingkan nilai dengan posisi.',
    arr: 'Bandingkan dengan nilai yang dicari.',
  }),
  c9: step('Selesaikan kondisi.', { ')': 'c10' }, {
    '}': '`}` menutup blok, bukan kondisi.',
    ']': 'Pasangan `(` adalah `)`.',
  }),
  c10: step('Mulai blok yang jalan saat ketemu.', { '{': 'r1' }, {
    ';': 'Titik koma di sini membuat `if` tidak melakukan apa-apa.',
    '(': 'Blok memakai kurung kurawal.',
  }, OPEN),
  r1: step('Sudah ketemu: hentikan fungsi dan serahkan jawaban.', { return: 'r2' }, {
    break: '`break` hanya keluar loop, jawabannya tidak diserahkan.',
    'console.log': '`console.log` hanya menampilkan, pemanggil tetap menerima `undefined`.',
  }),
  r2: step('Yang diminta fungsi ini: apa dari elemen yang ketemu?', { i: 'r3' }, {
    target: 'Pemanggil sudah tahu nilainya, yang diminta posisinya.',
    arr: 'Yang diminta satu angka posisi.',
  }),
  r3: step('Akhiri statement ini.', { ';': 'e1' }, {
    ',': 'Statement diakhiri titik koma.',
    ')': 'Tidak ada kurung yang perlu ditutup.',
  }, DEDENT),
  e1: step('Blok terdalam sudah selesai isinya.', { '}': 'e2' }, {
    return: 'Tutup dulu blok `if`, kode setelah `return` tidak akan pernah jalan.',
    ')': 'Blok ditutup dengan kurung kurawal.',
  }, DEDENT),
  e2: step('Apa lagi yang masih terbuka?', { '}': 'e3' }, {
    return: 'Tutup loop dulu: baru boleh menyerah setelah semua elemen dicek.',
    else: 'Bug klasik: menyerah di `else` membuat elemen berikutnya tidak pernah dicek.',
    ']': 'Blok ditutup dengan kurung kurawal.',
  }, NL),
  e3: step('Semua elemen sudah dicek tanpa hasil. Serahkan jawaban.', { return: 'e4' }, {
    'console.log': '`console.log` hanya menampilkan.',
    break: '`break` hanya berlaku di dalam loop.',
  }),
  e4: step('Penanda "tidak ditemukan" yang lazim untuk posisi.', { '-1': 'e5' }, {
    '0': '`0` adalah posisi valid (elemen pertama).',
    false: 'Fungsi pencari posisi sebaiknya selalu mengembalikan angka.',
  }),
  e5: step('Akhiri statement ini.', { ';': null }, {
    ',': 'Statement diakhiri titik koma.',
    ')': 'Tidak ada kurung yang perlu ditutup.',
  }),
};

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

// Slots shared by the `for` versions.
const startSlot = () => slot('Deklarasikan posisi awal.', 'let i = 0', {
  'let i = 1': 'Elemen pertama akan terlewat.',
  'const i = 0': '`i` harus bertambah, `const` tidak bisa diubah.',
  'let i = arr.length': 'Loop langsung berhenti: `i < arr.length` sudah salah.',
});
const limitSlot = () => slot('Sampai kapan menelusuri?', 'i < arr.length', {
  'i < arr.length - 1': 'Elemen terakhir tidak pernah diperiksa.',
  'i > arr.length': 'Loop tidak pernah jalan.',
  'i < target': 'Batas loop adalah panjang array, bukan nilai yang dicari.',
});
const stepSlot = () => slot('Bagaimana posisi berubah tiap putaran?', 'i++', {
  'i--': 'Posisi mundur keluar dari array: infinite loop.',
  'i + 1': 'Hasilnya tidak disimpan, `i` tidak pernah berubah.',
  'i += 2': 'Melompati satu elemen setiap putaran.',
});
const matchSlot = () => slot('Kapan elemen ini yang dicari?', 'arr[i] === target', {
  'i === target': 'Itu membandingkan posisi, bukan nilai elemen.',
  'arr[i] = target': '`=` menimpa elemen array, bukan membandingkan.',
  'arr === target': 'Yang dibandingkan satu elemen, bukan seluruh array.',
});
const foundSlot = () => slot('Hasil saat ketemu?', 'return i', {
  'return target': 'Yang diminta posisinya, bukan nilainya.',
  'return arr[i]': 'Itu nilai elemen, bukan posisinya.',
  break: 'Keluar loop lalu fungsi tetap mengembalikan `-1`.',
});
const missingSlot = () => slot('Hasil setelah semua elemen dicek?', 'return -1', {
  'return 0': '`0` berarti ditemukan di elemen pertama.',
  'return i': '`i` tidak tersedia di luar loop.',
  'return false': 'Fungsi pencari posisi sebaiknya selalu mengembalikan angka.',
});

const lesson: AlgorithmLesson = {
  id: 'linear-search',
  fnName: 'cariIndeks',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function cariIndeks(arr, target) {
  for (let i = {{0}}; i < arr.length; i++) {
    if (arr[i] === {{1}}) {
      return i;
    }
  }
  return {{2}};
}`),
      blanks: [
        slot('Posisi pertama yang diperiksa?', '0', {
          '1': 'Elemen pertama akan terlewat.',
          'arr.length': 'Loop langsung berhenti: `i < arr.length` sudah salah.',
        }),
        slot('Elemen dibandingkan dengan apa?', 'target', {
          i: 'Itu membandingkan nilai dengan posisi.',
          arr: 'Satu elemen tidak akan sama dengan seluruh array.',
        }),
        slot('Hasil jika `target` tidak ada?', '-1', {
          '0': '`0` berarti ditemukan di elemen pertama.',
          i: '`i` hanya hidup di dalam loop.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`function cariIndeks(arr, target) {
  for (let i = 0; {{0}}; i++) {
    {{1}} ({{2}}) {
      {{3}};
    }
  }
  {{4}};
}`),
      blanks: [
        limitSlot(),
        slot('Keyword untuk memeriksa elemen saat ini?', 'if', {
          return: '`return` mengakhiri fungsi, bukan memeriksa.',
          for: '`for` butuh tiga bagian, di sini hanya satu kondisi.',
          else: 'Belum ada `if` sebelumnya.',
        }),
        matchSlot(),
        foundSlot(),
        missingSlot(),
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`function cariIndeks(arr, target) {
  {{0}} ({{1}}; {{2}}; {{3}}) {
    if ({{4}}) {
      {{5}};
    }
  }
  {{6}};
}`),
      blanks: [
        slot('Keyword perulangan dengan header tiga bagian?', 'for', {
          while: '`while` hanya menerima satu kondisi.',
          if: '`if` bukan perulangan.',
          switch: '`switch` memilih kasus, tidak mengulang.',
        }),
        startSlot(),
        limitSlot(),
        stepSlot(),
        matchSlot(),
        foundSlot(),
        missingSlot(),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`function cariIndeks(arr, target) {
  for ({{0}}; {{1}}; {{2}}) {
    {{3}} {
      {{4}};
    }
  }
  {{5}};
}`),
      blanks: [
        startSlot(),
        limitSlot(),
        stepSlot(),
        slot('Baris yang memeriksa elemen saat ini.', 'if (arr[i] === target)', {
          'if (i === target)': 'Itu membandingkan posisi, bukan nilai.',
          'if (arr[i] = target)': '`=` menimpa elemen array, bukan membandingkan.',
          'if (arr[i] !== target)': 'Terbalik: ini cocok saat elemennya berbeda.',
        }),
        foundSlot(),
        missingSlot(),
      ],
      trace,
    },
    prehard: {
      mission: 'Kosong total! Susun `cariIndeks(arr, target)` token demi token.',
      headerLine: 'function cariIndeks(arr, target) {',
      footerLine: '}',
      startStep: 'a1',
      steps: addPath(
        steps,
        'a1',
        {
          for: 'Kali ini langsung telusuri array, dengan header loop yang sekaligus mengatur posisi. Mulai dengan apa?',
          simpan: 'Kali ini siapkan dulu wadah jawaban, baru telusuri array. Mulai dengan apa?',
        },
        'let',
        { if: '`if` cuma mengecek satu kali.', while: '`while` butuh penghitung yang sudah disiapkan, padahal belum ada.' },
        [
          ['posisi', 'Nama wadah untuk jawaban nanti.', { arr: '`arr` sudah dipakai parameter.', target: '`target` sudah dipakai parameter.', '0': 'Angka bukan nama variabel.' }],
          ['=', 'Beri nilai awal.', { '===': '`===` membandingkan, bukan memberi nilai.', '<': 'Ini bukan kondisi.', '+=': 'Variabel baru belum punya nilai.' }],
          ['-1', 'Nilai yang berarti "belum ketemu".', { '0': '`0` adalah posisi elemen pertama.', false: 'Yang diminta angka saat tidak ketemu.', 'arr.length': 'Itu banyaknya elemen, bukan penanda tidak ketemu.' }],
          ';',
          ['for', 'Sekarang telusuri array.', { if: '`if` cuma mengecek satu kali.', return: 'Belum ada yang dicari.', const: 'Yang dibutuhkan pengulangan, bukan variabel baru.' }],
          '(',
          ['let', 'Deklarasikan variabel posisi yang akan berubah.', { const: 'Posisi berubah tiap putaran, tidak bisa `const`.', var: '`var` bocor ke luar loop.', return: 'Header loop belum selesai.' }],
          ['i', 'Nama variabel posisi.', { arr: '`arr` adalah array-nya.', target: '`target` adalah nilai yang dicari.', posisi: '`posisi` sudah dipakai untuk jawaban.' }],
          ['=', 'Beri posisi awal.', { '===': '`===` membandingkan, bukan memberi nilai.', '<': '`<` untuk syarat.', '+=': 'Variabel baru belum punya nilai.' }],
          ['0', 'Posisi elemen paling pertama.', { '1': 'Elemen pertama akan terlewat.', target: 'Nilai yang dicari bukan posisi awal.', 'arr.length': 'Itu sudah di luar array.' }],
          [';', 'Pisahkan bagian awal header.', { ',': 'Bagian header loop dipisahkan titik koma.', ')': 'Header belum selesai.', ':': 'Titik dua bukan pemisah header loop.' }],
          ['i', 'Variabel yang diuji oleh syarat lanjut.', { arr: 'Syarat loop menguji posisi.', target: 'Syarat loop menguji posisi.', posisi: 'Yang bergerak tiap putaran bukan itu.' }],
          ['<', 'Lanjut selama posisi masih di dalam array.', { '>': 'Syarat langsung salah, loop tidak pernah jalan.', '===': 'Loop hanya jalan jika array kosong.', '=': '`=` mengisi nilai.' }],
          ['arr', 'Batas diambil dari mana?', { target: '`target` bukan ukuran array.', posisi: '`posisi` hanya satu angka.', '0': 'Dengan batas `0` loop tidak jalan.' }],
          '.',
          ['length', 'Properti jumlah elemen.', { size: '`size` milik `Set`/`Map`, bukan array.', count: 'Array tidak punya properti `count`.', push: '`push` menambah elemen.' }],
          [';', 'Pisahkan syarat dari langkah perulangan.', { ',': 'Gunakan titik koma di header loop.', ')': 'Masih ada bagian langkah perulangan.', ':': 'Titik dua bukan pemisah header loop.' }],
          ['i', 'Variabel yang digerakkan tiap putaran.', { arr: 'Array tidak digerakkan.', target: 'Nilai yang dicari tidak berubah.', posisi: 'Itu wadah jawaban, bukan penghitung.' }],
          ['++', 'Maju satu posisi.', { '--': 'Posisi mundur keluar dari array.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '+': '`+` saja tidak menyimpan nilai baru.' }],
          ')', '{',
          ['if', 'Periksa sekali apakah elemen ini yang dicari.', { for: 'Tidak perlu loop kedua.', return: 'Periksa dulu.', else: 'Belum ada `if` sebelumnya.' }],
          '(',
          ['arr', 'Mulai dari sumber elemen yang sedang dicek.', { i: '`i` hanya posisi, bukan nilainya.', posisi: '`posisi` adalah wadah jawaban.', length: '`length` adalah jumlah elemen.' }],
          '[',
          ['i', 'Posisi mana?', { '0': 'Itu selalu elemen pertama.', target: '`target` adalah nilai, bukan posisi.', posisi: '`posisi` belum menunjuk elemen.' }],
          ']',
          ['===', 'Operator untuk memastikan nilainya persis sama.', { '=': '`=` menimpa elemen array, bukan membandingkan.', '!==': 'Terbalik: yang berbeda malah dianggap cocok.', '<': 'Yang dicari nilai yang sama.' }],
          ['target', 'Dibandingkan dengan apa?', { i: 'Jangan bandingkan nilai dengan posisi.', arr: 'Bandingkan dengan nilai yang dicari.', posisi: '`posisi` menyimpan jawaban, bukan yang dicari.' }],
          ')', '{',
          ['posisi', 'Ketemu. Variabel mana yang mencatat jawabannya?', { arr: 'Array tidak diubah.', target: 'Nilai yang dicari tidak diubah.', i: 'Penghitung tidak perlu diubah di sini.' }],
          ['=', 'Catat jawabannya.', { '===': '`===` hanya membandingkan.', '+=': 'Posisi ditambahkan ke nilai lama, hasilnya meleset.', '=>': '`=>` membuat fungsi.' }],
          ['i', 'Apa yang dicatat?', { target: 'Pemanggil sudah tahu nilainya, yang diminta posisinya.', 'arr[i]': 'Itu nilai elemen, bukan posisinya.', posisi: 'Nilainya jadi tidak berubah.' }],
          ';',
          ['break', 'Sudah dicatat, tidak perlu lanjut mencari.', { continue: 'Loop malah lanjut ke elemen berikutnya.', else: 'Tidak perlu cabang lain.', const: 'Tidak perlu variabel baru.' }],
          ';', '}', '}',
          ['return', 'Serahkan jawabannya ke pemanggil.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['posisi', 'Nilai yang diserahkan.', { i: '`i` hanya hidup di dalam loop.', target: 'Yang diminta posisinya.', '-1': 'Selalu melaporkan tidak ketemu.' }],
          ';',
        ],
      ),
      // No `!=`/`!==` (valid loop condition), no `+=`, `target`, `return`: each could be a fair alternative.
      pool: [
        'switch', 'in', ':', '=>', 'Infinity', '-=', '*', '/', '%', '+', 'function',
        'new', 'continue', ',', 'push', 'null', '!', 'true',
      ],
      traceByBranch: { for: trace, simpan: posisiTrace },
    },
    hard: {
      mission: 'Tulis `cariIndeks(arr, target)` secara bebas. Kembalikan posisi pertama `target` di `arr`, atau `-1` jika tidak ada.',
      starterCode: 'function cariIndeks(arr, target) {\n  // Tulis algoritma versimu sendiri di sini\n  \n}',
      hints: [
        'Periksa satu per satu dan berhenti begitu ketemu. Menyerah hanya setelah semua diperiksa.',
        'untuk tiap posisi i:\n  jika arr[i] sama dengan target: kembalikan i\nkembalikan -1',
      ],
      tests: [
        { label: '[4, 8, 15], cari 15', args: [[4, 8, 15], 15], expected: 2 },
        { label: '[10, 20, 30], cari 10', args: [[10, 20, 30], 10], expected: 0 },
        { label: 'Tidak ada: [1, 2, 3], cari 9', args: [[1, 2, 3], 9], expected: -1, isEdgeCase: true },
        { label: 'Array kosong', args: [[], 5], expected: -1, isEdgeCase: true },
        { label: 'Duplikat: [7, 3, 7], cari 7', args: [[7, 3, 7], 7], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[6, -1, 9, 3], cari -1', args: [[6, -1, 9, 3], -1], expected: 1 },
        { label: '[2, 5, 8, 11, 14], cari 14', args: [[2, 5, 8, 11, 14], 14], expected: 4 },
        { label: '[3, 0, 5], cari 4', args: [[3, 0, 5], 4], expected: -1 },
      ],
      approaches: [
        { id: 'index-of', label: 'Array.indexOf', complexity: 'O(n)', pattern: /\.indexOf\s*\(/ },
        { id: 'find-index', label: 'Array.findIndex', complexity: 'O(n)', pattern: /\.findIndex\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'for', code: 'function cariIndeks(arr, target) {\n  for (let i = 0; i < arr.length; i++) {\n    if (arr[i] === target) {\n      return i;\n    }\n  }\n  return -1;\n}', expectPass: true },
        { name: 'while', code: 'function cariIndeks(arr, target) {\n  let i = 0;\n  while (i < arr.length) {\n    if (arr[i] === target) return i;\n    i++;\n  }\n  return -1;\n}', expectPass: true },
        { name: 'indexOf', code: 'function cariIndeks(arr, target) {\n  return arr.indexOf(target);\n}', expectPass: true },
        { name: 'Demo Bug (else return -1)', code: 'function cariIndeks(arr, target) {\n  for (let i = 0; i < arr.length; i++) {\n    if (arr[i] === target) {\n      return i;\n    } else {\n      return -1;\n    }\n  }\n  return -1;\n}', expectPass: false },
      ],
    },
  },
  altTiers: {
    // `while` with an early return
    medium: [{
      mission,
      lines: codeLines(`function cariIndeks(arr, target) {
  let i = 0;
  {{0}} ({{1}}) {
    if ({{2}}) {
      return i;
    }
    {{3}};
  }
  {{4}};
}`),
      blanks: [
        slot('Keyword yang mengulang selama syaratnya benar?', 'while', {
          if: '`if` hanya memeriksa satu posisi.',
          for: '`for` butuh header tiga bagian, di sini hanya ada satu kondisi.',
          switch: '`switch` memilih kasus, tidak mengulang.',
        }),
        limitSlot(),
        matchSlot(),
        slot('Di `while`, bagaimana posisi digerakkan?', 'i++', {
          'i--': 'Posisi mundur keluar dari array: infinite loop.',
          'i + 1': 'Nilai `i` tidak berubah: infinite loop.',
          'i += 2': 'Melompati satu elemen setiap putaran.',
        }),
        slot('Hasil setelah semua elemen dicek?', 'return -1', {
          'return 0': '`0` berarti ditemukan di elemen pertama.',
          'return i': 'Di sini `i` sama dengan panjang array, bukan penanda tidak ketemu.',
          'return false': 'Fungsi pencari posisi sebaiknya selalu mengembalikan angka.',
        }),
      ],
      trace,
    }],
    // `for` with a `continue` guard clause
    advanced: [{
      mission,
      lines: codeLines(`function cariIndeks(arr, target) {
  for ({{0}}; {{1}}; i++) {
    {{2}} ({{3}}) {
      {{4}};
    }
    {{5}};
  }
  {{6}};
}`),
      blanks: [
        startSlot(),
        limitSlot(),
        slot('Keyword untuk menyaring elemen yang bukan target?', 'if', {
          return: '`return` langsung mengakhiri fungsi, bukan memeriksa.',
          for: '`for` butuh tiga bagian, di sini hanya satu kondisi.',
          else: 'Belum ada `if` sebelumnya.',
        }),
        slot('Kapan elemen ini BUKAN yang dicari?', 'arr[i] !== target', {
          'arr[i] === target': 'Terbalik: elemen yang cocok malah dilewati.',
          'i !== target': 'Itu membandingkan posisi, bukan nilai elemen.',
          'arr !== target': 'Selalu benar, semua elemen akan dilewati.',
        }),
        slot('Bukan target. Bagaimana pindah ke elemen berikutnya?', 'continue', {
          break: '`break` menghentikan seluruh loop, elemen berikutnya tidak dicek.',
          'return -1': 'Menyerah di elemen pertama yang tidak cocok.',
          'return i': 'Itu mengembalikan posisi elemen yang tidak cocok.',
        }),
        foundSlot(),
        missingSlot(),
      ],
      trace: [
        { stepLabel: 'Awal', variables: { target: 2, i: '-', 'arr[i]': '-' }, array, note: 'Cari `2` di `[9, 4, 7, 2, 6]`.' },
        { stepLabel: 'i = 0', variables: { target: 2, i: 0, 'arr[i]': 9 }, array, pointers: { i: 0 }, note: '`9 !== 2`, lewati dengan `continue`.' },
        { stepLabel: 'i = 1', variables: { target: 2, i: 1, 'arr[i]': 4 }, array, pointers: { i: 1 }, note: '`4 !== 2`, lewati dengan `continue`.' },
        { stepLabel: 'i = 2', variables: { target: 2, i: 2, 'arr[i]': 7 }, array, pointers: { i: 2 }, note: '`7 !== 2`, lewati dengan `continue`.' },
        { stepLabel: 'i = 3', variables: { target: 2, i: 3, 'arr[i]': 2 }, array, pointers: { i: 3 }, note: '`2 !== 2` salah, saringan dilewati dan `return i` mengembalikan `3`.' },
      ],
    }],
    // keep the answer in a variable, `break`, one `return` at the end
    challenge: [{
      mission,
      lines: codeLines(`function cariIndeks(arr, target) {
  {{0}};
  for ({{1}}; {{2}}; {{3}}) {
    if (arr[i] === target) {
      {{4}};
      break;
    }
  }
  {{5}};
}`),
      blanks: [
        slot('Siapkan jawaban dengan nilai "belum ketemu".', 'let posisi = -1', {
          'let posisi = 0': 'Jika tidak ketemu hasilnya `0`, seolah ada di elemen pertama.',
          'const posisi = -1': '`posisi` diubah saat ketemu, `const` membuat error.',
          'let posisi = false': 'Fungsi pencari posisi sebaiknya selalu mengembalikan angka.',
        }),
        startSlot(),
        limitSlot(),
        stepSlot(),
        slot('Ketemu: apa yang dicatat sebelum `break`?', 'posisi = i', {
          'posisi = arr[i]': 'Itu menyimpan nilai elemen, bukan posisinya.',
          'posisi = target': 'Yang diminta posisinya, bukan nilai yang dicari.',
          'posisi++': 'Hanya menambah `-1` menjadi `0`, bukan mencatat posisi.',
        }),
        slot('Satu `return` untuk kedua kemungkinan.', 'return posisi', {
          'return i': '`i` tidak tersedia di luar loop.',
          'return -1': 'Selalu melaporkan tidak ketemu.',
          'return target': 'Yang diminta posisinya.',
        }),
      ],
      trace: posisiTrace,
    }],
  },
  practice: {
    read: {
      args: [array, 2],
      predict: { answer: 3, wrong: [4, 2] },
      purpose: slot('`i` dipakai untuk menyimpan apa?', 'Posisi yang sedang diperiksa', {
        'Angka yang sedang diperiksa': 'Angkanya diambil dengan `arr[i]`. `i` hanya posisinya.',
        'Angka yang sedang dicari': 'Angka yang dicari ada di `target`.',
      }),
      frameLines: [[1], [2, 3], [2, 3], [2, 3], [2, 3, 4]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'i < arr.length - 1',
        inputs: [
          { args: [[5, 3, 9], 3], got: 1, expected: 1 },
          { args: [[5, 3, 9], 9], got: -1, expected: 2 },
          { args: [[5, 3, 9], 4], got: -1, expected: -1 },
        ],
      },
      {
        tier: 'challenge',
        blank: 3,
        option: 'if (i === target)',
        inputs: [
          { args: [[0, 1, 2, 3], 2], got: 2, expected: 2 },
          { args: [[3, 1, 2], 3], got: -1, expected: 0 },
          { args: [[2, 1, 0], 1], got: 1, expected: 1 },
        ],
      },
    ],
    change: [
      {
        request: 'Sekarang cukup jawab ada atau tidak: `true` kalau `target` ketemu, `false` kalau tidak.',
        tests: [
          { args: [[4, 8], 8], expected: true },
          { args: [[7, 1], 7], expected: true },
          { args: [[1, 2], 5], expected: false },
          { args: [[], 3], expected: false },
        ],
        edits: [
          {
            line: 4,
            answer: 'return true;',
            wrongHints: {
              'return false;': 'Angka yang ketemu malah dijawab `false`.',
              'return target;': 'Yang keluar angka yang dicari, bukan `true`.',
            },
          },
          {
            line: 7,
            answer: 'return false;',
            wrongHints: {
              'return true;': 'Angka yang tidak ada malah dijawab `true`.',
              'return 0;': '`0` itu angka, bukan `false`.',
            },
          },
        ],
        lineHints: {
          2: 'Daftarnya tetap ditelusuri satu per satu sampai habis.',
          3: 'Cara mencocokkan tidak berubah. Yang berubah: apa yang dijawab.',
        },
        missed: 'Coba angka yang ada di daftar, lalu angka yang tidak ada. Keduanya harus `true` atau `false`.',
        why: 'Fungsi ini punya dua tempat keluar: saat ketemu dan saat semua sudah diperiksa. Keduanya harus diganti.',
      },
      {
        request: 'Isi array sekarang object ber-`id`, misalnya `{ id: 7 }`. `target` adalah `id` yang dicari, jawabannya tetap posisi.',
        tests: [
          { args: [[{ id: 5 }, { id: 9 }], 9], expected: 1 },
          { args: [[{ id: 3 }, { id: 1 }], 3], expected: 0 },
          { args: [[{ id: 2 }], 7], expected: -1 },
          { args: [[{ id: 1 }, { id: 0 }], 0], expected: 1 },
        ],
        edits: [
          {
            line: 3,
            answer: 'if (arr[i].id === target) {',
            wrongHints: {
              'if (arr[i] === target.id) {': '`target` sudah berupa angka, tidak punya `.id`. Tidak ada yang cocok.',
              'if (arr.id === target) {': '`arr` itu seluruh array, tidak punya `id`. Tidak ada yang cocok.',
            },
          },
        ],
        lineHints: {
          1: 'Masukannya tetap dua: daftar dan `id` yang dicari.',
          4: 'Yang diminta tetap posisinya, dan posisi itu ada di `i`.',
        },
        alsoOk: {
          2: 'Bisa juga di sini, tapi cukup cara mencocokkannya saja yang diubah.',
          7: 'Bisa juga di sini, tapi perulangannya jadi tidak pernah menemukan apa pun.',
        },
        missed: 'Coba cari `id` yang ada di daftar. Apakah posisinya sudah keluar?',
        why: 'Tiap isi sekarang object, jadi yang dibandingkan `id` miliknya, bukan seluruh object.',
      },
    ],
  },
  siblings: [
    {
      id: 'last-index',
      title: 'Posisi Terakhir',
      fnName: 'posisiTerakhir',
      mission: 'Kembalikan posisi terakhir `target` di `arr`. Jika tidak ada, kembalikan `-1`.',
      starterCode: 'function posisiTerakhir(arr, target) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Masih diperiksa satu per satu. Pikirkan dari ujung mana kamu sebaiknya mulai.',
        'untuk i dari posisi terakhir turun sampai 0:\n  jika arr[i] sama dengan target: kembalikan i\nkembalikan -1',
      ],
      tests: [
        { label: '[3, 8, 3, 5], cari 3', args: [[3, 8, 3, 5], 3], expected: 2 },
        { label: '[6, 1, 4], cari 4', args: [[6, 1, 4], 4], expected: 2 },
        { label: 'Hanya di depan: [9, 2, 2], cari 9', args: [[9, 2, 2], 9], expected: 0, isEdgeCase: true },
        { label: 'Tidak ada: [1, 2], cari 7', args: [[1, 2], 7], expected: -1, isEdgeCase: true },
        { label: 'Array kosong', args: [[], 1], expected: -1, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[5, 5, 5, 5], cari 5', args: [[5, 5, 5, 5], 5], expected: 3 },
        { label: '[-2, 7, -2, 0, 1], cari -2', args: [[-2, 7, -2, 0, 1], -2], expected: 2 },
      ],
      approaches: [
        { id: 'last-index-of', label: 'Array.lastIndexOf', complexity: 'O(n)', pattern: /\.lastIndexOf\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Dari belakang', code: 'function posisiTerakhir(arr, target) {\n  for (let i = arr.length - 1; i >= 0; i--) {\n    if (arr[i] === target) return i;\n  }\n  return -1;\n}', expectPass: true },
      ],
    },
    {
      id: 'words-containing',
      title: 'Kata yang Memuat Huruf',
      fnName: 'cariKata',
      leetcode: { number: 2942, slug: 'find-words-containing-character' },
      mission: 'Kembalikan posisi semua kata di `kata` yang memuat huruf `huruf`, urut dari depan. Jika tidak ada, kembalikan `[]`.',
      starterCode: 'function cariKata(kata, huruf) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Sama seperti mencari satu nilai, tetapi jangan berhenti di temuan pertama: kumpulkan semua posisinya.',
        'hasil = array kosong\nuntuk tiap posisi i:\n  jika kata[i] memuat huruf: tambahkan i ke hasil\nkembalikan hasil',
      ],
      tests: [
        { label: 'huruf "a"', args: [['batu', 'kue', 'apel'], 'a'], expected: [0, 2] },
        { label: 'huruf "u"', args: [['roti', 'susu', 'tahu'], 'u'], expected: [1, 2] },
        { label: 'Tidak ada yang memuat', args: [['ikan', 'ayam'], 'z'], expected: [], isEdgeCase: true },
        { label: 'Array kosong', args: [[], 'a'], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'semua memuat "i"', args: [['pipi', 'sisi', 'gigi'], 'i'], expected: [0, 1, 2] },
        { label: 'huruf di akhir kata', args: [['mata', 'hidung', 'lidah'], 'g'], expected: [1] },
      ],
      approaches: [
        { id: 'flat-map', label: 'filter / flatMap', complexity: 'O(total huruf)', pattern: /\.(flatMap|reduce|filter)\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(total huruf)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(total huruf)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'for + includes', code: 'function cariKata(kata, huruf) {\n  const hasil = [];\n  for (let i = 0; i < kata.length; i++) {\n    if (kata[i].includes(huruf)) hasil.push(i);\n  }\n  return hasil;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
