import { expect, it } from 'vitest';
import { evaluateHardCodeSync } from '../../engine/hardEvaluator';
import type { Intro } from '../../types/curriculum';
import { INTROS } from '../intros';
import { LESSONS, loadLesson } from '../lessons';

/** Words a beginner may not know yet. The pictures explain the problem, not the code. */
const JARGON = /\b(array|list|string|boolean|integer|indeks|index|elemen|loop|looping|iterasi|variabel|fungsi|function|return|input|output|parameter|pointer|stack|queue|hash|map|node|algoritma|kompleksitas|substring|subarray|grid|matriks|modulo|operator|null|true|false|undefined|O\([^)]*\))\b/i;
/** One phone screen without scrolling. */
const MAX = { text: 170, given: 90, wanted: 120, say: 130, sum: 34, name: 34 };

it.each(LESSONS.map((l) => l.id))('%s is explained in words and pictures', async (id) => {
  const intro = (INTROS as Record<string, Intro>)[id];
  expect(intro, 'missing').toBeDefined();
  const lesson = await loadLesson(id);
  const problems: string[] = [];
  const { args, result, scenes } = intro;

  const { samples, hiddenTests } = lesson.tiers.hard;
  const sample = samples.find((s) => s.expectPass)!.code;
  const [run] = evaluateHardCodeSync(sample, lesson.fnName, [{ label: id, args, expected: result }]).results;
  if (!run.passed) problems.push(`result is really ${JSON.stringify(run.actual)}`);
  const same = (other?: unknown[]) => JSON.stringify(other) === JSON.stringify(args);
  if (same(lesson.practice?.read.args)) problems.push('args give away the guess in Baca');
  if (hiddenTests.some((t) => same(t.args))) problems.push('args are a hidden test');

  const check = (what: keyof typeof MAX, text: string) => {
    if (text.length > MAX[what]) problems.push(`${what} has ${text.length} characters, at most ${MAX[what]}: ${text}`);
    const word = JARGON.exec(text)?.[0];
    if (word) problems.push(`"${word}" is jargon: ${text}`);
  };
  check('text', intro.text);
  check('given', intro.given);
  check('wanted', intro.wanted);
  if (scenes.length < 3 || scenes.length > 6) problems.push(`${scenes.length} scenes, needs 3 to 6`);
  const rows = scenes.flatMap((s) => s.rows);
  const columns = Math.max(...rows.map((r) => r.cells.length));
  const longest = Math.max(...rows.flatMap((r) => r.cells.map((c) => String(c ?? '').length)));
  if (columns > (longest > 3 ? 5 : 8)) problems.push(`${columns} boxes of up to ${longest} characters do not fit on a phone`);
  if (longest > 8) problems.push('a box holds at most 8 characters');
  scenes.forEach((scene, i) => {
    const at = `scene ${i + 1}`;
    check('say', scene.say);
    if (scene.sum) check('sum', scene.sum);
    if (scene.rows.length === 0 || scene.rows.length > 4) problems.push(`${at}: 1 to 4 rows`);
    for (const row of scene.rows) {
      if (row.name) check('name', row.name);
      const inside = (n: number) => Number.isInteger(n) && n >= 0 && n < row.cells.length;
      if (!Object.keys(row.marks ?? {}).map(Number).every(inside)) problems.push(`${at}: a mark is outside the row`);
      if (!(row.links ?? []).every(([a, b]) => inside(a) && inside(b) && a < b)) problems.push(`${at}: a link needs two boxes, left one first`);
      if (row.under && row.under.length !== row.cells.length) problems.push(`${at}: "under" needs one text per box`);
      if (row.under?.some((t) => t.length > 8)) problems.push(`${at}: text under a box is too long`);
      if (row.bars && row.cells.some((c) => c !== null && !(Number(c) >= 0))) problems.push(`${at}: bars need numbers from 0`);
    }
  });
  expect(problems).toEqual([]);
});
