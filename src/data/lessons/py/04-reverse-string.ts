import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../04-reverse-string';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [words, integer] = js.siblings;

const mission = 'Kembalikan `teks` dengan urutan hurufnya terbalik. Huruf besar/kecil tetap, dan teks boleh kosong.';

const chars = ['a', 'b', 'c'];
const start: TraceFrame = { stepLabel: 'Awal', variables: { teks: 'abc', i: '-', hasil: '' }, array: chars, note: '`hasil` dimulai sebagai teks kosong.' };

const fromBack: TraceFrame[] = [
  start,
  { stepLabel: 'i = 2', variables: { teks: 'abc', i: 2, hasil: 'c' }, array: chars, pointers: { i: 2 }, note: 'Mulai dari huruf terakhir, `teks[2]`.' },
  { stepLabel: 'i = 1', variables: { teks: 'abc', i: 1, hasil: 'cb' }, array: chars, pointers: { i: 1 }, note: 'Tambahkan `teks[1]` di belakang `hasil`.' },
  { stepLabel: 'i = 0', variables: { teks: 'abc', i: 0, hasil: 'cba' }, array: chars, pointers: { i: 0 }, note: 'Huruf paling depan ditambahkan terakhir.' },
];

const trace: TraceFrame[] = [
  ...fromBack,
  { stepLabel: 'Selesai', variables: { teks: 'abc', i: 0, hasil: 'cba' }, array: chars, note: '`range` sudah habis, hasilnya `\'cba\'`.' },
];

const whileTrace: TraceFrame[] = [
  ...fromBack,
  { stepLabel: 'Selesai', variables: { teks: 'abc', i: -1, hasil: 'cba' }, array: chars, note: '`i >= 0` salah, hasilnya `\'cba\'`.' },
];

const countDownTrace: TraceFrame[] = [
  start,
  { stepLabel: 'i = 3', variables: { teks: 'abc', i: 3, hasil: 'c' }, array: chars, pointers: { 'i - 1': 2 }, note: 'Ambil `teks[i - 1]`, yaitu `teks[2]`.' },
  { stepLabel: 'i = 2', variables: { teks: 'abc', i: 2, hasil: 'cb' }, array: chars, pointers: { 'i - 1': 1 }, note: 'Tambahkan `teks[1]` di belakang `hasil`.' },
  { stepLabel: 'i = 1', variables: { teks: 'abc', i: 1, hasil: 'cba' }, array: chars, pointers: { 'i - 1': 0 }, note: 'Tambahkan `teks[0]`, huruf paling depan.' },
  { stepLabel: 'Selesai', variables: { teks: 'abc', i: 1, hasil: 'cba' }, array: chars, note: '`range` berhenti sebelum `0`, hasilnya `\'cba\'`.' },
];

const letterTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { teks: 'abc', huruf: '-', hasil: '' }, array: chars, note: '`hasil` dimulai sebagai teks kosong.' },
  { stepLabel: "huruf = 'a'", variables: { teks: 'abc', huruf: 'a', hasil: 'a' }, array: chars, pointers: { huruf: 0 }, note: "`'a'` ditaruh di depan `hasil`." },
  { stepLabel: "huruf = 'b'", variables: { teks: 'abc', huruf: 'b', hasil: 'ba' }, array: chars, pointers: { huruf: 1 }, note: "`'b'` ditaruh di depan `'a'`." },
  { stepLabel: "huruf = 'c'", variables: { teks: 'abc', huruf: 'c', hasil: 'cba' }, array: chars, pointers: { huruf: 2 }, note: "`'c'` ditaruh paling depan." },
  { stepLabel: 'Selesai', variables: { teks: 'abc', huruf: 'c', hasil: 'cba' }, array: chars, note: "Semua huruf sudah dibaca, hasilnya `'cba'`." },
];

// --- Slots ---

const emptySlot = () => slot('Nilai awal `hasil`?', "''", {
  '0': 'Angka tidak bisa disambung dengan huruf: `TypeError`.',
  '[]': 'Yang keluar list berisi huruf, bukan teks.',
  teks: '`hasil` sudah berisi teks asli sebelum diisi.',
});
const forSlot = () => slot('Kata untuk mengulang tiap posisi?', 'for', {
  while: '`while` butuh syarat, `i` belum punya nilai: kodenya error.',
  if: '`if` tidak mengisi `i`, kodenya error.',
  with: '`with` tidak dipakai untuk mengulang, kodenya error.',
});
const backRange = 'range(len(teks) - 1, -1, -1)';
const appendSlot = () => slot('Tambahkan huruf ke hasil.', 'hasil += teks[i]', {
  'hasil = teks[i]': 'Isi lama tertimpa, hanya satu huruf yang tersisa.',
  'hasil += i': '`i` itu angka, tidak bisa disambung ke teks: `TypeError`.',
  'hasil = teks[i] + hasil': 'Ditaruh di depan saat jalan mundur: urutannya seperti semula.',
});
const returnSlot = () => slot('Baris setelah loop selesai.', 'return hasil', {
  'return teks': 'Yang keluar teks asli, belum dibalik.',
  'return teks[i]': 'Yang keluar satu huruf saja.',
  'print(hasil)': 'Teksnya hanya dicetak, hasil fungsinya `None`.',
});

// --- Pre-Hard ---

const assign: Link = ['=', 'Beri nilai awal.', { '==': '`==` membandingkan, bukan mengisi.', '+=': 'Variabel baru belum punya nilai: error.', ':': 'Nilai diisi dengan tanda sama dengan.' }];
const inside = (ask: string, more: Record<string, string>): Link => ['in', ask, { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', ...more }];

const ending: Link[] = [
  NL,
  leave('Isi loop sudah lengkap. Lalu?', {
    return: '`return` di dalam loop berhenti di putaran pertama.',
    hasil: 'Tidak ada lagi yang dikerjakan untuk putaran ini.',
    break: '`break` menghentikan loop di putaran pertama.',
  }),
  ['return', 'Semua huruf sudah dibaca. Serahkan hasilnya dengan?', { print: '`print` tidak mengembalikan hasil, dan tanpa kurung malah error.', break: 'Sudah di luar loop, jadi error.', if: 'Tidak ada yang diperiksa lagi.' }],
  ['hasil', 'Apa yang diserahkan?', { teks: 'Itu teks asli, belum dibalik.', len: '`len` bukan hasilnya.', "''": 'Yang keluar selalu teks kosong.' }],
];

const steps = pyChain([
  ['hasil', 'Siapkan penampung teks yang dibalik. Namanya?', { teks: '`teks` sudah dipakai parameter.', return: '`return` bukan nama variabel.', let: 'Python tidak memakai `let`. Variabel dibuat cukup dengan menulis namanya.' }],
  assign,
  ["''", 'Nilai sebelum ada satu huruf pun?', { '0': 'Angka tidak bisa disambung dengan huruf.', '[]': 'Hasilnya jadi list, bukan teks.', teks: 'Penampung sudah berisi teks asli.' }],
  NL,
  ['for', 'Semua huruf harus dibaca. Mulai dengan?', { if: '`if` tidak mengisi variabel posisinya, kodenya error.', return: 'Belum ada yang dibaca.', def: '`def` untuk membuat fungsi, di sini error.' }],
  ['i', 'Kali ini lewat nomor posisi. Nama variabel posisinya?', { teks: '`teks` akan tertimpa.', hasil: 'Sudah dipakai untuk penampung.' }],
  inside('Ambil posisinya satu per satu.', { is: '`is` membandingkan dua benda.' }),
  ['range', 'Pembuat deret angka posisi?', { len: '`len(...)` memberi satu angka, tidak bisa ditelusuri.', teks: '`teks` bukan fungsi, kodenya error.', int: '`int` tidak membuat deret angka: error.' }],
  '(',
  ['len', 'Posisi awal dihitung dari banyaknya huruf. Pakai?', { teks: '`teks` bukan fungsi, kodenya error.', sum: '`sum` tidak bisa menjumlahkan huruf: error.', int: '`int` tidak menghitung banyaknya huruf.' }],
  '(',
  ['teks', 'Banyaknya huruf dari apa?', { hasil: '`hasil` masih kosong.', i: '`i` belum punya nilai.', range: '`range` tidak punya panjang di sini.' }],
  ')',
  ['-', 'Posisi terakhir tidak sama dengan banyaknya huruf. Operatornya?', { '+': 'Posisinya jauh di luar teks: `IndexError`.', '*': 'Hasilnya posisi di luar teks: `IndexError`.', ',': '`range` jadi menerima empat angka: error.' }],
  ['1', 'Dikurangi berapa?', { '0': 'Posisinya di luar teks: `IndexError`.', '2': 'Huruf terakhir terlewat.', len: '`len` bukan angka.' }],
  ',',
  ['-1', 'Batas berhenti (tidak ikut). Posisi `0` harus tetap terbaca.', { '0': 'Posisi `0` tidak pernah dibaca.', '1': 'Dua huruf terdepan tidak terbaca.', '-2': 'Posisi `-1` ikut terbaca: huruf terakhir muncul lagi.' }],
  ',',
  ['-1', 'Ke arah mana posisinya bergerak tiap putaran?', { '1': 'Deretnya kosong, tidak ada huruf yang dibaca.', '-2': 'Satu huruf dilompati tiap putaran.', '0': 'Langkah `0` tidak boleh: `ValueError`.' }],
  ')',
  ':',
  ['hasil', 'Variabel mana yang diisi?', { [OUT]: 'Loop ini belum punya isi.', teks: 'Teksnya berubah, penampungnya tetap kosong.', i: '`i` sudah diatur oleh `for`.' }],
  ['+=', 'Sambungkan huruf di belakang isi lama.', { '==': '`==` hanya membandingkan.', '-=': 'Teks tidak bisa dikurangi.', '*=': 'Teks tidak bisa dikalikan dengan teks.' }],
  ['teks', 'Hurufnya diambil dari mana?', { hasil: '`hasil` masih kosong di awal: error.', i: '`i` hanya angka posisi.', len: '`len` bukan teks.' }],
  '[',
  ['i', 'Posisi yang mana?', { '0': 'Selalu huruf pertama yang diambil.', '1': 'Selalu huruf kedua yang diambil.', len: '`len` bukan angka posisi.' }],
  ']',
  ...ending,
]);

const letterRest: Link[] = [
  inside('Ambil isinya satu per satu.', { '==': '`==` membandingkan, `for` jadi error.' }),
  ['teks', 'Yang ditelusuri?', { hasil: '`hasil` masih kosong, loop tidak jalan.', len: '`len` bukan sesuatu yang bisa ditelusuri.', range: '`range` sendirian tidak bisa ditelusuri.' }],
  ':',
  ['hasil', 'Variabel mana yang diisi?', { [OUT]: 'Loop ini belum punya isi.', teks: 'Teksnya berubah, penampungnya tetap kosong.', huruf: '`for` sudah mengganti `huruf`.' }],
  ['=', 'Ganti isinya dengan susunan baru.', { '==': '`==` hanya membandingkan.', '+=': 'Isi lama ikut tersambung dua kali.', '-=': 'Teks tidak bisa dikurangi.' }],
  ['huruf', 'Susunan baru diawali apa?', { hasil: 'Penampung tetap kosong selamanya.', teks: 'Seluruh teks asli ikut tertempel.', "''": 'Penampung tetap kosong selamanya.' }],
  ['+', 'Gabungkan dengan bagian lain.', { '-': 'Teks tidak bisa dikurangi.', '*': 'Teks tidak bisa dikalikan dengan teks.', or: 'Itu memilih salah satu, bukan menggabungkan.' }],
  ['hasil', 'Apa yang diletakkan di belakang huruf baru?', { teks: 'Seluruh teks asli ikut tertempel.', huruf: 'Huruf yang sama dobel, yang lama hilang.', "''": 'Huruf yang sudah terkumpul hilang.' }],
  ...ending,
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'reverse-string',
  fnName: 'balik_teks',
  langNotes: [
    '`teks[-1]` tidak error selama teksnya berisi: itu huruf paling belakang. Di JavaScript `str[-1]` menghasilkan `undefined`.',
    '`teks[len(teks)]` berhenti dengan `IndexError`. Di JavaScript `str[str.length]` hanya menghasilkan `undefined`.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def balik_teks(teks):
    hasil = {{0}}
    for i in range(len(teks) - {{1}}, -1, -1):
        hasil += teks[{{2}}]
    return hasil`, 'py'),
      blanks: [
        slot('Nilai awal `hasil`:', "''", {
          '0': 'Angka tidak bisa disambung dengan huruf: `TypeError`.',
          teks: '`hasil` sudah berisi teks asli sebelum diisi.',
        }),
        slot('Berapa yang dikurangkan agar `i` mulai di huruf terakhir?', '1', {
          '0': '`teks[len(teks)]` ada di luar teks: `IndexError`.',
          '2': 'Huruf terakhir terlewat.',
        }),
        slot('Posisi huruf yang diambil di tiap putaran:', 'i', {
          '0': 'Itu selalu huruf pertama.',
          teks: 'Posisi harus angka, bukan teks: `TypeError`.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`def balik_teks(teks):
    hasil = {{0}}
    {{1}} i in {{2}}:
        {{3}}
    return hasil`, 'py'),
      blanks: [
        emptySlot(),
        forSlot(),
        slot('Posisi dari yang terakhir sampai `0`:', backRange, {
          'range(len(teks) - 1, 0, -1)': 'Huruf pertama tidak pernah dibaca.',
          'range(len(teks), -1, -1)': 'Posisi `len(teks)` di luar teks: `IndexError`.',
          'range(len(teks) - 1, -1)': 'Tanpa langkah `-1`, deretnya kosong.',
        }),
        appendSlot(),
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`def balik_teks(teks):
    hasil = {{0}}
    {{1}} {{2}}:
        {{3}}
    {{4}}`, 'py'),
      blanks: [
        emptySlot(),
        forSlot(),
        slot('Telusuri posisi dari belakang.', `i in ${backRange}`, {
          'i in range(len(teks))': 'Jalannya dari depan, teksnya tidak terbalik.',
          'i in range(len(teks) - 1, 0, -1)': 'Huruf pertama tidak pernah dibaca.',
          'i in len(teks)': '`len` memberi satu angka, tidak bisa ditelusuri.',
        }),
        appendSlot(),
        returnSlot(),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`def balik_teks(teks):
    {{0}}
    {{1}}:
        {{2}}
    {{3}}`, 'py'),
      blanks: [
        slot('Siapkan penampung teks.', "hasil = ''", {
          'hasil = 0': 'Angka tidak bisa disambung dengan huruf: `TypeError`.',
          'hasil = []': 'Yang keluar list berisi huruf, bukan teks.',
          'hasil = teks': '`hasil` sudah berisi teks asli.',
        }),
        slot('Buka loop dari huruf terakhir.', `for i in ${backRange}`, {
          'for i in range(len(teks) - 1, 0, -1)': 'Huruf pertama tidak pernah dibaca.',
          'for i in range(len(teks) - 1, -1, -2)': 'Satu huruf dilompati di tiap putaran.',
          'for i in range(len(teks), -1, -1)': 'Posisi `len(teks)` di luar teks: `IndexError`.',
        }),
        appendSlot(),
        returnSlot(),
      ],
      trace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def balik_teks(teks):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's5',
        {
          posisi: 'Kali ini telusuri lewat nomor posisi. Nama variabel posisinya?',
          langsung: 'Kali ini ambil isinya langsung, tanpa posisi. Nama variabelnya?',
        },
        'huruf',
        { teks: '`teks` akan tertimpa.', hasil: 'Sudah dipakai untuk penampung.' },
        letterRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { posisi: trace, langsung: letterTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def balik_teks(teks):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'slice', label: 'teks[::-1]', complexity: 'O(n)', pattern: /\[\s*:\s*:\s*-\s*1\s*\]/ },
        { id: 'reversed', label: 'reversed + join', complexity: 'O(n)', pattern: /\breversed\s*\(|\.reverse\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'for mundur', code: "def balik_teks(teks):\n    hasil = ''\n    for i in range(len(teks) - 1, -1, -1):\n        hasil += teks[i]\n    return hasil", expectPass: true },
        { name: 'for huruf', code: "def balik_teks(teks):\n    hasil = ''\n    for huruf in teks:\n        hasil = huruf + hasil\n    return hasil", expectPass: true },
        { name: 'irisan', code: 'def balik_teks(teks):\n    return teks[::-1]', expectPass: true },
        { name: 'reversed', code: "def balik_teks(teks):\n    return ''.join(reversed(teks))", expectPass: true },
        { name: 'Demo Bug (batas 0)', code: "def balik_teks(teks):\n    hasil = ''\n    for i in range(len(teks) - 1, 0, -1):\n        hasil += teks[i]\n    return hasil", expectPass: false },
      ],
    },
  },
  altTiers: {
    // while loop backwards
    medium: [{
      mission,
      lines: codeLines(`def balik_teks(teks):
    hasil = {{0}}
    i = {{1}}
    {{2}} {{3}}:
        {{4}}
        i -= 1
    return hasil`, 'py'),
      blanks: [
        emptySlot(),
        slot('Posisi huruf terakhir:', 'len(teks) - 1', {
          'len(teks)': 'Posisi itu di luar teks: `IndexError`.',
          '0': 'Mulai dari depan lalu mundur: hanya huruf pertama terambil.',
          'len(teks) - 2': 'Huruf terakhir terlewat.',
        }),
        slot('Kata yang mengulang selama syaratnya benar?', 'while', {
          if: '`if` hanya menjalankan blok satu kali.',
          for: '`for` butuh `in`, di sini kodenya error.',
          else: '`else` tidak menerima syarat, kodenya error.',
        }),
        slot('Sampai kapan loop mundur berjalan?', 'i >= 0', {
          'i > 0': 'Huruf pertama terlewat.',
          'i < 0': 'Syarat langsung salah untuk teks yang berisi.',
          'i <= len(teks)': 'Posisi turun terus sampai di luar teks: `IndexError`.',
        }),
        appendSlot(),
      ],
      trace: whileTrace,
    }],
    // i counts the letters left (len..1), read teks[i - 1]
    advanced: [{
      mission,
      lines: codeLines(`def balik_teks(teks):
    hasil = {{0}}
    {{1}} i in {{2}}:
        hasil {{3}} teks[{{4}}]
    return {{5}}`, 'py'),
      blanks: [
        emptySlot(),
        forSlot(),
        slot('Kali ini `i` menghitung sisa huruf, dari semua sampai `1`:', 'range(len(teks), 0, -1)', {
          'range(len(teks) - 1, 0, -1)': 'Huruf terakhir terlewat.',
          'range(len(teks), -1, -1)': 'Saat `i` = `0`, `teks[-1]` ikut: huruf terakhir muncul lagi.',
          'range(len(teks), 1, -1)': 'Huruf pertama terlewat.',
        }),
        slot('Operator untuk menyambung di belakang?', '+=', {
          '=': 'Isi lama tertimpa, hanya satu huruf yang tersisa.',
          '-=': 'Teks tidak bisa dikurangi: `TypeError`.',
          '*=': 'Teks tidak bisa dikalikan dengan teks: `TypeError`.',
        }),
        slot('Posisi huruf yang diambil?', 'i - 1', {
          i: 'Posisi pertama sudah di luar teks: `IndexError`.',
          'i + 1': 'Posisinya di luar teks: `IndexError`.',
          '0': 'Selalu huruf pertama yang diambil.',
        }),
        slot('Apa yang dikembalikan?', 'hasil', {
          teks: 'Yang keluar teks asli, belum dibalik.',
          i: 'Yang keluar angka, bukan teks.',
          'hasil[1:]': 'Huruf pertama dari hasil ikut terbuang.',
        }),
      ],
      trace: countDownTrace,
    }],
    // letter by letter, each one goes to the front
    challenge: [{
      mission,
      lines: codeLines(`def balik_teks(teks):
    {{0}}
    {{1}}:
        {{2}}
    {{3}}`, 'py'),
      blanks: [
        slot('Siapkan penampung teks.', "hasil = ''", {
          'hasil = 0': 'Angka tidak bisa disambung dengan huruf: `TypeError`.',
          'hasil = []': '`huruf + hasil` jadi error: teks dan list tidak bisa disambung.',
          'hasil = teks': '`hasil` sudah berisi teks asli.',
        }),
        slot('Kali ini ambil hurufnya satu per satu dari depan.', 'for huruf in teks', {
          'for huruf in range(len(teks))': '`huruf` jadi angka posisi: `TypeError`.',
          'for huruf in teks[1:]': 'Huruf pertama terlewat.',
          'while huruf in teks': '`huruf` belum punya nilai, kodenya error.',
        }),
        slot('Huruf yang lebih belakang harus berada lebih depan.', 'hasil = huruf + hasil', {
          'hasil += huruf': 'Menyambung di belakang hanya menyalin teks asli.',
          'hasil = hasil + huruf': 'Huruf baru ada di belakang, teksnya tidak terbalik.',
          'hasil = huruf': 'Isi lama tertimpa, hanya satu huruf yang tersisa.',
        }),
        slot('Baris setelah loop selesai.', 'return hasil', {
          'return teks': 'Yang keluar teks asli, belum dibalik.',
          'return huruf': 'Yang keluar satu huruf saja.',
          'print(hasil)': 'Teksnya hanya dicetak, hasil fungsinya `None`.',
        }),
      ],
      trace: letterTrace,
    }],
  },
  practice: {
    read: {
      args: ['abc'],
      predict: js.practice!.read.predict,
      purpose: js.practice!.read.purpose,
      frameLines: [[2], [3, 4], [3, 4], [3, 4], [3, 5]],
    },
    test: [
      { ...js.practice!.test[0], blank: 2, option: 'hasil = teks[i] + hasil' },
      { ...js.practice!.test[1], blank: 1, option: 'for i in range(len(teks) - 1, -1, -2)' },
    ],
    change: [
      {
        request: js.practice!.change[0].request,
        tests: js.practice!.change[0].tests,
        edits: [
          {
            line: 4,
            answer: 'hasil += teks[i] + teks[i]',
            wrongHints: {
              'hasil = teks[i] + teks[i]': 'Isi lama tertimpa: yang tersisa hanya huruf terakhir yang dibaca, dua kali.',
              'hasil += teks[i] + hasil': 'Yang ikut disalin seluruh `hasil`, bukan huruf yang sedang dibaca.',
            },
          },
        ],
        lineHints: {
          1: 'Masukannya tetap satu teks. Tidak ada yang perlu ditambahkan di sini.',
          2: '`hasil` tetap mulai kosong. Belum ada huruf yang perlu digandakan.',
        },
        alsoOk: {
          3: 'Bisa juga di sini kalau arah bacanya ikut dibalik, tapi baris yang menyambungkan huruf tetap harus berubah.',
          5: 'Bisa juga di sini, tapi lebih mudah menggandakan tiap huruf saat disambungkan.',
        },
        missed: js.practice!.change[0].missed,
        why: 'Cukup sambungkan huruf yang sedang dibaca dua kali. `teks[i] * 2` juga bisa.',
      },
      {
        request: js.practice!.change[1].request,
        tests: js.practice!.change[1].tests,
        edits: [
          {
            line: 2,
            answer: "hasil = '>'",
            wrongHints: {
              "hasil = teks + '>'": 'Teks asli ikut muncul di depan tanda `>`.',
              "hasil = '> '": 'Ada spasi yang tidak diminta: `> cba`.',
            },
          },
        ],
        lineHints: js.practice!.change[1].lineHints,
        alsoOk: { 5: 'Bisa juga di sini, tapi tanda itu bisa dipasang sejak `hasil` dibuat.' },
        missed: js.practice!.change[1].missed,
        why: js.practice!.change[1].why,
      },
    ],
  },
  siblings: [
    {
      ...words,
      fnName: 'balik_kata',
      starterCode: 'def balik_kata(teks):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'split', label: 'split per kata', complexity: 'O(n)', pattern: /\.split\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'split', code: "def balik_kata(teks):\n    return ' '.join(kata[::-1] for kata in teks.split(' '))", expectPass: true },
        { name: 'satu loop', code: "def balik_kata(teks):\n    hasil = ''\n    kata = ''\n    for huruf in teks:\n        if huruf == ' ':\n            hasil += kata + ' '\n            kata = ''\n        else:\n            kata = huruf + kata\n    return hasil + kata", expectPass: true },
      ],
    },
    {
      ...integer,
      fnName: 'balik_angka',
      starterCode: 'def balik_angka(n):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'string', label: 'Lewat teks', complexity: 'O(d)', pattern: /\bstr\s*\(|\bf['"]/ },
        { id: 'math', label: 'Ambil digit dengan % 10', complexity: 'O(d)', pattern: /%\s*10\b|\bdivmod\s*\(/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: '% 10', code: 'def balik_angka(n):\n    sisa = abs(n)\n    hasil = 0\n    while sisa > 0:\n        hasil = hasil * 10 + sisa % 10\n        sisa = sisa // 10\n    if n < 0:\n        return -hasil\n    return hasil', expectPass: true },
        { name: 'Lewat teks', code: 'def balik_angka(n):\n    hasil = int(str(abs(n))[::-1])\n    if n < 0:\n        return -hasil\n    return hasil', expectPass: true },
      ],
    },
  ],
};

export default lesson;
