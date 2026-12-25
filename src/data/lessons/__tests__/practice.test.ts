import { describe, expect, it } from 'vitest';
import { hasPractice, LESSONS, loadLesson } from '../index';
import { stageCode } from '../helpers';
import type { Evaluate } from '../../../engine/serve';
import { outputAt } from '../../../engine/traceQuiz';
import type { AlgorithmLesson, ChangeEdit, ChangeTask } from '../../../types/curriculum';
import { CASES, engineOf } from './languages';

// What no test can see: a second valid place for a change. That is checked by hand for every task.

const json = (v: unknown) => JSON.stringify(v);
/** Lines a learner can tap: anything with a letter or digit. */
const tappable = (line: string | undefined) => line !== undefined && /[A-Za-z0-9]/.test(line);

/** Other full solutions, per lesson (after `py/` or `ts/` in those languages) and Ubah task. Every `alsoOk` line of these lessons must appear in one. */
const ALTERNATIVES: Record<string, Pick<ChangeEdit, 'line' | 'answer'>[][][]> = {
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
};

let evaluate: Evaluate;
function run(code: string, fnName: string, tests: { args: unknown[]; expected: unknown }[]) {
  const result = evaluate(code, fnName, tests.map((t, i) => ({ label: String(i), ...t })));
  return { ...result, broken: !!result.compileError || result.missingFunction || result.infiniteLoopDetected };
}

/** The code with whole lines replaced, keeping each line's indentation. */
function apply(code: string, edits: Pick<ChangeEdit, 'line' | 'answer'>[]) {
  const lines = code.split('\n');
  for (const { line, answer } of edits) lines[line - 1] = /^\s*/.exec(lines[line - 1])![0] + answer;
  return lines.join('\n');
}

function checkRead(lesson: AlgorithmLesson, problems: string[]) {
  const { args, predict, purpose, frameLines } = lesson.practice!.read;
  const { trace } = lesson.tiers.easy;
  const code = stageCode(lesson.tiers.easy);
  const lines = code.split('\n');

  const params = /\(([^)]*)\)/.exec(lines[0])![1].split(',').map((p) => p.split(':')[0].trim());
  args.forEach((arg, i) => {
    const shown = [trace[0].variables[params[i]], trace[0].array, trace[0].array?.join('')];
    if (!shown.some((s) => json(s) === json(arg))) problems.push(`read: ${json(arg)} is not the input of the Easy trace`);
  });
  const [result] = run(code, lesson.fnName, [{ args, expected: predict.answer }]).results;
  if (!result.passed) problems.push(`read: answer ${json(predict.answer)} but the code gives ${result.shown ?? json(result.actual)}`);
  // The result row fills while the code runs: nothing at the start, never less than before, all of it at the end.
  if (Array.isArray(predict.answer)) {
    const filled = trace.map((_, i) => outputAt(predict.answer, trace, i, lesson.lang));
    const grows = filled.every((n, i) => (i === 0 ? n === 0 : n >= filled[i - 1]));
    if (!grows || filled.at(-2) === 0 || filled.at(-1) !== predict.answer.length) problems.push(`read: the steps show ${json(filled)} of the answer`);
  }
  // A boolean has only one wrong value; anything else gets two.
  const boolean = typeof predict.answer === 'boolean';
  if (predict.wrong.length !== (boolean ? 1 : 2) || (boolean && typeof predict.wrong[0] !== 'boolean'))
    problems.push('read: a boolean needs the other boolean, anything else 2 wrong predictions');
  if (new Set([predict.answer, ...predict.wrong].map(json)).size !== predict.wrong.length + 1) problems.push('read: the predictions must differ');

  if (purpose.options.length !== 3 || new Set(purpose.options).size !== 3) problems.push('read: purpose needs 3 different options');
  if (!purpose.options.includes(purpose.answer)) problems.push('read: purpose answer missing from options');
  for (const option of purpose.options)
    if (option !== purpose.answer && !purpose.wrongHints[option]) problems.push(`read: no hint for "${option}"`);

  if (frameLines.length !== trace.length) problems.push(`read: ${frameLines.length} frameLines for ${trace.length} frames`);
  frameLines.forEach((frame, i) => {
    if (frame.length === 0 || !frame.every((n) => tappable(lines[n - 1]))) problems.push(`read: frame ${i} points at no real line`);
  });
}

function checkTest(lesson: AlgorithmLesson, problems: string[]) {
  const usedLines = lesson.practice!.test.map((task, t) => {
    const at = `test ${t}`;
    const stage = lesson.tiers[task.tier];
    const blank = stage.blanks[task.blank];
    if (task.tier !== 'challenge') problems.push(`${at}: must use the Challenge code`);
    if (task.option === blank.answer || !blank.options.includes(task.option) || !blank.wrongHints[task.option])
      problems.push(`${at}: "${task.option}" is not an explained wrong option`);

    const good = stageCode(stage).split('\n');
    const bad = stageCode(stage, task);
    const changed = bad.split('\n').flatMap((line, i) => (line === good[i] ? [] : [i + 1]));
    if (changed.length !== 1) problems.push(`${at}: ${changed.length} lines differ`);

    if (task.inputs.length !== 3 || new Set(task.inputs.map((x) => json(x.args))).size !== 3) problems.push(`${at}: needs 3 different inputs`);
    for (const [code, field] of [[good.join('\n'), 'expected'], [bad, 'got']] as const) {
      const result = run(code, lesson.fnName, task.inputs.map((x) => ({ args: x.args, expected: x[field] })));
      if (result.broken || result.results.some((r) => r.error)) problems.push(`${at}: "${field}" comes from an error or endless loop`);
      else if (!result.allPassed) problems.push(`${at}: "${field}" is really ${json(result.results.map((r) => r.shown ?? r.actual))}`);
    }
    if (task.inputs.filter((x) => json(x.got) !== json(x.expected)).length !== 1) problems.push(`${at}: exactly one input must fail`);
    return changed[0];
  });
  if (new Set(usedLines).size !== 2) problems.push('test: the two tasks must use different lines');
}

function checkChange(lesson: AlgorithmLesson, task: ChangeTask, at: string, problems: string[]) {
  const code = stageCode(lesson.tiers.challenge);
  const lines = code.split('\n');
  const passes = (edits: Pick<ChangeEdit, 'line' | 'answer'>[]) => run(apply(code, edits), lesson.fnName, task.tests).allPassed;

  if (task.tests.length < 3 || new Set(task.tests.map((x) => json(x.args))).size !== task.tests.length) problems.push(`${at}: needs 3 different tests`);
  if (task.edits.length > 3) problems.push(`${at}: at most 3 edits`);

  const hinted = [...Object.keys(task.lineHints), ...Object.keys(task.alsoOk ?? {})].map(Number);
  const marked = [...task.edits.map((e) => e.line), ...hinted];
  if (Object.keys(task.lineHints).length < 2) problems.push(`${at}: needs 2 line hints`);
  if (new Set(marked).size !== marked.length) problems.push(`${at}: a line is listed twice`);
  for (const n of marked) if (!tappable(lines[n - 1])) problems.push(`${at}: line ${n} cannot be tapped`);

  if (!passes(task.edits)) problems.push(`${at}: the full change fails`);
  // Every smaller set of edits, including none, must fail.
  for (let mask = 0; mask < (1 << task.edits.length) - 1; mask++) {
    const subset = task.edits.filter((_, i) => mask & (1 << i));
    if (passes(subset)) problems.push(`${at}: already passes with only lines [${subset.map((e) => e.line)}]`);
  }
  for (const edit of task.edits) {
    const options = [edit.answer, ...Object.keys(edit.wrongHints)];
    const current = lines[edit.line - 1].trim();
    if (options.length !== 3 || new Set(options).size !== 3 || options.includes(current))
      problems.push(`${at}: line ${edit.line} needs 1 answer and 2 wrong lines, none equal to the current one`);
    for (const [option, hint] of Object.entries(edit.wrongHints)) {
      if (!hint) problems.push(`${at}: no hint for "${option}"`);
      if (passes(task.edits.map((e) => (e === edit ? { ...e, answer: option } : e)))) problems.push(`${at}: wrong line "${option}" also passes`);
    }
  }
  const alternatives = ALTERNATIVES[lesson.lang === 'js' ? lesson.id : `${lesson.lang}/${lesson.id}`]?.[Number(at.split(' ')[1])] ?? [];
  for (const edits of alternatives)
    if (!passes(edits)) problems.push(`${at}: the alternative on lines [${edits.map((e) => e.line)}] fails`);
  for (const n of Object.keys(task.alsoOk ?? {}).map(Number))
    if (!alternatives.some((edits) => edits.some((e) => e.line === n))) problems.push(`${at}: nothing proves "also ok" line ${n}`);
  if (task.edits.length > 0 && !task.missed) problems.push(`${at}: needs "missed"`);
  if (!task.request || !task.why) problems.push(`${at}: needs request and why`);
}

describe.each(CASES)('%s %s practice', (id, lang) => {
  it('is flagged in the lesson list exactly when the lesson has content', async () => {
    expect(hasPractice(id)).toBe((await loadLesson(id, lang)).practice !== undefined);
  });

  it.runIf(hasPractice(id))('Baca, Uji and Ubah are correct', { timeout: 60_000 }, async () => {
    const lesson = await loadLesson(id, lang);
    evaluate = await engineOf(lang);
    const problems: string[] = [];
    checkRead(lesson, problems);
    checkTest(lesson, problems);
    expect(lesson.practice!.change).toHaveLength(2);
    lesson.practice!.change.forEach((task, i) => checkChange(lesson, task, `change ${i}`, problems));
    expect(problems).toEqual([]);
  });
});

it('pilot mix (fizzbuzz valid-parentheses longest-substring): a second task with 2+ lines, and one with none', async () => {
  const changes = await Promise.all(LESSONS.filter((l) => l.practice).map(async (l) => (await loadLesson(l.id)).practice!.change));
  expect(changes.some(([, second]) => second.edits.length >= 2)).toBe(true);
  expect(changes.some(([first, second]) => first.edits.length > 0 && second.edits.length === 0)).toBe(true);
});
