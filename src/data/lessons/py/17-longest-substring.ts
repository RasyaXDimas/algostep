import type { AlgorithmLesson, TraceFrame } from '../../../types/curriculum';
import { OUT } from '../../../engine/atomicEngine';
import js from '../17-longest-substring';
import { addPath, codeLines, leave, NL, pyChain, slot } from '../helpers';

// Same problem and tests as in JavaScript; the code is written the way Python programmers write it.
const [shortest, average] = js.siblings;

const mission =
  'Kembalikan panjang potongan terpanjang dari `teks` (huruf-hurufnya berurutan) yang tidak punya huruf kembar. Untuk teks kosong, kembalikan `0`.';

const chars = ['a', 'b', 'c', 'b', 'd', 'a'];

const setTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { kiri: 0, jendela: 'set()', terpanjang: 0 }, array: chars, note: 'Jendela masih kosong.' },
  { stepLabel: 'kanan = 1', variables: { kiri: 0, jendela: "{'a', 'b'}", terpanjang: 2 }, array: chars, pointers: { kiri: 0, kanan: 1 }, note: '`a` lalu `b` belum kembar, jendela melebar.' },
  { stepLabel: 'kanan = 2', variables: { kiri: 0, jendela: "{'a', 'b', 'c'}", terpanjang: 3 }, array: chars, pointers: { kiri: 0, kanan: 2 }, note: '`c` juga baru. Panjang jendela `3`.' },
  { stepLabel: 'kanan = 3', variables: { kiri: 2, jendela: "{'c', 'b'}", terpanjang: 3 }, array: chars, pointers: { kiri: 2, kanan: 3 }, note: '`b` kembar: buang `a`, lalu `b` lama, baru masukkan `b` baru.' },
  { stepLabel: 'kanan = 4', variables: { kiri: 2, jendela: "{'c', 'b', 'd'}", terpanjang: 3 }, array: chars, pointers: { kiri: 2, kanan: 4 }, note: '`d` baru. Panjang `3`, belum mengalahkan rekor.' },
  { stepLabel: 'kanan = 5', variables: { kiri: 2, jendela: "{'c', 'b', 'd', 'a'}", terpanjang: 4 }, array: chars, pointers: { kiri: 2, kanan: 5 }, note: '`a` sudah dibuang tadi, jadi boleh masuk. Rekor baru: `4`.' },
];

const dictTrace: TraceFrame[] = [
  { stepLabel: 'Awal', variables: { kiri: 0, panjang: 0, terpanjang: 0 }, array: chars, note: 'Belum ada posisi huruf yang dicatat. `panjang` adalah panjang jendela saat ini.' },
  ...js.altTiers.advanced[0].trace.slice(1),
];

const loopTrace = js.altTiers.challenge[0].trace;

// --- Slots ---

const emptySet = () => slot('Siapkan penampung huruf yang masih kosong.', 'set()', {
  '{}': '`{}` adalah dict, tidak punya `add`.',
  '[]': 'List tidak punya `add`.',
  'set(teks)': 'Jendela harus kosong, bukan langsung berisi semua huruf.',
});
const emptyDict = () => slot('Siapkan catatan huruf → posisi yang masih kosong.', '{}', {
  'set()': '`set` tidak bisa menyimpan posisi: `TypeError`.',
  '[]': 'List hanya menerima nomor posisi, bukan huruf: `TypeError`.',
  "''": 'Teks tidak bisa diisi: `TypeError`.',
});

// --- Pre-Hard ---

const steps = pyChain([
  ['jendela', 'Siapkan penampung huruf potongan sekarang. Namanya?', { teks: '`teks` sudah dipakai parameter.', set: '`set` adalah nama bawaan untuk membuat set.', return: '`return` adalah kata kunci, bukan nama.' }],
  ['=', 'Isi nilai awalnya.', { '==': '`==` membandingkan.', '+=': 'Variabel baru belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
  ['set', 'Penampung huruf tanpa kembar. Dibuat dengan?', { dict: '`dict` menyimpan pasangan, tidak punya `add`.', list: '`list` tidak punya `add`.', Set: 'Huruf besar kecil dibedakan: `Set` tidak dikenal.' }],
  '(',
  ')',
  NL,
  ['kiri', 'Nama posisi tepi kiri.', { kanan: '`kanan` dipakai di loop.', jendela: 'Sudah dipakai.', teks: 'Sudah dipakai.' }],
  ['=', 'Isi nilai awalnya.', { '==': '`==` membandingkan.', '+=': 'Belum punya nilai.', '<': 'Ini bukan kondisi.' }],
  ['0', 'Jendela mulai di posisi berapa?', { '1': 'Huruf pertama dianggap di luar jendela.', '-1': 'Posisi `-1` berarti huruf paling belakang.', None: '`None` tidak bisa ditambah atau dikurangi.' }],
  NL,
  ['terpanjang', 'Nama untuk rekor panjang.', { kiri: 'Sudah dipakai.', jendela: 'Sudah dipakai.', teks: 'Sudah dipakai.' }],
  ['=', 'Isi nilai awalnya.', { '==': '`==` membandingkan.', '+=': 'Belum punya nilai.', '>': '`>` adalah pembanding.' }],
  ['0', 'Rekor sebelum membaca apa pun.', { '1': 'Teks kosong harus menghasilkan `0`.', '-1': 'Panjang tidak pernah negatif.', None: '`max` tidak bisa membandingkan `None` dengan angka.' }],
  NL,
  ['for', 'Gerakkan tepi kanan ke seluruh teks.', { if: '`if` hanya jalan sekali.', while: 'Dengan `while` posisinya harus kamu naikkan sendiri.', return: 'Belum ada hasil.' }],
  ['kanan', 'Loop ini butuh posisi dan huruf. Yang ditulis pertama?', { kiri: '`kiri` akan tertimpa tiap putaran.', teks: 'Teksnya akan tertimpa.', i: 'Baris berikutnya memakai nama posisi yang lain.' }],
  ',',
  ['huruf', 'Nama untuk huruf di posisi itu.', { kanan: 'Sudah dipakai untuk posisinya.', teks: 'Teksnya akan tertimpa.', jendela: 'Penampungnya akan tertimpa.' }],
  ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
  ['enumerate', 'Fungsi yang memberi posisi sekaligus isinya.', { range: '`range` butuh angka, bukan teks.', len: '`len` memberi satu angka, tidak bisa diulang.', list: '`list` hanya memberi huruf, tanpa posisi.' }],
  '(',
  ['teks', 'Yang ditelusuri.', { jendela: 'Jendela masih kosong.', kiri: '`kiri` hanya satu angka.', huruf: '`huruf` baru mendapat isi dari loop ini.' }],
  ')',
  ':',
  ['while', 'Susutkan selama huruf baru masih ada di jendela.', { if: 'Sekali buang belum tentu cukup.', for: '`for` menelusuri deret, bukan mengecek syarat.', return: 'Belum selesai.' }],
  ['huruf', 'Siapa yang diperiksa?', { kanan: 'Itu posisi, isi jendela huruf.', teks: 'Periksa satu huruf.', kiri: 'Itu posisi, isi jendela huruf.' }],
  ['in', 'Apakah ia sudah ada?', { '==': 'Satu huruf tidak pernah sama dengan set.', '=': '`=` mengisi nilai.', is: '`is` membandingkan dua benda.' }],
  ['jendela', 'Cari di mana?', { teks: 'Huruf itu pasti ada di teks, jadi syaratnya selalu benar.', kiri: '`kiri` hanya angka.', kanan: '`kanan` hanya angka.' }],
  ':',
  ['jendela.remove', 'Keluarkan satu huruf.', { [OUT]: 'Loop ini belum punya isi.', 'jendela.pop': '`pop` pada set tidak menerima huruf.', 'jendela.add': '`add` memasukkan, bukan mengeluarkan.' }],
  '(',
  ['teks', 'Huruf yang keluar diambil dari mana?', { jendela: 'Set tidak punya posisi.', huruf: '`huruf` hanya satu huruf, yaitu yang mau masuk.', kiri: '`kiri` hanya angka.' }],
  '[',
  ['kiri', 'Huruf di posisi mana yang keluar?', { kanan: 'Itu posisi huruf yang mau masuk.', '0': 'Huruf pertama bisa jadi sudah keluar.', huruf: 'Posisi harus angka.' }],
  ']',
  ')',
  NL,
  ['kiri', 'Satu huruf sudah keluar. Apa yang ikut berubah?', { [OUT]: 'Tepi kiri belum digeser, jadi huruf yang sama dibuang lagi.', kanan: '`for` sudah menggerakkan `kanan`.', terpanjang: 'Rekor dihitung setelah jendela bebas kembar.' }],
  ['+=', 'Geser tepi kiri.', { '-=': 'Tepi kiri mundur.', '==': '`==` hanya membandingkan.', '+': 'Tanpa `=`, `kiri` tidak berubah.' }],
  ['1', 'Berapa langkah?', { '2': 'Satu huruf keluar, bukan dua.', '0': '`kiri` tidak bergeser.', kanan: '`kiri` melompat terlalu jauh.' }],
  NL,
  leave('Satu huruf sudah keluar, tepi kiri sudah digeser. Lalu?', { 'jendela.add': 'Di dalam loop ini huruf baru masuk padahal kembarnya belum tentu habis.', terpanjang: 'Jendela mungkin masih punya huruf kembar.', break: 'Kembar yang tersisa tidak sempat dibuang.' }),
  ['jendela.add', 'Masukkan huruf baru.', { 'jendela.append': '`append` milik list.', 'jendela.push': 'Set di Python tidak punya `push`.', 'jendela.remove': '`remove` mengeluarkan, dan error kalau hurufnya tidak ada.' }],
  '(',
  ['huruf', 'Huruf yang baru datang.', { kanan: 'Yang disimpan hurufnya.', teks: 'Masukkan satu huruf saja.', kiri: 'Itu posisi, bukan huruf.' }],
  ')',
  NL,
  ['terpanjang', 'Perbarui yang mana?', { kiri: '`kiri` adalah posisi.', jendela: 'Jendela sudah diperbarui.', teks: 'Teksnya tidak diubah.' }],
  ['=', 'Simpan hasilnya.', { '==': '`==` membandingkan.', '+=': 'Itu menumpuk panjang, bukan memilih yang terbesar.', '>': '`>` adalah pembanding.' }],
  ['max', 'Pilih yang lebih besar.', { min: 'Rekor akan tetap `0`.', abs: '`abs` hanya menerima satu angka.', sum: '`sum` tidak menerima dua angka terpisah.' }],
  '(',
  ['terpanjang', 'Kandidat pertama: rekor lama.', { '0': 'Rekor lama terlupakan.', kiri: 'Itu posisi.', teks: 'Teks tidak bisa dibandingkan dengan angka.' }],
  ',',
  ['kanan - kiri + 1', 'Kandidat kedua: panjang jendela.', { 'kanan - kiri': 'Kurang satu huruf.', 'kanan + 1': 'Ikut menghitung huruf yang sudah dibuang.', 'kiri - kanan + 1': 'Terbalik, hasilnya bisa negatif.' }],
  ')',
  NL,
  leave('Rekor untuk huruf ini sudah dicatat. Lalu?', { return: 'Kalau `return` ditulis di dalam loop, hanya huruf pertama yang dibaca.', kanan: '`for` sudah menggerakkan `kanan`.', break: '`break` menghentikan loop di huruf pertama.' }),
  ['return', 'Semua huruf sudah dibaca.', { break: 'Sudah di luar loop.', print: '`print` hanya mencetak, tidak menyerahkan hasil.', if: 'Tidak ada yang diperiksa lagi.' }],
  ['terpanjang', 'Apa jawabannya?', { jendela: 'Yang diminta angka, bukan set.', kiri: 'Itu posisi.', kanan: 'Itu posisi huruf terakhir.' }],
]);

const lesson: AlgorithmLesson = {
  id: 'longest-substring',
  fnName: 'substring_unik',
  langNotes: [
    'Di Python `{}` adalah dict kosong, bukan set. Set kosong ditulis `set()`.',
    'Di JavaScript `delete` pada `Set` diam saja kalau isinya tidak ada. Di Python `remove` berhenti dengan `KeyError`.',
  ],
  tiers: {
    easy: {
      mission,
      lines: codeLines(`def substring_unik(teks):
    jendela = set()
    kiri = 0
    terpanjang = {{0}}
    for kanan, huruf in enumerate(teks):
        while huruf in jendela:
            jendela.remove(teks[{{1}}])
            kiri += 1
        jendela.add(huruf)
        terpanjang = max(terpanjang, kanan - {{2}} + 1)
    return terpanjang`, 'py'),
      blanks: [
        slot('Berapa rekor sebelum satu huruf pun dibaca?', '0', {
          '1': 'Teks kosong harus menghasilkan `0`, bukan `1`.',
          'len(teks)': '`max` tidak pernah turun, hasilnya jadi selalu panjang teks.',
        }),
        slot('Huruf di posisi mana yang keluar dari jendela?', 'kiri', {
          kanan: 'Huruf di `kanan` justru yang mau masuk, bukan yang keluar.',
          '0': 'Huruf pertama bisa sudah keluar, lalu `remove` berhenti dengan `KeyError`.',
        }),
        slot('Dari posisi mana jendela dimulai?', 'kiri', {
          terpanjang: 'Itu rekor panjang, bukan posisi awal jendela.',
          kanan: '`kanan - kanan + 1` selalu `1`.',
        }),
      ],
      trace: setTrace,
    },
    medium: {
      mission,
      lines: codeLines(`def substring_unik(teks):
    jendela = {{0}}
    kiri = 0
    terpanjang = 0
    for kanan, huruf in enumerate(teks):
        {{1}} huruf in jendela:
            jendela.{{2}}(teks[kiri])
            kiri += 1
        jendela.{{3}}(huruf)
        terpanjang = {{4}}(terpanjang, kanan - kiri + 1)
    return terpanjang`, 'py'),
      blanks: [
        emptySet(),
        slot('Menyusutkan bisa perlu lebih dari sekali. Keyword apa?', 'while', {
          if: 'Sekali buang belum tentu cukup, kembarnya bisa di tengah.',
          for: '`for` menelusuri isi set sambil membuangnya, lalu berhenti dengan `RuntimeError`.',
          elif: '`elif` hanya boleh sesudah `if`.',
        }),
        slot('Method untuk mengeluarkan huruf dari jendela?', 'remove', {
          pop: '`pop` pada set tidak menerima huruf.',
          delete: 'Set di Python tidak punya `delete`.',
          clear: '`clear` mengosongkan semuanya dan tidak menerima huruf.',
        }),
        slot('Method untuk memasukkan huruf baru?', 'add', {
          append: '`append` milik list.',
          push: 'Set di Python tidak punya `push`.',
          remove: '`remove` mengeluarkan, dan error kalau hurufnya tidak ada.',
        }),
        slot('Simpan yang lebih besar atau lebih kecil?', 'max', {
          min: 'Rekor mulai dari `0`, dengan `min` ia tetap `0`.',
          sum: '`sum` tidak menerima dua angka terpisah.',
          abs: '`abs` hanya menerima satu angka.',
        }),
      ],
      trace: setTrace,
    },
    advanced: {
      mission,
      lines: codeLines(`def substring_unik(teks):
    jendela = {{0}}
    kiri = 0
    terpanjang = 0
    for kanan, huruf in enumerate(teks):
        while {{1}}:
            {{2}}
            {{3}}
        {{4}}
        terpanjang = max(terpanjang, {{5}})
    return terpanjang`, 'py'),
      blanks: [
        emptySet(),
        slot('Kapan jendela harus disusutkan?', 'huruf in jendela', {
          'teks[kiri] in jendela': 'Itu memeriksa huruf paling kiri, bukan huruf yang mau masuk.',
          'huruf not in jendela': 'Terbalik: susutkan hanya kalau hurufnya sudah ada.',
          'len(jendela) > 0': 'Jendela dikosongkan terus, walau tidak ada yang kembar.',
        }),
        slot('Keluarkan huruf paling kiri.', 'jendela.remove(teks[kiri])', {
          'jendela.remove(huruf)': 'Kembarnya hilang, tetapi `kiri` bergeser seolah huruf kiri dibuang.',
          'jendela.remove(kiri)': '`kiri` itu posisi, isi jendela huruf: `KeyError`.',
          'jendela.clear()': 'Huruf yang masih sah ikut terbuang.',
        }),
        slot('Setelah huruf kiri dibuang, apa yang berubah?', 'kiri += 1', {
          'kiri -= 1': 'Tepi kiri mundur, padahal jendela harus menyusut.',
          'kanan += 1': '`kiri` tidak bergeser, padahal huruf kirinya sudah keluar.',
          'kiri = kanan': '`kiri` melompat terlalu jauh, huruf yang sah dianggap hilang.',
        }),
        slot('Kembarnya sudah hilang. Apa selanjutnya?', 'jendela.add(huruf)', {
          'jendela.add(teks[kiri])': 'Yang baru datang ada di `kanan`, yaitu `huruf`.',
          'jendela.add(kanan)': 'Yang disimpan hurufnya, bukan posisinya.',
          'jendela.remove(huruf)': 'Huruf baru harus masuk. `remove` di sini berhenti dengan `KeyError`.',
        }),
        slot('Berapa banyak huruf dari `kiri` sampai `kanan`?', 'kanan - kiri + 1', {
          'kanan - kiri': 'Kurang satu: kedua ujung ikut dihitung.',
          'kanan + 1': 'Itu panjang dari awal teks, huruf yang dibuang ikut terhitung.',
          kiri: 'Itu posisi awal, bukan panjang jendela.',
        }),
      ],
      trace: setTrace,
    },
    challenge: {
      mission,
      lines: codeLines(`def substring_unik(teks):
    jendela = set()
    kiri = 0
    terpanjang = 0
    {{0}}:
        {{1}}:
            {{2}}
            kiri += 1
        {{3}}
        {{4}}
    return terpanjang`, 'py'),
      blanks: [
        slot('Baris yang menggerakkan tepi kanan.', 'for kanan, huruf in enumerate(teks)', {
          'for kanan, huruf in enumerate(teks[1:])': 'Huruf pertama tidak pernah masuk jendela.',
          'for kanan, huruf in teks': 'Teks hanya memberi huruf, tidak bisa dipecah jadi dua nama.',
          'for huruf in enumerate(teks)': '`huruf` jadi berisi posisi dan huruf sekaligus, dan `kanan` tidak ada.',
        }),
        slot('Baris yang menyusutkan selama ada huruf kembar.', 'while huruf in jendela', {
          'if huruf in jendela': 'Hanya membuang sekali, kembarnya bisa masih tertinggal.',
          'while teks[kiri] in jendela': 'Yang diperiksa harus huruf baru.',
          'while huruf not in jendela': 'Terbalik: malah menyusut saat hurufnya belum ada.',
        }),
        slot('Baris yang mengeluarkan huruf paling kiri.', 'jendela.remove(teks[kiri])', {
          'jendela.remove(huruf)': 'Yang keluar harus huruf di tepi kiri.',
          'jendela.remove(kiri)': '`kiri` itu posisi, isi jendela huruf: `KeyError`.',
          'jendela.clear()': 'Huruf yang masih sah ikut terbuang.',
        }),
        slot('Baris setelah jendela bebas kembar.', 'jendela.add(huruf)', {
          'jendela.add(teks[kiri])': 'Yang baru datang ada di `kanan`, yaitu `huruf`.',
          'jendela.add(kanan)': 'Yang disimpan hurufnya, bukan posisinya.',
          'jendela.remove(huruf)': 'Huruf baru harus masuk. `remove` di sini berhenti dengan `KeyError`.',
        }),
        slot('Baris yang memperbarui rekor.', 'terpanjang = max(terpanjang, kanan - kiri + 1)', {
          'terpanjang = kanan - kiri + 1': 'Rekor lama tertimpa saat jendela menyusut.',
          'terpanjang = max(terpanjang, kanan - kiri)': 'Panjang jendela kurang satu.',
          'terpanjang += 1': 'Itu menghitung semua huruf, bukan panjang jendela.',
        }),
      ],
      trace: setTrace,
    },
    prehard: {
      lang: 'py',
      mission,
      headerLine: 'def substring_unik(teks):',
      footerLine: '',
      startStep: 's1',
      steps: addPath(
        steps,
        's1',
        {
          set: 'Kali ini jaga satu kumpulan huruf yang bergeser. Siapkan penampungnya dulu. Namanya?',
          nested: 'Kali ini coba tiap posisi sebagai awal potongan. Siapkan dulu rekor yang terus diperbarui. Namanya?',
        },
        'terpanjang',
        { teks: '`teks` sudah dipakai parameter.', return: '`return` adalah kata kunci, bukan nama.' },
        [
          ['=', 'Isi nilai awalnya.', { '==': '`==` membandingkan.', '+=': 'Belum punya nilai.', '>': '`>` adalah pembanding.' }],
          ['0', 'Rekor sebelum membaca apa pun.', { '1': 'Teks kosong harus menghasilkan `0`.', '-1': 'Panjang tidak pernah negatif.', None: '`max` tidak bisa membandingkan `None` dengan angka.' }],
          NL,
          ['for', 'Telusuri setiap awal potongan.', { if: '`if` hanya jalan sekali.', while: 'Dengan `while` posisinya harus kamu naikkan sendiri.', return: 'Belum ada hasil.' }],
          ['i', 'Nama untuk posisi awal potongan.', { teks: 'Teksnya akan tertimpa.', terpanjang: 'Rekornya akan tertimpa.', huruf: 'Nama itu untuk satu huruf, bukan posisi.' }],
          ['in', 'Ambil posisinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
          ['range', 'Pembuat deret angka.', { len: '`len` memberi satu angka, tidak bisa diulang.', enumerate: '`enumerate` butuh sesuatu yang bisa ditelusuri, bukan angka.', list: '`list` tidak bisa membuat daftar dari satu angka.' }],
          '(',
          ['len', 'Deretnya sepanjang apa? Hitung dengan?', { max: '`max` mengambil huruf terbesar, bukan panjang.', str: '`str` menjadikan teks, bukan angka.', int: '`int` tidak bisa membaca huruf.' }],
          '(',
          ['teks', 'Panjang apa yang dihitung?', { terpanjang: 'Rekor itu angka, tidak punya panjang.', i: '`i` belum punya nilai.', huruf: '`huruf` belum punya nilai.' }],
          ')',
          ')',
          ':',
          ['dilihat', 'Catatan huruf baru untuk awal ini. Namanya?', { [OUT]: 'Loop ini belum punya isi.', teks: 'Teksnya akan tertimpa.', terpanjang: 'Rekornya akan tertimpa.' }],
          ['=', 'Isi nilai awalnya.', { '==': '`==` membandingkan.', '+=': 'Belum punya nilai.', ':': 'Nilai diisi dengan tanda sama dengan.' }],
          ['set', 'Penampung huruf tanpa kembar. Dibuat dengan?', { dict: '`dict` menyimpan pasangan, tidak punya `add`.', list: '`list` tidak punya `add`.', Set: 'Huruf besar kecil dibedakan: `Set` tidak dikenal.' }],
          '(',
          ')',
          NL,
          ['for', 'Baca huruf dari awal potongan ke kanan.', { if: '`if` hanya membaca satu huruf.', return: 'Potongannya belum dibaca.', while: 'Dengan `while` posisinya harus kamu naikkan sendiri.' }],
          ['huruf', 'Nama untuk satu huruf.', { i: '`i` sudah dipakai untuk awal potongan.', teks: 'Teksnya akan tertimpa.', dilihat: 'Catatannya akan tertimpa.' }],
          ['in', 'Ambil isinya satu per satu.', { of: '`of` bukan kata Python.', '=': '`for` di Python tidak memakai `=`.', is: '`is` membandingkan dua benda.' }],
          ['teks[i:]', 'Bagian teks mana yang dibaca?', { teks: 'Selalu mulai dari awal teks, bukan dari awal potongan.', 'teks[:i]': 'Itu bagian sebelum awal potongan.', 'teks[i]': 'Itu hanya satu huruf.' }],
          ':',
          ['if', 'Sebelum dicatat, apa yang dilakukan dengan huruf ini?', { [OUT]: 'Loop ini belum punya isi.', while: 'Cukup dicek sekali per huruf.', return: 'Belum selesai.' }],
          ['huruf', 'Siapa yang diperiksa?', { i: 'Itu posisi, catatannya berisi huruf.', teks: 'Periksa satu huruf.', terpanjang: 'Itu rekor panjang.' }],
          ['in', 'Apakah ia sudah ada?', { '==': 'Satu huruf tidak pernah sama dengan set.', '=': '`=` mengisi nilai.', is: '`is` membandingkan dua benda.' }],
          ['dilihat', 'Cari di mana?', { teks: 'Huruf itu pasti ada di teks, jadi syaratnya selalu benar.', i: '`i` hanya angka.', terpanjang: '`terpanjang` hanya angka.' }],
          ':',
          ['break', 'Huruf kembar: potongan dari awal ini mentok. Apa yang ditulis?', { [OUT]: 'Cabang ini belum punya isi.', continue: 'Huruf sesudah yang kembar ikut dihitung.', return: 'Fungsi selesai tanpa jawaban.' }],
          NL,
          leave('Huruf kembar sudah ditangani. Lalu?', { 'dilihat.add': 'Ditulis sesudah `break` di blok yang sama, baris itu tidak pernah jalan.', else: '`else` harus sejajar dengan `if`, bukan di dalam isinya.', terpanjang: 'Di dalam cabang ini baris itu tidak pernah jalan.' }),
          ['dilihat.add', 'Hurufnya belum kembar. Lalu diapakan?', { 'dilihat.remove': '`remove` membuang, bukan mencatat.', 'dilihat.append': '`append` milik list.', 'dilihat.push': 'Set di Python tidak punya `push`.' }],
          '(',
          ['huruf', 'Apa yang dicatat?', { i: 'Yang disimpan hurufnya, bukan posisi.', teks: 'Catat satu huruf saja.', dilihat: 'Set tidak bisa dimasukkan ke dalam set.' }],
          ')',
          NL,
          ['terpanjang', 'Perbarui yang mana?', { dilihat: 'Catatannya tertimpa angka.', i: '`i` diatur oleh `for`.', teks: 'Teksnya tidak diubah.' }],
          ['=', 'Simpan hasilnya.', { '==': '`==` membandingkan.', '+=': 'Itu menumpuk panjang, bukan memilih yang terbesar.', '>': '`>` adalah pembanding.' }],
          ['max', 'Pilih yang lebih besar.', { min: 'Rekor akan tetap `0`.', abs: '`abs` hanya menerima satu angka.', sum: '`sum` tidak menerima dua angka terpisah.' }],
          '(',
          ['terpanjang', 'Kandidat pertama: rekor lama.', { '0': 'Rekor lama terlupakan.', i: 'Itu posisi.', teks: 'Teks tidak bisa dibandingkan dengan angka.' }],
          ',',
          ['len', 'Kandidat kedua: banyak huruf di catatan. Hitung dengan?', { max: '`max` mengambil huruf terbesar, bukan jumlahnya.', sum: '`sum` tidak bisa menjumlahkan huruf.', str: '`str` menjadikan teks, bukan angka.' }],
          '(',
          ['dilihat', 'Panjang apa?', { teks: 'Itu panjang seluruh teks.', i: 'Angka tidak punya panjang.', huruf: 'Panjang satu huruf selalu `1`.' }],
          ')',
          ')',
          NL,
          leave('Rekor sudah dicatat untuk huruf ini. Lalu?', { return: '`return` di sini berhenti di huruf pertama.', break: '`break` menghentikan pembacaan di huruf pertama.', i: '`for` sudah menggerakkan `i`.' }),
          leave('Potongan dari awal ini sudah selesai. Lalu?', { return: 'Kalau `return` ditulis di dalam loop, hanya awal pertama yang dicoba.', i: '`for` sudah menggerakkan `i`.', break: '`break` menghentikan loop di awal pertama.' }),
          ['return', 'Semua awal sudah dicoba.', { break: 'Sudah di luar loop.', print: '`print` hanya mencetak, tidak menyerahkan hasil.', if: 'Tidak ada yang diperiksa lagi.' }],
          ['terpanjang', 'Apa jawabannya?', { dilihat: 'Itu catatan untuk awal terakhir saja.', i: 'Itu posisi awal terakhir.', teks: 'Yang diminta angka.' }],
        ],
        pyChain,
      ),
      pool: [],
      traceByBranch: { set: setTrace, nested: loopTrace },
    },
    hard: {
      ...js.tiers.hard,
      mission,
      starterCode: 'def substring_unik(teks):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        js.tiers.hard.hints[0],
        'jendela = set kosong, kiri = 0\nuntuk tiap posisi kanan:\n  selama teks[kanan] ada di jendela:\n    buang teks[kiri], kiri naik\n  masukkan teks[kanan]\n  catat panjang jendela terbesar\nkembalikan rekor',
      ],
      approaches: [
        { id: 'window', label: 'Sliding window', complexity: 'O(n)', pattern: /\bkiri\b|\.(remove|discard|popleft)\s*\(/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\bfor\b/, note: 'Benar, tetapi lambat untuk teks panjang. Coba jangan mulai dari nol tiap kali.' },
        { id: 'slice', label: 'Potong teks', complexity: 'O(n²)', pattern: /\.(index|find|count)\s*\(|\[[^\]]*:[^\]]*\]/ },
      ],
      bestPracticeRules: [],
      samples: [
        { name: 'Sliding window', code: 'def substring_unik(teks):\n    jendela = set()\n    kiri = 0\n    terpanjang = 0\n    for kanan, huruf in enumerate(teks):\n        while huruf in jendela:\n            jendela.remove(teks[kiri])\n            kiri += 1\n        jendela.add(huruf)\n        terpanjang = max(terpanjang, kanan - kiri + 1)\n    return terpanjang', expectPass: true },
        { name: 'Dua loop', code: 'def substring_unik(teks):\n    terpanjang = 0\n    for i in range(len(teks)):\n        dilihat = set()\n        for huruf in teks[i:]:\n            if huruf in dilihat:\n                break\n            dilihat.add(huruf)\n            terpanjang = max(terpanjang, len(dilihat))\n    return terpanjang', expectPass: true },
        { name: 'Demo Bug (kiri boleh mundur)', code: 'def substring_unik(teks):\n    terakhir = {}\n    kiri = 0\n    terpanjang = 0\n    for kanan, huruf in enumerate(teks):\n        if huruf in terakhir:\n            kiri = terakhir[huruf] + 1\n        terakhir[huruf] = kanan\n        terpanjang = max(terpanjang, kanan - kiri + 1)\n    return terpanjang', expectPass: false },
      ],
    },
  },
  altTiers: {
    medium: [{
      mission,
      lines: codeLines(`def substring_unik(teks):
    terakhir = {{0}}
    kiri = 0
    terpanjang = 0
    for kanan, huruf in enumerate(teks):
        if huruf {{1}} terakhir:
            kiri = {{2}}(kiri, terakhir[huruf] + 1)
        terakhir[{{3}}] = kanan
        terpanjang = max(terpanjang, kanan - kiri + 1)
    return terpanjang`, 'py'),
      blanks: [
        emptyDict(),
        slot('Bagaimana memeriksa apakah huruf sudah tercatat?', 'in', {
          'not in': 'Terbalik: posisi lamanya belum ada, `KeyError`.',
          '==': 'Satu huruf tidak pernah sama dengan dict, jadi `kiri` tidak pernah maju.',
          '!=': 'Selalu `True`, jadi huruf baru pun dicari posisinya: `KeyError`.',
        }),
        slot('`kiri` hanya boleh maju. Pilih yang mana?', 'max', {
          min: '`kiri` jadi tidak pernah maju dari `0`.',
          sum: '`sum` tidak menerima dua angka terpisah.',
          abs: '`abs` hanya menerima satu angka.',
        }),
        slot('Posisi ini dicatat untuk kunci apa?', 'huruf', {
          kanan: 'Kuncinya harus hurufnya, bukan posisinya.',
          kiri: 'Yang dicatat posisi huruf, bukan posisi tepi kiri.',
          teks: 'Kuncinya jadi seluruh teks, hurufnya tidak pernah tercatat.',
        }),
      ],
      trace: dictTrace,
    }],
    advanced: [{
      mission,
      lines: codeLines(`def substring_unik(teks):
    terakhir = {{0}}
    kiri = 0
    terpanjang = 0
    for kanan, huruf in enumerate(teks):
        if {{1}}:
            kiri = {{2}}
        {{3}}
        terpanjang = max(terpanjang, {{4}})
    return terpanjang`, 'py'),
      blanks: [
        emptyDict(),
        slot('Kapan huruf ini sudah pernah muncul?', 'huruf in terakhir', {
          'huruf not in terakhir': 'Terbalik: posisi lamanya belum ada, `KeyError`.',
          'kanan in terakhir': 'Kuncinya huruf, bukan posisi.',
          'terakhir.get(huruf)': 'Posisi `0` dianggap `False`, padahal huruf itu sudah pernah muncul.',
        }),
        slot('Ke mana `kiri` pindah tanpa pernah mundur?', 'max(kiri, terakhir[huruf] + 1)', {
          'terakhir[huruf] + 1': '`kiri` bisa mundur ke huruf lama di luar jendela.',
          'max(kiri, terakhir[huruf])': 'Huruf kembar yang lama masih ikut di jendela.',
          'kiri + 1': 'Maju satu belum tentu melewati huruf kembarnya.',
        }),
        slot('Simpan posisi terbaru huruf ini.', 'terakhir[huruf] = kanan', {
          'terakhir[kanan] = huruf': 'Terbalik: kuncinya harus huruf.',
          'terakhir[huruf] = kiri': 'Yang disimpan posisi huruf itu, yaitu `kanan`.',
          'terakhir.add(huruf)': '`add` milik set, dict tidak punya.',
        }),
        slot('Panjang jendela dari `kiri` sampai `kanan`?', 'kanan - kiri + 1', {
          'kanan - kiri': 'Kurang satu: kedua ujung ikut dihitung.',
          'kanan + 1': 'Huruf sebelum `kiri` ikut terhitung.',
          'len(terakhir)': 'Itu jumlah semua huruf berbeda, bukan isi jendela.',
        }),
      ],
      trace: dictTrace,
    }],
    challenge: [{
      mission,
      lines: codeLines(`def substring_unik(teks):
    terpanjang = 0
    for i in range(len(teks)):
        {{0}}
        {{1}}:
            if huruf in dilihat:
                break
            {{2}}
            {{3}}
    return terpanjang`, 'py'),
      blanks: [
        slot('Baris catatan huruf untuk awal `i` ini.', 'dilihat = set()', {
          'dilihat = set(teks)': 'Semua huruf dianggap sudah dilihat sejak awal.',
          'dilihat = []': 'List tidak punya `add`.',
          'dilihat = {}': '`{}` adalah dict, tidak punya `add`.',
        }),
        slot('Baris loop yang membaca dari awal potongan ke kanan.', 'for huruf in teks[i:]', {
          'for huruf in teks': 'Selalu mulai dari awal teks, `i` tidak berpengaruh.',
          'for huruf in teks[:i]': 'Itu bagian sebelum awal potongan.',
          'for huruf in teks[i]': 'Itu hanya satu huruf.',
        }),
        slot('Baris yang mencatat huruf sekarang.', 'dilihat.add(huruf)', {
          'dilihat.add(teks[i])': 'Itu huruf awal potongan, bukan yang sedang dibaca.',
          'dilihat.add(i)': 'Yang disimpan hurufnya, bukan posisi.',
          'dilihat.remove(huruf)': 'Hurufnya belum dicatat: `KeyError`.',
        }),
        slot('Baris yang memperbarui rekor.', 'terpanjang = max(terpanjang, len(dilihat))', {
          'terpanjang = len(dilihat)': 'Rekor tertimpa potongan yang lebih pendek.',
          'terpanjang = max(terpanjang, len(dilihat) - 1)': 'Kurang satu huruf.',
          'terpanjang += 1': 'Itu menghitung semua putaran, bukan panjang potongan.',
        }),
      ],
      trace: loopTrace,
    }],
  },
  practice: {
    read: {
      args: ['abcbda'],
      predict: js.practice.read.predict,
      purpose: js.practice.read.purpose,
      frameLines: [[2, 3, 4], [5, 6, 9, 10], [5, 6, 9, 10], [5, 6, 7, 8, 9, 10], [5, 6, 9, 10], [5, 6, 9, 10, 11]],
    },
    test: [
      { ...js.practice.test[0], option: 'if huruf in jendela' },
      js.practice.test[1],
    ],
    change: [
      {
        request: 'Yang masuk sekarang list angka, bukan teks. Angka di satu potongan tidak boleh kembar.',
        tests: js.practice.change[0].tests,
        edits: [],
        lineHints: {
          1: '`teks` hanya nama. Isinya boleh list, tidak harus teks.',
          2: '`set` bisa menyimpan angka, bukan hanya huruf.',
          5: '`enumerate` juga bisa menelusuri list.',
          6: 'Cara mengecek kembar sama saja untuk angka.',
          7: '`teks[kiri]` juga mengambil isi list di posisi itu.',
        },
        why: 'Tidak ada yang perlu diganti. List dibaca dengan cara yang sama seperti teks, dan `set` bisa menyimpan angka.',
      },
      {
        request: 'Sekarang jawab `True` kalau semua huruf di teks berbeda, dan `False` kalau ada yang kembar.',
        tests: js.practice.change[1].tests,
        edits: [
          {
            line: 11,
            answer: 'return terpanjang == len(teks)',
            wrongHints: {
              'return terpanjang == kiri': '`kiri` itu posisi awal potongan, bukan panjang teks.',
              'return terpanjang > 0': 'Teks yang ada huruf kembarnya juga dijawab `True`.',
            },
          },
        ],
        lineHints: {
          5: 'Semua huruf tetap perlu dibaca satu per satu.',
          6: 'Cara mengenali huruf kembar sudah benar. Yang berubah: jawaban di akhir.',
          9: 'Huruf tetap perlu dimasukkan supaya huruf kembar ketahuan.',
        },
        alsoOk: {
          7: 'Bisa juga berhenti begitu ada huruf kembar. Tapi ada cara yang cukup mengganti satu baris.',
          8: 'Bisa juga berhenti begitu ada huruf kembar. Tapi ada cara yang cukup mengganti satu baris.',
          10: 'Bisa juga di sini: kalau `kiri` sudah bergeser, berarti ada huruf kembar. Tapi ada cara yang cukup mengganti satu baris.',
        },
        missed: 'Coba `"abc"` dan `"abca"`. Jawabannya harus `True` dan `False`.',
        why: js.practice.change[1].why,
      },
    ],
  },
  siblings: [
    {
      ...shortest,
      fnName: 'potongan_terpendek',
      mission: 'Semua isi `arr` positif. Kembalikan panjang terpendek dari isi berurutan yang jumlahnya minimal `target`, atau `0` jika tidak ada.',
      starterCode: 'def potongan_terpendek(arr, target):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        shortest.hints[0],
        'kiri = 0, jumlah = 0\nuntuk tiap kanan:\n  jumlah += arr[kanan]\n  selama jumlah >= target:\n    catat panjang terpendek\n    jumlah -= arr[kiri], kiri naik\nkembalikan panjang, atau 0',
      ],
      approaches: [
        { id: 'window', label: 'Sliding window', complexity: 'O(n)', pattern: /-=|=\s*\w+\s*-\s*\w+\[/ },
        { id: 'nested', label: 'Dua loop', complexity: 'O(n²)', pattern: /\bfor\b[\s\S]*\b(for|while)\b/ },
      ],
      bestPracticeRules: [],
      samples: [
        { name: 'Sliding window', code: 'def potongan_terpendek(arr, target):\n    kiri = 0\n    jumlah = 0\n    terpendek = len(arr) + 1\n    for kanan, angka in enumerate(arr):\n        jumlah += angka\n        while jumlah >= target:\n            terpendek = min(terpendek, kanan - kiri + 1)\n            jumlah -= arr[kiri]\n            kiri += 1\n    return terpendek if terpendek <= len(arr) else 0', expectPass: true },
      ],
    },
    {
      ...average,
      fnName: 'rata_terbesar',
      mission: 'Kembalikan rata-rata terbesar dari `k` isi berurutan di `arr` (`k` minimal `1` dan tidak lebih dari panjang `arr`).',
      starterCode: 'def rata_terbesar(arr, k):\n    # tulis kodemu di sini\n    pass\n',
      hints: [
        average.hints[0],
        'jumlah = total k isi pertama\nterbaik = jumlah\nuntuk i mulai dari k:\n  jumlah += arr[i] - arr[i - k]\n  terbaik = yang lebih besar\nkembalikan terbaik / k',
      ],
      approaches: [
        { id: 'window', label: 'Sliding window', complexity: 'O(n)', pattern: /-\s*k\s*\]|-=/ },
        { id: 'brute', label: 'Jumlahkan tiap jendela', complexity: 'O(n·k)', pattern: /\bsum\s*\(\s*\w+\s*\[\s*\w+\s*:|\bfor\b[\s\S]*\bfor\b/ },
      ],
      bestPracticeRules: [],
      samples: [
        { name: 'Sliding window', code: 'def rata_terbesar(arr, k):\n    jumlah = sum(arr[:k])\n    terbaik = jumlah\n    for i in range(k, len(arr)):\n        jumlah += arr[i] - arr[i - k]\n        terbaik = max(terbaik, jumlah)\n    return terbaik / k', expectPass: true },
      ],
    },
  ],
};

export default lesson;
