import { describe, expect, it } from 'vitest';
import { LESSONS, loadLesson } from '../index';
import { atomicScore, createAtomicState, pathCode, submitAtomicToken, withHeader } from '../../../engine/atomicEngine';
import { buildOptions } from '../../../engine/guidedEngine';
import { allTests, analyzeHardCode, evaluateHardCodeSync } from '../../../engine/hardEvaluator';
import type { Evaluate } from '../../../engine/serve';
import { similarity, versions } from '../../../engine/shapes';
import { traceQuestions } from '../../../engine/traceQuiz';
import {
  GUIDED_TIERS,
  TIER_CONFIG,
  guidedVariants,
  type AlgorithmLesson,
  type GuidedStage,
  type HardStage,
  type Lang,
  type PreHardStage,
  type TraceFrame,
} from '../../../types/curriculum';
import { CASES, engineOf, withoutTypes } from './languages';

/** The most taps a Pre-Hard run may need once punctuation is typed automatically. */
const MAX_TAPS = 50;

/** `var` works; it is a style mistake the hint explains, so it may pass the tests. */
const STYLE_ONLY = /\bvar\b/;

const codeOf = (stage: GuidedStage, answers: string[]) =>
  stage.lines.map((line) => line.map((p) => (p.kind === 'code' ? p.text : answers[p.blankIndex])).join('')).join('\n');

const solverOf = async (lang: Lang) => {
  const evaluate = await engineOf(lang);
  return (code: string, lesson: AlgorithmLesson) => {
    const tests = allTests(lesson.tiers.hard);
    // Code that gives wrong results needs no slow type check.
    if (lang === 'ts' && !evaluateHardCodeSync(withoutTypes(code), lesson.fnName, tests).allPassed) return false;
    // One at a time in Python: a wrong option that loops for ever costs seconds per test, and one failure is enough.
    if (lang === 'py') return tests.every((t) => evaluate(code, lesson.fnName, [t]).allPassed);
    return evaluate(code, lesson.fnName, tests).allPassed;
  };
};

function checkTrace(trace: TraceFrame[], code: string, where: string, lang: Lang) {
  const questions = traceQuestions(trace, lang);
  expect(questions.length, `${where}: trace must allow >= 2 questions`).toBeGreaterThanOrEqual(2);
  const known = `${code}\n${trace[0].note}`.split(/[^\w$]+/);
  for (const { variable } of questions) {
    // `arr[i]` counts as two names.
    expect(variable.match(/[A-Za-z_$][\w$]*/g)?.every((name) => known.includes(name)), `${where}: "${variable}" is asked but is neither in the code nor explained in the first note`).toBe(true);
  }
  for (const frame of trace) {
    for (const [name, index] of Object.entries(frame.pointers ?? {})) {
      expect(frame.array?.[index], `${where}: pointer "${name}" at "${frame.stepLabel}" is outside the array`).toBeDefined();
    }
  }
}

function checkHard(evaluate: Evaluate, stage: HardStage, fnName: string, where: string, lang: Lang) {
  const tests = allTests(stage);
  expect(stage.tests.length, `${where}: tests`).toBeGreaterThanOrEqual(4);
  expect(stage.tests.filter((t) => t.isEdgeCase).length, `${where}: edge cases`).toBeGreaterThanOrEqual(1);
  expect(stage.hiddenTests.length, `${where}: hidden tests`).toBeGreaterThanOrEqual(2);
  const inputs = tests.map((t) => JSON.stringify(t.args));
  expect(new Set(inputs).size, `${where}: every test needs a different input`).toBe(inputs.length);

  expect(stage.starterCode, `${where}: starter`).toContain(`${lang === 'py' ? 'def' : 'function'} ${fnName}(`);
  expect(evaluate(stage.starterCode, fnName, tests).allPassed, `${where}: starter must not pass`).toBe(false);

  expect(stage.samples.some((s) => s.expectPass), `${where}: needs a passing sample`).toBe(true);
  for (const sample of stage.samples) {
    const result = evaluate(sample.code, fnName, tests);
    const failed = result.results.filter((r) => !r.passed).map((r) => `${r.label} -> ${r.shown ?? JSON.stringify(r.actual) ?? r.error}`);
    expect(result.allPassed, `${where}: sample "${sample.name}" ${result.compileError ?? failed.join('; ')}`).toBe(sample.expectPass);
    if (sample.expectPass) {
      expect(analyzeHardCode(sample.code, stage, lang).detectedApproach, `${where}: no approach matches sample "${sample.name}"`).not.toBeNull();
    }
  }
}

/** Walks one path the way a learner who was asked for it does. */
function walk(stage: PreHardStage, branch: string, autoPunctuation: boolean) {
  let state = createAtomicState(stage, autoPunctuation);
  while (state.currentStepId !== null) {
    const step = stage.steps[state.currentStepId];
    expect(step, `missing step "${state.currentStepId}"`).toBeDefined();
    const accepted = Object.keys(step.accept);
    const token = accepted.find((t) => step.branchOn?.[t] === branch) ?? accepted[0];
    const result = submitAtomicToken(stage, state, token, { autoPunctuation, requiredBranch: branch });
    expect(result.ok, `${branch}: step "${state.currentStepId}" refuses its own token "${token}" (leftover branchOn?)`).toBe(true);
    state = result.state;
  }
  return state;
}

const balanced = (line: string) =>
  ['()', '[]'].every(([open, close]) => line.split(open).length === line.split(close).length);

describe('lesson list', () => {
  it('has unique ids and a file for every lesson', async () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    const files = Object.keys(import.meta.glob(['../[0-9]*.ts', '../{py,ts}/[0-9]*.ts'])).map((p) => p.replace(/^\.\.\/|\d+-|\.ts$/g, ''));
    expect(files.sort()).toEqual(CASES.map(([id, lang]) => (lang === 'js' ? id : `${lang}/${id}`)).sort());
  });
});

describe.each(CASES)('%s %s', (id, lang) => {
  // Parts of the JavaScript lesson are reused; its words must not come along. langNotes compare the two on purpose.
  it.runIf(lang === 'py')('Python text has no JavaScript values in it', async () => {
    const { langNotes: _, intro: __, ...lesson } = await loadLesson(id, lang);
    const texts: string[] = [];
    JSON.stringify(lesson, (key, value) => {
      // LeetCode's own addresses may say "array".
      if (typeof value === 'string' && key !== 'slug') texts.push(value);
      return value;
    });
    expect(texts.filter((t) => /`(true|false|null|undefined)`|\b([Aa]rray|[Oo]bject)\b/.test(t) && !/JavaScript/.test(t))).toEqual([]);
  });

  it('slot tiers: answers form working code, every wrong option is explained and really wrong', { timeout: 60_000 }, async () => {
    const [lesson, solves] = await Promise.all([loadLesson(id, lang), solverOf(lang)]);
    expect(lesson.id).toBe(id);
    if (lang !== 'js') expect(lesson.langNotes?.length, 'langNotes').toBeOneOf([1, 2, 3]);
    const problems: string[] = [];

    for (const tier of GUIDED_TIERS) {
      const variants = guidedVariants(lesson, tier);
      if (tier !== 'easy') expect(variants.length, `${tier} needs a second variant`).toBeGreaterThanOrEqual(2);
      const codes = versions(lesson, tier).map((v) => v.code.replace(/\s+/g, ''));
      expect(new Set(codes).size, `${tier}: two variants are the same code`).toBe(variants.length);

      variants.forEach((stage, vi) => {
        const where = `${tier}#${vi}`;
        const answers = stage.blanks.map((b) => b.answer);
        const slots = stage.lines.flat().flatMap((p) => (p.kind === 'blank' ? [p.blankIndex] : []));
        expect(slots, `${where}: slots must appear in order 0..n`).toEqual(stage.blanks.map((_, i) => i));
        if (!solves(codeOf(stage, answers), lesson)) problems.push(`${where}: correct answers do not pass the Hard tests`);
        checkTrace(stage.trace, codeOf(stage, answers), where, lang);

        stage.blanks.forEach((blank, i) => {
          const at = `${where} blank ${i} (${blank.answer})`;
          if (blank.options.length !== TIER_CONFIG[tier].optionCount || new Set(blank.options).size !== blank.options.length)
            problems.push(`${at}: needs exactly ${TIER_CONFIG[tier].optionCount} different options, has ${blank.options.length}`);
          if (!blank.options.includes(blank.answer)) problems.push(`${at}: answer missing from options`);
          for (const option of blank.options) {
            if (lang === 'py' && option.trim().endsWith(':')) problems.push(`${at}: option "${option}" ends with :`);
            if (option.trim().endsWith(';')) problems.push(`${at}: option "${option}" ends with ;`);
            if (option === blank.answer) continue;
            if (!blank.wrongHints[option]) problems.push(`${at}: no hint for "${option}"`);
            if (!STYLE_ONLY.test(option) && solves(codeOf(stage, answers.with(i, option)), lesson))
              problems.push(`${at}: wrong option "${option}" also passes every test`);
          }
        });
      });
    }
    expect(problems).toEqual([]);
  });

  it('Pre-Hard: every path builds working code within the tap limit', { timeout: 60_000 }, async () => {
    const [lesson, solves] = await Promise.all([loadLesson(id, lang), solverOf(lang)]);
    const stage = lesson.tiers.prehard;
    const branches = Object.keys(stage.traceByBranch);
    expect(branches.length, 'needs a second path').toBeGreaterThanOrEqual(2);
    const shapes = GUIDED_TIERS.flatMap((tier) => versions(lesson, tier).map((v) => v.code));

    for (const branch of branches) {
      const code = pathCode(stage, branch);
      expect(solves(code, lesson), `${branch}:\n${code}`).toBe(true);
      expect(code.split('\n').filter((line) => !balanced(line)), `${branch}: a line breaks inside brackets`).toEqual([]);
      expect(Math.max(...shapes.map((s) => similarity(s, code))), `${branch}: follows no code of Easy to Challenge\n${code}`).toBeGreaterThanOrEqual(0.95);
      expect(atomicScore(walk(stage, branch, true)).total, `${branch}: taps`).toBeLessThanOrEqual(MAX_TAPS);
      checkTrace(stage.traceByBranch[branch], code, `prehard ${branch}`, lang);
    }

    const problems: string[] = [];
    for (const [stepId, step] of Object.entries(stage.steps)) {
      const deck = buildOptions(step.options, stage.pool, TIER_CONFIG.prehard.optionCount!, stepId);
      if (deck.length !== TIER_CONFIG.prehard.optionCount) problems.push(`${stepId}: deck has ${deck.length} options`);
      for (const token of Object.keys(step.accept)) if (!step.options.includes(token)) problems.push(`${stepId}: "${token}" missing from options`);
      for (const token of stage.pool) if (token in step.accept) problems.push(`${stepId}: pool contains the answer "${token}"`);
      // `i = i + 1` and `i += 1` are as right as `i++`, so they are never offered as a mistake.
      const op = Object.keys(step.accept).find((t) => /^(\+\+|--|[-+*/]=)$/.test(t));
      if (op) for (const token of ['=', `${op[0]}=`]) if (token !== op && deck.includes(token)) problems.push(`${stepId}: "${token}" can also be right`);
    }

    expect(similarity(pathCode(stage, branches[0]), pathCode(stage, branches[1])), 'the two paths are the same code').toBeLessThan(0.95);
    const forks = Object.values(stage.steps).filter((s) => s.branchOn);
    expect(forks, 'the paths part exactly once').toHaveLength(1);
    const { accept, promptFor = {} } = forks[0];
    expect(Object.keys(promptFor).sort(), 'promptFor needs a question for every path').toEqual([...branches].sort());
    expect(new Set(Object.values(promptFor)).size, 'promptFor: both paths get the same question').toBe(branches.length);
    for (const question of Object.values(promptFor))
      for (const token of Object.keys(accept))
        if (question.includes(`\`${token}\``) || question.split(/[^\w$]+/).includes(token)) problems.push(`promptFor gives away "${token}"`);

    // Steps made by addPath(): every wrong token is explained and really wrong. Older hand-written steps lean on the pool.
    for (const branch of lang === 'py' ? branches : branches.slice(1)) {
    const path = walk(stage, branch, false).history;
    path.forEach((item, i) => {
      const step = stage.steps[item.stepId];
      if (lang !== 'py' && !item.stepId.startsWith(branch)) return;
      if (step.options.length !== 4) problems.push(`${item.stepId}: needs 4 options of its own, has ${step.options.length}`);
      for (const option of step.options.filter((o) => !(o in step.accept))) {
        if (!step.wrongHints[option]) problems.push(`${item.stepId}: no hint for "${option}"`);
        if (STYLE_ONLY.test(option) || /^[(){}[\];,.:]$/.test(item.token)) continue;
        const code = withHeader(stage, path.map((h, j) => (j === i ? { ...h, token: option } : h)));
        if (solves(code, lesson)) problems.push(`${item.stepId}: "${option}" instead of "${item.token}" also passes every test`);
      }
    });
    }
    expect(problems).toEqual([]);
  });

  it('Hard and its two sibling problems are solvable and cannot be hard-coded', { timeout: 60_000 }, async () => {
    const [lesson, evaluate] = await Promise.all([loadLesson(id, lang), engineOf(lang)]);
    checkHard(evaluate, lesson.tiers.hard, lesson.fnName, 'hard', lang);
    expect(lesson.siblings).toHaveLength(2);
    for (const sibling of lesson.siblings) checkHard(evaluate, sibling, sibling.fnName, sibling.id, lang);
    const ids = [lesson.id, ...lesson.siblings.map((s) => s.id)];
    expect(new Set(ids).size, 'sibling ids must be unique').toBe(3);
  });
});
