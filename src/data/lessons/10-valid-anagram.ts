import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  'Kembalikan `true` jika `b` bisa disusun dari huruf-huruf `a`, tiap huruf dipakai tepat sebanyak kemunculannya, selain itu `false`. Dua string kosong dianggap anagram.';

const countTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { a: 'aab', b: 'aba', huruf: '-', hitung: '{}' }, array: ['a', 'a', 'b'], note: 'Panjang `"aab"` dan `"aba"` sama. `hitung` masih kosong.' },
  { stepLabel: 'a[0]', variables: { a: 'aab', b: 'aba', huruf: 'a', hitung: '{a: 1}' }, array: ['a', 'a', 'b'], pointers: { huruf: 0 }, note: 'Huruf `a` baru pertama muncul: `0 + 1`.' },
  { stepLabel: 'a[1]', variables: { a: 'aab', b: 'aba', huruf: 'a', hitung: '{a: 2}' }, array: ['a', 'a', 'b'], pointers: { huruf: 1 }, note: '`a` muncul lagi, hitungannya naik.' },
  { stepLabel: 'a[2]', variables: { a: 'aab', b: 'aba', huruf: 'b', hitung: '{a: 2, b: 1}' }, array: ['a', 'a', 'b'], pointers: { huruf: 2 }, note: 'Semua huruf `a` sudah dihitung.' },
  { stepLabel: 'b[0], b[1]', variables: { a: 'aab', b: 'aba', huruf: 'b', hitung: '{a: 1, b: 0}' }, array: ['a', 'b', 'a'], pointers: { huruf: 1 }, note: 'Huruf di `b` mengurangi jatah: `a` satu, lalu `b` satu.' },
  { stepLabel: 'b[2]', variables: { a: 'aab', b: 'aba', huruf: 'a', hitung: '{a: 0, b: 0}' }, array: ['a', 'b', 'a'], pointers: { huruf: 2 }, note: 'Jatah `a` masih ada, dipakai. Tidak ada yang kurang: hasilnya `true`.' },
];

const sortTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { a: 'topi', b: 'pito', hurufA: '-', hurufB: '-', gabungan: '-' }, array: ['t', 'o', 'p', 'i'], note: 'Bandingkan `"topi"` dengan `"pito"`. `gabungan` adalah huruf dari array yang baru diubah, disambung jadi satu.' },
  { stepLabel: 'Pecah a', variables: { a: 'topi', b: 'pito', hurufA: "['t', 'o', 'p', 'i']", hurufB: '-', gabungan: 'topi' }, array: ['t', 'o', 'p', 'i'], note: '`split` mengubah string menjadi array huruf. `gabungan` menunjukkan isi array yang baru diubah.' },
  { stepLabel: 'Pecah b', variables: { a: 'topi', b: 'pito', hurufA: "['t', 'o', 'p', 'i']", hurufB: "['p', 'i', 't', 'o']", gabungan: 'pito' }, array: ['p', 'i', 't', 'o'], note: '`b` juga dipecah.' },
  { stepLabel: 'Urutkan a', variables: { a: 'topi', b: 'pito', hurufA: "['i', 'o', 'p', 't']", hurufB: "['p', 'i', 't', 'o']", gabungan: 'iopt' }, array: ['i', 'o', 'p', 't'], note: '`sort` menyusun huruf menurut abjad.' },
  { stepLabel: 'Urutkan b', variables: { a: 'topi', b: 'pito', hurufA: "['i', 'o', 'p', 't']", hurufB: "['i', 'o', 'p', 't']", gabungan: 'iopt' }, array: ['i', 'o', 'p', 't'], note: 'Setelah digabung, keduanya sama-sama `"iopt"`: hasilnya `true`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'valid-anagram',
  fnName: 'isAnagram',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  const hitung = {};
  for (const huruf of {{0}}) {
    hitung[huruf] = (hitung[huruf] || {{1}}) + 1;
  }
  for (const huruf of b) {
    if (!hitung[huruf]) return false;
    hitung[huruf]--;
  }
  return {{2}};
}`),
      blanks: [
        slot('String mana yang hurufnya dihitung lebih dulu?', 'a', {
          b: 'Loop kedua juga membaca `b`, jadi `a` tidak pernah diperiksa.',
          hitung: '`hitung` adalah object kosong, tidak bisa ditelusuri `for...of`.',
        }),
        slot('Huruf yang belum tercatat dianggap sudah muncul berapa kali?', '0', {
          '1': 'Huruf baru jadi tercatat `2`, padahal baru muncul sekali.',
          huruf: 'Hasilnya jadi teks, bukan angka yang bisa dihitung.',
        }),
        slot('Semua huruf `b` kebagian jatah. Apa hasilnya?', 'true', {
          false: 'Anagram yang benar pun jadi ditolak.',
          hitung: 'Diminta `true` atau `false`, bukan catatan hurufnya.',
        }),
      ],
      trace: countTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function isAnagram(a, b) {
  if (a.length {{0}} b.length) return false;
  const hitung = {};
  for (const huruf {{1}} a) {
    hitung[huruf] = (hitung[huruf] || 0) + 1;
  }
  for (const huruf of b) {
    if ({{2}}) return false;
    hitung[huruf]{{3}};
  }
  return true;
}`),
      blanks: [
        slot('Kapan kita bisa langsung menyerah?', '!==', {
          '===': 'Yang panjangnya sama justru ditolak.',
          '<': 'Saat `a` lebih panjang, sisa hurufnya tidak ketahuan.',
          '<=': 'Panjang yang sama ikut ditolak.',
        }),
        slot('Kata untuk mengambil huruf satu per satu?', 'of', {
          in: '`in` memberi nomor indeks, bukan hurufnya.',
          '=': '`const huruf = a` tidak membentuk loop `for` yang sah.',
          from: '`from` dipakai di `import`, bukan di loop.',
        }),
        slot('Kapan huruf ini tidak punya jatah lagi?', '!hitung[huruf]', {
          'hitung[huruf]': 'Terbalik: ini benar saat jatahnya masih ada.',
          'hitung[huruf] === 0': 'Huruf yang tak pernah ada bernilai `undefined`, jadi lolos.',
          '!huruf': '`huruf` selalu berisi, jadi syarat ini tidak pernah benar.',
        }),
        slot('Huruf ini terpakai satu. Apa yang terjadi pada jatahnya?', '--', {
          '++': 'Jatahnya malah bertambah.',
          '= 0': 'Semua jatah hangus, padahal hurufnya bisa muncul lagi.',
          '= 1': 'Jatah tidak pernah habis.',
        }),
      ],
      trace: countTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function isAnagram(a, b) {
  if ({{0}}) return false;
  const hitung = {{1}};
  for (const huruf of a) {
    hitung[huruf] = {{2}};
  }
  for (const huruf of b) {
    if ({{3}}) return {{4}};
    {{5}};
  }
  return true;
}`),
      blanks: [
        slot('Syarat untuk langsung menolak?', 'a.length !== b.length', {
          'a !== b': 'Anagram boleh berbeda urutan, jadi teksnya memang beda.',
          'a.length === b.length': 'Terbalik: yang panjangnya sama justru ditolak.',
          'a.length < b.length': 'Saat `a` lebih panjang, sisa hurufnya tidak ketahuan.',
        }),
        slot('Siapkan catatan huruf → jumlah yang masih kosong.', '{}', {
          '0': 'Angka tidak bisa menyimpan hitungan per huruf.',
          a: 'String tidak bisa diberi isi baru per kunci.',
          null: '`null` tidak bisa dibaca dengan `[huruf]`.',
        }),
        slot('Nilai baru untuk huruf ini?', '(hitung[huruf] || 0) + 1', {
          'hitung[huruf] + 1': 'Huruf baru bernilai `undefined`, hasilnya `NaN`.',
          '1': 'Huruf kembar tetap dihitung satu.',
          '(hitung[huruf] || 1) + 1': 'Huruf baru langsung tercatat `2`.',
        }),
        slot('Kapan huruf `b` ini tidak punya jatah?', '!hitung[huruf]', {
          'hitung[huruf]': 'Ini benar saat jatahnya masih ada.',
          'hitung[huruf] === 0': 'Huruf yang tak pernah ada bernilai `undefined`, jadi lolos.',
          '!b[huruf]': 'Jatah dicatat di `hitung`, bukan di `b`.',
        }),
        slot('Jatah habis. Apa yang dikembalikan?', 'false', {
          true: 'Huruf berlebih justru membuktikan bukan anagram.',
          hitung: 'Diminta `true` atau `false`.',
          huruf: 'Diminta `true` atau `false`, bukan hurufnya.',
        }),
        slot('Jatah masih ada. Kurangi bagaimana?', 'hitung[huruf]--', {
          'hitung[huruf]++': 'Jatahnya malah bertambah.',
          'hitung[huruf] = 0': 'Sisa jatah untuk huruf kembar ikut hilang.',
          'delete hitung[huruf]': 'Catatan dihapus, huruf kembar berikutnya ditolak.',
        }),
      ],
      trace: countTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function isAnagram(a, b) {
  {{0}};
  {{1}};
  for (const huruf of a) {
    {{2}};
  }
  for (const huruf of b) {
    {{3}};
    {{4}};
  }
  {{5}};
}`),
      blanks: [
        slot('Baris pertama: tolak secepatnya.', 'if (a.length !== b.length) return false', {
          'if (a !== b) return false': 'Urutan huruf anagram boleh berbeda.',
          'if (a.length < b.length) return false': 'Saat `a` lebih panjang, sisa hurufnya lolos.',
          'if (a === b) return true': 'Panjang yang berbeda jadi tidak diperiksa.',
        }),
        slot('Baris untuk menyiapkan catatan.', 'const hitung = {}', {
          'const hitung = 0': 'Satu angka tidak bisa menghitung tiap huruf.',
          'const hitung = a': 'String tidak bisa diberi isi baru per kunci.',
          'const hitung = null': '`null` tidak bisa dibaca dengan `[huruf]`.',
        }),
        slot('Catat satu kemunculan huruf.', 'hitung[huruf] = (hitung[huruf] || 0) + 1', {
          'hitung[huruf]++': 'Huruf baru bernilai `undefined`, hasilnya `NaN`.',
          'hitung[huruf] = 1': 'Huruf kembar tetap dihitung satu.',
          'hitung[huruf] = huruf': 'Yang dicatat jumlahnya, bukan hurufnya.',
        }),
        slot('Tolak jika huruf ini tidak punya jatah.', 'if (!hitung[huruf]) return false', {
          'if (hitung[huruf]) return false': 'Terbalik: huruf yang ada jatahnya ditolak.',
          'if (!huruf) return false': '`huruf` selalu berisi, syarat ini tidak pernah benar.',
          'if (hitung[huruf] === 0) return false': 'Huruf yang tak pernah ada (`undefined`) lolos.',
        }),
        slot('Pakai satu jatah.', 'hitung[huruf]--', {
          'hitung[huruf]++': 'Jatahnya malah bertambah.',
          'hitung[huruf] = 0': 'Sisa jatah huruf kembar ikut hilang.',
          'delete hitung[huruf]': 'Huruf kembar berikutnya jadi ditolak.',
        }),
        slot('Baris setelah semua huruf lolos.', 'return true', {
          'return false': 'Anagram yang benar ikut ditolak.',
          'return hitung': 'Diminta `true` atau `false`.',
          'return a === b': 'Teks yang urutannya beda dianggap gagal.',
        }),
      ],
      trace: countTrace,
    },
    prehard: {
      mission,
      headerLine: 'function isAnagram(a, b) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(chain([
        ['if', 'Periksa panjang dulu, cukup sekali.', { for: 'Belum perlu loop.', while: 'Cukup diperiksa sekali.', return: 'Belum tentu gagal.' }],
        '(',
        ['a.length', 'Panjang string pertama.', { a: '`a` adalah seluruh teksnya.', 'b.size': 'String tidak punya `size`.', 'a.size': 'String tidak punya `size`.' }],
        ['!==', 'Kapan langsung ditolak?', { '===': 'Yang sama panjang justru ditolak.', '=': '`=` mengisi nilai.', '<': 'Selisih ke arah lain jadi lolos.' }],
        ['b.length', 'Dibandingkan dengan apa?', { b: 'Bandingkan panjang dengan panjang.', a: '`a` adalah teks.', '0': 'Yang dibandingkan dua panjang.' }],
        ')',
        ['return', 'Panjang beda: selesai.', { break: 'Tidak ada loop di sini.', continue: 'Tidak ada loop di sini.', const: 'Tidak perlu variabel.' }],
        ['false', 'Hasilnya?', { true: 'Panjang beda pasti bukan anagram.', a: 'Diminta `true` atau `false`.', '0': 'Diminta boolean.' }],
        ';',
        ['const', 'Siapkan catatan yang variabelnya tidak diganti.', { var: 'Hindari `var`.', return: 'Belum ada hasil.', if: 'Belum ada yang diperiksa.' }],
        ['hitung', 'Nama catatan huruf → jumlah.', { a: 'Sudah dipakai parameter.', b: 'Sudah dipakai parameter.', huruf: '`huruf` dipakai untuk tiap karakter.' }],
        ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
        ['{}', 'Catatan kosong.', { '0': 'Angka tidak bisa menyimpan per huruf.', a: 'Itu teks masukannya.', null: '`null` tidak bisa diisi.' }],
        ';',
        ['for', 'Telusuri semua huruf.', { if: '`if` hanya sekali.', return: 'Belum ada hasil.', else: 'Tidak ada `if` yang dilanjutkan.' }],
        '(',
        ['const', 'Variabel untuk tiap huruf.', { new: '`new` membuat object.', return: 'Bukan tempatnya.', if: 'Bukan kondisi.' }],
        ['huruf', 'Nama untuk satu karakter.', { hitung: 'Itu catatannya.', a: 'Itu teksnya.', b: 'Itu teks kedua.' }],
        ['of', 'Ambil isinya satu per satu.', { in: '`in` memberi indeks.', '=': '`=` tidak membentuk loop.', '<': 'Ini bukan perbandingan.' }],
        ['a', 'Hitung huruf dari mana dulu?', { b: '`b` diperiksa belakangan.', hitung: 'Catatannya masih kosong.', huruf: 'Itu variabel loop.' }],
        ')', '{',
        ['hitung[huruf]', 'Catatan milik huruf ini.', { 'a[huruf]': '`a` adalah teks, bukan catatan.', hitung: 'Harus per huruf.', huruf: 'Huruf tidak diubah.' }],
        ['=', 'Perbarui nilainya.', { '===': '`===` membandingkan.', '<': 'Ini bukan kondisi.', '=>': '`=>` membuat fungsi.' }],
        '(',
        ['hitung[huruf]', 'Ambil hitungan lama.', { hitung: 'Itu seluruh catatan.', huruf: 'Itu karakternya.', 'a.length': 'Itu panjang teks.' }],
        ['||', 'Kalau belum ada, pakai cadangan.', { '&&': '`&&` tetap `undefined` saat belum ada.', '===': 'Itu membandingkan.', '-': 'Hasilnya `NaN`.' }],
        ['0', 'Cadangannya berapa?', { '1': 'Huruf baru jadi terhitung dua.', '-1': 'Huruf baru tercatat `0`, jadi hitungannya tak pernah naik.', huruf: 'Cadangannya harus angka.' }],
        ')',
        ['+', 'Tambahkan kemunculan ini.', { '-': 'Jumlahnya harus naik.', '*': 'Nol dikali apa pun tetap nol.', '||': 'Itu memilih, bukan menambah.' }],
        ['1', 'Naik berapa?', { '0': 'Hitungan tidak pernah naik.', '2': 'Satu huruf dihitung sekali.', huruf: 'Yang ditambah angka.' }],
        ';', '}',
        ['for', 'Sekarang telusuri string kedua.', { if: '`if` hanya sekali.', return: 'Belum selesai.', else: 'Tidak ada `if` sebelumnya.' }],
        '(',
        ['const', 'Variabel untuk tiap huruf.', { new: '`new` membuat object.', return: 'Bukan tempatnya.', if: 'Bukan kondisi.' }],
        ['huruf', 'Nama untuk satu karakter.', { hitung: 'Itu catatannya.', a: 'Itu teks pertama.', b: 'Itu teksnya.' }],
        ['of', 'Ambil isinya satu per satu.', { in: '`in` memberi indeks.', '=': '`=` tidak membentuk loop.', '>': 'Ini bukan perbandingan.' }],
        ['b', 'Huruf siapa yang memakai jatah?', { a: '`a` sudah dihitung.', hitung: 'Object tidak bisa di-`for...of`.', huruf: 'Itu variabel loop.' }],
        ')', '{',
        ['if', 'Periksa jatah huruf ini.', { while: 'Cukup sekali per huruf.', for: 'Tidak perlu loop lagi.', return: 'Periksa dulu.' }],
        '(',
        ['!hitung[huruf]', 'Kapan harus ditolak?', { 'hitung[huruf]': 'Ini benar saat jatah masih ada.', '!huruf': '`huruf` selalu berisi.', '!hitung': '`hitung` selalu ada.' }],
        ')',
        ['return', 'Jatah habis: selesai.', { break: '`break` masih lanjut ke `return true`.', continue: 'Huruf berlebih jadi diabaikan.', const: 'Tidak perlu variabel.' }],
        ['false', 'Hasilnya?', { true: 'Huruf berlebih berarti bukan anagram.', huruf: 'Diminta boolean.', '0': 'Diminta boolean.' }],
        ';',
        ['hitung[huruf]', 'Jatah mana yang dipakai?', { hitung: 'Harus per huruf.', huruf: 'Huruf tidak diubah.', 'b[huruf]': '`b` adalah teks.' }],
        ['--', 'Pakai satu jatah.', { '++': 'Jatahnya malah bertambah.', '-': '`-` saja tidak mengubah nilai.', '!': 'Itu negasi, bukan pengurangan.' }],
        ';', '}',
        ['return', 'Semua huruf lolos.', { break: 'Sudah di luar loop.', const: 'Tidak perlu variabel.', if: 'Tidak ada yang diperiksa lagi.' }],
        ['true', 'Hasilnya?', { false: 'Anagram yang benar ikut ditolak.', hitung: 'Diminta boolean.', b: 'Diminta boolean.' }],
        ';',
      ]),
        's1',
        {
          count: 'Kali ini hitung huruf satu per satu, tetapi periksa panjangnya dulu. Mulai dengan apa?',
          sort: 'Kali ini tanpa menghitung: urutkan hurufnya, lalu bandingkan. Mulai dengan apa?',
        },
        'const',
        { for: 'Belum ada yang perlu diulang.', while: 'Belum ada yang perlu diulang.' },
        [
          ['hurufA', 'Nama untuk huruf-huruf teks pertama.', { a: '`a` sudah dipakai parameter.', b: '`b` sudah dipakai parameter.', split: 'Itu nama method, tidak menjelaskan isinya.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['a', 'Huruf diambil dari teks yang mana?', { b: 'Variabel ini untuk teks pertama.', hurufA: 'Variabel ini baru dibuat, belum ada isinya.', split: 'Method harus dipanggil pada sebuah teks.' }],
          '.',
          ['split', 'Pecah teks menjadi huruf-huruf.', { join: '`join` milik array, teks tidak punya.', slice: '`slice` hasilnya tetap teks.', sort: 'Teks tidak punya `sort`.' }],
          '(',
          ['\'\'', 'Dipecah di mana supaya tiap huruf terpisah?', { "' '": 'Itu hanya memecah di spasi.', a: 'Teks tidak dipecah memakai dirinya sendiri.', '0': 'Angka `0` hanya memecah di karakter nol.' }],
          ')', ';',
          ['const', 'Lakukan hal yang sama untuk teks kedua. Mulai dengan apa?', { var: 'Hindari `var`.', return: 'Belum ada hasil.', if: 'Belum ada yang diperiksa.' }],
          ['hurufB', 'Nama untuk huruf-huruf teks kedua.', { hurufA: 'Nama itu sudah dipakai.', a: '`a` sudah dipakai parameter.', b: '`b` sudah dipakai parameter.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '<': 'Ini bukan kondisi.' }],
          ['b', 'Huruf diambil dari teks yang mana?', { a: 'Teks pertama sudah dipecah.', hurufA: 'Itu sudah berupa array huruf.', split: 'Method harus dipanggil pada sebuah teks.' }],
          '.',
          ['split', 'Pecah teks menjadi huruf-huruf.', { join: '`join` milik array, teks tidak punya.', slice: '`slice` hasilnya tetap teks.', sort: 'Teks tidak punya `sort`.' }],
          '(',
          ['\'\'', 'Dipecah di mana supaya tiap huruf terpisah?', { "' '": 'Itu hanya memecah di spasi.', b: 'Teks tidak dipecah memakai dirinya sendiri.', '0': 'Angka `0` hanya memecah di karakter nol.' }],
          ')', ';',
          ['hurufA', 'Sekarang rapikan urutan huruf teks pertama.', { a: 'Teks tidak bisa diurutkan di tempat.', b: 'Teks tidak bisa diurutkan di tempat.', split: 'Itu nama method, bukan array.' }],
          '.',
          ['sort', 'Method apa yang membuat urutan huruf seragam?', { reverse: 'Membalik urutan tidak membuatnya seragam.', split: 'Array tidak punya `split`.', join: 'Hasil gabungannya dibuang, array tidak berubah.' }],
          '(', ')', ';',
          ['hurufB', 'Rapikan yang satunya juga.', { hurufA: 'Huruf teks pertama sudah diurutkan.', a: 'Teks tidak bisa diurutkan di tempat.', b: 'Teks tidak bisa diurutkan di tempat.' }],
          '.',
          ['sort', 'Method yang sama seperti tadi.', { reverse: 'Membalik urutan tidak membuatnya seragam.', split: 'Array tidak punya `split`.', push: '`push` menambah isi, tidak mengurutkan.' }],
          '(', ')', ';',
          ['return', 'Keduanya sudah rapi. Serahkan jawabannya.', { while: 'Tidak ada yang perlu diulang.', const: 'Tidak perlu variabel baru.', break: 'Tidak ada loop di sini.' }],
          ['hurufA', 'Sisi kiri perbandingan: huruf teks pertama.', { a: '`a` masih dalam urutan asli.', b: '`b` masih dalam urutan asli.', sort: 'Itu nama method, bukan array.' }],
          '.',
          ['join', 'Jadikan satu teks lagi.', { split: 'Array tidak punya `split`.', sort: '`sort` tetap menghasilkan array.', push: '`push` menghasilkan angka panjang array.' }],
          '(',
          ['\'\'', 'Disambung dengan apa di antara huruf?', { "' '": 'Ada spasi tambahan di sisi ini saja.', a: 'Teks `a` akan terselip di antara huruf.', '0': 'Angka `0` akan terselip di antara huruf.' }],
          ')',
          ['===', 'Harus persis sama.', { '!==': 'Terbalik: yang berbeda dianggap anagram.', '=': '`=` mengisi nilai.', '+': 'Itu menyambung teks, bukan membandingkan.' }],
          ['hurufB', 'Sisi kanan perbandingan.', { hurufA: 'Itu membandingkan teks pertama dengan dirinya sendiri.', a: '`a` masih dalam urutan asli.', b: '`b` masih dalam urutan asli.' }],
          '.',
          ['join', 'Jadikan satu teks juga.', { split: 'Array tidak punya `split`.', sort: '`sort` tetap menghasilkan array.', push: '`push` menghasilkan angka panjang array.' }],
          '(',
          ['\'\'', 'Penyambungnya harus sama dengan sisi kiri.', { "' '": 'Sisi kiri tidak memakai spasi.', b: 'Teks `b` akan terselip di antara huruf.', '0': 'Angka `0` akan terselip di antara huruf.' }],
          ')', ';',
        ],
      ),
      pool: [],
      traceByBranch: { count: countTrace, sort: sortTrace },
    },
    hard: {
      mission,
      starterCode: 'function isAnagram(a, b) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Urutan huruf tidak penting, yang penting jumlah tiap huruf sama persis.',
        'jika panjang beda: kembalikan false\ncatatan = object kosong\nuntuk tiap huruf di a: tambah catatan[huruf]\nuntuk tiap huruf di b:\n  jika catatan[huruf] habis: kembalikan false\n  kurangi catatan[huruf]\nkembalikan true',
      ],
      tests: [
        { label: '"kasur" dan "rusak"', args: ['kasur', 'rusak'], expected: true },
        { label: '"makan" dan "kaman"', args: ['makan', 'kaman'], expected: true },
        { label: '"kuda" dan "kura"', args: ['kuda', 'kura'], expected: false },
        { label: 'Jumlah huruf beda: "aab" dan "abb"', args: ['aab', 'abb'], expected: false, isEdgeCase: true },
        { label: '"apik" dan "api"', args: ['apik', 'api'], expected: false, isEdgeCase: true },
        { label: 'Dua string kosong', args: ['', ''], expected: true, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"batu" dan "tuba"', args: ['batu', 'tuba'], expected: true },
        { label: '"rot" dan "roti"', args: ['rot', 'roti'], expected: false },
        { label: '"sapa" dan "sasa"', args: ['sapa', 'sasa'], expected: false },
      ],
      approaches: [
        { id: 'count', label: 'Hitung frekuensi', complexity: 'O(n)', pattern: /=\s*\{\s*\}|new\s+Map\b|Object\.create/ },
        { id: 'sort', label: 'Urutkan dulu', complexity: 'O(n log n)', pattern: /\.sort\s*\(|\.toSorted\s*\(/, note: 'Benar dan ringkas, tetapi mengurutkan lebih lambat daripada menghitung.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Hitung frekuensi',
          code: 'function isAnagram(a, b) {\n  if (a.length !== b.length) return false;\n  const hitung = {};\n  for (const huruf of a) hitung[huruf] = (hitung[huruf] || 0) + 1;\n  for (const huruf of b) {\n    if (!hitung[huruf]) return false;\n    hitung[huruf]--;\n  }\n  return true;\n}',
          expectPass: true,
        },
        {
          name: 'Urutkan',
          code: "function isAnagram(a, b) {\n  return a.split('').sort().join('') === b.split('').sort().join('');\n}",
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function isAnagram(a, b) {
  const hurufA = a.{{0}}('');
  const hurufB = b.split('');
  hurufA.{{1}}();
  hurufB.sort();
  return hurufA.{{2}}('') {{3}} hurufB.join('');
}`),
      blanks: [
        slot('Method untuk memecah string menjadi array huruf?', 'split', {
          join: '`join` milik array, string tidak punya.',
          slice: '`slice` hanya memotong, hasilnya tetap string.',
          concat: '`concat` menyambung, hasilnya tetap string.',
        }),
        slot('Method supaya urutan huruf tidak lagi berpengaruh?', 'sort', {
          reverse: 'Membalik urutan tidak membuat susunannya seragam.',
          join: '`join` menghasilkan string baru, array tetap acak.',
          push: '`push` menambah isi, tidak mengurutkan.',
        }),
        slot('Method untuk menyatukan array huruf menjadi string?', 'join', {
          split: '`split` milik string, array tidak punya.',
          push: '`push` mengembalikan panjang array, bukan teks.',
          sort: '`sort` tidak menerima `\'\'` sebagai pembanding.',
        }),
        slot('Kapan keduanya anagram?', '===', {
          '!==': 'Terbalik: ini benar saat hurufnya beda.',
          '=': '`=` mengisi nilai, bukan membandingkan.',
          '<': 'Itu memeriksa urutan abjad, bukan kesamaan.',
        }),
      ],
      trace: sortTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function isAnagram(a, b) {
  const hurufA = {{0}};
  const hurufB = b.split('');
  {{1}};
  {{2}};
  return {{3}} === {{4}};
}`),
      blanks: [
        slot('Ubah `a` menjadi array huruf.', "a.split('')", {
          a: 'String tidak punya `sort`.',
          'a.length': 'Itu hanya angka panjangnya.',
          "a.split(' ')": 'Dipecah per spasi, satu kata tetap utuh.',
        }),
        slot('Seragamkan urutan huruf `a`.', 'hurufA.sort()', {
          'a.sort()': 'String tidak punya `sort`.',
          'hurufA.reverse()': 'Membalik bukan mengurutkan.',
          'hurufA.join()': 'Menghasilkan string baru, array tidak berubah.',
        }),
        slot('Perlakukan `b` sama.', 'hurufB.sort()', {
          'hurufA.sort()': '`hurufA` sudah urut, `hurufB` masih acak.',
          'hurufB.reverse()': 'Membalik bukan mengurutkan.',
          'b.sort()': 'String tidak punya `sort`.',
        }),
        slot('Teks apa yang mewakili `a`?', "hurufA.join('')", {
          hurufA: 'Array tidak pernah `===` dengan string.',
          'hurufA.length': 'Angka tidak pernah `===` dengan string.',
          a: '`a` asli belum diurutkan.',
        }),
        slot('Teks apa yang mewakili `b`?', "hurufB.join('')", {
          "hurufA.join('')": 'Membandingkan `a` dengan dirinya selalu `true`.',
          hurufB: 'Array tidak pernah `===` dengan string.',
          b: '`b` asli belum diurutkan.',
        }),
      ],
      trace: sortTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function isAnagram(a, b) {
  {{0}};
  {{1}};
  {{2}};
  {{3}};
  {{4}};
}`),
      blanks: [
        slot('Baris yang memecah `a` menjadi huruf.', "const hurufA = a.split('')", {
          'const hurufA = a': 'String tidak punya `sort`.',
          "const hurufA = a.split(' ')": 'Dipecah per spasi, bukan per huruf.',
          'const hurufA = a.length': 'Itu hanya panjangnya.',
        }),
        slot('Baris yang memecah `b` menjadi huruf.', "const hurufB = b.split('')", {
          'const hurufB = b': 'String tidak punya `sort`.',
          "const hurufB = a.split('')": 'Itu huruf `a`, `b` tidak pernah diperiksa.',
          "const hurufB = b.split(' ')": 'Dipecah per spasi, bukan per huruf.',
        }),
        slot('Baris yang merapikan huruf `a`.', 'hurufA.sort()', {
          'a.sort()': 'String tidak punya `sort`.',
          'hurufA.reverse()': 'Membalik bukan mengurutkan.',
          "hurufA.join('')": 'Hasilnya dibuang, array tidak berubah.',
        }),
        slot('Baris yang merapikan huruf `b`.', 'hurufB.sort()', {
          'hurufA.sort()': '`hurufB` masih acak.',
          'b.sort()': 'String tidak punya `sort`.',
          'hurufB.reverse()': 'Membalik bukan mengurutkan.',
        }),
        slot('Baris yang membandingkan keduanya.', "return hurufA.join('') === hurufB.join('')", {
          'return hurufA === hurufB': 'Dua array berbeda tidak pernah `===`.',
          'return hurufA.length === hurufB.length': 'Panjang sama belum tentu hurufnya sama.',
          'return a === b': 'Urutan huruf anagram boleh berbeda.',
        }),
      ],
      trace: sortTrace,
    }],
  },
  practice: {
    read: {
      args: ['aab', 'aba'],
      predict: { answer: true, wrong: [false] },
      purpose: slot('`hitung` dipakai untuk menyimpan apa?', 'Jatah tiap huruf yang masih bisa dipakai', {
        'Semua huruf `a` sesuai urutannya': 'Yang disimpan angka per huruf. Huruf kembar tidak ditulis dua kali.',
        'Posisi tiap huruf di `a`': 'Angkanya jumlah kemunculan, bukan posisi.',
      }),
      frameLines: [[2, 3], [4, 5], [4, 5], [4, 5], [7, 8, 9], [7, 8, 9, 11]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 0,
        option: 'if (a.length < b.length) return false',
        inputs: [
          { args: ['kasur', 'rusak'], got: true, expected: true },
          { args: ['api', 'apik'], got: false, expected: false },
          { args: ['apik', 'api'], got: true, expected: false },
        ],
      },
      {
        tier: 'challenge',
        blank: 3,
        option: 'if (hitung[huruf] === 0) return false',
        inputs: [
          { args: ['makan', 'kaman'], got: true, expected: true },
          { args: ['aab', 'abb'], got: false, expected: false },
          { args: ['kuda', 'kudo'], got: true, expected: false },
        ],
      },
    ],
    change: [
      {
        request: 'Huruf besar dan kecil sekarang dianggap sama, misalnya `a = "Kasur"` dan `b = "rusak"` → `true`.',
        tests: [
          { args: ['Kasur', 'rusak'], expected: true },
          { args: ['kasur', 'Rusak'], expected: true },
          { args: ['Makan', 'KAMAN'], expected: true },
          { args: ['Kuda', 'kura'], expected: false },
          { args: ['ab', 'AA'], expected: false },
          { args: ['Kasur', 'rusa'], expected: false },
        ],
        edits: [
          {
            line: 4,
            answer: 'for (const huruf of a.toLowerCase()) {',
            wrongHints: {
              'for (const huruf of a.toLowerCase) {': 'Tanpa `()` itu masih method, bukan teks, jadi tidak bisa ditelusuri.',
              'for (const huruf of a[0].toLowerCase()) {': 'Hanya huruf pertama `a` yang dicatat.',
            },
          },
          {
            line: 7,
            answer: 'for (const huruf of b.toLowerCase()) {',
            wrongHints: {
              'for (const huruf of b.toLowerCase) {': 'Tanpa `()` itu masih method, bukan teks, jadi tidak bisa ditelusuri.',
              'for (const huruf of a.toLowerCase()) {': 'Yang diperiksa jadi huruf `a`. Huruf `b` tidak pernah dibaca.',
            },
          },
        ],
        lineHints: {
          2: 'Mengecilkan huruf tidak mengubah panjang teks. Pemeriksaan ini masih benar.',
          3: 'Catatannya tetap kosong di awal.',
          11: 'Sampai di sini semua huruf sudah diperiksa. Besar kecilnya harus beres sebelumnya.',
        },
        alsoOk: {
          5: 'Bisa juga di sini, tapi huruf dari `b` juga harus dikecilkan di tempat lain.',
          8: 'Bisa juga di sini, tapi huruf `a` harus dicatat kecil dan pengurangan jatah ikut diubah.',
          9: 'Bisa juga di sini, tapi huruf `a` harus dicatat kecil dan pemeriksaan jatah ikut diubah.',
        },
        missed: 'Coba huruf besar di `a` saja, lalu di `b` saja. Keduanya harus `true`.',
        why: 'Kedua teks dikecilkan sebelum hurufnya dibaca, jadi `K` dan `k` masuk catatan yang sama.',
      },
      {
        request: 'Teks kedua sekarang boleh memakai sebagian huruf saja, misalnya `a = "kotak"` dan `b = "kota"` → `true`. Jumlah tiap huruf yang dipakai tidak boleh melebihi jumlahnya di `a`.',
        tests: [
          { args: ['kotak', 'kota'], expected: true },
          { args: ['kasur', 'rusak'], expected: true },
          { args: ['kota', 'kotak'], expected: false },
          { args: ['kotak', 'toko'], expected: false },
        ],
        edits: [
          {
            line: 2,
            answer: 'if (a.length < b.length) return false;',
            wrongHints: {
              'if (a.length > b.length) return false;': '`kota` dari `kotak` tetap ditolak, karena `a` lebih panjang.',
              'if (a.length <= b.length) return false;': 'Teks yang sama panjang, seperti `kasur` dan `rusak`, ikut ditolak.',
            },
          },
        ],
        lineHints: {
          8: 'Baris ini menolak huruf `b` yang jatahnya habis. Itu tetap dibutuhkan.',
          9: 'Tiap huruf yang dipakai tetap mengurangi jatahnya.',
          11: 'Sisa jatah huruf `a` tidak masalah, jadi `true` tetap benar.',
        },
        missed: 'Coba `a = "kotak"` dan `b = "kota"`. Apakah hasilnya sudah `true`?',
        why: 'Panjang boleh beda, asalkan `b` tidak lebih panjang. Huruf yang berlebih sudah ditolak di dalam loop.',
      },
    ],
  },
  siblings: [
    {
      id: 'first-unique-char',
      title: 'Huruf Pertama yang Sendirian',
      fnName: 'hurufUnik',
      leetcode: { number: 387, slug: 'first-unique-character-in-a-string' },
      mission: 'Kembalikan indeks huruf pertama di `teks` yang hanya muncul sekali. Jika tidak ada, kembalikan `-1`.',
      starterCode: 'function hurufUnik(teks) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Hitung dulu kemunculan tiap huruf, baru cari yang jumlahnya satu.',
        'hitung = object kosong\nuntuk tiap huruf di teks: tambah hitung[huruf]\nuntuk tiap indeks i:\n  jika hitung[teks[i]] sama dengan 1: kembalikan i\nkembalikan -1',
      ],
      tests: [
        { label: '"pepaya"', args: ['pepaya'], expected: 1 },
        { label: '"kodok"', args: ['kodok'], expected: 2 },
        { label: 'Ada di ujung: "ssttu"', args: ['ssttu'], expected: 4, isEdgeCase: true },
        { label: 'Semua kembar: "mimi"', args: ['mimi'], expected: -1, isEdgeCase: true },
        { label: 'String kosong', args: [''], expected: -1, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"z"', args: ['z'], expected: 0 },
        { label: '"rarak"', args: ['rarak'], expected: 4 },
      ],
      approaches: [
        { id: 'count', label: 'Hitung frekuensi', complexity: 'O(n)', pattern: /=\s*\{\s*\}|new\s+Map\b/ },
        { id: 'index', label: 'indexOf', complexity: 'O(n²)', pattern: /indexOf\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Hitung frekuensi', code: 'function hurufUnik(teks) {\n  const hitung = {};\n  for (const huruf of teks) hitung[huruf] = (hitung[huruf] || 0) + 1;\n  for (let i = 0; i < teks.length; i++) {\n    if (hitung[teks[i]] === 1) return i;\n  }\n  return -1;\n}', expectPass: true },
      ],
    },
    {
      id: 'ransom-note',
      title: 'Susun Pesan dari Huruf Koran',
      fnName: 'bisaDisusun',
      leetcode: { number: 383, slug: 'ransom-note' },
      mission: 'Kembalikan `true` jika `pesan` bisa disusun dari huruf-huruf di `koran`, tiap huruf di `koran` hanya boleh dipakai sekali.',
      starterCode: 'function bisaDisusun(pesan, koran) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Anggap `koran` sebagai stok huruf. Tiap huruf `pesan` mengurangi stok itu.',
        'stok = object kosong\nuntuk tiap huruf di koran: tambah stok[huruf]\nuntuk tiap huruf di pesan:\n  jika stok[huruf] habis: kembalikan false\n  kurangi stok[huruf]\nkembalikan true',
      ],
      tests: [
        { label: '"rasa" dari "pasar"', args: ['rasa', 'pasar'], expected: true },
        { label: '"sapu" dari "pasar"', args: ['sapu', 'pasar'], expected: false },
        { label: 'Stok kurang: "mama" dari "madu"', args: ['mama', 'madu'], expected: false, isEdgeCase: true },
        { label: 'Pesan kosong', args: ['', 'koran'], expected: true, isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '"lala" dari "halaman kalah"', args: ['lala', 'halaman kalah'], expected: true },
        { label: '"kue" dari "bakul"', args: ['kue', 'bakul'], expected: false },
      ],
      approaches: [
        { id: 'count', label: 'Hitung frekuensi', complexity: 'O(n + m)', pattern: /=\s*\{\s*\}|new\s+Map\b/ },
        { id: 'remove', label: 'Cari lalu buang', complexity: 'O(n × m)', pattern: /indexOf|includes|\.replace\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Stok huruf', code: 'function bisaDisusun(pesan, koran) {\n  const stok = {};\n  for (const huruf of koran) stok[huruf] = (stok[huruf] || 0) + 1;\n  for (const huruf of pesan) {\n    if (!stok[huruf]) return false;\n    stok[huruf]--;\n  }\n  return true;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
