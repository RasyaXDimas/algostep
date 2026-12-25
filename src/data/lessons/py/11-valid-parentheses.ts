import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../11-valid-parentheses';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [adjacent, minAdd] = js.siblings;

const mission =
  'Kembalikan `True` jika tiap kurung di `teks` (hanya `()[]{}`) ditutup oleh pasangannya dengan urutan yang benar, selain itu `False`. Teks kosong dianggap seimbang.';

const BRACKETS = ['[', '(', ')', ']', '{'];

// Stack holds the closers still expected.
const closerTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { c: '-', tumpukan: '[]' }, array: BRACKETS, note: 'Belum ada kurung yang menunggu pasangan.' },
  { stepLabel: 'Baca [', variables: { c: '[', tumpukan: "[']']" }, array: BRACKETS, pointers: { c: 0 }, note: 'Kurung buka: catat bahwa nanti ditunggu `]`.' },
  { stepLabel: 'Baca (', variables: { c: '(', tumpukan: "[']', ')']" }, array: BRACKETS, pointers: { c: 1 }, note: '`)` ditaruh di atas, jadi harus datang lebih dulu.' },
  { stepLabel: 'Baca )', variables: { c: ')', tumpukan: "[']']" }, array: BRACKETS, pointers: { c: 2 }, note: 'Cocok dengan yang paling atas. Ambil dari tumpukan.' },
  { stepLabel: 'Baca ]', variables: { c: ']', tumpukan: '[]' }, array: BRACKETS, pointers: { c: 3 }, note: 'Cocok lagi. Tumpukan habis.' },
  { stepLabel: 'Baca {', variables: { c: '{', tumpukan: "['}']" }, array: BRACKETS, pointers: { c: 4 }, note: 'Teks habis tetapi `}` masih ditunggu: hasilnya `False`.' },
];

// Stack holds the openers not yet closed.
const openerTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { c: '-', tumpukan: '[]' }, array: BRACKETS, note: 'Belum ada kurung buka.' },
  { stepLabel: 'Baca [', variables: { c: '[', tumpukan: "['[']" }, array: BRACKETS, pointers: { c: 0 }, note: 'Kurung buka disimpan.' },
  { stepLabel: 'Baca (', variables: { c: '(', tumpukan: "['[', '(']" }, array: BRACKETS, pointers: { c: 1 }, note: '`(` sekarang paling atas.' },
  { stepLabel: 'Baca )', variables: { c: ')', tumpukan: "['[']" }, array: BRACKETS, pointers: { c: 2 }, note: 'Ambil yang paling atas, `(`. Cocok dengan `)`.' },
  { stepLabel: 'Baca ]', variables: { c: ']', tumpukan: '[]' }, array: BRACKETS, pointers: { c: 3 }, note: 'Ambil `[`, cocok dengan `]`.' },
  { stepLabel: 'Baca {', variables: { c: '{', tumpukan: "['{']" }, array: BRACKETS, pointers: { c: 4 }, note: '`{` tidak pernah ditutup: hasilnya `False`.' },
];

const TO_CLOSE = "{'(': ')', '[': ']', '{': '}'}";
const TO_OPEN = "{')': '(', ']': '[', '}': '{'}";

// --- Slots ---

const emptySlot = () => slot('Siapkan tumpukan kosong.', '[]', {
  '{}': '`{}` adalah dict, tidak punya `append`.',
  "''": 'Teks tidak punya `append`.',
  teks: 'Teks tidak punya `append`.',
});
const openSlot = () => slot('Syarat bahwa `c` adalah kurung buka?', 'c in pasangan', {
  'c in teks': 'Selalu `True`, jadi kurung tutup ikut masuk dan berhenti dengan `KeyError`.',
  'c == pasangan': 'Satu karakter tidak pernah sama dengan dict.',
  'c not in pasangan': 'Terbalik: kurung buka masuk ke cabang kurung tutup, jadi langsung ditolak.',
});
const closeSlot = () => slot('Syarat bahwa `c` adalah kurung tutup?', 'c in buka', {
  'c in teks': 'Selalu `True`, jadi kurung buka ikut dianggap kurung tutup.',
  'c == buka': 'Satu karakter tidak pernah sama dengan dict.',
  'c not in buka': 'Terbalik: itu kurung buka.',
});
const mismatchSlot = () => slot('Kapan kurung tutup ini salah?', 'not tumpukan or tumpukan.pop() != c', {
  'tumpukan.pop() != c': 'Kalau tumpukan kosong, `pop` berhenti dengan `IndexError`.',
  'not tumpukan or tumpukan.pop() == c': 'Terbalik: yang cocok justru ditolak.',
  'not tumpukan or tumpukan[0] != c': 'Melihat yang paling bawah dan tidak mengambilnya.',
});
const openerMismatchSlot = () => slot('Kapan kurung tutup ini salah?', 'not tumpukan or tumpukan.pop() != buka[c]', {
  'tumpukan.pop() != buka[c]': 'Kalau tumpukan kosong, `pop` berhenti dengan `IndexError`.',
  'not tumpukan or tumpukan.pop() != c': 'Kurung buka tidak pernah sama dengan kurung tutup.',
  'not tumpukan or tumpukan.pop() == buka[c]': 'Terbalik: yang cocok justru ditolak.',
});
const pushSlot = () => slot('Apa yang dilakukan pada kurung buka?', 'tumpukan.append(c)', {
  'tumpukan.append(buka[c])': '`buka` tidak punya kunci kurung buka: `KeyError`.',
  'tumpukan.pop()': '`pop` mengambil, tidak menyimpan.',
  'tumpukan.insert(0, c)': 'Masuk dari bawah, padahal yang diambil dari atas.',
});
const balancedSlot = () => slot('Setelah semua dibaca, kapan seimbang?', 'not tumpukan', {
  True: 'Kurung buka yang tersisa ikut lolos.',
  'tumpukan == 0': 'List tidak pernah sama dengan angka, jadi selalu `False`.',
  tumpukan: 'Diminta `True` atau `False`, bukan isi tumpukan.',
});
const balancedLine = () => slot('Baris setelah loop selesai.', 'return not tumpukan', {
  'return True': 'Kurung buka yang tersisa ikut lolos.',
  'return False': 'Teks yang seimbang ikut ditolak.',
  'return tumpukan': 'Diminta `True` atau `False`.',
});

// --- Pre-Hard ---

const beforeAppend = (name: string, extra: Record<string, string>): Record<string, string> => ({
  [name]: 'Itu seluruh daftar pasangan.',
  ...extra,
});

/** Both paths read the text the same way and differ in the names around it. */
const loop = (dict: string): Link[] => [
  ['for', 'Baca semua karakter.', { if: '`if` hanya jalan sekali.', return: 'Belum ada hasil.', else: 'Belum ada `if` sebelumnya.' }],
  ['c', 'Nama untuk satu karakter.', { teks: 'Itu seluruh teks.', tumpukan: 'Itu tumpukannya.', [dict]: 'Itu daftar pasangan.' }],
  ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['teks', 'Yang ditelusuri.', { tumpukan: 'Tumpukan masih kosong.', [dict]: 'Yang dibaca teksnya, bukan daftar pasangan.', c: 'Itu variabel loop.' }],
  ':',
];

const lastLine: Link[] = [
  ['return', 'Semua karakter sudah dibaca. Langkah terakhir?', { break: 'Sudah di luar loop.', if: 'Tidak ada cabang lagi.', print: '`print` hanya mencetak, tidak menyerahkan hasil.' }],
  ['not', 'Seimbang kalau tidak ada yang tersisa. Tulis apa dulu?', { tumpukan: 'Isi tumpukannya bukan `True` atau `False`.', c: '`c` hanya karakter terakhir.', True: 'Kurung buka yang tersisa ikut lolos.' }],
  ['tumpukan', 'Apa yang harus kosong?', { teks: 'Teks tidak berubah selama dibaca.', c: '`c` hanya karakter terakhir.', True: 'Hasilnya selalu `False`.' }],
];

const popped: Link[] = [
  ['tumpukan.pop', 'Ambil yang paling atas.', { 'tumpukan.append': '`append` menaruh, bukan mengambil.', 'tumpukan.remove': '`remove` mencari isi tertentu, bukan mengambil yang paling atas.', 'teks.pop': 'Teks tidak punya `pop`.' }],
  '(', ')',
  ['!=', 'Kapan dianggap salah?', { '==': 'Yang cocok justru ditolak.', '=': '`=` mengisi nilai.', or: '`or c` selalu `True`, jadi kurung yang cocok pun ditolak.' }],
];

const reject: Link[] = [
  ':',
  ['return', 'Tidak cocok: selesai.', { [OUT]: 'Cabang ini belum punya isi.', break: 'Tumpukan kosong bisa dianggap benar.', continue: 'Kesalahan diabaikan.' }],
  ['False', 'Hasilnya?', { True: 'Ini kurung yang salah.', c: 'Diminta `True` atau `False`.', '0': 'Diminta `True` atau `False`.' }],
  NL,
];

const emptyCheck: Link[] = [
  ['not', 'Ada dua hal yang membuatnya salah. Periksa dulu tumpukan yang kosong. Mulai dengan?', { c: '`c` selalu berisi satu karakter.', True: 'Semua kurung tutup langsung ditolak.', if: 'Kata `if` atau `elif` sudah ada.' }],
  ['tumpukan', 'Apa yang mungkin kosong?', { teks: 'Teks tidak kosong selama masih dibaca.', c: '`c` selalu berisi satu karakter.', True: 'Cabang ini tidak pernah mengecek tumpukan.' }],
  ['or', 'Salah satu saja sudah cukup untuk menolak. Penghubungnya?', { and: 'Tumpukan yang kosong tidak bisa diambil isinya.', not: '`not` hanya membalik satu nilai.', in: '`in` memeriksa isi.' }],
];

const steps = pyChain([
  ['tumpukan', 'Siapkan penampung kurung yang menunggu. Namanya?', { teks: 'Sudah dipakai parameter.', c: '`c` dipakai untuk tiap karakter.', return: 'Belum ada hasil.' }],
  ['=', 'Isi nilai awalnya.', { '==': '`==` membandingkan.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  ['[]', 'Tumpukan kosong.', { '{}': '`{}` adalah dict, tidak punya `append`.', "''": 'Teks tidak punya `append`.', None: '`None` tidak punya `append`.' }],
  NL,
  ['pasangan', 'Nama daftar buka → tutup.', { tumpukan: 'Sudah dipakai.', teks: 'Sudah dipakai parameter.', c: '`c` dipakai untuk tiap karakter.' }],
  ['=', 'Isi nilainya.', { '==': '`==` membandingkan.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  [TO_CLOSE, 'Kunci kurung buka, nilainya kurung tutup.', {
    [TO_OPEN]: 'Terbalik: kuncinya harus kurung buka.',
    "['(', ')', '[', ']', '{', '}']": 'List tidak menyimpan pasangan kunci dan nilai.',
    "'()[]{}'": 'Teks tidak bisa memberi pasangan tiap kurung.',
  }],
  NL,
  ...loop('pasangan'),
  ['if', 'Pisahkan kurung buka.', { while: 'Cukup dicek sekali per karakter.', for: 'Tidak perlu loop kedua.', return: 'Periksa dulu.' }],
  ['c', 'Siapa yang diperiksa?', { teks: 'Periksa satu karakter.', tumpukan: 'Yang diperiksa karakternya.', pasangan: 'Itu tempat mencarinya.' }],
  ['in', 'Apakah ia kunci di daftar?', { of: '`of` bukan kata Python.', '==': 'Karakter tidak pernah sama dengan dict.', '=': '`=` mengisi nilai.' }],
  ['pasangan', 'Cari di mana?', { teks: 'Semua karakter ada di teks.', tumpukan: 'Tumpukan berisi kurung yang ditunggu.', c: 'Itu yang dicari.' }],
  ':',
  ['tumpukan.append', 'Kurung buka: taruh di tumpukan.', { [OUT]: 'Cabang ini belum punya isi.', 'tumpukan.pop': '`pop` mengambil.', 'tumpukan.push': 'List di Python tidak punya `push`.' }],
  '(',
  ['pasangan[c]', 'Apa yang ditunggu nanti?', beforeAppend('pasangan', { c: 'Itu kurung bukanya sendiri.', 'teks[c]': '`c` bukan posisi.' })],
  ')',
  NL,
  leave('Kurung buka sudah dicatat. Lalu?', { else: '`else` harus sejajar dengan `if`, bukan di dalam isinya.', return: '`return` di sini berhenti di kurung buka pertama.', break: '`break` menghentikan loop di kurung buka pertama.' }),
  ['elif', 'Selain kurung buka, berarti kurung tutup. Cek salahnya dengan kata apa?', { if: 'Kurung buka yang baru dicatat ikut diperiksa lagi.', else: '`else` tidak menerima syarat.', while: 'Cukup dicek sekali.' }],
  ...emptyCheck,
  ...popped,
  ['c', 'Dibandingkan dengan apa?', { teks: 'Itu seluruh teks.', pasangan: 'Itu seluruh daftar.', 'pasangan[c]': '`c` kurung tutup, tidak ada di daftar.' }],
  ...reject,
  leave('Penolakan sudah ditulis. Lalu?', { return: 'Kalau ditulis di sini, baris itu tidak pernah jalan.', if: 'Tidak ada lagi yang dicek di cabang ini.', c: '`for` sudah mengganti `c`.' }),
  leave('Masih di dalam loop. Ada lagi untuk satu karakter?', { return: 'Kalau `return` ditulis di dalam loop, hanya kurung pertama yang diperiksa.', else: 'Dua jenis kurung sudah ditangani.', break: '`break` menghentikan loop di kurung pertama.' }),
  ...lastLine,
]);

const lesson: AlgorithmLesson = {
  id: 'valid-parentheses',
  fnName: 'kurung_valid',
  langNotes: [
    'Di Python list kosong dianggap `False`, jadi `not tumpukan` berarti tumpukannya kosong. Di JavaScript array kosong `[]` dianggap `true`.',
    '`pop()` pada list kosong berhenti dengan error di Python, sedangkan JavaScript diam saja. Karena itu `not tumpukan` dicek lebih dulu.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def kurung_valid(teks):
    tumpukan = {{0}}
    pasangan = ${TO_CLOSE}
    for c in teks:
        if c in pasangan:
            tumpukan.append({{1}})
        elif not tumpukan or tumpukan.pop() != c:
            return False
    return not {{2}}`, 'py'),
      blanks: [
        slot('Tumpukan awalnya berisi apa?', '[]', {
          '{}': '`{}` adalah dict, tidak punya `append`.',
          "''": 'Teks tidak punya `append`.',
        }),
        slot('Ada kurung buka. Apa yang ditunggu nanti?', 'pasangan[c]', {
          c: 'Kurung tutup dibandingkan dengan isi tumpukan, jadi tidak akan cocok.',
          pasangan: 'Itu seluruh daftar pasangan, bukan satu kurung.',
        }),
        slot('Seimbang jika apa yang sudah kosong?', 'tumpukan', {
          teks: 'Teks tidak berubah, jadi hanya teks kosong yang dijawab `True`.',
          pasangan: 'Daftar pasangan selalu berisi, jadi hasilnya selalu `False`.',
        }),
      ],
      trace: closerTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def kurung_valid(teks):
    tumpukan = []
    pasangan = ${TO_CLOSE}
    for c in teks:
        if c {{0}} pasangan:
            tumpukan.{{1}}(pasangan[c])
        elif {{2}}:
            return {{3}}
    return not tumpukan`, 'py'),
      blanks: [
        slot('Bagaimana memeriksa apakah `c` adalah kunci di `pasangan`?', 'in', {
          'not in': 'Terbalik: kurung buka masuk ke cabang kurung tutup, jadi langsung ditolak.',
          '==': 'Satu karakter tidak pernah sama dengan dict.',
          '!=': 'Selalu `True`, jadi kurung tutup ikut dianggap kurung buka.',
        }),
        slot('Method untuk menaruh di atas tumpukan?', 'append', {
          pop: '`pop` mengambil, bukan menaruh.',
          push: 'List di Python tidak punya `push`.',
          add: '`add` milik set, list tidak punya.',
        }),
        mismatchSlot(),
        slot('Pasangan tidak cocok. Apa hasilnya?', 'False', {
          True: 'Kurung yang salah malah diterima.',
          c: 'Diminta `True` atau `False`.',
          tumpukan: 'Diminta `True` atau `False`, bukan isi tumpukan.',
        }),
      ],
      trace: closerTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def kurung_valid(teks):
    tumpukan = {{0}}
    pasangan = ${TO_CLOSE}
    for c in teks:
        if {{1}}:
            {{2}}
        elif {{3}}:
            return False
    return {{4}}`, 'py'),
      blanks: [
        emptySlot(),
        openSlot(),
        slot('Apa yang dilakukan pada kurung buka?', 'tumpukan.append(pasangan[c])', {
          'tumpukan.append(c)': 'Nanti dibandingkan dengan kurung tutup, tidak akan cocok.',
          'tumpukan.append(pasangan)': 'Yang masuk seluruh dict, bukan satu kurung.',
          'tumpukan.pop()': '`pop` mengambil, dan pada list kosong berhenti dengan `IndexError`.',
        }),
        mismatchSlot(),
        balancedSlot(),
      ],
      trace: closerTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def kurung_valid(teks):
    {{0}}
    pasangan = ${TO_CLOSE}
    for c in teks:
        {{1}}:
            {{2}}
        {{3}}:
            {{4}}
    {{5}}`, 'py'),
      blanks: [
        slot('Baris untuk menyiapkan tumpukan.', 'tumpukan = []', {
          'tumpukan = {}': '`{}` adalah dict, tidak punya `append`.',
          "tumpukan = ''": 'Teks tidak punya `append`.',
          'tumpukan = teks': 'Teks tidak punya `append`.',
        }),
        slot('Cabang untuk kurung buka.', 'if c in pasangan', {
          'if c in teks': 'Selalu `True`, jadi kurung tutup ikut masuk dan berhenti dengan `KeyError`.',
          'if c == pasangan': 'Satu karakter tidak pernah sama dengan dict.',
          'if c not in pasangan': 'Terbalik: kurung buka masuk ke cabang kurung tutup, jadi langsung ditolak.',
        }),
        slot('Catat kurung tutup yang ditunggu.', 'tumpukan.append(pasangan[c])', {
          'tumpukan.append(c)': 'Yang ditunggu pasangannya, bukan kurung buka itu.',
          'tumpukan.insert(0, pasangan[c])': 'Masuk dari bawah, padahal `pop` mengambil dari atas.',
          'tumpukan.pop()': '`pop` mengambil, tidak menyimpan apa pun.',
        }),
        slot('Cabang untuk kurung tutup yang tidak cocok.', 'elif not tumpukan or tumpukan.pop() != c', {
          'elif tumpukan.pop() != c': 'Kalau tumpukan kosong, `pop` berhenti dengan `IndexError`.',
          'elif not tumpukan or tumpukan.pop() == c': 'Terbalik: yang cocok justru ditolak.',
          'elif not tumpukan or tumpukan[0] != c': 'Melihat yang paling bawah dan tidak mengambilnya.',
        }),
        slot('Baris saat tidak cocok.', 'return False', {
          'return True': 'Kurung yang salah malah diterima.',
          continue: 'Kesalahan dilupakan begitu saja.',
          break: 'Keluar loop, lalu tumpukan kosong bisa dianggap benar.',
        }),
        balancedLine(),
      ],
      trace: closerTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def kurung_valid(teks):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's4',
        {
          stack: 'Kali ini daftarnya dicari dengan kurung pembuka, isinya kurung penutup. Nama daftarnya?',
          buka: 'Kali ini daftarnya dicari dengan kurung penutup, isinya kurung pembuka. Nama daftarnya?',
        },
        'buka',
        { tumpukan: 'Nama itu sudah dipakai.', teks: 'Sudah dipakai parameter.' },
        [
          ['=', 'Isi nilainya.', { '==': '`==` membandingkan.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
          [TO_OPEN, 'Kunci kurung tutup, nilainya kurung buka.', {
            [TO_CLOSE]: 'Terbalik: kuncinya harus kurung tutup.',
            "[')', '(', ']', '[', '}', '{']": 'List tidak menyimpan pasangan kunci dan nilai.',
            "')(][}{'": 'Teks tidak bisa memberi pasangan tiap kurung.',
          }],
          NL,
          ...loop('buka'),
          ['if', 'Pisahkan kurung tutup dulu.', { for: 'Tidak perlu loop kedua.', return: 'Periksa dulu.', else: 'Belum ada `if` sebelumnya.' }],
          ['c', 'Siapa yang diperiksa?', { teks: 'Periksa satu karakter.', tumpukan: 'Yang diperiksa karakternya.', buka: 'Itu tempat mencarinya.' }],
          ['in', 'Apakah ia kunci di daftar?', { of: '`of` bukan kata Python.', '==': 'Karakter tidak pernah sama dengan dict.', '=': '`=` mengisi nilai.' }],
          ['buka', 'Cari di mana?', { teks: 'Semua karakter ada di teks.', tumpukan: 'Tumpukan berisi kurung yang menunggu pasangan.', c: 'Itu yang dicari.' }],
          ':',
          ['if', 'Kurung tutup: periksa dulu apakah salah. Kata apa?', { [OUT]: 'Cabang ini belum punya isi.', for: 'Tidak perlu loop.', else: 'Belum ada syarat di dalam cabang ini.' }],
          ...emptyCheck,
          ...popped,
          ['buka', 'Pasangan yang benar dicari di mana?', { c: 'Kurung tutup tidak sama dengan kurung buka.', teks: 'Itu seluruh teks.', tumpukan: 'Tumpukan tidak menyimpan daftar pasangan.' }],
          '[',
          ['c', 'Kunci yang dibaca.', { teks: 'Itu seluruh teks.', tumpukan: 'Itu seluruh tumpukan.', '0': '`0` bukan kunci di daftar.' }],
          ']',
          ...reject,
          leave('Penolakan sudah ditulis. Lalu?', { else: '`else` harus sejajar dengan `if`-nya, bukan di dalam isinya.', return: 'Kalau ditulis di sini, baris itu tidak pernah jalan.', c: '`for` sudah mengganti `c`.' }),
          leave('Urusan kurung tutup sudah selesai. Lalu?', { else: 'Di posisi ini `else` menempel ke `if` yang di dalam, jadi berjalan saat kurungnya cocok.', return: '`return` di sini berhenti di kurung tutup pertama yang cocok.', 'tumpukan.append': 'Itu menyimpan kurung tutup yang baru saja cocok.' }),
          ['else', 'Selain kurung tutup, berarti kurung buka.', { elif: '`elif` butuh syarat.', if: '`if` butuh syarat dan memulai pengecekan baru.', return: 'Belum selesai.' }],
          ':',
          ['tumpukan.append', 'Kurung buka: taruh di tumpukan.', { [OUT]: 'Cabang ini belum punya isi.', 'tumpukan.pop': '`pop` mengambil.', 'tumpukan.push': 'List di Python tidak punya `push`.' }],
          '(',
          ['c', 'Apa yang disimpan?', { teks: 'Simpan satu karakter saja.', buka: 'Itu seluruh daftar.', tumpukan: 'Tumpukan tidak dimasukkan ke dirinya sendiri.' }],
          ')',
          NL,
          leave('Kurung buka sudah disimpan. Lalu?', { return: '`return` di sini berhenti di kurung buka pertama.', else: 'Cabang sisanya sudah ada.', break: '`break` menghentikan loop di kurung buka pertama.' }),
          leave('Masih di dalam loop. Ada lagi untuk satu karakter?', { return: 'Kalau `return` ditulis di dalam loop, hanya kurung pertama yang diperiksa.', else: 'Dua jenis kurung sudah ditangani.', break: '`break` menghentikan loop di kurung pertama.' }),
          ...lastLine,
        ],
        pyChain,
      ),
      pool: [],
      traceByBranch: { stack: closerTrace, buka: openerTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def kurung_valid(teks):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        js.tiers.hard.hints[0],
        'tumpukan = list kosong\nuntuk tiap c di teks:\n  jika c kurung buka: taruh pasangannya di tumpukan\n  selain itu, jika tumpukan kosong atau yang diambil dari atas tidak sama dengan c: kembalikan False\nkembalikan apakah tumpukan kosong',
      ],
      approaches: [
        { id: 'stack', label: 'Stack', complexity: 'O(n)', pattern: /\.pop\s*\(/ },
        { id: 'replace', label: 'Hapus pasangan berulang', complexity: 'O(n²)', pattern: /\.replace\s*\(/, note: 'Benar, tetapi teks dibaca berulang kali. Coba pakai stack.' },
      ],
      bestPracticeRules: [],
      samples: [
        {
          name: 'Stack',
          code: `def kurung_valid(teks):\n    tumpukan = []\n    pasangan = ${TO_CLOSE}\n    for c in teks:\n        if c in pasangan:\n            tumpukan.append(pasangan[c])\n        elif not tumpukan or tumpukan.pop() != c:\n            return False\n    return not tumpukan`,
          expectPass: true,
        },
        {
          name: 'Hapus pasangan',
          code: "def kurung_valid(teks):\n    sebelum = None\n    while teks != sebelum:\n        sebelum = teks\n        teks = teks.replace('()', '').replace('[]', '').replace('{}', '')\n    return teks == ''",
          expectPass: true,
        },
        {
          name: 'Demo Bug (lupa sisa tumpukan)',
          code: `def kurung_valid(teks):\n    tumpukan = []\n    pasangan = ${TO_CLOSE}\n    for c in teks:\n        if c in pasangan:\n            tumpukan.append(pasangan[c])\n        elif not tumpukan or tumpukan.pop() != c:\n            return False\n    return True`,
          expectPass: false,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def kurung_valid(teks):
    tumpukan = []
    buka = ${TO_OPEN}
    for c in teks:
        if c {{0}} buka:
            if not tumpukan or tumpukan.{{1}}() != {{2}}:
                return False
        else:
            tumpukan.{{3}}(c)
    return not tumpukan`, 'py'),
      blanks: [
        slot('Bagaimana memeriksa apakah `c` adalah kunci di `buka`?', 'in', {
          'not in': 'Terbalik: kurung buka pertama langsung ditolak.',
          '==': 'Satu karakter tidak pernah sama dengan dict.',
          '!=': 'Selalu `True`, jadi kurung buka tidak pernah disimpan.',
        }),
        slot('Method untuk mengambil yang paling atas?', 'pop', {
          append: '`append` menaruh dan butuh satu isi.',
          remove: '`remove` butuh isi yang mau dibuang.',
          peek: 'List di Python tidak punya `peek`.',
        }),
        slot('Kurung buka apa yang seharusnya ada di atas?', 'buka[c]', {
          c: '`c` adalah kurung tutup, yang disimpan kurung buka.',
          buka: 'Itu seluruh daftar, bukan satu kurung.',
          tumpukan: 'Itu tumpukannya sendiri.',
        }),
        slot('`c` kurung buka. Method untuk menaruhnya di atas?', 'append', {
          push: 'List di Python tidak punya `push`.',
          add: '`add` milik set, list tidak punya.',
          pop: '`pop` mengambil, bukan menaruh.',
        }),
      ],
      trace: openerTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def kurung_valid(teks):
    tumpukan = {{0}}
    buka = ${TO_OPEN}
    for c in teks:
        if {{1}}:
            if {{2}}:
                return False
        else:
            {{3}}
    return {{4}}`, 'py'),
      blanks: [emptySlot(), closeSlot(), openerMismatchSlot(), pushSlot(), balancedSlot()],
      trace: openerTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def kurung_valid(teks):
    tumpukan = []
    buka = ${TO_OPEN}
    for c in teks:
        {{0}}:
            {{1}}:
                {{2}}
        else:
            {{3}}
    {{4}}`, 'py'),
      blanks: [
        slot('Cabang untuk kurung tutup.', 'if c in buka', {
          'if c in teks': 'Selalu `True`, jadi kurung buka ikut dianggap kurung tutup.',
          'if c == buka': 'Satu karakter tidak pernah sama dengan dict.',
          'if c not in buka': 'Terbalik: itu kurung buka.',
        }),
        slot('Cabang saat kurung tutupnya salah.', 'if not tumpukan or tumpukan.pop() != buka[c]', {
          'if tumpukan.pop() != buka[c]': 'Kalau tumpukan kosong, `pop` berhenti dengan `IndexError`.',
          'if not tumpukan or tumpukan.pop() != c': 'Kurung buka tidak pernah sama dengan kurung tutup.',
          'if not tumpukan or tumpukan[0] != buka[c]': 'Melihat yang paling bawah dan tidak mengambilnya.',
        }),
        slot('Baris saat tidak cocok.', 'return False', {
          'return True': 'Kurung yang salah malah diterima.',
          continue: 'Kesalahan dilupakan begitu saja.',
          break: 'Keluar loop, lalu tumpukan kosong bisa dianggap benar.',
        }),
        slot('Baris untuk kurung buka.', 'tumpukan.append(c)', {
          'tumpukan.append(buka[c])': '`buka` tidak punya kunci kurung buka: `KeyError`.',
          'tumpukan.pop()': '`pop` mengambil, tidak menyimpan.',
          'tumpukan.insert(0, c)': 'Masuk dari bawah, padahal yang diambil dari atas.',
        }),
        balancedLine(),
      ],
      trace: openerTrace,
    }],
  },
  practice: {
    read: {
      args: ['[()]{'],
      predict: js.practice.read.predict,
      purpose: slot('`tumpukan` dipakai untuk menyimpan apa?', 'Kurung tutup yang masih ditunggu', {
        'Semua kurung yang sudah dibaca': 'Tidak semuanya disimpan apa adanya: lihat apa yang dimasukkan `append`. Yang sudah cocok dikeluarkan lagi.',
        'Daftar pasangan tiap kurung': 'Daftar pasangan ada di `pasangan`.',
      }),
      frameLines: [[2, 3], [4, 5, 6], [4, 5, 6], [4, 5, 7], [4, 5, 7], [4, 5, 6, 9]],
    },
    test: [js.practice.test[0], { ...js.practice.test[1], option: 'return True' }],
    change: [
      {
        request: js.practice.change[0].request,
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 3,
            answer: "pasangan = {'(': ')', '[': ']', '{': '}', '<': '>'}",
            wrongHints: {
              "pasangan = {'(': ')', '[': ']', '{': '}', '>': '<'}": 'Terbalik. Di daftar ini kurung buka ditulis dulu: `<`.',
              "pasangan = {'(': ')', '[': ']', '<': '>'}": 'Kurung `{}` jadi hilang dari daftar.',
            },
          },
        ],
        lineHints: {
          4: 'Teks tetap dibaca satu per satu, termasuk `<` dan `>`.',
          7: 'Cara mencocokkan kurung tutup sama saja untuk kurung baru.',
        },
        alsoOk: {
          5: 'Bisa juga di sini, tapi ada cara yang cukup mengganti satu baris.',
          6: 'Bisa juga di sini, tapi ada cara yang cukup mengganti satu baris.',
        },
        missed: 'Coba `"<>"`. Apakah hasilnya sudah `True`?',
        why: 'Cukup tambahkan pasangannya di daftar. Baris lain sudah membaca dari daftar itu.',
      },
      {
        request: 'Sekarang kebalikannya: jawab `True` kalau kurungnya salah, `False` kalau sudah benar.',
        tests: js.practice.change[1].tests,
        edits: [
          {
            line: 8,
            answer: 'return True',
            wrongHints: {
              break: 'Loop berhenti, lalu jawabannya masih ditentukan oleh sisa tumpukan.',
              continue: 'Kurung yang salah dilupakan begitu saja.',
            },
          },
          {
            line: 9,
            answer: 'return len(tumpukan) > 0',
            wrongHints: {
              'return True': 'Kurung yang sudah benar ikut dijawab `True`.',
              'return False': 'Kurung buka yang belum ditutup malah dijawab `False`.',
            },
          },
        ],
        lineHints: {
          5: 'Cara mengenali kurung buka tidak berubah.',
          7: 'Kapan dianggap salah tidak berubah. Yang dibalik jawabannya.',
        },
        missed: 'Coba `"(]"` dan `"(("`. Keduanya harus dijawab `True`.',
        why: 'Fungsi ini punya dua tempat keluar, jadi jawaban di keduanya harus dibalik.',
      },
    ],
  },
  siblings: [
    {
      ...adjacent,
      fnName: 'hapus_kembar',
      mission: 'Hapus dua huruf sama yang bersebelahan di `teks`, ulangi sampai tidak ada lagi, lalu kembalikan sisanya sebagai teks.',
      starterCode: 'def hapus_kembar(teks):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        adjacent.hints[0],
        'tumpukan = list kosong\nuntuk tiap huruf di teks:\n  jika huruf sama dengan yang teratas: buang yang teratas\n  selain itu: taruh huruf\nkembalikan tumpukan digabung jadi teks',
      ],
      approaches: [
        { id: 'stack', label: 'Stack', complexity: 'O(n)', pattern: /\.pop\s*\(|\[\s*:\s*-1\s*\]/ },
        { id: 'repeat', label: 'Hapus berulang', complexity: 'O(n²)', pattern: /\.replace\s*\(|\bdel\b/ },
      ],
      bestPracticeRules: [],
      samples: [
        { name: 'Stack', code: "def hapus_kembar(teks):\n    tumpukan = []\n    for huruf in teks:\n        if tumpukan and tumpukan[-1] == huruf:\n            tumpukan.pop()\n        else:\n            tumpukan.append(huruf)\n    return ''.join(tumpukan)", expectPass: true },
      ],
    },
    {
      ...minAdd,
      fnName: 'kurang_kurung',
      mission: '`teks` hanya berisi `(` dan `)`. Kembalikan jumlah kurung paling sedikit yang harus disisipkan agar seimbang.',
      starterCode: 'def kurang_kurung(teks):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        minAdd.hints[0],
        'menunggu = 0, yatim = 0\nuntuk tiap c di teks:\n  jika c adalah "(": menunggu naik\n  selain itu jika menunggu > 0: menunggu turun\n  selain itu: yatim naik\nkembalikan menunggu + yatim',
      ],
      approaches: [
        { id: 'count', label: 'Dua penghitung', complexity: 'O(n)', pattern: /^(?![\s\S]*\.(pop|replace))[\s\S]*\+=/ },
        { id: 'stack', label: 'Stack', complexity: 'O(n)', pattern: /\.pop\s*\(/ },
        { id: 'replace', label: 'Hapus pasangan berulang', complexity: 'O(n²)', pattern: /\.replace\s*\(/ },
      ],
      bestPracticeRules: [],
      samples: [
        { name: 'Dua penghitung', code: "def kurang_kurung(teks):\n    menunggu = 0\n    yatim = 0\n    for c in teks:\n        if c == '(':\n            menunggu += 1\n        elif menunggu > 0:\n            menunggu -= 1\n        else:\n            yatim += 1\n    return menunggu + yatim", expectPass: true },
      ],
    },
  ],
};

export default lesson;
