import type { AlgorithmLesson, HardTestCase, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../13-move-zeroes';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [remove, parity] = js.siblings;

const mission =
  'Geser semua `0` di `arr` ke belakang tanpa mengubah urutan angka lainnya, lalu kembalikan list-nya. List kosong atau tanpa `0` tidak berubah.';

const arr = [0, 4, 0, 7, 2];

const pointerTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', tulis: 0 }, array: arr, pointers: { tulis: 0 }, note: '`tulis` menunjuk tempat untuk angka bukan nol berikutnya.' },
  { stepLabel: 'i = 0', variables: { i: 0, tulis: 0 }, array: arr, pointers: { tulis: 0, i: 0 }, note: 'Nol dilewati, `tulis` diam.' },
  { stepLabel: 'i = 1', variables: { i: 1, tulis: 1 }, array: [4, 4, 0, 7, 2], pointers: { tulis: 1, i: 1 }, note: '`4` ditulis di posisi `0`, lalu `tulis` maju.' },
  { stepLabel: 'i = 3', variables: { i: 3, tulis: 2 }, array: [4, 7, 0, 7, 2], pointers: { tulis: 2, i: 3 }, note: 'Nol di `i = 2` sudah dilewati. `7` ditulis di posisi `1`.' },
  { stepLabel: 'i = 4', variables: { i: 4, tulis: 3 }, array: [4, 7, 2, 7, 2], pointers: { tulis: 3, i: 4 }, note: '`2` ditulis di posisi `2`. Sisa di belakang masih nilai lama.' },
  { stepLabel: 'Isi nol', variables: { i: 4, tulis: 3 }, array: [4, 7, 2, 0, 0], pointers: { tulis: 3 }, note: 'Mulai dari `tulis` sampai ujung, isi `0`.' },
];

const buildTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', hasil: '[]' }, array: arr, note: '`hasil` adalah list baru yang masih kosong.' },
  { stepLabel: 'x = 0', variables: { x: 0, hasil: '[]' }, array: arr, pointers: { x: 0 }, note: 'Nol tidak dimasukkan dulu.' },
  { stepLabel: 'x = 4', variables: { x: 4, hasil: '[4]' }, array: arr, pointers: { x: 1 }, note: '`4` ditambahkan di belakang `hasil`.' },
  { stepLabel: 'x = 7', variables: { x: 7, hasil: '[4, 7]' }, array: arr, pointers: { x: 3 }, note: 'Nol kedua dilewati, lalu `7` masuk.' },
  { stepLabel: 'x = 2', variables: { x: 2, hasil: '[4, 7, 2]' }, array: arr, pointers: { x: 4 }, note: '`2` masuk. Semua angka bukan nol sudah terkumpul.' },
  { stepLabel: 'Isi nol', variables: { x: 2, hasil: '[4, 7, 2, 0, 0]' }, array: arr, note: 'Tambah `0` sampai panjang `hasil` sama dengan `arr`.' },
];

// --- Slots ---

const startSlot = () => slot('Siapkan penunjuk tempat menulis.', 'tulis = 0', {
  'tulis = 1': 'Posisi `0` tidak pernah ditulisi.',
  'tulis = len(arr)': 'Menulisnya jadi di luar list: `IndexError`.',
  'tulis = []': '`tulis` harus angka posisi, bukan list.',
});
const restSlot = (question: string, prefix: string, wrong: [string, string, string]) =>
  slot(question, `${prefix}range(tulis, len(arr))`, {
    [`${prefix}${wrong[0]}`]: 'Semua angka tertimpa nol, termasuk yang sudah dirapikan.',
    [`${prefix}${wrong[1]}`]: 'Posisi `tulis` sendiri tidak diisi nol.',
    [`${prefix}${wrong[2]}`]: 'Deretnya kosong: nilai lama tertinggal di belakang.',
  });
const forwardSlot = () => slot('Geser tempat menulis berikutnya.', 'tulis += 1', {
  'tulis -= 1': '`tulis` jadi negatif: menulisnya dari belakang list.',
  'tulis + 1': 'Hasilnya tidak disimpan, `tulis` tetap `0`.',
  'i += 1': '`for` mengganti `i` lagi, dan `tulis` tetap `0`.',
});

// --- Pre-Hard ---

const forWord: Link = ['for', 'Semua angka harus dibaca. Mulai dengan?', { if: '`if` tidak mengulang.', while: '`while` tidak membuat variabel baru, kodenya error.', return: 'Belum ada hasil.' }];
const inWord: Link = ['in', 'Ambil satu per satu dengan?', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }];
const assign: Link = ['=', 'Isi dengan tanda apa?', { '==': '`==` hanya membandingkan.', '+=': 'Itu menjumlahkan, bukan mengganti.', '!=': '`!=` hanya membandingkan.' }];
const notEqual: Link = ['!=', 'Pembandingnya: yang dipilih yang bukan nol.', { '==': 'Malah nolnya yang dipilih.', '>': 'Angka negatif ikut terbuang.', '=': '`=` mengisi nilai, di sini error.' }];
const give: Link = ['return', 'Selesai. Serahkan hasilnya dengan?', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan list jadi.' }];
const ifWord = (afterFor: string): Link => ['if', 'Saring angkanya. Mulai dengan?', {
  [OUT]: afterFor,
  for: '`for` butuh `in`, kodenya error.',
  return: 'Fungsi keluar sebelum semua angka dibaca.',
}];
const item = (ask: string, wrongArr: Record<string, string>, position: Link): Link[] => [['arr', ask, wrongArr], '[', position, ']'];
const lengthOf = (ask: string): Link[] => [
  ['len', ask, { arr: '`arr` bukan fungsi: error.', sum: 'Itu jumlah isinya, bukan banyaknya.', max: 'Itu isi terbesar, bukan banyaknya.' }],
  '(',
  ['arr', 'Panjang apa?', { tulis: 'Yang diukur list yang dibaca, bukan `tulis`.', i: 'Yang diukur list yang dibaca, bukan `i`.', range: '`range` bukan list yang diminta.' }],
  ')',
];
const range: Link = ['range', 'Pembuat deret angka posisi?', { len: '`len(arr)` satu angka, tidak bisa ditelusuri.', arr: '`arr` bukan fungsi: error.', int: '`int` tidak membuat deret.' }];

const steps = pyChain([
  ['tulis', 'Siapkan penunjuk tempat menulis. Namanya?', { arr: '`arr` sudah dipakai parameter.', return: '`return` bukan nama variabel.' }],
  ['=', 'Beri nilai awal.', { '==': '`==` membandingkan, bukan mengisi.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  ['0', 'Mulai menulis di posisi berapa?', { '1': 'Posisi `0` tidak pernah ditulisi.', '-1': 'Itu posisi paling belakang.', 'len(arr)': 'Itu di luar list: `IndexError`.' }],
  NL,
  forWord,
  ['i', 'Nama untuk nomor posisi?', { arr: 'Itu list-nya.', tulis: 'Sudah dipakai untuk posisi tulis.', in: '`in` bukan nama variabel.' }],
  inWord,
  range,
  '(',
  ...lengthOf('Sampai posisi mana? Dihitung dengan?'),
  ')',
  ':',
  ifWord('Loop ini belum punya isi.'),
  ...item('Apa yang diperiksa? Mulai dari?', { i: 'Itu posisinya, bukan isinya.', tulis: 'Itu posisi tulis.', len: '`len` bukan list.' },
    ['i', 'Posisi yang mana?', { tulis: 'Yang diperiksa angka yang sedang dibaca.', '0': 'Selalu isi pertama yang diperiksa.', '1': 'Selalu isi kedua yang diperiksa.' }]),
  notEqual,
  ['0', 'Angka apa yang harus dilewati?', { '1': 'Yang digeser ke belakang nol.', i: '`i` adalah posisi.', tulis: '`tulis` adalah posisi.' }],
  ':',
  ...item('Angkanya ditulis ke mana? Mulai dari?', { i: 'Itu posisi, bukan list.', tulis: 'Itu angka, tidak punya posisi.', [OUT]: 'Cabang ini belum punya isi.' },
    ['tulis', 'Posisi yang mana?', { i: 'Angkanya ditulis ke dirinya sendiri.', '0': 'Semua angka menimpa posisi pertama.', len: '`len` bukan angka posisi.' }]),
  assign,
  ...item('Salin dari mana?', { i: 'Itu posisi, bukan angkanya.', tulis: 'Itu angka, tidak punya posisi.', '0': '`0` bukan list.' },
    ['i', 'Posisi yang mana?', { tulis: 'Menyalin ke dirinya sendiri.', '0': 'Yang disalin selalu isi pertama.', len: '`len` bukan angka posisi.' }]),
  NL,
  ['tulis', 'Apa yang dimajukan setelah menulis?', { i: '`i` sudah dimajukan oleh `for`.', arr: 'List tidak bisa ditambah angka.', [OUT]: '`tulis` tidak pernah maju.' }],
  ['+=', 'Majukan satu dengan?', { '-=': '`tulis` mundur ke posisi negatif.', '==': 'Hanya membandingkan, `tulis` tetap.', '+': 'Hasilnya tidak disimpan.' }],
  ['1', 'Maju berapa?', { '2': 'Ada posisi yang terlompati.', '0': '`tulis` tidak pernah maju.', i: 'Majunya jadi sejauh posisi baca.' }],
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { return: 'Fungsi keluar di angka bukan nol pertama.', tulis: '`tulis` sudah dimajukan.', else: '`else` harus sejajar dengan `if`.' }),
  leave('Untuk satu angka tidak ada lagi yang dikerjakan. Lalu?', { return: 'Fungsi keluar sebelum semua angka dibaca.', break: 'Loop berhenti terlalu cepat.', else: 'Tidak ada yang perlu dikerjakan untuk nol.' }),
  ['for', 'Sisa posisi di belakang harus diisi. Mulai dengan?', { if: '`i` masih posisi terakhir: hanya satu yang diisi.', return: 'Fungsi keluar sebelum nol diisikan.', else: '`else` tidak menerima `i in ...`, kodenya error.' }],
  ['i', 'Nama untuk nomor posisi?', { arr: 'Itu list-nya.', tulis: '`tulis` sebaiknya tetap, jadi awal deret.', in: '`in` bukan nama variabel.' }],
  inWord,
  range,
  '(',
  ['tulis', 'Sisa posisi dimulai dari mana?', { '0': 'Semua angka tertimpa nol.', i: 'Posisi awalnya meleset: `i` posisi terakhir tadi.', arr: '`range` butuh angka, bukan list.' }],
  ',',
  ...lengthOf('Batas akhirnya dihitung dengan?'),
  ')',
  ':',
  ...item('Posisi mana yang diisi? Mulai dari?', { i: 'Itu angka posisi, bukan list.', tulis: 'Itu angka, tidak punya posisi.', [OUT]: 'Loop ini belum punya isi.' },
    ['i', 'Posisi yang mana?', { tulis: 'Hanya satu posisi yang terisi.', '0': 'Hanya posisi pertama yang terisi.', len: '`len` bukan angka posisi.' }]),
  assign,
  ['0', 'Diisi apa?', { '1': 'Yang dipindah ke belakang adalah nol.', tulis: 'Itu banyaknya angka bukan nol.', i: 'Yang tersimpan nomor posisi.' }],
  NL,
  leave('Isi loop ini sudah lengkap. Lalu?', { return: 'Fungsi keluar setelah satu posisi.', break: 'Hanya satu posisi yang terisi.', i: '`for` sudah mengganti `i`.' }),
  give,
  ['arr', 'Apa yang diserahkan?', { tulis: 'Itu banyaknya angka bukan nol.', len: '`len` bukan hasilnya.', i: '`i` hanya nomor posisi.' }],
]);

const listPath: Link[] = [
  assign,
  ['[]', 'List barunya mulai dari apa?', { '{}': 'Itu dict kosong, tidak punya `append`.', arr: 'Itu list yang sama, loop tidak selesai.', '0': 'Angka tidak bisa menampung isi.' }],
  NL,
  forWord,
  ['x', 'Nama untuk satu angka?', { arr: 'Itu list yang dibaca.', hasil: 'Sudah dipakai untuk list baru.', in: '`in` bukan nama variabel.' }],
  inWord,
  ['arr', 'Angkanya diambil dari mana?', { hasil: '`hasil` masih kosong.', x: '`x` itu nama tiap angka.', len: '`len` tidak bisa ditelusuri.' }],
  ':',
  ifWord('Loop ini belum punya isi.'),
  ['x', 'Apa yang diperiksa?', { arr: 'Itu seluruh list, nol ikut masuk.', hasil: 'Itu list barunya.', i: 'Di cara ini tidak ada `i`.' }],
  notEqual,
  ['0', 'Angka apa yang tidak ikut dimasukkan?', { '1': 'Angka `1` yang tertahan, nol ikut masuk.', x: 'Selalu sama dengan dirinya, tidak ada yang masuk.', arr: 'Angka tidak pernah sama dengan list.' }],
  ':',
  ['hasil', 'Angkanya ditaruh di list mana?', { arr: 'List yang dibaca terus memanjang.', x: '`x` cuma angka.', [OUT]: 'Cabang ini belum punya isi.' }],
  '.',
  ['append', 'Taruh di belakang dengan?', { add: '`add` milik set, list tidak punya.', push: '`push` tidak ada di list Python.', pop: '`pop` membuang isi, bukan menambah.' }],
  '(',
  ['x', 'Apa yang dimasukkan?', { arr: 'Yang masuk seluruh list.', '0': 'Angkanya hilang, yang masuk nol.', hasil: 'List dimasukkan ke dirinya sendiri.' }],
  ')',
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { return: 'Fungsi keluar di angka bukan nol pertama.', x: '`for` sudah mengganti `x`.', else: '`else` harus sejajar dengan `if`.' }),
  leave('Untuk satu angka tidak ada lagi yang dikerjakan. Lalu?', { return: 'Fungsi keluar sebelum semua angka dibaca.', break: 'Loop berhenti terlalu cepat.', else: 'Tidak ada yang perlu dikerjakan untuk nol.' }),
  ['while', 'Tambah nol selama list baru masih kependekan. Mulai dengan?', { if: '`if` hanya menambah satu nol.', for: '`for` butuh `in`, bukan syarat.', return: 'Nolnya belum ditambahkan.' }],
  ['len', 'Panjang dihitung dengan?', { int: '`int` tidak bisa menghitung isi list: error.', list: 'Itu list, tidak bisa dibandingkan dengan angka.', hasil: '`hasil` bukan fungsi: error.' }],
  '(',
  ['hasil', 'Panjang siapa yang masih kurang?', { arr: 'Panjang `arr` tidak berubah, nol tidak ditambahkan.', x: '`x` satu angka, tidak punya panjang.', i: '`i` tidak pernah dibuat.' }],
  ')',
  ['<', 'Pembandingnya.', { '<=': 'Kelebihan satu nol.', '>': 'Tidak pernah benar, nol tidak ditambahkan.', '==': 'Hanya benar saat panjangnya sudah sama.' }],
  ...lengthOf('Sampai sepanjang apa?'),
  ':',
  ['hasil', 'List mana yang ditambah?', { arr: '`hasil` tidak memanjang, loop tidak selesai.', x: '`x` cuma angka.', [OUT]: 'Loop ini belum punya isi.' }],
  '.',
  ['append', 'Tambahkan di belakang dengan?', { add: '`add` milik set, list tidak punya.', push: '`push` tidak ada di list Python.', pop: '`pop` membuang isi, bukan menambah.' }],
  '(',
  ['0', 'Diisi apa?', { '1': 'Yang dipindah ke belakang adalah nol.', x: '`x` masih angka terakhir yang dibaca.', arr: 'Yang masuk seluruh list.' }],
  ')',
  NL,
  leave('Isi loop ini sudah lengkap. Lalu?', { return: 'Fungsi keluar setelah satu nol.', break: 'Hanya satu nol yang ditambahkan.', x: '`x` tidak dipakai lagi.' }),
  give,
  ['hasil', 'List mana yang diserahkan?', { arr: '`arr` belum dirapikan.', len: '`len` bukan hasilnya.', x: '`x` hanya angka terakhir.' }],
];

// --- Hard ---

const listWords = (tests: HardTestCase[]) => tests.map((t) => (t.label === 'Array kosong' ? { ...t, label: 'List kosong' } : t));
const printWarn = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };
const pointerRule = js.tiers.hard.approaches.find((a) => a.id === 'pointer')!;
const newList = { id: 'new-list', label: 'List baru', complexity: 'O(n)', pattern: /\.(append|extend)\s*\(|\[[^\]\n]*\bfor\b|\bfilter\s*\(/ };
const oneByOne = { id: 'splice', label: 'Hapus satu-satu', complexity: 'O(n²)', pattern: /\.(remove|pop)\s*\(/, note: 'Menghapus di tengah list menggeser isi lain, jadi lambat.' };

const lesson: AlgorithmLesson = {
  id: 'move-zeroes',
  fnName: 'geser_nol',
  langNotes: [
    '`for x in arr` memberi isi list satu per satu. Di JavaScript `for...in` justru memberi posisinya.',
    'Variabel `i` tetap ada setelah `for` selesai, berisi angka terakhirnya, asalkan loop sempat berjalan. Di JavaScript `let i` milik `for` hilang setelah loop.',
    'Menambah isi di belakang list memakai `append`, bukan `push`.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def geser_nol(arr):
    tulis = {{0}}
    for i in range(len(arr)):
        if arr[i] != 0:
            arr[tulis] = {{1}}
            tulis += 1
    for i in range({{2}}, len(arr)):
        arr[i] = 0
    return arr`, 'py'),
      blanks: [
        slot('Di posisi mana angka bukan nol pertama ditaruh?', '0', {
          '1': 'Posisi `0` tidak pernah ditulisi.',
          'len(arr)': 'Menulis di luar list: `IndexError`.',
        }),
        slot('Nilai apa yang dipindahkan ke depan?', 'arr[i]', {
          i: '`i` hanya nomor posisi, bukan angka di dalam list.',
          'arr[tulis]': 'Menyalin ke dirinya sendiri: tidak ada yang berpindah.',
        }),
        slot('Dari posisi mana sisanya harus diisi nol?', 'tulis', {
          '0': 'Angka yang sudah dirapikan ikut tertimpa nol.',
          'len(arr)': 'Loop tidak jalan, nilai lama tertinggal di belakang.',
        }),
      ],
      trace: pointerTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def geser_nol(arr):
    tulis = 0
    for i in {{0}}:
        if {{1}}:
            arr[tulis] = arr[i]
            {{2}}
    for i in {{3}}:
        arr[i] = 0
    return arr`, 'py'),
      blanks: [
        slot('Deret posisi mana yang harus dibaca?', 'range(len(arr))', {
          'range(len(arr) - 1)': 'Angka terakhir tidak pernah diperiksa.',
          'range(1, len(arr))': 'Angka pertama tidak pernah diperiksa.',
          'len(arr)': 'Itu satu angka, tidak bisa ditelusuri: error.',
        }),
        slot('Angka yang mana yang dipindahkan ke depan?', 'arr[i] != 0', {
          'arr[i] == 0': 'Terbalik: malah nolnya yang dikumpulkan di depan.',
          'arr[i] > 0': 'Angka negatif ikut terbuang.',
          'tulis != 0': '`tulis` mulai dari `0`, jadi syaratnya tidak pernah benar.',
        }),
        forwardSlot(),
        restSlot('Posisi mana yang diisi nol?', '', ['range(len(arr))', 'range(tulis + 1, len(arr))', 'range(len(arr), tulis)']),
      ],
      trace: pointerTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def geser_nol(arr):
    {{0}}
    for i in range(len(arr)):
        if {{1}}:
            {{2}}
            {{3}}
    for i in {{4}}:
        {{5}}
    return arr`, 'py'),
      blanks: [
        startSlot(),
        slot('Angka yang mana yang dipindahkan ke depan?', 'arr[i] != 0', {
          'arr[i] == 0': 'Terbalik: malah nolnya yang dikumpulkan.',
          'i != 0': 'Itu memeriksa posisi, bukan isi list.',
          'arr[i] > 0': 'Angka negatif ikut terbuang.',
        }),
        slot('Taruh angka sekarang di posisi tulis.', 'arr[tulis] = arr[i]', {
          'arr[i] = arr[tulis]': 'Arahnya terbalik: angka sekarang malah tertimpa.',
          'arr[tulis] = i': 'Yang tersimpan nomor posisi, bukan angkanya.',
          'tulis = arr[i]': '`tulis` itu posisi, isi list tidak berubah.',
        }),
        forwardSlot(),
        restSlot('Posisi mana yang diisi nol?', '', ['range(len(arr))', 'range(tulis + 1, len(arr))', 'range(len(arr), tulis)']),
        slot('Apa yang dilakukan pada tiap posisi sisa?', 'arr[i] = 0', {
          'arr[i] = tulis': 'Yang diisikan banyaknya angka bukan nol, bukan `0`.',
          'arr[tulis] = 0': '`tulis` tidak bergerak, hanya satu posisi yang diisi.',
          'arr.append(0)': 'List memanjang, posisi lama tidak diisi nol.',
        }),
      ],
      trace: pointerTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def geser_nol(arr):
    {{0}}
    for i in range(len(arr)):
        {{1}}:
            {{2}}
            tulis += 1
    {{3}}:
        arr[i] = 0
    {{4}}`, 'py'),
      blanks: [
        startSlot(),
        slot('Baris yang memilih angka untuk dipindahkan.', 'if arr[i] != 0', {
          'if arr[i] == 0': 'Terbalik: nolnya yang dipilih.',
          'if arr[i] > 0': 'Angka negatif ikut terbuang.',
          'if i != 0': 'Itu memeriksa posisi, bukan isinya.',
        }),
        slot('Baris yang memindahkan angkanya.', 'arr[tulis] = arr[i]', {
          'arr[i] = arr[tulis]': 'Arahnya terbalik: angka sekarang tertimpa.',
          'arr[tulis] = i': 'Yang tersimpan nomor posisi.',
          'arr.append(arr[i])': 'Angka menumpuk di ujung, list jadi kepanjangan.',
        }),
        slot('Baris loop untuk bagian yang diisi nol.', 'for i in range(tulis, len(arr))', {
          'for i in range(len(arr))': 'Semua angka tertimpa nol.',
          'for i in range(tulis, tulis)': 'Deretnya kosong, nilai lama tertinggal.',
          'if tulis < len(arr)': '`i` masih posisi terakhir tadi: hanya satu yang jadi nol.',
        }),
        slot('Baris terakhir: apa yang dikembalikan?', 'return arr', {
          'return tulis': 'Itu banyaknya angka bukan nol, bukan list.',
          'return len(arr)': 'Itu panjang list.',
          'return arr[tulis]': 'Itu satu isi saja, dan tanpa nol jadi `IndexError`.',
        }),
      ],
      trace: pointerTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def geser_nol(arr):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's1',
        {
          pointer: 'Kali ini rapikan langsung di `arr` dengan penunjuk posisi yang terus maju. Nama penunjuknya?',
          append: 'Kali ini kumpulkan angkanya di list baru. Nama list barunya?',
        },
        'hasil',
        { arr: '`arr` sudah dipakai parameter.', return: '`return` bukan nama variabel.' },
        listPath,
        pyChain,
      ),
      pool: [],
      traceByBranch: { pointer: pointerTrace, append: buildTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def geser_nol(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        js.tiers.hard.hints[0],
        'tulis = 0\nuntuk tiap posisi i:\n  jika arr[i] bukan 0: arr[tulis] = arr[i], tulis naik 1\nisi arr dari tulis sampai ujung dengan 0\nkembalikan arr',
      ],
      tests: listWords(js.tiers.hard.tests),
      approaches: [oneByOne, pointerRule, newList],
      bestPracticeRules: [printWarn],
      samples: [
        { name: 'Pointer tulis', code: 'def geser_nol(arr):\n    tulis = 0\n    for i in range(len(arr)):\n        if arr[i] != 0:\n            arr[tulis] = arr[i]\n            tulis += 1\n    for i in range(tulis, len(arr)):\n        arr[i] = 0\n    return arr', expectPass: true },
        { name: 'List baru', code: 'def geser_nol(arr):\n    hasil = [x for x in arr if x != 0]\n    return hasil + [0] * (len(arr) - len(hasil))', expectPass: true },
        { name: 'Hapus satu-satu', code: 'def geser_nol(arr):\n    for i in range(arr.count(0)):\n        arr.remove(0)\n        arr.append(0)\n    return arr', expectPass: true },
        { name: 'Demo Bug (x > 0)', code: 'def geser_nol(arr):\n    hasil = [x for x in arr if x > 0]\n    return hasil + [0] * (len(arr) - len(hasil))', expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def geser_nol(arr):
    hasil = {{0}}
    for x {{1}} arr:
        if x != 0:
            hasil.{{2}}(x)
    while len(hasil) < {{3}}:
        hasil.append(0)
    return hasil`, 'py'),
      blanks: [
        slot('Siapkan list baru yang masih kosong.', '[]', {
          arr: 'List yang dibaca terus memanjang, loop tidak selesai.',
          '{}': 'Itu dict kosong, tidak punya `append`.',
          '0': 'Angka tidak bisa menampung isi.',
        }),
        slot('Kata agar `x` berisi tiap isi list?', 'in', {
          of: '`of` bukan kata Python, kodenya error.',
          '=': '`for` di Python tidak memakai `=`, kodenya error.',
          is: '`is` hanya membandingkan, di sini kodenya error.',
        }),
        slot('Method untuk menaruh `x` di belakang `hasil`?', 'append', {
          add: '`add` milik set, list tidak punya.',
          pop: '`pop` membuang isi: di list kosong, `IndexError`.',
          insert: '`insert` butuh posisi dan nilai, di sini error.',
        }),
        slot('Sampai sepanjang apa `hasil` diisi nol?', 'len(arr)', {
          'len(arr) - 1': 'Hasilnya bisa kurang satu isi.',
          'len(arr) + 1': 'Hasilnya kelebihan satu nol.',
          'len(hasil)': 'Syaratnya tidak pernah benar, nol tidak ditambahkan.',
        }),
      ],
      trace: buildTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def geser_nol(arr):
    {{0}}
    for {{1}}:
        if {{2}}:
            {{3}}
    while {{4}}:
        {{5}}
    return hasil`, 'py'),
      blanks: [
        slot('Siapkan list hasil.', 'hasil = []', {
          'hasil = arr': 'List yang dibaca terus memanjang, loop tidak selesai.',
          'hasil = {}': 'Itu dict kosong, tidak punya `append`.',
          'hasil = [0]': 'Sudah ada nol di depan sebelum mulai.',
        }),
        slot('Ambil tiap nilai dari `arr`.', 'x in arr', {
          'x in range(len(arr))': '`x` jadi nomor posisi, bukan isi list.',
          'x in hasil': '`hasil` masih kosong, tidak ada yang dibaca.',
          'x in len(arr)': 'Satu angka tidak bisa ditelusuri: error.',
        }),
        slot('Nilai mana yang dimasukkan lebih dulu?', 'x != 0', {
          'x == 0': 'Terbalik: nolnya yang dikumpulkan.',
          'x > 0': 'Angka negatif ikut terbuang.',
          'arr != 0': 'List tidak pernah sama dengan `0`, nol ikut masuk.',
        }),
        slot('Taruh `x` di belakang hasil.', 'hasil.append(x)', {
          'hasil.insert(0, x)': 'Urutannya jadi terbalik.',
          'arr.append(x)': '`arr` terus memanjang, loop tidak selesai.',
          'hasil.append(0)': 'Angkanya hilang, yang masuk nol.',
        }),
        slot('Selama apa nol masih perlu ditambahkan?', 'len(hasil) < len(arr)', {
          'len(hasil) <= len(arr)': 'Hasilnya kelebihan satu nol.',
          'len(arr) < len(hasil)': 'Tidak pernah benar, nol tidak ditambahkan.',
          'len(hasil) == len(arr)': 'Hanya benar saat sudah penuh, jadi terbalik.',
        }),
        slot('Apa yang ditambahkan?', 'hasil.append(0)', {
          'hasil.insert(0, 0)': 'Nol masuk ke depan.',
          'hasil.append(x)': '`x` masih angka terakhir, itu yang ditambahkan.',
          'arr.append(0)': '`hasil` tidak memanjang, loop tidak selesai.',
        }),
      ],
      trace: buildTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def geser_nol(arr):
    {{0}}
    for x in arr:
        {{1}}:
            {{2}}
    {{3}}:
        {{4}}
    return hasil`, 'py'),
      blanks: [
        slot('Baris untuk menyiapkan list hasil.', 'hasil = []', {
          'hasil = arr': 'List yang dibaca terus memanjang, loop tidak selesai.',
          'hasil = {}': 'Itu dict kosong, tidak punya `append`.',
          'hasil = len(arr)': 'Itu angka, bukan list.',
        }),
        slot('Baris yang memilih nilai untuk dimasukkan.', 'if x != 0', {
          'if x == 0': 'Terbalik: nolnya yang dipilih.',
          'if x > 0': 'Angka negatif ikut terbuang.',
          'if arr[x] != 0': '`x` sudah berupa isi, bukan posisi.',
        }),
        slot('Baris yang menyimpan nilai itu.', 'hasil.append(x)', {
          'hasil.insert(0, x)': 'Urutannya terbalik.',
          'hasil = x': '`hasil` diganti satu angka, bukan ditambah.',
          'hasil.append(arr)': 'Yang masuk seluruh list, bukan satu nilai.',
        }),
        slot('Baris pembuka untuk menambah nol.', 'while len(hasil) < len(arr)', {
          'if len(hasil) < len(arr)': '`if` hanya menambah satu nol.',
          'while len(hasil) <= len(arr)': 'Kelebihan satu nol.',
          'while len(arr) < len(hasil)': 'Tidak pernah benar.',
        }),
        slot('Isi badan loop kedua.', 'hasil.append(0)', {
          'hasil.insert(0, 0)': 'Nol masuk ke depan.',
          'arr.append(0)': 'Loop tidak pernah selesai.',
          'hasil.pop()': '`pop` membuang isi sampai kosong, lalu `IndexError`.',
        }),
      ],
      trace: buildTrace,
    }],
  },
  practice: {
    read: {
      args: [arr],
      predict: js.practice.read.predict,
      purpose: slot('`tulis` dipakai untuk menyimpan apa?', 'Posisi tempat angka bukan nol berikutnya ditaruh', {
        'Posisi angka yang sedang dibaca': 'Angka yang sedang dibaca ditunjuk oleh `i`.',
        'Banyaknya nol yang sudah dilewati': '`tulis` naik saat angkanya bukan nol, bukan saat ketemu nol.',
      }),
      frameLines: [[2], [3, 4], [3, 4, 5, 6], [3, 4, 5, 6], [3, 4, 5, 6], [7, 8, 9]],
    },
    test: [
      { ...js.practice.test[0], option: 'if arr[i] > 0' },
      js.practice.test[1],
    ],
    change: [
      {
        request: 'Yang diminta sekarang banyaknya angka nol di dalam list, bukan list-nya. Contoh: `[0, 4, 0, 7, 2]` → `2`.',
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 9,
            answer: 'return len(arr) - tulis',
            wrongHints: {
              'return tulis': '`tulis` menghitung angka yang bukan nol, bukan nolnya.',
              'return arr[tulis]': 'Itu isi posisi `tulis`, bukan banyaknya. Tanpa nol: `IndexError`.',
            },
          },
        ],
        lineHints: {
          2: '`tulis` tetap mulai dari `0`, supaya hitungannya pas.',
          6: '`tulis` tetap maju satu untuk tiap angka yang dipindahkan.',
          7: 'Perulangan ini boleh tetap ada. Yang berubah: apa yang diserahkan di akhir.',
        },
        alsoOk: {
          4: 'Bisa juga di sini, tapi syaratnya dibalik supaya `tulis` menghitung nol, dan `return` ikut diganti.',
        },
        missed: 'Coba `[5, 0, 0]`. Apakah yang keluar sudah `2`?',
        why: '`tulis` berhenti di banyaknya angka bukan nol. `len(arr)` dikurangi `tulis` adalah banyaknya nol.',
      },
      {
        request: js.practice.change[1].request,
        tests: js.practice.change[1].tests,
        edits: [
          {
            line: 4,
            answer: 'if arr[i] != 9:',
            wrongHints: {
              'if arr[i] == 9:': 'Terbalik: malah angka `9` yang dikumpulkan di depan.',
              "if arr[i] != '9':": 'Angka tidak pernah sama dengan teks, jadi `9` ikut dipilih.',
            },
          },
          {
            line: 8,
            answer: 'arr[i] = 9',
            wrongHints: {
              'arr[9] = 0': 'Yang diisi `0` di posisi `9`; di list pendek `IndexError`.',
              'arr[i] += 9': 'Nilai lama ikut dijumlahkan dengan `9`.',
            },
          },
        ],
        lineHints: {
          2: '`tulis` tetap mulai dari posisi `0`.',
          5: 'Cara memindahkan angka ke depan tetap sama.',
          7: 'Sisa posisinya tetap mulai dari `tulis`.',
        },
        alsoOk: {
          9: 'Bisa juga di sini, dengan menyusun list baru, tapi isian nol sebelumnya jadi sia-sia.',
        },
        missed: js.practice.change[1].missed,
        why: js.practice.change[1].why,
      },
    ],
  },
  siblings: [
    {
      ...remove,
      fnName: 'buang_nilai',
      mission: 'Kembalikan list berisi elemen `arr` yang tidak sama dengan `nilai`, dengan urutan tetap. Jika semuanya sama dengan `nilai`, hasilnya `[]`.',
      starterCode: 'def buang_nilai(arr, nilai):\n    # tulis kodemu di sini\n    pass\n',
      hints: [remove.hints[0], 'tulis = 0\nuntuk tiap x di arr:\n  jika x bukan nilai: arr[tulis] = x, tulis naik 1\nbuang isi arr mulai dari tulis\nkembalikan arr'],
      tests: listWords(remove.tests),
      approaches: [oneByOne, pointerRule, newList],
      bestPracticeRules: [printWarn],
      samples: [
        { name: 'Pointer tulis', code: 'def buang_nilai(arr, nilai):\n    tulis = 0\n    for x in arr:\n        if x != nilai:\n            arr[tulis] = x\n            tulis += 1\n    del arr[tulis:]\n    return arr', expectPass: true },
      ],
    },
    {
      ...parity,
      fnName: 'genap_dulu',
      // The LeetCode address holds the word "array".
      mission: 'Kembalikan list berisi semua angka genap dari `arr` lalu semua angka ganjil, masing-masing dalam urutan aslinya. Isi `arr` bilangan bulat `0` atau lebih.',
      starterCode: 'def genap_dulu(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Tulis angka genap lebih dulu, lalu angka ganjil, ke satu list hasil. Urutan tiap kelompok terjaga dengan sendirinya.',
        'hasil = list kosong\nuntuk tiap x di arr: jika x genap, masukkan ke hasil\nuntuk tiap x di arr: jika x ganjil, masukkan ke hasil\nkembalikan hasil',
      ],
      tests: listWords(parity.tests),
      approaches: [
        { id: 'two-pass', label: 'Kumpulkan per kelompok', complexity: 'O(n)', pattern: newList.pattern },
        { id: 'sort', label: 'Urutkan', complexity: 'O(n log n)', pattern: /\bsorted\s*\(|\.sort\s*\(/, note: 'Benar jika kuncinya hanya melihat genap atau ganjil, tetapi tidak perlu mengurutkan.' },
      ],
      bestPracticeRules: [printWarn],
      samples: [
        { name: 'Dua kali jalan', code: 'def genap_dulu(arr):\n    hasil = []\n    for x in arr:\n        if x % 2 == 0:\n            hasil.append(x)\n    for x in arr:\n        if x % 2 == 1:\n            hasil.append(x)\n    return hasil', expectPass: true },
      ],
    },
  ],
};

export default lesson;
