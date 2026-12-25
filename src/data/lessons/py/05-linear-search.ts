import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../05-linear-search';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [lastIndex, words] = js.siblings;

const mission = 'Kembalikan posisi pertama `target` di `arr`, atau `-1` jika tidak ada.';

const array = [9, 4, 7, 2, 6];

const trace: TraceFrame[] = js.tiers.easy.trace.map((frame, i, all) =>
  i === all.length - 1 ? { ...frame, note: '`arr[3] == target` benar, fungsi langsung mengembalikan `3`. `6` tidak diperiksa.' } : frame,
);
const answerTrace = js.tiers.prehard.traceByBranch.simpan;
const skipTrace: TraceFrame[] = [
  trace[0],
  { ...trace[1], note: '`9 != 2`, lewati dengan `continue`.' },
  { ...trace[2], note: '`4 != 2`, lewati dengan `continue`.' },
  { ...trace[3], note: '`7 != 2`, lewati dengan `continue`.' },
  { ...trace[4], note: '`2 != 2` salah, saringan dilewati dan `return i` mengembalikan `3`.' },
];

// --- Slots ---

const RANGE = 'range(len(arr))';
const forSlot = () => slot('Kata untuk mengulang tiap posisi?', 'for', {
  while: '`while` butuh syarat, `i` belum punya nilai: kodenya error.',
  if: '`if` tidak mengisi `i`, kodenya error.',
  with: '`with` tidak dipakai untuk mengulang, kodenya error.',
});
const ifSlot = () => slot('Kata untuk memeriksa angka di posisi ini?', 'if', {
  for: '`for` butuh `in`, di sini kodenya error.',
  elif: 'Belum ada `if` sebelumnya, kodenya error.',
  else: '`else` tidak menerima syarat, kodenya error.',
});
const rangeSlot = () => slot('Semua posisi yang harus diperiksa?', RANGE, {
  'range(len(arr) - 1)': 'Isi terakhir tidak pernah diperiksa.',
  'range(1, len(arr))': 'Isi pertama tidak pernah diperiksa.',
  'len(arr)': 'Itu satu angka, tidak bisa ditelusuri.',
});
const matchSlot = () => slot('Kapan angka ini yang dicari?', 'arr[i] == target', {
  'i == target': 'Yang dibandingkan posisinya, bukan isinya.',
  'arr == target': 'Seluruh list tidak pernah sama dengan satu angka.',
  'arr[i] = target': '`=` mengisi nilai, tidak boleh di syarat: error.',
});
const foundSlot = () => slot('Hasil saat ketemu?', 'return i', {
  'return target': 'Yang diminta posisinya, bukan angkanya.',
  'return arr[i]': 'Itu isinya, bukan posisinya.',
  break: 'Keluar loop, lalu fungsi tetap mengembalikan `-1`.',
});
const missingSlot = () => slot('Hasil setelah semua isi diperiksa?', 'return -1', {
  'return 0': '`0` berarti ketemu di posisi pertama.',
  'return i': 'Yang keluar posisi terakhir, atau error kalau list kosong.',
  'return False': 'Yang diminta angka `-1`, bukan `False`.',
});

// --- Pre-Hard ---

const assign = (ask: string): Link => ['=', ask, { '==': '`==` hanya membandingkan.', '+=': 'Itu menambah ke nilai lama.', ':': 'Nilai diisi dengan tanda sama dengan.' }];

const loopHead: Link[] = [
  ['i', 'Nama untuk posisi?', { arr: '`arr` akan tertimpa.', target: 'Angka yang dicari akan tertimpa.', range: '`range` tertimpa, tidak bisa dipakai lagi.' }],
  ['in', 'Ambil posisinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['range', 'Pembuat deret angka posisi?', { len: '`len` hanya menerima list atau teks: error.', arr: '`arr` bukan fungsi, kodenya error.', int: '`int` tidak membuat deret angka: error.' }],
  '(',
  ['len', 'Batas posisinya dihitung dengan?', { sum: 'Batasnya jadi jumlah isi, bukan banyaknya.', range: '`range` butuh angka, bukan list.', arr: '`arr` bukan fungsi, kodenya error.' }],
  '(',
  ['arr', 'Banyaknya isi dari apa?', { target: '`target` satu angka, tidak punya panjang.', i: '`i` belum punya nilai.', range: '`range` tidak punya panjang di sini.' }],
  ')',
  ')',
  ':',
  ['if', 'Tiap isi diperiksa sekali. Mulai dengan?', { [OUT]: 'Loop ini belum punya isi.', for: '`for` butuh `in`, di sini kodenya error.', return: 'Periksa dulu, jangan langsung keluar.' }],
  ['arr', 'Isi yang diperiksa diambil dari?', { i: '`i` hanya posisi, bukan isinya.', target: '`target` itu angka yang dicari.', len: '`len` bukan list.' }],
  '[',
  ['i', 'Posisi yang mana?', { '0': 'Selalu isi pertama yang diperiksa.', target: '`target` itu nilai, bukan posisi.', len: '`len` bukan angka posisi.' }],
  ']',
  ['==', 'Operator untuk memastikan nilainya sama?', { '=': '`=` mengisi nilai, di syarat jadi error.', '!=': 'Yang berbeda malah dianggap cocok.', '<': 'Yang dicari nilai yang sama.' }],
  ['target', 'Dibandingkan dengan apa?', { i: 'Isi dibandingkan dengan posisi, bukan yang dicari.', arr: 'Satu isi tidak sama dengan seluruh list.', len: '`len` bukan angka yang dicari.' }],
  ':',
];

const done = leave('Setelah `if`, tidak ada lagi yang dikerjakan untuk satu posisi. Lalu?', {
  return: '`return` di dalam loop menyerah di posisi pertama.',
  else: 'Tidak ada yang dikerjakan kalau tidak cocok.',
  break: '`break` menghentikan loop di putaran pertama.',
});

const steps = pyChain([
  ['for', 'Telusuri list, posisi demi posisi. Mulai dengan?', { if: '`if` tidak mengisi nama posisi, kodenya error.', while: '`while` butuh syarat, posisinya belum ada.', def: '`def` untuk membuat fungsi, di sini error.' }],
  ...loopHead,
  ['return', 'Sudah ketemu. Serahkan jawaban dengan?', { [OUT]: 'Cabang ini belum punya isi.', break: 'Hanya keluar loop, jawabannya tidak diserahkan.', print: '`print` tidak mengembalikan hasil, dan tanpa kurung malah error.' }],
  ['i', 'Yang diminta: apa dari isi yang ketemu?', { target: 'Pemanggil sudah tahu angkanya.', arr: 'Yang diminta satu angka posisi.', True: 'Yang diminta posisi, bukan `True`.' }],
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { return: 'Baris itu tidak akan pernah jalan.', else: '`else` harus sejajar dengan `if`.', break: 'Baris itu tidak akan pernah jalan.' }),
  done,
  ['return', 'Semua isi sudah diperiksa. Serahkan jawaban dengan?', { print: '`print` tidak mengembalikan hasil, dan tanpa kurung malah error.', break: 'Sudah di luar loop, jadi error.', if: 'Tidak ada yang diperiksa lagi.' }],
  ['-1', 'Tanda "tidak ketemu" untuk posisi?', { '0': '`0` adalah posisi isi pertama.', False: 'Yang diminta angka saat tidak ketemu.', i: 'Yang keluar posisi terakhir.' }],
]);

const answerRest: Link[] = [
  assign('Beri nilai awal.'),
  ['-1', 'Nilai yang berarti "belum ketemu"?', { '0': '`0` adalah posisi isi pertama.', False: 'Yang diminta angka saat tidak ketemu.', None: 'Kalau tidak ketemu hasilnya `None`, bukan angka.' }],
  NL,
  ['for', 'Sekarang telusuri list.', { if: '`if` tidak mengisi nama posisi, kodenya error.', return: 'Belum ada yang dicari.', def: '`def` untuk membuat fungsi, di sini error.' }],
  ...loopHead,
  ['posisi', 'Ketemu. Variabel mana yang mencatat jawabannya?', { [OUT]: 'Cabang ini belum punya isi.', target: 'Angka yang dicari tidak perlu diubah.', i: '`i` diganti, jawabannya tidak tercatat.' }],
  assign('Catat jawabannya.'),
  ['i', 'Apa yang dicatat?', { target: 'Yang diminta posisinya, bukan angkanya.', arr: 'Yang tercatat seluruh list.', True: 'Yang diminta posisi, bukan `True`.' }],
  NL,
  ['break', 'Sudah dicatat, tidak perlu mencari lagi.', { [OUT]: '`break` jadi di luar `if`, loop berhenti terlalu awal.', continue: 'Loop malah lanjut ke posisi berikutnya.', else: '`else` harus sejajar dengan `if`.' }],
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { return: 'Baris itu tidak akan pernah jalan.', else: '`else` harus sejajar dengan `if`.', posisi: 'Baris itu tidak akan pernah jalan.' }),
  done,
  ['return', 'Serahkan jawabannya ke pemanggil.', { print: '`print` tidak mengembalikan hasil, dan tanpa kurung malah error.', break: 'Sudah di luar loop, jadi error.', if: 'Tidak ada yang diperiksa lagi.' }],
  ['posisi', 'Nilai yang diserahkan?', { i: '`i` hanya posisi terakhir yang dibaca.', target: 'Yang diminta posisinya.', '-1': 'Selalu melaporkan tidak ketemu.' }],
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };
const emptyList = <T extends { label: string }>(tests: T[]) => tests.map((t) => (t.label === 'Array kosong' ? { ...t, label: 'List kosong' } : t));

const { read, test, change } = js.practice!;
const [yesNo, byId] = change;

const lesson: AlgorithmLesson = {
  id: 'linear-search',
  fnName: 'cari_indeks',
  langNotes: [
    'Di sini `-1` hanya tanda tidak ketemu. Hati-hati: kalau list-nya berisi, `arr[-1]` di Python memberi isi paling belakang, bukan error.',
    '`for x in arr` memberi isi list, bukan posisinya. Di JavaScript `for...in` justru memberi posisinya, itu pun berupa teks.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def cari_indeks(arr, target):
    for i in range({{0}}, len(arr)):
        if arr[i] == {{1}}:
            return i
    return {{2}}`, 'py'),
      blanks: [
        slot('Posisi pertama yang diperiksa?', '0', {
          '1': 'Isi pertama tidak pernah diperiksa.',
          'len(arr)': 'Deretnya kosong, tidak ada yang diperiksa.',
        }),
        slot('Isi list dibandingkan dengan apa?', 'target', {
          i: 'Isinya dibandingkan dengan posisi, bukan yang dicari.',
          arr: 'Satu isi tidak akan sama dengan seluruh list.',
        }),
        slot('Hasil jika `target` tidak ada?', '-1', {
          '0': '`0` berarti ketemu di posisi pertama.',
          i: 'Yang keluar posisi terakhir, atau error kalau list kosong.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`def cari_indeks(arr, target):
    for i in {{0}}:
        {{1}} {{2}}:
            {{3}}
    {{4}}`, 'py'),
      blanks: [rangeSlot(), ifSlot(), matchSlot(), foundSlot(), missingSlot()],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`def cari_indeks(arr, target):
    {{0}} i {{1}} {{2}}:
        if {{3}}:
            {{4}}
    {{5}}`, 'py'),
      blanks: [
        forSlot(),
        slot('Kata untuk mengambil angka dari deret?', 'in', {
          of: '`of` bukan kata Python, kodenya error.',
          '=': '`for` di Python tidak memakai `=`, kodenya error.',
          is: '`is` hanya membandingkan, di sini kodenya error.',
        }),
        rangeSlot(),
        matchSlot(),
        foundSlot(),
        missingSlot(),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`def cari_indeks(arr, target):
    {{0}}:
        {{1}}:
            {{2}}
    {{3}}`, 'py'),
      blanks: [
        slot('Telusuri semua posisi.', `for i in ${RANGE}`, {
          'for i in range(len(arr) - 1)': 'Isi terakhir tidak pernah diperiksa.',
          'for i in range(1, len(arr))': 'Isi pertama tidak pernah diperiksa.',
          'for i in len(arr)': '`len` memberi satu angka, tidak bisa ditelusuri.',
        }),
        slot('Baris yang memeriksa isi di posisi ini.', 'if arr[i] == target', {
          'if i == target': 'Yang dibandingkan posisinya, bukan isinya.',
          'if arr == target': 'Seluruh list tidak pernah sama dengan satu angka.',
          'if arr[i] != target': 'Terbalik: ini cocok saat isinya berbeda.',
        }),
        foundSlot(),
        missingSlot(),
      ],
      trace,
    },
    prehard: {
      lang: 'py',
      mission: 'Kosong total! Susun isi `cari_indeks(arr, target)` satu per satu.',
      headerLine: 'def cari_indeks(arr, target):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's1',
        {
          langsung: 'Kali ini langsung telusuri list. Mulai dengan apa?',
          simpan: 'Kali ini siapkan dulu wadah jawaban, baru telusuri list. Nama wadahnya?',
        },
        'posisi',
        { if: '`if` tidak mengisi nama posisi, kodenya error.', while: '`while` butuh syarat, posisinya belum ada.' },
        answerRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { langsung: trace, simpan: answerTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission: 'Tulis `cari_indeks(arr, target)` secara bebas. Kembalikan posisi pertama `target` di `arr`, atau `-1` jika tidak ada.',
      starterCode: 'def cari_indeks(arr, target):\n    # tulis kodemu di sini\n    pass\n',
      tests: emptyList(js.tiers.hard.tests),
      approaches: [
        { id: 'index', label: 'list.index', complexity: 'O(n)', pattern: /\.index\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'for', code: 'def cari_indeks(arr, target):\n    for i in range(len(arr)):\n        if arr[i] == target:\n            return i\n    return -1', expectPass: true },
        { name: 'enumerate', code: 'def cari_indeks(arr, target):\n    for i, x in enumerate(arr):\n        if x == target:\n            return i\n    return -1', expectPass: true },
        { name: 'while', code: 'def cari_indeks(arr, target):\n    i = 0\n    while i < len(arr):\n        if arr[i] == target:\n            return i\n        i += 1\n    return -1', expectPass: true },
        { name: 'index', code: 'def cari_indeks(arr, target):\n    if target in arr:\n        return arr.index(target)\n    return -1', expectPass: true },
        { name: 'Demo Bug (else return -1)', code: 'def cari_indeks(arr, target):\n    for i in range(len(arr)):\n        if arr[i] == target:\n            return i\n        else:\n            return -1\n    return -1', expectPass: false },
      ],
    },
  },
  altTiers: {
    // `while` with an early return
    medium: [{
      mission,
      lines: codeLines(`def cari_indeks(arr, target):
    i = 0
    {{0}} {{1}}:
        if {{2}}:
            return i
        {{3}}
    {{4}}`, 'py'),
      blanks: [
        slot('Kata yang mengulang selama syaratnya benar?', 'while', {
          if: '`if` hanya memeriksa satu posisi.',
          for: '`for` butuh `in`, di sini kodenya error.',
          else: '`else` tidak menerima syarat, kodenya error.',
        }),
        slot('Sampai kapan menelusuri?', 'i < len(arr)', {
          'i < len(arr) - 1': 'Isi terakhir tidak pernah diperiksa.',
          'i <= len(arr)': 'Kalau tidak ketemu, posisi di luar list ikut dibaca: `IndexError`.',
          'i > len(arr)': 'Loop tidak pernah jalan.',
        }),
        matchSlot(),
        slot('Di `while`, bagaimana posisi digerakkan?', 'i += 1', {
          'i -= 1': 'Posisi jadi negatif: hasilnya posisi yang salah, atau berakhir `IndexError`.',
          'i + 1': 'Nilai `i` tidak berubah: loop tidak berhenti.',
          'i += 2': 'Satu isi dilompati di tiap putaran.',
        }),
        slot('Hasil setelah semua isi diperiksa?', 'return -1', {
          'return 0': '`0` berarti ketemu di posisi pertama.',
          'return i': 'Di sini `i` sama dengan `len(arr)`, bukan tanda tidak ketemu.',
          'return False': 'Yang diminta angka `-1`, bukan `False`.',
        }),
      ],
      trace,
    }],
    // `for` with a `continue` guard clause
    advanced: [{
      mission,
      lines: codeLines(`def cari_indeks(arr, target):
    for i in {{0}}:
        {{1}} {{2}}:
            {{3}}
        {{4}}
    {{5}}`, 'py'),
      blanks: [
        rangeSlot(),
        slot('Kata untuk menyaring isi yang bukan target?', 'if', {
          while: '`continue` mengulang `while` itu sendiri tanpa henti.',
          for: '`for` butuh `in`, di sini kodenya error.',
          elif: 'Belum ada `if` sebelumnya, kodenya error.',
        }),
        slot('Kapan isi ini BUKAN yang dicari?', 'arr[i] != target', {
          'arr[i] == target': 'Terbalik: isi yang cocok malah dilewati.',
          'i != target': 'Yang dibandingkan posisinya, bukan isinya.',
          'arr != target': 'Selalu benar, semua isi dilewati.',
        }),
        slot('Bukan target. Bagaimana pindah ke posisi berikutnya?', 'continue', {
          break: '`break` menghentikan seluruh loop.',
          'return -1': 'Menyerah di isi pertama yang tidak cocok.',
          pass: 'Tidak melewati apa pun: `return` di baris berikutnya ikut jalan.',
        }),
        foundSlot(),
        missingSlot(),
      ],
      trace: skipTrace,
    }],
    // keep the answer in a variable, `break`, one `return` at the end
    challenge: [{
      mission,
      lines: codeLines(`def cari_indeks(arr, target):
    {{0}}
    {{1}}:
        if arr[i] == target:
            {{2}}
            break
    {{3}}`, 'py'),
      blanks: [
        slot('Siapkan jawaban dengan nilai "belum ketemu".', 'posisi = -1', {
          'posisi = 0': 'Jika tidak ketemu hasilnya `0`, seolah ada di posisi pertama.',
          'posisi = False': 'Yang diminta angka `-1`, bukan `False`.',
          'posisi = None': 'Kalau tidak ketemu hasilnya `None`, bukan `-1`.',
        }),
        slot('Telusuri semua posisi.', `for i in ${RANGE}`, {
          'for i in range(len(arr) - 1)': 'Isi terakhir tidak pernah diperiksa.',
          'for i in range(1, len(arr))': 'Isi pertama tidak pernah diperiksa.',
          'for i in len(arr)': '`len` memberi satu angka, tidak bisa ditelusuri.',
        }),
        slot('Ketemu: apa yang dicatat sebelum `break`?', 'posisi = i', {
          'posisi = arr[i]': 'Yang tersimpan isinya, bukan posisinya.',
          'posisi = target': 'Yang diminta posisinya, bukan angka yang dicari.',
          'posisi += 1': 'Hanya menambah `-1` menjadi `0`, bukan mencatat posisi.',
        }),
        slot('Satu `return` untuk kedua kemungkinan.', 'return posisi', {
          'return i': 'Yang keluar posisi terakhir dibaca, atau error kalau list kosong.',
          'return -1': 'Selalu melaporkan tidak ketemu.',
          'return target': 'Yang diminta posisinya.',
        }),
      ],
      trace: answerTrace,
    }],
  },
  practice: {
    read: {
      args: [array, 2],
      predict: read.predict,
      purpose: read.purpose,
      frameLines: [[1], [2, 3], [2, 3], [2, 3], [2, 3, 4]],
    },
    test: [
      { ...test[0], blank: 0, option: 'for i in range(len(arr) - 1)' },
      { ...test[1], blank: 1, option: 'if i == target' },
    ],
    change: [
      {
        request: 'Sekarang cukup jawab ada atau tidak: `True` kalau `target` ketemu, `False` kalau tidak.',
        tests: yesNo.tests,
        edits: [
          {
            line: 4,
            answer: 'return True',
            wrongHints: {
              'return False': 'Angka yang ketemu malah dijawab `False`.',
              'return target': 'Yang keluar angka yang dicari, bukan `True`.',
            },
          },
          {
            line: 5,
            answer: 'return False',
            wrongHints: {
              'return True': 'Angka yang tidak ada malah dijawab `True`.',
              'return 0': '`0` itu angka, bukan `False`.',
            },
          },
        ],
        lineHints: {
          2: 'List tetap ditelusuri satu per satu sampai habis.',
          3: yesNo.lineHints[3],
        },
        missed: 'Coba angka yang ada di list, lalu angka yang tidak ada. Keduanya harus `True` atau `False`.',
        why: yesNo.why,
      },
      {
        request: "Isi list sekarang dict dengan kunci `'id'`, misalnya `{'id': 7}`. `target` adalah id yang dicari, jawabannya tetap posisi.",
        tests: byId.tests,
        edits: [
          {
            line: 3,
            answer: "if arr[i]['id'] == target:",
            wrongHints: {
              "if arr[i] == target['id']:": "`target` itu angka, tidak punya `'id'`: `TypeError`.",
              "if arr['id'] == target:": '`arr` itu list, posisinya harus angka: `TypeError`.',
            },
          },
        ],
        lineHints: {
          1: "Masukannya tetap dua: list dan id yang dicari.",
          4: byId.lineHints[4],
        },
        alsoOk: {
          2: byId.alsoOk![2],
          5: byId.alsoOk![7],
        },
        missed: 'Coba cari id yang ada di list. Apakah posisinya sudah keluar?',
        why: 'Tiap isi sekarang dict, jadi yang dibandingkan id miliknya, bukan seluruh dict.',
      },
    ],
  },
  siblings: [
    {
      ...lastIndex,
      fnName: 'posisi_terakhir',
      starterCode: 'def posisi_terakhir(arr, target):\n    # tulis kodemu di sini\n    pass\n',
      tests: emptyList(lastIndex.tests),
      approaches: [
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Dari belakang', code: 'def posisi_terakhir(arr, target):\n    for i in range(len(arr) - 1, -1, -1):\n        if arr[i] == target:\n            return i\n    return -1', expectPass: true },
      ],
    },
    {
      ...words,
      fnName: 'cari_kata',
      starterCode: 'def cari_kata(kata, huruf):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        words.hints[0],
        'hasil = list kosong\nuntuk tiap posisi i:\n  jika kata[i] memuat huruf: tambahkan i ke hasil\nkembalikan hasil',
      ],
      tests: emptyList(words.tests),
      approaches: [
        { id: 'comprehension', label: 'list comprehension', complexity: 'O(total huruf)', pattern: /\[[^\]\n]*\bfor\b/ },
        { id: 'for', label: 'for loop', complexity: 'O(total huruf)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(total huruf)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'for + in', code: 'def cari_kata(kata, huruf):\n    hasil = []\n    for i in range(len(kata)):\n        if huruf in kata[i]:\n            hasil.append(i)\n    return hasil', expectPass: true },
        { name: 'comprehension', code: 'def cari_kata(kata, huruf):\n    return [i for i, k in enumerate(kata) if huruf in k]', expectPass: true },
      ],
    },
  ],
};

export default lesson;
