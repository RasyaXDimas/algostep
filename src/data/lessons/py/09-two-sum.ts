import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../09-two-sum';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem, tests and run-throughs as in JavaScript; the code is written the way Python programmers write it.
const [twins, apart] = js.siblings;

const mission =
  'Cari dua angka di `arr` yang jumlahnya `target`, lalu kembalikan posisi keduanya, yang kiri lebih dulu. Paling banyak ada satu pasangan yang cocok. Jika tidak ada, kembalikan `[]`.';

// The notes say "posisi" where JavaScript says "indeks".
const mapTrace = js.tiers.easy.trace.map((frame) => ({ ...frame, note: frame.note.replace('indeks', 'posisi') }));
const pairTrace = js.altTiers.medium[0].trace;

const guided = (code: string, trace: GuidedStage['trace'], blanks: GuidedStage['blanks']): GuidedStage => ({ mission, lines: codeLines(code, 'py'), blanks, trace });

// --- Slots ---

const needSlot = () => slot('Angka apa yang melengkapi `x`?', 'target - x', {
  'target + x': 'Penjumlahan menjauh dari target. Yang dicari sisanya.',
  'x - target': 'Terbalik: tandanya berlawanan dengan yang dicari.',
  'target - i': '`i` itu posisi. Yang dikurangkan harus angkanya.',
});
const seenSlot = () => slot('Kapan pasangannya sudah pernah lewat?', 'butuh in posisi', {
  'x in posisi': 'Itu mencari angka yang sama, bukan pasangannya.',
  'butuh not in posisi': 'Terbalik: benar saat pasangan belum ada, lalu `KeyError`.',
  'posisi.get(butuh)': 'Pasangan di posisi `0` dianggap tidak ada.',
});

// --- Pre-Hard ---

const assign: Link = ['=', 'Isi nilainya dengan?', { '==': '`==` hanya membandingkan.', '+=': 'Nama ini belum punya nilai, jadi error.', ':': 'Nilai diisi dengan tanda sama dengan.' }];

const giveUp: Link[] = [
  ['return', 'Semua sudah diperiksa dan tidak ada yang cocok. Lalu?', { print: '`print[]` bukan cara memanggil `print`: kodenya error.', break: 'Sudah di luar perulangan, jadi error.', if: 'Tidak ada lagi yang perlu diperiksa.' }],
  ['[]', 'Hasil kalau tidak ada pasangan?', { '-1': 'Yang diminta list kosong, bukan angka.', arr: 'Itu masukannya.', None: 'Yang diminta list kosong, bukan `None`.' }],
];

const mapSteps = pyChain([
  ['posisi', 'Siapkan catatan angka yang sudah lewat. Namanya?', { arr: '`arr` sudah dipakai parameter.', return: '`return` bukan nama variabel.' }],
  assign,
  ['{}', 'Catatan angka → posisi yang masih kosong?', { '[]': 'List tidak bisa diisi lewat kunci angka sembarang.', 'set()': '`set` tidak bisa menyimpan posisi.', '0': 'Angka tidak bisa menyimpan catatan.' }],
  NL,
  ['for', 'Semua angka harus diperiksa. Mulai dengan?', { if: '`if` tidak bisa dipakai dengan `in` untuk mengulang.', while: '`while` butuh syarat, bukan daftar yang ditelusuri.', return: 'Belum ada yang diperiksa.' }],
  ['i', 'Tiap putaran butuh posisi dan angkanya. Nama pertama untuk posisi:', { x: '`x` untuk angkanya. Posisi butuh nama sendiri.', arr: 'Itu list yang ditelusuri.', posisi: 'Catatanmu akan tertimpa angka.' }],
  ',',
  ['x', 'Nama kedua, untuk angkanya:', { i: 'Posisinya tertimpa angka.', arr: 'List aslinya tertimpa satu angka.', butuh: 'Nama itu untuk pasangan yang dicari.' }],
  ['in', 'Ambil dari mana?', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['enumerate', 'Yang memberi posisi sekaligus angkanya?', { range: '`range` butuh angka, bukan list.', len: '`len` memberi satu angka, tidak bisa ditelusuri.', zip: '`zip(arr)` hanya memberi satu nilai, jadi error.' }],
  '(',
  ['arr', 'Yang ditelusuri?', { posisi: 'Catatannya masih kosong, tidak ada yang diperiksa.', target: 'Satu angka tidak bisa ditelusuri.', i: '`i` belum ada isinya.' }],
  ')',
  ':',
  ['butuh', 'Hitung dulu pasangan angka ini. Namanya?', { [OUT]: 'Perulangan ini belum punya isi.', x: 'Angka yang sedang diperiksa tertimpa.', target: '`target` tertimpa, hitungan berikutnya salah.' }],
  assign,
  ['target', 'Mulai menghitung dari?', { x: '`x` dikurangi sesuatu tidak memberi pasangannya.', i: '`i` itu posisi.', arr: 'List tidak bisa dikurangi.' }],
  ['-', 'Pasangan = `target` … angka sekarang.', { '+': 'Yang dicari sisanya, bukan jumlahnya.', '*': 'Tidak ada perkalian di sini.', '//': 'Tidak ada pembagian di sini.' }],
  ['x', 'Dikurangi apa?', { i: '`i` itu posisi, bukan angkanya.', arr: 'Angka tidak bisa dikurangi list.', posisi: 'Angka tidak bisa dikurangi dict.' }],
  NL,
  ['if', 'Periksa sekali apakah pasangannya sudah lewat.', { [OUT]: 'Pasangannya belum diperiksa.', for: '`for` mengulang, padahal cukup diperiksa sekali.', return: 'Belum tentu ketemu.' }],
  ['butuh', 'Yang dicari di catatan?', { x: 'Itu mencari angka yang sama.', i: 'Kunci catatan itu angka, bukan posisi.', target: '`target` itu jumlahnya.' }],
  ['in', 'Ada di catatan?', { '==': 'Angka tidak pernah sama dengan sebuah dict.', 'not in': 'Terbalik: masuk saat pasangan belum ada.', '=': '`=` mengisi nilai, di syarat jadi error.' }],
  ['posisi', 'Dicari di mana?', { arr: '`arr` juga berisi angka yang belum dicatat, jadi membaca posisinya bisa `KeyError`.', target: 'Satu angka tidak bisa dicari isinya.', i: '`i` satu angka, tidak bisa dicari isinya.' }],
  ':',
  ['return', 'Ketemu. Selesaikan fungsi dengan?', { [OUT]: 'Cabang ini belum punya isi.', print: '`print` butuh `(...)`. Ditulis begini, kodenya error.', break: '`break` tidak bisa membawa hasil, jadi kodenya error.' }],
  '[',
  ['posisi', 'Posisi yang kiri tersimpan di?', { arr: '`arr[butuh]` memberi angka lain atau error, bukan posisinya.', butuh: '`butuh` itu satu angka, tidak bisa diberi `[...]`.', i: 'Itu posisi yang kanan.' }],
  '[',
  ['butuh', 'Kunci yang dibaca?', { x: 'Angka ini biasanya belum tercatat: `KeyError`.', i: 'Kunci catatan itu angka, bukan posisi.', target: '`target` itu jumlahnya, bukan salah satu angka.' }],
  ']',
  ',',
  ['i', 'Posisi yang kanan?', { x: 'Itu angkanya, bukan posisinya.', butuh: 'Itu angka, bukan posisinya.', target: 'Itu jumlahnya.' }],
  ']',
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { else: '`else` harus sejajar dengan `if`, bukan di dalamnya.', posisi: 'Letaknya setelah `return`, jadi tidak pernah jalan.', return: 'Baris setelah `return` tidak pernah jalan.' }),
  ['posisi', 'Belum ketemu. Catat angka ini di?', { [OUT]: 'Angka ini belum dicatat.', arr: 'List aslinya berubah, pencarian jadi salah.', return: 'Fungsi keluar sebelum angka lain diperiksa.' }],
  '[',
  ['x', 'Kuncinya?', { i: 'Nanti yang dicari angkanya, bukan posisinya.', butuh: 'Yang tercatat pasangannya, bukan angka ini.', target: 'Itu jumlahnya.' }],
  ']',
  assign,
  ['i', 'Yang disimpan untuk angka ini?', { x: 'Yang diminta nanti posisinya, bukan angkanya.', butuh: 'Itu angka, bukan posisi.', target: 'Itu jumlahnya.' }],
  NL,
  leave('Satu angka sudah selesai diurus. Lalu?', { return: 'Kalau di dalam perulangan, fungsi berhenti di angka pertama.', break: '`break` menghentikan pencarian di angka pertama.', else: 'Tidak ada `if` yang sejajar di sini.' }),
  ...giveUp,
]);

const loopWords = { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' };
const rangeWords = { len: '`len(...)` memberi satu angka, tidak bisa ditelusuri.', arr: '`arr` bukan fungsi, jadi error.', enumerate: '`enumerate` butuh sesuatu yang bisa ditelusuri, bukan angka.' };

const pairRest: Link[] = [
  ['i', 'Nama untuk posisi angka kiri:', { arr: 'Itu list-nya.', target: 'Jumlah yang dicari tertimpa posisi.', len: '`len` jadi nama biasa, sehingga `len(arr)` error.' }],
  ['in', 'Ambil posisinya satu per satu.', loopWords],
  ['range', 'Pembuat deret angka posisi?', rangeWords],
  '(',
  ['len', 'Banyak posisinya dihitung dengan?', { arr: '`arr` bukan fungsi, jadi error.', range: '`range(arr)` error: butuh angka.', sum: 'Batasnya jadi jumlah isi, bukan banyaknya.' }],
  '(',
  ['arr', 'Banyaknya isi dari apa?', { target: 'Satu angka tidak punya panjang.', i: '`i` belum ada isinya.', j: '`j` belum ada isinya.' }],
  ')',
  ')',
  ':',
  ['for', 'Untuk tiap angka kiri, telusuri angka di kanannya.', { [OUT]: 'Perulangan luar belum punya isi.', if: '`if` tidak bisa dipakai dengan `in` untuk mengulang.', return: 'Belum ada pasangan yang diperiksa.' }],
  ['j', 'Nama untuk posisi angka kanan:', { i: '`i` tertimpa, angka kirinya hilang.', arr: 'Itu list-nya.', target: 'Jumlah yang dicari tertimpa posisi.' }],
  ['in', 'Ambil posisinya satu per satu.', loopWords],
  ['range', 'Pembuat deret angka posisi?', rangeWords],
  '(',
  ['i', 'Mulai setelah angka kiri. Dihitung dari?', { j: '`j` belum ada isinya, jadi error.', len: '`len` itu fungsi, tidak bisa ditambah angka: error.', arr: 'List tidak bisa ditambah angka.' }],
  ['+', 'Lalu?', { '-': 'Mundur, jadi posisi sebelum `i` ikut diperiksa.', '*': '`i * 1` sama dengan `i`: angka bertemu dirinya sendiri.', ',': '`range(i, 1, ...)` jadi awal dan akhir yang salah.' }],
  ['1', 'Ditambah berapa?', { '0': 'Angka dipasangkan dengan dirinya sendiri.', '2': 'Angka tepat di sebelahnya terlewat.', i: 'Mulai dari dua kali `i`, jadi ada posisi yang terlewat.' }],
  ',',
  ['len', 'Banyak posisinya dihitung dengan?', { arr: '`arr` bukan fungsi, jadi error.', range: '`range(arr)` error: butuh angka.', sum: 'Batasnya jadi jumlah isi, bukan banyaknya.' }],
  '(',
  ['arr', 'Banyaknya isi dari apa?', { target: 'Satu angka tidak punya panjang.', i: '`i` satu angka, tidak punya panjang.', j: '`j` belum ada isinya.' }],
  ')',
  ')',
  ':',
  ['if', 'Periksa pasangan ini.', { [OUT]: 'Perulangan dalam belum punya isi.', for: 'Dua perulangan sudah cukup.', return: 'Belum tentu cocok.' }],
  ['arr', 'Mulai dari angka kiri. Diambil dari?', { i: 'Itu posisi, tidak bisa diberi `[...]`.', target: 'Satu angka tidak bisa diberi `[...]`.', j: 'Itu posisi, tidak bisa diberi `[...]`.' }],
  '[',
  ['i', 'Posisi angka kiri?', { j: 'Itu dua kali angka kanan.', '0': 'Angka kirinya selalu yang pertama.', target: '`target` bukan posisi.' }],
  ']',
  ['+', 'Digabung dengan angka kanan.', { '-': 'Yang diminta jumlah, bukan selisih.', '*': 'Yang diminta jumlah, bukan hasil kali.', ',': 'Syarat `if` jadi tidak sah: error.' }],
  ['arr', 'Angka kanan diambil dari?', { i: 'Itu posisi, tidak bisa diberi `[...]`.', target: 'Satu angka tidak bisa diberi `[...]`.', j: 'Itu posisi, tidak bisa diberi `[...]`.' }],
  '[',
  ['j', 'Posisi angka kanan?', { i: 'Itu angka kiri dua kali.', '0': 'Angka kanannya selalu yang pertama.', target: '`target` bukan posisi.' }],
  ']',
  ['==', 'Harus tepat sama.', { '=': '`=` mengisi nilai, di syarat jadi error.', '>': 'Kelebihan yang diterima, yang pas tidak.', '!=': 'Terbalik: pasangan yang salah diterima.' }],
  ['target', 'Dibandingkan dengan apa?', { len: '`len` itu fungsi, tidak pernah sama dengan angka.', i: 'Itu posisi.', '0': 'Jumlah yang dicari belum tentu nol.' }],
  ':',
  ['return', 'Ketemu. Selesaikan fungsi dengan?', { [OUT]: 'Cabang ini belum punya isi.', print: '`print` butuh `(...)`. Ditulis begini, kodenya error.', break: '`break` tidak bisa membawa hasil, jadi kodenya error.' }],
  '[',
  ['i', 'Posisi yang kiri?', { j: 'Yang kiri harus lebih dulu.', arr: 'Seluruh list ikut terkirim.', target: 'Itu jumlahnya.' }],
  ',',
  ['j', 'Posisi yang kanan?', { i: 'Itu posisi kiri lagi.', arr: 'Seluruh list ikut terkirim.', target: 'Itu jumlahnya.' }],
  ']',
  NL,
  leave('Isi cabang ini sudah lengkap. Lalu?', { else: '`else` harus sejajar dengan `if`, bukan di dalamnya.', j: 'Letaknya setelah `return`, jadi tidak pernah jalan.', return: 'Baris setelah `return` tidak pernah jalan.' }),
  leave('Setelah `if`, tidak ada lagi yang dikerjakan untuk angka kanan ini. Lalu?', { return: 'Kalau di sini, fungsi berhenti setelah satu pasangan.', break: 'Hanya satu angka kanan yang diperiksa.', else: 'Tidak ada yang dikerjakan kalau tidak cocok.' }),
  leave('Semua angka kanan sudah dicoba untuk angka kiri ini. Lalu?', { return: 'Kalau di sini, hanya angka kiri pertama yang diperiksa.', break: 'Hanya angka kiri pertama yang diperiksa.', else: 'Tidak perlu cabang lain di sini.' }),
  ...giveUp,
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };

const nestedCode = 'def dua_angka(arr, target):\n    for i in range(len(arr)):\n        for j in range(i + 1, len(arr)):\n            if arr[i] + arr[j] == target:\n                return [i, j]\n    return []';
const dictCode = 'def dua_angka(arr, target):\n    posisi = {}\n    for i, x in enumerate(arr):\n        butuh = target - x\n        if butuh in posisi:\n            return [posisi[butuh], i]\n        posisi[x] = i\n    return []';

const lesson: AlgorithmLesson = {
  id: 'two-sum',
  fnName: 'dua_angka',
  langNotes: [
    '`{}` membuat dict. Kunci angka tetap angka, sedangkan object JavaScript mengubahnya jadi teks.',
    '`butuh in posisi` mencari di kunci dict. Di JavaScript, `Map` memakai `has`.',
    'Membaca kunci yang tidak ada, `posisi[butuh]`, membuat `KeyError`. JavaScript hanya memberi `undefined`.',
  ],
  tiers: {
    easy: guided(`def dua_angka(arr, target):
    posisi = {}
    for i, x in enumerate(arr):
        butuh = {{0}} - x
        if butuh in {{1}}:
            return [posisi[butuh], i]
        posisi[x] = {{2}}
    return []`, mapTrace, [
      slot('Pasangan `x` didapat dengan mengurangi apa?', 'target', {
        i: '`i` itu posisi, bukan jumlah yang dicari.',
        'len(arr)': 'Banyaknya isi tidak berhubungan dengan jumlah yang dicari.',
      }),
      slot('Pasangannya dicari di mana?', 'posisi', {
        arr: '`arr` juga berisi angka yang belum dicatat, jadi `posisi[butuh]` bisa `KeyError`.',
        target: '`target` satu angka, tidak bisa dicari isinya: error.',
      }),
      slot('Apa yang perlu diingat tentang `x`?', 'i', {
        x: 'Angkanya sudah jadi kunci. Yang diminta nanti posisinya.',
        butuh: '`butuh` itu pasangannya, bukan posisi angka ini.',
      }),
    ]),
    medium: guided(`def dua_angka(arr, target):
    posisi = {{0}}
    for i, x in {{1}}(arr):
        butuh = {{2}}
        if {{3}}:
            return [posisi[butuh], i]
        posisi[{{4}}] = i
    return []`, mapTrace, [
      slot('Butuh tempat menyimpan pasangan angka → posisi.', '{}', {
        'set()': '`set` hanya menyimpan nilai: `posisi[x] = i` error.',
        '[]': 'List tidak bisa diisi di posisi yang belum ada.',
        '0': 'Angka tidak bisa dipakai dengan `in`: error.',
      }),
      slot('Yang memberi posisi dan angkanya sekaligus?', 'enumerate', {
        range: '`range` butuh angka, bukan list: error.',
        len: '`len` memberi satu angka, tidak bisa ditelusuri.',
        zip: '`zip(arr)` hanya memberi satu nilai, `i, x` tidak terisi.',
      }),
      needSlot(),
      seenSlot(),
      slot('Apa yang jadi kunci catatan?', 'x', {
        i: 'Nanti yang dicari angkanya, bukan posisinya.',
        butuh: 'Yang tercatat pasangannya, bukan angka yang lewat.',
        target: 'Semua posisi menumpuk di satu kunci.',
      }),
    ]),
    advanced: guided(`def dua_angka(arr, target):
    posisi = {{0}}
    for {{1}}:
        butuh = {{2}}
        if {{3}}:
            return {{4}}
        {{5}}
    return []`, mapTrace, [
      slot('Siapkan catatan angka → posisi yang masih kosong.', '{}', {
        'set()': '`set` tidak bisa menyimpan posisi: error.',
        '[]': 'List tidak bisa diisi di posisi yang belum ada.',
        None: '`in` tidak bisa dipakai pada `None`: error.',
      }),
      slot('Telusuri posisi dan angkanya.', 'i, x in enumerate(arr)', {
        'x, i in enumerate(arr)': 'Terbalik: `x` berisi posisi dan `i` berisi angka.',
        'i, x in arr': 'Tiap angka tidak bisa dipecah jadi dua: error.',
        'i, x in enumerate(arr[1:])': 'Angka pertama terlewat dan posisinya bergeser.',
      }),
      needSlot(),
      seenSlot(),
      slot('Posisi siapa saja yang dikembalikan, dan urutannya?', '[posisi[butuh], i]', {
        '[i, posisi[butuh]]': 'Yang tercatat selalu lebih kiri, jadi harus di depan.',
        '[butuh, x]': 'Itu angkanya. Yang diminta posisi.',
        'posisi[butuh]': 'Baru satu posisi, yang diminta dua.',
      }),
      slot('Belum ketemu. Apa yang dicatat untuk putaran berikutnya?', 'posisi[x] = i', {
        'posisi[i] = x': 'Terbalik: kuncinya harus angkanya.',
        'posisi[butuh] = i': 'Yang tercatat pasangannya, bukan angka ini.',
        'posisi.add(x)': '`add` milik `set`, dict tidak punya.',
      }),
    ]),
    challenge: guided(`def dua_angka(arr, target):
    {{0}}
    for i, x in enumerate(arr):
        {{1}}
        {{2}}:
            {{3}}
        {{4}}
    return []`, mapTrace, [
      slot('Baris untuk menyiapkan catatan.', 'posisi = {}', {
        'posisi = set()': '`set` tidak bisa menyimpan posisi: error.',
        'posisi = []': 'List tidak bisa diisi di posisi yang belum ada.',
        'posisi = arr': 'Itu list aslinya, bukan catatan baru.',
      }),
      slot('Baris yang menghitung pasangan `x`.', 'butuh = target - x', {
        'butuh = x - target': 'Terbalik: tandanya berlawanan.',
        'butuh = target - i': '`i` itu posisi, bukan angkanya.',
        'butuh = target': 'Itu jumlahnya, belum dikurangi angka sekarang.',
      }),
      slot('Baris yang memeriksa apakah pasangannya sudah lewat.', 'if butuh in posisi', {
        'if x in posisi': 'Itu mencari angka yang sama.',
        'if posisi.get(butuh)': 'Pasangan di posisi `0` dianggap tidak ada, jadi terlewat.',
        'if butuh not in posisi': 'Terbalik: masuk saat pasangan belum ada, lalu `KeyError`.',
      }),
      slot('Baris saat pasangan ketemu.', 'return [posisi[butuh], i]', {
        'return [i, posisi[butuh]]': 'Yang tercatat lebih kiri, taruh di depan.',
        'return [butuh, x]': 'Itu angkanya, bukan posisinya.',
        'return posisi': 'Itu seluruh catatan, bukan jawabannya.',
      }),
      slot('Baris terakhir di dalam perulangan.', 'posisi[x] = i', {
        'posisi[i] = x': 'Terbalik: kuncinya harus angkanya, bukan posisinya.',
        'posisi[butuh] = i': 'Yang tercatat pasangannya, bukan angkanya: pasangan yang berbeda tidak pernah ketemu.',
        'posisi.add(x)': '`add` milik `set`, dict tidak punya.',
      }),
    ]),
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def dua_angka(arr, target):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        mapSteps,
        's1',
        {
          catatan: 'Kali ini ingat angka yang sudah lewat di sebuah catatan. Baris pertama diawali apa?',
          pasangan: 'Kali ini tanpa catatan: coba tiap pasangan angka. Baris pertama diawali apa?',
        },
        'for',
        { arr: '`arr` sudah berisi masukan.', return: 'Belum ada hasil.' },
        pairRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { catatan: mapTrace, pasangan: pairTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def dua_angka(arr, target):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        js.tiers.hard.hints[0],
        'catatan = dict kosong\nuntuk tiap posisi i dan angkanya:\n  butuh = target - angka\n  jika butuh ada di catatan: kembalikan [catatan[butuh], i]\n  catat angka → i\nkembalikan []',
      ],
      tests: js.tiers.hard.tests.map((t) => (t.label === 'Array kosong' ? { ...t, label: 'List kosong' } : t)),
      approaches: [
        { id: 'map', label: 'dict', complexity: 'O(n)', pattern: /=\s*\{\s*\}|\bdict\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/, note: 'Benar, tetapi lambat untuk list besar. Coba catat angka yang sudah lewat.' },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'dict', code: dictCode, expectPass: true },
        { name: 'Dua loop', code: nestedCode, expectPass: true },
        { name: 'Demo Bug (get)', code: dictCode.replace('butuh in posisi', 'posisi.get(butuh)'), expectPass: false },
      ],
    },
  },
  altTiers: {
    // two index loops
    medium: [guided(`def dua_angka(arr, target):
    for i in range(len(arr)):
        for j in range({{0}}, {{1}}):
            if {{2}}:
                return {{3}}
    return []`, pairTrace, [
      slot('Mulai dari mana supaya tidak memasangkan angka dengan dirinya sendiri?', 'i + 1', {
        i: 'Angka dipasangkan dengan dirinya sendiri.',
        '0': 'Pasangan diperiksa dua kali, juga dengan dirinya sendiri.',
        'i + 2': 'Angka tepat di sebelahnya tidak pernah dicoba.',
      }),
      slot('Sampai mana `j` berjalan?', 'len(arr)', {
        'len(arr) - 1': 'Angka terakhir tidak pernah diperiksa.',
        i: '`range` dari `i + 1` sampai `i` kosong.',
        arr: '`range` butuh angka, bukan list: error.',
      }),
      slot('Kapan pasangan ini benar?', 'arr[i] + arr[j] == target', {
        'i + j == target': 'Itu menjumlahkan posisi.',
        'arr[i] - arr[j] == target': 'Yang diminta jumlah, bukan selisih.',
        'arr[i] + arr[j] >= target': 'Harus tepat sama.',
      }),
      slot('Apa yang dikembalikan?', '[i, j]', {
        '[arr[i], arr[j]]': 'Itu angkanya, bukan posisinya.',
        '[j, i]': 'Yang kiri harus di depan.',
        'i + j': 'Diminta dua posisi, bukan jumlahnya.',
      }),
    ])],
    advanced: [guided(`def dua_angka(arr, target):
    for i in {{0}}:
        for j in {{1}}:
            if {{2}} == {{3}}:
                return {{4}}
    {{5}}`, pairTrace, [
      slot('Semua posisi angka pertama:', 'range(len(arr))', {
        'range(1, len(arr))': 'Angka pertama terlewat.',
        arr: '`i` jadi berisi angka, bukan posisi.',
        'len(arr)': 'Satu angka tidak bisa ditelusuri: error.',
      }),
      slot('Posisi angka kedua, di kanan `i`:', 'range(i + 1, len(arr))', {
        'range(i, len(arr))': 'Angka dipasangkan dengan dirinya sendiri.',
        'range(len(arr))': 'Juga memasangkan angka dengan dirinya sendiri.',
        'range(i + 1, len(arr) - 1)': 'Angka terakhir terlewat.',
      }),
      slot('Apa yang dibandingkan?', 'arr[i] + arr[j]', {
        'i + j': 'Itu menjumlahkan posisi.',
        'arr[i] * arr[j]': 'Yang diminta jumlah, bukan hasil kali.',
        'arr[i] - arr[j]': 'Yang diminta jumlah, bukan selisih.',
      }),
      slot('Dibandingkan dengan apa?', 'target', {
        'len(arr)': 'Itu banyaknya isi.',
        'arr[i]': 'Itu angka kiri, bukan jumlah yang dicari.',
        '0': 'Jumlah yang dicari belum tentu nol.',
      }),
      slot('Apa yang dikembalikan?', '[i, j]', {
        '[arr[i], arr[j]]': 'Itu angkanya.',
        '[j, i]': 'Yang kiri harus di depan.',
        '[i]': 'Baru satu posisi.',
      }),
      slot('Baris setelah semua pasangan diperiksa.', 'return []', {
        'return -1': 'Diminta list kosong.',
        'return None': 'Diminta list kosong, bukan `None`.',
        'return arr': 'Itu masukannya.',
      }),
    ])],
    challenge: [guided(`def dua_angka(arr, target):
    {{0}}:
        {{1}}:
            {{2}}:
                {{3}}
    {{4}}`, pairTrace, [
      slot('Baris perulangan untuk angka pertama.', 'for i in range(len(arr))', {
        'for i in range(1, len(arr))': 'Angka pertama terlewat.',
        'for i in arr': '`i` jadi berisi angka, bukan posisi.',
        'if len(arr) > 0': '`i` tidak pernah dibuat: `NameError`.',
      }),
      slot('Baris perulangan untuk angka kedua.', 'for j in range(i + 1, len(arr))', {
        'for j in range(i, len(arr))': 'Angka dipasangkan dengan dirinya sendiri.',
        'for j in range(i + 2, len(arr))': 'Angka tepat di sebelahnya terlewat.',
        'for j in range(i + 1, target)': '`target` bukan banyaknya posisi.',
      }),
      slot('Baris yang memeriksa pasangan.', 'if arr[i] + arr[j] == target', {
        'if i + j == target': 'Itu menjumlahkan posisi.',
        'if arr[i] + arr[j] > target': 'Harus tepat sama.',
        'if arr[i] == target': 'Baru melihat satu angka.',
      }),
      slot('Baris saat ketemu.', 'return [i, j]', {
        'return [arr[i], arr[j]]': 'Itu angkanya.',
        'return [j, i]': 'Yang kiri harus di depan.',
        'return True': 'Diminta posisi.',
      }),
      slot('Baris setelah semua pasangan diperiksa.', 'return []', {
        'return -1': 'Diminta list kosong.',
        'return arr': 'Itu masukannya.',
        'return target': 'Itu jumlah yang dicari.',
      }),
    ])],
  },
  practice: {
    read: {
      args: js.practice.read.args,
      predict: js.practice.read.predict,
      purpose: slot('`posisi` dipakai untuk menyimpan apa?', 'Angka yang sudah lewat beserta posisinya', {
        'Pasangan yang dibutuhkan angka sekarang': 'Pasangan yang dibutuhkan ada di `butuh`.',
        'Posisi dua angka jawabannya': 'Semua angka yang lewat dicatat, bukan hanya dua angka jawabannya.',
      }),
      frameLines: [[2], [3, 4, 5, 7], [3, 4, 5, 7], [3, 4, 5, 6]],
    },
    test: [
      { ...js.practice.test[0], option: 'if posisi.get(butuh)' },
      { ...js.practice.test[1], option: 'posisi[butuh] = i' },
    ],
    change: [
      {
        request: js.practice.change[0].request,
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 6,
            answer: 'return [butuh, x]',
            wrongHints: {
              'return [x, butuh]': 'Angkanya benar, tetapi yang kanan jadi di depan.',
              'return [arr[butuh], x]': '`butuh` sudah berupa angka. Sebagai posisi, hasilnya salah atau `IndexError`.',
            },
          },
        ],
        lineHints: {
          4: 'Pasangan yang dicari tetap `target` dikurangi angka sekarang.',
          5: 'Cara memeriksa apakah pasangannya sudah lewat tidak berubah.',
          8: 'Kalau tidak ada pasangan, hasilnya tetap `[]`.',
        },
        alsoOk: {
          2: 'Bisa juga di sini, tapi `set()` baru jalan kalau cara mencatat angka di dalam perulangan ikut diganti.',
          3: 'Bisa juga di sini, tapi kalau `i` tidak diambil lagi, baris lain yang memakainya ikut diganti.',
          7: 'Bisa juga di sini, tapi sebenarnya angka yang kiri sudah ada di `butuh`.',
        },
        missed: js.practice.change[0].missed,
        why: 'Angka yang kanan adalah `x`. Angka yang kiri nilainya sama dengan `butuh`, jadi tidak perlu diambil dari catatan.',
      },
      {
        request: 'Isi list dan targetnya sekarang boleh negatif, misalnya `[-5, 2, -4]` dengan target `-9`.',
        tests: js.practice.change[1].tests,
        edits: [],
        lineHints: {
          2: 'Angka negatif juga bisa menjadi kunci dict.',
          4: 'Pengurangan tetap benar untuk angka negatif: `-9 - (-5)` hasilnya `-4`.',
          5: '`in` mencari angka yang persis sama, termasuk tanda minusnya.',
        },
        why: 'Tidak ada yang perlu diganti. Pengurangan dan dict bekerja sama untuk angka negatif.',
      },
    ],
  },
  siblings: [
    {
      ...twins,
      fnName: 'ada_kembar',
      mission: 'Kembalikan `True` jika ada nilai yang muncul lebih dari sekali di `arr`, selain itu `False`.',
      starterCode: 'def ada_kembar(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Sama seperti sebelumnya: ingat yang sudah lewat. Kali ini kamu tidak butuh posisinya.',
        'terlihat = set kosong\nuntuk tiap x di arr:\n  jika x ada di terlihat: kembalikan True\n  tambahkan x ke terlihat\nkembalikan False',
      ],
      tests: twins.tests.map((t) => (t.label === 'Array kosong' ? { ...t, label: 'List kosong' } : t)),
      approaches: [
        { id: 'set', label: 'set', complexity: 'O(n)', pattern: /\bset\s*\(|=\s*\{|\bdict\s*\(/ },
        { id: 'sort', label: 'Urutkan dulu', complexity: 'O(n log n)', pattern: /\bsorted\s*\(|\.sort\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
        { id: 'scan', label: 'Cari ulang di list', complexity: 'O(n²)', pattern: /\.count\s*\(|\.index\s*\(|\bin\s+arr\[/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'set', code: 'def ada_kembar(arr):\n    terlihat = set()\n    for x in arr:\n        if x in terlihat:\n            return True\n        terlihat.add(x)\n    return False', expectPass: true },
      ],
    },
    {
      ...apart,
      fnName: 'ada_selisih',
      mission: 'Kembalikan `True` jika ada dua angka di `arr` yang selisihnya tepat `k` (`k` lebih besar dari `0`), selain itu `False`.',
      starterCode: 'def ada_selisih(arr, k):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        apart.hints[0],
        'terlihat = set kosong\nuntuk tiap x di arr:\n  jika x - k atau x + k ada di terlihat: kembalikan True\n  tambahkan x ke terlihat\nkembalikan False',
      ],
      approaches: [
        { id: 'set', label: 'set', complexity: 'O(n)', pattern: /\bset\s*\(|=\s*\{|\bdict\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
        { id: 'scan', label: 'Cari ulang di list', complexity: 'O(n²)', pattern: /\bin\s+arr\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'set', code: 'def ada_selisih(arr, k):\n    terlihat = set()\n    for x in arr:\n        if x - k in terlihat or x + k in terlihat:\n            return True\n        terlihat.add(x)\n    return False', expectPass: true },
      ],
    },
  ],
};

export default lesson;
