import type { AlgorithmLesson, GuidedStage } from '../../../types/curriculum';
import js from '../11-valid-parentheses';
import { retoken, slot, typed, typedProblem } from '../helpers';

// The JavaScript lesson with types. Only what the types change is written here.
const HEADER = 'function kurungValid(str) {';
const TYPED = 'function kurungValid(str: string): boolean {';
const STACK = { 'const tumpukan = []': 'const tumpukan: string[] = []' };
const PAIRS = 'Record<string, string>';

const returnType = slot('Tipe apa yang dikembalikan fungsi ini?', 'boolean', {
  string: 'Yang masuk memang teks, tapi jawabannya `true` atau `false`.',
  'string[]': 'Itu tipe `tumpukan`. Fungsinya menjawab `true` atau `false`.',
});
const pairsType = slot('Tipe apa untuk daftar pasangan? Kunci dan isinya sama-sama teks.', PAIRS, {
  'string[]': 'Itu array teks. Daftar ini object yang punya kunci.',
  'Record<string, number>': 'Isinya kurung penutup atau pembuka, bukan angka.',
  string: '`string` berarti satu teks, bukan daftar.',
});
const stackType = slot('Tipe apa untuk `tumpukan`?', 'string[]', {
  string: '`string` berarti satu teks, tidak punya `push` dan `pop`.',
  'number[]': 'Yang disimpan kurung, jadi teks, bukan angka.',
  'string[][]': 'Itu array yang isinya array teks.',
});
const stackLine = slot('Siapkan tumpukan beserta tipenya.', 'const tumpukan: string[] = []', {
  'const tumpukan: number[] = []': 'Yang disimpan kurung, jadi teks, bukan angka.',
  "const tumpukan: string = ''": '`string` berarti satu teks, tidak punya `push` dan `pop`.',
  'const tumpukan: string[] = str': '`str` satu teks, bukan array.',
});

/** `name`: what this path calls the list of pairs. */
const medium = (stage: GuidedStage, name: string) =>
  typed(stage, { [HEADER]: TYPED, ...STACK, [`const ${name} =`]: `const ${name}: {{daftar}} =` }, { daftar: pairsType });
const advanced = (stage: GuidedStage, name: string) =>
  typed(stage, { [HEADER]: TYPED, 'const tumpukan =': 'const tumpukan: {{penampung}} =', [`const ${name} =`]: `const ${name}: ${PAIRS} =` }, { penampung: stackType });

const { easy, prehard, hard } = js.tiers;
const { read, test, change } = js.practice!;
const [newPair, reversed] = change;
const [pairsEdit] = newPair.edits;
const typePairs = (line: string) => line.replace('const pasangan =', `const pasangan: ${PAIRS} =`);
const [twins, missing] = js.siblings;

const lesson: AlgorithmLesson = {
  ...js,
  langNotes: [
    '`Record<string, string>` artinya object yang kunci dan isinya sama-sama teks.',
    'Kunci yang tidak ada tetap menghasilkan `undefined` saat jalan. `Record<string, string>` tidak memperingatkan soal itu.',
  ],
  tiers: {
    easy: typed(easy, { [HEADER]: 'function kurungValid(str: string): {{hasilFungsi}} {', 'const tumpukan =': 'const tumpukan: string[] =', 'const pasangan =': `const pasangan: ${PAIRS} =` }, { hasilFungsi: returnType }),
    medium: medium(js.tiers.medium, 'pasangan'),
    advanced: advanced(js.tiers.advanced, 'pasangan'),
    challenge: typed(js.tiers.challenge, { [HEADER]: TYPED, 'const pasangan =': `const pasangan: ${PAIRS} =` }, {}, { 'const tumpukan = []': stackLine }),
    prehard: {
      ...prehard,
      lang: 'ts',
      headerLine: TYPED,
      // Only where the lists get their name; later uses of the same name have no type.
      steps: { ...prehard.steps, ...retoken({ s7: prehard.steps.s7 }, { pasangan: `pasangan: ${PAIRS}`, buka: `buka: ${PAIRS}` }) },
    },
    hard: typedProblem(hard, { '(str)': '(str: string): boolean', ...STACK, 'const pasangan =': `const pasangan: ${PAIRS} =` }),
  },
  altTiers: {
    medium: js.altTiers.medium.map((s) => medium(s, 'buka')),
    advanced: js.altTiers.advanced.map((s) => advanced(s, 'buka')),
    challenge: js.altTiers.challenge.map((s) => typed(s, { [HEADER]: TYPED, 'const tumpukan =': 'const tumpukan: {{penampung}} =', 'const buka =': `const buka: ${PAIRS} =` }, { penampung: stackType })),
  },
  practice: {
    read,
    test,
    change: [
      {
        ...newPair,
        edits: [{
          ...pairsEdit,
          answer: typePairs(pairsEdit.answer),
          wrongHints: Object.fromEntries(Object.entries(pairsEdit.wrongHints).map(([line, hint]) => [typePairs(line), hint])),
        }],
      },
      reversed,
    ],
  },
  siblings: [typedProblem(twins, { '(teks)': '(teks: string): string', ...STACK }), typedProblem(missing, { '(str)': '(str: string): number' })],
};

export default lesson;
