import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import js from '../07-fizzbuzz';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [grade, leap] = js.siblings;

const mission =
  'Kembalikan list teks untuk 1 sampai `n`: kelipatan 3 jadi `Fizz`, kelipatan 5 jadi `Buzz`, keduanya jadi `FizzBuzz`.';

const trace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 5, i: '-', hasil: '[]' }, note: '`hasil` dimulai sebagai list kosong.' },
  { stepLabel: 'i = 1', variables: { n: 5, i: 1, hasil: "['1']" }, note: "Bukan kelipatan 3 atau 5, simpan `'1'` sebagai teks." },
  { stepLabel: 'i = 2', variables: { n: 5, i: 2, hasil: "['1', '2']" }, note: "Simpan `'2'`." },
  { stepLabel: 'i = 3', variables: { n: 5, i: 3, hasil: "['1', '2', 'Fizz']" }, note: "`3 % 3 == 0`, simpan `'Fizz'`." },
  { stepLabel: 'i = 4', variables: { n: 5, i: 4, hasil: "['1', '2', 'Fizz', '4']" }, note: "Simpan `'4'`." },
  { stepLabel: 'i = 5', variables: { n: 5, i: 5, hasil: "['1', '2', 'Fizz', '4', 'Buzz']" }, note: "`5 % 5 == 0`, simpan `'Buzz'`. Pada `i = 15`, cabang `% 15` harus dicek lebih dulu." },
];

// Variant: build the label by concatenation.
const labelTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { n: 15, i: '-', label: '-' }, note: 'Beberapa putaran penting saja yang ditampilkan.' },
  { stepLabel: 'i = 1', variables: { n: 15, i: 1, label: "''" }, note: "Kedua syarat gagal. Teks kosong dianggap `False`, jadi `or` memilih `'1'`." },
  { stepLabel: 'i = 3', variables: { n: 15, i: 3, label: "'Fizz'" }, note: "`3 % 3 == 0`, `'Fizz'` ditempel ke `label`." },
  { stepLabel: 'i = 5', variables: { n: 15, i: 5, label: "'Buzz'" }, note: "`5 % 5 == 0`, `'Buzz'` ditempel ke `label`." },
  { stepLabel: 'i = 15', variables: { n: 15, i: 15, label: "'FizzBuzz'" }, note: 'Kedua `if` jalan berurutan, tanpa perlu cek `% 15`.' },
];

// --- Pre-Hard ---

const divisible = (divisor: string, prompt: string, wrong: Record<string, string>): Link[] => [
  ['i', 'Angka yang sedang diperiksa.', { n: '`n` adalah batas, bukan angka saat ini.', hasil: '`hasil` adalah list.', range: '`range` adalah pembuat deret angka.' }],
  ['%', 'Operator sisa bagi.', { '/': '`/` memberi hasil bagi, bukan sisa.', '*': 'Perkalian tidak memberi tahu habis dibagi atau tidak.', '//': '`//` memberi hasil bagi yang dibulatkan, bukan sisa.' }],
  [divisor, prompt, wrong],
  ['==', 'Operator pembanding.', { '=': '`=` mengisi nilai, bukan membandingkan.', '!=': 'Itu mencari yang TIDAK habis dibagi.', '===': 'Python tidak punya `===`.' }],
  ['0', 'Sisa bagi yang menandakan habis dibagi.', { '1': 'Sisa `1` berarti tidak habis dibagi.', i: 'Bandingkan dengan angka sisa.', n: '`n` adalah batas, bukan sisa bagi.' }],
  ':',
];

const append = (value: Link[], ask = 'List mana yang diisi?', more: Record<string, string> = {}): Link[] => [
  ['hasil', ask, { n: '`n` hanya angka batas.', i: '`i` hanya angka saat ini.', return: '`return` langsung mengakhiri fungsi.', ...more }],
  '.',
  ['append', 'Method untuk menambah satu isi di akhir list.', { pop: '`pop` membuang isi terakhir.', push: 'Di Python namanya bukan `push`.', extend: '`extend` memecah teks jadi huruf satu per satu.' }],
  '(',
  ...value,
  ')',
  NL,
];

const endBranch = leave('Isi cabang ini sudah lengkap. Lalu?', {
  hasil: 'Satu angka cukup disimpan satu kali.',
  i: '`for` sudah menggerakkan `i`.',
  break: '`break` menghentikan loop, angka berikutnya tidak diproses.',
});

const elif = (prompt: string): Link => ['elif', prompt, {
  if: '`if` memulai pengecekan baru, satu angka bisa masuk dua kali.',
  else: 'Cabang ini masih butuh syarat.',
  while: 'Cukup dicek sekali per angka.',
}];

const steps = pyChain([
  ['hasil', 'Siapkan penampung hasil. Namanya?', { let: 'Python tidak memakai kata kunci untuk membuat variabel.', n: '`n` sudah dipakai sebagai parameter.', fizz_buzz: 'Itu nama fungsinya.' }],
  ['=', 'Beri nilai awal.', { '==': '`==` membandingkan, bukan mengisi nilai.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  ['[]', 'Nilai awal sebelum ada satu hasil pun?', { '{}': '`{}` adalah dict, tidak punya `append`.', '0': 'Hasilnya harus list.', None: '`None` tidak bisa diisi.' }],
  NL,
  ['for', 'Ulangi untuk setiap angka dari 1 sampai batas.', { if: '`if` hanya jalan sekali.', while: 'Dengan `while` kamu harus menaikkan angkanya sendiri.', return: 'Belum ada yang diserahkan.' }],
  ['i', 'Nama untuk angka yang sedang diproses.', { n: '`n` adalah batas, jangan ditimpa.', hasil: '`hasil` adalah list penampung.', let: 'Python tidak memakai `let`.' }],
  ['in', 'Ambil angkanya satu per satu dari sebuah deret.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['range', 'Pembuat deret angka.', { len: '`len` menghitung panjang.', list: '`list` membuat daftar, bukan deret angka.', n: '`n` hanya satu angka, tidak bisa diulang.' }],
  '(',
  ['1', 'Angka pertama yang diproses.', { '0': 'FizzBuzz dimulai dari `1`.', n: 'Mulai dari batas melewatkan angka lain.', i: '`i` belum punya nilai.' }],
  ',',
  ['n', 'Batas akhirnya mengikuti input.', { '15': 'Batasnya sesuai input, bukan angka tetap.', hasil: '`hasil` adalah list.', i: '`i` belum punya nilai.' }],
  ['+', '`range` berhenti sebelum batasnya. Supaya `n` ikut?', { '-': 'Deretnya malah makin pendek.', '*': 'Batasnya jadi terlalu jauh atau tetap.', '%': 'Sisa bagi tidak menggeser batas.' }],
  ['1', 'Ditambah berapa?', { '2': 'Satu angka setelah `n` ikut diproses.', '0': 'Batasnya tidak bergeser, `n` tetap terlewat.', n: 'Batasnya jadi dua kali `n`.' }],
  ')',
  ':',
  ['if', 'Mulai pengecekan, syarat paling spesifik dulu.', { while: 'Cukup dicek sekali per angka.', else: 'Belum ada `if` sebelumnya.', elif: 'Belum ada `if` sebelumnya.' }],
  ...divisible('15', 'Pembagi untuk label gabungan FizzBuzz.', { '8': 'Habis dibagi 3 dan 5 berarti kelipatan `3 × 5`.', n: 'Pembaginya angka tetap.', '3': 'Semua kelipatan 3 malah jadi `FizzBuzz`.' }),
  ...append([["'FizzBuzz'", 'Teks untuk kelipatan 3 sekaligus 5.', { "'Fizz Buzz'": 'Tanpa spasi.', "'fizzbuzz'": 'Huruf kapital harus tepat.', i: 'Yang disimpan katanya, bukan angkanya.' }]]),
  endBranch,
  elif('Cek berikutnya, hanya jika syarat pertama gagal.'),
  ...divisible('3', 'Pembagi untuk label Fizz.', { '15': 'Sudah ditangani cabang pertama.', n: 'Pembaginya angka tetap.', '5': 'Kelipatan 5 mendapat kata lain.' }),
  ...append([["'Fizz'", 'Teks untuk kelipatan ini.', { "'FizzBuzz'": 'Teks gabungan hanya untuk kelipatan 15.', "'Buzz'": '`Buzz` untuk kelipatan 5.', "'fizz'": 'Huruf kapital harus tepat.' }]]),
  endBranch,
  elif('Masih ada satu jenis kelipatan lagi.'),
  ...divisible('5', 'Pembagi untuk label Buzz.', { '15': 'Sudah ditangani cabang pertama.', n: 'Pembaginya angka tetap.', '3': 'Sudah ditangani cabang sebelumnya.' }),
  ...append([["'Buzz'", 'Teks untuk kelipatan ini.', { "'FizzBuzz'": 'Teks gabungan hanya untuk kelipatan 15.', "'Fizz'": '`Fizz` untuk kelipatan 3.', "'buzz'": 'Huruf kapital harus tepat.' }]]),
  endBranch,
  ['else', 'Tangani sisa angka yang tidak cocok syarat mana pun.', { if: 'Tidak perlu syarat lagi, ini cabang sisanya.', elif: '`elif` butuh syarat, padahal ini cabang sisanya.', return: '`return` langsung mengakhiri fungsi.' }],
  ':',
  ...append([
    ['str', 'Ubah angka menjadi teks. Pakai apa?', { int: 'Hasilnya tetap angka, padahal diminta teks.', String: 'Python tidak mengenal `String`.', list: '`list` tidak bisa memecah angka.' }],
    '(',
    ['i', 'Angka yang diubah.', { n: '`n` adalah batas, bukan angka saat ini.', hasil: 'Yang diubah angkanya.', '1': 'Semua angka biasa jadi sama.' }],
    ')',
  ]),
  leave('Cabang terakhir sudah lengkap. Lalu?', { return: 'Kalau `return` ditulis di dalam cabang ini, loop berhenti di angka biasa pertama.', hasil: 'Satu angka cukup disimpan satu kali.', else: 'Cabang sisanya sudah ada.' }),
  leave('Masih di dalam loop. Setelah semua cabang, apa lagi yang dikerjakan untuk satu angka?', { return: 'Kalau `return` ditulis di dalam loop, hanya angka pertama yang diproses.', i: '`for` sudah menggerakkan `i`.', break: '`break` menghentikan loop di angka pertama.' }),
  ['return', 'Serahkan hasil ke pemanggil.', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop.', yield: '`yield` memberi hasil satu per satu, bukan satu list.' }],
  ['hasil', 'Nilai yang diserahkan.', { i: '`i` hanya angka terakhir.', n: '`n` hanya batas.', range: '`range` hanya pembuat deret.' }],
]);

const labelIf: Link = ['label', 'Teks mana yang ditambahi?', { hasil: '`hasil` diisi sekali di akhir putaran.', i: '`i` adalah angka saat ini.', n: '`n` adalah batas.' }];
const addTo: Link = ['+=', 'Tempelkan di belakang isi yang ada.', { '==': '`==` hanya membandingkan.', '-=': 'Teks tidak bisa dikurangi.', '*=': 'Teks tidak bisa dikali dengan teks.' }];

const rangeSlot = () => slot('Deret angka dari 1 sampai `n`?', 'range(1, n + 1)', {
  'range(1, n)': '`range` berhenti sebelum batasnya, jadi `n` terlewat.',
  'range(n)': 'Mulai dari `0` dan berhenti sebelum `n`.',
  'range(n + 1)': 'Deretnya mulai dari `0`, padahal FizzBuzz mulai dari `1`.',
});
const firstSlot = () => slot('Syarat paling spesifik dicek pertama. Yang mana?', 'i % 15 == 0', {
  'i % 3 == 0': 'Semua kelipatan 3, termasuk `3` sendiri, malah jadi `FizzBuzz`.',
  'i % 8 == 0': '`3 + 5` salah, yang dibutuhkan `3 × 5`.',
  'i / 15 == 0': '`/` memberi hasil bagi, gunakan `%`.',
});
const chainSlot = () => slot('Cek berikutnya hanya jika syarat pertama gagal. Keyword?', 'elif', {
  if: '`if` terpisah membuat kelipatan 15 masuk dua kali.',
  else: '`else` tidak menerima syarat.',
  while: 'Cabang di bawahnya tidak bisa menempel pada `while`, jadi kodenya error.',
});
const restSlot = () => slot('Cabang untuk angka lainnya?', 'else', {
  elif: '`elif` butuh syarat.',
  if: '`if` butuh syarat dan memulai pengecekan baru.',
  while: '`while` butuh syarat.',
});
const labelInitSlot = () => slot('Nilai awal `label` di tiap putaran?', "''", {
  '0': 'Angka tidak bisa ditempeli teks, kodenya berhenti dengan error.',
  '[]': 'List yang ditempeli teks berisi huruf satu per satu.',
  "' '": 'Spasi ikut tertempel, dan teks berisi spasi tidak dianggap kosong.',
});
const fizzSlot = () => slot('Syarat menempelkan `Fizz`?', 'i % 3 == 0', {
  'i % 5 == 0': 'Cabang ini menempelkan `Fizz`, milik kelipatan 3.',
  'i / 3 == 0': '`/` memberi hasil bagi, gunakan `%`.',
  'i % 15 == 0': 'Kelipatan 3 biasa seperti `6` tidak mendapat `Fizz`.',
});
const secondIfSlot = () => slot('Cek `Buzz` harus tetap jalan walau `Fizz` sudah cocok. Keyword?', 'if', {
  elif: 'Untuk kelipatan 15, `Buzz` tidak pernah ditempel.',
  while: '`label` ditempeli terus tanpa henti.',
  else: '`else` tidak menerima syarat.',
});
const buzzSlot = () => slot('Syarat menempelkan `Buzz`?', 'i % 5 == 0', {
  'i % 3 == 0': 'Itu syarat `Fizz`, bukan `Buzz`.',
  'i % 15 == 0': 'Kelipatan 5 biasa seperti `10` tidak mendapat `Buzz`.',
  'i / 5 == 0': '`/` memberi hasil bagi, gunakan `%`.',
});
const listLine = () => slot('Siapkan list hasil.', 'hasil = []', {
  'hasil = {}': '`{}` adalah dict, tidak punya `append`.',
  "hasil = ''": 'Hasilnya harus list, bukan teks.',
  'hasil = [n]': 'List jadi sudah berisi `n` sejak awal.',
});

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'fizzbuzz',
  fnName: 'fizz_buzz',
  langNotes: [
    '`range(1, n)` di Python berhenti sebelum `n`. Karena itu ditulis `range(1, n + 1)`.',
    "Di JavaScript `'' + 1` menjadi `'1'`. Di Python teks tidak bisa ditambah angka, jadi angkanya diubah dulu dengan `str(1)`.",
    'Di Python perbandingan cukup `==`. Tidak ada `===`.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def fizz_buzz(n):
    hasil = []
    for i in range({{0}}, n + 1):
        if i % {{1}} == 0:
            hasil.append('FizzBuzz')
        elif i % 3 == 0:
            hasil.append('Fizz')
        elif i % 5 == 0:
            hasil.append('Buzz')
        else:
            hasil.append(str({{2}}))
    return hasil`, 'py'),
      blanks: [
        slot('Angka pertama yang diproses?', '1', {
          '0': 'FizzBuzz dimulai dari `1`, bukan `0`.',
          '2': 'Angka `1` akan terlewat.',
        }),
        slot('Satu pembagi untuk mengecek kelipatan 3 sekaligus 5?', '15', {
          '8': '`3 + 5` salah, yang dibutuhkan `3 × 5`.',
          '3': 'Itu baru syarat `Fizz`.',
        }),
        slot('Apa yang diubah menjadi teks?', 'i', {
          n: '`n` adalah batas, semua angka biasa jadi sama dengan `n`.',
          hasil: 'Yang disimpan angka saat ini, bukan listnya.',
        }),
      ],
      trace,
    },
    medium: {
      mission,
      lines: codeLines(`def fizz_buzz(n):
    hasil = []
    for i in {{0}}:
        if {{1}}:
            hasil.append('FizzBuzz')
        {{2}} i % 3 == 0:
            hasil.append('Fizz')
        elif i % 5 == 0:
            hasil.append({{3}})
        else:
            hasil.append({{4}})
    return hasil`, 'py'),
      blanks: [
        rangeSlot(),
        firstSlot(),
        chainSlot(),
        slot('Teks untuk kelipatan 5?', "'Buzz'", {
          "'Fizz'": '`Fizz` untuk kelipatan 3.',
          "'FizzBuzz'": 'Hanya untuk kelipatan 15.',
          "'buzz'": 'Huruf kapital harus tepat.',
        }),
        slot('Hasil harus berupa teks. Apa yang disimpan?', 'str(i)', {
          i: 'Itu menyimpan angka, padahal diminta teks.',
          'str(n)': '`n` adalah batas, bukan angka saat ini.',
          "'i'": "`'i'` adalah huruf i, bukan angka saat ini.",
        }),
      ],
      trace,
    },
    advanced: {
      mission,
      lines: codeLines(`def fizz_buzz(n):
    hasil = {{0}}
    for i in {{1}}:
        if {{2}}:
            hasil.{{3}}('FizzBuzz')
        {{4}} i % 3 == 0:
            hasil.append('Fizz')
        elif i % 5 == 0:
            hasil.append('Buzz')
        {{5}}:
            {{6}}
    return hasil`, 'py'),
      blanks: [
        slot('Nilai awal `hasil`?', '[]', {
          '{}': '`{}` adalah dict, tidak punya `append`.',
          "''": 'Hasilnya harus list, bukan teks.',
          '[n]': 'List jadi sudah berisi `n` sejak awal.',
        }),
        rangeSlot(),
        firstSlot(),
        slot('Method untuk menambah satu isi di akhir list?', 'append', {
          push: 'List di Python tidak punya `push`.',
          extend: '`extend` memecah teks jadi huruf satu per satu.',
          pop: '`pop` membuang isi, bukan menambah.',
        }),
        chainSlot(),
        restSlot(),
        slot('Simpan angka sebagai teks.', 'hasil.append(str(i))', {
          'hasil.append(i)': 'Itu menyimpan angka, padahal diminta teks.',
          'return str(i)': '`return` langsung mengakhiri fungsi, sisa angka tidak diproses.',
          'hasil = str(i)': 'List hasilnya tertimpa sebuah teks.',
        }),
      ],
      trace,
    },
    challenge: {
      mission,
      lines: codeLines(`def fizz_buzz(n):
    {{0}}
    {{1}}:
        {{2}}:
            hasil.append('FizzBuzz')
        {{3}}:
            hasil.append('Fizz')
        {{4}}:
            hasil.append('Buzz')
        else:
            {{5}}
    return hasil`, 'py'),
      blanks: [
        listLine(),
        slot('Ulangi untuk angka 1 sampai `n`.', 'for i in range(1, n + 1)', {
          'for i in range(1, n)': '`range` berhenti sebelum batasnya, jadi `n` terlewat.',
          'for i in range(n + 1)': 'Deretnya mulai dari `0`, padahal FizzBuzz mulai dari `1`.',
          'for i in n': '`n` hanya satu angka, tidak bisa diulang.',
        }),
        slot('Syarat untuk `FizzBuzz`?', 'if i % 15 == 0', {
          'if i % 3 == 0': 'Semua kelipatan 3, termasuk `3` sendiri, malah jadi `FizzBuzz`.',
          'if i % 8 == 0': '`3 + 5` salah, yang dibutuhkan `3 × 5`.',
          'if n % 15 == 0': '`n` adalah batas, yang diperiksa harus `i`.',
        }),
        slot('Syarat untuk `Fizz`?', 'elif i % 3 == 0', {
          'else i % 3 == 0': '`else` tidak menerima syarat.',
          'elif i % 5 == 0': 'Cabang ini menyimpan `Fizz`, milik kelipatan 3.',
          'elif i / 3 == 0': '`/` memberi hasil bagi, gunakan `%`.',
        }),
        slot('Syarat untuk `Buzz`?', 'elif i % 5 == 0', {
          'elif i % 3 == 0': 'Kelipatan 3 sudah ditangani cabang sebelumnya.',
          'elif i / 5 == 0': '`/` memberi hasil bagi, gunakan `%`.',
          'elif n % 5 == 0': '`n` adalah batas, yang diperiksa harus `i`.',
        }),
        slot('Simpan angka biasa.', 'hasil.append(str(i))', {
          'hasil.append(i)': 'Itu menyimpan angka, padahal diminta teks.',
          'return str(i)': '`return` langsung mengakhiri fungsi, sisa angka tidak diproses.',
          "hasil.append('i')": "`'i'` adalah huruf i, bukan angka saat ini.",
        }),
      ],
      trace,
    },
    prehard: {
      lang: 'py',
      mission: 'Kosong total! Susun `fizz_buzz(n)` token demi token.',
      headerLine: 'def fizz_buzz(n):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's16',
        {
          cabang: 'Kali ini satu cabang untuk tiap jenis angka, yang paling khusus dulu. Baris pertama di dalam loop?',
          sambung: 'Kali ini teksnya dirakit sedikit demi sedikit. Baris pertama di dalam loop?',
        },
        'label',
        { while: 'Di sini tidak perlu pengulangan lagi.', else: 'Belum ada `if` sebelumnya.' },
        [
          ['=', 'Siapkan teks yang akan dirakit untuk angka ini.', { '==': '`==` membandingkan.', '+=': 'Variabel baru belum punya nilai.', in: '`in` memeriksa isi.' }],
          ["''", 'Teksnya belum berisi apa pun. Nilai awalnya?', { "' '": 'Spasi ikut tertempel di hasil.', '0': 'Angka tidak bisa ditempeli teks.', None: '`None` tidak bisa ditempeli teks.' }],
          NL,
          ['if', 'Periksa kelipatan pertama.', { for: 'Tidak perlu loop lagi.', return: 'Belum ada yang diserahkan.', else: 'Belum ada `if` sebelumnya.' }],
          ...divisible('3', 'Kelipatan yang namanya ditempel paling depan?', { '5': 'Nama untuk kelipatan 5 ada di bagian belakang.', '15': 'Kelipatan 3 biasa seperti `6` jadi terlewat.', n: 'Pembaginya angka tetap.' }),
          labelIf,
          addTo,
          ["'Fizz'", 'Teks untuk kelipatan ini.', { "'Buzz'": '`Buzz` untuk kelipatan 5.', "'FizzBuzz'": 'Teks gabungan terbentuk sendiri dari dua potongan.', "'fizz'": 'Huruf kapital harus tepat.' }],
          NL,
          leave('Potongan pertama sudah ditempel. Lalu?', { if: 'Kalau ditulis di dalam blok ini, kelipatan 5 seperti `10` tidak pernah diperiksa.', label: 'Potongannya cukup ditempel satu kali.', hasil: 'Teksnya belum selesai dirakit.' }),
          ['if', 'Kelipatan kedua diperiksa sendiri, tidak bergantung pada yang pertama.', { elif: 'Angka seperti `15` hanya dapat satu potongan.', else: 'Angka seperti `15` hanya dapat satu potongan.', while: 'Teksnya ditempeli terus tanpa henti.' }],
          ...divisible('5', 'Kelipatan yang kedua?', { '3': 'Kelipatan 3 sudah diperiksa.', '15': 'Kelipatan 5 biasa seperti `10` jadi terlewat.', n: 'Pembaginya angka tetap.' }),
          labelIf,
          addTo,
          ["'Buzz'", 'Teks untuk kelipatan ini.', { "'Fizz'": '`Fizz` untuk kelipatan 3.', "'FizzBuzz'": 'Teks gabungan terbentuk sendiri dari dua potongan.', "'buzz'": 'Huruf kapital harus tepat.' }],
          NL,
          leave('Potongan kedua sudah ditempel. Lalu?', { hasil: 'Kalau disimpan di dalam blok ini, hanya kelipatan 5 yang tersimpan.', label: 'Potongannya cukup ditempel satu kali.', return: '`return` langsung mengakhiri fungsi.' }),
          ...append([
            ['label', 'Apa yang dicoba disimpan lebih dulu?', { hasil: 'List tidak dimasukkan ke dirinya sendiri.', i: 'Yang tersimpan jadi angka untuk semua putaran.', n: '`n` hanya angka batas.' }],
            ['or', 'Kalau teksnya masih kosong, pakai cadangan. Operatornya?', { and: 'Teks kosong tetap tersimpan kosong.', '+': 'Angkanya ikut menempel di belakang `Fizz`.', '||': 'Python tidak mengenal `||`.' }],
            ['str', 'Cadangannya angka yang diubah menjadi teks. Pakai apa?', { int: 'Hasilnya tetap angka, padahal diminta teks.', String: 'Python tidak mengenal `String`.', hasil: '`hasil` bukan fungsi.' }],
            '(',
            ['i', 'Angka yang diubah.', { n: '`n` adalah batas, bukan angka saat ini.', label: '`label` sedang kosong di sini.', hasil: 'Yang diubah angkanya.' }],
            ')',
          ], 'Putaran ini selesai dihitung. List mana yang diisi?', { n: '`n` hanya angka batas.' }),
          leave('Angka ini sudah tersimpan. Apa lagi yang dikerjakan di dalam loop?', { return: 'Kalau `return` ditulis di dalam loop, hanya angka pertama yang diproses.', label: 'Teksnya sudah disimpan.', i: '`for` sudah menggerakkan `i`.' }),
          ['return', 'Serahkan hasil ke pemanggil.', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop.', yield: '`yield` memberi hasil satu per satu, bukan satu list.' }],
          ['hasil', 'Nilai yang diserahkan.', { i: '`i` hanya angka terakhir.', n: '`n` hanya batas.', label: '`label` hanya teks untuk angka terakhir.' }],
        ],
        pyChain,
      ),
      pool: ['class', 'import', 'pass', 'with', 'lambda', 'del', '=>', '&&', 'size'],
      traceByBranch: { cabang: trace, sambung: labelTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission: 'Tulis `fizz_buzz(n)`: kembalikan list teks untuk 1..n. Kelipatan 3 jadi `Fizz`, kelipatan 5 jadi `Buzz`, kelipatan keduanya `FizzBuzz`, selain itu angkanya. Jika `n = 0`, kembalikan `[]`.',
      starterCode: 'def fizz_buzz(n):\n    # Tulis algoritma versimu sendiri di sini\n    pass\n',
      approaches: [
        { id: 'concat', label: 'Gabung teks', complexity: 'O(n)', pattern: /\+=\s*['"](Fizz|Buzz)|['"]Fizz['"]\s*\*/ },
        { id: 'comprehension', label: 'List comprehension', complexity: 'O(n)', pattern: /\[[^\]]*\bfor\b[^\]]*\]/ },
        { id: 'elif', label: 'if / elif', complexity: 'O(n)', pattern: /\belif\b/ },
        { id: 'for', label: 'for loop', complexity: 'O(n)', pattern: /\bfor\b/ },
        { id: 'while', label: 'while loop', complexity: 'O(n)', pattern: /\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'if/elif', code: "def fizz_buzz(n):\n    hasil = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            hasil.append('FizzBuzz')\n        elif i % 3 == 0:\n            hasil.append('Fizz')\n        elif i % 5 == 0:\n            hasil.append('Buzz')\n        else:\n            hasil.append(str(i))\n    return hasil", expectPass: true },
        { name: 'Gabung teks', code: "def fizz_buzz(n):\n    hasil = []\n    for i in range(1, n + 1):\n        label = ''\n        if i % 3 == 0:\n            label += 'Fizz'\n        if i % 5 == 0:\n            label += 'Buzz'\n        hasil.append(label or str(i))\n    return hasil", expectPass: true },
        { name: 'List comprehension', code: "def fizz_buzz(n):\n    return ['Fizz' * (i % 3 == 0) + 'Buzz' * (i % 5 == 0) or str(i) for i in range(1, n + 1)]", expectPass: true },
        { name: 'Demo Bug (range kurang satu)', code: "def fizz_buzz(n):\n    hasil = []\n    for i in range(1, n):\n        if i % 15 == 0:\n            hasil.append('FizzBuzz')\n        elif i % 3 == 0:\n            hasil.append('Fizz')\n        elif i % 5 == 0:\n            hasil.append('Buzz')\n        else:\n            hasil.append(str(i))\n    return hasil", expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission: 'Lengkapi `fizz_buzz(n)` (list teks untuk 1..n) dengan variabel `label`. Kelipatan 3 ditempeli `Fizz`, kelipatan 5 ditempeli `Buzz`; kalau `label` kosong, simpan angkanya sebagai teks.',
      lines: codeLines(`def fizz_buzz(n):
    hasil = []
    for i in {{0}}:
        label = {{1}}
        if {{2}}:
            label += 'Fizz'
        {{3}} i % 5 == 0:
            label += 'Buzz'
        hasil.append({{4}})
    return hasil`, 'py'),
      blanks: [
        rangeSlot(),
        labelInitSlot(),
        fizzSlot(),
        secondIfSlot(),
        slot('`label` kosong harus diganti angka sebagai teks. Apa yang disimpan?', 'label or str(i)', {
          'label and str(i)': '`and` terbalik: `label` kosong tetap tersimpan kosong.',
          'label + str(i)': "Hasilnya jadi gabungan seperti `'Fizz3'`.",
          'str(i) or label': '`str(i)` tidak pernah kosong, jadi label tidak pernah dipakai.',
        }),
      ],
      trace: labelTrace,
    }],
    advanced: [{
      mission: 'Susun `fizz_buzz(n)` (list teks untuk 1..n) dengan variabel `label`. Kelipatan 3 ditempeli `Fizz`, kelipatan 5 ditempeli `Buzz`; kalau `label` kosong, simpan angkanya sebagai teks.',
      lines: codeLines(`def fizz_buzz(n):
    hasil = []
    for i in {{0}}:
        label = {{1}}
        if {{2}}:
            {{3}}
        {{4}} {{5}}:
            label += 'Buzz'
        {{6}}
    return hasil`, 'py'),
      blanks: [
        rangeSlot(),
        labelInitSlot(),
        fizzSlot(),
        slot('Tambahkan `Fizz` ke `label`.', "label += 'Fizz'", {
          "label -= 'Fizz'": 'Teks tidak bisa dikurangi, kodenya berhenti dengan error.',
          "hasil.append('Fizz')": 'Kelipatan 3 menambah dua isi: `Fizz` lalu angkanya.',
          "label == 'Fizz'": '`==` hanya membandingkan, `label` tidak berubah.',
        }),
        secondIfSlot(),
        buzzSlot(),
        slot('Simpan label, atau angkanya jika label kosong.', 'hasil.append(label or str(i))', {
          'hasil.append(label)': 'Angka biasa tersimpan sebagai teks kosong.',
          'hasil.append(label or i)': 'Itu menyimpan angka, padahal diminta teks.',
          'hasil.append(label and str(i))': '`and` terbalik: `label` kosong tetap tersimpan kosong.',
        }),
      ],
      trace: labelTrace,
    }],
    challenge: [{
      mission: 'Susun `fizz_buzz(n)` (list teks untuk 1..n) baris demi baris. Kelipatan 3 ditempeli `Fizz`, kelipatan 5 ditempeli `Buzz`; kalau `label` kosong, simpan angkanya sebagai teks.',
      lines: codeLines(`def fizz_buzz(n):
    {{0}}
    for i in range(1, n + 1):
        {{1}}
        {{2}}:
            label += 'Fizz'
        {{3}}:
            label += 'Buzz'
        {{4}}
    return hasil`, 'py'),
      blanks: [
        listLine(),
        slot('Siapkan label kosong yang bisa ditempeli.', "label = ''", {
          'label = 0': 'Angka tidak bisa ditempeli teks.',
          'label = None': '`None` tidak bisa ditempeli teks.',
          'label = str(i)': "Angkanya ikut tersimpan, seperti `'3Fizz'`.",
        }),
        slot('Syarat menempelkan `Fizz`?', 'if i % 3 == 0', {
          'if i % 5 == 0': 'Cabang ini menempelkan `Fizz`, milik kelipatan 3.',
          'if i / 3 == 0': '`/` memberi hasil bagi, gunakan `%`.',
          'if n % 3 == 0': '`n` adalah batas, yang diperiksa harus `i`.',
        }),
        slot('Cek `Buzz` secara terpisah dari `Fizz`.', 'if i % 5 == 0', {
          'elif i % 5 == 0': 'Untuk kelipatan 15, `Buzz` tidak pernah ditempel.',
          'if i % 3 == 0': 'Itu syarat `Fizz`, bukan `Buzz`.',
          'if n % 5 == 0': '`n` adalah batas, yang diperiksa harus `i`.',
        }),
        slot('Simpan label, atau angkanya jika label kosong.', 'hasil.append(label or str(i))', {
          'hasil.append(label)': 'Angka biasa tersimpan sebagai teks kosong.',
          'hasil.append(label or i)': 'Itu menyimpan angka, padahal diminta teks.',
          'hasil.append(label and str(i))': '`and` terbalik: `label` kosong tetap tersimpan kosong.',
        }),
      ],
      trace: labelTrace,
    }],
  },
  practice: {
    read: {
      args: [5],
      predict: js.practice.read.predict,
      purpose: js.practice.read.purpose,
      frameLines: [[2], [3, 4, 6, 8, 10, 11], [3, 4, 6, 8, 10, 11], [3, 4, 6, 7], [3, 4, 6, 8, 10, 11], [3, 4, 6, 8, 9, 12]],
    },
    test: [
      { ...js.practice.test[0], blank: 2, option: 'if i % 3 == 0' },
      { ...js.practice.test[1], blank: 4, option: 'elif i / 5 == 0' },
    ],
    change: [
      {
        request: '`Buzz` sekarang untuk kelipatan 4, bukan 5. `FizzBuzz` tetap untuk angka yang dapat `Fizz` dan `Buzz` sekaligus.',
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 4,
            answer: 'if i % 12 == 0:',
            wrongHints: {
              'if i % 7 == 0:': '7 itu 3 + 4. Cari angka yang habis dibagi 3 dan juga 4.',
              'if i % 4 == 0:': 'Semua kelipatan 4, termasuk 4 sendiri, jadi `FizzBuzz`.',
            },
          },
          {
            line: 8,
            answer: 'elif i % 4 == 0:',
            wrongHints: {
              'elif i % 12 == 0:': 'Angka 12 itu untuk `FizzBuzz`. `Buzz` saja cukup kelipatan 4.',
              'elif i / 4 == 0:': '`/` memberi hasil bagi, bukan sisa bagi.',
            },
          },
        ],
        lineHints: {
          5: 'Kata yang disimpan tetap `FizzBuzz`. Yang berubah: angka mana yang mendapatkannya.',
          6: 'Aturan `Fizz` tidak berubah, tetap kelipatan 3.',
          9: 'Kata yang disimpan tetap `Buzz`. Cari baris yang menentukan kapan `Buzz` dipakai.',
        },
        missed: 'Coba hitung angka 4 dan 12. Apakah keduanya sudah mendapat kata yang benar?',
        why: 'Ada dua tempat: syarat `Buzz`, dan angka gabungannya, yang sekarang 3 × 4 = 12.',
      },
      {
        request: 'Kalau inputnya `0`, hasilnya harus list kosong.',
        tests: js.practice.change[1].tests,
        edits: [],
        lineHints: {
          2: 'List ini memang mulai kosong. Kalau perulangan tidak jalan, ia tetap kosong.',
          3: 'Untuk `0`, `range(1, 1)` tidak berisi angka apa pun. Perulangannya sudah tidak jalan.',
          12: 'List itu sudah benar untuk dikembalikan, kosong maupun berisi.',
        },
        why: 'Tidak ada yang perlu diganti. Untuk `0`, `range(1, 1)` tidak berisi angka, jadi yang keluar list kosong.',
      },
    ],
  },
  siblings: [
    {
      ...grade,
      fnName: 'nilai_huruf',
      starterCode: 'def nilai_huruf(nilai):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [{ id: 'if', label: 'Rantai kondisi', complexity: 'O(1)', pattern: /\bif\b/ }],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'if berurutan', code: "def nilai_huruf(nilai):\n    if nilai >= 85:\n        return 'A'\n    if nilai >= 70:\n        return 'B'\n    if nilai >= 55:\n        return 'C'\n    if nilai >= 40:\n        return 'D'\n    return 'E'", expectPass: true },
      ],
    },
    {
      ...leap,
      fnName: 'kabisat',
      mission: 'Kembalikan `True` jika `tahun` kabisat: habis dibagi 4, kecuali kelipatan 100 yang tidak habis dibagi 400.',
      starterCode: 'def kabisat(tahun):\n    # tulis kodemu di sini\n    pass\n',
      hints: [leap.hints[0], 'jika habis dibagi 400: True\njika habis dibagi 100: False\nkembalikan apakah habis dibagi 4'],
      approaches: [
        { id: 'if', label: 'Rantai kondisi', complexity: 'O(1)', pattern: /\bif\b/ },
        { id: 'boolean', label: 'Satu ekspresi boolean', complexity: 'O(1)', pattern: /\band\b|\bor\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Urutan kondisi', code: 'def kabisat(tahun):\n    if tahun % 400 == 0:\n        return True\n    if tahun % 100 == 0:\n        return False\n    return tahun % 4 == 0', expectPass: true },
        { name: 'Satu ekspresi', code: 'def kabisat(tahun):\n    return tahun % 4 == 0 and (tahun % 100 != 0 or tahun % 400 == 0)', expectPass: true },
      ],
    },
  ],
};

export default lesson;
