import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../12-binary-search';
import { addPath, codeLines, leave, NL, pyChain, slot, type Link } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [insert, root] = js.siblings;

const mission = '`arr` terurut naik tanpa nilai kembar. Kembalikan posisi `target`, atau `-1` jika tidak ada (termasuk saat `arr` kosong).';

const DATA = [3, 8, 11, 15, 20, 27];

const closedTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { target: 15, kiri: 0, kanan: 5, tengah: '-' }, array: DATA, pointers: { kiri: 0, kanan: 5 }, note: 'Cari `15`. Seluruh list masih mungkin.' },
  { stepLabel: 'Putaran 1', variables: { target: 15, kiri: 3, kanan: 5, tengah: 2 }, array: DATA, pointers: { tengah: 2, kiri: 3, kanan: 5 }, note: '`11 < 15`: posisi `0` sampai `2` dibuang.' },
  { stepLabel: 'Putaran 2', variables: { target: 15, kiri: 3, kanan: 3, tengah: 4 }, array: DATA, pointers: { kiri: 3, kanan: 3, tengah: 4 }, note: '`20 > 15`: posisi `4` dan `5` dibuang.' },
  { stepLabel: 'Putaran 3', variables: { target: 15, kiri: 3, kanan: 3, tengah: 3 }, array: DATA, pointers: { tengah: 3 }, note: '`arr[3]` adalah `15`, ketemu. Hasil: `3`.' },
];

// `kanan` is exclusive here: it starts one past the last position, so no pointer is drawn for it at first.
const openTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { target: 15, kiri: 0, kanan: 6, tengah: '-' }, array: DATA, pointers: { kiri: 0 }, note: 'Cari `15`. `kanan = 6` berada tepat di luar list.' },
  { stepLabel: 'Putaran 1', variables: { target: 15, kiri: 0, kanan: 3, tengah: 3 }, array: DATA, pointers: { kiri: 0, tengah: 3 }, note: '`15 < 15` salah: jawabannya di posisi `3` atau di kirinya.' },
  { stepLabel: 'Putaran 2', variables: { target: 15, kiri: 2, kanan: 3, tengah: 1 }, array: DATA, pointers: { tengah: 1, kiri: 2, kanan: 3 }, note: '`8 < 15`: buang sampai posisi `1`.' },
  { stepLabel: 'Putaran 3', variables: { target: 15, kiri: 3, kanan: 3, tengah: 2 }, array: DATA, pointers: { tengah: 2, kiri: 3, kanan: 3 }, note: '`11 < 15`: sekarang `kiri` bertemu `kanan`, loop berhenti.' },
  { stepLabel: 'Akhir', variables: { target: 15, kiri: 3, kanan: 3, tengah: 2 }, array: DATA, pointers: { kiri: 3 }, note: '`arr[3] == 15`. Hasil: `3`.' },
];

// --- Pre-Hard ---

const assign: Link = ['=', 'Ganti isinya.', { '==': '`==` hanya membandingkan.', '+=': 'Nilai lamanya ikut ditambahkan.', '!=': '`!=` membandingkan, nilainya tidak berubah.' }];

/** `kiri <op> kanan` after `while`. */
const loop = (op: Link): Link[] => [
  ['while', 'Ulangi selama area masih ada. Mulai dengan?', { if: '`if` hanya memeriksa satu kali.', for: '`for` butuh `in`, kodenya error.', return: 'Belum ada hasil.' }],
  ['kiri', 'Apa yang ditulis sebelum pembandingnya?', { tengah: '`tengah` belum dibuat: error.', arr: 'List tidak bisa dibandingkan dengan angka: error.', target: '`target` bukan posisi.' }],
  op,
  ['kanan', 'Batas satunya?', { target: '`target` bukan posisi.', tengah: '`tengah` belum dibuat: error.', arr: 'Angka tidak bisa dibandingkan dengan list: error.' }],
  ':',
];

const middle: Link[] = [
  ['tengah', 'Posisi yang akan diperiksa dihitung baru tiap putaran. Namanya?', { [OUT]: 'Loop ini belum punya isi.', kiri: '`kiri` batas area, bukan titik tengah.', target: '`target` nilai yang dicari, jangan ditimpa.' }],
  ['=', 'Isi nilainya.', { '==': '`==` membandingkan, `tengah` belum ada.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  '(',
  ['kiri', 'Ujung pertama?', { arr: 'List tidak bisa dijumlahkan dengan angka.', target: '`target` bukan posisi.', tengah: '`tengah` sedang dihitung.' }],
  ['+', 'Gabungkan kedua ujung.', { '-': 'Itu setengah lebar area, bukan posisi tengah.', '*': 'Rata-rata memakai jumlah, bukan kali.', '//': 'Baginya nanti.' }],
  ['kanan', 'Ujung kedua?', { target: '`target` bukan posisi.', arr: 'List tidak bisa dijumlahkan dengan angka.', tengah: '`tengah` sedang dihitung.' }],
  ')',
  ['//', 'Ambil setengahnya, hasilnya harus bilangan bulat.', { '/': 'Hasilnya desimal, `arr[tengah]` jadi error.', '%': 'Itu sisa bagi.', '-': 'Bukan setengahnya.' }],
  ['2', 'Dibagi berapa?', { 'len(arr)': 'Bukan setengahnya: tengah bisa macet di depan area.', '0': 'Membagi dengan nol: `ZeroDivisionError`.', kanan: 'Rata-rata dua angka selalu dibagi dua.' }],
  NL,
];

const atMiddle = (extra: Record<string, string>): Link => ['arr[tengah]', 'Nilai yang diperiksa?', { tengah: 'Itu posisinya, bukan isinya.', arr: 'Itu seluruh list.', ...extra }];

const wanted: Link = ['target', 'Dibandingkan dengan apa?', { tengah: 'Itu posisi, bukan nilai yang dicari.', kanan: 'Itu posisi batas.', kiri: 'Itu posisi batas.' }];

const goRight: Link[] = [
  ['kiri', 'Batas mana yang digeser?', { [OUT]: 'Cabang ini belum punya isi.', kanan: 'Area yang benar malah terbuang.', target: '`target` tidak diubah.' }],
  assign,
  ['tengah + 1', 'Posisi barunya?', { tengah: 'Area bisa berhenti menyusut: loop tanpa akhir.', 'tengah - 1': 'Mundur ke area yang harusnya dibuang.', 'kanan + 1': 'Semua area terbuang.' }],
  NL,
];

const otherwise = (first: Record<string, string>): Link[] => [
  ['else', 'Kalau tidak, batas satunya yang pindah. Tulis?', { ...first, return: 'Fungsi langsung keluar.', while: '`while` butuh syarat, kodenya error.' }],
  ':',
];

const moveLeft = (position: Link): Link[] => [
  ['kanan', 'Batas mana yang digeser?', { [OUT]: 'Cabang `else` belum punya isi.', kiri: 'Area yang benar malah terbuang.', arr: 'List tidak diubah.' }],
  assign,
  position,
  NL,
];

const notFound: Link = ['-1', 'Tanda tidak ditemukan?', { '0': '`0` posisi yang sah.', False: 'Diminta `-1`, bukan `False`.', kiri: 'Itu posisi di dalam list.' }];

const steps = pyChain([
  ['kiri', 'Siapkan batas awal area. Namanya?', { arr: 'Sudah dipakai parameter.', target: 'Sudah dipakai parameter.', let: 'Python tidak memakai `let`.' }],
  ['=', 'Beri nilai awal.', { '==': '`==` membandingkan, bukan mengisi.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  ['0', 'Posisi pertama?', { '1': 'Isi pertama terlewat.', '-1': '`-1` di Python menunjuk ke belakang, hasilnya salah.', target: '`target` bukan posisi.' }],
  NL,
  ['kanan', 'Siapkan batas akhir area. Namanya?', { kiri: 'Batas kiri jadi tertimpa.', arr: 'Sudah dipakai parameter.', tengah: '`tengah` dihitung di dalam loop.' }],
  ['=', 'Beri nilai awal.', { '==': '`==` membandingkan, bukan mengisi.', '-=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  ['len(arr) - 1', 'Posisi terakhir?', { 'len(arr) - 2': 'Isi terakhir terlewat.', '0': 'Area hanya isi pertama.', target: '`target` bukan posisi.' }],
  NL,
  ...loop(['<=', 'Masih boleh sama.', { '<': 'Isi terakhir yang tersisa terlewat.', '>': 'Loop tidak jalan untuk list berisi banyak.', '==': 'Hanya jalan saat tersisa satu.' }]),
  ...middle,
  ['if', 'Cek apakah sudah ketemu. Mulai dengan?', { [OUT]: 'Keluar dari loop, batas tidak pernah digeser: loop tanpa akhir.', for: '`for` butuh `in`, kodenya error.', return: 'Periksa dulu.' }],
  atMiddle({ 'arr[kiri]': 'Yang diperiksa isi tengah.' }),
  ['==', 'Harus tepat sama.', { '=': '`=` tidak boleh dalam syarat: error.', '!=': 'Yang bukan `target` malah dikembalikan.', '<': 'Lebih kecil belum berarti ketemu.' }],
  wanted,
  ':',
  ['return', 'Ketemu. Selesai dengan?', { [OUT]: 'Cabang ini belum punya isi.', print: 'Hanya dicetak, pencarian jalan terus.', break: 'Berakhir di `return -1`.' }],
  ['tengah', 'Apa yang dikembalikan?', { target: 'Diminta posisinya.', 'arr[tengah]': 'Itu nilainya.', '-1': '`-1` untuk tidak ketemu.' }],
  NL,
  leave('Cabang ini sudah lengkap. Lalu?', { return: 'Tidak pernah dijalankan: di atasnya sudah ada `return`.', else: '`else` harus sejajar dengan `if`, di sini error.', tengah: 'Tidak pernah dijalankan: di atasnya sudah ada `return`.' }),
  ['if', 'Tentukan sisi yang dibuang. Mulai dengan?', { [OUT]: 'Keluar dari loop, sisi mana pun tidak dibuang: loop tanpa akhir.', for: '`for` butuh `in`, kodenya error.', return: 'Belum selesai.' }],
  atMiddle({ 'arr[kanan]': 'Yang dibandingkan isi tengah.' }),
  ['<', 'Kapan `target` ada di kanan?', { '>': 'Saat itu `target` ada di kiri.', '=': '`=` tidak boleh dalam syarat: error.', '==': 'Yang sama sudah ditangani sebelumnya.' }],
  wanted,
  ':',
  ...goRight,
  leave('Isi cabang `if` sudah lengkap. Lalu?', { return: 'Fungsi keluar sebelum pencarian selesai.', else: '`else` harus sejajar dengan `if`, di sini error.', kanan: 'Area ikut dipotong di kanan, padahal `target` di kanan.' }),
  ...otherwise({ then: '`then` bukan kata Python, kodenya error.' }),
  ...moveLeft(['tengah - 1', 'Posisi barunya?', { tengah: 'Area bisa berhenti menyusut: loop tanpa akhir.', 'tengah + 1': 'Area tidak menyusut dengan benar.', 'kiri - 1': 'Semua area terbuang.' }]),
  leave('Isi `else` sudah lengkap. Lalu?', { return: 'Fungsi keluar begitu cabang `else` dijalankan.', else: '`else` kedua tidak boleh ada: error.', kiri: 'Batas kiri ikut digeser, area yang benar bisa hilang.' }),
  leave('Tidak ada lagi yang dikerjakan dalam satu putaran. Lalu?', { return: 'Kalau `return` di dalam loop, hanya sekali memeriksa.', break: 'Loop berhenti setelah satu putaran.', else: '`else` kedua tidak boleh ada: error.' }),
  ['return', 'Area habis. Serahkan hasil dengan?', { print: 'Pemanggil menerima `None`.', break: 'Sudah di luar loop: error.', yield: '`yield` tidak menyerahkan satu angka.' }],
  notFound,
]);

const halfOpenRest: Link[] = [
  ...loop(['<', 'Selama apa area masih berisi?', { '<=': 'Saat kedua batas sama, loop bisa tidak berhenti.', '>': 'Loop tidak pernah jalan.', '==': 'Salah sejak awal kalau list berisi.' }]),
  ...middle,
  ['if', 'Cek nilai tengah, sekali saja. Mulai dengan?', { [OUT]: 'Keluar dari loop, batas tidak pernah digeser: loop tanpa akhir.', for: '`for` butuh `in`, kodenya error.', return: 'Periksa dulu.' }],
  atMiddle({ 'arr[kiri]': 'Yang diperiksa isi tengah.' }),
  ['<', 'Kapan isi tengah boleh dibuang bersama sisi kirinya?', { '>': 'Saat itu `target` ada di kiri.', '<=': '`target` di tengah ikut terbuang.', '==': 'Yang cocok tidak boleh dibuang.' }],
  wanted,
  ':',
  ...goRight,
  leave('Isi cabang `if` sudah lengkap. Lalu?', { return: 'Fungsi keluar sebelum pencarian selesai.', else: '`else` harus sejajar dengan `if`, di sini error.', kanan: 'Area ikut dipotong di kanan, padahal `target` di kanan.' }),
  ...otherwise({ then: '`then` bukan kata Python, kodenya error.' }),
  ...moveLeft(['tengah', 'Isi tengah masih mungkin jawaban. Batas luar barunya?', { 'tengah - 1': 'Isi yang belum diperiksa jadi di luar area.', 'tengah + 1': 'Area bisa berhenti menyusut.', kiri: 'Sisa area terbuang tanpa diperiksa.' }]),
  leave('Isi `else` sudah lengkap. Lalu?', { return: 'Fungsi keluar begitu cabang `else` dijalankan.', else: '`else` kedua tidak boleh ada: error.', kiri: 'Batas kiri ikut digeser, area yang benar bisa hilang.' }),
  leave('Tidak ada lagi yang dikerjakan dalam satu putaran. Lalu?', { return: 'Kalau `return` di dalam loop, hanya sekali memeriksa.', break: 'Loop berhenti setelah satu putaran.', else: '`else` kedua tidak boleh ada: error.' }),
  ['if', 'Area habis, periksa calon yang tersisa. Mulai dengan?', { for: '`for` butuh `in`, kodenya error.', print: 'Hanya mencetak, tidak memeriksa apa pun.', else: '`else` tidak menerima syarat.' }],
  ['kiri', 'Posisi calon dicek dulu, apakah masih di dalam list. Yang dicek?', { '0': 'Lolos asal list tidak kosong, padahal `kiri` bisa di luar list: error.', tengah: 'Untuk list kosong, `tengah` belum ada: error.', target: '`target` bukan posisi.' }],
  ['<', 'Kapan posisi itu masih di dalam list?', { '<=': '`len(arr)` ikut lolos, `arr[kiri]` jadi error.', '>': 'Tidak pernah benar, selalu `-1`.', '==': 'Hanya lolos saat posisinya di luar list: error.' }],
  ['len(arr)', 'Batasnya?', { arr: 'Angka tidak bisa dibandingkan dengan list: error.', 'len(arr) - 1': 'Posisi terakhir jadi tidak diperiksa.', target: '`target` bukan batas posisi.' }],
  ['and', 'Kedua syarat harus benar. Sambung dengan?', { or: 'Posisi di dalam list saja sudah dianggap ketemu.', ':': 'Isinya belum diperiksa.', not: 'Susunannya jadi salah: error.' }],
  ['arr[kiri]', 'Nilai di posisi calon?', { kiri: 'Itu posisinya.', arr: 'Itu seluruh list.', 'arr[tengah]': '`tengah` posisi dari putaran terakhir, bukan calonnya.' }],
  ['==', 'Harus tepat sama.', { '!=': 'Terbalik.', '=': '`=` tidak boleh dalam syarat: error.', '<': 'Lebih kecil belum berarti ketemu.' }],
  ['target', 'Nilai yang dicari?', { tengah: 'Itu posisi.', kiri: 'Itu posisi.', '-1': '`-1` untuk tidak ketemu.' }],
  ':',
  ['return', 'Calonnya cocok. Selesai dengan?', { [OUT]: 'Cabang ini belum punya isi.', print: 'Hanya dicetak, lalu jawabannya tetap `-1`.', break: 'Sudah di luar loop: error.' }],
  ['kiri', 'Apa yang dikembalikan?', { target: 'Diminta posisinya.', 'arr[kiri]': 'Itu nilainya.', tengah: '`tengah` belum tentu posisi calon.' }],
  NL,
  leave('Cabang ini sudah lengkap. Lalu?', { return: 'Tidak pernah dijalankan: di atasnya sudah ada `return`.', else: '`else` harus sejajar dengan `if`, di sini error.', kiri: 'Tidak pernah dijalankan: di atasnya sudah ada `return`.' }),
  ['return', 'Calonnya tidak cocok. Serahkan hasil dengan?', { print: 'Pemanggil menerima `None`.', break: 'Sudah di luar loop: error.', yield: '`yield` tidak menyerahkan satu angka.' }],
  notFound,
];

// The paths part at the value of `kanan`, which ends its line in both: addPath() refuses that, so the line end is put back.
const parted = addPath(
  { ...steps, s6: { ...steps.s6, newlineAfter: false } },
  's6',
  {
    closed: 'Kali ini batas kanan masih termasuk area pencarian. Isinya?',
    halfopen: 'Kali ini batas kanan berada tepat di luar area pencarian. Isinya?',
  },
  'len(arr)',
  { '0': 'Area pencarian tidak menjangkau seluruh list.', target: '`target` bukan posisi.' },
  halfOpenRest,
  pyChain,
);

// --- Hard ---

const noPrint = { id: 'print', pattern: /\bprint\s*\(/, message: 'Yang dinilai adalah hasil `return`, bukan yang dicetak `print`.', severity: 'warn' as const };
const binaryPattern = /\/\/?\s*2\b|>>\s*1\b|\bbisect/;

const closedCode = 'def cari_biner(arr, target):\n    kiri = 0\n    kanan = len(arr) - 1\n    while kiri <= kanan:\n        tengah = (kiri + kanan) // 2\n        if arr[tengah] == target:\n            return tengah\n        if arr[tengah] < target:\n            kiri = tengah + 1\n        else:\n            kanan = tengah - 1\n    return -1';

// --- Slots ---

const whileClosed = () => slot('Selama apa masih ada yang perlu diperiksa?', '<=', {
  '<': 'Saat tersisa satu isi, ia tidak diperiksa.',
  '>=': 'Loop tidak jalan untuk list berisi lebih dari satu.',
  '==': 'Hanya jalan kalau tersisa satu isi.',
});

const lesson: AlgorithmLesson = {
  id: 'binary-search',
  fnName: 'cari_biner',
  langNotes: [
    '`//` membagi lalu membulatkan ke bawah. `/` selalu menghasilkan desimal, dan `arr[2.0]` langsung error. Di JavaScript `//` berarti komentar.',
    'Membaca di luar list, misalnya `arr[len(arr)]`, langsung error `IndexError`. Di JavaScript hasilnya `undefined`.',
    '`and` memeriksa syarat kiri dulu. Kalau sudah salah, syarat kanan tidak dijalankan, jadi `arr[kiri]` aman.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def cari_biner(arr, target):
    kiri = {{0}}
    kanan = {{1}}
    while kiri <= kanan:
        tengah = (kiri + kanan) // 2
        if arr[tengah] == target:
            return {{2}}
        if arr[tengah] < target:
            kiri = tengah + 1
        else:
            kanan = tengah - 1
    return -1`, 'py'),
      blanks: [
        slot('Posisi paling kiri yang mungkin berisi `target`?', '0', {
          '1': 'Isi pertama tidak pernah diperiksa.',
          target: '`target` adalah nilai, bukan posisi.',
        }),
        slot('Posisi paling kanan yang mungkin berisi `target`?', 'len(arr) - 1', {
          'len(arr) - 2': 'Isi terakhir tidak pernah diperiksa.',
          '0': 'Area pencarian hanya isi pertama.',
        }),
        slot('`target` ditemukan. Apa yang dikembalikan?', 'tengah', {
          target: '`target` sudah diketahui, yang dicari posisinya.',
          'arr[tengah]': 'Itu nilainya, bukan posisinya.',
        }),
      ],
      trace: closedTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def cari_biner(arr, target):
    kiri = 0
    kanan = len(arr) - 1
    while kiri {{0}} kanan:
        tengah = (kiri + kanan) // 2
        if arr[tengah] {{1}} target:
            return tengah
        if arr[tengah] {{2}} target:
            kiri = {{3}}
        else:
            kanan = tengah - 1
    return -1`, 'py'),
      blanks: [
        whileClosed(),
        slot('Kapan isi tengah adalah jawabannya?', '==', {
          '!=': 'Terbalik: posisi yang isinya bukan `target` malah dikembalikan.',
          '=': '`=` tidak boleh ada di syarat `if`, kodenya error.',
          '<': 'Lebih kecil belum berarti ketemu.',
        }),
        slot('Kapan `target` pasti ada di sebelah kanan?', '<', {
          '>': 'Kalau isi tengah lebih besar, `target` ada di kiri.',
          '==': 'Kasus sama sudah ditangani sebelumnya.',
          '>=': 'Kalau isi tengah lebih besar, `target` ada di kiri.',
        }),
        slot('Isi tengah sudah diperiksa. Batas kiri yang baru?', 'tengah + 1', {
          tengah: 'Area bisa berhenti menyusut: loop tanpa akhir.',
          'tengah - 1': 'Mundur ke area yang harusnya dibuang.',
          kanan: 'Sisa area terbuang tanpa diperiksa.',
        }),
      ],
      trace: closedTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def cari_biner(arr, target):
    kiri = 0
    kanan = {{0}}
    while {{1}}:
        tengah = {{2}}
        if arr[tengah] == target:
            return tengah
        if {{3}}:
            kiri = {{4}}
        else:
            kanan = {{5}}
    return -1`, 'py'),
      blanks: [
        slot('Posisi terakhir list?', 'len(arr) - 1', {
          'len(arr) - 2': 'Isi terakhir terlewat.',
          '0': 'Area pencarian hanya isi pertama.',
          target: '`target` adalah nilai, bukan posisi.',
        }),
        slot('Selama apa pencarian berlanjut?', 'kiri <= kanan', {
          'kiri < kanan': 'Isi terakhir yang tersisa tidak diperiksa.',
          'kiri > kanan': 'Loop tidak jalan untuk list berisi banyak.',
          'arr[kiri] < target': 'Loop berhenti saat `arr[kiri]` sama dengan `target`, sebelum dikembalikan.',
        }),
        slot('Posisi di tengah area pencarian?', '(kiri + kanan) // 2', {
          '(kiri + kanan) / 2': 'Hasilnya desimal, `arr[tengah]` jadi error.',
          'kanan // 2': '`kiri` diabaikan, tengah bisa jatuh di luar area.',
          '(kanan - kiri) // 2': 'Itu setengah lebar area, bukan posisi tengahnya.',
        }),
        slot('Syarat untuk mencari di sebelah kanan?', 'arr[tengah] < target', {
          'arr[tengah] > target': 'Terbalik: saat itu `target` ada di kiri.',
          'tengah < target': 'Yang dibandingkan nilainya, bukan posisinya.',
          'arr[kiri] < target': 'Keputusan diambil dari isi tengah.',
        }),
        slot('Batas kiri yang baru?', 'tengah + 1', {
          tengah: 'Area bisa berhenti menyusut: loop tanpa akhir.',
          'tengah - 1': 'Mundur ke area yang harusnya dibuang.',
          'kanan + 1': 'Seluruh area langsung dibuang.',
        }),
        slot('Batas kanan yang baru?', 'tengah - 1', {
          tengah: 'Saat `target` tidak ada, loop bisa tanpa akhir.',
          'tengah + 1': 'Area tidak menyusut dengan benar.',
          'kiri - 1': 'Seluruh area langsung dibuang.',
        }),
      ],
      trace: closedTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def cari_biner(arr, target):
    kiri = 0
    {{0}}
    {{1}}:
        {{2}}
        if arr[tengah] == target:
            {{3}}
        if arr[tengah] < target:
            {{4}}
        else:
            {{5}}
    return -1`, 'py'),
      blanks: [
        slot('Baris untuk batas kanan.', 'kanan = len(arr) - 1', {
          'kanan = len(arr) - 2': 'Isi terakhir terlewat.',
          'kanan = len(arr)': 'Mencari angka yang terlalu besar membaca di luar list: `IndexError`.',
          'kanan = target': '`target` adalah nilai, bukan posisi.',
        }),
        slot('Baris pembuka loop.', 'while kiri <= kanan', {
          'while kiri < kanan': 'Isi terakhir yang tersisa tidak diperiksa.',
          'if kiri <= kanan': 'Hanya memeriksa satu kali.',
          'while kiri >= kanan': 'Loop tidak jalan untuk list berisi lebih dari satu.',
        }),
        slot('Baris yang menghitung titik tengah.', 'tengah = (kiri + kanan) // 2', {
          'tengah = (kiri + kanan) / 2': 'Posisinya desimal, `arr[tengah]` jadi error.',
          'tengah = kanan // 2': '`kiri` diabaikan.',
          'tengah = len(arr) // 2': 'Tengahnya tidak pernah berpindah.',
        }),
        slot('Jawabannya ada di tengah. Apa yang dikembalikan?', 'return tengah', {
          'return target': 'Diminta posisinya, bukan nilainya.',
          'return kiri': '`kiri` itu batas, belum tentu posisi `target`.',
          'return -1': 'Yang ketemu pun dianggap tidak ada.',
        }),
        slot('`target` lebih besar dari isi tengah.', 'kiri = tengah + 1', {
          'kiri = tengah': 'Area bisa berhenti menyusut: loop tanpa akhir.',
          'kanan = tengah - 1': 'Yang dibuang justru area yang benar.',
          'kiri = tengah - 1': 'Mundur ke area yang harusnya dibuang.',
        }),
        slot('`target` lebih kecil dari isi tengah.', 'kanan = tengah - 1', {
          'kanan = tengah': 'Saat `target` tidak ada, loop bisa tanpa akhir.',
          'kiri = tengah + 1': 'Yang dibuang justru area yang benar.',
          'kanan = tengah + 1': 'Area tidak menyusut dengan benar.',
        }),
      ],
      trace: closedTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def cari_biner(arr, target):',
      footerLine: '',
      startStep: 's1',
      steps: { ...parted, s6: { ...parted.s6, newlineAfter: true } },
      pool: [],
      traceByBranch: { closed: closedTrace, halfopen: openTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def cari_biner(arr, target):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Karena list terurut, satu kali melihat isi tengah cukup untuk membuang separuh kemungkinan.',
        'kiri = 0, kanan = posisi terakhir\nselama kiri <= kanan:\n  tengah = (kiri + kanan) dibagi 2, dibulatkan ke bawah\n  jika arr[tengah] sama dengan target: kembalikan tengah\n  jika arr[tengah] < target: kiri = tengah + 1\n  selain itu: kanan = tengah - 1\nkembalikan -1',
      ],
      tests: js.tiers.hard.tests.map((t) => (t.label === 'Array kosong' ? { ...t, label: 'List kosong' } : t)),
      approaches: [
        { id: 'binary', label: 'Binary search', complexity: 'O(log n)', pattern: binaryPattern },
        { id: 'linear', label: 'Cek satu per satu', complexity: 'O(n)', pattern: /\bfor\b|\bwhile\b|\.index\s*\(/, note: 'Benar, tetapi belum memanfaatkan urutan. Coba buang separuh tiap langkah.' },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Binary search', code: closedCode, expectPass: true },
        { name: 'Linear', code: 'def cari_biner(arr, target):\n    if target in arr:\n        return arr.index(target)\n    return -1', expectPass: true },
        { name: 'Demo Bug (kiri < kanan)', code: closedCode.replace('kiri <= kanan', 'kiri < kanan'), expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def cari_biner(arr, target):
    kiri = 0
    kanan = {{0}}
    while kiri {{1}} kanan:
        tengah = (kiri + kanan) // 2
        if arr[tengah] {{2}} target:
            kiri = tengah + 1
        else:
            kanan = {{3}}
    if kiri < len(arr) and arr[kiri] == target:
        return kiri
    return -1`, 'py'),
      blanks: [
        slot('Di versi ini `kanan` tepat satu langkah di luar area. Isinya?', 'len(arr)', {
          '0': 'Area pencarian kosong sejak awal.',
          target: '`target` adalah nilai, bukan posisi.',
          'len(arr) - 2': 'Isi terakhir tidak pernah terjangkau.',
        }),
        slot('Selama apa area masih berisi?', '<', {
          '<=': 'Saat `kiri` sama dengan `kanan`, loop bisa tidak berakhir atau membaca di luar list.',
          '>': 'Loop tidak pernah jalan.',
          '==': 'Loop tidak jalan kalau list berisi.',
        }),
        slot('Kapan isi tengah pasti bukan jawaban dan boleh dibuang ke kiri?', '<', {
          '<=': '`target` di tengah ikut terbuang.',
          '>': 'Terbalik: yang dibuang sisi yang salah.',
          '==': '`target` malah dilompati.',
        }),
        slot('Isi tengah masih mungkin jawaban. Batas luar barunya?', 'tengah', {
          'tengah - 1': '`tengah - 1` jadi di luar area, padahal belum diperiksa.',
          kiri: 'Sisa area terbuang tanpa diperiksa.',
          kanan: 'Area tidak menyusut: loop tanpa akhir.',
        }),
      ],
      trace: openTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def cari_biner(arr, target):
    kiri = 0
    kanan = {{0}}
    while {{1}}:
        tengah = (kiri + kanan) // 2
        if {{2}}:
            kiri = {{3}}
        else:
            kanan = {{4}}
    if {{5}}:
        return kiri
    return -1`, 'py'),
      blanks: [
        slot('`kanan` mulai tepat di luar list. Isinya?', 'len(arr)', {
          '0': 'Area pencarian kosong sejak awal.',
          target: '`target` adalah nilai, bukan posisi.',
          'len(arr) - 2': 'Isi terakhir tidak pernah terjangkau.',
        }),
        slot('Selama apa pencarian berlanjut?', 'kiri < kanan', {
          'kiri <= kanan': 'Saat keduanya sama, loop bisa tidak berakhir atau membaca di luar list.',
          'kiri > kanan': 'Loop tidak pernah jalan.',
          'kiri == kanan': 'Loop tidak jalan kalau list berisi.',
        }),
        slot('Kapan isi tengah boleh dibuang bersama sisi kirinya?', 'arr[tengah] < target', {
          'arr[tengah] <= target': '`target` di tengah ikut terbuang.',
          'arr[tengah] > target': 'Terbalik.',
          'tengah < target': 'Yang dibandingkan nilainya, bukan posisinya.',
        }),
        slot('Batas kiri yang baru?', 'tengah + 1', {
          tengah: 'Area bisa berhenti menyusut: loop tanpa akhir.',
          'tengah - 1': 'Mundur ke area yang harusnya dibuang.',
          kanan: 'Sisa area terbuang tanpa diperiksa.',
        }),
        slot('Batas luar yang baru?', 'tengah', {
          'tengah - 1': 'Isi yang belum diperiksa jadi di luar area.',
          'tengah + 1': 'Area bisa berhenti menyusut.',
          kiri: 'Sisa area terbuang tanpa diperiksa.',
        }),
        slot('`kiri` berhenti di posisi calon. Kapan calon itu jawabannya?', 'kiri < len(arr) and arr[kiri] == target', {
          'arr[kiri] == target': 'Kalau `target` terlalu besar, `arr[kiri]` di luar list: `IndexError`.',
          'kiri < len(arr)': 'Saat `target` tidak ada, posisi lain ikut dikembalikan.',
          'arr[tengah] == target': 'Untuk list kosong, `tengah` belum ada: error.',
        }),
      ],
      trace: openTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def cari_biner(arr, target):
    kiri = 0
    {{0}}
    {{1}}:
        tengah = (kiri + kanan) // 2
        {{2}}:
            kiri = tengah + 1
        else:
            {{3}}
    {{4}}:
        return kiri
    return -1`, 'py'),
      blanks: [
        slot('`kanan` mulai tepat di luar list.', 'kanan = len(arr)', {
          'kanan = 0': 'Area pencarian kosong sejak awal.',
          'kanan = target': '`target` adalah nilai, bukan posisi.',
          'kanan = len(arr) - 2': 'Isi terakhir tidak pernah terjangkau.',
        }),
        slot('Baris pembuka loop.', 'while kiri < kanan', {
          'while kiri <= kanan': 'Saat keduanya sama, loop bisa tidak berakhir atau membaca di luar list.',
          'if kiri < kanan': 'Hanya memeriksa satu kali.',
          'while kiri > kanan': 'Loop tidak pernah jalan.',
        }),
        slot('Nilai tengah terlalu kecil.', 'if arr[tengah] < target', {
          'if arr[tengah] <= target': '`target` di tengah ikut terbuang.',
          'if arr[tengah] > target': 'Yang dibuang justru area yang benar.',
          'if tengah < target': 'Yang dibandingkan posisinya, bukan isinya.',
        }),
        slot('Selain itu, tengah jadi batas luar.', 'kanan = tengah', {
          'kanan = tengah - 1': 'Isi yang belum diperiksa jadi di luar area.',
          'kiri = tengah': 'Area bisa berhenti menyusut.',
          'kanan = kiri': 'Sisa area terbuang tanpa diperiksa.',
        }),
        slot('Setelah loop, periksa calonnya.', 'if kiri < len(arr) and arr[kiri] == target', {
          'if arr[kiri] == target': 'Kalau `target` terlalu besar, `arr[kiri]` di luar list: `IndexError`.',
          'if kiri < len(arr)': 'Saat `target` tidak ada, posisi lain ikut dikembalikan.',
          'if kiri < len(arr) or arr[kiri] == target': '`or` cukup satu yang benar, jadi yang tidak ada ikut dianggap ketemu.',
        }),
      ],
      trace: openTrace,
    }],
  },
  practice: {
    read: {
      args: [DATA, 15],
      predict: js.practice.read.predict,
      purpose: slot('`kiri` dipakai untuk menyimpan apa?', 'Posisi paling kiri yang masih mungkin berisi `target`', {
        'Angka terkecil di `arr`': '`kiri` diawali `0`, padahal `0` tidak ada di `arr`. Isinya posisi.',
        'Banyaknya angka yang sudah diperiksa': '`kiri` melompat dari `0` ke `3` padahal baru satu angka yang diperiksa.',
      }),
      frameLines: [[2, 3], [4, 5, 6, 8, 9], [4, 5, 6, 8, 10, 11], [4, 5, 6, 7]],
    },
    test: [
      { ...js.practice.test[0], option: 'while kiri < kanan' },
      { ...js.practice.test[1], option: 'return target' },
    ],
    change: [
      {
        request: js.practice.change[0].request,
        tests: js.practice.change[0].tests,
        edits: [
          {
            line: 12,
            answer: 'return kiri',
            wrongHints: {
              'return kanan': 'Hasilnya kurang satu: `9` di `[3, 8, 11]` dijawab `1`, bukan `2`.',
              'return len(arr)': 'Hanya benar kalau `target` lebih besar dari semua angka.',
            },
          },
        ],
        lineHints: {
          4: 'Pencariannya sudah benar. Yang berubah hanya jawaban saat angkanya tidak ada.',
          7: 'Kalau angkanya ketemu, posisinya tetap yang dijawab.',
          9: '`kiri` sudah berjalan ke tempat yang benar. Tinggal dipakai setelah loop.',
          11: 'Cara membuang separuh kanan tidak berubah.',
        },
        missed: js.practice.change[0].missed,
        why: js.practice.change[0].why,
      },
      {
        request: 'Isi list sekarang dict dengan `id`, urut menurut `id`, misalnya `[{"id": 3}, {"id": 8}]`. `target` adalah `id` yang dicari, dan jawabannya tetap posisinya.',
        tests: js.practice.change[1].tests,
        edits: [
          {
            line: 6,
            answer: "if arr[tengah]['id'] == target:",
            wrongHints: {
              "if arr[tengah] == target['id']:": "`target` angka, jadi `target['id']` membuat kode error.",
              "if tengah['id'] == target:": "`tengah` hanya angka posisi, `tengah['id']` membuat kode error.",
            },
          },
          {
            line: 8,
            answer: "if arr[tengah]['id'] < target:",
            wrongHints: {
              "if arr[tengah] < target['id']:": "`target` angka, jadi `target['id']` membuat kode error.",
              "if arr['id'][tengah] < target:": "`arr` itu list, tidak bisa dibuka dengan `'id'`: kodenya error.",
            },
          },
        ],
        lineHints: {
          5: '`tengah` tetap angka posisi, dihitung dari `kiri` dan `kanan`.',
          9: '`kiri` menyimpan posisi, bukan isi list.',
          11: '`kanan` menyimpan posisi, bukan isi list.',
        },
        alsoOk: { 12: 'Bisa juga di sini, kalau `id` calonnya diperiksa setelah loop. Cara yang lebih ringkas: periksa `id` di dalam loop.' },
        missed: js.practice.change[1].missed,
        why: "Yang dibandingkan sekarang `id` milik isi tengah, bukan dict-nya. Posisi `kiri`, `kanan`, dan `tengah` tetap angka.",
      },
    ],
  },
  siblings: [
    {
      ...insert,
      fnName: 'posisi_sisip',
      mission: '`arr` terurut naik tanpa nilai kembar. Kembalikan posisi `target`; jika tidak ada, kembalikan posisi tempat ia harus disisipkan agar tetap terurut.',
      starterCode: 'def posisi_sisip(arr, target):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        'Yang dicari adalah posisi isi pertama yang tidak lebih kecil dari `target`.',
        'kiri = 0, kanan = panjang arr\nselama kiri < kanan:\n  tengah = titik tengah\n  jika arr[tengah] < target: kiri = tengah + 1\n  selain itu: kanan = tengah\nkembalikan kiri',
      ],
      tests: insert.tests.map((t) => (t.label === 'Array kosong' ? { ...t, label: 'List kosong' } : t)),
      approaches: [
        { id: 'binary', label: 'Binary search', complexity: 'O(log n)', pattern: binaryPattern },
        { id: 'linear', label: 'Cek satu per satu', complexity: 'O(n)', pattern: /\bfor\b|\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint],
      samples: [
        { name: 'Binary search', code: 'def posisi_sisip(arr, target):\n    kiri = 0\n    kanan = len(arr)\n    while kiri < kanan:\n        tengah = (kiri + kanan) // 2\n        if arr[tengah] < target:\n            kiri = tengah + 1\n        else:\n            kanan = tengah\n    return kiri', expectPass: true },
      ],
    },
    {
      ...root,
      fnName: 'akar_bulat',
      mission: 'Untuk bilangan bulat `n` yang tidak negatif, kembalikan akar kuadratnya dibulatkan ke bawah, tanpa `sqrt`, `isqrt`, atau `**`.',
      starterCode: 'def akar_bulat(n):\n    # tulis kodemu di sini\n    pass\n',
      approaches: [
        { id: 'binary', label: 'Binary search', complexity: 'O(log n)', pattern: binaryPattern },
        { id: 'linear', label: 'Coba satu per satu', complexity: 'O(√n)', pattern: /\bfor\b|\bwhile\b/ },
      ],
      bestPracticeRules: [noPrint, { id: 'no-sqrt', pattern: /sqrt|\*\*/, message: 'Soal ini melarang `sqrt` dan `**`. Cari jawabannya sendiri.', severity: 'bug' as const }],
      samples: [
        { name: 'Binary search', code: 'def akar_bulat(n):\n    kiri = 0\n    kanan = n\n    while kiri <= kanan:\n        tengah = (kiri + kanan) // 2\n        if tengah * tengah <= n:\n            kiri = tengah + 1\n        else:\n            kanan = tengah - 1\n    return kanan', expectPass: true },
      ],
    },
  ],
};

export default lesson;
