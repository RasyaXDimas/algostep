import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  '`arr` terurut naik tanpa nilai kembar. Kembalikan indeks `target`, atau `-1` jika tidak ada (termasuk saat `arr` kosong).';

const DATA = [3, 8, 11, 15, 20, 27];

const closedTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { target: 15, kiri: 0, kanan: 5, tengah: '-' }, array: DATA, pointers: { kiri: 0, kanan: 5 }, note: 'Cari `15`. Seluruh array masih mungkin.' },
  { stepLabel: 'Putaran 1', variables: { target: 15, kiri: 3, kanan: 5, tengah: 2 }, array: DATA, pointers: { tengah: 2, kiri: 3, kanan: 5 }, note: '`11 < 15`: indeks `0` sampai `2` dibuang.' },
  { stepLabel: 'Putaran 2', variables: { target: 15, kiri: 3, kanan: 3, tengah: 4 }, array: DATA, pointers: { kiri: 3, kanan: 3, tengah: 4 }, note: '`20 > 15`: indeks `4` dan `5` dibuang.' },
  { stepLabel: 'Putaran 3', variables: { target: 15, kiri: 3, kanan: 3, tengah: 3 }, array: DATA, pointers: { tengah: 3 }, note: '`arr[3]` adalah `15`, ketemu. Hasil: `3`.' },
];

// `kanan` is exclusive here: it starts one past the last index, so no pointer is drawn for it at first.
const openTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { target: 15, kiri: 0, kanan: 6, tengah: '-' }, array: DATA, pointers: { kiri: 0 }, note: 'Cari `15`. `kanan = 6` berada tepat di luar array.' },
  { stepLabel: 'Putaran 1', variables: { target: 15, kiri: 0, kanan: 3, tengah: 3 }, array: DATA, pointers: { kiri: 0, tengah: 3 }, note: '`15 < 15` salah: jawabannya di indeks `3` atau di kirinya.' },
  { stepLabel: 'Putaran 2', variables: { target: 15, kiri: 2, kanan: 3, tengah: 1 }, array: DATA, pointers: { tengah: 1, kiri: 2, kanan: 3 }, note: '`8 < 15`: buang sampai indeks `1`.' },
  { stepLabel: 'Putaran 3', variables: { target: 15, kiri: 3, kanan: 3, tengah: 2 }, array: DATA, pointers: { tengah: 2, kiri: 3, kanan: 3 }, note: '`11 < 15`: sekarang `kiri` bertemu `kanan`, loop berhenti.' },
  { stepLabel: 'Akhir', variables: { target: 15, kiri: 3, kanan: 3, tengah: 2 }, array: DATA, pointers: { kiri: 3 }, note: '`arr[3] === 15`. Hasil: `3`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const binaryPattern = /Math\.(floor|trunc)|>>|\/\s*2\b/;

const lesson: AlgorithmLesson = {
  id: 'binary-search',
  fnName: 'cariBiner',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function cariBiner(arr, target) {
  let kiri = {{0}};
  let kanan = {{1}};
  while (kiri <= kanan) {
    const tengah = Math.floor((kiri + kanan) / 2);
    if (arr[tengah] === target) return {{2}};
    if (arr[tengah] < target) {
      kiri = tengah + 1;
    } else {
      kanan = tengah - 1;
    }
  }
  return -1;
}`),
      blanks: [
        slot('Indeks paling kiri yang mungkin berisi `target`?', '0', {
          '1': 'Elemen pertama tidak pernah diperiksa.',
          target: '`target` adalah nilai, bukan indeks.',
        }),
        slot('Indeks paling kanan yang mungkin berisi `target`?', 'arr.length - 1', {
          'arr.length - 2': 'Elemen terakhir tidak pernah diperiksa.',
          '0': 'Area pencarian hanya elemen pertama.',
        }),
        slot('`target` ditemukan. Apa yang dikembalikan?', 'tengah', {
          target: '`target` sudah diketahui, yang dicari posisinya.',
          'arr[tengah]': 'Itu nilainya, bukan indeksnya.',
        }),
      ],
      trace: closedTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function cariBiner(arr, target) {
  let kiri = 0;
  let kanan = arr.length - 1;
  while (kiri {{0}} kanan) {
    const tengah = Math.floor((kiri + kanan) / 2);
    if (arr[tengah] {{1}} target) return tengah;
    if (arr[tengah] {{2}} target) {
      kiri = {{3}};
    } else {
      kanan = tengah - 1;
    }
  }
  return -1;
}`),
      blanks: [
        slot('Selama apa masih ada yang perlu diperiksa?', '<=', {
          '<': 'Saat tersisa satu elemen, ia tidak diperiksa.',
          '>=': 'Sudah salah sejak awal untuk lebih dari satu elemen.',
          '===': 'Hanya benar jika tersisa satu elemen.',
        }),
        slot('Kapan elemen tengah adalah jawabannya?', '===', {
          '!==': 'Terbalik: yang bukan `target` malah dikembalikan.',
          '=': '`=` mengisi nilai, isi array jadi rusak.',
          '<': 'Lebih kecil belum berarti ketemu.',
        }),
        slot('Kapan `target` pasti ada di sebelah kanan?', '<', {
          '>': 'Jika tengah lebih besar, `target` ada di kiri.',
          '===': 'Kasus sama sudah ditangani di baris atas.',
          '>=': 'Jika tengah lebih besar, `target` ada di kiri.',
        }),
        slot('Elemen tengah sudah diperiksa. Batas kiri yang baru?', 'tengah + 1', {
          tengah: 'Area bisa berhenti menyusut: loop tanpa akhir.',
          'tengah - 1': 'Mundur ke area yang harusnya dibuang.',
          kanan: 'Sisa area terbuang tanpa diperiksa.',
        }),
      ],
      trace: closedTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function cariBiner(arr, target) {
  let kiri = 0;
  let kanan = {{0}};
  while ({{1}}) {
    const tengah = {{2}};
    if (arr[tengah] === target) return tengah;
    if ({{3}}) {
      kiri = {{4}};
    } else {
      kanan = {{5}};
    }
  }
  return -1;
}`),
      blanks: [
        slot('Indeks terakhir array?', 'arr.length - 1', {
          'arr.length - 2': 'Elemen terakhir terlewat.',
          '0': 'Area pencarian hanya elemen pertama.',
          target: '`target` adalah nilai, bukan indeks.',
        }),
        slot('Selama apa pencarian berlanjut?', 'kiri <= kanan', {
          'kiri < kanan': 'Elemen terakhir yang tersisa tidak diperiksa.',
          'kiri > kanan': 'Salah sejak awal.',
          'arr[kiri] < target': 'Loop berhenti begitu `arr[kiri]` sama dengan `target`, sebelum sempat dikembalikan.',
        }),
        slot('Indeks di tengah area pencarian?', 'Math.floor((kiri + kanan) / 2)', {
          '(kiri + kanan) / 2': 'Bisa jadi pecahan, `arr[2.5]` tidak ada.',
          'Math.floor(kanan / 2)': '`kiri` diabaikan, tengah bisa jatuh di luar area.',
          'Math.floor((kanan - kiri) / 2)': 'Itu setengah lebar area, bukan posisi tengahnya.',
        }),
        slot('Syarat untuk mencari di sebelah kanan?', 'arr[tengah] < target', {
          'arr[tengah] > target': 'Terbalik: saat itu `target` ada di kiri.',
          'tengah < target': 'Yang dibandingkan nilainya, bukan indeksnya.',
          'arr[kiri] < target': 'Keputusan diambil dari elemen tengah.',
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
      lines: codeLines(`function cariBiner(arr, target) {
  let kiri = 0;
  {{0}};
  {{1}} {
    {{2}};
    {{3}};
    if (arr[tengah] < target) {
      {{4}};
    } else {
      {{5}};
    }
  }
  return -1;
}`),
      blanks: [
        slot('Baris untuk batas kanan.', 'let kanan = arr.length - 1', {
          'let kanan = arr.length - 2': 'Elemen terakhir terlewat.',
          'const kanan = arr.length - 1': '`const` tidak bisa digeser nanti.',
          'let kanan = target': '`target` adalah nilai, bukan indeks.',
        }),
        slot('Baris pembuka loop.', 'while (kiri <= kanan)', {
          'while (kiri < kanan)': 'Elemen terakhir yang tersisa tidak diperiksa.',
          'if (kiri <= kanan)': 'Hanya memeriksa satu kali.',
          'while (kiri >= kanan)': 'Salah sejak awal untuk lebih dari satu elemen.',
        }),
        slot('Baris yang menghitung titik tengah.', 'const tengah = Math.floor((kiri + kanan) / 2)', {
          'const tengah = (kiri + kanan) / 2': 'Indeks bisa jadi pecahan.',
          'const tengah = Math.floor(kanan / 2)': '`kiri` diabaikan.',
          'const tengah = Math.floor(arr.length / 2)': 'Tengahnya tidak pernah berpindah.',
        }),
        slot('Baris saat jawabannya ada di tengah.', 'if (arr[tengah] === target) return tengah', {
          'if (tengah === target) return tengah': 'Membandingkan indeks, bukan nilainya.',
          'if (arr[tengah] === target) return target': 'Diminta indeks, bukan nilai.',
          'if (arr[tengah] !== target) return -1': 'Menyerah setelah satu kali periksa.',
        }),
        slot('`target` lebih besar dari nilai tengah.', 'kiri = tengah + 1', {
          'kiri = tengah': 'Area bisa berhenti menyusut: loop tanpa akhir.',
          'kanan = tengah - 1': 'Yang dibuang justru area yang benar.',
          'kiri = tengah - 1': 'Mundur ke area yang harusnya dibuang.',
        }),
        slot('`target` lebih kecil dari nilai tengah.', 'kanan = tengah - 1', {
          'kanan = tengah': 'Saat `target` tidak ada, loop bisa tanpa akhir.',
          'kiri = tengah + 1': 'Yang dibuang justru area yang benar.',
          'kanan = tengah + 1': 'Area tidak menyusut dengan benar.',
        }),
      ],
      trace: closedTrace,
    },
    prehard: {
      mission,
      headerLine: 'function cariBiner(arr, target) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(chain([
        ['let', 'Siapkan batas kiri yang nanti digeser.', { const: '`const` tidak bisa digeser.', var: 'Hindari `var`.', return: 'Belum ada hasil.' }],
        ['kiri', 'Nama batas kiri.', { arr: 'Sudah dipakai parameter.', target: 'Sudah dipakai parameter.', tengah: '`tengah` dihitung di dalam loop.' }],
        ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '<': 'Ini bukan kondisi.' }],
        ['0', 'Indeks pertama.', { '1': 'Elemen pertama terlewat.', '-1': 'Indeks `-1` tidak ada.', target: '`target` bukan indeks.' }],
        ';',
        ['let', 'Siapkan batas kanan.', { const: '`const` tidak bisa digeser.', var: 'Hindari `var`.', if: 'Belum ada yang diperiksa.' }],
        ['kanan', 'Nama batas kanan.', { kiri: 'Sudah dipakai.', arr: 'Sudah dipakai parameter.', tengah: '`tengah` dihitung di dalam loop.' }],
        ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '-=': 'Variabel baru belum punya nilai.', '>': 'Ini bukan kondisi.' }],
        ['arr.length - 1', 'Indeks terakhir.', { 'arr.length - 2': 'Elemen terakhir terlewat.', '0': 'Area hanya elemen pertama.', target: '`target` bukan indeks.' }],
        ';',
        ['while', 'Ulangi selama area masih ada.', { if: '`if` hanya sekali.', for: 'Loop ini hanya butuh satu syarat.', return: 'Belum ada hasil.' }],
        '(',
        ['kiri', 'Batas yang di kiri perbandingan.', { tengah: 'Belum dihitung.', arr: 'Bandingkan dua batas.', target: 'Bandingkan dua batas.' }],
        ['<=', 'Masih boleh sama.', { '<': 'Elemen terakhir yang tersisa terlewat.', '>': 'Salah sejak awal.', '===': 'Hanya saat tersisa satu.' }],
        ['kanan', 'Batas satunya.', { 'arr.length': 'Batas kanan berubah-ubah.', target: '`target` bukan indeks.', tengah: 'Belum dihitung.' }],
        ')', '{',
        ['const', 'Titik tengah dihitung baru tiap putaran.', { return: 'Belum ketemu.', if: 'Hitung dulu.', var: 'Hindari `var`.' }],
        ['tengah', 'Nama titik tengah.', { kiri: 'Sudah dipakai.', kanan: 'Sudah dipakai.', target: 'Sudah dipakai parameter.' }],
        ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '<': 'Ini bukan kondisi.' }],
        ['Math.floor', 'Bulatkan ke bawah.', { 'Math.abs': 'Tidak membulatkan.', 'Math.sqrt': 'Itu akar kuadrat.', 'Math.max': 'Tidak membulatkan.' }],
        '(', '(',
        ['kiri', 'Ujung pertama.', { arr: 'Yang dirata-rata indeks.', target: '`target` bukan indeks.', tengah: 'Sedang dihitung.' }],
        ['+', 'Jumlahkan kedua ujung.', { '-': 'Itu setengah lebar area.', '*': 'Rata-rata memakai jumlah.', '/': 'Pembagiannya nanti.' }],
        ['kanan', 'Ujung kedua.', { 'arr.length': 'Batas kanan berubah-ubah.', target: '`target` bukan indeks.', tengah: 'Sedang dihitung.' }],
        ')',
        ['/', 'Ambil setengahnya.', { '*': 'Jadi melewati array.', '%': 'Itu sisa bagi.', '-': 'Bukan setengahnya.' }],
        ['2', 'Dibagi berapa?', { '1': 'Itu belum setengah.', '0': 'Membagi dengan nol menghasilkan `Infinity`, bukan titik tengah.', kanan: 'Rata-rata dibagi banyaknya angka, yaitu dua, bukan `kanan`.' }],
        ')', ';',
        ['if', 'Cek apakah sudah ketemu.', { while: 'Cukup sekali per putaran.', for: 'Tidak perlu loop lagi.', return: 'Periksa dulu.' }],
        '(',
        ['arr[tengah]', 'Nilai di tengah.', { tengah: 'Itu indeksnya.', arr: 'Itu seluruh array.', 'arr[kiri]': 'Yang diperiksa elemen tengah.' }],
        ['===', 'Harus tepat sama.', { '=': '`=` mengisi nilai.', '!==': 'Terbalik.', '<': 'Belum berarti ketemu.' }],
        ['target', 'Nilai yang dicari.', { tengah: 'Itu indeks.', kiri: 'Itu indeks.', '-1': '`-1` untuk tidak ketemu.' }],
        ')',
        ['return', 'Ketemu. Selesai.', { break: 'Akan lanjut ke `return -1`.', continue: 'Malah terus mencari.', const: 'Tidak perlu variabel.' }],
        ['tengah', 'Apa yang dikembalikan?', { target: 'Diminta posisinya.', 'arr[tengah]': 'Itu nilainya.', '-1': '`-1` untuk tidak ketemu.' }],
        ';',
        ['if', 'Tentukan sisi mana yang dibuang.', { while: 'Cukup sekali.', for: 'Tidak perlu loop.', return: 'Belum selesai.' }],
        '(',
        ['arr[tengah]', 'Nilai pembandingnya.', { tengah: 'Itu indeks.', arr: 'Itu seluruh array.', 'arr[kanan]': 'Yang dibandingkan elemen tengah.' }],
        ['<', 'Kapan `target` ada di kanan?', { '>': 'Saat itu `target` ada di kiri.', '=': '`=` mengisi nilai.', '===': 'Sudah ditangani di atas.' }],
        ['target', 'Dibandingkan dengan apa?', { tengah: 'Itu indeks.', kanan: 'Itu indeks.', kiri: 'Itu indeks.' }],
        ')', '{',
        ['kiri', 'Batas mana yang digeser?', { kanan: 'Area yang benar malah terbuang.', tengah: '`tengah` dibuat `const`.', target: '`target` tidak diubah.' }],
        ['=', 'Ganti nilainya.', { '===': '`===` membandingkan.', '+=': 'Nilai lamanya ikut ditambahkan.', '<': 'Ini bukan kondisi.' }],
        ['tengah + 1', 'Posisi barunya?', { tengah: 'Bisa loop tanpa akhir.', 'tengah - 1': 'Mundur ke area buangan.', 'kanan + 1': 'Semua area terbuang.' }],
        ';', '}',
        ['else', 'Kalau tidak, `target` ada di kiri.', { return: 'Belum selesai.', for: 'Tidak perlu loop.', while: 'Tidak perlu loop.' }],
        '{',
        ['kanan', 'Batas mana yang digeser?', { kiri: 'Area yang benar malah terbuang.', tengah: '`tengah` dibuat `const`.', arr: 'Array tidak diubah.' }],
        ['=', 'Ganti nilainya.', { '===': '`===` membandingkan.', '-=': 'Nilai lamanya ikut dihitung.', '>': 'Ini bukan kondisi.' }],
        ['tengah - 1', 'Posisi barunya?', { tengah: 'Bisa loop tanpa akhir.', 'tengah + 1': 'Area tidak menyusut benar.', 'kiri - 1': 'Semua area terbuang.' }],
        ';', '}', '}',
        ['return', 'Area habis.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel.', if: 'Tidak ada lagi yang diperiksa.' }],
        ['-1', 'Tanda tidak ditemukan.', { '0': '`0` adalah indeks yang sah.', kiri: 'Itu indeks di array.', false: 'Diminta `-1`.' }],
        ';',
      ]),
        's9',
        {
          closed: 'Kali ini batas kanan masih termasuk area pencarian. Isinya?',
          halfopen: 'Kali ini batas kanan berada tepat di luar area pencarian. Isinya?',
        },
        'arr.length',
        { '0': 'Area pencarian tidak menjangkau seluruh array.', target: '`target` bukan indeks.' },
        [
          ';',
          ['while', 'Ulangi selama area masih ada.', { if: '`if` hanya sekali.', for: 'Loop ini hanya butuh satu syarat.', return: 'Belum ada hasil.' }],
          '(',
          ['kiri', 'Batas yang di kiri perbandingan.', { tengah: 'Belum dihitung.', arr: 'Bandingkan dua batas.', target: 'Bandingkan dua batas.' }],
          ['<', 'Selama apa area masih berisi?', { '<=': 'Saat kedua batas sama, area sudah kosong dan loop bisa tidak berhenti.', '>': 'Salah sejak awal.', '===': 'Salah sejak awal jika array tidak kosong.' }],
          ['kanan', 'Batas satunya.', { 'arr.length': 'Batas kanan berubah-ubah.', target: '`target` bukan indeks.', tengah: 'Belum dihitung.' }],
          ')', '{',
          ['const', 'Titik tengah dihitung baru tiap putaran.', { return: 'Belum ketemu.', if: 'Hitung dulu.', var: 'Hindari `var`.' }],
          ['tengah', 'Nama titik tengah.', { kiri: 'Sudah dipakai.', kanan: 'Sudah dipakai.', target: 'Sudah dipakai parameter.' }],
          ['=', 'Isi nilainya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '<': 'Ini bukan kondisi.' }],
          ['Math.floor', 'Bulatkan ke bawah.', { 'Math.abs': 'Tidak membulatkan.', 'Math.sqrt': 'Itu akar kuadrat.', 'Math.max': 'Tidak membulatkan.' }],
          '(', '(',
          ['kiri', 'Ujung pertama.', { arr: 'Yang dirata-rata indeks.', target: '`target` bukan indeks.', tengah: 'Sedang dihitung.' }],
          ['+', 'Jumlahkan kedua ujung.', { '-': 'Itu setengah lebar area.', '*': 'Rata-rata memakai jumlah.', '/': 'Pembagiannya nanti.' }],
          ['kanan', 'Ujung kedua.', { 'arr.length': 'Batas kanan berubah-ubah.', target: '`target` bukan indeks.', tengah: 'Sedang dihitung.' }],
          ')',
          ['/', 'Ambil setengahnya.', { '*': 'Jadi melewati array.', '%': 'Itu sisa bagi.', '-': 'Bukan setengahnya.' }],
          ['2', 'Dibagi berapa?', { '1': 'Itu belum setengah.', '0': 'Membagi dengan nol menghasilkan `Infinity`, bukan titik tengah.', kanan: 'Rata-rata dibagi banyaknya angka, yaitu dua, bukan `kanan`.' }],
          ')', ';',
          ['if', 'Cek nilai tengah, sekali saja.', { for: 'Tidak perlu loop lagi.', return: 'Periksa dulu.', else: 'Belum ada `if` sebelumnya.' }],
          '(',
          ['arr[tengah]', 'Nilai di tengah.', { tengah: 'Itu indeksnya.', arr: 'Itu seluruh array.', 'arr[kiri]': 'Yang diperiksa elemen tengah.' }],
          ['<', 'Kapan elemen tengah boleh dibuang bersama sisi kirinya?', { '>': 'Saat itu `target` ada di kiri.', '<=': '`target` di tengah ikut terbuang.', '===': 'Yang cocok tidak boleh dibuang.' }],
          ['target', 'Dibandingkan dengan apa?', { tengah: 'Itu indeks.', kanan: 'Itu indeks.', kiri: 'Itu indeks.' }],
          ')',
          ['kiri', 'Batas mana yang digeser?', { kanan: 'Area yang benar malah terbuang.', tengah: '`tengah` dibuat `const`.', target: '`target` tidak diubah.' }],
          ['=', 'Ganti nilainya.', { '===': '`===` membandingkan.', '+=': 'Nilai lamanya ikut ditambahkan.', '<': 'Ini bukan kondisi.' }],
          ['tengah + 1', 'Posisi barunya?', { tengah: 'Area bisa berhenti menyusut.', 'tengah - 1': 'Mundur ke area buangan.', 'kanan + 1': 'Semua area terbuang.' }],
          ';',
          ['else', 'Kalau tidak, batas satunya yang pindah.', { return: 'Belum selesai.', for: 'Tidak perlu loop.', while: 'Tidak perlu loop.' }],
          ['kanan', 'Batas mana yang digeser?', { kiri: 'Area yang benar malah terbuang.', tengah: '`tengah` dibuat `const`.', arr: 'Array tidak diubah.' }],
          ['=', 'Ganti nilainya.', { '===': '`===` membandingkan.', '-=': 'Nilai lamanya ikut dihitung.', '>': 'Ini bukan kondisi.' }],
          ['tengah', 'Elemen yang baru diperiksa masih mungkin jawaban. Batas luar barunya?', { 'tengah - 1': 'Elemen yang belum diperiksa jadi di luar area.', 'tengah + 1': 'Area bisa berhenti menyusut.', kiri: 'Sisa area terbuang tanpa diperiksa.' }],
          ';', '}',
          ['return', 'Area habis, periksa calon yang tersisa.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel.', while: 'Loop sudah selesai.' }],
          ['arr[kiri]', 'Nilai di posisi calon.', { kiri: 'Itu indeksnya.', arr: 'Itu seluruh array.', 'arr[tengah]': '`tengah` hanya ada di dalam loop.' }],
          ['===', 'Harus tepat sama.', { '!==': 'Terbalik.', '=': '`=` mengisi nilai.', '<': 'Lebih kecil belum berarti ketemu.' }],
          ['target', 'Nilai yang dicari.', { tengah: '`tengah` hanya ada di dalam loop.', kiri: 'Itu indeks.', '-1': '`-1` untuk tidak ketemu.' }],
          ['?', 'Pilih hasil berdasarkan syarat itu.', { '&&': 'Hasilnya bisa `false`, bukan `-1`.', '||': 'Itu memberi `true` saat cocok, bukan posisi.', ':': '`:` baru dipakai untuk pilihan kedua.' }],
          ['kiri', 'Hasil jika cocok?', { target: 'Diminta posisinya.', 'arr[kiri]': 'Itu nilainya.', '-1': '`-1` untuk tidak ketemu.' }],
          [':', 'Pisahkan pilihan kedua.', { '?': '`?` sudah dipakai untuk pilihan pertama.', ';': 'Pilihan kedua belum ditulis.', ',': 'Kedua pilihan tidak dipisah koma.' }],
          ['-1', 'Tanda tidak ditemukan.', { '0': '`0` adalah indeks yang sah.', kiri: 'Itu indeks di array.', false: 'Diminta `-1`.' }],
          ';',
        ],
      ),
      pool: [],
      traceByBranch: { closed: closedTrace, halfopen: openTrace },
    },
    hard: {
      mission,
      starterCode: 'function cariBiner(arr, target) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Karena array terurut, satu kali melihat elemen tengah cukup untuk membuang separuh kemungkinan.',
        'kiri = 0, kanan = indeks terakhir\nselama kiri <= kanan:\n  tengah = rata-rata kiri dan kanan, bulatkan ke bawah\n  jika arr[tengah] = target: kembalikan tengah\n  jika arr[tengah] < target: kiri = tengah + 1\n  selain itu: kanan = tengah - 1\nkembalikan -1',
      ],
      tests: [
        { label: '[3, 8, 11, 15, 20, 27], cari 20', args: [[3, 8, 11, 15, 20, 27], 20], expected: 4 },
        { label: 'Paling depan: cari 3', args: [[3, 8, 11, 15, 20, 27], 3], expected: 0, isEdgeCase: true },
        { label: 'Paling belakang: cari 27', args: [[3, 8, 11, 15, 20, 27], 27], expected: 5, isEdgeCase: true },
        { label: 'Satu elemen: [7], cari 7', args: [[7], 7], expected: 0, isEdgeCase: true },
        { label: 'Tidak ada: [4, 9], cari 5', args: [[4, 9], 5], expected: -1 },
        { label: 'Array kosong', args: [[], 1], expected: -1, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[10, 20, 30, 40], cari 5', args: [[10, 20, 30, 40], 5], expected: -1 },
        { label: '[10, 20, 30, 40], cari 55', args: [[10, 20, 30, 40], 55], expected: -1 },
        { label: '[2, 6, 7, 14, 18, 21, 25], cari 6', args: [[2, 6, 7, 14, 18, 21, 25], 6], expected: 1 },
        { label: '[-9, -4, 0, 6, 12], cari 0', args: [[-9, -4, 0, 6, 12], 0], expected: 2 },
      ],
      approaches: [
        { id: 'binary', label: 'Binary search', complexity: 'O(log n)', pattern: binaryPattern },
        { id: 'linear', label: 'Cek satu per satu', complexity: 'O(n)', pattern: /\bfor\b|\bwhile\b|indexOf|findIndex/, note: 'Benar, tetapi belum memanfaatkan urutan. Coba buang separuh tiap langkah.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Binary search',
          code: 'function cariBiner(arr, target) {\n  let kiri = 0;\n  let kanan = arr.length - 1;\n  while (kiri <= kanan) {\n    const tengah = Math.floor((kiri + kanan) / 2);\n    if (arr[tengah] === target) return tengah;\n    if (arr[tengah] < target) kiri = tengah + 1;\n    else kanan = tengah - 1;\n  }\n  return -1;\n}',
          expectPass: true,
        },
        { name: 'Linear', code: 'function cariBiner(arr, target) {\n  return arr.indexOf(target);\n}', expectPass: true },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function cariBiner(arr, target) {
  let kiri = 0;
  let kanan = {{0}};
  while (kiri {{1}} kanan) {
    const tengah = Math.floor((kiri + kanan) / 2);
    if (arr[tengah] {{2}} target) kiri = tengah + 1;
    else kanan = {{3}};
  }
  return arr[kiri] === target ? kiri : -1;
}`),
      blanks: [
        slot('Di versi ini `kanan` tepat satu langkah di luar area. Isinya?', 'arr.length', {
          '0': 'Area pencarian kosong sejak awal.',
          target: '`target` adalah nilai, bukan indeks.',
          'arr.length - 2': 'Elemen terakhir tidak pernah terjangkau.',
        }),
        slot('Selama apa area masih berisi?', '<', {
          '<=': 'Saat `kiri` sama dengan `kanan`, loop bisa tidak pernah berakhir.',
          '>': 'Salah sejak awal.',
          '===': 'Salah sejak awal jika array tidak kosong.',
        }),
        slot('Kapan elemen tengah pasti bukan jawaban dan boleh dibuang ke kiri?', '<', {
          '<=': '`target` di tengah ikut terbuang.',
          '>': 'Terbalik: yang dibuang sisi yang salah.',
          '===': '`target` malah dilompati.',
        }),
        slot('Elemen yang baru diperiksa masih mungkin jawaban. Batas luar barunya?', 'tengah', {
          'tengah - 1': '`tengah - 1` jadi di luar area, padahal belum diperiksa.',
          kiri: 'Sisa area terbuang tanpa diperiksa.',
          kanan: 'Area tidak menyusut: loop tanpa akhir.',
        }),
      ],
      trace: openTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function cariBiner(arr, target) {
  let kiri = 0;
  let kanan = {{0}};
  while ({{1}}) {
    const tengah = Math.floor((kiri + kanan) / 2);
    if ({{2}}) kiri = {{3}};
    else kanan = {{4}};
  }
  return {{5}};
}`),
      blanks: [
        slot('`kanan` mulai tepat di luar array. Isinya?', 'arr.length', {
          '0': 'Area pencarian kosong sejak awal.',
          target: '`target` adalah nilai, bukan indeks.',
          'arr.length - 2': 'Elemen terakhir tidak pernah terjangkau.',
        }),
        slot('Selama apa pencarian berlanjut?', 'kiri < kanan', {
          'kiri <= kanan': 'Saat keduanya sama, loop bisa tidak pernah berakhir.',
          'kiri > kanan': 'Salah sejak awal.',
          'kiri === kanan': 'Salah sejak awal jika array tidak kosong.',
        }),
        slot('Kapan elemen tengah boleh dibuang bersama sisi kirinya?', 'arr[tengah] < target', {
          'arr[tengah] <= target': '`target` di tengah ikut terbuang.',
          'arr[tengah] > target': 'Terbalik.',
          'tengah < target': 'Yang dibandingkan nilainya, bukan indeksnya.',
        }),
        slot('Batas kiri yang baru?', 'tengah + 1', {
          tengah: 'Area bisa berhenti menyusut: loop tanpa akhir.',
          'tengah - 1': 'Mundur ke area yang harusnya dibuang.',
          kanan: 'Sisa area terbuang tanpa diperiksa.',
        }),
        slot('Batas luar yang baru?', 'tengah', {
          'tengah - 1': 'Elemen yang belum diperiksa jadi di luar area.',
          'tengah + 1': 'Area bisa berhenti menyusut.',
          kiri: 'Sisa area terbuang tanpa diperiksa.',
        }),
        slot('`kiri` berhenti di posisi calon. Apa hasilnya?', 'arr[kiri] === target ? kiri : -1', {
          kiri: 'Saat `target` tidak ada, indeks lain ikut dikembalikan.',
          'arr[kiri] === target ? target : -1': 'Diminta indeks, bukan nilai.',
          'arr[tengah] === target ? tengah : -1': '`tengah` hanya ada di dalam loop: error.',
        }),
      ],
      trace: openTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function cariBiner(arr, target) {
  let kiri = 0;
  {{0}};
  {{1}} {
    const tengah = Math.floor((kiri + kanan) / 2);
    {{2}};
    {{3}};
  }
  {{4}};
}`),
      blanks: [
        slot('`kanan` mulai tepat di luar array.', 'let kanan = arr.length', {
          'let kanan = 0': 'Area pencarian kosong sejak awal.',
          'const kanan = arr.length': '`const` tidak bisa digeser nanti.',
          'let kanan = arr.length - 2': 'Elemen terakhir tidak pernah terjangkau.',
        }),
        slot('Baris pembuka loop.', 'while (kiri < kanan)', {
          'while (kiri <= kanan)': 'Saat keduanya sama, loop bisa tidak pernah berakhir.',
          'if (kiri < kanan)': 'Hanya memeriksa satu kali.',
          'while (kiri > kanan)': 'Salah sejak awal.',
        }),
        slot('Nilai tengah terlalu kecil.', 'if (arr[tengah] < target) kiri = tengah + 1', {
          'if (arr[tengah] < target) kiri = tengah': 'Area bisa berhenti menyusut.',
          'if (arr[tengah] <= target) kiri = tengah + 1': '`target` di tengah ikut terbuang.',
          'if (arr[tengah] > target) kiri = tengah + 1': 'Yang dibuang justru area yang benar.',
        }),
        slot('Selain itu, tengah jadi batas luar.', 'else kanan = tengah', {
          'else kanan = tengah - 1': 'Elemen yang belum diperiksa jadi di luar area.',
          'else kiri = tengah': 'Area bisa berhenti menyusut.',
          'else kanan = kiri': 'Sisa area terbuang tanpa diperiksa.',
        }),
        slot('Baris setelah loop selesai.', 'return arr[kiri] === target ? kiri : -1', {
          'return kiri': 'Saat `target` tidak ada, indeks lain ikut dikembalikan.',
          'return -1': 'Yang ketemu pun dianggap tidak ada.',
          'return arr[kiri]': 'Itu nilainya, bukan indeks.',
        }),
      ],
      trace: openTrace,
    }],
  },
  practice: {
    read: {
      args: [DATA, 15],
      predict: { answer: 3, wrong: [4, 15] },
      purpose: slot('`kiri` dipakai untuk menyimpan apa?', 'Posisi paling kiri yang masih mungkin berisi `target`', {
        'Angka terkecil di `arr`': '`kiri` diawali `0`, padahal `0` tidak ada di `arr`. Isinya posisi.',
        'Banyaknya angka yang sudah diperiksa': '`kiri` melompat dari `0` ke `3` padahal baru satu angka yang diperiksa.',
      }),
      frameLines: [[2, 3], [4, 5, 6, 7, 8], [4, 5, 6, 7, 9, 10], [4, 5, 6]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'while (kiri < kanan)',
        inputs: [
          { args: [DATA, 20], got: 4, expected: 4 },
          { args: [DATA, 27], got: -1, expected: 5 },
          { args: [DATA, 3], got: 0, expected: 0 },
        ],
      },
      {
        tier: 'challenge',
        blank: 3,
        option: 'if (arr[tengah] === target) return target',
        inputs: [
          { args: [[3, 8, 11, 15], 9], got: -1, expected: -1 },
          { args: [[0, 1, 2, 3, 4], 3], got: 3, expected: 3 },
          { args: [[3, 8, 11, 15], 11], got: 11, expected: 2 },
        ],
      },
    ],
    change: [
      {
        request: 'Kalau `target` tidak ada, jangan jawab `-1`. Jawab posisi tempat ia harus disisipkan supaya daftarnya tetap urut. Contoh: `9` di `[3, 8, 11]` → `2`.',
        tests: [
          { args: [[3, 8, 11], 8], expected: 1 },
          { args: [[3, 8, 11], 9], expected: 2 },
          { args: [[3, 8, 11, 15], 9], expected: 2 },
          { args: [[3, 8, 11], 1], expected: 0 },
          { args: [[3, 8, 11], 20], expected: 3 },
          { args: [[], 5], expected: 0 },
        ],
        edits: [
          {
            line: 13,
            answer: 'return kiri;',
            wrongHints: {
              'return kanan;': 'Hasilnya kurang satu: `9` di `[3, 8, 11]` dijawab `1`, bukan `2`.',
              'return arr.length;': 'Hanya benar kalau `target` lebih besar dari semua angka.',
            },
          },
        ],
        lineHints: {
          4: 'Pencariannya sudah benar. Yang berubah hanya jawaban saat angkanya tidak ada.',
          6: 'Kalau angkanya ketemu, posisinya tetap yang dijawab.',
          8: '`kiri` sudah berjalan ke tempat yang benar. Tinggal dipakai setelah loop.',
          10: 'Cara membuang separuh kanan tidak berubah.',
        },
        missed: 'Coba angka yang tidak ada, misalnya `9` di `[3, 8, 11]`, dan juga daftar kosong.',
        why: 'Saat loop selesai tanpa ketemu, semua angka sebelum posisi `kiri` lebih kecil dari `target`, sisanya lebih besar. Jadi `kiri` tempat sisipannya.',
      },
      {
        request: 'Isi daftarnya sekarang object dengan `id`, urut menurut `id`, misalnya `[{ id: 3 }, { id: 8 }]`. `target` adalah `id` yang dicari, dan jawabannya tetap posisinya.',
        tests: [
          { args: [[{ id: 3 }, { id: 8 }, { id: 11 }, { id: 15 }], 15], expected: 3 },
          { args: [[{ id: 3 }, { id: 8 }, { id: 11 }, { id: 15 }], 3], expected: 0 },
          { args: [[{ id: 3 }, { id: 8 }, { id: 11 }, { id: 15 }], 9], expected: -1 },
          { args: [[], 3], expected: -1 },
        ],
        edits: [
          {
            line: 6,
            answer: 'if (arr[tengah].id === target) return tengah;',
            wrongHints: {
              'if (arr[tengah] === target.id) return tengah;': '`target` sudah berupa angka, jadi `target.id` kosong dan tidak pernah cocok.',
              'if (tengah.id === target) return tengah;': '`tengah` hanya angka posisi, tidak punya `id`. Tidak pernah cocok.',
            },
          },
          {
            line: 7,
            answer: 'if (arr[tengah].id < target) {',
            wrongHints: {
              'if (arr[tengah] < target.id) {': '`target.id` tidak ada, jadi selalu salah dan sisi kanan tidak pernah dicari.',
              'if (tengah.id < target) {': '`tengah.id` tidak ada, jadi selalu salah dan sisi kanan tidak pernah dicari.',
            },
          },
        ],
        lineHints: {
          5: '`tengah` tetap angka posisi, dihitung dari `kiri` dan `kanan`.',
          8: '`kiri` menyimpan posisi, bukan isi daftar.',
          10: '`kanan` menyimpan posisi, bukan isi daftar.',
        },
        alsoOk: {
          13: 'Bisa juga di sini, dengan memeriksa `id` setelah loop. Cara yang lebih ringkas: periksa `id` di dalam loop.',
        },
        missed: 'Coba cari `id` yang ada di sebelah kiri, di kanan, dan di tengah daftar.',
        why: 'Yang dibandingkan sekarang `id` milik isi tengah, bukan object-nya. Posisi `kiri`, `kanan`, dan `tengah` tetap angka.',
      },
    ],
  },
  siblings: [
    {
      id: 'search-insert',
      title: 'Cari Tempat Sisipan',
      fnName: 'posisiSisip',
      leetcode: { number: 35, slug: 'search-insert-position' },
      mission: '`arr` terurut naik tanpa nilai kembar. Kembalikan indeks `target`; jika tidak ada, kembalikan indeks tempat ia harus disisipkan agar tetap terurut.',
      starterCode: 'function posisiSisip(arr, target) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Yang dicari adalah posisi elemen pertama yang tidak lebih kecil dari `target`.',
        'kiri = 0, kanan = panjang arr\nselama kiri < kanan:\n  tengah = titik tengah\n  jika arr[tengah] < target: kiri = tengah + 1\n  selain itu: kanan = tengah\nkembalikan kiri',
      ],
      tests: [
        { label: '[2, 5, 9, 12], sisipkan 7', args: [[2, 5, 9, 12], 7], expected: 2 },
        { label: '[2, 5, 9, 12], cari 12', args: [[2, 5, 9, 12], 12], expected: 3 },
        { label: 'Paling depan: [4, 6], 1', args: [[4, 6], 1], expected: 0, isEdgeCase: true },
        { label: 'Paling belakang: [4, 6], 10', args: [[4, 6], 10], expected: 2, isEdgeCase: true },
        { label: 'Array kosong', args: [[], 3], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[-8, -3, 0, 14, 30], -5', args: [[-8, -3, 0, 14, 30], -5], expected: 1 },
        { label: '[11, 22, 33], 11', args: [[11, 22, 33], 11], expected: 0 },
      ],
      approaches: [
        { id: 'binary', label: 'Binary search', complexity: 'O(log n)', pattern: binaryPattern },
        { id: 'linear', label: 'Cek satu per satu', complexity: 'O(n)', pattern: /\bfor\b|\bwhile\b|findIndex|filter/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Binary search', code: 'function posisiSisip(arr, target) {\n  let kiri = 0;\n  let kanan = arr.length;\n  while (kiri < kanan) {\n    const tengah = Math.floor((kiri + kanan) / 2);\n    if (arr[tengah] < target) kiri = tengah + 1;\n    else kanan = tengah;\n  }\n  return kiri;\n}', expectPass: true },
      ],
    },
    {
      id: 'sqrt-int',
      title: 'Akar Kuadrat Bulat',
      fnName: 'akarBulat',
      leetcode: { number: 69, slug: 'sqrtx' },
      mission: 'Untuk bilangan bulat `n` yang tidak negatif, kembalikan akar kuadratnya dibulatkan ke bawah, tanpa `Math.sqrt` atau `**`.',
      starterCode: 'function akarBulat(n) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Jawabannya ada di antara `0` dan `n`. Jika `x * x` terlalu besar, semua angka di atas `x` juga terlalu besar.',
        'kiri = 0, kanan = n\nselama kiri <= kanan:\n  tengah = titik tengah\n  jika tengah * tengah <= n: kiri = tengah + 1\n  selain itu: kanan = tengah - 1\nkembalikan kanan',
      ],
      tests: [
        { label: 'n = 49', args: [49], expected: 7 },
        { label: 'n = 12', args: [12], expected: 3 },
        { label: 'n = 0', args: [0], expected: 0, isEdgeCase: true },
        { label: 'n = 1', args: [1], expected: 1, isEdgeCase: true },
        { label: 'Hampir kuadrat: n = 99', args: [99], expected: 9, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: 'n = 2', args: [2], expected: 1 },
        { label: 'n = 10000', args: [10000], expected: 100 },
      ],
      approaches: [
        { id: 'binary', label: 'Binary search', complexity: 'O(log n)', pattern: binaryPattern },
        { id: 'linear', label: 'Coba satu per satu', complexity: 'O(√n)', pattern: /\bfor\b|\bwhile\b/ },
      ],
      bestPracticeRules: [noVar, { id: 'no-sqrt', pattern: /Math\.sqrt|\*\*/, message: 'Soal ini melarang `Math.sqrt` dan `**`. Cari jawabannya sendiri.', severity: 'bug' as const }],
      samples: [
        { name: 'Binary search', code: 'function akarBulat(n) {\n  let kiri = 0;\n  let kanan = n;\n  while (kiri <= kanan) {\n    const tengah = Math.floor((kiri + kanan) / 2);\n    if (tengah * tengah <= n) kiri = tengah + 1;\n    else kanan = tengah - 1;\n  }\n  return kanan;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
