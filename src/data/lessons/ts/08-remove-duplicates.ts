import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../08-remove-duplicates';
import { slot, slotOf, typed, typedName, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const ITEMS = '(number | string)[]';
const HEADER = 'function hapusDuplikat(arr) {';
const TYPED = `function hapusDuplikat(arr: ${ITEMS}): ${ITEMS} {`;
const BOX = { 'const hasil =': `const hasil: ${ITEMS} =` };

const boxType = slot('Tipe apa untuk `hasil`?', ITEMS, {
  'number[]': '`x` bisa berupa teks, jadi `push` menolaknya.',
  'number | string': 'Itu satu nilai, bukan daftar: tidak punya `push`.',
});
const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', ITEMS, {
  'number[]': '`hasil` bisa berisi teks, jadi ditolak.',
  number: 'Yang dikembalikan daftarnya, bukan satu angka.',
  boolean: '`boolean` hanya berisi `true` atau `false`.',
});
const paramType = slot('Tipe apa untuk `arr`? Isinya boleh angka atau teks.', ITEMS, {
  'number | string': 'Itu satu nilai, bukan daftar. Angka tidak bisa ditelusuri.',
  number: 'Itu satu angka, bukan daftar.',
  'boolean[]': 'Isinya bukan `true` atau `false`.',
});
const counterType = slot('Tipe apa untuk `i`?', 'number', {
  string: 'Posisi berupa angka, tidak bisa disimpan sebagai `string`.',
  boolean: '`boolean` hanya berisi `true` atau `false`, bukan posisi.',
  'number[]': 'Itu daftar angka. Yang disimpan cuma satu posisi.',
});
const boxLine = slot('Siapkan penampung nilai unik beserta tipenya.', `const hasil: ${ITEMS} = []`, {
  'const hasil: number[] = []': 'Nilai dari `arr` bisa berupa teks, jadi `push` menolaknya.',
  'const hasil: number | string = []': 'Itu satu nilai, bukan daftar: tidak punya `push`.',
  [`const hasil: ${ITEMS} = arr`]: 'Itu referensi ke input, duplikatnya ikut terbawa.',
});

const param = (stage: GuidedStage) =>
  typed(stage, { [HEADER]: `function hapusDuplikat(arr: {{masukan}}): ${ITEMS} {`, ...BOX }, { masukan: paramType });
const line = (stage: GuidedStage) => typed(stage, { [HEADER]: TYPED }, {}, { 'const hasil = []': boxLine });

const { easy, medium, advanced, challenge, prehard, hard } = js.tiers;
const main = line(challenge);
const { read, test, change } = js.practice!;
const [common, single] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`(number | string)[]` artinya array yang isinya angka atau teks. Tanda `|` dibaca "atau".',
    'Array kosong perlu diberi tipe, misalnya `const hasil: (number | string)[] = []`, supaya jelas boleh diisi apa.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: TYPED, 'const hasil =': 'const hasil: {{penampung}} =' }, { penampung: boxType }),
    medium: typed(medium, { [HEADER]: `function hapusDuplikat(arr: ${ITEMS}): {{hasilFungsi}} {`, ...BOX }, { hasilFungsi: returnType }),
    advanced: param(advanced),
    challenge: main,
    prehard: {
      ...prehard,
      lang: 'ts',
      headerLine: TYPED,
      // Only where the list gets its name; later uses of the same name have no type.
      steps: { ...prehard.steps, ...typedName(prehard.steps, 's2', ITEMS) },
    },
    hard: typedProblem(hard, { '(arr)': `(arr: ${ITEMS}): ${ITEMS}`, ...BOX }),
  },
  altTiers: {
    medium: js.altTiers.medium.map(param),
    advanced: js.altTiers.advanced.map((s) =>
      typed(s, { [HEADER]: TYPED, ...BOX, 'let i =': 'let i: {{penghitung}} =' }, { penghitung: counterType })),
    challenge: js.altTiers.challenge.map(line),
  },
  practice: {
    read,
    test: [{ ...test[0], blank: slotOf(main, 'for (const x of arr)') }, { ...test[1], blank: slotOf(main, 'return hasil') }],
    change,
  },
  siblings: [
    typedProblem(common, { '(a, b)': '(a: number[], b: number[]): number[]', 'const hasil =': 'const hasil: number[] =' }),
    typedProblem(single, { '(arr)': '(arr: number[]): number' }),
  ],
};

export default lesson;
