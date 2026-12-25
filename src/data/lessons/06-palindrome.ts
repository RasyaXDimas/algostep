import type { AlgorithmLesson, AtomicStep, TraceFrame } from '../../types/curriculum';
import { addPath, codeLines, slot } from './helpers';

const mission =
  'Kembalikan `true` jika teks sama dibaca dari depan maupun belakang (huruf besar/kecil dibedakan).';
const array = [...'abcdba'];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { left: 0, right: 5 }, array, pointers: { left: 0, right: 5 }, note: 'Teks `"abcdba"`: pointer dipasang di kedua ujung.' },
  { stepLabel: 'Putaran 1', variables: { left: 1, right: 4 }, array, pointers: { left: 1, right: 4 }, note: '`a` sama dengan `a`, kedua pointer maju ke tengah.' },
  { stepLabel: 'Putaran 2', variables: { left: 2, right: 3 }, array, pointers: { left: 2, right: 3 }, note: '`b` sama dengan `b`, kedua pointer maju lagi.' },
  { stepLabel: 'Putaran 3', variables: { left: 2, right: 3 }, array, pointers: { left: 2, right: 3 }, note: '`c` berbeda dengan `d`, fungsi mengembalikan `false`.' },
];

// Variant: one counter plus its mirror position.
const mirrorTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: 0, cermin: 5 }, array, pointers: { i: 0, cermin: 5 }, note: 'Teks `"abcdba"`. `cermin` adalah posisi `str.length - 1 - i`.' },
  { stepLabel: 'Putaran 1', variables: { i: 1, cermin: 4 }, array, pointers: { i: 1, cermin: 4 }, note: '`a` sama dengan `a`, `i` naik.' },
  { stepLabel: 'Putaran 2', variables: { i: 2, cermin: 3 }, array, pointers: { i: 2, cermin: 3 }, note: '`b` sama dengan `b`, `i` naik.' },
  { stepLabel: 'Putaran 3', variables: { i: 2, cermin: 3 }, array, pointers: { i: 2, cermin: 3 }, note: '`c` berbeda dengan `d`, fungsi mengembalikan `false`.' },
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

const steps = chain([
  ['Deklarasikan variabel posisi yang mulai dari depan. Nilainya akan berubah.', 'let', { const: 'Posisi ini akan naik, `const` tidak bisa dinaikkan.', var: '`var` berlaku di seluruh fungsi, gunakan `let`.' }],
  ['Nama pointer yang mulai dari depan (kiri).', 'left', { str: '`str` sudah dipakai sebagai parameter.', right: 'Pointer kiri dideklarasikan lebih dulu.' }],
  ['Beri nilai awal.', '=', { '===': '`===` membandingkan, bukan mengisi nilai.', '+=': 'Variabel baru belum punya nilai untuk ditambah.' }],
  ['Posisi karakter paling depan.', '0', { '1': 'Indeks string dimulai dari `0`.', str: 'Pointer menyimpan posisi, bukan teks.' }],
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', '{': 'Tidak ada blok yang dibuka.' }, NL],
  ['Deklarasikan pointer belakang, posisinya juga berubah.', 'let', { const: 'Pointer akan digeser, gunakan `let`.', var: '`var` berlaku di seluruh fungsi, gunakan `let`.' }],
  ['Nama pointer yang mulai dari belakang (kanan).', 'right', { left: '`left` sudah dipakai.', str: '`str` sudah dipakai sebagai parameter.' }],
  ['Beri nilai awal.', '=', { '===': '`===` membandingkan, bukan mengisi nilai.', '-=': 'Variabel baru belum punya nilai untuk dikurangi.' }],
  ['Posisi belakang dihitung dari teks yang mana?', 'str', { left: '`left` hanya posisi depan.', '0': '`0` adalah posisi depan.' }],
  ['Akses properti teks itu.', '.', { '[': 'Yang dibutuhkan properti bernama.', '(': '`str` bukan fungsi.' }],
  ['Properti jumlah karakter.', 'length', { size: '`size` milik `Set`/`Map`.', count: 'String tidak punya properti `count`.' }],
  ['Indeks terakhir lebih kecil dari jumlah karakter. Operator?', '-', { '+': 'Itu melewati ujung teks.', '*': 'Perkalian malah membuat posisi jauh melewati ujung teks.' }],
  ['Selisih jumlah karakter dengan indeks terakhir.', '1', { '0': 'Off-by-one: `str[str.length]` bernilai `undefined`.', '2': 'Karakter terakhir akan terlewat.' }],
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', ')': 'Tidak ada kurung yang perlu ditutup.' }, NL],
  ['Ulangi selama kedua pointer belum bertemu. Keyword?', 'while', { if: '`if` hanya mengecek satu kali.', for: '`for` dipakai kalau penghitungnya dibuat di header. Di sini sudah dibuat.' }],
  ['Buka kondisi.', '(', { '{': 'Kondisi dibungkus kurung biasa.', '[': 'Kurung siku untuk indeks.' }],
  ['Tulis pointer depan di sisi kiri kondisi.', 'left', { str: 'Syarat loop membandingkan posisi.', length: '`length` adalah jumlah karakter, bukan posisi pointer depan.' }],
  ['Lanjut selama pointer depan masih di sebelah kiri pointer belakang.', '<', { '>': 'Syarat langsung salah, loop tidak jalan.', '===': 'Di awal kedua pointer terpisah, jadi loop tidak jalan.' }],
  ['Pembandingnya.', 'right', { str: 'Bandingkan dengan pointer, bukan teks.', '0': '`left` mulai dari `0`, loop tidak akan jalan.' }],
  ['Tutup kondisi.', ')', { ']': 'Pasangan `(` adalah `)`.', '}': '`}` menutup blok.' }],
  ['Buka badan loop.', '{', { ';': 'Titik koma di sini membuat loop berbadan kosong.', '(': 'Blok memakai kurung kurawal.' }, OPEN],
  ['Periksa sekali apakah pasangan karakter berbeda.', 'if', { while: 'Cukup cek sekali tiap putaran.', else: 'Belum ada `if` sebelumnya.' }],
  ['Buka kondisi.', '(', { '{': 'Kondisi dibungkus kurung biasa.', '[': 'Kurung siku untuk indeks.' }],
  ['Mulai dari teks sumber karakter depan.', 'str', { left: '`left` hanya posisi, bukan karakternya.', length: '`length` adalah jumlah karakter, bukan posisi pointer depan.' }],
  ['Ambil satu karakter.', '[', { '(': '`str` bukan fungsi.', '.': 'Posisi berupa angka memakai kurung siku.' }],
  ['Posisi karakter depan.', 'left', { right: 'Mulai dari sisi kiri dulu.', '0': 'Itu selalu karakter pertama.' }],
  ['Selesaikan akses karakter.', ']', { ')': 'Pasangan `[` adalah `]`.', '}': '`}` menutup blok.' }],
  ['Operator untuk mendeteksi ketidakcocokan.', '!==', { '===': 'Kita mencari yang berbeda.', '=': '`=` mengisi nilai, bukan membandingkan.' }],
  ['Teks sumber karakter pembanding.', 'str', { right: '`right` hanya posisi.', left: '`left` hanya posisi.' }],
  ['Ambil satu karakter.', '[', { '(': '`str` bukan fungsi.', '.': 'Posisi berupa angka memakai kurung siku.' }],
  ['Posisi karakter belakang.', 'right', { left: 'Membandingkan karakter dengan dirinya sendiri.', length: '`str[length]` tidak ada.' }],
  ['Selesaikan akses karakter.', ']', { ')': 'Pasangan `[` adalah `]`.', '}': '`}` menutup blok.' }],
  ['Tutup kondisi.', ')', { ']': 'Pasangan `(` adalah `)`.', '}': '`}` menutup blok.' }],
  ['Buka blok yang jalan saat karakter berbeda.', '{', { ';': 'Titik koma membuat `if` tidak melakukan apa-apa.', '(': 'Blok memakai kurung kurawal.' }, OPEN],
  ['Sudah pasti bukan palindrom. Keluar dari fungsi.', 'return', { break: '`break` hanya keluar dari loop, lalu fungsi mengembalikan `true`.', continue: '`continue` lanjut ke putaran berikutnya tanpa menggeser pointer.' }],
  ['Jawaban saat ada pasangan yang berbeda.', 'false', { true: 'Pasangan berbeda berarti bukan palindrom.', str: 'Yang diminta boolean.' }],
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', ')': 'Tidak ada kurung yang perlu ditutup.' }, DEDENT],
  ['Tutup blok pengecekan.', '}', { ')': 'Blok ditutup dengan kurung kurawal.', ']': 'Blok ditutup dengan kurung kurawal.' }, NL],
  ['Geser dulu pointer depan.', 'left', { right: 'Geser pointer kiri lebih dulu.', str: 'Teks tidak diubah.' }],
  ['Maju satu posisi.', '++', { '--': 'Pointer kiri harus bergerak ke kanan.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', ')': 'Tidak ada kurung yang perlu ditutup.' }, NL],
  ['Sekarang pointer satunya.', 'right', { left: '`left` sudah digeser.', str: 'Teks tidak diubah.' }],
  ['Mundur satu posisi.', '--', { '++': 'Pointer kanan akan keluar dari teks.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', ')': 'Tidak ada kurung yang perlu ditutup.' }, DEDENT],
  ['Tutup badan loop.', '}', { ')': 'Blok ditutup dengan kurung kurawal.', return: 'Tutup loop dulu agar semua pasangan diperiksa.' }, NL],
  ['Semua pasangan cocok. Serahkan hasil.', 'return', { 'console.log': 'Pemanggil akan menerima `undefined`.', let: 'Tidak perlu variabel baru.' }],
  ['Jawaban saat semua pasangan cocok.', 'true', { false: 'Semua cocok berarti palindrom.', str: 'Yang diminta boolean.' }],
  ['Akhiri statement.', ';', { ',': 'Akhiri dengan titik koma.', ')': 'Tidak ada kurung yang perlu ditutup.' }],
]);

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const offByOne = 'Off-by-one: `str[str.length]` bernilai `undefined`.';

const rightSlot = () => slot('Posisi awal pointer kanan?', 'str.length - 1', {
  'str.length': offByOne,
  '0': 'Itu posisi karakter pertama.',
  'str.length - 2': 'Karakter paling akhir tidak pernah diperiksa.',
});
const whileSlot = () => slot('Keyword perulangan?', 'while', {
  if: '`if` hanya mengecek satu pasangan.',
  for: 'Header `for` butuh tiga bagian yang dipisah titik koma.',
  switch: '`switch` memilih kasus, tidak mengulang.',
});
const condSlot = () => slot('Kapan masih ada pasangan yang perlu dicek?', 'left < right', {
  'left > right': 'Syarat langsung salah, loop tidak jalan.',
  'left === right': 'Di awal kedua pointer terpisah, jadi loop tidak jalan.',
  'right < str.length': '`right` selalu lebih kecil dari panjang teks, jadi loop tidak berhenti di tengah. Untuk palindrom malah tidak pernah berhenti.',
});
const mismatchSlot = () => slot('Kapan teks bukan palindrom?', 'str[left] !== str[right]', {
  'str[left] === str[right]': 'Karakter yang sama justru mendukung palindrom.',
  'left !== right': 'Bandingkan karakternya, bukan posisinya.',
  'str[left] !== str': 'Satu karakter dibandingkan dengan seluruh teks.',
});
const moveLeftSlot = () => slot('Geser pointer kiri ke tengah.', 'left++', {
  'left--': 'Pointer kiri akan keluar dari teks.',
  'right++': '`right++` lalu `right--` saling membatalkan, kedua pointer tidak pernah mendekat.',
  'left + 1': 'Hasilnya tidak disimpan, `left` tetap di tempat.',
});

const halfSlot = () => slot('Cukup periksa sampai tengah teks. Apa syaratnya?', 'i < str.length / 2', {
  'i > str.length / 2': 'Syarat langsung salah, loop tidak jalan.',
  'i === str.length / 2': '`i` mulai dari `0`, jadi loop tidak jalan untuk teks yang tidak kosong.',
  'i < str.length / 4': 'Berhenti terlalu cepat, pasangan dekat tengah terlewat.',
});
const nextSlot = () => slot('Lanjut ke pasangan berikutnya.', 'i++', {
  'i--': '`i` menjadi negatif dan tidak pernah mencapai tengah, loop tidak berhenti.',
  'i = 1': '`i` macet di `1`, teks panjang membuat loop tidak berhenti.',
  'i + 1': 'Hasilnya tidak disimpan, `i` tidak pernah berubah.',
});

const lesson: AlgorithmLesson = {
  id: 'palindrome',
  fnName: 'isPalindrom',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function isPalindrom(str) {
  let left = {{0}};
  let right = {{1}};
  while (left < right) {
    if (str[left] {{2}} str[right]) {
      return false;
    }
    left++;
    right--;
  }
  return true;
}`),
      blanks: [
        slot('Posisi awal pointer kiri?', '0', {
          '1': 'Indeks string dimulai dari `0`.',
          'str.length': 'Itu di luar ujung kanan teks.',
        }),
        slot('Posisi awal pointer kanan?', 'str.length - 1', {
          'str.length': offByOne,
          '0': 'Itu posisi karakter pertama.',
        }),
        slot('Kapan teks dipastikan bukan palindrom?', '!==', {
          '===': 'Karakter yang sama justru mendukung palindrom.',
          '=': '`=` mengisi nilai, bukan membandingkan.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`function isPalindrom(str) {
  let left = 0;
  let right = {{0}};
  {{1}} ({{2}}) {
    if ({{3}}) {
      return false;
    }
    {{4}};
    right--;
  }
  return true;
}`),
      blanks: [
        rightSlot(),
        whileSlot(),
        condSlot(),
        mismatchSlot(),
        moveLeftSlot(),
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`function isPalindrom(str) {
  let left = 0;
  {{0}} right = {{1}};
  {{2}} ({{3}}) {
    if ({{4}}) {
      {{5}};
    }
    {{6}};
    right--;
  }
  return true;
}`),
      blanks: [
        slot('Keyword untuk pointer yang akan digeser?', 'let', {
          const: 'Pointer berubah tiap putaran, `const` tidak bisa diubah.',
          var: '`var` berlaku di seluruh fungsi, gunakan `let`.',
          return: '`return` langsung mengakhiri fungsi.',
        }),
        rightSlot(),
        whileSlot(),
        condSlot(),
        mismatchSlot(),
        slot('Statement saat pasangan berbeda?', 'return false', {
          'return true': 'Pasangan berbeda berarti bukan palindrom.',
          break: '`break` hanya keluar dari loop, lalu fungsi mengembalikan `true`.',
          continue: 'Loop lanjut tanpa menggeser pointer: infinite loop.',
        }),
        moveLeftSlot(),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`function isPalindrom(str) {
  {{0}};
  {{1}};
  {{2}} {
    {{3}} {
      {{4}};
    }
    {{5}};
    right--;
  }
  return true;
}`),
      blanks: [
        slot('Siapkan pointer kiri.', 'let left = 0', {
          'let left = 1': 'Karakter pertama akan terlewat.',
          'const left = 0': '`left` akan digeser, `const` membuatnya error.',
          'let left = str.length': 'Posisi itu di luar teks, loop tidak jalan.',
        }),
        slot('Siapkan pointer kanan.', 'let right = str.length - 1', {
          'let right = str.length': offByOne,
          'const right = str.length - 1': '`right` akan digeser, gunakan `let`.',
          'let right = 0': 'Kedua pointer di depan, loop tidak jalan.',
        }),
        slot('Ulangi selama pointer belum bertemu.', 'while (left < right)', {
          'while (left > right)': 'Syarat langsung salah, loop tidak jalan.',
          'if (left < right)': '`if` hanya mengecek satu pasangan.',
          'while (left === right)': 'Di awal kedua pointer terpisah, jadi loop tidak jalan.',
        }),
        slot('Baris yang mendeteksi pasangan yang gagal.', 'if (str[left] !== str[right])', {
          'if (str[left] === str[right])': 'Karakter yang sama justru mendukung palindrom.',
          'if (left !== right)': 'Bandingkan karakternya, bukan posisinya.',
          'if (str[left] !== str)': 'Satu karakter dibandingkan dengan seluruh teks.',
        }),
        slot('Keluar saat pasangan berbeda.', 'return false', {
          'return true': 'Pasangan berbeda berarti bukan palindrom.',
          break: '`break` hanya keluar dari loop, lalu fungsi mengembalikan `true`.',
          continue: 'Loop lanjut tanpa menggeser pointer: infinite loop.',
        }),
        moveLeftSlot(),
      ],
      trace,
    },
    prehard: {
      mission: 'Kosong total! Susun `isPalindrom(str)` token demi token, bandingkan dari kedua ujung menuju tengah.',
      headerLine: 'function isPalindrom(str) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        steps,
        's2',
        {
          while: 'Kali ini pakai dua penunjuk yang bergerak ke tengah. Nama penunjuk dari depan?',
          cermin: 'Kali ini cukup satu penghitung, pasangannya dihitung dari ujung. Nama penghitungnya?',
        },
        'i',
        { str: '`str` sudah dipakai sebagai parameter.', true: '`true` adalah nilai bawaan, tidak bisa jadi nama variabel.' },
        [
          ['=', 'Beri nilai awal.', { '===': '`===` membandingkan, bukan mengisi nilai.', '+=': 'Variabel baru belum punya nilai untuk ditambah.', '<': 'Ini bukan kondisi.' }],
          ['0', 'Posisi karakter paling depan.', { '1': 'Indeks string dimulai dari `0`.', str: 'Penghitung menyimpan angka posisi, bukan teks.', length: '`length` bukan variabel di sini.' }],
          ';',
          ['while', 'Ulangi selama belum sampai tengah teks. Keyword?', { if: '`if` hanya mengecek satu kali.', for: '`for` dipakai kalau penghitungnya dibuat di header. Di sini sudah dibuat.', return: 'Belum ada yang bisa dijawab.' }],
          '(',
          ['i', 'Apa yang diuji oleh syaratnya?', { str: 'Syarat loop menguji posisi.', length: '`length` bukan variabel di sini.', '0': 'Angka tetap tidak pernah berubah.' }],
          ['<', 'Lanjut selama belum mencapai tengah.', { '>': 'Syarat langsung salah, loop tidak jalan.', '===': 'Loop tidak jalan untuk teks yang tidak kosong.', '>=': 'Syarat langsung salah untuk teks yang panjang.' }],
          ['str', 'Tengah dihitung dari teks yang mana?', { i: 'Posisi tidak bisa menjadi batasnya sendiri.', length: '`length` harus diambil dari sebuah teks.', '0': 'Dengan batas `0` loop tidak jalan.' }],
          '.',
          ['length', 'Properti jumlah karakter.', { size: '`size` milik `Set`/`Map`.', count: 'String tidak punya properti `count`.', push: '`push` milik array.' }],
          ['/', 'Ambil setengahnya.', { '>': 'Itu pembanding, bukan hitungan.', '%': 'Itu sisa bagi, bukan setengah.', '<': 'Itu pembanding, bukan hitungan.' }],
          ['2', 'Dibagi berapa?', { '4': 'Berhenti terlalu cepat, pasangan dekat tengah terlewat.', str: 'Teks tidak bisa menjadi pembagi.', length: '`length` bukan variabel di sini.' }],
          ')', '{',
          ['if', 'Periksa sekali apakah pasangan karakter berbeda.', { for: 'Tidak perlu loop kedua.', else: 'Belum ada `if` sebelumnya.', return: 'Periksa dulu.' }],
          '(',
          ['str', 'Mulai dari teks sumber karakter depan.', { i: '`i` hanya posisi, bukan karakternya.', length: '`length` adalah jumlah karakter.', '0': 'Angka bukan sumber karakter.' }],
          '[',
          ['i', 'Posisi karakter depan.', { '0': 'Itu selalu karakter pertama.', length: '`length` bukan variabel di sini.', '1': 'Itu selalu karakter kedua.' }],
          ']',
          ['!==', 'Operator untuk mendeteksi ketidakcocokan.', { '===': 'Kita mencari yang berbeda.', '=': '`=` mengisi nilai, bukan membandingkan.', '<': 'Yang diperiksa sama atau tidak, bukan urutan hurufnya.' }],
          ['str', 'Teks sumber karakter pasangannya.', { i: '`i` hanya posisi.', length: '`length` adalah jumlah karakter.', '0': 'Angka bukan sumber karakter.' }],
          '[',
          ['str', 'Posisi pasangan dihitung dari panjang teks. Teks yang mana?', { i: 'Posisinya harus dihitung mundur dari ujung.', length: '`length` harus diambil dari sebuah teks.', '0': '`0` adalah ujung depan.' }],
          '.',
          ['length', 'Properti jumlah karakter.', { size: '`size` milik `Set`/`Map`.', count: 'String tidak punya properti `count`.', push: '`push` milik array.' }],
          ['-', 'Posisi terakhir lebih kecil dari jumlah karakter. Operator?', { '+': 'Itu melewati ujung teks.', '*': 'Perkalian tidak menghasilkan posisi pasangan.', '/': 'Pembagian tidak menghasilkan posisi pasangan.' }],
          ['1', 'Selisih jumlah karakter dengan posisi terakhir.', { '0': 'Off-by-one: posisi pertama yang dibaca ada di luar teks.', '2': 'Karakter terakhir akan terlewat.', length: '`length` bukan variabel di sini.' }],
          ['-', 'Geser pasangannya sejauh langkah dari depan. Operator?', { '+': 'Pasangannya jadi melewati ujung teks.', '*': 'Perkalian tidak menggeser posisi satu per satu.', '/': 'Membagi dengan `0` menghasilkan posisi yang tidak ada.' }],
          ['i', 'Digeser sejauh apa?', { '1': 'Pasangannya tidak ikut bergeser tiap putaran.', '0': 'Pasangannya selalu karakter terakhir.', length: '`length` bukan variabel di sini.' }],
          ']', ')', '{',
          ['return', 'Sudah pasti bukan palindrom. Keluar dari fungsi.', { break: '`break` hanya keluar dari loop, lalu fungsi mengembalikan `true`.', continue: '`continue` melompati penambahan penghitung.', const: 'Tidak perlu variabel baru.' }],
          ['false', 'Jawaban saat ada pasangan yang berbeda.', { true: 'Pasangan berbeda berarti bukan palindrom.', str: 'Yang diminta boolean.', '0': 'Yang diminta boolean.' }],
          ';', '}',
          ['i', 'Lanjut ke pasangan berikutnya. Variabel mana?', { str: 'Teks tidak diubah.', length: '`length` bukan variabel di sini.', '0': 'Angka tetap tidak bisa diubah.' }],
          ['++', 'Maju satu posisi.', { '--': 'Posisi jadi negatif, tidak pernah sampai tengah.', '===': '`===` hanya membandingkan, nilainya tidak berubah.', '+': '`+` saja tidak menyimpan nilai baru.' }],
          ';', '}',
          ['return', 'Semua pasangan cocok. Serahkan hasil.', { 'console.log': 'Pemanggil akan menerima `undefined`.', let: 'Tidak perlu variabel baru.', break: 'Sudah di luar loop.' }],
          ['true', 'Jawaban saat semua pasangan cocok.', { false: 'Semua cocok berarti palindrom.', str: 'Yang diminta boolean.', i: 'Yang diminta boolean.' }],
          ';',
        ],
      ),
      // No `<=`, `!=`, `+=`, `-=`, `++`, `--`, `return`: each would be a fair alternative at some step.
      pool: [
        'switch', 'function', 'new', 'break', 'continue', 'in', 'of', ':', '=>', '>', '===',
        'size', 'push', 'null', 'undefined', 'indexOf', '*', '%',
      ],
      traceByBranch: { while: trace, cermin: mirrorTrace },
    },
    hard: {
      mission: 'Tulis `isPalindrom(str)`: kembalikan `true` jika teks sama dibaca dari depan maupun belakang, selain itu `false`. Huruf besar/kecil dan spasi dibedakan, dan teks kosong dianggap palindrom.',
      starterCode: 'function isPalindrom(str) {\n  // Tulis algoritma versimu sendiri di sini\n  \n}',
      hints: [
        'Palindrom berarti karakter ke-k dari depan sama dengan karakter ke-k dari belakang.',
        'kiri = 0, kanan = panjang - 1\nselama kiri < kanan:\n  jika berbeda: kembalikan false\n  geser keduanya\nkembalikan true',
      ],
      tests: [
        { label: '"katak"', args: ['katak'], expected: true },
        { label: 'Genap: "abba"', args: ['abba'], expected: true },
        { label: '"rumah"', args: ['rumah'], expected: false },
        { label: 'String kosong: ""', args: [''], expected: true, isEdgeCase: true },
        { label: 'Satu huruf: "a"', args: ['a'], expected: true, isEdgeCase: true },
        { label: 'Beda di tengah: "abca"', args: ['abca'], expected: false, isEdgeCase: true },
        { label: 'Kapital dibedakan: "Aba"', args: ['Aba'], expected: false, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"kasur rusak"', args: ['kasur rusak'], expected: true },
        { label: 'Beda dekat tengah: "abcdefxcba"', args: ['abcdefxcba'], expected: false },
        { label: 'Spasi dibedakan: "ab a"', args: ['ab a'], expected: false },
      ],
      approaches: [
        { id: 'reverse', label: 'Balik & bandingkan', complexity: 'O(n)', pattern: /\.reverse\s*\(/, note: 'Butuh memori tambahan O(n).' },
        { id: 'two-pointers', label: 'Two pointers', complexity: 'O(n)', pattern: /\b(left|kiri|l|i)\s*<\s*(right|kanan|r|j)\b|<\s*(Math\.floor\s*\(\s*)?\w+\.length\s*\/\s*2/, note: 'Memori tambahan O(1).' },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\s*\(/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\s*\(/ },
      ],
      bestPracticeRules: [
        noVar,
        { id: 'case', pattern: /\.to(Lower|Upper)Case\s*\(/, message: 'Soal ini membedakan huruf besar dan kecil.', severity: 'bug' },
      ],
      samples: [
        { name: 'Two pointers', code: 'function isPalindrom(str) {\n  let left = 0;\n  let right = str.length - 1;\n  while (left < right) {\n    if (str[left] !== str[right]) {\n      return false;\n    }\n    left++;\n    right--;\n  }\n  return true;\n}', expectPass: true },
        { name: 'Reverse & compare', code: "function isPalindrom(str) {\n  return str.split('').reverse().join('') === str;\n}", expectPass: true },
        { name: 'Demo Bug (return true di dalam loop)', code: 'function isPalindrom(str) {\n  let left = 0;\n  let right = str.length - 1;\n  while (left < right) {\n    if (str[left] !== str[right]) return false;\n    return true;\n  }\n  return true;\n}', expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function isPalindrom(str) {
  let i = 0;
  {{0}} ({{1}}) {
    if (str[i] {{2}} str[{{3}}]) {
      return false;
    }
    {{4}};
  }
  return true;
}`),
      blanks: [
        whileSlot(),
        halfSlot(),
        slot('Kapan teks dipastikan bukan palindrom?', '!==', {
          '===': 'Karakter yang sama justru mendukung palindrom.',
          '=': '`=` mengisi nilai, bukan membandingkan.',
          '<': 'Yang diperiksa sama atau tidak, bukan urutan hurufnya.',
        }),
        slot('Posisi pasangan `str[i]`, dihitung dari ujung?', 'str.length - 1 - i', {
          'str.length - i': 'Off-by-one: saat `i = 0` posisinya di luar teks.',
          'str.length - 1': 'Selalu karakter terakhir, tidak ikut bergeser bersama `i`.',
          i: 'Karakter dibandingkan dengan dirinya sendiri.',
        }),
        nextSlot(),
      ],
      trace: mirrorTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function isPalindrom(str) {
  {{0}} i = {{1}};
  {{2}} ({{3}}) {
    if ({{4}}) {
      {{5}};
    }
    {{6}};
  }
  return true;
}`),
      blanks: [
        slot('Keyword untuk penghitung `i` yang akan berubah?', 'let', {
          const: '`i` bertambah tiap putaran, `const` membuatnya error.',
          function: 'Yang dibuat variabel, bukan fungsi.',
          return: '`return` langsung mengakhiri fungsi.',
        }),
        slot('Posisi awal `i`?', '0', {
          '1': 'Pasangan huruf terluar terlewat.',
          'str.length': 'Itu di luar teks, loop tidak jalan.',
          'str.length - 1': 'Itu sudah lewat tengah, loop tidak jalan untuk teks panjang.',
        }),
        whileSlot(),
        halfSlot(),
        slot('Kapan teks bukan palindrom?', 'str[i] !== str[str.length - 1 - i]', {
          'str[i] === str[str.length - 1 - i]': 'Karakter yang sama justru mendukung palindrom.',
          'str[i] !== str[str.length - i]': 'Off-by-one: saat `i = 0` posisinya di luar teks.',
          'str[i] !== str[i]': 'Selalu salah: karakter dibandingkan dengan dirinya sendiri.',
        }),
        slot('Statement saat pasangan berbeda?', 'return false', {
          'return true': 'Pasangan berbeda berarti bukan palindrom.',
          break: '`break` hanya keluar dari loop, lalu fungsi mengembalikan `true`.',
          continue: 'Loop lanjut tanpa menaikkan `i`: infinite loop.',
        }),
        nextSlot(),
      ],
      trace: mirrorTrace,
    }],
    challenge: [{
      mission: 'Susun `isPalindrom(str)` baris demi baris: cukup satu indeks `i`, dan pasangannya dihitung dari ujung.',
      lines: codeLines(`function isPalindrom(str) {
  {{0}};
  {{1}} {
    {{2}} {
      {{3}};
    }
    {{4}};
  }
  {{5}};
}`),
      blanks: [
        slot('Siapkan penghitung dari depan.', 'let i = 0', {
          'let i = 1': 'Pasangan huruf terluar terlewat.',
          'const i = 0': '`i` akan bertambah, `const` membuatnya error.',
          'let i = str.length': 'Itu di luar teks, loop tidak jalan.',
        }),
        slot('Ulangi sampai tengah teks.', 'while (i < str.length / 2)', {
          'while (i > str.length / 2)': 'Syarat langsung salah, loop tidak jalan.',
          'if (i < str.length / 2)': '`if` hanya mengecek satu pasangan.',
          'for (i < str.length / 2)': 'Header `for` butuh tiga bagian.',
        }),
        slot('Bandingkan karakter depan dengan pasangannya.', 'if (str[i] !== str[str.length - 1 - i])', {
          'if (str[i] === str[str.length - 1 - i])': 'Karakter yang sama justru mendukung palindrom.',
          'if (str[i] !== str[str.length - i])': 'Off-by-one: saat `i = 0` posisinya di luar teks.',
          'if (str[i] !== str[i])': 'Selalu salah: karakter dibandingkan dengan dirinya sendiri.',
        }),
        slot('Keluar saat pasangan berbeda.', 'return false', {
          'return true': 'Pasangan berbeda berarti bukan palindrom.',
          break: '`break` hanya keluar dari loop, lalu fungsi mengembalikan `true`.',
          continue: 'Loop lanjut tanpa menaikkan `i`: infinite loop.',
        }),
        nextSlot(),
        slot('Semua pasangan cocok.', 'return true', {
          'return false': 'Semua pasangan cocok berarti palindrom.',
          'return i': 'Yang diminta boolean, bukan posisi.',
          'return str': 'Yang diminta boolean, bukan teksnya.',
        }),
      ],
      trace: mirrorTrace,
    }],
  },
  practice: {
    read: {
      args: ['abcdba'],
      predict: { answer: false, wrong: [true] },
      purpose: slot('`left` dipakai untuk menyimpan apa?', 'Posisi huruf yang dibaca dari depan', {
        'Huruf yang dibaca dari depan': '`left` berisi angka. Hurufnya diambil dengan `str[left]`.',
        'Posisi huruf yang dibaca dari belakang': 'Posisi dari belakang disimpan di `right`.',
      }),
      frameLines: [[2, 3], [4, 5, 8, 9], [4, 5, 8, 9], [4, 5, 6]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 2,
        option: 'if (left < right)',
        inputs: [
          { args: ['abba'], got: true, expected: true },
          { args: ['abca'], got: true, expected: false },
          { args: ['abcd'], got: false, expected: false },
        ],
      },
      {
        tier: 'challenge',
        blank: 4,
        option: 'break',
        inputs: [
          { args: ['abcba'], got: true, expected: true },
          { args: ['abccba'], got: true, expected: true },
          { args: ['abcbda'], got: true, expected: false },
        ],
      },
    ],
    change: [
      {
        request: 'Teksnya sekarang boleh berisi angka dan spasi, dan semuanya ikut dibandingkan. Contoh: `1 2 1` → `true`.',
        tests: [
          { args: ['1 2 1'], expected: true },
          { args: ['12 1'], expected: false },
          { args: ['1 21'], expected: false },
          { args: ['2002'], expected: true },
        ],
        edits: [],
        lineHints: {
          1: 'Angka dan spasi di dalam teks tetap bagian dari teks yang sama.',
          3: 'Spasi ikut dihitung `length`, jadi ujung kanannya sudah tepat.',
          5: '`!==` membandingkan angka dan spasi sama seperti huruf.',
        },
        why: 'Tidak ada yang perlu diganti. Angka dan spasi di dalam teks dibaca dan dibandingkan seperti huruf.',
      },
      {
        request: 'Huruf besar dan kecil sekarang dianggap sama. Contoh: `Kodok` → `true`.',
        tests: [
          { args: ['Kodok'], expected: true },
          { args: ['kodoK'], expected: true },
          { args: ['AbBa'], expected: true },
          { args: ['Kodak'], expected: false },
        ],
        edits: [
          {
            line: 5,
            answer: 'if (str[left].toLowerCase() !== str[right].toLowerCase()) {',
            wrongHints: {
              'if (str[left].toLowerCase() !== str[right]) {': 'Huruf dari belakang tidak dikecilkan, jadi `kodoK` masih dijawab `false`.',
              'if (str.toLowerCase() !== str) {': 'Yang dibandingkan seluruh teks, bukan dua huruf di kedua ujung.',
            },
          },
        ],
        lineHints: {
          2: 'Posisi awalnya tetap. Yang berubah cara membandingkan hurufnya.',
          4: 'Kedua posisi tetap bergerak sampai bertemu.',
          8: 'Melangkah ke tengah tetap sama.',
        },
        alsoOk: {
          6: 'Bisa juga di sini, tapi lebih jelas kalau syarat yang membandingkan hurufnya yang diganti.',
        },
        missed: 'Coba `"kodoK"` dan `"Kodak"`. Jawabannya harus `true` dan `false`.',
        why: '`toLowerCase()` mengecilkan kedua huruf sebelum dibandingkan, jadi `K` dan `k` dianggap sama.',
      },
    ],
  },
  siblings: [
    {
      id: 'palindrome-number',
      title: 'Angka Palindrom',
      fnName: 'angkaPalindrom',
      leetcode: { number: 9, slug: 'palindrome-number' },
      mission: 'Kembalikan `true` jika bilangan bulat `x` sama dibaca dari depan maupun belakang. Bilangan negatif selalu `false` karena tandanya.',
      starterCode: 'function angkaPalindrom(x) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Angka bisa diperlakukan sebagai teks, lalu dibandingkan dari kedua ujung.',
        'teks = x sebagai teks\nkiri = 0, kanan = panjang - 1\nselama kiri < kanan:\n  jika berbeda: kembalikan false\n  geser keduanya\nkembalikan true',
      ],
      tests: [
        { label: '1331', args: [1331], expected: true },
        { label: '4512', args: [4512], expected: false },
        { label: 'Satu digit: 7', args: [7], expected: true, isEdgeCase: true },
        { label: 'Negatif: -55', args: [-55], expected: false, isEdgeCase: true },
        { label: 'Berakhiran nol: 90', args: [90], expected: false, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '0', args: [0], expected: true },
        { label: '86468', args: [86468], expected: true },
        { label: '123421', args: [123421], expected: false },
      ],
      approaches: [
        { id: 'math', label: 'Balik angkanya', complexity: 'O(digit)', pattern: /%\s*10\b/ },
        { id: 'reverse', label: 'Balik teks', complexity: 'O(digit)', pattern: /\.reverse\s*\(/ },
        { id: 'two-pointers', label: 'Two pointers', complexity: 'O(digit)', pattern: /\b(left|kiri|l|i)\s*<=?\s*(right|kanan|r|j)\b|\.length\s*\/\s*2/ },
        { id: 'loop', label: 'Pakai loop', complexity: 'O(digit)', pattern: /\b(while|for)\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Teks + dua pointer', code: 'function angkaPalindrom(x) {\n  const teks = String(x);\n  let kiri = 0;\n  let kanan = teks.length - 1;\n  while (kiri < kanan) {\n    if (teks[kiri] !== teks[kanan]) return false;\n    kiri++;\n    kanan--;\n  }\n  return true;\n}', expectPass: true },
      ],
    },
    {
      id: 'valid-palindrome',
      title: 'Kalimat Palindrom',
      fnName: 'kalimatPalindrom',
      leetcode: { number: 125, slug: 'valid-palindrome' },
      mission: 'Kembalikan `true` jika `teks` palindrom saat hanya huruf dan angkanya yang dibaca, tanpa membedakan huruf besar/kecil. Jika tidak ada huruf atau angka sama sekali, hasilnya juga `true`.',
      starterCode: 'function kalimatPalindrom(teks) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Bersihkan dulu teksnya: huruf kecil semua, buang selain huruf dan angka. Sisanya cek palindrom biasa.',
        'bersih = teks huruf kecil tanpa tanda baca dan spasi\nkiri = 0, kanan = panjang - 1\nselama kiri < kanan:\n  jika berbeda: kembalikan false\n  geser keduanya\nkembalikan true',
      ],
      tests: [
        { label: '"Ibu, ubi!"', args: ['Ibu, ubi!'], expected: true },
        { label: '"Kodok, katak?"', args: ['Kodok, katak?'], expected: false },
        { label: '"Kasur ini rusak."', args: ['Kasur ini rusak.'], expected: true },
        { label: 'Hanya tanda baca', args: [' ?! '], expected: true, isEdgeCase: true },
        { label: 'Angka ikut dihitung: "1a2"', args: ['1a2'], expected: false, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"Ma-lam"', args: ['Ma-lam'], expected: true },
        { label: '"Aku suka kopi"', args: ['Aku suka kopi'], expected: false },
        { label: '"12, 21"', args: ['12, 21'], expected: true },
      ],
      approaches: [
        { id: 'reverse', label: 'Bersihkan lalu balik', complexity: 'O(n)', pattern: /\.reverse\s*\(/ },
        { id: 'two-pointers', label: 'Two pointers', complexity: 'O(n)', pattern: /\b(left|kiri|l|i)\s*<=?\s*(right|kanan|r|j)\b|\.length\s*\/\s*2/ },
        { id: 'loop', label: 'Pakai loop', complexity: 'O(n)', pattern: /\b(while|for)\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Regex + dua pointer', code: "function kalimatPalindrom(teks) {\n  const bersih = teks.toLowerCase().replace(/[^a-z0-9]/g, '');\n  let kiri = 0;\n  let kanan = bersih.length - 1;\n  while (kiri < kanan) {\n    if (bersih[kiri] !== bersih[kanan]) return false;\n    kiri++;\n    kanan--;\n  }\n  return true;\n}", expectPass: true },
      ],
    },
  ],
};

export default lesson;
