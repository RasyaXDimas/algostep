import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  'Kembalikan panjang potongan terpanjang dari `str` (huruf-hurufnya berurutan) yang tidak punya huruf kembar. Untuk teks kosong, kembalikan `0`.';

const chars = ['a', 'b', 'c', 'b', 'd', 'a'];

const setTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { kiri: 0, jendela: '{}', terpanjang: 0 }, array: chars, note: 'Jendela masih kosong.' },
  { stepLabel: 'kanan = 1', variables: { kiri: 0, jendela: '{a, b}', terpanjang: 2 }, array: chars, pointers: { kiri: 0, kanan: 1 }, note: '`a` lalu `b` belum kembar, jendela melebar.' },
  { stepLabel: 'kanan = 2', variables: { kiri: 0, jendela: '{a, b, c}', terpanjang: 3 }, array: chars, pointers: { kiri: 0, kanan: 2 }, note: '`c` juga baru. Panjang jendela `3`.' },
  { stepLabel: 'kanan = 3', variables: { kiri: 2, jendela: '{c, b}', terpanjang: 3 }, array: chars, pointers: { kiri: 2, kanan: 3 }, note: '`b` kembar: buang `a`, lalu `b` lama, baru masukkan `b` baru.' },
  { stepLabel: 'kanan = 4', variables: { kiri: 2, jendela: '{c, b, d}', terpanjang: 3 }, array: chars, pointers: { kiri: 2, kanan: 4 }, note: '`d` baru. Panjang `3`, belum mengalahkan rekor.' },
  { stepLabel: 'kanan = 5', variables: { kiri: 2, jendela: '{c, b, d, a}', terpanjang: 4 }, array: chars, pointers: { kiri: 2, kanan: 5 }, note: '`a` sudah dibuang tadi, jadi boleh masuk. Rekor baru: `4`.' },
];

const mapTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { kiri: 0, panjang: 0, terpanjang: 0 }, array: chars, note: 'Belum ada posisi huruf yang dicatat. `panjang` adalah panjang jendela saat ini.' },
  { stepLabel: 'kanan = 1', variables: { kiri: 0, panjang: 2, terpanjang: 2 }, array: chars, pointers: { kiri: 0, kanan: 1 }, note: 'Posisi `a` dan `b` dicatat.' },
  { stepLabel: 'kanan = 2', variables: { kiri: 0, panjang: 3, terpanjang: 3 }, array: chars, pointers: { kiri: 0, kanan: 2 }, note: '`c` baru, jendela `abc`.' },
  { stepLabel: 'kanan = 3', variables: { kiri: 2, panjang: 2, terpanjang: 3 }, array: chars, pointers: { kiri: 2, kanan: 3 }, note: '`b` pernah di indeks `1`, jadi `kiri` lompat ke `2`.' },
  { stepLabel: 'kanan = 4', variables: { kiri: 2, panjang: 3, terpanjang: 3 }, array: chars, pointers: { kiri: 2, kanan: 4 }, note: '`d` baru, jendela `cbd`.' },
  { stepLabel: 'kanan = 5', variables: { kiri: 2, panjang: 4, terpanjang: 4 }, array: chars, pointers: { kiri: 2, kanan: 5 }, note: '`a` terakhir di indeks `0`, di luar jendela. `kiri` tidak boleh mundur.' },
];

const loopTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: 0, ukuran: 0, terpanjang: 0 }, array: chars, pointers: { i: 0 }, note: 'Coba setiap posisi sebagai awal potongan. `ukuran` adalah panjang potongan dari posisi itu.' },
  { stepLabel: 'i = 0', variables: { i: 0, ukuran: 3, terpanjang: 3 }, array: chars, pointers: { i: 0 }, note: '`abc`, lalu berhenti karena `b` kembar.' },
  { stepLabel: 'i = 1', variables: { i: 1, ukuran: 2, terpanjang: 3 }, array: chars, pointers: { i: 1 }, note: '`bc`, lalu berhenti di `b`.' },
  { stepLabel: 'i = 2', variables: { i: 2, ukuran: 4, terpanjang: 4 }, array: chars, pointers: { i: 2 }, note: '`cbda` tidak punya huruf kembar.' },
  { stepLabel: 'i = 3', variables: { i: 3, ukuran: 3, terpanjang: 4 }, array: chars, pointers: { i: 3 }, note: '`bda` lebih pendek. Sisanya juga, hasilnya `4`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'longest-substring',
  fnName: 'substringUnik',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function substringUnik(str) {
  const jendela = new Set();
  let kiri = 0;
  let terpanjang = {{0}};
  for (let kanan = 0; kanan < str.length; kanan++) {
    while (jendela.has(str[kanan])) {
      jendela.delete(str[{{1}}]);
      kiri++;
    }
    jendela.add(str[kanan]);
    terpanjang = Math.max(terpanjang, kanan - {{2}} + 1);
  }
  return terpanjang;
}`),
      blanks: [
        slot('Berapa rekor sebelum satu huruf pun dibaca?', '0', {
          '1': 'Teks kosong harus menghasilkan `0`, bukan `1`.',
          'str.length': '`Math.max` tidak pernah turun, hasilnya jadi selalu panjang teks.',
        }),
        slot('Huruf di indeks mana yang keluar dari jendela?', 'kiri', {
          kanan: 'Huruf di `kanan` justru yang mau masuk, bukan yang keluar.',
          '0': 'Setelah huruf di indeks `0` terbuang, huruf lain tidak pernah keluar, jadi `while` bisa tidak berhenti.',
        }),
        slot('Dari indeks mana jendela dimulai?', 'kiri', {
          terpanjang: 'Itu rekor panjang, bukan indeks awal jendela.',
          kanan: '`kanan - kanan + 1` selalu `1`.',
        }),
      ],
      trace: setTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function substringUnik(str) {
  const jendela = new {{0}}();
  let kiri = 0;
  let terpanjang = 0;
  for (let kanan = 0; kanan < str.length; kanan++) {
    {{1}} (jendela.has(str[kanan])) {
      jendela.{{2}}(str[kiri]);
      kiri++;
    }
    jendela.{{3}}(str[kanan]);
    terpanjang = Math.{{4}}(terpanjang, kanan - kiri + 1);
  }
  return terpanjang;
}`),
      blanks: [
        slot('Struktur apa yang menyimpan isi jendela?', 'Set', {
          Object: 'Object tidak punya method `has` dan `delete`.',
          Array: 'Array tidak punya `has`, `add`, dan `delete`.',
          String: 'String tidak punya `has` dan `add`.',
        }),
        slot('Menyusutkan bisa perlu lebih dari sekali. Keyword apa?', 'while', {
          if: 'Sekali buang belum tentu cukup, kembarnya bisa di tengah.',
          for: '`for` butuh tiga bagian di dalam kurung, bukan satu kondisi.',
          switch: '`switch` memilih cabang, bukan mengulang.',
        }),
        slot('Method untuk mengeluarkan huruf dari jendela?', 'delete', {
          remove: '`Set` tidak punya method `remove`.',
          pop: '`pop` milik array, `Set` tidak punya.',
          clear: '`clear` membuang semua isi, padahal cukup satu huruf.',
        }),
        slot('Method untuk memasukkan huruf baru?', 'add', {
          set: '`set` milik `Map`.',
          push: '`push` milik array.',
          has: '`has` hanya memeriksa, hurufnya tidak masuk.',
        }),
        slot('Simpan yang lebih besar atau lebih kecil?', 'max', {
          min: 'Rekor mulai dari `0`, dengan `min` ia tetap `0`.',
          abs: '`Math.abs` hanya melihat angka pertama.',
          sign: '`Math.sign` hanya menghasilkan tanda angka.',
        }),
      ],
      trace: setTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function substringUnik(str) {
  const jendela = {{0}};
  let kiri = 0;
  let terpanjang = 0;
  for (let kanan = 0; kanan < str.length; kanan++) {
    while ({{1}}) {
      {{2}};
      {{3}};
    }
    {{4}};
    terpanjang = Math.max(terpanjang, {{5}});
  }
  return terpanjang;
}`),
      blanks: [
        slot('Siapkan penampung huruf yang masih kosong.', 'new Set()', {
          'new Map()': '`Map` tidak punya method `add`.',
          '[]': 'Array tidak punya `has` dan `add`.',
          'new Set(str)': 'Jendela harus kosong, bukan langsung berisi semua huruf.',
        }),
        slot('Kapan jendela harus disusutkan?', 'jendela.has(str[kanan])', {
          'jendela.has(str[kiri])': 'Itu memeriksa huruf paling kiri, bukan huruf yang mau masuk.',
          '!jendela.has(str[kanan])': 'Terbalik: susutkan hanya kalau hurufnya sudah ada.',
          'jendela.size > 0': 'Jendela dikosongkan terus, walau tidak ada yang kembar.',
        }),
        slot('Keluarkan huruf paling kiri.', 'jendela.delete(str[kiri])', {
          'jendela.delete(str[kanan])': 'Kembarnya hilang, tetapi `kiri` bergeser seolah huruf kiri dibuang.',
          'jendela.delete(kiri)': '`kiri` itu indeks, isi jendela huruf. Tidak ada yang terbuang, jadi `while` tidak berhenti.',
          'jendela.clear()': 'Huruf yang masih sah ikut terbuang.',
        }),
        slot('Setelah huruf kiri dibuang, apa yang berubah?', 'kiri++', {
          'kiri--': 'Tepi kiri mundur, padahal jendela harus menyusut.',
          'kanan++': '`kiri` tertinggal dan huruf baru terlewat.',
          'kiri = kanan': '`kiri` lompat terlalu jauh, huruf yang sah dianggap hilang.',
        }),
        slot('Kembarnya sudah hilang. Apa selanjutnya?', 'jendela.add(str[kanan])', {
          'jendela.add(str[kiri])': 'Yang baru datang ada di `kanan`.',
          'jendela.add(kanan)': 'Yang disimpan hurufnya, bukan indeksnya.',
          'jendela.delete(str[kanan])': 'Huruf baru harus masuk, bukan keluar.',
        }),
        slot('Berapa banyak huruf dari `kiri` sampai `kanan`?', 'kanan - kiri + 1', {
          'kanan - kiri': 'Kurang satu: kedua ujung ikut dihitung.',
          'kanan + 1': 'Itu panjang dari awal teks, huruf yang dibuang ikut terhitung.',
          'kiri': 'Itu indeks awal, bukan panjang jendela.',
        }),
      ],
      trace: setTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function substringUnik(str) {
  const jendela = new Set();
  let kiri = 0;
  let terpanjang = 0;
  {{0}} {
    {{1}} {
      {{2}};
      kiri++;
    }
    {{3}};
    {{4}};
  }
  return terpanjang;
}`),
      blanks: [
        slot('Baris yang menggerakkan tepi kanan.', 'for (let kanan = 0; kanan < str.length; kanan++)', {
          'for (let kanan = 1; kanan < str.length; kanan++)': 'Huruf pertama tidak pernah masuk jendela.',
          'for (const kanan of str)': '`kanan` jadi berisi huruf, bukan indeks.',
          'for (let kanan = 0; kanan < kiri; kanan++)': '`kiri` masih `0`, loop tidak pernah jalan.',
        }),
        slot('Baris yang menyusutkan selama ada huruf kembar.', 'while (jendela.has(str[kanan]))', {
          'if (jendela.has(str[kanan]))': 'Hanya membuang sekali, kembarnya bisa masih tertinggal.',
          'while (jendela.has(str[kiri]))': 'Yang diperiksa harus huruf baru di `kanan`.',
          'while (!jendela.has(str[kanan]))': 'Terbalik: malah menyusut saat hurufnya belum ada.',
        }),
        slot('Baris yang mengeluarkan huruf paling kiri.', 'jendela.delete(str[kiri])', {
          'jendela.delete(str[kanan])': 'Yang keluar harus huruf di tepi kiri.',
          'jendela.delete(kiri)': '`kiri` itu indeks, isi jendela huruf. Tidak ada yang terbuang, jadi `while` tidak berhenti.',
          'jendela.clear()': 'Huruf yang masih sah ikut terbuang.',
        }),
        slot('Baris setelah jendela bebas kembar.', 'jendela.add(str[kanan])', {
          'jendela.add(str[kiri])': 'Yang baru datang ada di `kanan`.',
          'jendela.add(kanan)': 'Yang disimpan hurufnya, bukan indeksnya.',
          'jendela.delete(str[kanan])': 'Huruf baru harus masuk, bukan keluar.',
        }),
        slot('Baris yang memperbarui rekor.', 'terpanjang = Math.max(terpanjang, kanan - kiri + 1)', {
          'terpanjang = kanan - kiri + 1': 'Rekor lama tertimpa saat jendela menyusut.',
          'terpanjang = Math.max(terpanjang, kanan - kiri)': 'Panjang jendela kurang satu.',
          'terpanjang++': 'Itu menghitung semua huruf, bukan panjang jendela.',
        }),
      ],
      trace: setTrace,
    },
    prehard: {
      mission,
      headerLine: 'function substringUnik(str) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        chain([
          ['const', 'Siapkan jendela. Variabelnya tidak akan diganti.', { var: 'Hindari `var`.', return: 'Belum ada yang dikembalikan.', while: 'Belum ada yang perlu diulang.' }],
          ['jendela', 'Nama untuk isi jendela.', { str: '`str` sudah dipakai parameter.', kiri: '`kiri` dipakai untuk indeks tepi kiri.', terpanjang: '`terpanjang` dipakai untuk rekor.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['new', 'Buat struktur data baru.', { let: '`let` membuat variabel.', const: 'Sudah dideklarasikan.', of: '`of` dipakai di loop.' }],
          ['Set', 'Struktur berisi huruf tanpa kembar.', { Map: '`Map` tidak punya `add`.', Array: 'Array tidak punya `has`.', String: 'String tidak punya `add`.' }],
          '(', ')', ';',
          ['let', 'Tepi kiri akan bergeser.', { const: '`const` tidak bisa digeser.', var: 'Hindari `var`.', new: '`new` membuat object.' }],
          ['kiri', 'Nama indeks tepi kiri.', { kanan: '`kanan` dipakai di loop.', jendela: 'Sudah dipakai.', str: 'Sudah dipakai.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '<': 'Ini bukan kondisi.' }],
          ['0', 'Jendela mulai di indeks berapa?', { '1': 'Huruf pertama terlewat.', '-1': 'Indeks `-1` tidak ada.', 'str.length': 'Itu di luar teks.' }],
          ';',
          ['let', 'Rekor akan diperbarui.', { const: '`const` tidak bisa diperbarui.', var: 'Hindari `var`.', return: 'Belum ada hasil.' }],
          ['terpanjang', 'Nama untuk rekor panjang.', { kiri: 'Sudah dipakai.', jendela: 'Sudah dipakai.', str: 'Sudah dipakai.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '>': '`>` adalah pembanding.' }],
          ['0', 'Rekor sebelum membaca apa pun.', { '1': 'Teks kosong harus menghasilkan `0`.', '-1': 'Panjang tidak pernah negatif.', 'str.length': '`Math.max` tidak akan pernah menurunkannya.' }],
          ';',
          ['for', 'Gerakkan tepi kanan ke semua indeks.', { if: '`if` hanya sekali.', while: 'Butuh penghitung dengan tiga bagian.', return: 'Belum ada hasil.' }],
          '(',
          ['let kanan = 0', 'Siapkan tepi kanan.', { 'const kanan = 0': '`const` tidak bisa dinaikkan.', 'let kanan = 1': 'Huruf pertama terlewat.', 'let kiri = 0': '`kiri` sudah ada di luar loop.' }],
          ';',
          ['kanan < str.length', 'Kondisi loop.', { 'kanan <= str.length': 'Membaca satu posisi di luar teks.', 'kiri < str.length': 'Loop digerakkan oleh `kanan`.', 'kanan > str.length': 'Langsung salah, loop tidak jalan.' }],
          ';',
          ['kanan++', 'Yang diperbarui tiap putaran.', { 'kiri++': '`kiri` hanya bergeser saat ada kembar.', 'kanan--': 'Mundur terus, loop tidak selesai.', 'kanan + 1': 'Tidak mengubah `kanan`.' }],
          ')', '{',
          ['while', 'Susutkan selama huruf baru masih ada di jendela.', { if: 'Sekali buang belum tentu cukup.', for: 'Tidak ada penghitung yang perlu dibuat di sini.', return: 'Belum selesai.' }],
          '(',
          ['jendela.has', 'Periksa keanggotaan.', { 'jendela.add': '`add` memasukkan, bukan memeriksa.', 'jendela.get': '`Set` tidak punya `get`.', 'str.has': 'String tidak punya `has`.' }],
          '(',
          ['str[kanan]', 'Huruf mana yang diperiksa?', { 'str[kiri]': 'Yang mau masuk ada di `kanan`.', kanan: 'Itu indeks, bukan huruf.', str: 'Itu seluruh teks.' }],
          ')', ')', '{',
          ['jendela.delete', 'Keluarkan satu huruf.', { 'jendela.remove': '`Set` tidak punya `remove`.', 'jendela.clear': '`clear` membuang semuanya.', 'jendela.add': '`add` memasukkan.' }],
          '(',
          ['str[kiri]', 'Huruf mana yang keluar?', { 'str[kanan]': 'Itu huruf yang mau masuk.', kiri: 'Isi jendela huruf, bukan indeks.', 'str[0]': 'Huruf pertama bisa jadi sudah keluar.' }],
          ')', ';',
          ['kiri++', 'Geser tepi kiri.', { 'kiri--': 'Jendela malah melebar ke belakang.', 'kanan++': '`kanan` sudah dinaikkan oleh `for`.', 'kiri + 1': 'Tidak mengubah `kiri`.' }],
          ';', '}',
          ['jendela.add', 'Masukkan huruf baru.', { 'jendela.set': '`set` milik `Map`.', 'jendela.push': '`push` milik array.', 'jendela.has': '`has` hanya memeriksa.' }],
          '(',
          ['str[kanan]', 'Huruf yang baru datang.', { 'str[kiri]': 'Itu huruf paling kiri.', kanan: 'Yang disimpan hurufnya.', str: 'Masukkan satu huruf saja.' }],
          ')', ';',
          ['terpanjang', 'Perbarui yang mana?', { kiri: '`kiri` adalah indeks.', jendela: 'Jendela sudah diperbarui.', str: 'Teksnya tidak diubah.' }],
          ['=', 'Simpan hasilnya.', { '===': '`===` membandingkan.', '+=': 'Itu menumpuk panjang, bukan memilih yang terbesar.', '>': '`>` adalah pembanding.' }],
          ['Math.max', 'Pilih yang lebih besar.', { 'Math.min': 'Rekor akan tetap `0`.', 'Math.abs': 'Hanya melihat angka pertama.', 'Math.floor': 'Hanya membulatkan angka pertama.' }],
          '(',
          ['terpanjang', 'Kandidat pertama: rekor lama.', { '0': 'Rekor lama terlupakan.', kiri: 'Itu indeks.', 'str.length': 'Itu panjang seluruh teks.' }],
          ',',
          ['kanan - kiri + 1', 'Kandidat kedua: panjang jendela.', { 'kanan - kiri': 'Kurang satu huruf.', 'kanan + 1': 'Ikut menghitung huruf yang sudah dibuang.', 'kiri - kanan + 1': 'Terbalik, hasilnya bisa negatif.' }],
          ')', ';', '}',
          ['return', 'Semua huruf sudah dibaca.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['terpanjang', 'Apa jawabannya?', { 'jendela.size': 'Itu jendela terakhir, belum tentu terpanjang.', kiri: 'Itu indeks.', jendela: 'Yang diminta angka.' }],
          ';',
        ]),
        's1',
        {
          set: 'Kali ini jaga satu jendela huruf yang bergeser. Penampungnya tidak pernah diganti dengan yang lain. Keyword apa?',
          nested: 'Kali ini coba tiap posisi sebagai awal potongan. Siapkan dulu rekor yang akan terus diperbarui. Keyword apa?',
        },
        'let',
        { var: 'Hindari `var`.', return: 'Belum ada yang dikembalikan.' },
        [
            ['terpanjang', 'Nama untuk rekor panjang.', { str: '`str` sudah dipakai parameter.', for: '`for` adalah keyword, bukan nama.', return: '`return` adalah keyword, bukan nama.' }],
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '>': '`>` adalah pembanding.' }],
            ['0', 'Rekor sebelum membaca apa pun.', { '1': 'Teks kosong harus menghasilkan `0`.', '-1': 'Panjang tidak pernah negatif.', 'str.length': '`Math.max` tidak akan pernah menurunkannya.' }],
            ';',
            ['for', 'Telusuri setiap awal potongan.', { if: '`if` hanya jalan sekali.', return: 'Belum ada hasil.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let i = 0', 'Awal potongan pertama.', { 'const i = 0': '`const` tidak bisa dinaikkan.', 'let i = 1': 'Potongan dari huruf pertama terlewat.', 'let i = str.length': 'Loop langsung berhenti.' }],
            ';',
            ['i < str.length', 'Kondisi loop.', { 'i > str.length': 'Langsung salah, loop tidak jalan.', 'j < str.length': '`j` belum dibuat di sini.', 'i === str.length': 'Salah di awal, jadi loop tidak jalan untuk teks berisi.' }],
            ';',
            ['i++', 'Awal berikutnya.', { 'i--': 'Mundur terus, loop tidak selesai.', 'i + 1': 'Tidak mengubah `i`.', 'j++': '`j` belum dibuat di sini.' }],
            ')', '{',
            ['const', 'Catatan huruf baru untuk awal ini. Tidak diganti di putaran ini.', { return: 'Belum semua awal dicoba.', new: 'Beri dulu tempat menyimpannya.', if: 'Belum ada yang diperiksa.' }],
            ['dilihat', 'Nama catatan huruf.', { str: '`str` sudah dipakai untuk teksnya.', terpanjang: 'Rekor di luar loop jadi tertutupi.', i: '`i` sudah dipakai untuk awal potongan.' }],
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
            ['new', 'Buat struktur data baru.', { let: '`let` membuat variabel.', const: 'Sudah dideklarasikan.', of: '`of` dipakai di loop.' }],
            ['Set', 'Struktur berisi huruf tanpa kembar.', { Map: '`Map` tidak punya `add`.', Array: 'Array tidak punya `has`.', String: 'String tidak punya `add`.' }],
            '(', ')', ';',
            ['for', 'Baca huruf dari awal potongan ke kanan.', { if: '`if` hanya membaca satu huruf.', return: 'Potongannya belum dibaca.', const: '`const` membuat variabel, bukan mengulang.' }],
            '(',
            ['let j = i', 'Penghitung kedua, mulai dari mana?', { 'let j = 0': 'Selalu dari awal teks, bukan dari awal potongan.', 'const j = i': '`const` tidak bisa dinaikkan.', 'let j = i + 1': 'Huruf pertama potongan tidak ikut.' }],
            ';',
            ['j < str.length', 'Syarat pertama: jangan lewat ujung teks.', { 'j <= str.length': 'Membaca satu posisi di luar teks.', 'i < str.length': '`i` tidak berubah di sini, ujung teks tidak terjaga.', 'j < i': 'Langsung salah, loop tidak jalan.' }],
            ['&&', 'Gabungkan dengan syarat kedua.', { '||': 'Cukup satu benar, huruf kembar tidak menghentikan.', '!==': 'Itu membandingkan dua hasil.', ',': 'Koma hanya memakai syarat di kanannya.' }],
            ['!dilihat.has', 'Lanjut hanya kalau hurufnya belum dicatat.', { 'dilihat.has': 'Terbalik: catatan masih kosong, loop langsung berhenti.', '!dilihat.add': '`add` memasukkan, bukan memeriksa.', '!dilihat.get': '`Set` tidak punya `get`.' }],
            '(',
            ['str[j]', 'Huruf mana yang diperiksa?', { 'str[i]': 'Itu huruf awal potongan.', j: 'Itu indeks, bukan huruf.', str: 'Itu seluruh teks.' }],
            ')', ';',
            ['j++', 'Huruf berikutnya.', { 'i++': '`j` jadi tidak pernah maju.', 'j--': 'Mundur ke huruf sebelum awal potongan.', 'j + 1': 'Tidak mengubah `j`.' }],
            ')', '{',
            ['dilihat.add', 'Catat huruf ini.', { 'dilihat.has': '`has` hanya memeriksa.', 'dilihat.delete': '`delete` membuang, bukan mencatat.', 'dilihat.push': '`push` milik array.' }],
            '(',
            ['str[j]', 'Apa yang dicatat?', { 'str[i]': 'Yang sedang dibaca bukan huruf awal.', j: 'Yang disimpan hurufnya, bukan indeks.', str: 'Catat satu huruf saja.' }],
            ')', ';',
            ['terpanjang', 'Perbarui yang mana?', { dilihat: '`dilihat` itu `const`.', i: '`i` diubah oleh `for`.', str: 'Teksnya tidak diubah.' }],
            ['=', 'Simpan hasilnya.', { '===': '`===` membandingkan.', '+=': 'Itu menumpuk panjang, bukan memilih yang terbesar.', '>': '`>` adalah pembanding.' }],
            ['Math.max', 'Pilih yang lebih besar.', { 'Math.min': 'Rekor akan tetap `0`.', 'Math.abs': 'Hanya melihat angka pertama.', 'Math.floor': 'Hanya membulatkan angka pertama.' }],
            '(',
            ['terpanjang', 'Kandidat pertama: rekor lama.', { '0': 'Rekor lama terlupakan.', i: 'Itu indeks.', 'str.length': 'Itu panjang seluruh teks.' }],
            ',',
            ['dilihat.size', 'Kandidat kedua: panjang potongan sekarang.', { 'j - i': 'Kurang satu huruf.', 'str.length': 'Itu panjang seluruh teks.', i: 'Itu indeks awal.' }],
            ')', ';', '}', '}',
            ['return', 'Semua awal sudah dicoba.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel baru.', if: 'Tidak ada yang diperiksa lagi.' }],
            ['terpanjang', 'Apa jawabannya?', { 'dilihat.size': '`dilihat` hanya ada di dalam loop.', i: '`i` sudah tidak ada di luar loop.', str: 'Yang diminta angka.' }],
            ';',
        ],
      ),
      pool: [],
      traceByBranch: { set: setTrace, nested: loopTrace },
    },
    hard: {
      mission,
      starterCode: 'function substringUnik(str) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Jaga sebuah jendela yang selalu bebas huruf kembar. Lebarkan ke kanan, dan selama huruf baru masih ada di dalamnya, buang huruf dari kiri satu per satu.',
        'jendela = Set kosong, kiri = 0\nuntuk tiap indeks kanan:\n  selama str[kanan] ada di jendela:\n    buang str[kiri], kiri naik\n  masukkan str[kanan]\n  catat panjang jendela terbesar\nkembalikan rekor',
      ],
      tests: [
        { label: '"abcbda"', args: ['abcbda'], expected: 4 },
        { label: '"makan"', args: ['makan'], expected: 3 },
        { label: 'Kembar di luar jendela: "xyyx"', args: ['xyyx'], expected: 2, isEdgeCase: true },
        { label: 'Semua sama: "zzzz"', args: ['zzzz'], expected: 1, isEdgeCase: true },
        { label: 'Teks kosong', args: [''], expected: 0, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"qwerty"', args: ['qwerty'], expected: 6 },
        { label: '"pqrqstuv"', args: ['pqrqstuv'], expected: 6 },
        { label: '"mnonmk"', args: ['mnonmk'], expected: 4 },
        { label: 'Jendela akhir pendek: "ghijj"', args: ['ghijj'], expected: 4 },
      ],
      approaches: [
        { id: 'window', label: 'Sliding window', complexity: 'O(n)', pattern: /\bkiri\b|\.delete\s*\(|new\s+Map\b|\.shift\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/, note: 'Benar, tetapi lambat untuk teks panjang. Coba jangan mulai dari nol tiap kali.' },
        { id: 'slice', label: 'Potong teks', complexity: 'O(n²)', pattern: /\.(indexOf|includes|slice)\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Sliding window',
          code: 'function substringUnik(str) {\n  const jendela = new Set();\n  let kiri = 0;\n  let terpanjang = 0;\n  for (let kanan = 0; kanan < str.length; kanan++) {\n    while (jendela.has(str[kanan])) {\n      jendela.delete(str[kiri]);\n      kiri++;\n    }\n    jendela.add(str[kanan]);\n    terpanjang = Math.max(terpanjang, kanan - kiri + 1);\n  }\n  return terpanjang;\n}',
          expectPass: true,
        },
        {
          name: 'Dua loop',
          code: 'function substringUnik(str) {\n  let terpanjang = 0;\n  for (let i = 0; i < str.length; i++) {\n    const dilihat = new Set();\n    for (let j = i; j < str.length && !dilihat.has(str[j]); j++) {\n      dilihat.add(str[j]);\n      terpanjang = Math.max(terpanjang, dilihat.size);\n    }\n  }\n  return terpanjang;\n}',
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function substringUnik(str) {
  const terakhir = new {{0}}();
  let kiri = 0;
  let terpanjang = 0;
  for (let kanan = 0; kanan < str.length; kanan++) {
    const huruf = str[kanan];
    if (terakhir.{{1}}(huruf)) {
      kiri = Math.{{2}}(kiri, terakhir.get(huruf) + 1);
    }
    terakhir.{{3}}(huruf, kanan);
    terpanjang = Math.max(terpanjang, kanan - kiri + 1);
  }
  return terpanjang;
}`),
      blanks: [
        slot('Butuh struktur yang menyimpan huruf → posisi terakhir.', 'Map', {
          Set: '`Set` tidak menyimpan posisi.',
          Array: 'Array tidak punya `has`, `get`, dan `set`.',
          Object: '`new Object()` tidak punya `has`, `get`, dan `set`.',
        }),
        slot('Method untuk memeriksa apakah huruf sudah tercatat?', 'has', {
          add: '`add` milik `Set`, `Map` tidak punya.',
          includes: '`includes` milik array dan string.',
          delete: '`delete` menghapus catatan yang justru dibutuhkan.',
        }),
        slot('`kiri` hanya boleh maju. Pilih yang mana?', 'max', {
          min: '`kiri` jadi tidak pernah maju dari `0`.',
          abs: '`Math.abs` membuang tanda minus dari satu angka, tidak memilih di antara dua.',
          floor: '`Math.floor` membulatkan satu angka, tidak memilih di antara dua.',
        }),
        slot('Method untuk menyimpan posisi huruf?', 'set', {
          add: '`add` milik `Set`.',
          push: '`push` milik array.',
          get: '`get` membaca, bukan menyimpan.',
        }),
      ],
      trace: mapTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function substringUnik(str) {
  const terakhir = {{0}};
  let kiri = 0;
  let terpanjang = 0;
  for (let kanan = 0; kanan < str.length; kanan++) {
    const huruf = str[kanan];
    if ({{1}}) {
      kiri = {{2}};
    }
    {{3}};
    terpanjang = Math.max(terpanjang, {{4}});
  }
  return terpanjang;
}`),
      blanks: [
        slot('Siapkan catatan huruf → posisi yang masih kosong.', 'new Map()', {
          'new Set()': '`Set` tidak menyimpan posisi.',
          '[]': 'Array tidak punya `has` dan `set`.',
          '{}': 'Object biasa tidak punya method `has` dan `set`.',
        }),
        slot('Kapan huruf ini sudah pernah muncul?', 'terakhir.has(huruf)', {
          '!terakhir.has(huruf)': 'Terbalik: posisi lamanya belum ada.',
          'terakhir.has(kanan)': 'Kuncinya huruf, bukan indeks.',
          'terakhir.get(huruf)': 'Posisi `0` dianggap belum ada karena falsy.',
        }),
        slot('Ke mana `kiri` pindah tanpa pernah mundur?', 'Math.max(kiri, terakhir.get(huruf) + 1)', {
          'terakhir.get(huruf) + 1': '`kiri` bisa mundur ke huruf lama di luar jendela.',
          'Math.max(kiri, terakhir.get(huruf))': 'Huruf kembar yang lama masih ikut di jendela.',
          'kiri + 1': 'Maju satu belum tentu melewati huruf kembarnya.',
        }),
        slot('Simpan posisi terbaru huruf ini.', 'terakhir.set(huruf, kanan)', {
          'terakhir.set(kanan, huruf)': 'Terbalik: kuncinya harus huruf.',
          'terakhir.set(huruf, kiri)': 'Yang disimpan posisi huruf itu, yaitu `kanan`.',
          'terakhir.add(huruf)': '`add` milik `Set`.',
        }),
        slot('Panjang jendela dari `kiri` sampai `kanan`?', 'kanan - kiri + 1', {
          'kanan - kiri': 'Kurang satu: kedua ujung ikut dihitung.',
          'kanan + 1': 'Huruf sebelum `kiri` ikut terhitung.',
          'terakhir.size': 'Itu jumlah semua huruf berbeda, bukan isi jendela.',
        }),
      ],
      trace: mapTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function substringUnik(str) {
  let terpanjang = 0;
  for (let i = 0; i < str.length; i++) {
    {{0}};
    {{1}} {
      {{2}};
      {{3}};
    }
  }
  return terpanjang;
}`),
      blanks: [
        slot('Baris catatan huruf untuk awal `i` ini.', 'const dilihat = new Set()', {
          'const dilihat = new Set(str)': 'Semua huruf dianggap sudah dilihat sejak awal.',
          'const dilihat = []': 'Array tidak punya `has` dan `add`.',
          'const dilihat = new Map()': '`Map` tidak punya method `add`.',
        }),
        slot('Baris loop yang berhenti saat bertemu huruf kembar.', 'for (let j = i; j < str.length && !dilihat.has(str[j]); j++)', {
          'for (let j = i; j < str.length; j++)': 'Tidak berhenti, huruf setelah kembar ikut dihitung.',
          'for (let j = 0; j < str.length && !dilihat.has(str[j]); j++)': 'Selalu mulai dari awal teks, `i` tidak berpengaruh.',
          'for (let j = i; j < str.length && dilihat.has(str[j]); j++)': 'Catatan masih kosong, loop langsung berhenti.',
        }),
        slot('Baris yang mencatat huruf sekarang.', 'dilihat.add(str[j])', {
          'dilihat.add(str[i])': 'Yang sedang dibaca adalah huruf di `j`.',
          'dilihat.add(j)': 'Yang disimpan hurufnya, bukan indeks.',
          'dilihat.delete(str[j])': 'Huruf tidak pernah tercatat.',
        }),
        slot('Baris yang memperbarui rekor.', 'terpanjang = Math.max(terpanjang, dilihat.size)', {
          'terpanjang = dilihat.size': 'Rekor tertimpa potongan yang lebih pendek.',
          'terpanjang = Math.max(terpanjang, j - i)': 'Kurang satu huruf.',
          'terpanjang++': 'Itu menghitung semua putaran, bukan panjang potongan.',
        }),
      ],
      trace: loopTrace,
    }],
  },
  practice: {
    read: {
      args: ['abcbda'],
      predict: { answer: 4, wrong: [3, 6] },
      purpose: slot('`jendela` dipakai untuk menyimpan apa?', 'Huruf di potongan yang sedang dilihat', {
        'Semua huruf yang pernah dibaca': 'Huruf bisa dikeluarkan lagi, jadi tidak semuanya tersimpan.',
        'Potongan terpanjang sejauh ini': 'Untuk potongan terpanjang hanya panjangnya yang dicatat, di `terpanjang`.',
      }),
      frameLines: [[2, 3, 4], [5, 6, 10, 11], [5, 6, 10, 11], [5, 6, 7, 8, 10, 11], [5, 6, 10, 11], [5, 6, 10, 11, 13]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'if (jendela.has(str[kanan]))',
        inputs: [
          { args: ['abca'], got: 3, expected: 3 },
          { args: ['abbc'], got: 3, expected: 2 },
          { args: ['abc'], got: 3, expected: 3 },
        ],
      },
      {
        tier: 'challenge',
        blank: 4,
        option: 'terpanjang = kanan - kiri + 1',
        inputs: [
          { args: ['abc'], got: 3, expected: 3 },
          { args: ['abcbda'], got: 4, expected: 4 },
          { args: ['abcaa'], got: 1, expected: 3 },
        ],
      },
    ],
    change: [
      {
        request: 'Yang masuk sekarang array angka, bukan teks. Angka di satu potongan tidak boleh kembar.',
        tests: [
          { args: [[1, 2, 3, 2, 4, 1]], expected: 4 },
          { args: [[5, 5, 5]], expected: 1 },
          { args: [[]], expected: 0 },
        ],
        edits: [],
        lineHints: {
          1: '`str` hanya nama. Isinya boleh array, tidak harus teks.',
          2: '`Set` bisa menyimpan angka, bukan hanya huruf.',
          5: 'Array juga punya `length` dan indeks, sama seperti teks.',
          6: 'Cara mengecek kembar sama saja untuk angka.',
          7: '`str[kiri]` juga mengambil isi array di posisi itu.',
        },
        why: 'Tidak ada yang perlu diganti. Array dibaca dengan cara yang sama seperti teks, dan `Set` bisa menyimpan angka.',
      },
      {
        request: 'Sekarang jawab `true` kalau semua huruf di teks berbeda, dan `false` kalau ada yang kembar.',
        tests: [
          { args: ['abc'], expected: true },
          { args: ['abca'], expected: false },
          { args: ['aab'], expected: false },
          { args: [''], expected: true },
        ],
        edits: [
          {
            line: 13,
            answer: 'return terpanjang === str.length;',
            wrongHints: {
              'return terpanjang === kiri;': '`kiri` itu posisi awal potongan, bukan panjang teks.',
              'return terpanjang > 0;': 'Teks yang ada huruf kembarnya juga dijawab `true`.',
            },
          },
        ],
        lineHints: {
          5: 'Semua huruf tetap perlu dilihat satu per satu.',
          10: 'Huruf tetap perlu dimasukkan supaya huruf kembar ketahuan.',
        },
        alsoOk: {
          6: 'Bisa juga berhenti begitu ada huruf kembar. Tapi ada cara yang cukup mengganti satu baris.',
          7: 'Bisa juga berhenti begitu ada huruf kembar. Tapi ada cara yang cukup mengganti satu baris.',
          8: 'Bisa juga berhenti begitu ada huruf kembar. Tapi ada cara yang cukup mengganti satu baris.',
          11: 'Bisa juga berhenti begitu ada huruf kembar. Tapi ada cara yang cukup mengganti satu baris.',
        },
        missed: 'Coba `"abc"` dan `"abca"`. Jawabannya harus `true` dan `false`.',
        why: 'Semua huruf berbeda berarti potongan terpanjangnya sepanjang teks itu sendiri.',
      },
    ],
  },
  siblings: [
    {
      id: 'min-size-subarray',
      title: 'Potongan Terpendek Capai Target',
      fnName: 'potonganTerpendek',
      leetcode: { number: 209, slug: 'minimum-size-subarray-sum' },
      mission: 'Semua isi `arr` positif. Kembalikan panjang terpendek dari elemen berurutan yang jumlahnya minimal `target`, atau `0` jika tidak ada.',
      starterCode: 'function potonganTerpendek(arr, target) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Lebarkan jendela sambil menjumlahkan. Selama jumlahnya sudah cukup, catat panjangnya lalu susutkan dari kiri. Karena semua angka positif, menyusutkan selalu mengurangi jumlah.',
        'kiri = 0, jumlah = 0\nuntuk tiap kanan:\n  jumlah += arr[kanan]\n  selama jumlah >= target:\n    catat panjang terpendek\n    jumlah -= arr[kiri], kiri naik\nkembalikan panjang, atau 0',
      ],
      tests: [
        { label: '[3, 1, 4, 2, 6], target 8', args: [[3, 1, 4, 2, 6], 8], expected: 2 },
        { label: '[5, 1, 1, 1], target 5', args: [[5, 1, 1, 1], 5], expected: 1 },
        { label: 'Tidak cukup: [1, 2], target 10', args: [[1, 2], 10], expected: 0, isEdgeCase: true },
        { label: 'Harus semua: [2, 3, 4], target 9', args: [[2, 3, 4], 9], expected: 3, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[1, 1, 7, 7], target 14', args: [[1, 1, 7, 7], 14], expected: 2 },
        { label: 'Kosong', args: [[], 3], expected: 0 },
        { label: '[7], target 8', args: [[7], 8], expected: 0 },
      ],
      approaches: [
        { id: 'window', label: 'Sliding window', complexity: 'O(n)', pattern: /-=|=\s*\w+\s*-\s*\w+\[/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\b(for|while)\b/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Sliding window', code: 'function potonganTerpendek(arr, target) {\n  let kiri = 0;\n  let jumlah = 0;\n  let terpendek = Infinity;\n  for (let kanan = 0; kanan < arr.length; kanan++) {\n    jumlah += arr[kanan];\n    while (jumlah >= target) {\n      terpendek = Math.min(terpendek, kanan - kiri + 1);\n      jumlah -= arr[kiri];\n      kiri++;\n    }\n  }\n  return terpendek === Infinity ? 0 : terpendek;\n}', expectPass: true },
      ],
    },
    {
      id: 'max-average',
      title: 'Rata-rata Jendela Terbesar',
      fnName: 'rataTerbesar',
      leetcode: { number: 643, slug: 'maximum-average-subarray-i' },
      mission: 'Kembalikan rata-rata terbesar dari `k` elemen berurutan di `arr` (`k` minimal `1` dan tidak lebih dari panjang `arr`).',
      starterCode: 'function rataTerbesar(arr, k) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Jendelanya selalu berukuran `k`. Saat bergeser, tambahkan yang masuk dan kurangi yang keluar.',
        'jumlah = total k elemen pertama\nterbaik = jumlah\nuntuk i mulai dari k:\n  jumlah += arr[i] - arr[i - k]\n  terbaik = yang lebih besar\nkembalikan terbaik / k',
      ],
      tests: [
        { label: '[2, 8, 4, 6, 1], k = 2', args: [[2, 8, 4, 6, 1], 2], expected: 6 },
        { label: '[1, 2, 9, 10], k = 4', args: [[1, 2, 9, 10], 4], expected: 5.5 },
        { label: 'Semua negatif: [-8, -2, -4], k = 2', args: [[-8, -2, -4], 2], expected: -3, isEdgeCase: true },
        { label: 'k = 1: [3, 7, 5]', args: [[3, 7, 5], 1], expected: 7, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[9, 9, 1, 1, 1], k = 2', args: [[9, 9, 1, 1, 1], 2], expected: 9 },
        { label: '[0, 4, 4, 0, 1], k = 4', args: [[0, 4, 4, 0, 1], 4], expected: 2.25 },
      ],
      approaches: [
        { id: 'window', label: 'Sliding window', complexity: 'O(n)', pattern: /-\s*k\s*\]|-=/ },
        { id: 'brute', label: 'Jumlahkan tiap jendela', complexity: 'O(n·k)', pattern: /\bfor\b[\s\S]*(\bfor\b|\.slice\s*\()/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Sliding window', code: 'function rataTerbesar(arr, k) {\n  let jumlah = 0;\n  for (let i = 0; i < k; i++) jumlah += arr[i];\n  let terbaik = jumlah;\n  for (let i = k; i < arr.length; i++) {\n    jumlah += arr[i] - arr[i - k];\n    terbaik = Math.max(terbaik, jumlah);\n  }\n  return terbaik / k;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
