import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  'Kembalikan `true` jika tiap kurung di `str` (hanya `()[]{}`) ditutup oleh pasangannya dengan urutan yang benar, selain itu `false`. String kosong dianggap seimbang.';

const BRACKETS = ['[', '(', ')', ']', '{'];

// Stack holds the closers still expected.
const closerTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { c: '-', tumpukan: '[]' }, array: BRACKETS, note: 'Belum ada kurung yang menunggu pasangan.' },
  { stepLabel: 'Baca [', variables: { c: '[', tumpukan: "[']']" }, array: BRACKETS, pointers: { c: 0 }, note: 'Kurung buka: catat bahwa nanti ditunggu `]`.' },
  { stepLabel: 'Baca (', variables: { c: '(', tumpukan: "[']', ')']" }, array: BRACKETS, pointers: { c: 1 }, note: '`)` ditaruh di atas, jadi harus datang lebih dulu.' },
  { stepLabel: 'Baca )', variables: { c: ')', tumpukan: "[']']" }, array: BRACKETS, pointers: { c: 2 }, note: 'Cocok dengan yang paling atas. Ambil dari tumpukan.' },
  { stepLabel: 'Baca ]', variables: { c: ']', tumpukan: '[]' }, array: BRACKETS, pointers: { c: 3 }, note: 'Cocok lagi. Tumpukan habis.' },
  { stepLabel: 'Baca {', variables: { c: '{', tumpukan: "['}']" }, array: BRACKETS, pointers: { c: 4 }, note: 'String habis tetapi `}` masih ditunggu: hasilnya `false`.' },
];

// Stack holds the openers not yet closed.
const openerTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { c: '-', tumpukan: '[]' }, array: BRACKETS, note: 'Belum ada kurung buka.' },
  { stepLabel: 'Baca [', variables: { c: '[', tumpukan: "['[']" }, array: BRACKETS, pointers: { c: 0 }, note: 'Kurung buka disimpan.' },
  { stepLabel: 'Baca (', variables: { c: '(', tumpukan: "['[', '(']" }, array: BRACKETS, pointers: { c: 1 }, note: '`(` sekarang paling atas.' },
  { stepLabel: 'Baca )', variables: { c: ')', tumpukan: "['[']" }, array: BRACKETS, pointers: { c: 2 }, note: 'Ambil yang paling atas, `(`. Cocok dengan `)`.' },
  { stepLabel: 'Baca ]', variables: { c: ']', tumpukan: '[]' }, array: BRACKETS, pointers: { c: 3 }, note: 'Ambil `[`, cocok dengan `]`.' },
  { stepLabel: 'Baca {', variables: { c: '{', tumpukan: "['{']" }, array: BRACKETS, pointers: { c: 4 }, note: '`{` tidak pernah ditutup: hasilnya `false`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const TO_CLOSE = "{ '(': ')', '[': ']', '{': '}' }";
const TO_OPEN = "{ ')': '(', ']': '[', '}': '{' }";

const lesson: AlgorithmLesson = {
  id: 'valid-parentheses',
  fnName: 'kurungValid',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function kurungValid(str) {
  const tumpukan = {{0}};
  const pasangan = ${TO_CLOSE};
  for (const c of str) {
    if (c in pasangan) {
      tumpukan.push({{1}});
    } else if (tumpukan.pop() !== c) {
      return false;
    }
  }
  return tumpukan.length === {{2}};
}`),
      blanks: [
        slot('Tumpukan awalnya berisi apa?', '[]', {
          '0': 'Angka tidak punya `push` dan `pop`.',
          "''": 'String tidak punya `push` dan `pop`.',
        }),
        slot('Ada kurung buka. Apa yang ditunggu nanti?', 'pasangan[c]', {
          c: 'Kurung tutup dibandingkan dengan isi tumpukan, jadi tidak akan cocok.',
          pasangan: 'Itu seluruh daftar pasangan, bukan satu kurung.',
        }),
        slot('Seimbang jika sisa tumpukan sebanyak apa?', '0', {
          '1': 'Masih ada satu kurung yang belum ditutup.',
          'str.length': 'Kurung yang sudah cocok sudah keluar dari tumpukan.',
        }),
      ],
      trace: closerTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function kurungValid(str) {
  const tumpukan = [];
  const pasangan = ${TO_CLOSE};
  for (const c of str) {
    if (c {{0}} pasangan) {
      tumpukan.{{1}}(pasangan[c]);
    } else if ({{2}}) {
      return {{3}};
    }
  }
  return tumpukan.length === 0;
}`),
      blanks: [
        slot('Bagaimana memeriksa apakah `c` adalah kunci di `pasangan`?', 'in', {
          of: '`of` dipakai di loop `for`, bukan di `if`.',
          '===': 'Satu karakter tidak pernah sama dengan sebuah object.',
          '!==': 'Selalu benar, jadi kurung tutup ikut dianggap kurung buka.',
        }),
        slot('Method untuk menaruh di atas tumpukan?', 'push', {
          pop: '`pop` mengambil, bukan menaruh.',
          unshift: '`unshift` menaruh di bawah, padahal `pop` mengambil dari atas.',
          shift: '`shift` membuang isi paling depan.',
        }),
        slot('Kurung tutup datang. Kapan dianggap salah?', 'tumpukan.pop() !== c', {
          'tumpukan.pop() === c': 'Terbalik: yang cocok justru ditolak.',
          'tumpukan[0] !== c': 'Melihat yang paling bawah dan tidak mengambilnya.',
          'tumpukan.length === 0': 'Jenis kurungnya tidak pernah dicocokkan.',
        }),
        slot('Pasangan tidak cocok. Apa hasilnya?', 'false', {
          true: 'Kurung yang salah malah diterima.',
          c: 'Diminta `true` atau `false`.',
          tumpukan: 'Diminta `true` atau `false`, bukan isi tumpukan.',
        }),
      ],
      trace: closerTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function kurungValid(str) {
  const tumpukan = {{0}};
  const pasangan = ${TO_CLOSE};
  for (const c of str) {
    if ({{1}}) {
      {{2}};
    } else if ({{3}}) {
      return false;
    }
  }
  return {{4}};
}`),
      blanks: [
        slot('Siapkan tumpukan kosong.', '[]', {
          '0': 'Angka tidak punya `push` dan `pop`.',
          "''": 'String tidak punya `push` dan `pop`.',
          str: 'String tidak punya `push` dan `pop`.',
        }),
        slot('Syarat bahwa `c` adalah kurung buka?', 'c in pasangan', {
          'c in str': '`in` tidak bisa dipakai pada string: error.',
          'c === pasangan': 'Satu karakter tidak pernah sama dengan object.',
          'pasangan[c] === c': 'Pasangan sebuah kurung bukan dirinya sendiri.',
        }),
        slot('Apa yang dilakukan pada kurung buka?', 'tumpukan.push(pasangan[c])', {
          'tumpukan.push(c)': 'Nanti dibandingkan dengan kurung tutup, tidak akan cocok.',
          'tumpukan.push(pasangan)': 'Yang masuk seluruh object, bukan satu kurung.',
          'tumpukan.pop(pasangan[c])': '`pop` mengambil dari tumpukan, bukan menaruh.',
        }),
        slot('Kapan kurung tutup ini salah?', 'tumpukan.pop() !== c', {
          'tumpukan.pop() === c': 'Terbalik: yang cocok justru ditolak.',
          'tumpukan[0] !== c': 'Melihat yang paling bawah dan tidak mengambilnya.',
          'tumpukan.pop() !== pasangan[c]': '`pasangan` tidak punya kunci kurung tutup: `undefined`.',
        }),
        slot('Setelah semua dibaca, kapan seimbang?', 'tumpukan.length === 0', {
          'tumpukan === []': 'Dua array berbeda tidak pernah `===`.',
          'tumpukan.length > 0': 'Terbalik: masih ada yang belum ditutup.',
          true: 'Kurung buka yang tersisa ikut lolos.',
        }),
      ],
      trace: closerTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function kurungValid(str) {
  {{0}};
  const pasangan = ${TO_CLOSE};
  for (const c of str) {
    {{1}} {
      {{2}};
    } {{3}} {
      {{4}};
    }
  }
  {{5}};
}`),
      blanks: [
        slot('Baris untuk menyiapkan tumpukan.', 'const tumpukan = []', {
          'const tumpukan = 0': 'Angka tidak punya `push` dan `pop`.',
          "const tumpukan = ''": 'String tidak punya `push` dan `pop`.',
          'const tumpukan = str': 'String tidak punya `push` dan `pop`.',
        }),
        slot('Cabang untuk kurung buka.', 'if (c in pasangan)', {
          'if (c in str)': '`in` tidak bisa dipakai pada string: error.',
          'if (c === pasangan)': 'Satu karakter tidak pernah sama dengan object.',
          'if (pasangan[c] === c)': 'Pasangan sebuah kurung bukan dirinya sendiri.',
        }),
        slot('Catat kurung tutup yang ditunggu.', 'tumpukan.push(pasangan[c])', {
          'tumpukan.push(c)': 'Yang ditunggu pasangannya, bukan kurung buka itu.',
          'tumpukan.unshift(pasangan[c])': 'Masuk dari bawah, padahal `pop` mengambil dari atas.',
          'tumpukan.pop()': '`pop` mengambil, tidak menyimpan apa pun.',
        }),
        slot('Cabang untuk kurung tutup yang tidak cocok.', 'else if (tumpukan.pop() !== c)', {
          'else if (tumpukan.pop() === c)': 'Terbalik: yang cocok justru ditolak.',
          'else if (tumpukan[0] !== c)': 'Melihat yang paling bawah dan tidak mengambilnya.',
          'else if (tumpukan.length === 0)': 'Jenis kurungnya tidak pernah dicocokkan.',
        }),
        slot('Baris saat tidak cocok.', 'return false', {
          'return true': 'Kurung yang salah malah diterima.',
          continue: 'Kesalahan dilupakan begitu saja.',
          break: 'Keluar loop, lalu tumpukan kosong bisa dianggap benar.',
        }),
        slot('Baris setelah loop selesai.', 'return tumpukan.length === 0', {
          'return true': 'Kurung buka yang tersisa ikut lolos.',
          'return false': 'String yang seimbang ikut ditolak.',
          'return tumpukan': 'Diminta `true` atau `false`.',
        }),
      ],
      trace: closerTrace,
    },
    prehard: {
      mission,
      headerLine: 'function kurungValid(str) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(chain([
        ['const', 'Siapkan tumpukan. Variabelnya tidak diganti.', { var: 'Hindari `var`.', return: 'Belum ada hasil.', if: 'Belum ada yang diperiksa.' }],
        ['tumpukan', 'Nama tumpukan.', { str: 'Sudah dipakai parameter.', c: '`c` dipakai untuk tiap karakter.', pasangan: 'Nama itu berarti pasangan, bukan tumpukan.' }],
        ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
        ['[]', 'Tumpukan kosong.', { '0': 'Angka tidak punya `push`.', "''": 'String tidak punya `push`.', str: 'Itu masukannya.' }],
        ';',
        ['const', 'Siapkan daftar pasangan kurung.', { var: 'Hindari `var`.', return: 'Belum ada hasil.', for: 'Belum waktunya loop.' }],
        ['pasangan', 'Nama daftar buka → tutup.', { tumpukan: 'Sudah dipakai.', str: 'Sudah dipakai parameter.', c: '`c` dipakai untuk tiap karakter.' }],
        ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '<': 'Ini bukan kondisi.' }],
        [TO_CLOSE, 'Kunci kurung buka, nilainya kurung tutup.', {
          [TO_OPEN]: 'Terbalik: kuncinya harus kurung buka.',
          "['(', ')', '[', ']', '{', '}']": 'Array tidak menyimpan pasangan kunci dan nilai.',
          "'()[]{}'": 'String tidak bisa memberi pasangan tiap kurung.',
        }],
        ';',
        ['for', 'Baca semua karakter.', { if: '`if` hanya sekali.', return: 'Belum ada hasil.', else: 'Tidak ada `if` yang dilanjutkan.' }],
        '(',
        ['const', 'Variabel untuk tiap karakter.', { new: '`new` membuat object.', return: 'Bukan tempatnya.', if: 'Bukan kondisi.' }],
        ['c', 'Nama untuk satu karakter.', { str: 'Itu seluruh teks.', tumpukan: 'Itu tumpukannya.', pasangan: 'Itu daftar pasangan.' }],
        ['of', 'Ambil isinya satu per satu.', { in: '`in` di loop memberi indeks.', '=': '`=` tidak membentuk loop.', '<': 'Ini bukan perbandingan.' }],
        ['str', 'Yang ditelusuri.', { tumpukan: 'Tumpukan masih kosong.', pasangan: 'Object tidak bisa di-`for...of`.', c: 'Itu variabel loop.' }],
        ')', '{',
        ['if', 'Pisahkan kurung buka.', { while: 'Cukup sekali per karakter.', for: 'Tidak perlu loop kedua.', return: 'Periksa dulu.' }],
        '(',
        ['c', 'Siapa yang diperiksa?', { str: 'Periksa satu karakter.', tumpukan: 'Yang diperiksa karakternya.', pasangan: 'Itu tempat mencarinya.' }],
        ['in', 'Apakah ia kunci di daftar?', { of: '`of` dipakai di loop.', '===': 'Karakter tidak sama dengan object.', '=': '`=` mengisi nilai.' }],
        ['pasangan', 'Cari di mana?', { str: '`in` tidak bisa pada string.', tumpukan: 'Tumpukan hanya berisi yang ditunggu.', c: 'Itu yang dicari.' }],
        ')', '{',
        ['tumpukan.push', 'Kurung buka: taruh di tumpukan.', { 'tumpukan.pop': '`pop` mengambil.', 'tumpukan.unshift': '`unshift` menaruh di bawah.', 'str.push': 'String tidak punya `push`.' }],
        '(',
        ['pasangan[c]', 'Apa yang ditunggu nanti?', { c: 'Itu kurung bukanya sendiri.', pasangan: 'Itu seluruh daftar.', 'str[c]': '`c` bukan indeks.' }],
        ')', ';', '}',
        ['else', 'Selain kurung buka, berarti kurung tutup.', { return: 'Belum tentu salah.', for: 'Tidak perlu loop.', while: 'Tidak perlu loop.' }],
        ['if', 'Periksa kecocokannya.', { while: 'Cukup sekali.', for: 'Tidak perlu loop.', return: 'Periksa dulu.' }],
        '(',
        ['tumpukan.pop', 'Ambil yang paling atas.', { 'tumpukan.push': '`push` menaruh.', 'tumpukan.shift': '`shift` mengambil yang paling bawah.', 'str.pop': 'String tidak punya `pop`.' }],
        '(', ')',
        ['!==', 'Kapan dianggap salah?', { '===': 'Yang cocok justru ditolak.', '=': '`=` mengisi nilai.', '<': 'Kurung tidak diurutkan.' }],
        ['c', 'Dibandingkan dengan apa?', { str: 'Itu seluruh teks.', pasangan: 'Itu seluruh daftar.', 'pasangan[c]': '`c` kurung tutup, tidak ada di daftar.' }],
        ')', '{',
        ['return', 'Tidak cocok: selesai.', { break: 'Tumpukan kosong bisa dianggap benar.', continue: 'Kesalahan diabaikan.', const: 'Tidak perlu variabel.' }],
        ['false', 'Hasilnya?', { true: 'Ini kurung yang salah.', c: 'Diminta boolean.', '0': 'Diminta boolean.' }],
        ';', '}', '}',
        ['return', 'Semua karakter sudah dibaca.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel.', if: 'Tidak ada cabang lagi.' }],
        ['tumpukan.length', 'Lihat sisa tumpukan.', { 'str.length': 'Panjang teks tidak berubah.', tumpukan: 'Bandingkan jumlah isinya.', 'pasangan.length': 'Object tidak punya `length`.' }],
        ['===', 'Harus tepat sama.', { '!==': 'Terbalik.', '=': '`=` mengisi nilai.', '>': 'Berarti masih ada yang tersisa.' }],
        ['0', 'Berapa sisanya jika seimbang?', { '1': 'Masih ada yang belum ditutup.', '-1': 'Panjang tidak pernah negatif.', 'str.length': 'Yang cocok sudah keluar.' }],
        ';',
      ]),
        's7',
        {
          stack: 'Kali ini daftarnya dicari dengan kurung pembuka, isinya kurung penutup. Nama daftarnya?',
          buka: 'Kali ini daftarnya dicari dengan kurung penutup, isinya kurung pembuka. Nama daftarnya?',
        },
        'buka',
        { tumpukan: 'Nama itu sudah dipakai.', str: 'Sudah dipakai parameter.' },
        [
          ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '<': 'Ini bukan kondisi.' }],
          [TO_OPEN, 'Kunci kurung tutup, nilainya kurung buka.', {
            [TO_CLOSE]: 'Terbalik: kuncinya harus kurung tutup.',
            "[')', '(', ']', '[', '}', '{']": 'Array tidak menyimpan pasangan kunci dan nilai.',
            "')(][}{'": 'String tidak bisa memberi pasangan tiap kurung.',
          }],
          ';',
          ['for', 'Baca semua karakter.', { if: '`if` hanya sekali.', return: 'Belum ada hasil.', else: 'Tidak ada `if` yang dilanjutkan.' }],
          '(',
          ['const', 'Variabel untuk tiap karakter.', { new: '`new` membuat object.', return: 'Bukan tempatnya.', if: 'Bukan kondisi.' }],
          ['c', 'Nama untuk satu karakter.', { str: 'Itu seluruh teks.', tumpukan: 'Itu tumpukannya.', buka: 'Itu daftar pasangan.' }],
          ['of', 'Ambil isinya satu per satu.', { in: '`in` di loop memberi indeks.', '=': '`=` tidak membentuk loop.', '<': 'Ini bukan perbandingan.' }],
          ['str', 'Yang ditelusuri.', { tumpukan: 'Tumpukan masih kosong.', buka: 'Object tidak bisa di-`for...of`.', c: 'Itu variabel loop.' }],
          ')', '{',
          ['if', 'Pisahkan kurung tutup dulu.', { for: 'Tidak perlu loop kedua.', return: 'Periksa dulu.', else: 'Belum ada `if` sebelumnya.' }],
          '(',
          ['c', 'Siapa yang diperiksa?', { str: 'Periksa satu karakter.', tumpukan: 'Yang diperiksa karakternya.', buka: 'Itu tempat mencarinya.' }],
          ['in', 'Apakah ia kunci di daftar?', { of: '`of` dipakai di loop.', '===': 'Karakter tidak sama dengan object.', '=': '`=` mengisi nilai.' }],
          ['buka', 'Cari di mana?', { str: '`in` tidak bisa pada string.', tumpukan: 'Tumpukan berisi kurung yang menunggu pasangan.', c: 'Itu yang dicari.' }],
          ')', '{',
          ['const', 'Simpan kurung yang diambil dari tumpukan. Variabelnya tidak diganti.', { return: 'Belum tentu salah.', for: 'Tidak perlu loop.', var: 'Hindari `var`.' }],
          ['atas', 'Nama untuk kurung paling atas.', { c: '`c` sedang dipakai untuk karakter sekarang.', str: 'Sudah dipakai parameter.', buka: 'Nama itu akan menutupi daftar pasangan.' }],
          ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['tumpukan.pop', 'Ambil yang paling atas.', { 'tumpukan.push': '`push` menaruh.', 'tumpukan.shift': '`shift` mengambil yang paling bawah.', 'str.pop': 'String tidak punya `pop`.' }],
          '(', ')', ';',
          ['if', 'Periksa kecocokannya.', { for: 'Tidak perlu loop.', return: 'Periksa dulu.', const: 'Tidak ada variabel baru lagi.' }],
          '(',
          ['atas', 'Siapa yang dicek pasangannya?', { c: 'Itu kurung tutup yang sedang dibaca.', str: 'Itu seluruh teks.', tumpukan: 'Itu seluruh tumpukan.' }],
          ['!==', 'Kapan dianggap salah?', { '===': 'Yang cocok justru ditolak.', '=': '`=` mengisi nilai.', '<': 'Kurung tidak diurutkan.' }],
          ['buka', 'Pasangan yang benar dicari di mana?', { c: 'Kurung tutup tidak sama dengan kurung buka.', str: 'Itu seluruh teks.', tumpukan: 'Tumpukan tidak menyimpan daftar pasangan.' }],
          '[',
          ['c', 'Kunci yang dibaca.', { atas: 'Itu kurung buka, bukan kuncinya.', str: 'Itu seluruh teks.', '0': '`0` bukan kunci di daftar.' }],
          ']', ')',
          ['return', 'Tidak cocok: selesai.', { break: 'Tumpukan kosong bisa dianggap benar.', continue: 'Kesalahan diabaikan.', const: 'Tidak perlu variabel.' }],
          ['false', 'Hasilnya?', { true: 'Ini kurung yang salah.', c: 'Diminta boolean.', '0': 'Diminta boolean.' }],
          ';', '}',
          ['else', 'Selain kurung tutup, berarti kurung buka.', { return: 'Belum selesai.', for: 'Tidak perlu loop.', while: 'Tidak perlu loop.' }],
          '{',
          ['tumpukan.push', 'Kurung buka: taruh di tumpukan.', { 'tumpukan.pop': '`pop` mengambil.', 'tumpukan.unshift': '`unshift` menaruh di bawah.', 'str.push': 'String tidak punya `push`.' }],
          '(',
          ['c', 'Apa yang disimpan?', { str: 'Simpan satu karakter saja.', buka: 'Itu seluruh daftar.', atas: '`atas` hanya ada di blok sebelumnya.' }],
          ')', ';', '}', '}',
          ['return', 'Semua karakter sudah dibaca.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel.', if: 'Tidak ada cabang lagi.' }],
          ['tumpukan.length', 'Lihat sisa tumpukan.', { 'str.length': 'Panjang teks tidak berubah.', tumpukan: 'Bandingkan jumlah isinya.', 'buka.length': 'Object tidak punya `length`.' }],
          ['===', 'Harus tepat sama.', { '!==': 'Terbalik.', '=': '`=` mengisi nilai.', '>': 'Berarti masih ada yang tersisa.' }],
          ['0', 'Berapa sisanya jika seimbang?', { '1': 'Masih ada yang belum ditutup.', '-1': 'Panjang tidak pernah negatif.', 'str.length': 'Yang cocok sudah keluar.' }],
          ';',
        ],
      ),
      pool: [],
      traceByBranch: { stack: closerTrace, buka: openerTrace },
    },
    hard: {
      mission,
      starterCode: 'function kurungValid(str) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Kurung yang terakhir dibuka harus ditutup paling dulu. Itu cara kerja tumpukan (stack).',
        'tumpukan = array kosong\nuntuk tiap c di str:\n  jika c kurung buka: taruh pasangannya di tumpukan\n  selain itu, jika yang diambil dari atas tidak sama dengan c: kembalikan false\nkembalikan apakah tumpukan kosong',
      ],
      tests: [
        { label: '"[](){}"', args: ['[](){}'], expected: true },
        { label: '"{[()()]}"', args: ['{[()()]}'], expected: true },
        { label: 'Silang: "{(})"', args: ['{(})'], expected: false },
        { label: 'Belum ditutup: "[("', args: ['[('], expected: false, isEdgeCase: true },
        { label: 'Tutup duluan: "}{"', args: ['}{'], expected: false, isEdgeCase: true },
        { label: 'Teks kosong', args: [''], expected: true, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"({})["', args: ['({})['], expected: false },
        { label: '"[{}]]"', args: ['[{}]]'], expected: false },
        { label: '"({[]}[])"', args: ['({[]}[])'], expected: true },
      ],
      approaches: [
        { id: 'stack', label: 'Stack', complexity: 'O(n)', pattern: /\.pop\s*\(/ },
        { id: 'replace', label: 'Hapus pasangan berulang', complexity: 'O(n²)', pattern: /\.replace(All)?\s*\(|\.split\s*\(/, note: 'Benar, tetapi string dibaca berulang kali. Coba pakai stack.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Stack',
          code: `function kurungValid(str) {\n  const tumpukan = [];\n  const pasangan = ${TO_CLOSE};\n  for (const c of str) {\n    if (c in pasangan) tumpukan.push(pasangan[c]);\n    else if (tumpukan.pop() !== c) return false;\n  }\n  return tumpukan.length === 0;\n}`,
          expectPass: true,
        },
        {
          name: 'Hapus pasangan',
          code: "function kurungValid(str) {\n  let sebelum = '';\n  while (str !== sebelum) {\n    sebelum = str;\n    str = str.replace('()', '').replace('[]', '').replace('{}', '');\n  }\n  return str === '';\n}",
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function kurungValid(str) {
  const tumpukan = [];
  const buka = ${TO_OPEN};
  for (const c of str) {
    if (c {{0}} buka) {
      if (tumpukan.{{1}}() !== {{2}}) return false;
    } else {
      tumpukan.{{3}}(c);
    }
  }
  return tumpukan.length === 0;
}`),
      blanks: [
        slot('Bagaimana memeriksa apakah `c` adalah kunci di `buka`?', 'in', {
          of: '`of` dipakai di loop `for`, bukan di `if`.',
          '===': 'Satu karakter tidak pernah sama dengan sebuah object.',
          '!==': 'Selalu benar, jadi kurung buka tidak pernah disimpan.',
        }),
        slot('Method untuk mengambil yang paling atas?', 'pop', {
          shift: '`shift` mengambil yang paling bawah.',
          push: '`push` menaruh, dan hasilnya angka panjang array.',
          at: '`at` hanya mengintip, tidak mengambil isinya.',
        }),
        slot('Kurung buka apa yang seharusnya ada di atas?', 'buka[c]', {
          c: '`c` adalah kurung tutup, yang disimpan kurung buka.',
          buka: 'Itu seluruh daftar, bukan satu kurung.',
          tumpukan: 'Itu tumpukannya sendiri.',
        }),
        slot('`c` kurung buka. Method untuk menaruhnya di atas?', 'push', {
          unshift: '`unshift` menaruh di bawah, padahal yang diambil dari atas.',
          pop: '`pop` mengambil, bukan menaruh.',
          concat: '`concat` membuat array baru, tumpukan tidak berubah.',
        }),
      ],
      trace: openerTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function kurungValid(str) {
  const tumpukan = {{0}};
  const buka = ${TO_OPEN};
  for (const c of str) {
    if ({{1}}) {
      if ({{2}}) return false;
    } else {
      {{3}};
    }
  }
  return {{4}};
}`),
      blanks: [
        slot('Siapkan tumpukan kosong.', '[]', {
          '0': 'Angka tidak punya `push` dan `pop`.',
          "''": 'String tidak punya `push` dan `pop`.',
          str: 'String tidak punya `push` dan `pop`.',
        }),
        slot('Syarat bahwa `c` adalah kurung tutup?', 'c in buka', {
          'c in str': '`in` tidak bisa dipakai pada string: error.',
          'c === buka': 'Satu karakter tidak pernah sama dengan object.',
          '!(c in buka)': 'Terbalik: itu kurung buka.',
        }),
        slot('Kapan kurung tutup ini salah?', 'tumpukan.pop() !== buka[c]', {
          'tumpukan.pop() !== c': 'Kurung buka tidak pernah sama dengan kurung tutup.',
          'tumpukan.pop() === buka[c]': 'Terbalik: yang cocok justru ditolak.',
          'tumpukan[0] !== buka[c]': 'Melihat yang paling bawah dan tidak mengambilnya.',
        }),
        slot('Apa yang dilakukan pada kurung buka?', 'tumpukan.push(c)', {
          'tumpukan.push(buka[c])': '`buka` tidak punya kunci kurung buka: `undefined`.',
          'tumpukan.pop()': '`pop` mengambil, tidak menyimpan.',
          'tumpukan.unshift(c)': 'Masuk dari bawah, padahal yang diambil dari atas.',
        }),
        slot('Setelah semua dibaca, kapan seimbang?', 'tumpukan.length === 0', {
          'tumpukan === []': 'Dua array berbeda tidak pernah `===`.',
          'tumpukan.length > 0': 'Terbalik: masih ada yang belum ditutup.',
          true: 'Kurung buka yang tersisa ikut lolos.',
        }),
      ],
      trace: openerTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function kurungValid(str) {
  const tumpukan = [];
  const buka = ${TO_OPEN};
  for (const c of str) {
    {{0}} {
      {{1}};
      {{2}};
    } else {
      {{3}};
    }
  }
  {{4}};
}`),
      blanks: [
        slot('Cabang untuk kurung tutup.', 'if (c in buka)', {
          'if (c in str)': '`in` tidak bisa dipakai pada string: error.',
          'if (c === buka)': 'Satu karakter tidak pernah sama dengan object.',
          'if (!(c in buka))': 'Terbalik: itu kurung buka.',
        }),
        slot('Ambil kurung buka yang paling atas.', 'const atas = tumpukan.pop()', {
          'const atas = tumpukan[0]': 'Itu yang paling bawah, dan tidak diambil.',
          'const atas = tumpukan.shift()': '`shift` mengambil yang paling bawah.',
          'const atas = tumpukan.length': 'Itu jumlah isinya, bukan kurungnya.',
        }),
        slot('Tolak jika tidak berpasangan.', 'if (atas !== buka[c]) return false', {
          'if (atas !== c) return false': 'Kurung buka tidak pernah sama dengan kurung tutup.',
          'if (atas === buka[c]) return false': 'Terbalik: yang cocok justru ditolak.',
          'if (atas !== buka) return false': '`buka` adalah seluruh daftar, bukan satu kurung.',
        }),
        slot('Baris untuk kurung buka.', 'tumpukan.push(c)', {
          'tumpukan.push(buka[c])': '`buka` tidak punya kunci kurung buka: `undefined`.',
          'tumpukan.pop()': '`pop` mengambil, tidak menyimpan.',
          'tumpukan.unshift(c)': 'Masuk dari bawah, padahal yang diambil dari atas.',
        }),
        slot('Baris setelah loop selesai.', 'return tumpukan.length === 0', {
          'return true': 'Kurung buka yang tersisa ikut lolos.',
          'return false': 'String yang seimbang ikut ditolak.',
          'return tumpukan': 'Diminta `true` atau `false`.',
        }),
      ],
      trace: openerTrace,
    }],
  },
  practice: {
    read: {
      args: ['[()]{'],
      predict: { answer: false, wrong: [true] },
      purpose: slot('`tumpukan` dipakai untuk menyimpan apa?', 'Kurung tutup yang masih ditunggu', {
        'Semua kurung yang sudah dibaca': 'Tidak semuanya disimpan apa adanya: lihat apa yang dimasukkan `push`. Yang sudah cocok dikeluarkan lagi.',
        'Daftar pasangan tiap kurung': 'Daftar pasangan ada di `pasangan`.',
      }),
      frameLines: [[2, 3], [4, 5, 6], [4, 5, 6], [4, 5, 7], [4, 5, 7], [4, 5, 6, 11]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 4,
        option: 'break',
        inputs: [
          { args: ['{}'], got: true, expected: true },
          { args: ['(]'], got: true, expected: false },
          { args: ['([)'], got: false, expected: false },
        ],
      },
      {
        tier: 'challenge',
        blank: 5,
        option: 'return true',
        inputs: [
          { args: ['()[]'], got: true, expected: true },
          { args: [')('], got: false, expected: false },
          { args: ['(()'], got: true, expected: false },
        ],
      },
    ],
    change: [
      {
        request: 'Ada kurung baru: `<` dan `>`. Aturannya sama seperti kurung lain.',
        tests: [
          { args: ['<>'], expected: true },
          { args: ['{<()>}'], expected: true },
          { args: ['<(>)'], expected: false },
          { args: ['<<>'], expected: false },
          { args: ['<]'], expected: false },
        ],
        edits: [
          {
            line: 3,
            answer: "const pasangan = { '(': ')', '[': ']', '{': '}', '<': '>' };",
            wrongHints: {
              "const pasangan = { '(': ')', '[': ']', '{': '}', '>': '<' };": 'Terbalik. Di daftar ini kurung buka ditulis dulu: `<`.',
              "const pasangan = { '(': ')', '[': ']', '<': '>' };": 'Kurung `{}` jadi hilang dari daftar.',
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
        missed: 'Coba `"<>"`. Apakah hasilnya sudah `true`?',
        why: 'Cukup tambahkan pasangannya di daftar. Baris lain sudah membaca dari daftar itu.',
      },
      {
        request: 'Sekarang kebalikannya: jawab `true` kalau kurungnya salah, `false` kalau sudah benar.',
        tests: [
          { args: ['()'], expected: false },
          { args: ['(]'], expected: true },
          { args: ['(('], expected: true },
          { args: [''], expected: false },
        ],
        edits: [
          {
            line: 8,
            answer: 'return true;',
            wrongHints: {
              'break;': 'Loop berhenti, lalu jawabannya masih ditentukan oleh sisa tumpukan.',
              'continue;': 'Kurung yang salah dilupakan begitu saja.',
            },
          },
          {
            line: 11,
            answer: 'return tumpukan.length > 0;',
            wrongHints: {
              'return true;': 'Kurung yang sudah benar ikut dijawab `true`.',
              'return false;': 'Kurung buka yang belum ditutup malah dijawab `false`.',
            },
          },
        ],
        lineHints: {
          5: 'Cara mengenali kurung buka tidak berubah.',
          7: 'Kapan dianggap salah tidak berubah. Yang dibalik jawabannya.',
        },
        missed: 'Coba `"(]"` dan `"(("`. Keduanya harus dijawab `true`.',
        why: 'Fungsi ini punya dua tempat keluar, jadi jawaban di keduanya harus dibalik.',
      },
    ],
  },
  siblings: [
    {
      id: 'adjacent-duplicates',
      title: 'Lenyapkan Huruf Kembar Bersebelahan',
      fnName: 'hapusKembar',
      leetcode: { number: 1047, slug: 'remove-all-adjacent-duplicates-in-string' },
      mission: 'Hapus dua huruf sama yang bersebelahan di `teks`, ulangi sampai tidak ada lagi, lalu kembalikan sisanya sebagai string.',
      starterCode: 'function hapusKembar(teks) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Huruf baru hanya perlu dibandingkan dengan huruf terakhir yang masih tersisa. Itu puncak tumpukan.',
        'tumpukan = array kosong\nuntuk tiap huruf di teks:\n  jika huruf sama dengan yang teratas: buang yang teratas\n  selain itu: taruh huruf\nkembalikan tumpukan digabung jadi string',
      ],
      tests: [
        { label: '"rekkeng"', args: ['rekkeng'], expected: 'rng' },
        { label: '"kota"', args: ['kota'], expected: 'kota' },
        { label: 'Tiga kembar: "dmmmd"', args: ['dmmmd'], expected: 'dmd', isEdgeCase: true },
        { label: 'Habis semua: "tuut"', args: ['tuut'], expected: '', isEdgeCase: true },
        { label: 'Teks kosong', args: [''], expected: '', isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"maaf"', args: ['maaf'], expected: 'mf' },
        { label: '"xyzzyxw"', args: ['xyzzyxw'], expected: 'w' },
      ],
      approaches: [
        { id: 'stack', label: 'Stack', complexity: 'O(n)', pattern: /\.pop\s*\(|\.slice\s*\(\s*0\s*,\s*-1\s*\)/ },
        { id: 'repeat', label: 'Hapus berulang', complexity: 'O(n²)', pattern: /\.replace\s*\(|\.splice\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Stack', code: "function hapusKembar(teks) {\n  const tumpukan = [];\n  for (const huruf of teks) {\n    if (tumpukan.at(-1) === huruf) tumpukan.pop();\n    else tumpukan.push(huruf);\n  }\n  return tumpukan.join('');\n}", expectPass: true },
      ],
    },
    {
      id: 'min-add-parentheses',
      title: 'Kurung yang Kurang',
      fnName: 'kurangKurung',
      leetcode: { number: 921, slug: 'minimum-add-to-make-parentheses-valid' },
      mission: '`str` hanya berisi `(` dan `)`. Kembalikan jumlah kurung paling sedikit yang harus disisipkan agar seimbang.',
      starterCode: 'function kurangKurung(str) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Hitung dua hal: kurung buka yang masih menunggu, dan kurung tutup yang tidak punya pasangan.',
        'menunggu = 0, yatim = 0\nuntuk tiap c di str:\n  jika c adalah "(": menunggu naik\n  selain itu jika menunggu > 0: menunggu turun\n  selain itu: yatim naik\nkembalikan menunggu + yatim',
      ],
      tests: [
        { label: '"(()"', args: ['(()'], expected: 1 },
        { label: '"(()))(("', args: ['(()))(('], expected: 3 },
        { label: 'Sudah seimbang: "(()())"', args: ['(()())'], expected: 0, isEdgeCase: true },
        { label: 'Hanya tutup: ")))"', args: [')))'], expected: 3, isEdgeCase: true },
        { label: 'Teks kosong', args: [''], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"))(("', args: ['))(('], expected: 4 },
        { label: '"())()("', args: ['())()('], expected: 2 },
      ],
      approaches: [
        { id: 'count', label: 'Dua penghitung', complexity: 'O(n)', pattern: /^(?![\s\S]*\.(pop|replace))[\s\S]*(\+\+|\+=)/ },
        { id: 'stack', label: 'Stack', complexity: 'O(n)', pattern: /\.pop\s*\(/ },
        { id: 'replace', label: 'Hapus pasangan berulang', complexity: 'O(n²)', pattern: /\.replace(All)?\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Dua penghitung', code: "function kurangKurung(str) {\n  let menunggu = 0;\n  let yatim = 0;\n  for (const c of str) {\n    if (c === '(') menunggu++;\n    else if (menunggu > 0) menunggu--;\n    else yatim++;\n  }\n  return menunggu + yatim;\n}", expectPass: true },
      ],
    },
  ],
};

export default lesson;
