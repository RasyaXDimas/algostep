import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../10-valid-anagram';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [firstUnique, ransom] = js.siblings;

const mission =
  'Kembalikan `True` jika `b` bisa disusun dari huruf-huruf `a`, tiap huruf dipakai tepat sebanyak kemunculannya, selain itu `False`. Dua teks kosong dianggap anagram.';

const countTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { a: 'aab', b: 'aba', huruf: '-', hitung: '{}' }, array: ['a', 'a', 'b'], note: "Panjang `'aab'` dan `'aba'` sama. `hitung` masih kosong." },
  { stepLabel: 'a[0]', variables: { a: 'aab', b: 'aba', huruf: 'a', hitung: "{'a': 1}" }, array: ['a', 'a', 'b'], pointers: { huruf: 0 }, note: 'Huruf `a` baru pertama muncul: `0 + 1`.' },
  { stepLabel: 'a[1]', variables: { a: 'aab', b: 'aba', huruf: 'a', hitung: "{'a': 2}" }, array: ['a', 'a', 'b'], pointers: { huruf: 1 }, note: '`a` muncul lagi, hitungannya naik.' },
  { stepLabel: 'a[2]', variables: { a: 'aab', b: 'aba', huruf: 'b', hitung: "{'a': 2, 'b': 1}" }, array: ['a', 'a', 'b'], pointers: { huruf: 2 }, note: 'Semua huruf `a` sudah dihitung.' },
  { stepLabel: 'b[0], b[1]', variables: { a: 'aab', b: 'aba', huruf: 'b', hitung: "{'a': 1, 'b': 0}" }, array: ['a', 'b', 'a'], pointers: { huruf: 1 }, note: 'Huruf di `b` mengurangi jatah: `a` satu, lalu `b` satu.' },
  { stepLabel: 'b[2]', variables: { a: 'aab', b: 'aba', huruf: 'a', hitung: "{'a': 0, 'b': 0}" }, array: ['a', 'b', 'a'], pointers: { huruf: 2 }, note: 'Jatah `a` masih ada, dipakai. Tidak ada yang kurang: hasilnya `True`.' },
];

const sortTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { a: 'topi', b: 'pito', huruf_a: '-', huruf_b: '-', terbaru: '-' }, array: ['t', 'o', 'p', 'i'], note: "Bandingkan `'topi'` dengan `'pito'`. `terbaru` adalah isi list yang baru saja dibuat atau diubah." },
  { stepLabel: 'Pecah a', variables: { a: 'topi', b: 'pito', huruf_a: "['t', 'o', 'p', 'i']", huruf_b: '-', terbaru: "['t', 'o', 'p', 'i']" }, array: ['t', 'o', 'p', 'i'], note: '`list` memecah teks menjadi huruf-huruf.' },
  { stepLabel: 'Pecah b', variables: { a: 'topi', b: 'pito', huruf_a: "['t', 'o', 'p', 'i']", huruf_b: "['p', 'i', 't', 'o']", terbaru: "['p', 'i', 't', 'o']" }, array: ['p', 'i', 't', 'o'], note: '`b` juga dipecah.' },
  { stepLabel: 'Urutkan a', variables: { a: 'topi', b: 'pito', huruf_a: "['i', 'o', 'p', 't']", huruf_b: "['p', 'i', 't', 'o']", terbaru: "['i', 'o', 'p', 't']" }, array: ['i', 'o', 'p', 't'], note: '`sort` menyusun huruf menurut abjad.' },
  { stepLabel: 'Urutkan b', variables: { a: 'topi', b: 'pito', huruf_a: "['i', 'o', 'p', 't']", huruf_b: "['i', 'o', 'p', 't']", terbaru: "['i', 'o', 'p', 't']" }, array: ['i', 'o', 'p', 't'], note: 'Kedua list sama isinya: hasilnya `True`.' },
];

// --- Slots ---

const guardSlot = () => slot('Syarat untuk langsung menolak?', 'len(a) != len(b)', {
  'a != b': 'Anagram boleh berbeda urutan, jadi teksnya memang beda.',
  'len(a) == len(b)': 'Terbalik: yang panjangnya sama justru ditolak.',
  'len(a) < len(b)': 'Saat `a` lebih panjang, sisa hurufnya tidak ketahuan.',
});
const missingSlot = () => slot('Kapan huruf `b` ini tidak punya jatah?', 'hitung.get(huruf, 0) == 0', {
  'hitung.get(huruf, 0) > 0': 'Terbalik: huruf yang masih ada jatahnya ditolak.',
  'huruf not in hitung': 'Huruf yang jatahnya sudah `0` masih ada di dict, jadi lolos.',
  'hitung[huruf] == 0': 'Huruf yang tidak ada di `a` membuat error `KeyError`.',
});

// --- Pre-Hard ---

const assign: Link = ['=', 'Isi nilainya.', { '==': '`==` hanya membandingkan, tidak mengisi.', '+=': 'Variabel baru belum punya nilai: error.', ':': 'Nilai diisi dengan tanda sama dengan.' }];
const forIn: Link = ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }];
const loopName: Link = ['huruf', 'Nama untuk satu karakter.', { hitung: 'Itu catatannya.', a: 'Itu teks pertama.', b: 'Itu teks kedua.' }];
const inIf = (ask: string): Link =>
  leave(ask, { hitung: 'Masih di dalam `if`, baris setelah `return` tidak pernah jalan.', return: 'Baris setelah `return` tidak pernah jalan.', else: '`else` harus sejajar dengan `if`, bukan di dalamnya.' });

const steps = pyChain([
  ['if', 'Periksa panjang dulu, cukup sekali.', { for: 'Belum perlu loop.', while: 'Cukup diperiksa sekali.', return: 'Belum tentu gagal.' }],
  ['len(a)', 'Panjang teks pertama.', { a: 'Itu seluruh teksnya, bukan panjangnya.', 'a.len()': 'Teks tidak punya method `len`: error.', 'len(hitung)': '`hitung` belum dibuat: error.' }],
  ['!=', 'Kapan langsung ditolak?', { '==': 'Yang sama panjang justru ditolak.', '=': '`=` mengisi nilai, di sini error.', '<': 'Saat `a` lebih panjang, sisa hurufnya lolos.' }],
  ['len(b)', 'Dibandingkan dengan apa?', { b: 'Angka tidak pernah sama dengan teks: selalu ditolak.', 'len(a)': 'Panjang `a` dengan dirinya sendiri tidak pernah beda.', '0': 'Semua `a` yang berisi ikut ditolak.' }],
  ':',
  ['return', 'Panjang beda: selesai.', { [OUT]: 'Blok `if` ini belum punya isi.', break: 'Tidak ada loop di sini: error.', continue: 'Tidak ada loop di sini: error.' }],
  ['False', 'Hasilnya?', { True: 'Panjang beda pasti bukan anagram.', a: 'Yang keluar teksnya, bukan `False`.', None: 'Yang keluar `None`, bukan `False`.' }],
  NL,
  inIf('Isi `if` sudah lengkap. Lalu?'),
  ['hitung', 'Siapkan catatan jumlah huruf. Namanya?', { [OUT]: 'Fungsinya belum selesai.', a: '`a` sudah dipakai parameter.', huruf: '`huruf` dipakai untuk tiap karakter.' }],
  assign,
  ['{}', 'Catatan kosong: huruf → jumlah.', { '[]': 'List tidak punya `get`: `AttributeError`.', '0': 'Angka tidak bisa menyimpan per huruf.', 'set()': '`set` tidak menyimpan jumlah.' }],
  NL,
  ['for', 'Semua huruf harus dicatat. Mulai dengan?', { [OUT]: 'Fungsinya belum selesai.', if: '`if` tidak mengisi `huruf`: `NameError`.', return: 'Belum ada hasil.' }],
  loopName,
  forIn,
  ['a', 'Teks mana yang menyediakan jatah huruf?', { b: '`b` diperiksa belakangan, bukan dicatat.', hitung: 'Catatannya masih kosong.', huruf: '`huruf` belum punya nilai: error.' }],
  ':',
  ['hitung[huruf]', 'Catatan milik huruf ini.', { [OUT]: 'Loop ini belum punya isi.', 'a[huruf]': 'Posisi harus angka, dan teks tidak bisa diubah.', hitung: 'Seluruh catatan tertimpa satu angka.' }],
  ['=', 'Perbarui nilainya.', { '==': 'Huruf baru belum ada di dict: `KeyError`.', '+=': 'Huruf baru belum punya catatan: `KeyError`.', '<': 'Huruf baru belum ada di dict: `KeyError`.' }],
  ['hitung.get(huruf, 0)', 'Ambil hitungan lama. Huruf baru dianggap `0`.', { 'hitung[huruf]': 'Huruf baru belum punya catatan: `KeyError`.', 'hitung.get(huruf)': 'Huruf baru memberi `None`, tidak bisa ditambah.', 'hitung.get(huruf, 1)': 'Huruf baru jadi terhitung dua.' }],
  ['+', 'Tambahkan kemunculan ini.', { '-': 'Hitungannya malah turun.', '*': 'Nol dikali apa pun tetap nol.', or: '`or` memilih salah satu, bukan menambah.' }],
  ['1', 'Naik berapa?', { '0': 'Hitungan tidak pernah naik.', '2': 'Jatahnya jadi dua kali lipat.', huruf: 'Angka tidak bisa ditambah teks: error.' }],
  NL,
  leave('Semua langkah untuk satu huruf `a` sudah ada. Lalu?', { for: 'Kalau ditulis di sini, loop kedua ada di dalam loop pertama.', return: 'Fungsi berhenti di huruf pertama `a`.', else: 'Tidak ada `if` yang perlu `else`.' }),
  ['for', 'Sekarang periksa huruf teks kedua.', { [OUT]: 'Fungsinya belum selesai.', if: '`if` hanya memeriksa sekali, bukan tiap huruf.', return: 'Huruf `b` belum diperiksa.' }],
  loopName,
  forIn,
  ['b', 'Huruf siapa yang memakai jatah?', { a: '`b` jadi tidak pernah dibaca.', hitung: 'Yang dibaca isi catatan, bukan huruf `b`.', huruf: 'Yang dibaca hanya satu huruf sisa loop tadi.' }],
  ':',
  ['if', 'Periksa jatah huruf ini.', { [OUT]: 'Loop ini belum punya isi.', for: '`for` butuh `in`: error.', return: 'Huruf pertama `b` langsung menentukan hasil.' }],
  ['hitung.get(huruf, 0)', 'Berapa sisa jatah huruf ini?', { 'hitung[huruf]': 'Huruf yang tidak ada di `a`: `KeyError`.', 'hitung.get(huruf)': 'Huruf asing lolos, lalu `KeyError` saat dikurangi.', 'hitung.get(huruf, 1)': 'Huruf asing lolos, lalu `KeyError` saat dikurangi.' }],
  ['==', 'Kapan harus ditolak?', { '!=': 'Terbalik: huruf yang ada jatahnya ditolak.', '>': 'Terbalik: huruf yang ada jatahnya ditolak.', '=': '`=` mengisi nilai, di sini error.' }],
  ['0', 'Sisa berapa berarti habis?', { '1': 'Jatah terakhir tidak bisa dipakai.', '-1': 'Jatah yang habis tidak ketahuan.', None: 'Sisa jatah berupa angka, tidak pernah `None`.' }],
  ':',
  ['return', 'Jatah habis: selesai.', { [OUT]: 'Blok `if` ini belum punya isi.', break: '`break` hanya menghentikan loop, tidak menerima nilai.', continue: '`continue` tidak menerima nilai: error.' }],
  ['False', 'Hasilnya?', { True: 'Huruf berlebih berarti bukan anagram.', huruf: 'Yang keluar hurufnya, bukan `False`.', None: 'Yang keluar `None`, bukan `False`.' }],
  NL,
  inIf('Isi `if` sudah lengkap. Lalu?'),
  ['hitung[huruf]', 'Jatah mana yang dipakai?', { [OUT]: 'Jatah huruf ini belum dikurangi.', hitung: 'Dict tidak bisa dikurangi angka: error.', huruf: 'Teks tidak bisa dikurangi angka: error.' }],
  ['-=', 'Pakai satu jatah.', { '+=': 'Jatahnya malah bertambah.', '-': 'Hasilnya dibuang, jatah tidak berkurang.', '==': 'Hanya membandingkan, jatah tidak berubah.' }],
  ['1', 'Berkurang berapa?', { '0': 'Jatah tidak pernah berkurang.', '2': 'Dua jatah hilang untuk satu huruf.', huruf: 'Angka tidak bisa dikurangi teks: error.' }],
  NL,
  leave('Semua langkah untuk satu huruf `b` sudah ada. Lalu?', { return: '`return` di dalam loop berhenti setelah huruf pertama.', break: '`break` menghentikan loop di huruf pertama.', else: 'Kasus gagal sudah ditangani `return` di dalam `if`.' }),
  ['return', 'Semua huruf lolos.', { [OUT]: 'Fungsinya belum menyerahkan hasil.', break: 'Sudah di luar loop: error.', print: 'Hasil fungsinya tidak pernah diserahkan.' }],
  ['True', 'Hasilnya?', { False: 'Anagram yang benar ikut ditolak.', hitung: 'Yang keluar dict, bukan `True`.', b: 'Yang keluar teks, bukan `True`.' }],
]);

const toList = (name: string, source: string, wrongName: Record<string, string>, wrongSource: Record<string, string>): Link[] => [
  [name, 'Nama untuk huruf-huruf teks kedua.', wrongName],
  assign,
  ['list', 'Teks dipecah menjadi huruf dengan?', { len: '`len` hanya menghitung panjangnya.', str: '`str` hasilnya tetap teks, tidak bisa diurutkan.', set: '`set` tidak punya `sort`, huruf kembar juga hilang.' }],
  '(',
  [source, 'Huruf diambil dari teks yang mana?', wrongSource],
  ')',
  NL,
];

const sortList = (name: string, ask: string, wrongName: Record<string, string>): Link[] => [
  [name, ask, wrongName],
  '.',
  ['sort', 'Method apa yang membuat urutan huruf seragam?', { reverse: 'Membalik urutan tidak membuatnya seragam.', append: '`append` butuh satu nilai: error.', clear: 'Isinya malah dikosongkan.' }],
  '(',
  ')',
  NL,
];

const sortRest: Link[] = [
  assign,
  ['list', 'Teks dipecah menjadi huruf dengan?', { len: '`len` hanya menghitung panjangnya.', str: '`str` hasilnya tetap teks, tidak bisa diurutkan.', set: '`set` tidak punya `sort`, huruf kembar juga hilang.' }],
  '(',
  ['a', 'Huruf diambil dari teks yang mana?', { b: 'Variabel ini untuk teks pertama.', huruf_a: 'Variabel itu baru dibuat, belum ada isinya.', list: 'Itu nama fungsinya, bukan teksnya.' }],
  ')',
  NL,
  ...toList('huruf_b', 'b', { [OUT]: 'Fungsinya belum punya hasil.', huruf_a: 'Huruf teks pertama tertimpa.', a: '`a` sudah dipakai parameter.' }, { a: 'Teks `b` tidak pernah diperiksa.', huruf_a: 'Itu sudah berupa list huruf `a`.', list: 'Itu nama fungsinya, bukan teksnya.' }),
  ...sortList('huruf_a', 'Rapikan urutan huruf teks pertama.', { [OUT]: 'Fungsinya belum punya hasil.', a: 'Teks tidak punya `sort`.', huruf_b: 'Huruf teks pertama jadi tidak diurutkan.' }),
  ...sortList('huruf_b', 'Rapikan yang satunya juga.', { [OUT]: 'Fungsinya belum punya hasil.', b: 'Teks tidak punya `sort`.', huruf_a: 'Itu sudah diurutkan.' }),
  ['return', 'Keduanya sudah rapi. Serahkan jawabannya.', { [OUT]: 'Fungsinya belum menyerahkan hasil.', print: 'Hasil fungsinya tidak pernah diserahkan.', yield: '`yield` tidak menyerahkan satu jawaban.' }],
  ['huruf_a', 'Sisi kiri perbandingan: huruf teks pertama.', { a: '`a` masih dalam urutan asli.', 'len(huruf_a)': 'Angka tidak pernah sama dengan list.', huruf_b: 'Teks kedua dibandingkan dengan dirinya sendiri.' }],
  ['==', 'Harus sama isinya.', { '!=': 'Terbalik: yang berbeda dianggap anagram.', '=': '`return` tidak bisa mengisi nilai: error.', is: 'Itu dua list yang berbeda, jadi selalu `False`.' }],
  ['huruf_b', 'Sisi kanan perbandingan.', { huruf_a: 'Teks pertama dibandingkan dengan dirinya sendiri.', b: 'List tidak pernah sama dengan teks.', 'len(huruf_b)': 'List tidak pernah sama dengan angka.' }],
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };
const countPattern = /=\s*\{\s*\}|\bCounter\s*\(|\bdefaultdict\s*\(|\bdict\s*\(\s*\)/;

const lesson: AlgorithmLesson = {
  id: 'valid-anagram',
  fnName: 'is_anagram',
  langNotes: [
    '`hitung[huruf]` untuk huruf yang belum tercatat membuat error `KeyError`. Karena itu dipakai `hitung.get(huruf, 0)`.',
    '`==` pada dua list membandingkan isinya. Di JavaScript `===` pada dua array yang berbeda selalu `false`.',
    '`sort()` di Python mengubah list itu sendiri dan menghasilkan `None`. Di JavaScript `sort()` juga mengembalikan array-nya.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def is_anagram(a, b):
    if len(a) != len(b):
        return False
    hitung = {}
    for huruf in {{0}}:
        hitung[huruf] = hitung.get(huruf, {{1}}) + 1
    for huruf in b:
        if hitung.get(huruf, 0) == 0:
            return False
        hitung[huruf] -= 1
    return {{2}}`, 'py'),
      blanks: [
        slot('Teks mana yang hurufnya dihitung lebih dulu?', 'a', {
          b: 'Loop kedua juga membaca `b`, jadi `a` tidak pernah diperiksa.',
          hitung: '`hitung` masih kosong, jadi tidak ada huruf yang dicatat.',
        }),
        slot('Huruf yang belum tercatat dianggap sudah muncul berapa kali?', '0', {
          '1': 'Huruf baru jadi tercatat `2`, padahal baru muncul sekali.',
          huruf: 'Teks tidak bisa ditambah `1`: `TypeError`.',
        }),
        slot('Semua huruf `b` kebagian jatah. Apa hasilnya?', 'True', {
          False: 'Anagram yang benar pun jadi ditolak.',
          hitung: 'Yang keluar dict catatan, bukan `True` atau `False`.',
        }),
      ],
      trace: countTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def is_anagram(a, b):
    if len(a) {{0}} len(b):
        return False
    hitung = {}
    for huruf {{1}} a:
        hitung[huruf] = hitung.get(huruf, 0) + 1
    for huruf in b:
        if {{2}}:
            return False
        hitung[huruf] {{3}} 1
    return True`, 'py'),
      blanks: [
        slot('Kapan kita bisa langsung menyerah?', '!=', {
          '==': 'Yang panjangnya sama justru ditolak.',
          '<': 'Saat `a` lebih panjang, sisa hurufnya tidak ketahuan.',
          '<=': 'Panjang yang sama ikut ditolak.',
        }),
        slot('Kata untuk mengambil huruf satu per satu?', 'in', {
          of: '`of` bukan kata Python, kodenya error.',
          '=': '`for` di Python tidak memakai `=`, kodenya error.',
          is: '`is` hanya membandingkan, di sini kodenya error.',
        }),
        missingSlot(),
        slot('Huruf ini terpakai satu. Apa yang terjadi pada jatahnya?', '-=', {
          '+=': 'Jatahnya malah bertambah.',
          '=': 'Jatah jadi selalu `1`, tidak pernah habis.',
          '==': 'Hanya membandingkan, jatahnya tidak berubah.',
        }),
      ],
      trace: countTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def is_anagram(a, b):
    if {{0}}:
        return False
    hitung = {{1}}
    for huruf in a:
        hitung[huruf] = {{2}}
    for huruf in b:
        if {{3}}:
            return {{4}}
        {{5}}
    return True`, 'py'),
      blanks: [
        guardSlot(),
        slot('Siapkan catatan huruf → jumlah yang masih kosong.', '{}', {
          '[]': 'List tidak punya `get`: `AttributeError`.',
          'set()': '`set` tidak punya `get`: `AttributeError`.',
          '0': 'Angka tidak punya `get`: `AttributeError`.',
        }),
        slot('Nilai baru untuk huruf ini?', 'hitung.get(huruf, 0) + 1', {
          'hitung[huruf] + 1': 'Huruf baru belum punya catatan: `KeyError`.',
          '1': 'Huruf kembar tetap dihitung satu.',
          'hitung.get(huruf, 1) + 1': 'Huruf baru langsung tercatat `2`.',
        }),
        missingSlot(),
        slot('Jatah habis. Apa yang dikembalikan?', 'False', {
          True: 'Huruf berlebih justru membuktikan bukan anagram.',
          hitung: 'Yang keluar dict catatan, bukan `True` atau `False`.',
          huruf: 'Yang keluar hurufnya, bukan `True` atau `False`.',
        }),
        slot('Jatah masih ada. Kurangi bagaimana?', 'hitung[huruf] -= 1', {
          'hitung[huruf] += 1': 'Jatahnya malah bertambah.',
          'hitung[huruf] = 0': 'Sisa jatah untuk huruf kembar ikut hilang.',
          'del hitung[huruf]': 'Catatan dihapus, huruf kembar berikutnya ditolak.',
        }),
      ],
      trace: countTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def is_anagram(a, b):
    {{0}}:
        return False
    {{1}}
    for huruf in a:
        {{2}}
    for huruf in b:
        {{3}}:
            return False
        {{4}}
    {{5}}`, 'py'),
      blanks: [
        slot('Tolak secepatnya.', 'if len(a) != len(b)', {
          'if a != b': 'Urutan huruf anagram boleh berbeda.',
          'if len(a) < len(b)': 'Saat `a` lebih panjang, sisa hurufnya lolos.',
          'if len(a) == len(b)': 'Terbalik: yang panjangnya sama justru ditolak.',
        }),
        slot('Baris untuk menyiapkan catatan.', 'hitung = {}', {
          'hitung = []': 'List tidak punya `get`: `AttributeError`.',
          'hitung = 0': 'Satu angka tidak bisa menghitung tiap huruf.',
          'hitung = set()': '`set` tidak bisa menyimpan jumlah tiap huruf.',
        }),
        slot('Catat satu kemunculan huruf.', 'hitung[huruf] = hitung.get(huruf, 0) + 1', {
          'hitung[huruf] += 1': 'Huruf baru belum punya catatan: `KeyError`.',
          'hitung[huruf] = 1': 'Huruf kembar tetap dihitung satu.',
          'hitung[huruf] = huruf': 'Yang tersimpan hurufnya, tidak bisa dikurangi: error.',
        }),
        slot('Tolak jika huruf ini tidak punya jatah.', 'if hitung.get(huruf, 0) == 0', {
          'if hitung.get(huruf, 0) > 0': 'Terbalik: huruf yang ada jatahnya ditolak.',
          'if huruf not in hitung': 'Huruf yang jatahnya sudah `0` masih ada di dict, jadi lolos.',
          'if hitung[huruf] == 0': 'Huruf yang tidak ada di `a` membuat error `KeyError`.',
        }),
        slot('Pakai satu jatah.', 'hitung[huruf] -= 1', {
          'hitung[huruf] += 1': 'Jatahnya malah bertambah.',
          'hitung[huruf] = 0': 'Sisa jatah huruf kembar ikut hilang.',
          'del hitung[huruf]': 'Huruf kembar berikutnya jadi ditolak.',
        }),
        slot('Baris setelah semua huruf lolos.', 'return True', {
          'return False': 'Anagram yang benar ikut ditolak.',
          'return hitung': 'Yang keluar dict catatan, bukan `True` atau `False`.',
          'return a == b': 'Teks yang urutannya beda dianggap gagal.',
        }),
      ],
      trace: countTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def is_anagram(a, b):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's1',
        {
          count: 'Kali ini hitung huruf satu per satu, tetapi periksa panjangnya dulu. Mulai dengan apa?',
          sort: 'Kali ini tanpa menghitung: urutkan hurufnya, lalu bandingkan. Mulai dengan apa?',
        },
        'huruf_a',
        { for: 'Belum ada yang perlu diulang.', else: 'Belum ada `if` yang bisa dilanjutkan.' },
        sortRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { count: countTrace, sort: sortTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def is_anagram(a, b):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Urutan huruf tidak penting, yang penting jumlah tiap huruf sama persis.',
        'jika panjang beda: kembalikan False\ncatatan = dict kosong\nuntuk tiap huruf di a: tambah catatan[huruf]\nuntuk tiap huruf di b:\n  jika catatan[huruf] habis: kembalikan False\n  kurangi catatan[huruf]\nkembalikan True',
      ],
      tests: js.tiers.hard.tests.map((t) => ({ ...t, label: t.label.replace('string', 'teks') })),
      approaches: [
        { id: 'count', label: 'Hitung frekuensi', complexity: 'O(n)', pattern: countPattern },
        { id: 'sort', label: 'Urutkan dulu', complexity: 'O(n log n)', pattern: /\bsorted\s*\(|\.sort\s*\(/, note: 'Benar dan ringkas, tetapi mengurutkan lebih lambat daripada menghitung.' },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        {
          name: 'Hitung frekuensi',
          code: 'def is_anagram(a, b):\n    if len(a) != len(b):\n        return False\n    hitung = {}\n    for huruf in a:\n        hitung[huruf] = hitung.get(huruf, 0) + 1\n    for huruf in b:\n        if hitung.get(huruf, 0) == 0:\n            return False\n        hitung[huruf] -= 1\n    return True',
          expectPass: true,
        },
        { name: 'Counter', code: 'from collections import Counter\n\ndef is_anagram(a, b):\n    return Counter(a) == Counter(b)', expectPass: true },
        { name: 'Urutkan', code: 'def is_anagram(a, b):\n    return sorted(a) == sorted(b)', expectPass: true },
        {
          name: 'Demo Bug (tanpa cek panjang)',
          code: 'def is_anagram(a, b):\n    hitung = {}\n    for huruf in a:\n        hitung[huruf] = hitung.get(huruf, 0) + 1\n    for huruf in b:\n        if hitung.get(huruf, 0) == 0:\n            return False\n        hitung[huruf] -= 1\n    return True',
          expectPass: false,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def is_anagram(a, b):
    huruf_a = {{0}}(a)
    huruf_b = list(b)
    huruf_a.{{1}}()
    huruf_b.sort()
    return huruf_a {{2}} huruf_b`, 'py'),
      blanks: [
        slot('Fungsi untuk memecah teks menjadi list huruf?', 'list', {
          str: '`str(a)` tetap teks, dan teks tidak punya `sort`.',
          len: '`len(a)` hanya angka panjangnya.',
          set: '`set` tidak punya `sort`: `AttributeError`.',
        }),
        slot('Method supaya urutan huruf tidak lagi berpengaruh?', 'sort', {
          reverse: 'Membalik urutan tidak membuat susunannya seragam.',
          append: '`append` butuh satu nilai: `TypeError`.',
          clear: 'Isi list malah dikosongkan.',
        }),
        slot('Kapan keduanya anagram?', '==', {
          '!=': 'Terbalik: ini benar saat hurufnya beda.',
          '=': '`return` tidak bisa mengisi nilai: `SyntaxError`.',
          is: 'Dua list itu benda berbeda, jadi `is` selalu `False`.',
        }),
      ],
      trace: sortTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def is_anagram(a, b):
    huruf_a = {{0}}
    huruf_b = list(b)
    {{1}}
    {{2}}
    return {{3}} == {{4}}`, 'py'),
      blanks: [
        slot('Ubah `a` menjadi list huruf.', 'list(a)', {
          a: 'Teks tidak punya `sort`: `AttributeError`.',
          'len(a)': 'Itu hanya angka panjangnya.',
          'a.split()': 'Dipecah di spasi saja, satu kata tetap utuh.',
        }),
        slot('Seragamkan urutan huruf `a`.', 'huruf_a.sort()', {
          'a.sort()': 'Teks tidak punya `sort`.',
          'huruf_a.reverse()': 'Membalik bukan mengurutkan.',
          'sorted(huruf_a)': 'Hasil urutannya dibuang, `huruf_a` tidak berubah.',
        }),
        slot('Perlakukan `b` sama.', 'huruf_b.sort()', {
          'huruf_a.sort()': '`huruf_a` sudah urut, `huruf_b` masih acak.',
          'huruf_b.reverse()': 'Membalik bukan mengurutkan.',
          'b.sort()': 'Teks tidak punya `sort`.',
        }),
        slot('Apa yang mewakili `a`?', 'huruf_a', {
          a: 'Teks tidak pernah sama dengan list.',
          'len(huruf_a)': 'Angka tidak pernah sama dengan list.',
          'huruf_a.sort()': '`sort()` menghasilkan `None`, bukan list.',
        }),
        slot('Apa yang mewakili `b`?', 'huruf_b', {
          huruf_a: 'Membandingkan `a` dengan dirinya selalu `True`.',
          b: 'List tidak pernah sama dengan teks.',
          'huruf_b.sort()': '`sort()` menghasilkan `None`, bukan list.',
        }),
      ],
      trace: sortTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def is_anagram(a, b):
    {{0}}
    {{1}}
    {{2}}
    {{3}}
    {{4}}`, 'py'),
      blanks: [
        slot('Baris yang memecah `a` menjadi huruf.', 'huruf_a = list(a)', {
          'huruf_a = a': 'Teks tidak punya `sort`.',
          'huruf_a = a.split()': 'Dipecah di spasi, bukan per huruf.',
          'huruf_a = len(a)': 'Itu hanya panjangnya.',
        }),
        slot('Baris yang memecah `b` menjadi huruf.', 'huruf_b = list(b)', {
          'huruf_b = b': 'Teks tidak punya `sort`.',
          'huruf_b = list(a)': 'Itu huruf `a`, `b` tidak pernah diperiksa.',
          'huruf_b = b.split()': 'Dipecah di spasi, bukan per huruf.',
        }),
        slot('Baris yang merapikan huruf `a`.', 'huruf_a.sort()', {
          'a.sort()': 'Teks tidak punya `sort`.',
          'huruf_a.reverse()': 'Membalik bukan mengurutkan.',
          'sorted(huruf_a)': 'Hasilnya dibuang, `huruf_a` tidak berubah.',
        }),
        slot('Baris yang merapikan huruf `b`.', 'huruf_b.sort()', {
          'huruf_a.sort()': '`huruf_b` masih acak.',
          'b.sort()': 'Teks tidak punya `sort`.',
          'huruf_b.reverse()': 'Membalik bukan mengurutkan.',
        }),
        slot('Baris yang membandingkan keduanya.', 'return huruf_a == huruf_b', {
          'return huruf_a is huruf_b': 'Dua list itu benda berbeda, jadi selalu `False`.',
          'return len(huruf_a) == len(huruf_b)': 'Panjang sama belum tentu hurufnya sama.',
          'return a == b': 'Urutan huruf anagram boleh berbeda.',
        }),
      ],
      trace: sortTrace,
    }],
  },
  practice: {
    read: {
      ...js.practice.read,
      frameLines: [[2, 4], [5, 6], [5, 6], [5, 6], [7, 8, 10], [7, 8, 10, 11]],
    },
    test: [
      { ...js.practice.test[0], option: 'if len(a) < len(b)' },
      {
        tier: 'challenge',
        blank: 3,
        option: 'if huruf not in hitung',
        inputs: [
          { args: ['makan', 'kaman'], got: true, expected: true },
          { args: ['kuda', 'kura'], got: false, expected: false },
          { args: ['aab', 'abb'], got: true, expected: false },
        ],
      },
    ],
    change: [
      {
        request: "Huruf besar dan kecil sekarang dianggap sama, misalnya `a = 'Kasur'` dan `b = 'rusak'` → `True`.",
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 5,
            answer: 'for huruf in a.lower():',
            wrongHints: {
              'for huruf in a.lower:': 'Tanpa `()` itu masih method, bukan teks: `TypeError`.',
              'for huruf in a[0].lower():': 'Hanya huruf pertama `a` yang dicatat.',
            },
          },
          {
            line: 7,
            answer: 'for huruf in b.lower():',
            wrongHints: {
              'for huruf in b.lower:': 'Tanpa `()` itu masih method, bukan teks: `TypeError`.',
              'for huruf in a.lower():': 'Yang diperiksa jadi huruf `a`. Huruf `b` tidak pernah dibaca.',
            },
          },
        ],
        lineHints: {
          2: 'Mengecilkan huruf tidak mengubah panjang teks. Pemeriksaan ini masih benar.',
          4: 'Catatannya tetap kosong di awal.',
          11: 'Sampai di sini semua huruf sudah diperiksa. Besar kecilnya harus beres sebelumnya.',
        },
        alsoOk: {
          6: 'Bisa juga di sini, tapi huruf dari `b` juga harus dikecilkan di tempat lain.',
          8: 'Bisa juga di sini, tapi huruf `a` harus dicatat kecil dan pengurangan jatah ikut diubah.',
          10: 'Bisa juga di sini, tapi huruf `a` harus dicatat kecil dan pemeriksaan jatah ikut diubah.',
        },
        missed: 'Coba huruf besar di `a` saja, lalu di `b` saja. Keduanya harus `True`.',
        why: 'Kedua teks dikecilkan sebelum hurufnya dibaca, jadi `K` dan `k` masuk catatan yang sama.',
      },
      {
        request: "Teks kedua sekarang boleh memakai sebagian huruf saja, misalnya `a = 'kotak'` dan `b = 'kota'` → `True`. Jumlah tiap huruf yang dipakai tidak boleh melebihi jumlahnya di `a`.",
        tests: js.practice.change[1].tests,
        edits: [
          {
            line: 2,
            answer: 'if len(a) < len(b):',
            wrongHints: {
              'if len(a) > len(b):': '`kota` dari `kotak` tetap ditolak, karena `a` lebih panjang.',
              'if len(a) <= len(b):': 'Teks yang sama panjang, seperti `kasur` dan `rusak`, ikut ditolak.',
            },
          },
        ],
        lineHints: {
          8: 'Baris ini menolak huruf `b` yang jatahnya habis. Itu tetap dibutuhkan.',
          10: 'Tiap huruf yang dipakai tetap mengurangi jatahnya.',
          11: 'Sisa jatah huruf `a` tidak masalah, jadi `True` tetap benar.',
        },
        alsoOk: {
          3: 'Bisa juga di sini dengan `pass`, tapi `if` itu jadi tidak berguna. Lebih rapi ubah syaratnya.',
        },
        missed: "Coba `a = 'kotak'` dan `b = 'kota'`. Apakah hasilnya sudah `True`?",
        why: 'Panjang boleh beda, asalkan `b` tidak lebih panjang. Huruf yang berlebih sudah ditolak di dalam loop.',
      },
    ],
  },
  siblings: [
    {
      ...firstUnique,
      fnName: 'huruf_unik',
      starterCode: 'def huruf_unik(teks):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Hitung dulu kemunculan tiap huruf, baru cari yang jumlahnya satu.',
        'hitung = dict kosong\nuntuk tiap huruf di teks: tambah hitung[huruf]\nuntuk tiap posisi i:\n  jika hitung[teks[i]] sama dengan 1: kembalikan i\nkembalikan -1',
      ],
      tests: firstUnique.tests.map((t) => ({ ...t, label: t.label.replace('String', 'Teks') })),
      approaches: [
        { id: 'count', label: 'Hitung frekuensi', complexity: 'O(n)', pattern: countPattern },
        { id: 'index', label: 'count() / index()', complexity: 'O(n²)', pattern: /\.count\s*\(|\.index\s*\(|\.find\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Hitung frekuensi', code: 'def huruf_unik(teks):\n    hitung = {}\n    for huruf in teks:\n        hitung[huruf] = hitung.get(huruf, 0) + 1\n    for i, huruf in enumerate(teks):\n        if hitung[huruf] == 1:\n            return i\n    return -1', expectPass: true },
      ],
    },
    {
      ...ransom,
      fnName: 'bisa_disusun',
      mission: 'Kembalikan `True` jika `pesan` bisa disusun dari huruf-huruf di `koran`, tiap huruf di `koran` hanya boleh dipakai sekali.',
      starterCode: 'def bisa_disusun(pesan, koran):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Anggap `koran` sebagai stok huruf. Tiap huruf `pesan` mengurangi stok itu.',
        'stok = dict kosong\nuntuk tiap huruf di koran: tambah stok[huruf]\nuntuk tiap huruf di pesan:\n  jika stok[huruf] habis: kembalikan False\n  kurangi stok[huruf]\nkembalikan True',
      ],
      approaches: [
        { id: 'count', label: 'Hitung frekuensi', complexity: 'O(n + m)', pattern: countPattern },
        { id: 'remove', label: 'Cari lalu buang', complexity: 'O(n × m)', pattern: /\.count\s*\(|\.remove\s*\(|\.replace\s*\(/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Stok huruf', code: 'def bisa_disusun(pesan, koran):\n    stok = {}\n    for huruf in koran:\n        stok[huruf] = stok.get(huruf, 0) + 1\n    for huruf in pesan:\n        if stok.get(huruf, 0) == 0:\n            return False\n        stok[huruf] -= 1\n    return True', expectPass: true },
      ],
    },
  ],
};

export default lesson;
