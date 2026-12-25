import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../15-max-subarray';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [robber, rising] = js.siblings;

const mission =
  'Kembalikan jumlah terbesar dari deretan angka yang bersebelahan di `arr`. List minimal berisi satu angka, dan semuanya boleh negatif.';

const arr = [3, -5, 4, -1, 2, -6];

const kadaneTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', sekarang: 3, terbaik: 3 }, array: arr, note: 'Angka pertama jadi deretan pertama. `x` belum ada.' },
  { stepLabel: 'x = -5', variables: { x: -5, sekarang: -2, terbaik: 3 }, array: arr, pointers: { x: 1 }, note: '`3 + (-5) = -2`, lebih baik daripada mulai dari `-5`.' },
  { stepLabel: 'x = 4', variables: { x: 4, sekarang: 4, terbaik: 4 }, array: arr, pointers: { x: 2 }, note: 'Mulai baru dari `4` lebih baik daripada `-2 + 4`.' },
  { stepLabel: 'x = -1', variables: { x: -1, sekarang: 3, terbaik: 4 }, array: arr, pointers: { x: 3 }, note: 'Deretan dilanjutkan: `4 - 1 = 3`.' },
  { stepLabel: 'x = 2', variables: { x: 2, sekarang: 5, terbaik: 5 }, array: arr, pointers: { x: 4 }, note: '`3 + 2 = 5`, rekor baru.' },
  { stepLabel: 'x = -6', variables: { x: -6, sekarang: -1, terbaik: 5 }, array: arr, pointers: { x: 5 }, note: '`sekarang` turun, tetapi `terbaik` tetap `5`.' },
];

const pairTrace = js.altTiers.medium[0].trace;

// --- Slots ---

const firstSlot = () => slot('Baris untuk deretan pertama.', 'sekarang = arr[0]', {
  'sekarang = 0': 'Angka pertama tidak ikut dihitung.',
  'sekarang = len(arr)': 'Itu banyaknya isi, bukan salah satu nilainya.',
  'sekarang = arr': 'Itu seluruh list, tidak bisa dijumlahkan dengan angka.',
});
const recordStartSlot = () => slot('Siapkan rekor sementara.', 'terbaik = arr[0]', {
  'terbaik = 0': 'Kalau semua angka negatif, hasilnya salah jadi `0`.',
  'terbaik = len(arr)': 'Itu banyaknya isi, bukan jumlah.',
  'terbaik = arr': 'Itu seluruh list, tidak bisa dibandingkan dengan angka.',
});
const restSlot = () => slot('Angka pertama sudah dipakai. Telusuri yang mana?', 'arr[1:]', {
  arr: 'Angka pertama bisa terhitung dua kali.',
  'arr[2:]': 'Angka kedua terlewat.',
  'arr[:-1]': 'Angka paling belakang tidak pernah diperiksa.',
});
const updateSlot = () => slot('Lanjutkan deretan atau mulai baru.', 'sekarang = max(x, sekarang + x)', {
  'sekarang = sekarang + x': 'Tidak pernah mulai baru, angka negatif di depan terbawa.',
  'sekarang = max(x, sekarang)': 'Angka tidak pernah dijumlahkan.',
  'sekarang = max(0, sekarang + x)': 'Kalau semua angka negatif, hasilnya bisa jadi `0`.',
});
const recordSlot = () => slot('Baris yang menyimpan rekor.', 'terbaik = max(terbaik, sekarang)', {
  'terbaik = sekarang': 'Rekor lama tertimpa.',
  'terbaik = max(terbaik, x)': 'Hanya melihat satu angka, bukan jumlah deretan.',
  'terbaik += sekarang': 'Jumlah deretan malah ditumpuk.',
});
const returnSlot = () => slot('Baris setelah loop selesai.', 'return terbaik', {
  'return sekarang': 'Itu deretan terakhir saja.',
  'return arr': 'Yang keluar seluruh list.',
  'print(terbaik)': 'Angkanya hanya dicetak, hasil fungsinya `None`.',
});

// --- Pre-Hard ---

const fill = (extra: Record<string, string> = { '+=': 'Variabel baru belum punya nilai.' }): Link => ['=', 'Isi nilainya.', { '==': '`==` hanya membandingkan.', ':': '`:` membuka blok, bukan mengisi nilai.', ...extra }];
const change: Link = ['=', 'Isi nilai barunya.', { '==': '`==` hanya membandingkan.', '+=': 'Nilai lama ikut ditambahkan lagi.', '-=': 'Nilai lama malah dikurangi.' }];

const startRecord: Link[] = [
  ['arr', 'Rekor pertama diambil dari mana?', { len: '`len` menghitung banyaknya, bukan mengambil isi.', x: '`x` belum ada.', '0': '`0` bukan list, kodenya error.' }],
  '[',
  ['0', 'Posisi angka paling pertama?', { '1': 'List berisi satu angka tidak punya posisi `1`.', arr: 'Posisi harus angka, bukan list.', len: '`len` bukan angka posisi.' }],
  ']',
  NL,
];

const choose: Link = ['max', 'Pilih yang lebih besar dengan?', { min: 'Itu memilih yang lebih kecil.', abs: '`abs` hanya menerima satu angka: error.', sum: '`sum` tidak menerima dua angka seperti ini: error.' }];

const best = (second: Link): Link[] => [
  change,
  choose,
  '(',
  ['terbaik', 'Bandingkan rekor lama. Yang mana?', { 'arr[0]': 'Rekor lama terlupakan.', arr: 'List tidak bisa dibandingkan dengan angka.', len: '`len` bukan angka: error.' }],
  ',',
  second,
  ')',
  NL,
];

const steps = pyChain([
  ['sekarang', 'Siapkan jumlah deretan yang berjalan. Namanya?', { arr: '`arr` sudah dipakai parameter.', return: '`return` bukan nama variabel.', let: 'Python tidak memakai `let`.' }],
  fill(),
  ['arr', 'Deretan pertama diambil dari mana?', { len: '`len` menghitung banyaknya, bukan mengambil isi.', x: '`x` belum ada.', '0': '`0` bukan list, kodenya error.' }],
  '[',
  ['0', 'Posisi angka paling pertama?', { '1': 'List berisi satu angka tidak punya posisi `1`.', arr: 'Posisi harus angka, bukan list.', len: '`len` bukan angka posisi.' }],
  ']',
  NL,
  ['terbaik', 'Siapkan rekor. Namanya?', { sekarang: '`sekarang` tertimpa, dan `terbaik` tidak pernah dibuat.', arr: '`arr` sudah dipakai parameter.', return: '`return` bukan nama variabel.' }],
  fill(),
  ...startRecord,
  ['for', 'Periksa angka-angka berikutnya. Mulai dengan?', { if: '`if` tidak mengisi `x`, kodenya error.', while: '`while` tidak mengisi `x`, jadi `NameError`.', return: 'Belum ada yang diperiksa.' }],
  ['x', 'Nama untuk satu angka?', { arr: '`x` jadi tidak pernah dibuat: `NameError`.', terbaik: 'Rekor jadi tertimpa angka list.', return: '`return` bukan nama variabel.' }],
  ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['arr[1:]', 'Yang ditelusuri: angka pertama sudah dipakai.', { arr: 'Angka pertama bisa terhitung dua kali.', 'arr[0]': 'Satu angka tidak bisa ditelusuri.', 'arr[:-1]': 'Angka paling belakang tidak pernah diperiksa.' }],
  ':',
  ['sekarang', 'Apa yang diputuskan lebih dulu?', { terbaik: 'Rekor dicek setelah deretan diperbarui.', [OUT]: 'Loop ini belum punya isi.', return: 'Loop belum selesai.' }],
  change,
  choose,
  '(',
  ['x', 'Pilihan pertama: mulai baru dari mana?', { arr: 'List tidak bisa dibandingkan dengan angka.', 'arr[0]': 'Selalu angka pertama.', terbaik: 'Rekor bukan awal deretan.' }],
  ',',
  ['sekarang', 'Pilihan kedua: lanjutkan apa?', { terbaik: 'Yang dilanjutkan deretan, bukan rekor.', arr: 'List tidak bisa ditambah angka.', len: '`len` bukan angka: error.' }],
  ['+', 'Gabungkan dengan angka baru.', { '-': 'Angka baru malah dikurangkan.', '*': 'Yang dicari jumlah.', '/': 'Yang dicari jumlah.' }],
  ['x', 'Angka mana yang ditambahkan?', { arr: 'Angka tidak bisa ditambah list.', 'arr[0]': 'Selalu angka pertama.', terbaik: 'Itu rekor.' }],
  ')',
  NL,
  ['terbaik', 'Sekarang perbarui rekor.', { sekarang: 'Deretannya tertimpa, rekor tidak berubah.', [OUT]: 'Rekor belum diperbarui.', return: 'Loop belum selesai.' }],
  ...best(['sekarang', '…dengan apa?', { x: 'Itu satu angka, bukan jumlah deretan.', arr: 'List tidak bisa dibandingkan dengan angka.', '0': 'Jumlah deretan tidak pernah dicatat.' }]),
  leave('Satu angka sudah selesai diproses. Lalu?', { return: 'Kalau `return` ditulis di dalam loop, hanya satu angka yang diperiksa.', break: '`break` menghentikan loop di putaran pertama.', sekarang: '`sekarang` sudah diperbarui untuk angka ini.' }),
  ['return', 'Semua angka sudah diperiksa. Serahkan hasilnya dengan?', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan satu angka.' }],
  ['terbaik', 'Apa yang diserahkan?', { sekarang: 'Itu deretan terakhir saja.', arr: 'Itu masukannya.', x: '`x` hanya angka terakhir.' }],
]);

const counter = (name: string, ask: string, wrong: Record<string, string>): Link => [name, ask, wrong];
const inWord = (): Link => ['in', 'Ambil posisinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }];
const rangeWord = (): Link => ['range', 'Pembuat deret angka posisi?', { len: '`len` menghitung banyaknya isi, bukan membuat deret posisi.', arr: '`arr` bukan fungsi: error.', sum: '`sum` tidak membuat deret posisi.' }];
const length: Link[] = [
  ['len', 'Batasnya dihitung dengan?', { arr: '`arr` bukan fungsi: error.', max: '`max` memberi isi terbesar, bukan banyaknya.', sum: 'Batasnya jadi jumlah isi, bukan banyaknya.' }],
  '(',
  ['arr', 'Banyaknya isi dari apa?', { terbaik: 'Satu angka tidak punya panjang.', i: '`i` adalah posisi.', x: '`x` tidak pernah dibuat.' }],
  ')',
];

const nestedRest: Link[] = [
  fill(),
  ...startRecord,
  ['for', 'Coba setiap titik awal deretan. Mulai dengan?', { if: '`if` tidak mengisi `i`, kodenya error.', while: '`while` tidak mengisi `i`, jadi `NameError`.', return: 'Belum ada hasil.' }],
  counter('i', 'Nama untuk posisi awal?', { arr: 'List aslinya tertimpa angka posisi.', terbaik: 'Rekor jadi tertimpa.', return: '`return` bukan nama variabel.' }),
  inWord(),
  rangeWord(),
  '(',
  ...length,
  ')',
  ':',
  ['jumlah', 'Tiap titik awal punya total sendiri. Namanya?', { terbaik: 'Rekor lama jadi tertimpa.', arr: 'List aslinya tertimpa.', i: 'Posisi awal jadi tertimpa.' }],
  fill(),
  ['0', 'Sebelum menjumlahkan apa pun, nilainya?', { 'arr[i]': 'Angka itu jadi terhitung dua kali.', 'arr[0]': 'Angka pertama ikut di tiap deretan.', terbaik: 'Rekor lama ikut terjumlah.' }],
  NL,
  ['for', 'Perpanjang deretan satu angka demi satu.', { if: '`if` tidak mengisi `j`, kodenya error.', while: '`while` tidak mengisi `j`, jadi `NameError`.', return: 'Deretannya belum dijumlahkan.' }],
  counter('j', 'Nama untuk posisi ujung?', { arr: 'List aslinya tertimpa angka posisi.', jumlah: 'Totalnya jadi tertimpa.', return: '`return` bukan nama variabel.' }),
  inWord(),
  rangeWord(),
  '(',
  ['i', 'Deretan ini dijumlahkan mulai posisi?', { '0': 'Selalu mulai dari depan, bukan dari titik awal.', '1': 'Selalu mulai dari posisi `1`.', arr: '`range` butuh angka, bukan list.' }],
  ',',
  ...length,
  ')',
  ':',
  ['jumlah', 'Apa yang bertambah dulu?', { terbaik: 'Rekor bukan tempat menjumlahkan.', arr: 'List masukan jangan diubah.', [OUT]: 'Loop ini belum punya isi.' }],
  ['+=', 'Tambahkan ke total sebelumnya.', { '==': '`==` hanya membandingkan, nilainya tidak berubah.', '-=': 'Angkanya malah dikurangkan.', '*=': 'Yang dicari jumlah, bukan hasil kali.' }],
  ['arr', 'Angkanya diambil dari?', { i: '`i` hanya angka posisi.', jumlah: 'Angka tidak punya posisi: error.', len: '`len` bukan list: error.' }],
  '[',
  ['j', 'Posisi yang mana?', { i: 'Angka di titik awal dijumlahkan berulang.', '0': 'Selalu angka pertama.', len: '`len` bukan angka posisi.' }],
  ']',
  NL,
  ['terbaik', 'Sekarang perbarui rekor.', { jumlah: 'Totalnya tertimpa, rekor tidak berubah.', [OUT]: 'Rekor belum diperbarui.', return: 'Loop belum selesai.' }],
  ...best(['jumlah', '…dengan apa?', { j: 'Itu angka posisi.', arr: 'List tidak bisa dibandingkan dengan angka.', '0': 'Total deretan tidak pernah dicatat.' }]),
  leave('Total sudah dicatat. Lalu?', { return: '`return` di sini berhenti setelah satu deretan.', break: 'Deretan ini tidak pernah diperpanjang.', jumlah: '`jumlah` sudah selesai dipakai untuk ujung ini.' }),
  leave('Semua ujung untuk titik awal ini sudah dicoba. Lalu?', { return: 'Hanya titik awal pertama yang dicoba.', break: '`break` menghentikan loop titik awal.', terbaik: 'Rekor sudah diperbarui di loop dalam.' }),
  ['return', 'Semua deretan sudah dicoba.', { print: '`print` hanya mencetak, tidak menyerahkan hasil.', break: 'Sudah di luar loop, jadi error.', yield: '`yield` tidak menyerahkan satu angka.' }],
  ['terbaik', 'Apa yang diserahkan?', { jumlah: 'Itu total deretan terakhir saja.', arr: 'Itu masukannya.', i: '`i` itu posisi, bukan jumlah.' }],
];

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };

const change1 = js.practice.change[0];
const change2 = js.practice.change[1];

const lesson: AlgorithmLesson = {
  id: 'max-subarray',
  fnName: 'jumlah_maks',
  langNotes: [
    '`max(x, y)` di Python langsung memilih yang terbesar. Tidak perlu `Math.` di depannya.',
    '`arr[1:]` membuat salinan list tanpa angka pertama. Kalau isinya cuma satu, hasilnya list kosong, bukan error.',
    '`range(i, len(arr))` memberi posisi dari `i` sampai sebelum `len(arr)`.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def jumlah_maks(arr):
    sekarang = arr[0]
    terbaik = {{0}}
    for x in {{1}}:
        sekarang = max(x, sekarang + {{2}})
        terbaik = max(terbaik, sekarang)
    return terbaik`, 'py'),
      blanks: [
        slot('Rekor sementara sebelum loop berjalan?', 'arr[0]', {
          '0': 'Kalau semua angka negatif, hasilnya salah jadi `0`.',
          'len(arr)': 'Itu banyaknya isi, bukan jumlah.',
        }),
        slot('Angka pertama sudah dipakai. Telusuri yang mana?', 'arr[1:]', {
          arr: 'Angka pertama bisa terhitung dua kali.',
          'arr[2:]': 'Angka kedua terlewat.',
        }),
        slot('Apa yang ditambahkan ke deretan yang berjalan?', 'x', {
          terbaik: '`terbaik` adalah rekor, bukan angka baru.',
          'arr[0]': 'Yang ditambahkan selalu angka pertama.',
        }),
      ],
      trace: kadaneTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def jumlah_maks(arr):
    sekarang = arr[0]
    terbaik = arr[0]
    for x {{0}} arr[1:]:
        sekarang = {{1}}(x, sekarang + x)
        terbaik = max({{2}}, sekarang)
    return {{3}}`, 'py'),
      blanks: [
        slot('Kata untuk mengambil isi list satu per satu?', 'in', {
          of: '`of` bukan kata Python, kodenya error.',
          '=': '`for` di Python tidak memakai `=`, kodenya error.',
          is: '`is` hanya membandingkan, di sini kodenya error.',
        }),
        slot('Mulai baru atau lanjutkan: pilih yang mana?', 'max', {
          min: 'Itu memilih jumlah yang lebih kecil.',
          abs: '`abs` hanya menerima satu angka, jadi `TypeError`.',
          sum: '`sum` tidak menerima dua angka seperti ini: `TypeError`.',
        }),
        slot('`sekarang` dibandingkan dengan apa?', 'terbaik', {
          x: 'Rekor lama terlupakan.',
          '0': 'Rekor lama hilang, dan hasil negatif jadi `0`.',
          'arr[0]': 'Rekor lama hilang, yang diingat hanya angka pertama.',
        }),
        slot('Apa yang dikembalikan?', 'terbaik', {
          sekarang: 'Itu deretan terakhir, belum tentu yang terbesar.',
          x: 'Yang keluar angka terakhir, bukan jumlah terbesar.',
          'arr[0]': 'Itu hanya angka pertama.',
        }),
      ],
      trace: kadaneTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def jumlah_maks(arr):
    {{0}}
    {{1}}
    for x in {{2}}:
        {{3}}
        {{4}}
    {{5}}`, 'py'),
      blanks: [firstSlot(), recordStartSlot(), restSlot(), updateSlot(), recordSlot(), returnSlot()],
      trace: kadaneTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def jumlah_maks(arr):
    {{0}}
    terbaik = arr[0]
    {{1}}:
        {{2}}
        {{3}}
    {{4}}`, 'py'),
      blanks: [
        firstSlot(),
        slot('Baris loop untuk angka berikutnya.', 'for x in arr[1:]', {
          'for x in arr': 'Angka pertama bisa terhitung dua kali.',
          'for x in arr[1:-1]': 'Angka paling belakang terlewat.',
          'for x in range(1, len(arr))': '`x` berisi posisi `1`, `2`, `3`, bukan isi list.',
        }),
        updateSlot(),
        recordSlot(),
        returnSlot(),
      ],
      trace: kadaneTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def jumlah_maks(arr):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's1',
        {
          kadane: 'Kali ini cukup satu loop: di tiap angka, putuskan lanjut atau mulai baru. Apa nama variabel pertamanya?',
          nested: 'Kali ini coba semua deretan dari setiap titik awal. Di luar loop hanya rekornya yang disimpan. Apa namanya?',
        },
        'terbaik',
        { arr: '`arr` sudah dipakai parameter.', for: '`for` adalah kata Python, bukan nama.' },
        nestedRest,
        pyChain,
      ),
      pool: [],
      traceByBranch: { kadane: kadaneTrace, nested: pairTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def jumlah_maks(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Di tiap angka hanya ada dua pilihan: sambung ke deretan sebelumnya, atau mulai deretan baru dari angka ini. Menyambung hanya menguntungkan kalau jumlah deretan sebelumnya positif.',
        'sekarang = angka pertama\nterbaik = angka pertama\nuntuk tiap angka berikutnya:\n  sekarang = yang terbesar dari angka itu dan sekarang + angka itu\n  terbaik = yang terbesar dari terbaik dan sekarang\nkembalikan terbaik',
      ],
      approaches: [
        { id: 'kadane', label: 'Kadane', complexity: 'O(n)', pattern: /^(?![\s\S]*\bfor\b[\s\S]*\b(for|while)\b)[\s\S]*\b(for|while)\b/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\b(for|while)\b/, note: 'Benar, tetapi lambat untuk list besar. Coba putuskan di tiap angka: lanjut atau mulai baru.' },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Kadane', code: 'def jumlah_maks(arr):\n    sekarang = arr[0]\n    terbaik = arr[0]\n    for x in arr[1:]:\n        sekarang = max(x, sekarang + x)\n        terbaik = max(terbaik, sekarang)\n    return terbaik', expectPass: true },
        { name: 'Dua loop', code: 'def jumlah_maks(arr):\n    terbaik = arr[0]\n    for i in range(len(arr)):\n        jumlah = 0\n        for j in range(i, len(arr)):\n            jumlah += arr[j]\n            terbaik = max(terbaik, jumlah)\n    return terbaik', expectPass: true },
        { name: 'Demo Bug (terbaik = 0)', code: 'def jumlah_maks(arr):\n    sekarang = 0\n    terbaik = 0\n    for x in arr:\n        sekarang = max(x, sekarang + x)\n        terbaik = max(terbaik, sekarang)\n    return terbaik', expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def jumlah_maks(arr):
    terbaik = arr[0]
    for i in range(len(arr)):
        jumlah = {{0}}
        for j in range({{1}}, len(arr)):
            jumlah {{2}} arr[j]
            terbaik = max(terbaik, {{3}})
    return terbaik`, 'py'),
      blanks: [
        slot('Sebelum menjumlahkan deretan baru, nilainya?', '0', {
          'arr[i]': '`arr[i]` jadi terhitung dua kali.',
          terbaik: 'Rekor lama ikut terjumlah.',
          'arr[0]': 'Angka pertama ikut terjumlah di tiap deretan.',
        }),
        slot('Deretan yang dimulai di `i` dijumlahkan dari posisi?', 'i', {
          '0': 'Selalu mulai dari depan, bukan dari `i`.',
          'i + 1': '`arr[i]` tidak ikut dijumlahkan.',
          'len(arr) - 1': 'Hanya menambahkan angka terakhir.',
        }),
        slot('Bagaimana `arr[j]` digabung ke `jumlah`?', '+=', {
          '=': '`jumlah` hanya berisi satu angka.',
          '-=': 'Angkanya malah dikurangkan.',
          '*=': 'Yang dicari jumlah, bukan hasil kali.',
        }),
        slot('Apa yang dibandingkan dengan rekor?', 'jumlah', {
          'arr[j]': 'Hanya satu angka, bukan jumlah deretan.',
          j: 'Itu angka posisi.',
          'arr[i]': 'Hanya angka di awal deretan.',
        }),
      ],
      trace: pairTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def jumlah_maks(arr):
    {{0}}
    for i in range(len(arr)):
        {{1}}
        for j in {{2}}:
            {{3}}
            {{4}}
    return terbaik`, 'py'),
      blanks: [
        recordStartSlot(),
        slot('Siapkan jumlah untuk deretan baru.', 'jumlah = 0', {
          'jumlah = arr[i]': '`arr[i]` jadi terhitung dua kali.',
          'jumlah = arr[0]': 'Angka pertama ikut di tiap deretan.',
          'jumlah = terbaik': 'Rekor lama ikut terjumlah.',
        }),
        slot('Posisi dari titik awal sampai akhir.', 'range(i, len(arr))', {
          'range(i + 1, len(arr))': '`arr[i]` tidak ikut dijumlahkan.',
          'range(len(arr))': 'Selalu mulai dari depan, bukan dari `i`.',
          'range(i, len(arr) - 1)': 'Angka terakhir tidak pernah ditambahkan.',
        }),
        slot('Perpanjang deretan.', 'jumlah += arr[j]', {
          'jumlah = arr[j]': 'Jumlah sebelumnya hilang.',
          'jumlah += j': 'Yang dijumlahkan posisinya.',
          'jumlah += arr[i]': 'Angka awal dijumlahkan berulang.',
        }),
        slot('Simpan yang terbesar.', 'terbaik = max(terbaik, jumlah)', {
          'terbaik = jumlah': 'Rekor lama tertimpa.',
          'terbaik = min(terbaik, jumlah)': '`min` menyimpan yang terkecil.',
          'terbaik += jumlah': 'Jumlah semua deretan ditumpuk.',
        }),
      ],
      trace: pairTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def jumlah_maks(arr):
    terbaik = arr[0]
    {{0}}:
        {{1}}
        {{2}}:
            {{3}}
            {{4}}
    return terbaik`, 'py'),
      blanks: [
        slot('Baris loop untuk titik awal deretan.', 'for i in range(len(arr))', {
          'for i in range(1, len(arr))': 'Deretan dari posisi `0` terlewat.',
          'for i in range(len(arr) - 1)': 'Deretan dari angka terakhir terlewat.',
          'if len(arr) > 0': '`if` tidak membuat `i`, jadi `NameError`.',
        }),
        slot('Baris untuk jumlah deretan baru.', 'jumlah = 0', {
          'jumlah = arr[i]': '`arr[i]` terhitung dua kali.',
          'jumlah = terbaik': 'Rekor lama ikut terjumlah.',
          'jumlah = arr[0]': 'Angka pertama ikut di tiap deretan.',
        }),
        slot('Baris loop untuk ujung deretan.', 'for j in range(i, len(arr))', {
          'for j in range(i + 1, len(arr))': '`arr[i]` tidak ikut.',
          'for j in range(len(arr))': 'Tidak dimulai dari `i`.',
          'for j in range(i, i)': 'Deretnya kosong, loop tidak pernah jalan.',
        }),
        slot('Baris yang memperpanjang deretan.', 'jumlah += arr[j]', {
          'jumlah = arr[j]': 'Jumlah sebelumnya hilang.',
          'jumlah += arr[i]': 'Angka awal dijumlahkan berulang.',
          'jumlah += j': 'Yang dijumlahkan posisinya.',
        }),
        slot('Baris yang menyimpan rekor.', 'terbaik = max(terbaik, jumlah)', {
          'terbaik = jumlah': 'Rekor lama tertimpa.',
          'terbaik = max(terbaik, arr[j])': 'Hanya melihat satu angka.',
          'terbaik += jumlah': 'Jumlah semua deretan ditumpuk.',
        }),
      ],
      trace: pairTrace,
    }],
  },
  practice: {
    read: {
      args: [arr],
      predict: js.practice.read.predict,
      purpose: js.practice.read.purpose,
      frameLines: [[2, 3], [4, 5, 6], [4, 5, 6], [4, 5, 6], [4, 5, 6], [4, 5, 6, 7]],
    },
    test: [
      { ...js.practice.test[0], option: 'sekarang = sekarang + x' },
      { ...js.practice.test[1], option: 'terbaik = sekarang' },
    ],
    change: [
      {
        request: change1.request,
        tests: change1.tests,
        edits: [
          {
            line: 5,
            answer: 'sekarang = min(x, sekarang + x)',
            wrongHints: {
              'sekarang = min(x, sekarang)': 'Angka tidak pernah dijumlahkan, jadi deretannya cuma satu angka.',
              'sekarang = sekarang + x': 'Tidak pernah mulai baru, angka positif di depan ikut terbawa.',
            },
          },
          {
            line: 6,
            answer: 'terbaik = min(terbaik, sekarang)',
            wrongHints: {
              'terbaik = sekarang': 'Rekor lama tertimpa, yang tersisa hanya deretan terakhir.',
              'terbaik = min(terbaik, x)': 'Yang dicatat hanya satu angka, bukan jumlah deretan.',
            },
          },
        ],
        lineHints: {
          2: change1.lineHints[2],
          3: change1.lineHints[3],
          4: change1.lineHints[4],
          7: change1.lineHints[8],
        },
        missed: change1.missed,
        why: change1.why,
      },
      {
        request: change2.request,
        tests: change2.tests,
        edits: [
          {
            line: 3,
            answer: 'terbaik = max(0, arr[0])',
            wrongHints: {
              'terbaik = 0': 'Angka pertama tidak ikut dicatat: `[7, -9]` menghasilkan `0`.',
              'terbaik = min(0, arr[0])': '`min` memilih yang lebih kecil, jadi rekor awalnya bisa negatif.',
            },
          },
        ],
        lineHints: {
          1: change2.lineHints[1],
        },
        alsoOk: {
          2: change2.alsoOk![2],
          4: 'Bisa juga di sini, dengan mengubah angka apa saja yang ditelusuri. Tapi cara yang paling langsung ada di nilai awal.',
          5: change2.alsoOk![5],
          6: change2.alsoOk![6],
          7: change2.alsoOk![8],
        },
        missed: change2.missed,
        why: change2.why,
      },
    ],
  },
  siblings: [
    {
      ...robber,
      fnName: 'hasil_maks',
      mission: 'Tiap `kebun[i]` adalah hasil panen (tidak negatif), dan dua kebun bersebelahan tidak boleh dipanen sekaligus. Kembalikan total panen terbesar, atau `0` kalau tidak ada kebun.',
      starterCode: 'def hasil_maks(kebun):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        robber.hints[0],
        'dua = 0\nsatu = 0\nuntuk tiap hasil di kebun:\n  baru = yang terbesar dari satu dan dua + hasil\n  dua = satu\n  satu = baru\nkembalikan satu',
      ],
      approaches: [
        { id: 'rolling', label: 'Dua variabel', complexity: 'O(n)', pattern: /^(?![\s\S]*(\w\[[^\]]*\]\s*=(?!=)|\.append\s*\())[\s\S]*\b(for|while)\b/ },
        { id: 'table', label: 'Tabel DP', complexity: 'O(n)', pattern: /\w\[[^\]]*\]\s*=(?!=)|\.append\s*\(/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Dua variabel', code: 'def hasil_maks(kebun):\n    dua = 0\n    satu = 0\n    for x in kebun:\n        baru = max(satu, dua + x)\n        dua = satu\n        satu = baru\n    return satu', expectPass: true },
      ],
    },
    {
      ...rising,
      fnName: 'naik_terpanjang',
      mission: 'Kembalikan panjang deretan bersebelahan terpanjang di `arr` yang terus naik (tiap angka lebih besar dari sebelumnya). List kosong menghasilkan `0`.',
      starterCode: 'def naik_terpanjang(arr):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Sama seperti Kadane: di tiap angka, lanjutkan deretan kalau angka ini lebih besar dari sebelumnya, kalau tidak mulai baru dengan panjang `1`.',
        'panjang = 0\nterbaik = 0\nuntuk tiap posisi i:\n  jika i > 0 dan arr[i] > arr[i-1]: panjang naik 1, jika tidak: panjang = 1\n  terbaik = yang terbesar dari terbaik dan panjang\nkembalikan terbaik',
      ],
      tests: rising.tests.map((t) => ({ ...t, label: t.label.replace('Array kosong', 'List kosong') })),
      approaches: [
        { id: 'run', label: 'Penghitung deretan', complexity: 'O(n)', pattern: /^(?![\s\S]*\bfor\b[\s\S]*\b(for|while)\b)[\s\S]*\b(for|while)\b/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\b(for|while)\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Penghitung', code: 'def naik_terpanjang(arr):\n    panjang = 0\n    terbaik = 0\n    for i in range(len(arr)):\n        if i > 0 and arr[i] > arr[i - 1]:\n            panjang += 1\n        else:\n            panjang = 1\n        terbaik = max(terbaik, panjang)\n    return terbaik', expectPass: true },
      ],
    },
  ],
};

export default lesson;
