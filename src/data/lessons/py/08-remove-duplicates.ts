import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../08-remove-duplicates';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [common, single] = js.siblings;

const mission = 'Kembalikan list tanpa nilai ganda, urutan kemunculan pertama dipertahankan.';
const array = [3, 1, 3, 2];

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', hasil: '[]' }, array, note: 'Masukannya `[3, 1, 3, 2]`, `hasil` masih kosong.' },
  { stepLabel: 'x = 3', variables: { x: 3, hasil: '[3]' }, array, pointers: { x: 0 }, note: '`3` belum ada, simpan.' },
  { stepLabel: 'x = 1', variables: { x: 1, hasil: '[3, 1]' }, array, pointers: { x: 1 }, note: '`1` belum ada, simpan.' },
  { stepLabel: 'x = 3', variables: { x: 3, hasil: '[3, 1]' }, array, pointers: { x: 2 }, note: '`3` sudah ada, lewati.' },
  { stepLabel: 'x = 2', variables: { x: 2, hasil: '[3, 1, 2]' }, array, pointers: { x: 3 }, note: '`2` belum ada, simpan.' },
  { stepLabel: 'Selesai', variables: { x: 2, hasil: '[3, 1, 2]' }, array, note: 'Urutan kemunculan pertama tetap terjaga.' },
];

const indexTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: 0, hasil: '[]' }, array, pointers: { i: 0 }, note: 'Masukannya `[3, 1, 3, 2]`, `i` mulai dari posisi pertama.' },
  { stepLabel: 'Putaran 1', variables: { i: 1, hasil: '[3]' }, array, pointers: { i: 1 }, note: '`3` belum ada di `hasil`, simpan.' },
  { stepLabel: 'Putaran 2', variables: { i: 2, hasil: '[3, 1]' }, array, pointers: { i: 2 }, note: '`1` belum ada di `hasil`, simpan.' },
  { stepLabel: 'Putaran 3', variables: { i: 3, hasil: '[3, 1]' }, array, pointers: { i: 3 }, note: '`3` sudah ada, dilewati.' },
  { stepLabel: 'Putaran 4', variables: { i: 4, hasil: '[3, 1, 2]' }, array, note: '`2` belum ada di `hasil`, simpan.' },
  { stepLabel: 'Selesai', variables: { i: 4, hasil: '[3, 1, 2]' }, array, note: '`i < len(arr)` salah, `hasil` dikembalikan.' },
];

// --- Slots ---

const initSlot = () => slot('Nilai awal penampung?', '[]', {
  '{}': '`{}` itu dict, tidak punya `append`: error.',
  arr: '`hasil` jadi list yang sama dengan `arr`, duplikatnya ikut.',
  "''": 'Teks tidak punya `append`: error.',
});
const forSlot = () => slot('Kata untuk mengulang isi satu per satu?', 'for', {
  while: '`while` tidak mengisi `x`, jadi kodenya berhenti dengan `NameError`.',
  if: '`if` tidak mengisi `x`, jadi kodenya berhenti dengan `NameError`.',
  with: '`with` tidak mengisi `x`, jadi kodenya berhenti dengan `NameError`.',
});
const seenSlot = () => slot('Kapan nilai ini perlu disimpan?', 'x not in hasil', {
  'x in hasil': 'Hanya yang sudah ada yang disimpan, `hasil` tetap kosong.',
  'x not in arr': '`x` berasal dari `arr`, jadi tidak ada yang disimpan.',
  'arr not in hasil': 'Syaratnya selalu benar, jadi duplikat ikut masuk.',
});
const addSlot = () => slot('Simpan nilai baru.', 'hasil.append(x)', {
  'arr.append(x)': '`arr` terus memanjang, loop tidak berhenti.',
  'hasil.append(arr)': 'Yang dimasukkan seluruh list, bukan satu nilai.',
  'hasil = x': '`hasil` jadi satu nilai, bukan list lagi.',
});
const endSlot = () => slot('Baris setelah loop selesai.', 'return hasil', {
  'return arr': '`arr` masih berisi duplikat.',
  'return len(hasil)': 'Yang diminta list, bukan jumlahnya.',
  'print(hasil)': 'Hanya dicetak, hasil fungsinya `None`.',
});

const whileSlot = () => slot('Kata yang mengulang selama syaratnya benar?', 'while', {
  if: '`if` hanya memeriksa satu nilai.',
  for: '`for` butuh `in`, di sini kodenya error.',
  else: '`else` tidak menerima syarat, kodenya error.',
});
const boundSlot = () => slot('Lanjut selama posisinya masih di dalam list. Syaratnya?', 'i < len(arr)', {
  'i <= len(arr)': 'Posisi `len(arr)` di luar list: `IndexError`.',
  'i < len(hasil)': '`hasil` masih kosong, loop tidak pernah jalan.',
  'i < len(arr) - 1': 'Nilai terakhir tidak pernah diperiksa.',
});
const nextSlot = () => slot('Pindah ke posisi berikutnya.', 'i += 1', {
  'i -= 1': 'Posisi mundur terus sampai di luar list: `IndexError`.',
  'i = 1': '`i` macet di `1`, loop tidak berhenti.',
  'i + 1': 'Hasilnya tidak disimpan, `i` tidak pernah berubah.',
});

// --- Pre-Hard ---

const assign: Link = ['=', 'Beri nilai awal.', { '==': '`==` membandingkan, bukan mengisi.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }];

const box: Link[] = [
  ['hasil', 'Siapkan penampung nilai berbeda. Namanya?', { arr: '`arr` akan tertimpa.', x: 'Lalu `hasil` di baris lain belum dibuat: `NameError`.', return: '`return` bukan nama variabel.' }],
  assign,
  ['[]', 'Nilai awal sebelum ada yang disimpan?', { '{}': '`{}` itu dict, tidak punya `append`.', '0': 'Angka tidak punya `append`.', None: '`None` tidak bisa diisi.' }],
  NL,
];

const startIf: Link = ['if', 'Satu nilai diperiksa sekali. Mulai dengan?', {
  [OUT]: 'Loop ini belum punya isi.',
  else: 'Belum ada `if` sebelumnya.',
  for: '`for` mengulang, bukan memeriksa syarat: di sini kodenya error.',
}];

const missing: Link[] = [
  ['not', 'Yang dicari nilai yang BELUM ada. Kata pertamanya?', { in: 'Tanpa `not`, yang disimpan justru yang sudah ada.', is: '`is` menanyakan benda yang sama, bukan isi list.', '!': 'Python menulis "tidak" dengan kata, bukan `!`.' }],
  ['in', 'Lalu kata untuk "ada di dalam"?', { of: '`of` bukan kata Python.', '==': '`==` membandingkan, di sini kodenya error.', '=': '`=` mengisi nilai, di sini kodenya error.' }],
];

const appendTo: Link[] = [
  '.',
  ['append', 'Method untuk menambah satu isi di akhir list?', { pop: '`pop` membuang isi, bukan menambah.', push: 'Di Python namanya bukan `push`.', extend: '`extend` minta deret, angka membuatnya error.' }],
  '(',
];

const leaveIf = (name: string, hint: string) =>
  leave('Isi cabang ini sudah lengkap. Lalu?', { return: '`return` di sini berhenti setelah nilai pertama yang disimpan.', else: 'Tidak ada yang dikerjakan untuk nilai yang sudah ada.', [name]: hint });

const done: Link[] = [
  ['return', 'Semua sudah diperiksa. Serahkan hasil dengan?', { print: 'Tanpa kurung, `print` membuat kodenya error.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan satu list utuh.' }],
  ['hasil', 'Nilai yang diserahkan?', { arr: '`arr` masih berisi duplikat.', x: 'Hanya satu nilai, bukan list.', len: '`len` bukan hasilnya.' }],
];

const steps = pyChain([
  ...box,
  ['for', 'Semua isi harus diperiksa. Mulai dengan?', { if: '`if` tidak mengisi `x`, kodenya error.', while: '`while` tidak mengisi `x`, kodenya error.', return: 'Belum ada yang diperiksa.' }],
  ['x', 'Nama untuk satu nilai?', { arr: '`arr` akan tertimpa.', hasil: '`hasil` sudah dipakai untuk penampung.', return: '`return` bukan nama variabel.' }],
  ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['arr', 'Yang ditelusuri?', { hasil: '`hasil` masih kosong.', x: '`x` itu nama tiap nilai.', len: '`len` bukan sesuatu yang bisa ditelusuri.' }],
  ':',
  startIf,
  ['x', 'Nilai mana yang diperiksa?', { arr: 'Seluruh list tidak pernah ada di `hasil`: semua disimpan.', hasil: 'Syaratnya selalu benar, duplikat ikut masuk.', len: 'Syaratnya selalu benar, duplikat ikut masuk.' }],
  ...missing,
  ['hasil', 'Dicari di mana?', { arr: '`x` pasti ada di `arr`, jadi tidak ada yang disimpan.', x: 'Tidak bisa mencari di dalam satu angka: error.', len: '`len` bukan tempat mencari: error.' }],
  ':',
  ['hasil', 'List mana yang diisi?', { arr: '`arr` terus memanjang, loop tidak berhenti.', x: '`x` bukan list: error.', return: '`return` langsung mengakhiri fungsi.' }],
  ...appendTo,
  ['x', 'Nilai yang disimpan?', { arr: 'Yang tersimpan seluruh list.', hasil: 'List dimasukkan ke dirinya sendiri.', len: 'Yang tersimpan `len`, bukan nilainya.' }],
  ')',
  NL,
  leaveIf('hasil', 'Satu nilai cukup disimpan satu kali.'),
  leave('Setelah `if`, tidak ada lagi yang dikerjakan untuk satu nilai. Lalu?', { return: '`return` di dalam loop berhenti di nilai pertama.', break: '`break` menghentikan loop di nilai pertama.', x: '`for` sudah mengganti `x`.' }),
  ...done,
]);

const item = (ask: string): Link[] => [
  ['arr', ask, { hasil: '`hasil` hanya berisi yang sudah disimpan.', i: '`i` hanya angka, tidak punya posisi.', len: '`len` bukan list: error.' }],
  '[',
  ['i', 'Posisi yang mana?', { '0': 'Selalu nilai pertama yang diambil.', '1': 'Selalu nilai kedua yang diambil.', len: '`len` bukan angka posisi.' }],
  ']',
];

const indexRest: Link[] = [
  assign,
  ['0', 'Posisi paling pertama?', { '1': 'Nilai pertama terlewat.', '-1': 'Mulai dari belakang, urutannya jadi salah.', arr: 'Posisi harus angka, bukan list.' }],
  NL,
  ['while', 'Ulangi selama posisinya masih di dalam list. Dengan?', { if: '`if` hanya memeriksa satu nilai.', for: '`for` butuh `in`, di sini kodenya error.', return: 'Belum ada yang diperiksa.' }],
  ['i', 'Apa yang diuji oleh syaratnya?', { arr: 'List tidak bisa dibandingkan dengan angka: error.', hasil: 'List tidak bisa dibandingkan dengan angka: error.', '0': 'Angka tetap: posisinya akhirnya keluar list.' }],
  ['<', 'Lanjut selama posisi masih di dalam list. Tandanya?', { '<=': 'Posisi `len(arr)` ikut dibaca: `IndexError`.', '>': 'Untuk list berisi, loop tidak jalan.', '==': 'Untuk list berisi, loop tidak jalan.' }],
  ['len', 'Batasnya dihitung dengan?', { range: '`range` bukan angka: error.', sum: 'Batasnya jadi jumlah isi, bukan banyaknya.', str: '`str` memberi teks, tidak bisa jadi batas.' }],
  '(',
  ['arr', 'Banyaknya isi dari apa?', { hasil: '`hasil` masih kosong, loop tidak jalan.', i: 'Angka tidak punya panjang: error.', '0': 'Angka tidak punya panjang: error.' }],
  ')',
  ':',
  startIf,
  ...item('Nilai yang diperiksa diambil dari?'),
  ...missing,
  ['hasil', 'Dicari di mana?', { arr: 'Nilainya pasti ada di `arr`, jadi tidak ada yang disimpan.', i: 'Tidak bisa mencari di dalam angka: error.', len: '`len` bukan tempat mencari: error.' }],
  ':',
  ['hasil', 'List mana yang diisi?', { arr: '`arr` terus memanjang, loop tidak berhenti.', i: 'Angka tidak punya `append`: error.', return: '`return` langsung mengakhiri fungsi.' }],
  ...appendTo,
  ...item('Nilai yang disimpan diambil dari?'),
  ')',
  NL,
  leaveIf('i', 'Posisinya hanya maju kalau nilainya baru: loop macet.'),
  ['i', 'Sebelum putaran berikutnya, apa yang dimajukan?', { hasil: 'List tidak bisa ditambah angka: error.', arr: 'List tidak bisa ditambah angka: error.', return: '`return` di sini berhenti di putaran pertama.' }],
  ['+=', 'Majukan nilainya dengan?', { '-=': 'Posisi mundur sampai keluar list.', '==': '`==` hanya membandingkan.', '+': 'Hasilnya tidak disimpan.' }],
  ['1', 'Maju berapa?', { '2': 'Satu nilai terlewat tiap putaran.', '0': 'Posisi tidak pernah maju.', i: 'Posisi mulai `0`, jadi tidak pernah maju.' }],
  NL,
  leave('Posisi sudah dimajukan. Lalu?', { return: '`return` di dalam loop berhenti di putaran pertama.', break: '`break` menghentikan loop di putaran pertama.', else: 'Tidak ada `if` yang butuh `else` di sini.' }),
  ...done,
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };
const relabel = <T extends { label: string }>(tests: T[]) => tests.map((t) => ({ ...t, label: t.label.replace('Array', 'List') }));

const lesson: AlgorithmLesson = {
  id: 'remove-duplicates',
  fnName: 'hapus_duplikat',
  langNotes: [
    '`x in hasil` di Python memeriksa isi list. Di JavaScript `x in hasil` justru memeriksa posisinya.',
    'List kosong `[]` dianggap `False` di Python. Di JavaScript array kosong dianggap `true`.',
    '`arr[-1]` di Python berarti isi paling belakang. Di JavaScript `arr[-1]` menghasilkan `undefined`.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def hapus_duplikat(arr):
    hasil = {{0}}
    for x in arr:
        if {{1}} not in hasil:
            hasil.append(x)
    return {{2}}`, 'py'),
      blanks: [
        slot('Nilai awal penampung?', '[]', {
          '{}': '`{}` itu dict, tidak punya `append`: error.',
          arr: '`hasil` jadi list yang sama dengan `arr`, duplikatnya ikut.',
        }),
        slot('Nilai apa yang dicek keberadaannya?', 'x', {
          arr: 'Seluruh list tidak pernah ada di `hasil`: semua disimpan.',
          hasil: 'Syaratnya selalu benar, duplikat ikut masuk.',
        }),
        slot('Apa yang dikembalikan?', 'hasil', {
          arr: '`arr` masih berisi duplikat.',
          x: '`x` hanya satu nilai, yang terakhir dibaca.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`def hapus_duplikat(arr):
    hasil = {{0}}
    for x {{1}} arr:
        if {{2}}:
            hasil.{{3}}({{4}})
    return hasil`, 'py'),
      blanks: [
        initSlot(),
        slot('Kata untuk mengambil isi list satu per satu?', 'in', {
          of: '`of` bukan kata Python, kodenya error.',
          '=': '`for` di Python tidak memakai `=`, kodenya error.',
          is: '`is` hanya membandingkan, di sini kodenya error.',
        }),
        seenSlot(),
        slot('Method untuk menambah di akhir list?', 'append', {
          pop: '`pop` membuang isi, bukan menambah: error.',
          push: 'Di Python namanya bukan `push`: error.',
          extend: '`extend` minta deret, angka membuatnya `TypeError`.',
        }),
        slot('Apa yang disimpan?', 'x', {
          arr: 'Yang dimasukkan seluruh list, bukan satu nilai.',
          hasil: 'List dimasukkan ke dirinya sendiri.',
          'len(hasil)': 'Itu jumlah isi `hasil`, bukan nilainya.',
        }),
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`def hapus_duplikat(arr):
    hasil = {{0}}
    {{1}} {{2}}:
        if {{3}}:
            {{4}}
    {{5}}`, 'py'),
      blanks: [
        initSlot(),
        forSlot(),
        slot('Ambil isi list satu per satu.', 'x in arr', {
          'x in range(arr)': '`range` butuh angka, bukan list: kodenya error.',
          'arr in x': 'Terbalik: yang ditelusuri `arr`, bukan `x`.',
          'x = arr': '`for` di Python tidak memakai `=`, kodenya error.',
        }),
        seenSlot(),
        addSlot(),
        endSlot(),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`def hapus_duplikat(arr):
    {{0}}
    {{1}}:
        {{2}}:
            {{3}}
    {{4}}`, 'py'),
      blanks: [
        slot('Siapkan penampung nilai berbeda.', 'hasil = []', {
          'hasil = {}': '`{}` itu dict, tidak punya `append`: error.',
          'hasil = arr': '`hasil` jadi list yang sama dengan `arr`, duplikatnya ikut.',
          "hasil = ''": 'Teks tidak punya `append`: error.',
        }),
        slot('Telusuri semua nilai.', 'for x in arr', {
          'for x in range(len(arr))': '`x` berisi posisi `0`, `1`, `2`, bukan isi list.',
          'for x in arr[1:]': 'Isi pertama terlewat.',
          'while x in arr': '`x` belum punya nilai: `NameError`.',
        }),
        slot('Syarat untuk menyimpan?', 'if x not in hasil', {
          'if x in hasil': 'Hanya yang sudah ada yang disimpan, `hasil` tetap kosong.',
          'if x not in arr': '`x` berasal dari `arr`, jadi tidak ada yang disimpan.',
          'if arr not in hasil': 'Syaratnya selalu benar, jadi duplikat ikut masuk.',
        }),
        addSlot(),
        endSlot(),
      ],
      trace,
    },
    prehard: {
      lang: 'py',
      mission: 'Kosong total! Susun `hapus_duplikat(arr)` potong demi potong.',
      headerLine: 'def hapus_duplikat(arr):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's4',
        {
          langsung: 'Kali ini ambil nilainya langsung satu per satu, tanpa nomor posisi. Mulai dengan apa?',
          posisi: 'Kali ini telusuri lewat nomor posisi yang kamu atur sendiri. Nama variabel posisinya?',
        },
        'i',
        { if: '`if` tidak membuat nilai atau posisi apa pun untuk diperiksa.', while: 'Belum ada nilai atau posisi yang bisa diperiksa.' },
        indexRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { langsung: trace, posisi: indexTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission: 'Tulis `hapus_duplikat(arr)` secara bebas. Kembalikan list tanpa nilai ganda dengan urutan kemunculan pertama.',
      starterCode: 'def hapus_duplikat(arr):\n    # tulis kodemu di sini\n    pass\n',
      tests: relabel(js.tiers.hard.tests),
      approaches: [
        { id: 'dict', label: 'dict', complexity: 'O(n)', pattern: /\bdict\b|=\s*\{\s*\}/ },
        { id: 'set', label: 'set', complexity: 'O(n)', pattern: /\bset\s*\(/ },
        { id: 'for', label: 'for loop', complexity: 'O(n²)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n²)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [
        { id: 'no-sort', pattern: /\bsorted\s*\(|\.sort\s*\(/, message: 'Mengurutkan merusak urutan kemunculan pertama.', severity: 'bug' },
        noPrint,
      ],
      samples: [
        { name: 'for + not in', code: 'def hapus_duplikat(arr):\n    hasil = []\n    for x in arr:\n        if x not in hasil:\n            hasil.append(x)\n    return hasil', expectPass: true },
        { name: 'dict.fromkeys', code: 'def hapus_duplikat(arr):\n    return list(dict.fromkeys(arr))', expectPass: true },
        { name: 'set terlihat', code: 'def hapus_duplikat(arr):\n    terlihat = set()\n    hasil = []\n    for x in arr:\n        if x not in terlihat:\n            terlihat.add(x)\n            hasil.append(x)\n    return hasil', expectPass: true },
        { name: 'Demo Bug (hanya cek tetangga)', code: 'def hapus_duplikat(arr):\n    hasil = []\n    for x in arr:\n        if not hasil or hasil[-1] != x:\n            hasil.append(x)\n    return hasil', expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def hapus_duplikat(arr):
    hasil = []
    i = 0
    {{0}} {{1}}:
        if arr[i] {{2}} hasil:
            hasil.append({{3}})
        {{4}}
    return hasil`, 'py'),
      blanks: [
        whileSlot(),
        boundSlot(),
        slot('Kapan nilai di posisi ini perlu disimpan?', 'not in', {
          in: 'Hanya yang sudah ada yang disimpan, `hasil` tetap kosong.',
          '!=': 'Angka tidak pernah sama dengan list, jadi semua disimpan.',
          'is not': 'Angka bukan list itu sendiri, jadi semua disimpan.',
        }),
        slot('Apa yang disimpan?', 'arr[i]', {
          i: '`i` hanya posisi, bukan nilainya.',
          arr: 'Yang dimasukkan seluruh list, bukan satu nilai.',
          'hasil[i]': 'Mengambil dari `hasil`, bukan dari masukan: error.',
        }),
        nextSlot(),
      ],
      trace: indexTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def hapus_duplikat(arr):
    hasil = {{0}}
    i = 0
    {{1}} {{2}}:
        if {{3}}:
            {{4}}
        {{5}}
    {{6}}`, 'py'),
      blanks: [
        initSlot(),
        whileSlot(),
        boundSlot(),
        slot('Kapan `arr[i]` belum ada di penampung?', 'arr[i] not in hasil', {
          'arr[i] in hasil': 'Hanya yang sudah ada yang disimpan, `hasil` tetap kosong.',
          'arr[i] not in arr': 'Nilainya pasti ada di `arr`, jadi tidak ada yang disimpan.',
          'i not in hasil': 'Yang dicari angka posisi, padahal isi `hasil` adalah nilai.',
        }),
        slot('Simpan nilai baru.', 'hasil.append(arr[i])', {
          'hasil.append(i)': '`i` hanya posisi, bukan nilainya.',
          'arr.append(arr[i])': '`arr` terus memanjang, loop tidak berhenti.',
          'hasil.append(arr)': 'Yang dimasukkan seluruh list, bukan satu nilai.',
        }),
        nextSlot(),
        endSlot(),
      ],
      trace: indexTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def hapus_duplikat(arr):
    {{0}}
    i = 0
    {{1}}:
        {{2}}:
            {{3}}
        {{4}}
    {{5}}`, 'py'),
      blanks: [
        slot('Siapkan penampung nilai berbeda.', 'hasil = []', {
          'hasil = {}': '`{}` itu dict, tidak punya `append`: error.',
          'hasil = arr': '`hasil` jadi list yang sama dengan `arr`, duplikatnya ikut.',
          "hasil = ''": 'Teks tidak punya `append`: error.',
        }),
        slot('Telusuri semua posisi.', 'while i < len(arr)', {
          'while i <= len(arr)': 'Posisi `len(arr)` di luar list: `IndexError`.',
          'if i < len(arr)': '`if` hanya memeriksa satu nilai.',
          'while i < len(hasil)': '`hasil` masih kosong, loop tidak pernah jalan.',
        }),
        slot('Syarat untuk menyimpan?', 'if arr[i] not in hasil', {
          'if arr[i] in hasil': 'Hanya yang sudah ada yang disimpan, `hasil` tetap kosong.',
          'if arr[i] not in arr': 'Nilainya pasti ada di `arr`, jadi tidak ada yang disimpan.',
          'if i not in hasil': 'Yang dicari angka posisi, padahal isi `hasil` adalah nilai.',
        }),
        slot('Simpan nilai baru.', 'hasil.append(arr[i])', {
          'hasil.append(i)': '`i` hanya posisi, bukan nilainya.',
          'arr.append(arr[i])': '`arr` terus memanjang, loop tidak berhenti.',
          'hasil.append(arr)': 'Yang dimasukkan seluruh list, bukan satu nilai.',
        }),
        nextSlot(),
        endSlot(),
      ],
      trace: indexTrace,
    }],
  },
  practice: {
    read: {
      ...js.practice!.read,
      purpose: slot('`hasil` dipakai untuk menyimpan apa?', 'Tiap nilai yang berbeda, masing-masing sekali', {
        'Semua nilai yang sudah dibaca': 'Nilai yang sudah ada dilewati, jadi tidak semuanya masuk.',
        'Hanya nilai yang muncul lebih dari sekali': '`1` hanya muncul sekali, tapi tetap masuk `hasil`.',
      }),
      frameLines: [[2], [3, 4, 5], [3, 4, 5], [3, 4], [3, 4, 5], [6]],
    },
    test: [
      { ...js.practice!.test[0], option: 'for x in arr[1:]' },
      js.practice!.test[1],
    ],
    change: [
      {
        request: js.practice!.change[0].request,
        tests: js.practice!.change[0].tests,
        edits: [
          {
            line: 4,
            answer: 'if not hasil or hasil[-1] != x:',
            wrongHints: {
              'if hasil[-1] != x:': 'Di awal `hasil` masih kosong, jadi `hasil[-1]` error: `IndexError`.',
              'if not hasil or hasil[0] != x:': 'Yang dibandingkan isi pertama `hasil`, bukan yang terakhir disimpan.',
            },
          },
        ],
        lineHints: {
          1: 'Masukannya tetap satu list.',
          2: 'Penampungnya tetap mulai kosong.',
        },
        alsoOk: {
          3: js.practice!.change[0].alsoOk![3],
          5: js.practice!.change[0].alsoOk![5],
          6: 'Bisa juga di sini dengan menyusun list baru, tapi perulangannya jadi tidak terpakai.',
        },
        missed: js.practice!.change[0].missed,
        why: 'Cukup bandingkan dengan yang terakhir disimpan. `not hasil` menjaga saat `hasil` masih kosong.',
      },
      {
        request: js.practice!.change[1].request,
        tests: js.practice!.change[1].tests,
        edits: [
          {
            line: 3,
            answer: 'for x in reversed(arr):',
            wrongHints: {
              'for x in sorted(arr):': 'Nilainya diurutkan dulu, urutan aslinya hilang.',
              'for x in arr[1:]:': 'Isi pertama dilewati, dan bacanya tetap dari depan.',
            },
          },
          {
            line: 5,
            answer: 'hasil.insert(0, x)',
            wrongHints: {
              'hasil.insert(x, 0)': 'Terbalik: posisi ditulis dulu, baru nilainya.',
              'hasil.insert(-1, x)': '`-1` menyisipkan sebelum isi terakhir, bukan di paling depan.',
            },
          },
        ],
        lineHints: {
          1: 'Masukannya tetap satu list.',
          2: 'Penampungnya tetap mulai kosong.',
        },
        alsoOk: {
          4: js.practice!.change[1].alsoOk![4],
          6: 'Bisa juga di sini, dengan membalik hasilnya atau memakai `dict.fromkeys`.',
        },
        missed: js.practice!.change[1].missed,
        why: 'Dibaca dari belakang, yang ditemukan lebih dulu adalah yang paling akhir. `insert(0, x)` menaruhnya di depan supaya urutannya tidak terbalik.',
      },
    ],
  },
  siblings: [
    {
      ...common,
      title: 'Irisan Dua List',
      mission: 'Kembalikan nilai yang ada di `a` dan juga di `b`, tanpa nilai ganda, urut sesuai kemunculan pertamanya di `a`.',
      starterCode: 'def irisan(a, b):\n    # tulis kodemu di sini\n    pass\n',
      tests: relabel(common.tests),
      approaches: [
        { id: 'set', label: 'set', complexity: 'O(n + m)', pattern: /\bset\s*\(/ },
        { id: 'scan', label: 'Cek dengan in', complexity: 'O(n × m)', pattern: /\bif\b[^\n]*\bin\b/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n × m)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'in', code: 'def irisan(a, b):\n    hasil = []\n    for x in a:\n        if x in b and x not in hasil:\n            hasil.append(x)\n    return hasil', expectPass: true },
      ],
    },
    {
      ...single,
      fnName: 'jumlah_tunggal',
      starterCode: 'def jumlah_tunggal(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        single.hints[0],
        'total = 0\nuntuk tiap x di arr:\n  jika x muncul tepat sekali: total += x\nkembalikan total',
      ],
      tests: relabel(single.tests),
      approaches: [
        { id: 'count', label: 'arr.count', complexity: 'O(n²)', pattern: /\.count\s*\(/ },
        { id: 'map', label: 'Hitung frekuensi', complexity: 'O(n)', pattern: /\bCounter\b|\bdict\b|\{\s*\}/ },
        { id: 'scan', label: 'Hitung ulang tiap angka', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'count', code: 'def jumlah_tunggal(arr):\n    total = 0\n    for x in arr:\n        if arr.count(x) == 1:\n            total += x\n    return total', expectPass: true },
      ],
    },
  ],
};

export default lesson;
