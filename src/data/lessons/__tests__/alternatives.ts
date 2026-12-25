import type { ChangeEdit } from '../../../types/curriculum';

/** Other full solutions, per lesson (after `py/` or `ts/` in those languages) and Ubah task. Every `alsoOk` line must appear in one. */
export const ALTERNATIVES: Record<string, Pick<ChangeEdit, 'line' | 'answer'>[][][]> = {
  'product-except-self': [[[{ line: 10, answer: 'hasil[arr.length - 1] = Math.max(hasil[arr.length - 1], hasil[i] * kanan);' }, { line: 13, answer: 'return hasil[arr.length - 1];' }]], []],
  'ts/product-except-self': [[[{ line: 10, answer: 'hasil[arr.length - 1] = Math.max(hasil[arr.length - 1], hasil[i] * kanan);' }, { line: 13, answer: 'return hasil[arr.length - 1];' }, { line: 1, answer: 'function kaliTanpaDiri(arr: number[]): number {' }]], []],
  'py/product-except-self': [[[{ line: 9, answer: 'hasil[-1] = max(hasil[-1], hasil[i] * kanan)' }, { line: 11, answer: 'return hasil[-1]' }]], []],
  'climbing-stairs': [
    [
      [{ line: 2, answer: 'let sebelum = 2;' }, { line: 6, answer: 'sebelum = sekarang * 2;' }],
      [{ line: 7, answer: 'sekarang = baru + (baru - sebelum);' }],
    ],
    [[{ line: 5, answer: 'const baru = i === 4 ? 0 : sebelum + sekarang;' }]],
  ],
  'ts/climbing-stairs': [
    [
      [{ line: 2, answer: 'let sebelum = 2;' }, { line: 6, answer: 'sebelum = sekarang * 2;' }],
      [{ line: 7, answer: 'sekarang = baru + (baru - sebelum);' }],
    ],
    [[{ line: 5, answer: 'const baru = i === 4 ? 0 : sebelum + sekarang;' }]],
  ],
  'py/climbing-stairs': [
    [
      [{ line: 2, answer: 'sebelum = 2' }, { line: 6, answer: 'sebelum = sekarang * 2' }],
      [{ line: 7, answer: 'sekarang = baru + (baru - sebelum)' }],
    ],
    [[{ line: 5, answer: 'baru = 0 if i == 4 else sebelum + sekarang' }]],
  ],
  'py/binary-search': [
    [],
    [[
      { line: 8, answer: "if arr[tengah]['id'] < target:" },
      { line: 12, answer: "return kiri if kiri < len(arr) and arr[kiri]['id'] == target else -1" },
    ]],
  ],
  'binary-search': [
    [],
    [[{ line: 13, answer: 'return arr.findIndex((x) => x.id === target);' }]],
  ],
  'valid-anagram': [
    [
      [{ line: 5, answer: 'hitung[huruf.toLowerCase()] = (hitung[huruf.toLowerCase()] || 0) + 1;' }, { line: 7, answer: 'for (const huruf of b.toLowerCase()) {' }],
      [{ line: 4, answer: 'for (const huruf of a.toLowerCase()) {' }, { line: 8, answer: 'if (!hitung[huruf.toLowerCase()]) return false;' }, { line: 9, answer: 'hitung[huruf.toLowerCase()]--;' }],
      [{ line: 5, answer: 'hitung[huruf.toLowerCase()] = (hitung[huruf.toLowerCase()] || 0) + 1;' }, { line: 8, answer: 'if (!hitung[huruf.toLowerCase()]) return false;' }, { line: 9, answer: 'hitung[huruf.toLowerCase()]--;' }],
    ],
    [],
  ],
  'ts/valid-anagram': [
    [
      [{ line: 5, answer: 'hitung[huruf.toLowerCase()] = (hitung[huruf.toLowerCase()] || 0) + 1;' }, { line: 7, answer: 'for (const huruf of b.toLowerCase()) {' }],
      [{ line: 4, answer: 'for (const huruf of a.toLowerCase()) {' }, { line: 8, answer: 'if (!hitung[huruf.toLowerCase()]) return false;' }, { line: 9, answer: 'hitung[huruf.toLowerCase()]--;' }],
      [{ line: 5, answer: 'hitung[huruf.toLowerCase()] = (hitung[huruf.toLowerCase()] || 0) + 1;' }, { line: 8, answer: 'if (!hitung[huruf.toLowerCase()]) return false;' }, { line: 9, answer: 'hitung[huruf.toLowerCase()]--;' }],
    ],
    [],
  ],
  'py/valid-anagram': [
    [
      [{ line: 6, answer: 'hitung[huruf.lower()] = hitung.get(huruf.lower(), 0) + 1' }, { line: 7, answer: 'for huruf in b.lower():' }],
      [{ line: 5, answer: 'for huruf in a.lower():' }, { line: 8, answer: 'if hitung.get(huruf.lower(), 0) == 0:' }, { line: 10, answer: 'hitung[huruf.lower()] -= 1' }],
      [{ line: 6, answer: 'hitung[huruf.lower()] = hitung.get(huruf.lower(), 0) + 1' }, { line: 8, answer: 'if hitung.get(huruf.lower(), 0) == 0:' }, { line: 10, answer: 'hitung[huruf.lower()] -= 1' }],
    ],
    [[{ line: 3, answer: 'pass' }]],
  ],
  'py/two-sum': [
    [
      [{ line: 2, answer: 'posisi = set()' }, { line: 6, answer: 'return [butuh, x]' }, { line: 7, answer: 'posisi.add(x)' }],
      [{ line: 6, answer: 'return [posisi[butuh], x]' }, { line: 7, answer: 'posisi[x] = x' }],
      [{ line: 3, answer: 'for x in arr:' }, { line: 6, answer: 'return [butuh, x]' }, { line: 7, answer: 'posisi[x] = x' }],
    ],
    [],
  ],
  'ts/two-sum': [
    [
      [{ line: 2, answer: 'const posisi = new Set<number>();' }, { line: 6, answer: 'return [butuh, arr[i]];' }, { line: 8, answer: 'posisi.add(arr[i]);' }],
      [{ line: 6, answer: 'return [posisi.get(butuh)!, arr[i]];' }, { line: 8, answer: 'posisi.set(arr[i], arr[i]);' }],
    ],
    [],
  ],
  'two-sum': [
    [
      [{ line: 2, answer: 'const posisi = new Set();' }, { line: 6, answer: 'return [butuh, arr[i]];' }, { line: 8, answer: 'posisi.add(arr[i]);' }],
      [{ line: 6, answer: 'return [posisi.get(butuh), arr[i]];' }, { line: 8, answer: 'posisi.set(arr[i], arr[i]);' }],
    ],
    [],
  ],
  'py/move-zeroes': [
    [[{ line: 4, answer: 'if arr[i] == 0:' }, { line: 9, answer: 'return tulis' }]],
    [[{ line: 4, answer: 'if arr[i] != 9:' }, { line: 9, answer: 'return arr[:tulis] + [9] * (len(arr) - tulis)' }]],
  ],
  'ts/move-zeroes': [
    [[{ line: 1, answer: 'function geserNol(arr: number[]): number {' }, { line: 4, answer: 'if (arr[i] === 0) {' }, { line: 12, answer: 'return tulis;' }]],
    [[{ line: 4, answer: 'if (arr[i] !== 9) {' }, { line: 12, answer: 'return arr.fill(9, tulis);' }]],
  ],
  'merge-sorted': [
    [[{ line: 14, answer: 'return [...a, ...b].sort((x, y) => y - x);' }]],
    [[
      { line: 7, answer: 'hasil.unshift(a[i]);' },
      { line: 10, answer: 'hasil.unshift(b[j]);' },
      { line: 14, answer: 'return a.slice(i).concat(b.slice(j)).reverse().concat(hasil);' },
    ]],
  ],
  'py/merge-sorted': [
    [[{ line: 12, answer: 'return sorted(a + b, reverse=True)' }]],
    [[
      { line: 7, answer: 'hasil.insert(0, a[i])' },
      { line: 10, answer: 'hasil.insert(0, b[j])' },
      { line: 12, answer: 'return (a[i:] + b[j:])[::-1] + hasil' },
    ]],
  ],
  'ts/merge-sorted': [
    [[{ line: 14, answer: 'return [...a, ...b].sort((x, y) => y - x);' }]],
    [[
      { line: 7, answer: 'hasil.unshift(a[i]);' },
      { line: 10, answer: 'hasil.unshift(b[j]);' },
      { line: 14, answer: 'return a.slice(i).concat(b.slice(j)).reverse().concat(hasil);' },
    ]],
  ],
  'move-zeroes': [
    [[{ line: 4, answer: 'if (arr[i] === 0) {' }, { line: 12, answer: 'return tulis;' }]],
    [[{ line: 4, answer: 'if (arr[i] !== 9) {' }, { line: 12, answer: 'return arr.fill(9, tulis);' }]],
  ],
  palindrome: [
    [],
    [[{ line: 6, answer: "if (str[left].toLowerCase() !== str[right].toLowerCase()) return false;" }]],
  ],
  'remove-duplicates': [
    [
      [{ line: 3, answer: 'for (const [i, x] of arr.entries()) {' }, { line: 4, answer: 'if (x !== arr[i - 1]) {' }],
      [{ line: 3, answer: 'for (let i = 0; i < arr.length; i++) {' }, { line: 4, answer: 'if (arr[i] !== arr[i - 1]) {' }, { line: 5, answer: 'hasil.push(arr[i]);' }],
      [{ line: 8, answer: 'return arr.filter((x, i) => x !== arr[i - 1]);' }],
    ],
    [
      [{ line: 3, answer: 'for (const [i, x] of arr.entries()) {' }, { line: 4, answer: 'if (!arr.includes(x, i + 1)) {' }],
      [{ line: 3, answer: 'for (const x of [...arr].reverse()) {' }, { line: 8, answer: 'return hasil.reverse();' }],
      [{ line: 8, answer: 'return arr.filter((x, i) => arr.lastIndexOf(x) === i);' }],
    ],
  ],
  'reverse-string': [
    [[{ line: 3, answer: 'for (let i = 0; i < str.length; i++) {' }, { line: 4, answer: 'hasil = str[i] + str[i] + hasil;' }], [{ line: 6, answer: "return hasil.replace(/./g, '$&$&');" }]],
    [[{ line: 6, answer: "return '>' + hasil;" }]],
  ],
  'ts/palindrome': [
    [],
    [[{ line: 6, answer: "if (str[left].toLowerCase() !== str[right].toLowerCase()) return false;" }]],
  ],
  'ts/remove-duplicates': [
    [
      [{ line: 3, answer: 'for (const [i, x] of arr.entries()) {' }, { line: 4, answer: 'if (x !== arr[i - 1]) {' }],
      [{ line: 3, answer: 'for (let i = 0; i < arr.length; i++) {' }, { line: 4, answer: 'if (arr[i] !== arr[i - 1]) {' }, { line: 5, answer: 'hasil.push(arr[i]);' }],
      [{ line: 8, answer: 'return arr.filter((x, i) => x !== arr[i - 1]);' }],
    ],
    [
      [{ line: 3, answer: 'for (const [i, x] of arr.entries()) {' }, { line: 4, answer: 'if (!arr.includes(x, i + 1)) {' }],
      [{ line: 3, answer: 'for (const x of [...arr].reverse()) {' }, { line: 8, answer: 'return hasil.reverse();' }],
      [{ line: 8, answer: 'return arr.filter((x, i) => arr.lastIndexOf(x) === i);' }],
    ],
  ],
  'ts/reverse-string': [
    [[{ line: 3, answer: 'for (let i = 0; i < str.length; i++) {' }, { line: 4, answer: 'hasil = str[i] + str[i] + hasil;' }], [{ line: 6, answer: "return hasil.replace(/./g, '$&$&');" }]],
    [[{ line: 6, answer: "return '>' + hasil;" }]],
  ],
  'py/palindrome': [
    [],
    [[{ line: 6, answer: 'if teks[kiri].lower() != teks[kanan].lower(): return False' }]],
  ],
  'py/remove-duplicates': [
    [
      [{ line: 3, answer: 'for i, x in enumerate(arr):' }, { line: 4, answer: 'if i == 0 or arr[i - 1] != x:' }],
      [{ line: 3, answer: 'for i in range(len(arr)):' }, { line: 4, answer: 'if i == 0 or arr[i] != arr[i - 1]:' }, { line: 5, answer: 'hasil.append(arr[i])' }],
      [{ line: 6, answer: 'return [x for i, x in enumerate(arr) if i == 0 or arr[i - 1] != x]' }],
    ],
    [
      [{ line: 3, answer: 'for i, x in enumerate(arr):' }, { line: 4, answer: 'if x not in arr[i + 1:]:' }],
      [{ line: 3, answer: 'for x in reversed(arr):' }, { line: 6, answer: 'return hasil[::-1]' }],
      [{ line: 6, answer: 'return list(dict.fromkeys(arr[::-1]))[::-1]' }],
    ],
  ],
  'py/reverse-string': [
    [
      [{ line: 3, answer: 'for i in range(len(teks)):' }, { line: 4, answer: 'hasil = teks[i] * 2 + hasil' }],
      [{ line: 5, answer: "return ''.join(h * 2 for h in hasil)" }],
    ],
    [[{ line: 5, answer: "return '>' + hasil" }]],
  ],
  'linear-search': [
    [],
    [
      [{ line: 2, answer: 'for (const [i, { id }] of arr.entries()) {' }, { line: 3, answer: 'if (id === target) {' }],
      [{ line: 7, answer: 'return arr.findIndex((data) => data.id === target);' }],
    ],
  ],
  'ts/linear-search': [
    [],
    [[
      { line: 1, answer: 'function cariIndeks(arr: { id: number }[], target: number): number {' },
      { line: 2, answer: 'for (const [i, { id }] of arr.entries()) {' },
      { line: 3, answer: 'if (id === target) {' },
    ]],
  ],
  'py/linear-search': [
    [],
    [
      [{ line: 2, answer: 'for i, data in enumerate(arr):' }, { line: 3, answer: "if data['id'] == target:" }],
      [{ line: 5, answer: "return next((i for i, data in enumerate(arr) if data['id'] == target), -1)" }],
    ],
  ],
  'max-subarray': [
    [],
    [
      [{ line: 8, answer: 'return Math.max(0, terbaik);' }],
      [{ line: 2, answer: 'let sekarang = 0;' }, { line: 3, answer: 'let terbaik = 0;' }, { line: 4, answer: 'for (let i = 0; i < arr.length; i++) {' }],
      [{ line: 2, answer: 'let sekarang = 0;' }, { line: 4, answer: 'for (let i = 0; i < arr.length; i++) {' }, { line: 5, answer: 'sekarang = Math.max(0, sekarang + arr[i]);' }],
      [{ line: 2, answer: 'let sekarang = 0;' }, { line: 4, answer: 'for (let i = 0; i < arr.length; i++) {' }, { line: 6, answer: 'terbaik = Math.max(terbaik, sekarang, 0);' }],
    ],
  ],
  'ts/max-subarray': [
    [],
    [
      [{ line: 8, answer: 'return Math.max(0, terbaik);' }],
      [{ line: 2, answer: 'let sekarang: number = 0;' }, { line: 3, answer: 'let terbaik = 0;' }, { line: 4, answer: 'for (let i = 0; i < arr.length; i++) {' }],
      [{ line: 2, answer: 'let sekarang: number = 0;' }, { line: 4, answer: 'for (let i = 0; i < arr.length; i++) {' }, { line: 5, answer: 'sekarang = Math.max(0, sekarang + arr[i]);' }],
      [{ line: 2, answer: 'let sekarang: number = 0;' }, { line: 4, answer: 'for (let i = 0; i < arr.length; i++) {' }, { line: 6, answer: 'terbaik = Math.max(terbaik, sekarang, 0);' }],
    ],
  ],
  'py/max-subarray': [
    [],
    [
      [{ line: 7, answer: 'return max(0, terbaik)' }],
      [{ line: 2, answer: 'sekarang = 0' }, { line: 3, answer: 'terbaik = 0' }, { line: 4, answer: 'for x in arr:' }],
      [{ line: 2, answer: 'sekarang = 0' }, { line: 4, answer: 'for x in arr:' }, { line: 5, answer: 'sekarang = max(0, sekarang + x)' }],
      [{ line: 2, answer: 'sekarang = 0' }, { line: 4, answer: 'for x in arr:' }, { line: 6, answer: 'terbaik = max(terbaik, sekarang, 0)' }],
    ],
  ],
  'sum-to-n': [
    [],
    [[{ line: 2, answer: 'let total = [];' }, { line: 4, answer: 'total.unshift(n);' }, { line: 7, answer: 'return total.reverse();' }]],
  ],
  'py/sum-to-n': [
    [],
    [[{ line: 2, answer: 'total = []' }, { line: 4, answer: 'total.insert(0, n)' }, { line: 6, answer: 'return total[::-1]' }]],
  ],
  'count-even': [
    [[{ line: 8, answer: 'return arr.reduce((s, x) => (x % 2 === 0 ? s + x : s), 0);' }]],
    [[{ line: 8, answer: 'return arr.length - count;' }], [{ line: 2, answer: 'let count = arr.length;' }, { line: 5, answer: 'count--;' }]],
  ],
  'ts/count-even': [
    [[{ line: 8, answer: 'return arr.reduce((s, x) => (x % 2 === 0 ? s + x : s), 0);' }]],
    [[{ line: 8, answer: 'return arr.length - count;' }], [{ line: 2, answer: 'let count = arr.length;' }, { line: 5, answer: 'count--;' }]],
  ],
  'py/count-even': [
    [[{ line: 6, answer: 'return sum(x for x in arr if x % 2 == 0)' }]],
    [[{ line: 6, answer: 'return len(arr) - count' }], [{ line: 2, answer: 'count = len(arr)' }, { line: 5, answer: 'count -= 1' }]],
  ],
  'find-max': [
    [[{ line: 8, answer: 'return Math.min(...arr);' }]],
    [],
  ],
  'ts/find-max': [
    [[{ line: 8, answer: 'return Math.min(...arr);' }]],
    [],
  ],
  'py/find-max': [
    [[{ line: 6, answer: 'return min(arr)' }]],
    [],
  ],
  'best-time-stock': [
    [],
    [
      [{ line: 2, answer: 'let murah = harga.reverse()[0];' }],
      [
        { line: 2, answer: 'let murah = harga[harga.length - 1];' },
        { line: 4, answer: 'for (let i = harga.length - 2; i >= 0; i--) {' },
      ],
    ],
  ],
  'py/best-time-stock': [
    [[{ line: 2, answer: "murah = harga[0]['harga'] if harga else 0" }, { line: 4, answer: "for x in [d['harga'] for d in harga]:" }]],
    [[{ line: 2, answer: 'murah = harga[-1] if harga else 0' }, { line: 4, answer: 'for x in harga[::-1]:' }]],
  ],
  'ts/best-time-stock': [
    [
      [{ line: 6, answer: 'untung = Math.max(untung, (harga[i] - murah) * 1000);' }],
      [
        { line: 2, answer: 'let murah = harga[0] * 1000;' },
        { line: 5, answer: 'murah = Math.min(murah, harga[i] * 1000);' },
        { line: 6, answer: 'untung = Math.max(untung, harga[i] * 1000 - murah);' },
      ],
    ],
    [
      [{ line: 2, answer: 'let murah = harga.reverse()[0];' }],
      [
        { line: 2, answer: 'let murah = harga[harga.length - 1];' },
        { line: 4, answer: 'for (let i = harga.length - 2; i >= 0; i--) {' },
      ],
    ],
  ],
  'valid-parentheses': [
    [[{ line: 5, answer: "if (c in pasangan || c === '<') {" }, { line: 6, answer: "tumpukan.push(c === '<' ? '>' : pasangan[c]);" }]],
    [],
  ],
  'longest-substring': [
    [],
    [
      [{ line: 6, answer: 'while (jendela.has(str[kanan])) { return false;' }, { line: 13, answer: 'return true;' }],
      [{ line: 7, answer: 'return false;' }, { line: 13, answer: 'return true;' }],
      [{ line: 8, answer: 'return false;' }, { line: 13, answer: 'return true;' }],
      [{ line: 11, answer: 'if (kiri > 0) return false;' }, { line: 13, answer: 'return true;' }],
    ],
  ],
  'py/valid-parentheses': [
    [[{ line: 5, answer: "if c in pasangan or c == '<':" }, { line: 6, answer: "tumpukan.append('>' if c == '<' else pasangan[c])" }]],
    [],
  ],
  'py/longest-substring': [
    [],
    [
      [{ line: 7, answer: 'return False' }, { line: 11, answer: 'return True' }],
      [{ line: 8, answer: 'return False' }, { line: 11, answer: 'return True' }],
      [{ line: 10, answer: 'if kiri > 0: return False' }, { line: 11, answer: 'return True' }],
    ],
  ],
  'ts/valid-parentheses': [
    [[{ line: 5, answer: "if (c in pasangan || c === '<') {" }, { line: 6, answer: "tumpukan.push(c === '<' ? '>' : pasangan[c]);" }]],
    [],
  ],
  'ts/longest-substring': [
    [],
    [6, 7, 8, 11].map((line) => [
      { line: 1, answer: 'function substringUnik(str: string): boolean {' },
      { line, answer: `${{ 6: 'while (jendela.has(str[kanan])) { ', 11: 'if (kiri > 0) ' }[line] ?? ''}return false;` },
      { line: 13, answer: 'return true;' },
    ]),
  ],
  'py/number-of-islands': [
    [[
      { line: 3, answer: 'di_dalam = 0 <= b < len(grid) and 0 <= k < len(grid[b]) and grid[b][k] == 0' },
      { line: 4, answer: 'if not di_dalam:' },
      { line: 6, answer: 'grid[b][k] = 1' },
    ]],
    [[
      { line: 3, answer: "di_dalam = 0 <= b < len(grid) and 0 <= k < len(grid[b]) and grid[b][k] == '1'" },
      { line: 4, answer: 'if not di_dalam:' },
    ], [
      { line: 4, answer: "if not di_dalam or grid[b][k] == '0':" },
      { line: 6, answer: "grid[b][k] = '0'" },
    ]],
  ],
};
