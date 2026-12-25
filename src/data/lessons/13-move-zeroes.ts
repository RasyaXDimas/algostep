import type { AlgorithmLesson, TraceFrame } from '../../types/curriculum';
import { addPath, chain, codeLines, slot } from './helpers';

const mission =
  'Geser semua `0` di `arr` ke belakang tanpa mengubah urutan angka lainnya, lalu kembalikan array-nya. Array kosong atau tanpa `0` tidak berubah.';

const pointerTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { i: '-', tulis: 0 }, array: [0, 4, 0, 7, 2], pointers: { tulis: 0 }, note: '`tulis` menunjuk tempat untuk angka bukan nol berikutnya.' },
  { stepLabel: 'i = 0', variables: { i: 0, tulis: 0 }, array: [0, 4, 0, 7, 2], pointers: { tulis: 0, i: 0 }, note: 'Nol dilewati, `tulis` diam.' },
  { stepLabel: 'i = 1', variables: { i: 1, tulis: 1 }, array: [4, 4, 0, 7, 2], pointers: { tulis: 1, i: 1 }, note: '`4` ditulis di indeks `0`, lalu `tulis` maju.' },
  { stepLabel: 'i = 3', variables: { i: 3, tulis: 2 }, array: [4, 7, 0, 7, 2], pointers: { tulis: 2, i: 3 }, note: 'Nol di `i = 2` sudah dilewati. `7` ditulis di indeks `1`.' },
  { stepLabel: 'i = 4', variables: { i: 4, tulis: 3 }, array: [4, 7, 2, 7, 2], pointers: { tulis: 3, i: 4 }, note: '`2` ditulis di indeks `2`. Sisa di belakang masih nilai lama.' },
  { stepLabel: 'Isi nol', variables: { i: 4, tulis: 3 }, array: [4, 7, 2, 0, 0], pointers: { tulis: 3 }, note: 'Mulai dari `tulis` sampai ujung, isi `0`.' },
];

const buildTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { x: '-', hasil: '[]' }, array: [0, 4, 0, 7, 2], note: '`hasil` adalah array baru yang masih kosong.' },
  { stepLabel: 'x = 0', variables: { x: 0, hasil: '[]' }, array: [0, 4, 0, 7, 2], pointers: { x: 0 }, note: 'Nol tidak dimasukkan dulu.' },
  { stepLabel: 'x = 4', variables: { x: 4, hasil: '[4]' }, array: [0, 4, 0, 7, 2], pointers: { x: 1 }, note: '`4` ditambahkan di belakang `hasil`.' },
  { stepLabel: 'x = 7', variables: { x: 7, hasil: '[4, 7]' }, array: [0, 4, 0, 7, 2], pointers: { x: 3 }, note: 'Nol kedua dilewati, lalu `7` masuk.' },
  { stepLabel: 'x = 2', variables: { x: 2, hasil: '[4, 7, 2]' }, array: [0, 4, 0, 7, 2], pointers: { x: 4 }, note: '`2` masuk. Semua angka bukan nol sudah terkumpul.' },
  { stepLabel: 'Isi nol', variables: { x: 2, hasil: '[4, 7, 2, 0, 0]' }, array: [0, 4, 0, 7, 2], note: 'Tambah `0` sampai panjang `hasil` sama dengan `arr`.' },
];

const noVar = { id: 'no-var', pattern: /\bvar\s/, message: 'Gunakan `let` atau `const`, hindari `var`.', severity: 'warn' as const };

const lesson: AlgorithmLesson = {
  id: 'move-zeroes',
  fnName: 'geserNol',
  tiers: {
    easy: {
      mission,
      lines: codeLines(`function geserNol(arr) {
  let tulis = {{0}};
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] !== 0) {
      arr[tulis] = {{1}};
      tulis++;
    }
  }
  for (let i = {{2}}; i < arr.length; i++) {
    arr[i] = 0;
  }
  return arr;
}`),
      blanks: [
        slot('Di indeks mana angka bukan nol pertama ditaruh?', '0', {
          '1': 'Indeks `0` jadi tidak pernah ditulisi.',
          'arr.length': 'Angka akan ditulis di luar array, bukan dari depan.',
        }),
        slot('Nilai apa yang dipindahkan ke depan?', 'arr[i]', {
          i: '`i` hanya nomor indeks, bukan angka di dalam array.',
          'arr[tulis]': 'Menyalin ke dirinya sendiri: tidak ada yang berpindah.',
        }),
        slot('Dari indeks mana sisanya harus diisi nol?', 'tulis', {
          '0': 'Angka yang sudah dirapikan ikut tertimpa nol.',
          'arr.length': 'Loop tidak jalan, nilai lama tertinggal di belakang.',
        }),
      ],
      trace: pointerTrace,
    },
    medium: {
      mission,
      lines: codeLines(`function geserNol(arr) {
  {{0}} tulis = 0;
  for (let i = 0; i < arr.length; i++) {
    if ({{1}}) {
      arr[tulis] = arr[i];
      {{2}};
    }
  }
  for (let i = tulis; {{3}}; i++) {
    arr[i] = 0;
  }
  return arr;
}`),
      blanks: [
        slot('Keyword untuk variabel yang nilainya akan bertambah?', 'let', {
          const: '`const` tidak bisa diubah, jadi `tulis++` error.',
          return: '`return` langsung mengakhiri fungsi.',
          if: '`if` memeriksa syarat, bukan membuat variabel.',
        }),
        slot('Angka yang mana yang dipindahkan ke depan?', 'arr[i] !== 0', {
          'arr[i] === 0': 'Terbalik: malah nolnya yang dikumpulkan di depan.',
          'arr[i] > 0': 'Angka negatif ikut terbuang.',
          'tulis !== 0': '`tulis` mulai dari `0`, jadi syaratnya tidak pernah benar.',
        }),
        slot('Setelah menulis, apa yang terjadi pada `tulis`?', 'tulis++', {
          'tulis--': '`tulis` mundur ke indeks negatif.',
          'i++': 'Satu angka jadi terlewat, dan `tulis` tetap diam.',
          'tulis + 1': 'Hasilnya tidak disimpan, `tulis` tidak berubah.',
        }),
        slot('Sampai mana nol diisikan?', 'i < arr.length', {
          'i <= arr.length': 'Array jadi bertambah panjang satu elemen.',
          'i < tulis': '`i` mulai dari `tulis`, jadi loop tidak pernah jalan.',
          'arr[i] !== 0': 'Bisa berhenti terlalu cepat, atau tidak pernah berhenti di ujung array.',
        }),
      ],
      trace: pointerTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`function geserNol(arr) {
  {{0}};
  for (let i = 0; i < arr.length; i++) {
    if ({{1}}) {
      {{2}};
      {{3}};
    }
  }
  for ({{4}}; i < arr.length; i++) {
    {{5}};
  }
  return arr;
}`),
      blanks: [
        slot('Siapkan penunjuk tempat menulis.', 'let tulis = 0', {
          'const tulis = 0': '`const` tidak bisa dinaikkan.',
          'let tulis = 1': 'Indeks `0` tidak pernah ditulisi.',
          'let tulis = arr.length': 'Menulisnya jadi di luar array.',
        }),
        slot('Angka yang mana yang dipindahkan ke depan?', 'arr[i] !== 0', {
          'arr[i] === 0': 'Terbalik: malah nolnya yang dikumpulkan.',
          'i !== 0': 'Itu memeriksa indeks, bukan isi array.',
          'arr[i] > 0': 'Angka negatif ikut terbuang.',
        }),
        slot('Taruh angka sekarang di posisi tulis.', 'arr[tulis] = arr[i]', {
          'arr[i] = arr[tulis]': 'Arahnya terbalik: angka sekarang malah tertimpa.',
          'arr[tulis] = i': 'Yang tersimpan nomor indeks, bukan angkanya.',
          'tulis = arr[i]': '`tulis` itu indeks, isi array tidak berubah.',
        }),
        slot('Geser tempat menulis berikutnya.', 'tulis++', {
          'tulis--': '`tulis` mundur ke indeks negatif.',
          'i++': 'Satu angka jadi terlewat.',
          'tulis + 1': 'Hasilnya tidak disimpan.',
        }),
        slot('Dari mana loop kedua mulai?', 'let i = tulis', {
          'let i = 0': 'Angka yang sudah dirapikan tertimpa nol.',
          'let i = tulis + 1': 'Indeks `tulis` sendiri tidak diisi nol.',
          'let i = arr.length': 'Loop tidak pernah jalan.',
        }),
        slot('Apa yang dilakukan pada tiap posisi sisa?', 'arr[i] = 0', {
          'arr[i] = tulis': 'Yang diisikan jumlah angka bukan nol, bukan `0`.',
          'arr[tulis] = 0': '`tulis` tidak bergerak, hanya satu posisi yang diisi.',
          'arr.push(0)': 'Array terus memanjang, loop tidak pernah selesai.',
        }),
      ],
      trace: pointerTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`function geserNol(arr) {
  {{0}};
  for (let i = 0; i < arr.length; i++) {
    {{1}} {
      {{2}};
      tulis++;
    }
  }
  {{3}} {
    arr[i] = 0;
  }
  {{4}};
}`),
      blanks: [
        slot('Baris untuk menyiapkan penunjuk tulis.', 'let tulis = 0', {
          'const tulis = 0': '`const` tidak bisa dinaikkan.',
          'let tulis = 1': 'Indeks `0` tidak pernah ditulisi.',
          'let tulis = []': '`tulis` harus angka indeks, bukan array.',
        }),
        slot('Baris yang memilih angka untuk dipindahkan.', 'if (arr[i] !== 0)', {
          'if (arr[i] === 0)': 'Terbalik: nolnya yang dipilih.',
          'if (arr[i] > 0)': 'Angka negatif ikut terbuang.',
          'if (i !== 0)': 'Itu memeriksa indeks, bukan isinya.',
        }),
        slot('Baris yang memindahkan angkanya.', 'arr[tulis] = arr[i]', {
          'arr[i] = arr[tulis]': 'Arahnya terbalik.',
          'arr[tulis] = i': 'Yang tersimpan nomor indeks.',
          'arr.push(arr[i])': 'Angka ditambah di ujung, loop tidak selesai.',
        }),
        slot('Baris loop untuk bagian yang diisi nol.', 'for (let i = tulis; i < arr.length; i++)', {
          'for (let i = 0; i < arr.length; i++)': 'Semua angka tertimpa nol.',
          'for (let i = tulis; i < tulis; i++)': 'Syaratnya langsung salah.',
          'if (tulis < arr.length)': '`i` belum dibuat di sini, jadi error.',
        }),
        slot('Baris terakhir: apa yang dikembalikan?', 'return arr', {
          'return tulis': 'Itu banyaknya angka bukan nol, bukan array.',
          'return arr.length': 'Itu panjang array.',
          'return arr[tulis]': 'Itu hanya satu elemen.',
        }),
      ],
      trace: pointerTrace,
    },
    prehard: {
      mission,
      headerLine: 'function geserNol(arr) {',
      footerLine: '}',
      startStep: 's1',
      steps: addPath(
        chain([
          ['let', 'Siapkan penunjuk tulis. Nilainya akan berubah.', { const: '`const` tidak bisa dinaikkan.', var: 'Hindari `var`.', return: 'Belum ada yang dikembalikan.' }],
          ['tulis', 'Nama penunjuk tempat menulis.', { arr: '`arr` sudah dipakai parameter.', for: '`for` adalah keyword, bukan nama.', if: '`if` adalah keyword, bukan nama.' }],
          ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
          ['0', 'Mulai menulis di indeks berapa?', { '1': 'Indeks `0` tidak pernah ditulisi.', '-1': 'Indeks `-1` tidak ada.', 'arr.length': 'Itu di luar array.' }],
          ';',
          ['for', 'Baca semua elemen.', { if: '`if` hanya jalan sekali.', return: 'Belum ada hasil.', const: '`const` membuat variabel.' }],
          '(',
          ['let', 'Siapkan penunjuk baca.', { const: '`const` tidak bisa dinaikkan.', var: '`var` bocor keluar loop.', new: '`new` membuat object.' }],
          ['i', 'Nama penunjuk baca.', { arr: '`arr` adalah array-nya.', tulis: '`tulis` sudah dipakai.', let: '`let` bukan nama.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
          ['0', 'Mulai membaca dari indeks berapa?', { '1': 'Elemen pertama terlewat.', '-1': 'Indeks `-1` tidak ada.', 'arr.length': 'Loop langsung berhenti.' }],
          ';',
          ['i', 'Kondisi: apa yang dibandingkan?', { tulis: 'Loop ini dikendalikan penunjuk baca.', arr: 'Bandingkan indeksnya.', let: 'Sudah dideklarasikan.' }],
          ['<', 'Pembandingnya.', { '<=': 'Membaca satu posisi di luar array.', '>': 'Loop langsung berhenti.', '=': '`=` mengisi nilai.' }],
          ['arr.length', 'Batasnya.', { tulis: '`tulis` masih `0` di awal.', arr: 'Yang dibutuhkan panjangnya.', '0': '`i < 0` langsung salah.' }],
          ';',
          ['i', 'Yang diperbarui tiap putaran.', { tulis: '`tulis` hanya maju saat menulis.', arr: 'Array tidak bisa di-increment.', '0': 'Angka `0` tidak bisa diubah, bukan variabel.' }],
          ['++', 'Bagaimana `i` berubah?', { '--': '`i` turun terus: loop tidak pernah berhenti.', '+': '`+` saja tidak mengubah `i`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
          ')', '{',
          ['if', 'Pilih angka yang perlu dipindahkan.', { while: 'Cukup diperiksa sekali per angka.', for: 'Tidak perlu loop lagi.', return: 'Loop belum selesai.' }],
          '(',
          ['arr[i]', 'Apa yang diperiksa?', { i: 'Itu indeks, bukan isinya.', 'arr[tulis]': 'Yang diperiksa angka yang sedang dibaca.', tulis: 'Itu indeks tempat menulis.' }],
          ['!==', 'Pembandingnya: kita mau yang bukan nol.', { '===': 'Malah nolnya yang dipilih.', '>': 'Angka negatif terbuang.', '=': '`=` mengisi nilai.' }],
          ['0', 'Angka apa yang harus dilewati?', { '1': 'Yang digeser ke belakang nol.', i: '`i` adalah indeks.', tulis: '`tulis` adalah indeks.' }],
          ')', '{',
          ['arr[tulis]', 'Tulis ke mana?', { 'arr[i]': 'Itu sumbernya.', tulis: 'Isi array tidak berubah.', arr: 'Seluruh array akan tergantikan.' }],
          ['=', 'Salin nilainya.', { '===': '`===` membandingkan.', '+=': 'Nilai lama jadi dijumlahkan.', '-=': 'Nilai lama jadi dikurangi.' }],
          ['arr[i]', 'Salin apa?', { i: 'Itu indeks, bukan angkanya.', 'arr[tulis]': 'Menyalin ke dirinya sendiri.', '0': 'Angkanya hilang jadi nol.' }],
          ';',
          ['tulis', 'Apa yang dimajukan setelah menulis?', { i: '`i` sudah dimajukan oleh loop.', arr: 'Array tidak bisa di-increment.', '0': 'Angka `0` tidak bisa diubah, bukan variabel.' }],
          ['++', 'Majukan satu.', { '--': 'Mundur ke indeks negatif.', '+': '`+` saja tidak mengubah nilai.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
          ';', '}', '}',
          ['for', 'Isi sisa posisi dengan nol.', { if: '`if` hanya mengisi satu kali.', return: 'Belakang array belum diisi nol.', else: 'Tidak ada `if` di depannya.' }],
          '(',
          ['let', 'Penunjuk baru untuk loop ini.', { const: '`const` tidak bisa dinaikkan.', var: 'Hindari `var`.', new: '`new` membuat object.' }],
          ['i', 'Nama penunjuknya.', { tulis: '`tulis` tidak perlu dibuat ulang.', arr: '`arr` adalah array-nya.', let: '`let` bukan nama.' }],
          ['=', 'Isi nilai awalnya.', { '<': '`<` untuk kondisi.', '===': '`===` membandingkan.', '+=': 'Belum punya nilai.' }],
          ['tulis', 'Sisa posisi dimulai dari mana?', { '0': 'Semua angka tertimpa nol.', 'arr.length': 'Loop tidak pernah jalan.', i: '`i` baru ini belum punya nilai.' }],
          ';',
          ['i', 'Kondisi: apa yang dibandingkan?', { tulis: '`tulis` tidak berubah di loop ini.', arr: 'Bandingkan indeksnya.', let: 'Sudah dideklarasikan.' }],
          ['<', 'Pembandingnya.', { '<=': 'Array bertambah satu elemen.', '>': 'Loop tidak jalan.', '=': '`=` mengisi nilai.' }],
          ['arr.length', 'Batasnya.', { tulis: '`i` mulai dari `tulis`, loop tidak jalan.', arr: 'Yang dibutuhkan panjangnya.', '0': '`i < 0` tidak pernah benar.' }],
          ';',
          ['i', 'Yang diperbarui tiap putaran.', { tulis: '`i` jadi tidak pernah maju.', arr: 'Array tidak bisa di-increment.', '0': 'Angka `0` tidak bisa diubah, bukan variabel.' }],
          ['++', 'Bagaimana `i` berubah?', { '--': '`i` turun terus, menimpa angka di depan, dan loop tidak berhenti.', '+': '`+` saja tidak mengubah `i`.', '===': '`===` hanya membandingkan, nilainya tidak berubah.' }],
          ')', '{',
          ['arr[i]', 'Posisi mana yang diisi?', { 'arr[tulis]': 'Hanya satu posisi yang terisi.', i: 'Array tidak berubah.', arr: 'Seluruh array akan tergantikan.' }],
          ['=', 'Isi nilainya.', { '===': '`===` hanya membandingkan.', '+=': 'Nilai lama tidak hilang.', '!==': '`!==` hanya membandingkan.' }],
          ['0', 'Diisi apa?', { '1': 'Yang dipindah ke belakang adalah nol.', tulis: 'Itu banyaknya angka bukan nol.', i: 'Yang tersimpan nomor indeks.' }],
          ';', '}',
          ['return', 'Selesai, serahkan hasilnya.', { 'console.log': 'Mencetak saja tidak mengembalikan nilai.', break: '`break` hanya untuk loop.', const: 'Tidak perlu variabel baru.' }],
          ['arr', 'Apa yang dikembalikan?', { tulis: 'Itu banyaknya angka bukan nol.', 'arr.length': 'Itu panjang array.', 'arr[i]': '`i` sudah tidak ada di luar loop.' }],
          ';',
        ]),
        's1',
        {
          pointer: 'Kali ini rapikan langsung di `arr` dengan satu penunjuk tulis yang terus maju. Keyword apa untuk membuatnya?',
          push: 'Kali ini kumpulkan angkanya ke array baru, yang tidak pernah diganti dengan array lain. Keyword apa?',
        },
        'const',
        { var: 'Hindari `var`.', return: 'Belum ada yang dikembalikan.' },
        [
            ['hasil', 'Nama array barunya.', { arr: '`arr` sudah dipakai parameter.', for: '`for` adalah keyword, bukan nama.', return: '`return` adalah keyword, bukan nama.' }],
            ['=', 'Isi nilai awalnya.', { '===': '`===` membandingkan.', '+=': 'Variabel baru belum punya nilai.', '=>': '`=>` membuat fungsi.' }],
            ['[]', 'Array barunya mulai dari mana?', { '{}': 'Object tidak punya `push`.', arr: 'Itu array yang sama, bukan array baru.', '0': 'Angka tidak bisa menampung elemen.' }],
            ';',
            ['for', 'Baca semua angka.', { if: '`if` hanya jalan sekali.', return: 'Belum ada hasil.', new: '`new` membuat object, bukan mengulang.' }],
            '(',
            ['const', 'Siapkan variabel untuk angka yang sedang dibaca.', { new: '`new` membuat object.', return: 'Header loop belum selesai.', if: '`if` memeriksa syarat, bukan membuat variabel.' }],
            ['x', 'Nama untuk tiap angka.', { arr: '`arr` adalah array yang dibaca.', hasil: '`hasil` sudah dipakai untuk array baru.', '0': 'Angka bukan nama variabel.' }],
            ['of', 'Ambil nilainya, bukan nomor indeksnya.', { in: '`in` memberi nomor indeks berupa teks.', '=': '`=` mengisi satu nilai, tidak menelusuri.', ':': '`:` tidak dipakai untuk menelusuri array.' }],
            ['arr', 'Angkanya diambil dari mana?', { hasil: '`hasil` masih kosong.', 'arr.length': 'Angka tidak bisa ditelusuri.', x: '`x` baru saja dibuat, belum berisi array.' }],
            ')', '{',
            ['if', 'Saring angkanya.', { while: 'Cukup diperiksa sekali per angka.', for: 'Tidak perlu loop lagi.', return: 'Loop belum selesai.' }],
            '(',
            ['x', 'Apa yang diperiksa?', { arr: 'Itu seluruh array, bukan satu angka.', hasil: 'Itu array barunya.', i: 'Di loop ini tidak ada `i`.' }],
            ['!==', 'Pembandingnya: kita mau yang bukan nol.', { '===': 'Malah nolnya yang dipilih.', '>': 'Angka negatif ikut terbuang.', '=': '`=` mengisi nilai.' }],
            ['0', 'Angka apa yang tidak ikut dimasukkan?', { '1': 'Angka `1` yang tertahan, nolnya ikut masuk.', x: 'Angka itu selalu sama dengan dirinya.', '[]': 'Angka tidak pernah sama persis dengan array.' }],
            ')', '{',
            ['hasil.push', 'Taruh di belakang array baru.', { 'hasil.unshift': '`unshift` menaruh di depan, urutannya terbalik.', 'hasil.pop': '`pop` membuang elemen terakhir.', 'arr.push': '`arr` terus memanjang, loop tidak selesai.' }],
            '(',
            ['x', 'Apa yang dimasukkan?', { arr: 'Yang masuk seluruh array.', '0': 'Angkanya hilang, yang masuk nol.', 'hasil.length': 'Itu banyaknya isi, bukan angka yang dibaca.' }],
            ')', ';', '}', '}',
            ['while', 'Tambah nol selama array baru masih kependekan.', { if: '`if` hanya menambah satu nol.', return: 'Nolnya belum ditambahkan.', const: 'Tidak perlu variabel baru.' }],
            '(',
            ['hasil.length', 'Panjang siapa yang masih kurang?', { hasil: 'Yang dibandingkan harus panjangnya.', x: '`x` hanya ada di dalam loop `for`.', i: 'Tidak ada `i` di cara ini.' }],
            ['<', 'Pembandingnya.', { '<=': 'Kelebihan satu nol.', '>': 'Tidak pernah benar, nol tidak ditambahkan.', '===': 'Hanya benar saat sudah sama panjang.' }],
            ['arr.length', 'Sampai sepanjang apa?', { arr: 'Yang dibutuhkan panjangnya.', 'hasil.length': 'Panjang tidak pernah lebih kecil dari dirinya sendiri.', '0': 'Panjang tidak pernah di bawah `0`.' }],
            ')', '{',
            ['hasil.push', 'Tambahkan di belakang.', { 'hasil.unshift': 'Nolnya masuk ke depan.', 'arr.push': '`hasil` tidak memanjang, loop tidak selesai.', 'hasil.pop': '`pop` membuang elemen, bukan menambah.' }],
            '(',
            ['0', 'Diisi apa?', { '1': 'Yang dipindah ke belakang adalah nol.', x: '`x` sudah tidak ada di luar loop `for`.', arr: 'Itu seluruh array.' }],
            ')', ';', '}',
            ['return', 'Selesai, serahkan hasilnya.', { 'console.log': 'Mencetak saja tidak mengembalikan nilai.', break: '`break` hanya untuk loop.', const: 'Tidak perlu variabel baru.' }],
            ['hasil', 'Array mana yang dikembalikan?', { arr: '`arr` belum dirapikan.', 'hasil.length': 'Itu panjangnya, bukan array.', x: '`x` sudah tidak ada di luar loop.' }],
            ';',
        ],
      ),
      pool: [],
      traceByBranch: { pointer: pointerTrace, push: buildTrace },
    },
    hard: {
      mission,
      starterCode: 'function geserNol(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Rapikan dulu angka yang bukan nol ke depan, satu per satu. Tempat yang tersisa di belakang pasti milik nol.',
        'tulis = 0\nuntuk tiap indeks i:\n  jika arr[i] bukan 0: arr[tulis] = arr[i], tulis naik 1\nisi arr dari tulis sampai ujung dengan 0\nkembalikan arr',
      ],
      tests: [
        { label: '[0, 4, 0, 7, 2]', args: [[0, 4, 0, 7, 2]], expected: [4, 7, 2, 0, 0] },
        { label: 'Ada negatif: [5, 0, -3, 0]', args: [[5, 0, -3, 0]], expected: [5, -3, 0, 0] },
        { label: 'Semua nol: [0, 0, 0]', args: [[0, 0, 0]], expected: [0, 0, 0], isEdgeCase: true },
        { label: 'Tanpa nol: [8, 6]', args: [[8, 6]], expected: [8, 6], isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[0, 0, 1]', args: [[0, 0, 1]], expected: [1, 0, 0] },
        { label: '[3, 0, 0, 9, -1]', args: [[3, 0, 0, 9, -1]], expected: [3, 9, -1, 0, 0] },
      ],
      approaches: [
        { id: 'splice', label: 'Hapus lalu tambah', complexity: 'O(n²)', pattern: /\.splice\s*\(/, note: '`splice` menggeser elemen setiap kali dipanggil, jadi lambat.' },
        { id: 'pointer', label: 'Pointer tulis', complexity: 'O(n)', pattern: /\w\[[^\]]+\]\s*\]?\s*=(?!=)/ },
        { id: 'new-array', label: 'Array baru', complexity: 'O(n)', pattern: /\.(push|filter|concat)\s*\(/, note: 'Benar, tetapi memakai memori tambahan. Coba rapikan langsung di `arr`.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        {
          name: 'Pointer tulis',
          code: 'function geserNol(arr) {\n  let tulis = 0;\n  for (let i = 0; i < arr.length; i++) {\n    if (arr[i] !== 0) {\n      arr[tulis] = arr[i];\n      tulis++;\n    }\n  }\n  for (let i = tulis; i < arr.length; i++) {\n    arr[i] = 0;\n  }\n  return arr;\n}',
          expectPass: true,
        },
        {
          name: 'Array baru',
          code: 'function geserNol(arr) {\n  const hasil = arr.filter((x) => x !== 0);\n  while (hasil.length < arr.length) hasil.push(0);\n  return hasil;\n}',
          expectPass: true,
        },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`function geserNol(arr) {
  const hasil = {{0}};
  for (const x {{1}} arr) {
    if (x !== 0) {
      hasil.{{2}}(x);
    }
  }
  while (hasil.length < {{3}}) {
    hasil.push(0);
  }
  return hasil;
}`),
      blanks: [
        slot('Siapkan array baru yang masih kosong.', '[]', {
          arr: 'Array yang dibaca terus memanjang, loop tidak selesai.',
          '{}': 'Object tidak punya `push`.',
          '0': 'Angka tidak bisa menampung elemen.',
        }),
        slot('Keyword agar `x` berisi nilai tiap elemen?', 'of', {
          in: '`in` memberi nomor indeks berupa teks, bukan nilai.',
          '=': '`const x = arr` bukan bentuk loop.',
          ':': '`:` tidak dipakai untuk menelusuri array.',
        }),
        slot('Method untuk menaruh `x` di belakang `hasil`?', 'push', {
          unshift: '`unshift` menaruh di depan, urutannya terbalik.',
          pop: '`pop` membuang elemen terakhir.',
          add: '`add` milik `Set`, array tidak punya.',
        }),
        slot('Sampai sepanjang apa `hasil` diisi nol?', 'arr.length', {
          'arr.length - 1': 'Hasilnya bisa kurang satu elemen.',
          'arr.length + 1': 'Hasilnya kelebihan satu nol.',
          'hasil.length': 'Syaratnya tidak pernah benar, nol tidak ditambahkan.',
        }),
      ],
      trace: buildTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`function geserNol(arr) {
  {{0}};
  for ({{1}}) {
    if ({{2}}) {
      {{3}};
    }
  }
  while ({{4}}) {
    {{5}};
  }
  return hasil;
}`),
      blanks: [
        slot('Siapkan array hasil.', 'const hasil = []', {
          'const hasil = arr': 'Array yang dibaca terus memanjang, loop tidak selesai.',
          'const hasil = {}': 'Object tidak punya `push`.',
          'const hasil = [0]': 'Sudah ada nol di depan sebelum mulai.',
        }),
        slot('Ambil tiap nilai dari `arr`.', 'const x of arr', {
          'const x in arr': '`x` jadi nomor indeks berupa teks.',
          'const x of hasil': '`hasil` masih kosong, tidak ada yang dibaca.',
          'const x of arr.length': 'Angka tidak bisa ditelusuri dengan `of`.',
        }),
        slot('Nilai mana yang dimasukkan lebih dulu?', 'x !== 0', {
          'x === 0': 'Terbalik: nolnya yang dikumpulkan.',
          'x > 0': 'Angka negatif ikut terbuang.',
          'arr !== 0': '`arr` tidak pernah sama dengan `0`, nol ikut masuk.',
        }),
        slot('Taruh `x` di belakang hasil.', 'hasil.push(x)', {
          'hasil.unshift(x)': 'Urutannya jadi terbalik.',
          'arr.push(x)': '`arr` terus memanjang, loop tidak selesai.',
          'hasil.push(0)': 'Angkanya hilang, yang masuk nol.',
        }),
        slot('Selama apa nol masih perlu ditambahkan?', 'hasil.length < arr.length', {
          'hasil.length <= arr.length': 'Hasilnya kelebihan satu nol.',
          'arr.length < hasil.length': 'Tidak pernah benar, nol tidak ditambahkan.',
          'hasil.length === arr.length': 'Hanya benar saat sudah penuh, jadi terbalik.',
        }),
        slot('Apa yang ditambahkan?', 'hasil.push(0)', {
          'hasil.unshift(0)': 'Nol masuk ke depan.',
          'hasil.push(x)': '`x` hanya ada di dalam loop `for`.',
          'arr.push(0)': '`hasil` tidak memanjang, loop tidak selesai.',
        }),
      ],
      trace: buildTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`function geserNol(arr) {
  {{0}};
  for (const x of arr) {
    {{1}} {
      {{2}};
    }
  }
  {{3}} {
    {{4}};
  }
  return hasil;
}`),
      blanks: [
        slot('Baris untuk menyiapkan array hasil.', 'const hasil = []', {
          'const hasil = arr': 'Array yang dibaca terus memanjang, loop tidak selesai.',
          'const hasil = {}': 'Object tidak punya `push`.',
          'const hasil = arr.length': 'Itu angka, bukan array.',
        }),
        slot('Baris yang memilih nilai untuk dimasukkan.', 'if (x !== 0)', {
          'if (x === 0)': 'Terbalik.',
          'if (x > 0)': 'Angka negatif ikut terbuang.',
          'if (arr[x] !== 0)': '`x` sudah berupa nilai, bukan indeks.',
        }),
        slot('Baris yang menyimpan nilai itu.', 'hasil.push(x)', {
          'hasil.unshift(x)': 'Urutannya terbalik.',
          'hasil = x': '`const` tidak bisa diisi ulang.',
          'hasil.push(arr)': 'Yang masuk seluruh array, bukan satu nilai.',
        }),
        slot('Baris pembuka untuk menambah nol.', 'while (hasil.length < arr.length)', {
          'if (hasil.length < arr.length)': '`if` hanya menambah satu nol.',
          'while (hasil.length <= arr.length)': 'Kelebihan satu nol.',
          'while (arr.length < hasil.length)': 'Tidak pernah benar.',
        }),
        slot('Isi badan loop kedua.', 'hasil.push(0)', {
          'hasil.unshift(0)': 'Nol masuk ke depan.',
          'arr.push(0)': 'Loop tidak pernah selesai.',
          'hasil.pop()': '`pop` membuang elemen, bukan menambah.',
        }),
      ],
      trace: buildTrace,
    }],
  },
  practice: {
    read: {
      args: [[0, 4, 0, 7, 2]],
      predict: {
        answer: [4, 7, 2, 0, 0],
        wrong: [[4, 7, 2, 7, 2], [0, 0, 4, 7, 2]],
      },
      purpose: slot('`tulis` dipakai untuk menyimpan apa?', 'Indeks tempat angka bukan nol berikutnya ditaruh', {
        'Indeks angka yang sedang dibaca': 'Angka yang sedang dibaca ditunjuk oleh `i`.',
        'Banyaknya nol yang sudah dilewati': '`tulis` naik saat angkanya bukan nol, bukan saat ketemu nol.',
      }),
      frameLines: [[2], [3, 4], [3, 4, 5, 6], [3, 4, 5, 6], [3, 4, 5, 6], [9, 10, 12]],
    },
    test: [
      {
        tier: 'challenge',
        blank: 1,
        option: 'if (arr[i] > 0)',
        inputs: [
          { args: [[0, 5, 0, 3]], got: [5, 3, 0, 0], expected: [5, 3, 0, 0] },
          { args: [[5, 0, -3, 0]], got: [5, 0, 0, 0], expected: [5, -3, 0, 0] },
          { args: [[0, 0, 1]], got: [1, 0, 0], expected: [1, 0, 0] },
        ],
      },
      {
        tier: 'challenge',
        blank: 2,
        option: 'arr[i] = arr[tulis]',
        inputs: [
          { args: [[3, 5, 0, 0]], got: [3, 5, 0, 0], expected: [3, 5, 0, 0] },
          { args: [[3, 0, 5, 0]], got: [3, 0, 0, 0], expected: [3, 5, 0, 0] },
          { args: [[4, 7, 1]], got: [4, 7, 1], expected: [4, 7, 1] },
        ],
      },
    ],
    change: [
      {
        request: 'Yang diminta sekarang banyaknya angka nol di dalam array, bukan array-nya. Contoh: `[0, 4, 0, 7, 2]` → `2`.',
        tests: [
          { args: [[0, 4, 0, 7, 2]], expected: 2 },
          { args: [[5, 0, 0]], expected: 2 },
          { args: [[8, 6]], expected: 0 },
          { args: [[0, 0, 0]], expected: 3 },
        ],
        edits: [
          {
            line: 12,
            answer: 'return arr.length - tulis;',
            wrongHints: {
              'return tulis;': '`tulis` menghitung angka yang bukan nol, bukan nolnya.',
              'return arr[tulis];': 'Itu isi di posisi `tulis`, bukan banyaknya nol.',
            },
          },
        ],
        lineHints: {
          2: '`tulis` tetap mulai dari `0`, supaya hitungannya pas.',
          6: '`tulis` tetap maju satu untuk tiap angka yang dipindahkan.',
          9: 'Perulangan ini boleh tetap ada. Yang berubah: apa yang diserahkan di akhir.',
        },
        alsoOk: {
          4: 'Bisa juga di sini, tapi syaratnya dibalik supaya `tulis` menghitung nol, dan `return` ikut diganti.',
        },
        missed: 'Coba `[5, 0, 0]`. Apakah yang keluar sudah `2`?',
        why: '`tulis` berhenti di banyaknya angka bukan nol. Panjang array dikurangi `tulis` adalah banyaknya nol.',
      },
      {
        request: 'Yang digeser ke belakang sekarang angka `9`, bukan `0`. Angka `0` jadi angka biasa. Contoh: `[9, 0, 4]` → `[0, 4, 9]`.',
        tests: [
          { args: [[9, 4, 0, 9, 2]], expected: [4, 0, 2, 9, 9] },
          { args: [[5, 9, 0]], expected: [5, 0, 9] },
          { args: [[0, 0, 3]], expected: [0, 0, 3] },
          { args: [[9, 9]], expected: [9, 9] },
          { args: [[12, 9, 3]], expected: [12, 3, 9] },
        ],
        edits: [
          {
            line: 4,
            answer: 'if (arr[i] !== 9) {',
            wrongHints: {
              'if (arr[i] === 9) {': 'Terbalik: malah angka `9` yang dikumpulkan di depan.',
              "if (arr[i] !== '9') {": 'Angka tidak pernah sama persis dengan teks, jadi `9` ikut dipilih.',
            },
          },
          {
            line: 10,
            answer: 'arr[i] = 9;',
            wrongHints: {
              'arr[9] = 0;': 'Yang diisi `0` di indeks `9`, bukan `9` di indeks `i`.',
              'arr[i] += 9;': 'Nilai lama ikut dijumlahkan dengan `9`.',
            },
          },
        ],
        lineHints: {
          2: '`tulis` tetap mulai dari indeks `0`.',
          5: 'Cara memindahkan angka ke depan tetap sama.',
          9: 'Sisa posisinya tetap mulai dari `tulis`.',
        },
        alsoOk: {
          12: 'Bisa juga di sini, pakai `fill`, tapi isian nol sebelumnya jadi kerja sia-sia.',
        },
        missed: 'Coba `[9, 4, 0, 9, 2]`. Apakah kedua `9` ada di belakang, dan `0` tidak hilang?',
        why: 'Angka yang digeser muncul di dua tempat: syarat yang memilih angka, dan isian di belakang.',
      },
    ],
  },
  siblings: [
    {
      id: 'remove-element',
      title: 'Buang Satu Nilai',
      fnName: 'buangNilai',
      leetcode: { number: 27, slug: 'remove-element' },
      mission: 'Kembalikan array berisi elemen `arr` yang tidak sama dengan `nilai`, dengan urutan tetap. Jika semuanya sama dengan `nilai`, hasilnya `[]`.',
      starterCode: 'function buangNilai(arr, nilai) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Pakai penunjuk tulis lagi: hanya elemen yang lolos yang ditulis di depan, lalu buang ekornya.',
        'tulis = 0\nuntuk tiap x di arr:\n  jika x bukan nilai: arr[tulis] = x, tulis naik 1\npanjang arr = tulis\nkembalikan arr',
      ],
      tests: [
        { label: '[6, 1, 6, 4], nilai 6', args: [[6, 1, 6, 4], 6], expected: [1, 4] },
        { label: '[2, 9, 5], nilai 7', args: [[2, 9, 5], 7], expected: [2, 9, 5] },
        { label: 'Semua dibuang: [8, 8], nilai 8', args: [[8, 8], 8], expected: [], isEdgeCase: true },
        { label: 'Array kosong', args: [[], 1], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[0, 3, 0, 5], nilai 0', args: [[0, 3, 0, 5], 0], expected: [3, 5] },
        { label: '[4, 4, 2, 4, 7], nilai 4', args: [[4, 4, 2, 4, 7], 4], expected: [2, 7] },
      ],
      approaches: [
        { id: 'pointer', label: 'Pointer tulis', complexity: 'O(n)', pattern: /\w\[[^\]]+\]\s*\]?\s*=(?!=)/ },
        { id: 'new-array', label: 'Array baru', complexity: 'O(n)', pattern: /\.(push|filter)\s*\(/ },
        { id: 'splice', label: 'Hapus satu-satu', complexity: 'O(n²)', pattern: /\.splice\s*\(/ },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Pointer tulis', code: 'function buangNilai(arr, nilai) {\n  let tulis = 0;\n  for (const x of arr) {\n    if (x !== nilai) {\n      arr[tulis] = x;\n      tulis++;\n    }\n  }\n  arr.length = tulis;\n  return arr;\n}', expectPass: true },
      ],
    },
    {
      id: 'sort-by-parity',
      title: 'Genap Dulu, Ganjil Kemudian',
      fnName: 'genapDulu',
      leetcode: { number: 905, slug: 'sort-array-by-parity' },
      mission: 'Kembalikan array berisi semua angka genap dari `arr` lalu semua angka ganjil, masing-masing dalam urutan aslinya. Isi `arr` bilangan bulat `0` atau lebih.',
      starterCode: 'function genapDulu(arr) {\n  // tulis kodemu di sini\n}\n',
      hints: [
        'Tulis angka genap lebih dulu, lalu angka ganjil, ke satu array hasil. Urutan tiap kelompok terjaga dengan sendirinya.',
        'hasil = array kosong\nuntuk tiap x di arr: jika x genap, masukkan ke hasil\nuntuk tiap x di arr: jika x ganjil, masukkan ke hasil\nkembalikan hasil',
      ],
      tests: [
        { label: '[7, 2, 9, 4]', args: [[7, 2, 9, 4]], expected: [2, 4, 7, 9] },
        { label: '[1, 3, 5, 2]', args: [[1, 3, 5, 2]], expected: [2, 1, 3, 5] },
        { label: 'Semua ganjil: [11, 5]', args: [[11, 5]], expected: [11, 5], isEdgeCase: true },
        { label: 'Array kosong', args: [[]], expected: [], isEdgeCase: true },
      ],
      hiddenTests: [
        { label: '[0, 3, 8]', args: [[0, 3, 8]], expected: [0, 8, 3] },
        { label: '[6, 13, 6, 1, 10]', args: [[6, 13, 6, 1, 10]], expected: [6, 6, 10, 13, 1] },
      ],
      approaches: [
        { id: 'two-pass', label: 'Kumpulkan per kelompok', complexity: 'O(n)', pattern: /\.(push|filter)\s*\(/ },
        { id: 'sort', label: 'Urutkan', complexity: 'O(n log n)', pattern: /\.sort\s*\(/, note: 'Benar jika pembandingnya hanya melihat genap atau ganjil, tetapi tidak perlu mengurutkan.' },
      ],
      bestPracticeRules: [noVar],
      samples: [
        { name: 'Dua kali jalan', code: 'function genapDulu(arr) {\n  const hasil = [];\n  for (const x of arr) {\n    if (x % 2 === 0) hasil.push(x);\n  }\n  for (const x of arr) {\n    if (x % 2 === 1) hasil.push(x);\n  }\n  return hasil;\n}', expectPass: true },
      ],
    },
  ],
};

export default lesson;
