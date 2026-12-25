import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../06-palindrome';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [number, sentence] = js.siblings;

const mission = 'Kembalikan `True` jika teks sama dibaca dari depan maupun belakang (huruf besar/kecil dibedakan).';
const array = [...'abcdba'];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { kiri: 0, kanan: 5 }, array, pointers: { kiri: 0, kanan: 5 }, note: "Teks `'abcdba'`: dua penunjuk dipasang di kedua ujung." },
  { stepLabel: 'Putaran 1', variables: { kiri: 1, kanan: 4 }, array, pointers: { kiri: 1, kanan: 4 }, note: '`a` sama dengan `a`, kedua penunjuk maju ke tengah.' },
  { stepLabel: 'Putaran 2', variables: { kiri: 2, kanan: 3 }, array, pointers: { kiri: 2, kanan: 3 }, note: '`b` sama dengan `b`, kedua penunjuk maju lagi.' },
  { stepLabel: 'Putaran 3', variables: { kiri: 2, kanan: 3 }, array, pointers: { kiri: 2, kanan: 3 }, note: '`c` berbeda dengan `d`, fungsi mengembalikan `False`.' },
];

const mirrorTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', cermin: '-' }, array, note: "Teks `'abcdba'`. `cermin` adalah posisi pasangan: `len(teks) - 1 - i`." },
  { stepLabel: 'Putaran 1', variables: { i: 0, cermin: 5 }, array, pointers: { i: 0, cermin: 5 }, note: '`a` sama dengan `a`, lanjut.' },
  { stepLabel: 'Putaran 2', variables: { i: 1, cermin: 4 }, array, pointers: { i: 1, cermin: 4 }, note: '`b` sama dengan `b`, lanjut.' },
  { stepLabel: 'Putaran 3', variables: { i: 2, cermin: 3 }, array, pointers: { i: 2, cermin: 3 }, note: '`c` berbeda dengan `d`, fungsi mengembalikan `False`.' },
];

// --- Slots ---

const rightSlot = () => slot('Posisi awal `kanan`?', 'len(teks) - 1', {
  'len(teks)': 'Posisi itu di luar teks: `IndexError`.',
  '0': 'Itu posisi huruf pertama: loop tidak jalan.',
  'len(teks) - 2': 'Huruf terakhir terlewat, `abba` malah dijawab `False`.',
});
const whileSlot = () => slot('Kata yang mengulang selama syaratnya benar?', 'while', {
  if: '`if` hanya memeriksa satu pasangan.',
  for: '`for` butuh `in`, di sini kodenya error.',
  else: '`else` tidak menerima syarat, kodenya error.',
});
const condSlot = () => slot('Kapan masih ada pasangan yang perlu dicek?', 'kiri < kanan', {
  'kiri > kanan': 'Untuk teks berisi, loop tidak jalan.',
  'kiri == kanan': 'Di awal keduanya terpisah, jadi loop tidak jalan.',
  'kanan < len(teks)': 'Loop tidak berhenti di tengah. Palindrom seperti `abba` berakhir `IndexError`.',
});
const mismatchSlot = () => slot('Kapan teks bukan palindrom?', 'teks[kiri] != teks[kanan]', {
  'teks[kiri] == teks[kanan]': 'Huruf yang sama justru mendukung palindrom.',
  'kiri != kanan': 'Yang dibandingkan posisinya, bukan hurufnya.',
  'teks[kiri] != teks': 'Satu huruf dibandingkan dengan seluruh teks.',
});
const moveSlot = () => slot('Geser `kiri` ke tengah.', 'kiri += 1', {
  'kiri -= 1': '`kiri` jadi `-1`, di Python itu huruf terakhir: `abba` dijawab `False`.',
  'kanan += 1': 'Saling batal dengan `kanan -= 1`, loop bisa tidak berhenti.',
  'kiri + 1': 'Hasilnya tidak disimpan, `kiri` tetap di tempat.',
});
const stopSlot = () => slot('Apa yang dilakukan saat pasangannya berbeda?', 'return False', {
  'return True': 'Pasangan berbeda berarti bukan palindrom.',
  break: '`break` hanya keluar dari loop, lalu fungsi menjawab `True`.',
  continue: 'Loop diulang tanpa menggeser penunjuk, tidak pernah berhenti.',
});
const endSlot = () => slot('Baris setelah loop selesai.', 'return True', {
  'return False': 'Semua pasangan cocok berarti palindrom.',
  'return teks': 'Yang diminta `True` atau `False`, bukan teksnya.',
  'print(True)': 'Hanya dicetak, hasil fungsinya `None`.',
});

const forSlot = () => slot('Kata untuk mengulang posisi satu per satu?', 'for', {
  while: '`while` tidak mengisi `i`, jadi kodenya berhenti dengan `NameError`.',
  if: '`if` tidak mengisi `i`, jadi kodenya berhenti dengan `NameError`.',
  with: '`with` tidak mengisi `i`, jadi kodenya berhenti dengan `NameError`.',
});
const halfSlot = () => slot('Cukup periksa sampai tengah teks. Posisi yang mana?', 'range(len(teks) // 2)', {
  'range(len(teks) // 4)': 'Berhenti terlalu cepat, pasangan dekat tengah terlewat.',
  'len(teks) // 2': 'Itu satu angka, tidak bisa ditelusuri: `TypeError`.',
  'range(len(teks) / 2)': '`/` menghasilkan desimal, `range` menolaknya: `TypeError`.',
});
const mirrorSlot = () => slot('Posisi pasangan `teks[i]`, dihitung dari ujung?', 'len(teks) - 1 - i', {
  'len(teks) - i': 'Saat `i` = `0` posisinya di luar teks: `IndexError`.',
  'len(teks) - 1': 'Selalu huruf terakhir, tidak ikut bergeser.',
  i: 'Huruf dibandingkan dengan dirinya sendiri.',
});
const skipSlot = () => slot('Apa yang dilakukan saat pasangannya berbeda?', 'return False', {
  'return True': 'Pasangan berbeda berarti bukan palindrom.',
  break: '`break` hanya keluar dari loop, lalu fungsi menjawab `True`.',
  continue: 'Loop lanjut ke pasangan berikutnya, lalu fungsi menjawab `True`.',
});

// --- Pre-Hard ---

const assign = (name: string): Link => ['=', `Beri nilai awal untuk \`${name}\`.`, { '==': '`==` membandingkan, bukan mengisi.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }];

const length = (ask: string): Link[] => [
  ['len', ask, { sum: '`sum` tidak bisa menjumlahkan huruf: error.', range: '`range` tidak menerima teks: error.', str: '`str` memberi teks, bukan banyaknya huruf.' }],
  '(',
  ['teks', 'Panjang dari apa?', { i: '`i` tidak punya panjang: error.', len: '`len` tidak bisa menghitung dirinya: error.', '0': 'Angka tidak punya panjang: error.' }],
  ')',
];

const startIf: Link = ['if', 'Satu pasangan diperiksa sekali. Mulai dengan?', {
  [OUT]: 'Loop ini belum punya isi.',
  else: 'Belum ada `if` sebelumnya.',
  for: '`for` butuh `in`, di sini kodenya error.',
}];

const differs: Link = ['!=', 'Perbandingan untuk pasangan yang tidak cocok?', {
  '==': 'Yang dicari justru pasangan yang berbeda.',
  '=': '`=` mengisi nilai, di sini kodenya error.',
  '<': 'Yang diperiksa sama atau tidak, bukan urutan hurufnya.',
}];

const fail: Link[] = [
  ['return', 'Sudah pasti bukan palindrom. Keluar dari fungsi dengan?', { break: '`break` tidak bisa membawa jawaban, kodenya error.', continue: '`continue` tidak bisa membawa jawaban, kodenya error.', print: 'Di Python `print` butuh kurung, kodenya error.' }],
  ['False', 'Jawaban saat ada pasangan yang berbeda?', { True: 'Pasangan berbeda berarti bukan palindrom.', teks: 'Yang diminta `True` atau `False`.', None: 'Yang diminta `False`, bukan `None`.' }],
];

const done: Link[] = [
  ['return', 'Semua pasangan cocok. Serahkan hasil dengan?', { print: 'Tanpa kurung, `print` membuat kodenya error.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan satu jawaban.' }],
  ['True', 'Jawaban saat semua pasangan cocok?', { False: 'Semua cocok berarti palindrom.', teks: 'Yang diminta `True` atau `False`.', None: 'Yang diminta `True`, bukan `None`.' }],
];

const steps = pyChain([
  ['kiri', 'Siapkan penunjuk yang mulai dari depan. Namanya?', { teks: '`teks` sudah dipakai sebagai parameter.', return: '`return` bukan nama variabel.' }],
  assign('kiri'),
  ['0', 'Posisi huruf paling depan?', { '1': 'Huruf pertama tidak pernah diperiksa.', teks: 'Penunjuk menyimpan angka posisi, bukan teks.', len: '`len` bukan angka posisi.' }],
  NL,
  ['kanan', 'Penunjuk kedua, mulai dari belakang. Namanya?', { kiri: '`kiri` akan tertimpa.', teks: '`teks` akan tertimpa angka.', return: '`return` bukan nama variabel.' }],
  assign('kanan'),
  ...length('Posisi belakang dihitung dari banyaknya huruf. Pakai apa?'),
  ['-', 'Posisi terakhir lebih kecil dari banyaknya huruf. Tandanya?', { '+': 'Posisinya di luar teks: `IndexError`.', '*': 'Posisinya tetap di luar teks: `IndexError`.', '//': 'Posisinya tetap di luar teks: `IndexError`.' }],
  ['1', 'Selisihnya berapa?', { '0': 'Posisinya di luar teks: `IndexError`.', '2': 'Huruf terakhir terlewat.', kiri: '`kiri` bernilai `0`: posisinya di luar teks.' }],
  NL,
  ['while', 'Ulangi selama kedua penunjuk belum bertemu. Dengan?', { if: '`if` hanya memeriksa satu pasangan.', for: '`for` butuh `in`, di sini kodenya error.', return: 'Belum ada yang diperiksa.' }],
  ['kiri', 'Syaratnya ditulis mulai dari penunjuk depan. Namanya?', { teks: 'Teks tidak bisa dibandingkan dengan angka: error.', kanan: '`kanan` itu penunjuk belakang, ditulis sesudah tandanya.', len: '`len` bukan angka.' }],
  ['<', 'Lanjut selama yang depan masih sebelum yang belakang. Tandanya?', { '>': 'Untuk teks berisi, loop tidak jalan.', '==': 'Di awal keduanya terpisah, jadi loop tidak jalan.', '>=': 'Untuk teks panjang, syaratnya salah sejak awal.' }],
  ['kanan', 'Dibandingkan dengan apa?', { teks: 'Angka tidak bisa dibandingkan dengan teks: error.', '0': 'Loop tidak jalan sama sekali.', len: '`len` bukan angka: error.' }],
  ':',
  startIf,
  ['teks', 'Huruf depan diambil dari mana?', { kiri: '`kiri` hanya angka, tidak punya posisi.', len: '`len` bukan teks: error.', kanan: '`kanan` hanya angka, tidak punya posisi.' }],
  '[',
  ['kiri', 'Posisi huruf depan?', { kanan: 'Huruf belakang dibandingkan dengan dirinya sendiri.', '0': 'Selalu huruf pertama yang diambil.', len: '`len` bukan angka posisi.' }],
  ']',
  differs,
  ['teks', 'Huruf pembandingnya diambil dari mana?', { kanan: '`kanan` hanya angka, tidak punya posisi.', kiri: '`kiri` hanya angka, tidak punya posisi.', len: '`len` bukan teks: error.' }],
  '[',
  ['kanan', 'Posisi huruf belakang?', { kiri: 'Huruf dibandingkan dengan dirinya sendiri.', '0': 'Selalu dibandingkan dengan huruf pertama.', len: '`len` bukan angka posisi.' }],
  ']',
  ':',
  ...fail,
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { return: 'Baris setelah `return` di cabang ini tidak pernah jalan.', else: '`else` harus sejajar dengan `if`.', kiri: 'Penunjuk digeser saat hurufnya cocok, di luar cabang ini.' }),
  ['kiri', 'Pasangan ini cocok. Geser penunjuk depan lebih dulu. Namanya?', { kanan: '`kanan` itu penunjuk belakang, digeser sesudahnya.', teks: 'Teks tidak bisa ditambah angka: error.', return: 'Belum semua pasangan diperiksa.' }],
  ['+=', 'Majukan nilainya dengan?', { '-=': '`kiri` malah mundur ke belakang teks.', '==': '`==` hanya membandingkan.', '+': 'Hasilnya tidak disimpan.' }],
  ['1', 'Maju berapa?', { '2': 'Satu huruf terlewat.', '0': '`kiri` tidak pernah maju.', kiri: '`kiri` mulai `0`, jadi tidak pernah maju.' }],
  NL,
  ['kanan', 'Sekarang penunjuk satunya.', { kiri: 'Saling batal dengan baris sebelumnya, loop tidak berhenti.', teks: 'Teks tidak bisa dikurangi angka: error.', [OUT]: 'Penunjuk belakang juga harus digeser di dalam loop.' }],
  ['-=', 'Mundurkan nilainya dengan?', { '+=': '`kanan` keluar dari teks.', '==': '`==` hanya membandingkan.', '-': 'Hasilnya tidak disimpan.' }],
  ['1', 'Mundur berapa?', { '2': 'Satu huruf terlewat.', '0': '`kanan` tidak pernah mundur.', kanan: '`kanan` jadi `0`, sisanya tidak diperiksa dengan benar.' }],
  NL,
  leave('Kedua penunjuk sudah digeser. Lalu?', { return: '`return` di dalam loop berhenti setelah satu pasangan.', else: 'Tidak ada `if` yang butuh `else` di sini.', kiri: '`kiri` sudah digeser.' }),
  ...done,
]);

const mirrorRest: Link[] = [
  ['i', 'Nama untuk posisi dari depan?', { teks: '`teks` akan tertimpa angka.', len: '`len` akan tertimpa, lalu error.', kanan: 'Lalu `i` di baris lain belum dibuat: `NameError`.' }],
  ['in', 'Ambil posisinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['range', 'Pembuat deret angka posisi?', { len: '`len` hanya menghitung satu benda: error.', list: '`list` tidak bisa mengisi dari satu angka: error.', teks: '`teks` bukan fungsi: error.' }],
  '(',
  ...length('Tengah dihitung dari banyaknya huruf. Pakai apa?'),
  ['//', 'Ambil setengahnya, hasilnya angka bulat.', { '/': 'Hasilnya desimal, `range` menolaknya.', '%': 'Sisa bagi, bukan setengah: pasangan terlewat.', '*': 'Posisinya sampai keluar teks: `IndexError`.' }],
  ['2', 'Dibagi berapa?', { '4': 'Pasangan dekat tengah terlewat.', '0': 'Membagi dengan `0` error.', len: '`len` bukan angka: error.' }],
  ')',
  ':',
  startIf,
  ['teks', 'Huruf depan diambil dari mana?', { i: '`i` hanya angka, tidak punya posisi.', len: '`len` bukan teks: error.', range: '`range` bukan teks: error.' }],
  '[',
  ['i', 'Posisi huruf depan?', { '0': 'Selalu huruf pertama yang diambil.', '1': 'Selalu huruf kedua yang diambil.', len: '`len` bukan angka posisi.' }],
  ']',
  differs,
  ['teks', 'Huruf pasangannya diambil dari mana?', { i: '`i` hanya angka, tidak punya posisi.', len: '`len` bukan teks: error.', range: '`range` bukan teks: error.' }],
  '[',
  ...length('Posisi pasangan dihitung dari banyaknya huruf. Pakai apa?'),
  ['-', 'Mundur dari banyaknya huruf. Tandanya?', { '+': 'Posisinya di luar teks: `IndexError`.', '*': 'Posisinya di luar teks: `IndexError`.', '//': 'Posisinya di luar teks: `IndexError`.' }],
  ['1', 'Mundur berapa agar kena huruf terakhir?', { '0': 'Posisinya di luar teks: `IndexError`.', '2': 'Huruf terakhir terlewat.', i: 'Saat `i` = `0` posisinya di luar teks.' }],
  ['-', 'Pasangannya juga bergeser tiap putaran. Tandanya?', { '+': 'Posisinya keluar teks: `IndexError`.', '*': 'Posisinya salah: bisa keluar teks.', '//': 'Saat `i` = `0` terjadi pembagian dengan nol.' }],
  ['i', 'Digeser sejauh apa?', { '1': 'Pasangannya tidak ikut bergeser tiap putaran.', '0': 'Pasangannya selalu huruf terakhir.', len: '`len` bukan angka: error.' }],
  ']',
  ':',
  ...fail,
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { return: 'Baris setelah `return` di cabang ini tidak pernah jalan.', else: '`else` harus sejajar dengan `if`.', i: '`for` sudah menggerakkan `i`.' }),
  leave('Setelah `if`, tidak ada lagi yang dikerjakan untuk satu posisi. Lalu?', { return: '`return` di dalam loop berhenti setelah satu pasangan.', break: '`break` menghentikan loop di putaran pertama.', i: '`for` sudah menggerakkan `i`.' }),
  ...done,
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };
const sliced = /\[\s*:\s*:\s*-\s*1\s*\]|\breversed\s*\(/;
const pointers = /\b(kiri|left|l|i)\s*<=?\s*(kanan|right|r|j)\b|len\s*\(\s*\w+\s*\)\s*\/\/\s*2/;

const lesson: AlgorithmLesson = {
  id: 'palindrome',
  fnName: 'is_palindrom',
  langNotes: [
    '`teks[-1]` di Python berarti huruf paling belakang. Di JavaScript `str[-1]` menghasilkan `undefined`.',
    '`//` di Python membagi lalu membuang sisanya. Di JavaScript `//` justru awal komentar.',
    'Python tidak punya `++` dan `--`. Untuk maju satu langkah tulis `kiri += 1`.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def is_palindrom(teks):
    kiri = {{0}}
    kanan = {{1}}
    while kiri < kanan:
        if teks[kiri] {{2}} teks[kanan]:
            return False
        kiri += 1
        kanan -= 1
    return True`, 'py'),
      blanks: [
        slot('Posisi awal `kiri`?', '0', {
          '1': 'Huruf pertama tidak pernah diperiksa.',
          'len(teks)': 'Loop tidak jalan, semua teks dijawab `True`.',
        }),
        slot('Posisi awal `kanan`?', 'len(teks) - 1', {
          'len(teks)': 'Posisi itu di luar teks: `IndexError`.',
          '0': 'Itu posisi huruf pertama: loop tidak jalan.',
        }),
        slot('Kapan teks dipastikan bukan palindrom?', '!=', {
          '==': 'Huruf yang sama justru mendukung palindrom.',
          '=': '`=` mengisi nilai, di sini kodenya error.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`def is_palindrom(teks):
    kiri = 0
    kanan = {{0}}
    {{1}} {{2}}:
        if {{3}}:
            return False
        {{4}}
        kanan -= 1
    return True`, 'py'),
      blanks: [rightSlot(), whileSlot(), condSlot(), mismatchSlot(), moveSlot()],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`def is_palindrom(teks):
    kiri = 0
    kanan = {{0}}
    {{1}} {{2}}:
        if {{3}}:
            {{4}}
        {{5}}
        kanan -= 1
    {{6}}`, 'py'),
      blanks: [rightSlot(), whileSlot(), condSlot(), mismatchSlot(), stopSlot(), moveSlot(), endSlot()],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`def is_palindrom(teks):
    {{0}}
    {{1}}
    {{2}}:
        {{3}}:
            {{4}}
        {{5}}
        kanan -= 1
    return True`, 'py'),
      blanks: [
        slot('Siapkan penunjuk depan.', 'kiri = 0', {
          'kiri = 1': 'Huruf pertama tidak pernah diperiksa.',
          'kiri = len(teks)': 'Loop tidak jalan, semua teks dijawab `True`.',
          'kiri = teks[0]': 'Yang tersimpan huruf, bukan posisi: error.',
        }),
        slot('Siapkan penunjuk belakang.', 'kanan = len(teks) - 1', {
          'kanan = len(teks)': 'Posisi itu di luar teks: `IndexError`.',
          'kanan = 0': 'Kedua penunjuk di depan, loop tidak jalan.',
          'kanan = len(teks) - 2': 'Huruf terakhir terlewat.',
        }),
        slot('Ulangi selama penunjuk belum bertemu.', 'while kiri < kanan', {
          'while kiri > kanan': 'Untuk teks berisi, loop tidak jalan.',
          'if kiri < kanan': '`if` hanya memeriksa satu pasangan.',
          'while kiri == kanan': 'Di awal keduanya terpisah, jadi loop tidak jalan.',
        }),
        slot('Baris yang mendeteksi pasangan yang gagal.', 'if teks[kiri] != teks[kanan]', {
          'if teks[kiri] == teks[kanan]': 'Huruf yang sama justru mendukung palindrom.',
          'if kiri != kanan': 'Yang dibandingkan posisinya, bukan hurufnya.',
          'if teks[kiri] != teks': 'Satu huruf dibandingkan dengan seluruh teks.',
        }),
        stopSlot(),
        moveSlot(),
      ],
      trace,
    },
    prehard: {
      lang: 'py',
      mission: 'Kosong total! Susun `is_palindrom(teks)` potong demi potong, bandingkan dari kedua ujung menuju tengah.',
      headerLine: 'def is_palindrom(teks):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's1',
        {
          dua: 'Kali ini pakai dua penunjuk yang bergerak ke tengah. Nama penunjuk dari depan?',
          cermin: 'Kali ini cukup satu posisi, pasangannya dihitung dari ujung. Kata pembuka perulangannya?',
        },
        'for',
        { return: 'Belum ada yang diperiksa.', teks: '`teks` sudah dipakai sebagai parameter.' },
        mirrorRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { dua: trace, cermin: mirrorTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission: 'Tulis `is_palindrom(teks)`: kembalikan `True` jika teks sama dibaca dari depan maupun belakang, selain itu `False`. Huruf besar/kecil dan spasi dibedakan, dan teks kosong dianggap palindrom.',
      starterCode: 'def is_palindrom(teks):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Palindrom berarti huruf ke-k dari depan sama dengan huruf ke-k dari belakang.',
        'kiri = 0, kanan = panjang - 1\nselama kiri < kanan:\n  jika berbeda: jawab tidak\n  geser keduanya\njawab ya',
      ],
      approaches: [
        { id: 'reverse', label: 'Balik & bandingkan', complexity: 'O(n)', pattern: sliced, note: 'Butuh memori tambahan O(n).' },
        { id: 'two-pointers', label: 'Two pointers', complexity: 'O(n)', pattern: pointers, note: 'Memori tambahan O(1).' },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [
        { id: 'case', pattern: /\.(lower|upper|casefold)\s*\(/, message: 'Soal ini membedakan huruf besar dan kecil.', severity: 'bug' },
        noPrint,
      ],
      samples: [
        { name: 'Two pointers', code: 'def is_palindrom(teks):\n    kiri = 0\n    kanan = len(teks) - 1\n    while kiri < kanan:\n        if teks[kiri] != teks[kanan]:\n            return False\n        kiri += 1\n        kanan -= 1\n    return True', expectPass: true },
        { name: 'Irisan terbalik', code: 'def is_palindrom(teks):\n    return teks == teks[::-1]', expectPass: true },
        { name: 'reversed', code: "def is_palindrom(teks):\n    return ''.join(reversed(teks)) == teks", expectPass: true },
        { name: 'for', code: 'def is_palindrom(teks):\n    for i in range(len(teks) // 2):\n        if teks[i] != teks[-1 - i]:\n            return False\n    return True', expectPass: true },
        { name: 'Demo Bug (return True di dalam loop)', code: 'def is_palindrom(teks):\n    kiri = 0\n    kanan = len(teks) - 1\n    while kiri < kanan:\n        if teks[kiri] != teks[kanan]:\n            return False\n        return True\n    return True', expectPass: false },
      ],
    },
  },
  altTiers: {
    // one position and its mirror
    medium: [{
      mission,
      lines: codeLines(`def is_palindrom(teks):
    {{0}} i in {{1}}:
        if teks[i] {{2}} teks[{{3}}]:
            {{4}}
    return True`, 'py'),
      blanks: [
        forSlot(),
        halfSlot(),
        slot('Kapan teks dipastikan bukan palindrom?', '!=', {
          '==': 'Huruf yang sama justru mendukung palindrom.',
          '=': '`=` mengisi nilai, di sini kodenya error.',
          '<': 'Yang diperiksa sama atau tidak, bukan urutan hurufnya.',
        }),
        mirrorSlot(),
        skipSlot(),
      ],
      trace: mirrorTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def is_palindrom(teks):
    for i in {{0}}:
        if {{1}} != {{2}}:
            {{3}}
    {{4}}`, 'py'),
      blanks: [
        halfSlot(),
        slot('Huruf dari depan?', 'teks[i]', {
          i: 'Yang dibandingkan angka posisi dengan huruf: selalu berbeda.',
          teks: 'Seluruh teks dibandingkan dengan satu huruf.',
          'teks[0]': 'Selalu huruf pertama yang dibandingkan.',
        }),
        slot('Huruf pasangannya dari belakang?', 'teks[len(teks) - 1 - i]', {
          'teks[len(teks) - i]': 'Saat `i` = `0` posisinya di luar teks: `IndexError`.',
          'teks[i]': 'Huruf dibandingkan dengan dirinya sendiri.',
          'teks[i - 1]': '`teks[-1]` memang huruf terakhir, tapi putaran berikutnya membaca dari depan.',
        }),
        skipSlot(),
        endSlot(),
      ],
      trace: mirrorTrace,
    }],
    challenge: [{
      mission: 'Susun `is_palindrom(teks)` baris demi baris: cukup satu posisi `i`, dan pasangannya dihitung dari ujung.',
      lines: codeLines(`def is_palindrom(teks):
    {{0}}:
        {{1}}:
            {{2}}
    {{3}}`, 'py'),
      blanks: [
        slot('Ulangi sampai tengah teks.', 'for i in range(len(teks) // 2)', {
          'for i in range(len(teks) // 4)': 'Pasangan dekat tengah terlewat.',
          'for i in len(teks) // 2': 'Satu angka tidak bisa ditelusuri: `TypeError`.',
          'if i < len(teks) // 2': '`i` belum punya nilai: `NameError`.',
        }),
        slot('Bandingkan huruf depan dengan pasangannya.', 'if teks[i] != teks[len(teks) - 1 - i]', {
          'if teks[i] == teks[len(teks) - 1 - i]': 'Huruf yang sama justru mendukung palindrom.',
          'if teks[i] != teks[len(teks) - i]': 'Saat `i` = `0` posisinya di luar teks: `IndexError`.',
          'if teks[i] != teks[i]': 'Selalu salah: huruf dibandingkan dengan dirinya sendiri.',
        }),
        skipSlot(),
        endSlot(),
      ],
      trace: mirrorTrace,
    }],
  },
  practice: {
    read: {
      args: ['abcdba'],
      predict: js.practice!.read.predict,
      purpose: slot('`kiri` dipakai untuk menyimpan apa?', 'Posisi huruf yang dibaca dari depan', {
        'Huruf yang dibaca dari depan': '`kiri` berisi angka. Hurufnya diambil dengan `teks[kiri]`.',
        'Posisi huruf yang dibaca dari belakang': 'Posisi dari belakang disimpan di `kanan`.',
      }),
      frameLines: [[2, 3], [4, 5, 7, 8], [4, 5, 7, 8], [4, 5, 6]],
    },
    test: [
      { ...js.practice!.test[0], option: 'if kiri < kanan' },
      js.practice!.test[1],
    ],
    change: [
      {
        ...js.practice!.change[0],
        request: 'Teksnya sekarang boleh berisi angka dan spasi, dan semuanya ikut dibandingkan. Contoh: `1 2 1` → `True`.',
        lineHints: {
          1: 'Angka dan spasi di dalam teks tetap bagian dari teks yang sama.',
          3: 'Spasi ikut dihitung `len`, jadi ujung kanannya sudah tepat.',
          5: '`!=` membandingkan angka dan spasi sama seperti huruf.',
        },
      },
      {
        request: 'Huruf besar dan kecil sekarang dianggap sama. Contoh: `Kodok` → `True`.',
        tests: js.practice!.change[1].tests,
        edits: [
          {
            line: 5,
            answer: 'if teks[kiri].lower() != teks[kanan].lower():',
            wrongHints: {
              'if teks[kiri].lower() != teks[kanan]:': 'Huruf dari belakang tidak dikecilkan, jadi `kodoK` masih dijawab `False`.',
              'if teks.lower() != teks:': 'Yang dibandingkan seluruh teks, bukan dua huruf di kedua ujung.',
            },
          },
        ],
        lineHints: js.practice!.change[1].lineHints,
        alsoOk: js.practice!.change[1].alsoOk,
        missed: 'Coba `"kodoK"` dan `"Kodak"`. Jawabannya harus `True` dan `False`.',
        why: '`lower()` mengecilkan kedua huruf sebelum dibandingkan, jadi `K` dan `k` dianggap sama.',
      },
    ],
  },
  siblings: [
    {
      ...number,
      fnName: 'angka_palindrom',
      mission: 'Kembalikan `True` jika bilangan bulat `x` sama dibaca dari depan maupun belakang. Bilangan negatif selalu `False` karena tandanya.',
      starterCode: 'def angka_palindrom(x):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Angka bisa diperlakukan sebagai teks, lalu dibandingkan dari kedua ujung.',
        'teks = x sebagai teks\nkiri = 0, kanan = panjang - 1\nselama kiri < kanan:\n  jika berbeda: jawab tidak\n  geser keduanya\njawab ya',
      ],
      approaches: [
        { id: 'math', label: 'Balik angkanya', complexity: 'O(digit)', pattern: /%\s*10\b/ },
        { id: 'reverse', label: 'Balik teks', complexity: 'O(digit)', pattern: sliced },
        { id: 'two-pointers', label: 'Two pointers', complexity: 'O(digit)', pattern: pointers },
        { id: 'loop', label: 'Pakai loop', complexity: 'O(digit)', pattern: /\b(while|for)\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Teks + dua pointer', code: 'def angka_palindrom(x):\n    teks = str(x)\n    kiri = 0\n    kanan = len(teks) - 1\n    while kiri < kanan:\n        if teks[kiri] != teks[kanan]:\n            return False\n        kiri += 1\n        kanan -= 1\n    return True', expectPass: true },
      ],
    },
    {
      ...sentence,
      fnName: 'kalimat_palindrom',
      mission: 'Kembalikan `True` jika `teks` palindrom saat hanya huruf dan angkanya yang dibaca, tanpa membedakan huruf besar/kecil. Jika tidak ada huruf atau angka sama sekali, hasilnya juga `True`.',
      starterCode: 'def kalimat_palindrom(teks):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Bersihkan dulu teksnya: huruf kecil semua, buang selain huruf dan angka. Sisanya cek palindrom biasa.',
        'bersih = teks huruf kecil tanpa tanda baca dan spasi\nkiri = 0, kanan = panjang - 1\nselama kiri < kanan:\n  jika berbeda: jawab tidak\n  geser keduanya\njawab ya',
      ],
      approaches: [
        { id: 'reverse', label: 'Bersihkan lalu balik', complexity: 'O(n)', pattern: sliced },
        { id: 'two-pointers', label: 'Two pointers', complexity: 'O(n)', pattern: pointers },
        { id: 'loop', label: 'Pakai loop', complexity: 'O(n)', pattern: /\b(while|for)\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Saring + dua pointer', code: "def kalimat_palindrom(teks):\n    bersih = ''\n    for huruf in teks.lower():\n        if huruf.isalnum():\n            bersih += huruf\n    kiri = 0\n    kanan = len(bersih) - 1\n    while kiri < kanan:\n        if bersih[kiri] != bersih[kanan]:\n            return False\n        kiri += 1\n        kanan -= 1\n    return True", expectPass: true },
      ],
    },
  ],
};

export default lesson;
