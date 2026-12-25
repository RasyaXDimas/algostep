import type { Intro } from '../types/curriculum';

/** Every problem in everyday words and pictures, by lesson id. Shown before the first stage; the same for every language. */
export const INTROS = {
  'sum-to-n': {
    text: 'Kamu dapat satu angka. Jumlahkan semua angka dari 1 sampai angka itu.',
    given: 'Satu angka: batas paling akhir.',
    wanted: 'Hasil penjumlahan semuanya. Kalau angkanya 0 atau di bawah 0, hasilnya 0.',
    args: [4],
    result: 10,
    scenes: [
      { say: 'Angka yang diberikan 4. Jadi kita siapkan angka 1 sampai 4.', rows: [{ cells: [1, 2, 3, 4], marks: { 3: 'look' } }] },
      {
        say: 'Mulai dari 1, lalu tambah 2. Sekarang jumlahnya 3.',
        rows: [{ cells: [1, 2, 3, 4], marks: { 0: 'yes', 1: 'yes' } }, { name: 'Jumlah sejauh ini', cells: [1, 3, null, null], marks: { 1: 'look' } }],
        sum: '1 + 2 = 3',
      },
      {
        say: 'Tambah 3. Jumlahnya jadi 6.',
        rows: [{ cells: [1, 2, 3, 4], marks: { 0: 'yes', 1: 'yes', 2: 'yes' } }, { name: 'Jumlah sejauh ini', cells: [1, 3, 6, null], marks: { 2: 'look' } }],
        sum: '3 + 3 = 6',
      },
      {
        say: 'Tambah 4. Semua angka sudah masuk, jumlahnya 10.',
        rows: [{ cells: [1, 2, 3, 4], marks: { 0: 'yes', 1: 'yes', 2: 'yes', 3: 'yes' } }, { name: 'Jumlah sejauh ini', cells: [1, 3, 6, 10], marks: { 3: 'yes' } }],
        sum: '1 + 2 + 3 + 4 = 10',
      },
    ],
  },
  'find-max': {
    text: 'Ada sederet angka. Cari satu angka yang paling besar.',
    given: 'Sederet angka, minimal satu. Bisa ada yang di bawah 0.',
    wanted: 'Angka yang paling besar itu sendiri, bukan nomor tempatnya.',
    args: [[4, 9, 2, 6, 3]],
    result: 9,
    scenes: [
      { say: 'Ini angkanya. Makin besar angkanya, makin tinggi kotaknya.', rows: [{ cells: [4, 9, 2, 6, 3], bars: true }] },
      { say: 'Kotak 6 tinggi, tapi masih ada yang lebih tinggi.', rows: [{ cells: [4, 9, 2, 6, 3], bars: true, marks: { 3: 'no' } }] },
      { say: 'Kotak 9 paling tinggi. Tidak ada yang mengalahkannya.', rows: [{ cells: [4, 9, 2, 6, 3], bars: true, marks: { 1: 'yes' } }] },
    ],
  },
  'count-even': {
    text: 'Ada sederet angka. Hitung ada berapa angka genap di dalamnya.',
    given: 'Sederet angka. Bisa juga kosong.',
    wanted: 'Banyaknya angka genap, bukan hasil penjumlahannya. Angka 0 juga genap.',
    args: [[3, 8, 0, 5, 4]],
    result: 3,
    scenes: [
      { say: 'Angka genap bisa dibagi 2 sampai habis. Cari yang seperti itu di sini.', rows: [{ cells: [3, 8, 0, 5, 4] }] },
      { say: '3 dan 5 kalau dibagi 2 masih bersisa. Keduanya tidak ikut dihitung.', rows: [{ cells: [3, 8, 0, 5, 4], marks: { 0: 'no', 3: 'no' } }] },
      { say: '8, 0, dan 4 genap. Ingat, 0 juga ikut.', rows: [{ cells: [3, 8, 0, 5, 4], marks: { 1: 'yes', 2: 'yes', 4: 'yes' } }] },
      {
        say: 'Yang dicari banyaknya kotak genap. Ada 3 kotak.',
        rows: [{ cells: [3, 8, 0, 5, 4], marks: { 0: 'off', 1: 'yes', 2: 'yes', 3: 'off', 4: 'yes' }, under: ['', 'satu', 'dua', '', 'tiga'] }],
      },
    ],
  },
  'reverse-string': {
    text: 'Ada sebuah tulisan. Balik urutan hurufnya, dari belakang ke depan.',
    given: 'Satu tulisan. Bisa juga kosong.',
    wanted: 'Tulisan baru yang urutannya terbalik. Huruf besar dan kecil tidak diubah.',
    args: ['bola'],
    result: 'alob',
    scenes: [
      { say: 'Ini tulisannya, satu huruf satu kotak.', rows: [{ name: 'Asal', cells: ['b', 'o', 'l', 'a'] }] },
      {
        say: 'Huruf paling belakang, yaitu `a`, jadi huruf paling depan.',
        rows: [{ name: 'Asal', cells: ['b', 'o', 'l', 'a'], marks: { 3: 'look' } }, { name: 'Hasil', cells: ['a', null, null, null], marks: { 0: 'look' } }],
      },
      {
        say: 'Lalu huruf `l`, yang tadinya kedua dari belakang.',
        rows: [{ name: 'Asal', cells: ['b', 'o', 'l', 'a'], marks: { 2: 'look' } }, { name: 'Hasil', cells: ['a', 'l', null, null], marks: { 1: 'look' } }],
      },
      {
        say: 'Teruskan sampai `o` dan `b`. Tulisannya sekarang terbaca `alob`.',
        rows: [{ name: 'Asal', cells: ['b', 'o', 'l', 'a'] }, { name: 'Hasil', cells: ['a', 'l', 'o', 'b'], marks: { 2: 'yes', 3: 'yes' } }],
      },
    ],
  },
  'linear-search': {
    text: 'Ada sederet angka dan satu angka yang dicari. Temukan angka itu ada di tempat nomor berapa.',
    given: 'Sederet angka, dan angka yang dicari.',
    wanted: 'Nomor tempatnya, mulai dari 0. Kalau ada dua, ambil yang pertama. Kalau tidak ada, jawabannya -1.',
    args: [[5, 8, 3, 8, 2], 8],
    result: 1,
    scenes: [
      { say: 'Kita mencari angka 8. Nomor tempat di bawah kotak dimulai dari 0.', rows: [{ cells: [5, 8, 3, 8, 2], under: ['0', '1', '2', '3', '4'] }] },
      { say: 'Kotak paling kiri isinya 5. Bukan yang dicari.', rows: [{ cells: [5, 8, 3, 8, 2], under: ['0', '1', '2', '3', '4'], marks: { 0: 'no' } }] },
      { say: 'Kotak berikutnya isinya 8. Ketemu, di tempat nomor 1.', rows: [{ cells: [5, 8, 3, 8, 2], under: ['0', '1', '2', '3', '4'], marks: { 0: 'off', 1: 'yes' } }] },
      {
        say: 'Ada 8 lagi di nomor 3, tapi tidak dipakai. Yang diambil hanya yang pertama.',
        rows: [{ cells: [5, 8, 3, 8, 2], under: ['0', '1', '2', '3', '4'], marks: { 1: 'yes', 3: 'off' } }],
      },
    ],
  },
  'palindrome': {
    text: 'Ada sebuah tulisan. Apakah bunyinya tetap sama kalau dibaca dari belakang?',
    given: 'Satu tulisan. Huruf besar, huruf kecil, dan spasi dianggap berbeda.',
    wanted: 'Benar kalau sama dari dua arah, salah kalau tidak. Tulisan kosong dianggap benar.',
    args: ['kotak'],
    result: false,
    scenes: [
      {
        say: 'Contoh yang sama dari dua arah: `katak`. Dibaca dari mana pun tetap `katak`.',
        rows: [{ cells: ['k', 'a', 't', 'a', 'k'], links: [[0, 4], [1, 3]], marks: { 0: 'yes', 1: 'yes', 3: 'yes', 4: 'yes' } }],
      },
      {
        say: 'Sekarang `kotak`. Huruf paling depan dan paling belakang sama-sama `k`.',
        rows: [{ cells: ['k', 'o', 't', 'a', 'k'], links: [[0, 4]], marks: { 0: 'yes', 4: 'yes' } }],
      },
      {
        say: 'Maju satu dari tiap ujung: `o` dan `a`. Keduanya berbeda.',
        rows: [{ cells: ['k', 'o', 't', 'a', 'k'], links: [[0, 4], [1, 3, 'no']], marks: { 1: 'no', 3: 'no' } }],
      },
      {
        say: 'Dari belakang bunyinya jadi `katok`, bukan `kotak`. Jadi jawabannya salah.',
        rows: [{ name: 'Dari depan', cells: ['k', 'o', 't', 'a', 'k'], marks: { 1: 'no', 3: 'no' } }, { name: 'Dari belakang', cells: ['k', 'a', 't', 'o', 'k'], marks: { 1: 'no', 3: 'no' } }],
      },
    ],
  },
  'fizzbuzz': {
    text: 'Hitung dari 1. Beberapa angka diganti dengan kata: kelipatan 3 jadi `Fizz`, kelipatan 5 jadi `Buzz`.',
    given: 'Satu angka: sampai mana kita menghitung.',
    wanted: 'Semua urutannya dari 1, sebagian sudah diganti kata. Angka sisanya juga ditulis sebagai tulisan: `"1"`, `"2"`.',
    args: [15],
    result: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'],
    scenes: [
      {
        say: 'Tulis dulu angka 1 sampai 15.',
        rows: [{ cells: [1, 2, 3, 4, 5] }, { cells: [6, 7, 8, 9, 10] }, { cells: [11, 12, 13, 14, 15] }],
      },
      {
        say: 'Angka yang bisa dibagi 3 sampai habis diganti `Fizz`. Angka 15 istimewa, kita bahas terakhir.',
        rows: [
          { cells: [1, 2, 'Fizz', 4, 5], marks: { 2: 'yes' } },
          { cells: ['Fizz', 7, 8, 'Fizz', 10], marks: { 0: 'yes', 3: 'yes' } },
          { cells: [11, 'Fizz', 13, 14, 15], marks: { 1: 'yes', 4: 'look' } },
        ],
      },
      {
        say: 'Angka yang bisa dibagi 5 sampai habis diganti `Buzz`.',
        rows: [
          { cells: [1, 2, 'Fizz', 4, 'Buzz'], marks: { 4: 'yes' } },
          { cells: ['Fizz', 7, 8, 'Fizz', 'Buzz'], marks: { 4: 'yes' } },
          { cells: [11, 'Fizz', 13, 14, 15], marks: { 4: 'look' } },
        ],
      },
      {
        say: 'Angka 15 bisa dibagi 3 dan juga 5. Ia mendapat dua kata sekaligus: `FizzBuzz`.',
        rows: [
          { cells: [1, 2, 'Fizz', 4, 'Buzz'] },
          { cells: ['Fizz', 7, 8, 'Fizz', 'Buzz'] },
          { cells: [11, 'Fizz', 13, 14, 'FizzBuzz'], marks: { 4: 'yes' } },
        ],
      },
    ],
  },
  'remove-duplicates': {
    text: 'Ada sederet angka, sebagian muncul lebih dari sekali. Sisakan satu saja untuk tiap angka.',
    given: 'Sederet angka atau huruf. Bisa juga kosong.',
    wanted: 'Deretan baru tanpa kembaran. Urutannya mengikuti siapa yang muncul lebih dulu.',
    args: [[6, 2, 6, 9, 2]],
    result: [6, 2, 9],
    scenes: [
      { say: 'Di sini 6 muncul dua kali, dan 2 juga dua kali.', rows: [{ cells: [6, 2, 6, 9, 2], links: [[0, 2], [1, 4]], marks: { 0: 'look', 1: 'look', 2: 'look', 4: 'look' } }] },
      {
        say: '6 dan 2 baru pertama kali muncul. Keduanya masuk ke hasil.',
        rows: [{ name: 'Asal', cells: [6, 2, 6, 9, 2], marks: { 0: 'yes', 1: 'yes' } }, { name: 'Hasil', cells: [6, 2, null, null, null] }],
      },
      {
        say: '6 yang ini sudah ada di hasil, jadi dilewati. 9 masih baru, jadi masuk.',
        rows: [{ name: 'Asal', cells: [6, 2, 6, 9, 2], marks: { 2: 'no', 3: 'yes' } }, { name: 'Hasil', cells: [6, 2, 9, null, null], marks: { 2: 'yes' } }],
      },
      {
        say: '2 yang terakhir juga sudah ada. Hasilnya tinggal 6, 2, 9. Tidak diurutkan.',
        rows: [{ name: 'Asal', cells: [6, 2, 6, 9, 2], marks: { 2: 'off', 4: 'no' } }, { name: 'Hasil', cells: [6, 2, 9], marks: { 0: 'yes', 1: 'yes', 2: 'yes' } }],
      },
    ],
  },
  'two-sum': {
    text: 'Ada sederet angka dan satu angka tujuan. Cari dua angka yang kalau dijumlahkan pas dengan tujuannya.',
    given: 'Sederet angka, dan angka tujuannya.',
    wanted: 'Nomor tempat dua angka itu, yang kiri dulu. Satu kotak tidak boleh dipakai dua kali. Kalau tidak ada, kosong.',
    args: [[4, 2, 8, 5], 9],
    result: [0, 3],
    scenes: [
      { say: 'Ini angkanya. Tujuannya 9. Nomor kecil di bawah kotak adalah nomor tempatnya, mulai dari 0.', rows: [{ cells: [4, 2, 8, 5], under: ['0', '1', '2', '3'] }] },
      {
        say: 'Coba 4 dan 2. Hasilnya 6, belum sampai 9.',
        rows: [{ cells: [4, 2, 8, 5], under: ['0', '1', '2', '3'], links: [[0, 1, 'no']], marks: { 0: 'look', 1: 'look' } }],
        sum: '4 + 2 = 6',
      },
      {
        say: 'Coba 4 dan 5. Hasilnya pas 9!',
        rows: [{ cells: [4, 2, 8, 5], under: ['0', '1', '2', '3'], links: [[0, 3]], marks: { 0: 'yes', 3: 'yes' } }],
        sum: '4 + 5 = 9',
      },
      {
        say: 'Yang ditulis bukan angkanya, tapi nomor tempatnya: 0 dan 3.',
        rows: [{ cells: [4, 2, 8, 5], under: ['0', '1', '2', '3'], links: [[0, 3]], marks: { 0: 'yes', 1: 'off', 2: 'off', 3: 'yes' } }],
      },
    ],
  },
  'valid-anagram': {
    text: 'Ada dua kata. Bisakah huruf-huruf kata pertama disusun ulang jadi kata kedua?',
    given: 'Dua kata.',
    wanted: 'Benar kalau hurufnya sama dan sama banyak, salah kalau tidak. Tidak boleh ada huruf sisa.',
    args: ['mata', 'tama'],
    result: true,
    scenes: [
      { say: 'Ini dua katanya. Urutan hurufnya berbeda.', rows: [{ name: 'Kata pertama', cells: ['m', 'a', 't', 'a'] }, { name: 'Kata kedua', cells: ['t', 'a', 'm', 'a'] }] },
      {
        say: 'Huruf `m` ada satu di atas dan satu di bawah. Cocok.',
        rows: [{ name: 'Kata pertama', cells: ['m', 'a', 't', 'a'], marks: { 0: 'yes' } }, { name: 'Kata kedua', cells: ['t', 'a', 'm', 'a'], marks: { 2: 'yes' } }],
      },
      {
        say: 'Huruf `a` ada dua di atas, di bawah juga dua. Cocok.',
        rows: [{ name: 'Kata pertama', cells: ['m', 'a', 't', 'a'], marks: { 1: 'yes', 3: 'yes' } }, { name: 'Kata kedua', cells: ['t', 'a', 'm', 'a'], marks: { 1: 'yes', 3: 'yes' } }],
      },
      {
        say: 'Huruf `t` juga pas. Semua huruf punya pasangan, jadi jawabannya benar.',
        rows: [{ name: 'Kata pertama', cells: ['m', 'a', 't', 'a'], marks: { 2: 'yes' } }, { name: 'Kata kedua', cells: ['t', 'a', 'm', 'a'], marks: { 0: 'yes' } }],
      },
    ],
  },
  'valid-parentheses': {
    text: 'Ada deretan tanda kurung. Periksa apakah semuanya dibuka dan ditutup dengan benar.',
    given: 'Deretan kurung: `()`, `[]`, dan `{}`. Bisa juga kosong.',
    wanted: 'Benar atau salah. Pasangan boleh di dalam pasangan lain, tapi tidak boleh saling silang. Kosong dianggap benar.',
    args: ['([)]'],
    result: false,
    scenes: [
      {
        say: 'Ini contoh yang benar. Kurung siku ada utuh di dalam kurung bulat.',
        rows: [{ cells: ['(', '[', ']', ')'], links: [[0, 3], [1, 2]], marks: { 0: 'yes', 1: 'yes', 2: 'yes', 3: 'yes' } }],
      },
      { say: 'Sekarang soalnya. Ada satu pasang kurung bulat dan satu pasang kurung siku.', rows: [{ cells: ['(', '[', ')', ']'] }] },
      {
        say: 'Kurung `[` dibuka paling akhir, jadi harus ditutup paling dulu. Tapi yang datang malah `)`.',
        rows: [{ cells: ['(', '[', ')', ']'], marks: { 1: 'look', 2: 'no' } }],
      },
      {
        say: 'Garis pasangannya saling silang. Walau jumlahnya pas, jawabannya salah.',
        rows: [{ cells: ['(', '[', ')', ']'], links: [[0, 2, 'no'], [1, 3, 'no']], marks: { 0: 'no', 1: 'no', 2: 'no', 3: 'no' } }],
      },
    ],
  },
  'binary-search': {
    text: 'Ada angka yang sudah urut dari kecil ke besar. Cari satu angka dengan cepat.',
    given: 'Deretan angka urut tanpa kembar, dan angka yang dicari.',
    wanted: 'Nomor tempatnya, mulai dari 0. Kalau tidak ada, jawabannya -1.',
    args: [[2, 5, 9, 12, 17, 21, 30], 21],
    result: 5,
    scenes: [
      {
        say: 'Kita mencari 21. Angkanya sudah urut, dan nomor tempat mulai dari 0.',
        rows: [{ cells: [2, 5, 9, 12, 17, 21, 30], under: ['0', '1', '2', '3', '4', '5', '6'] }],
      },
      {
        say: 'Lihat yang di tengah: 12. Ini lebih kecil dari 21.',
        rows: [{ cells: [2, 5, 9, 12, 17, 21, 30], under: ['0', '1', '2', '3', '4', '5', '6'], marks: { 3: 'look' } }],
      },
      {
        say: 'Jadi 12 dan semua di kirinya pasti bukan. Setengahnya langsung dibuang.',
        rows: [{ cells: [2, 5, 9, 12, 17, 21, 30], under: ['0', '1', '2', '3', '4', '5', '6'], marks: { 0: 'off', 1: 'off', 2: 'off', 3: 'off' } }],
      },
      {
        say: 'Dari sisanya, lihat lagi yang tengah. Ketemu 21, di tempat nomor 5.',
        rows: [{ cells: [2, 5, 9, 12, 17, 21, 30], under: ['0', '1', '2', '3', '4', '5', '6'], marks: { 0: 'off', 1: 'off', 2: 'off', 3: 'off', 5: 'yes' } }],
      },
    ],
  },
  'move-zeroes': {
    text: 'Ada sederet angka. Pindahkan semua angka 0 ke ujung belakang.',
    given: 'Sederet angka. Bisa juga kosong.',
    wanted: 'Deretan yang sama panjang. Semua 0 ada di belakang, angka lain tetap berurutan seperti semula.',
    args: [[0, 5, 0, 2, 8]],
    result: [5, 2, 8, 0, 0],
    scenes: [
      { say: 'Ada dua angka 0 di deretan ini.', rows: [{ cells: [0, 5, 0, 2, 8], marks: { 0: 'look', 2: 'look' } }] },
      {
        say: 'Angka 5, 2, dan 8 maju ke depan. Urutannya tidak boleh tertukar.',
        rows: [{ name: 'Asal', cells: [0, 5, 0, 2, 8], marks: { 1: 'yes', 3: 'yes', 4: 'yes' } }, { name: 'Hasil', cells: [5, 2, 8, null, null], marks: { 0: 'yes', 1: 'yes', 2: 'yes' } }],
      },
      {
        say: 'Dua angka 0 mengisi dua tempat kosong di belakang.',
        rows: [{ name: 'Asal', cells: [0, 5, 0, 2, 8], marks: { 0: 'look', 2: 'look' } }, { name: 'Hasil', cells: [5, 2, 8, 0, 0], marks: { 3: 'look', 4: 'look' } }],
      },
    ],
  },
  'best-time-stock': {
    text: 'Ini harga satu barang dari hari ke hari. Beli sekali, lalu jual sekali. Cari untung terbesar.',
    given: 'Deretan harga, urut dari hari pertama.',
    wanted: 'Besar untungnya. Jual harus sesudah hari beli. Kalau tidak bisa untung, jawabannya 0.',
    args: [[7, 9, 2, 6, 4]],
    result: 4,
    scenes: [
      {
        say: 'Tiap kotak adalah harga pada satu hari. Waktu berjalan dari kiri ke kanan.',
        rows: [{ cells: [7, 9, 2, 6, 4], bars: true, under: ['hari 1', 'hari 2', 'hari 3', 'hari 4', 'hari 5'] }],
      },
      {
        say: 'Beli di 2 lalu jual di 9 tidak bisa. Harga 9 sudah lewat sebelum kita beli.',
        rows: [{ cells: [7, 9, 2, 6, 4], bars: true, under: ['', 'jual?', 'beli', '', ''], marks: { 1: 'no', 2: 'no' } }],
      },
      {
        say: 'Beli di 7 lalu jual di 9 boleh. Tapi untungnya cuma 2.',
        rows: [{ cells: [7, 9, 2, 6, 4], bars: true, under: ['beli', 'jual', '', '', ''], marks: { 0: 'look', 1: 'look' } }],
        sum: '9 - 7 = 2',
      },
      {
        say: 'Beli di 2 lalu jual di 6. Untungnya 4, paling besar yang bisa didapat.',
        rows: [{ cells: [7, 9, 2, 6, 4], bars: true, under: ['', '', 'beli', 'jual', ''], marks: { 2: 'yes', 3: 'yes' } }],
        sum: '6 - 2 = 4',
      },
    ],
  },
  'max-subarray': {
    text: 'Ambil satu potongan angka yang bersebelahan, lalu jumlahkan. Cari jumlah yang paling besar.',
    given: 'Sederet angka, boleh ada yang di bawah 0. Minimal satu angka.',
    wanted: 'Jumlahnya saja. Potongan tidak boleh melompati angka, dan minimal berisi satu angka walau semuanya di bawah 0.',
    args: [[2, -1, 4, -6, 3]],
    result: 5,
    scenes: [
      { say: 'Ini angkanya. Angka dengan tanda minus mengurangi jumlah.', rows: [{ cells: [2, -1, 4, -6, 3], marks: { 1: 'look', 3: 'look' } }] },
      {
        say: 'Ambil 4 saja, jumlahnya 4. Lumayan, tapi masih bisa lebih besar.',
        rows: [{ cells: [2, -1, 4, -6, 3], marks: { 0: 'off', 1: 'off', 2: 'look', 3: 'off', 4: 'off' } }],
      },
      {
        say: 'Ambil 2, -1, dan 4. Walau -1 ikut terbawa, jumlahnya naik jadi 5.',
        rows: [{ cells: [2, -1, 4, -6, 3], marks: { 0: 'yes', 1: 'yes', 2: 'yes', 3: 'off', 4: 'off' } }],
        sum: '2 + (-1) + 4 = 5',
      },
      {
        say: 'Kalau diteruskan sampai angka 3 di ujung, -6 ikut terbawa. Jumlahnya malah turun jadi 2.',
        rows: [{ cells: [2, -1, 4, -6, 3], marks: { 0: 'look', 1: 'look', 2: 'look', 3: 'no', 4: 'look' } }],
        sum: '2 + (-1) + 4 + (-6) + 3 = 2',
      },
      {
        say: 'Jadi potongan terbaiknya 2, -1, 4 dengan jumlah 5.',
        rows: [{ cells: [2, -1, 4, -6, 3], marks: { 0: 'yes', 1: 'yes', 2: 'yes', 3: 'off', 4: 'off' } }],
      },
    ],
  },
  'climbing-stairs': {
    text: 'Kamu mau naik tangga. Sekali melangkah boleh naik 1 atau 2 anak tangga. Ada berapa cara?',
    given: 'Satu angka: banyaknya anak tangga, minimal 1.',
    wanted: 'Banyaknya cara berbeda untuk sampai pas di atas. Urutan langkah yang beda dihitung beda.',
    args: [3],
    result: 3,
    scenes: [
      {
        say: 'Tangganya punya 3 anak tangga, diberi nomor 1 sampai 3. Kamu mulai dari bawah, di 0.',
        rows: [{ cells: [0, 1, 2, 3], bars: true, under: ['bawah', '', '', 'atas'], marks: { 0: 'look' } }],
      },
      {
        say: 'Cara pertama: naik satu-satu. Semua anak tangga diinjak.',
        rows: [{ cells: [0, 1, 2, 3], bars: true, under: ['bawah', '', '', 'atas'], marks: { 1: 'yes', 2: 'yes', 3: 'yes' } }],
        sum: '1 + 1 + 1 = 3',
      },
      {
        say: 'Cara kedua: naik 1 dulu, lalu langsung 2. Anak tangga kedua dilewati.',
        rows: [{ cells: [0, 1, 2, 3], bars: true, under: ['bawah', '', '', 'atas'], marks: { 1: 'yes', 2: 'off', 3: 'yes' } }],
        sum: '1 + 2 = 3',
      },
      {
        say: 'Cara ketiga: naik 2 dulu, lalu 1. Anak tangga pertama dilewati.',
        rows: [{ cells: [0, 1, 2, 3], bars: true, under: ['bawah', '', '', 'atas'], marks: { 1: 'off', 2: 'yes', 3: 'yes' } }],
        sum: '2 + 1 = 3',
      },
      {
        say: 'Tidak ada cara lain, jadi ada 3 cara. Kebetulan sama dengan banyaknya anak tangga. Di tangga lain bisa berbeda.',
        rows: [{ name: 'Langkah tiap cara', cells: ['1 1 1', '1 2', '2 1'], under: ['cara 1', 'cara 2', 'cara 3'], marks: { 0: 'yes', 1: 'yes', 2: 'yes' } }],
      },
    ],
  },
  'longest-substring': {
    text: 'Ambil potongan huruf yang bersebelahan dan tidak ada yang kembar. Berapa huruf potongan terpanjangnya?',
    given: 'Satu tulisan. Bisa juga kosong.',
    wanted: 'Banyaknya huruf di potongan terpanjang, bukan hurufnya. Tulisan kosong jawabannya 0.',
    args: ['abbcd'],
    result: 3,
    scenes: [
      { say: 'Ada dua huruf `b`. Satu potongan tidak boleh berisi huruf yang sama, walau letaknya berjauhan.', rows: [{ cells: ['a', 'b', 'b', 'c', 'd'], marks: { 1: 'look', 2: 'look' } }] },
      {
        say: 'Potongan `ab` aman, panjangnya 2. Kalau diteruskan, `b` jadi dobel.',
        rows: [{ cells: ['a', 'b', 'b', 'c', 'd'], marks: { 0: 'yes', 1: 'yes', 2: 'no' } }],
      },
      {
        say: 'Potongan `bcd` tidak punya huruf kembar. Panjangnya 3.',
        rows: [{ cells: ['a', 'b', 'b', 'c', 'd'], marks: { 0: 'off', 1: 'off', 2: 'yes', 3: 'yes', 4: 'yes' } }],
      },
      {
        say: 'Mengambil `a`, `b`, `c`, `d` sambil melompati satu `b` tidak boleh. Harus bersebelahan.',
        rows: [{ cells: ['a', 'b', 'b', 'c', 'd'], marks: { 0: 'no', 1: 'no', 2: 'off', 3: 'no', 4: 'no' } }],
      },
      { say: 'Jadi yang terpanjang `bcd`, dan jawabannya 3.', rows: [{ cells: ['a', 'b', 'b', 'c', 'd'], marks: { 2: 'yes', 3: 'yes', 4: 'yes' } }] },
    ],
  },
  'merge-sorted': {
    text: 'Ada dua deretan angka yang sudah urut. Gabungkan jadi satu deretan yang tetap urut.',
    given: 'Dua deretan angka, urut dari kecil ke besar. Salah satu boleh kosong.',
    wanted: 'Satu deretan baru berisi semua angka. Angka yang kembar ikut semua.',
    args: [[2, 6, 7], [1, 4, 9]],
    result: [1, 2, 4, 6, 7, 9],
    scenes: [
      { say: 'Dua deretan ini masing-masing sudah urut.', rows: [{ name: 'Pertama', cells: [2, 6, 7] }, { name: 'Kedua', cells: [1, 4, 9] }] },
      {
        say: 'Paling kecil dari semuanya adalah 1, lalu 2. Itu yang ditaruh duluan.',
        rows: [
          { name: 'Pertama', cells: [2, 6, 7], marks: { 0: 'yes' } },
          { name: 'Kedua', cells: [1, 4, 9], marks: { 0: 'yes' } },
          { name: 'Gabungan', cells: [1, 2, null, null, null, null], marks: { 0: 'yes', 1: 'yes' } },
        ],
      },
      {
        say: 'Berikutnya 4, lalu 6. Asalnya bisa dari deretan mana saja.',
        rows: [
          { name: 'Pertama', cells: [2, 6, 7], marks: { 0: 'off', 1: 'yes' } },
          { name: 'Kedua', cells: [1, 4, 9], marks: { 0: 'off', 1: 'yes' } },
          { name: 'Gabungan', cells: [1, 2, 4, 6, null, null], marks: { 2: 'yes', 3: 'yes' } },
        ],
      },
      {
        say: 'Terakhir 7 dan 9. Semua angka sudah masuk dan tetap urut.',
        rows: [{ name: 'Gabungan', cells: [1, 2, 4, 6, 7, 9], marks: { 4: 'yes', 5: 'yes' } }],
      },
    ],
  },
  'product-except-self': {
    text: 'Ada sederet angka. Untuk tiap kotak, kalikan semua angka di kotak lain. Angka di kotak itu sendiri tidak ikut.',
    given: 'Sederet angka.',
    wanted: 'Deretan baru sama panjang, tanpa memakai pembagian. Kalau cuma satu angka, hasilnya deretan berisi 1.',
    args: [[2, 1, 5, 3]],
    result: [15, 30, 6, 10],
    scenes: [
      {
        say: 'Kotak pertama: angka 2 tidak ikut. Kalikan 1, 5, dan 3.',
        rows: [{ name: 'Asal', cells: [2, 1, 5, 3], marks: { 0: 'off', 1: 'look', 2: 'look', 3: 'look' } }, { name: 'Hasil', cells: [15, null, null, null], marks: { 0: 'yes' } }],
        sum: '1 × 5 × 3 = 15',
      },
      {
        say: 'Kotak kedua: angka 1 tidak ikut. Kalikan 2, 5, dan 3.',
        rows: [{ name: 'Asal', cells: [2, 1, 5, 3], marks: { 0: 'look', 1: 'off', 2: 'look', 3: 'look' } }, { name: 'Hasil', cells: [15, 30, null, null], marks: { 1: 'yes' } }],
        sum: '2 × 5 × 3 = 30',
      },
      {
        say: 'Kotak ketiga: angka 5 tidak ikut. Hasilnya 6.',
        rows: [{ name: 'Asal', cells: [2, 1, 5, 3], marks: { 0: 'look', 1: 'look', 2: 'off', 3: 'look' } }, { name: 'Hasil', cells: [15, 30, 6, null], marks: { 2: 'yes' } }],
        sum: '2 × 1 × 3 = 6',
      },
      {
        say: 'Kotak keempat: angka 3 tidak ikut. Hasilnya 10.',
        rows: [{ name: 'Asal', cells: [2, 1, 5, 3], marks: { 0: 'look', 1: 'look', 2: 'look', 3: 'off' } }, { name: 'Hasil', cells: [15, 30, 6, 10], marks: { 3: 'yes' } }],
        sum: '2 × 1 × 5 = 10',
      },
    ],
  },
  'number-of-islands': {
    text: 'Ada peta kotak-kotak berisi daratan dan laut. Hitung ada berapa pulau.',
    given: 'Peta: angka 1 artinya daratan, angka 0 artinya laut. Bisa juga kosong.',
    wanted: 'Banyaknya pulau. Daratan menyatu lewat atas, bawah, kiri, atau kanan. Sudut saja tidak.',
    args: [[[1, 1, 0, 0], [0, 0, 1, 0], [0, 0, 1, 0], [1, 0, 0, 0]]],
    result: 3,
    scenes: [
      {
        say: 'Ini petanya. Angka 1 daratan, angka 0 laut.',
        rows: [
          { cells: [1, 1, 0, 0], marks: { 2: 'water', 3: 'water' } },
          { cells: [0, 0, 1, 0], marks: { 0: 'water', 1: 'water', 3: 'water' } },
          { cells: [0, 0, 1, 0], marks: { 0: 'water', 1: 'water', 3: 'water' } },
          { cells: [1, 0, 0, 0], marks: { 1: 'water', 2: 'water', 3: 'water' } },
        ],
      },
      {
        say: 'Dua daratan di atas bersebelahan kiri kanan. Itu pulau nomor 1.',
        rows: [
          { cells: [1, 1, 0, 0], marks: { 0: 'yes', 1: 'yes', 2: 'water', 3: 'water' } },
          { cells: [0, 0, 1, 0], marks: { 0: 'water', 1: 'water', 3: 'water' } },
          { cells: [0, 0, 1, 0], marks: { 0: 'water', 1: 'water', 3: 'water' } },
          { cells: [1, 0, 0, 0], marks: { 1: 'water', 2: 'water', 3: 'water' } },
        ],
      },
      {
        say: 'Yang di tengah cuma kena sudut pulau 1, jadi ia pulau lain. Kita beri nomor 2, bersama yang di bawahnya.',
        rows: [
          { cells: [1, 1, 0, 0], marks: { 1: 'look', 2: 'water', 3: 'water' } },
          { cells: [0, 0, 2, 0], marks: { 0: 'water', 1: 'water', 2: 'yes', 3: 'water' } },
          { cells: [0, 0, 2, 0], marks: { 0: 'water', 1: 'water', 2: 'yes', 3: 'water' } },
          { cells: [1, 0, 0, 0], marks: { 1: 'water', 2: 'water', 3: 'water' } },
        ],
      },
      {
        say: 'Daratan di pojok bawah sendirian. Kita beri nomor 3. Jadi ada 3 pulau.',
        rows: [
          { cells: [1, 1, 0, 0], marks: { 2: 'water', 3: 'water' } },
          { cells: [0, 0, 2, 0], marks: { 0: 'water', 1: 'water', 3: 'water' } },
          { cells: [0, 0, 2, 0], marks: { 0: 'water', 1: 'water', 3: 'water' } },
          { cells: [3, 0, 0, 0], marks: { 0: 'yes', 1: 'water', 2: 'water', 3: 'water' } },
        ],
      },
    ],
  },
} satisfies Record<string, Intro>;
