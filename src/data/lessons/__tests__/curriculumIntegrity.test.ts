import { describe, expect, it } from 'vitest';
import { LESSONS, loadLesson } from '../index';
import { atomicScore, createAtomicState, formatAtomicLines, submitAtomicToken } from '../../../engine/atomicEngine';
import { buildOptions } from '../../../engine/guidedEngine';
import { allTests, analyzeHardCode, evaluateHardCodeSync } from '../../../engine/hardEvaluator';
import { traceQuestions } from '../../../engine/traceQuiz';
import {
  GUIDED_TIERS,
  TIER_CONFIG,
  guidedVariants,
  type AlgorithmLesson,
  type GuidedStage,
  type HardStage,
  type PreHardStage,
  type TraceFrame,
} from '../../../types/curriculum';

/** The most taps a Pre-Hard run may need once punctuation is typed automatically. */
const MAX_TAPS = 50;

/** `var` works; it is a style mistake the hint explains, so it may pass the tests. */
const STYLE_ONLY = /\bvar\b/;

const codeOf = (stage: GuidedStage, answers: string[]) =>
  stage.lines.map((line) => line.map((p) => (p.kind === 'code' ? p.text : answers[p.blankIndex])).join('')).join('\n');

const solves = (code: string, lesson: AlgorithmLesson) =>
  evaluateHardCodeSync(code, lesson.fnName, allTests(lesson.tiers.hard)).allPassed;

function checkTrace(trace: TraceFrame[], code: string, where: string) {
  const questions = traceQuestions(trace);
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

function checkHard(stage: HardStage, fnName: string, where: string) {
  const tests = allTests(stage);
  expect(stage.tests.length, `${where}: tests`).toBeGreaterThanOrEqual(4);
  expect(stage.tests.filter((t) => t.isEdgeCase).length, `${where}: edge cases`).toBeGreaterThanOrEqual(1);
  expect(stage.hiddenTests.length, `${where}: hidden tests`).toBeGreaterThanOrEqual(2);
  const inputs = tests.map((t) => JSON.stringify(t.args));
  expect(new Set(inputs).size, `${where}: every test needs a different input`).toBe(inputs.length);

  expect(stage.starterCode, `${where}: starter`).toContain(`function ${fnName}(`);
  expect(evaluateHardCodeSync(stage.starterCode, fnName, tests).allPassed, `${where}: starter must not pass`).toBe(false);

  expect(stage.samples.some((s) => s.expectPass), `${where}: needs a passing sample`).toBe(true);
  for (const sample of stage.samples) {
    const result = evaluateHardCodeSync(sample.code, fnName, tests);
    const failed = result.results.filter((r) => !r.passed).map((r) => `${r.label} -> ${JSON.stringify(r.actual) ?? r.error}`);
    expect(result.allPassed, `${where}: sample "${sample.name}" ${result.compileError ?? failed.join('; ')}`).toBe(sample.expectPass);
    if (sample.expectPass) {
      expect(analyzeHardCode(sample.code, stage).detectedApproach, `${where}: no approach matches sample "${sample.name}"`).not.toBeNull();
    }
  }
}

/** Walks one path of the graph, always taking the tokens of `branch`. */
function walk(stage: PreHardStage, branch: string, autoPunctuation: boolean) {
  let state = createAtomicState(stage, autoPunctuation);
  while (state.currentStepId !== null) {
    const step = stage.steps[state.currentStepId];
    expect(step, `missing step "${state.currentStepId}"`).toBeDefined();
    const accepted = Object.keys(step.accept);
    const token = accepted.find((t) => step.branchOn?.[t] === branch) ?? accepted[0];
    state = submitAtomicToken(stage, state, token, { autoPunctuation }).state;
  }
  return state;
}

describe('lesson list', () => {
  it('has unique ids and a file for every lesson', async () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    const files = Object.keys(import.meta.glob('../[0-9]*.ts')).map((p) => p.replace(/^.*\/\d+-|\.ts$/g, ''));
    expect(files.sort()).toEqual(LESSONS.map((l) => l.id).sort());
  });
});

describe.each(LESSONS.map((l) => l.id))('%s', (id) => {
  it('slot tiers: answers form working code, every wrong option is explained and really wrong', async () => {
    const lesson = await loadLesson(id);
    expect(lesson.id).toBe(id);
    const problems: string[] = [];

    for (const tier of GUIDED_TIERS) {
      const variants = guidedVariants(lesson, tier);
      if (tier !== 'easy') expect(variants.length, `${tier} needs a second variant`).toBeGreaterThanOrEqual(2);
      const solutions = variants.map((v) => JSON.stringify([v.lines, v.blanks.map((b) => b.answer)]));
      expect(new Set(solutions).size, `${tier}: variants are identical`).toBe(variants.length);

      variants.forEach((stage, vi) => {
        const where = `${tier}#${vi}`;
        const answers = stage.blanks.map((b) => b.answer);
        const slots = stage.lines.flat().flatMap((p) => (p.kind === 'blank' ? [p.blankIndex] : []));
        expect(slots, `${where}: slots must appear in order 0..n`).toEqual(stage.blanks.map((_, i) => i));
        if (!solves(codeOf(stage, answers), lesson)) problems.push(`${where}: correct answers do not pass the Hard tests`);
        checkTrace(stage.trace, codeOf(stage, answers), where);

        stage.blanks.forEach((blank, i) => {
          const at = `${where} blank ${i} (${blank.answer})`;
          if (blank.options.length !== TIER_CONFIG[tier].optionCount || new Set(blank.options).size !== blank.options.length)
            problems.push(`${at}: needs exactly ${TIER_CONFIG[tier].optionCount} different options, has ${blank.options.length}`);
          if (!blank.options.includes(blank.answer)) problems.push(`${at}: answer missing from options`);
          for (const option of blank.options) {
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

  it('Pre-Hard: every path builds working code within the tap limit', async () => {
    const lesson = await loadLesson(id);
    const stage = lesson.tiers.prehard;
    const branches = Object.keys(stage.traceByBranch);
    expect(branches.length).toBeGreaterThanOrEqual(1);

    for (const branch of branches) {
      const byHand = walk(stage, branch, false);
      const code = [stage.headerLine, ...formatAtomicLines(byHand.history).map((l) => l.text), stage.footerLine].join('\n');
      expect(solves(code, lesson), `${branch}:\n${code}`).toBe(true);
      expect(atomicScore(walk(stage, branch, true)).total, `${branch}: taps`).toBeLessThanOrEqual(MAX_TAPS);
      checkTrace(stage.traceByBranch[branch], code, `prehard ${branch}`);
    }

    const problems: string[] = [];
    for (const [stepId, step] of Object.entries(stage.steps)) {
      const deck = buildOptions(step.options, stage.pool, TIER_CONFIG.prehard.optionCount!, stepId);
      if (deck.length !== TIER_CONFIG.prehard.optionCount) problems.push(`${stepId}: deck has ${deck.length} options`);
      for (const token of Object.keys(step.accept)) if (!step.options.includes(token)) problems.push(`${stepId}: "${token}" missing from options`);
      for (const token of stage.pool) if (token in step.accept) problems.push(`${stepId}: pool contains the answer "${token}"`);
    }
    expect(problems).toEqual([]);
  });

  it('Hard and its two sibling problems are solvable and cannot be hard-coded', async () => {
    const lesson = await loadLesson(id);
    checkHard(lesson.tiers.hard, lesson.fnName, 'hard');
    expect(lesson.siblings).toHaveLength(2);
    for (const sibling of lesson.siblings) checkHard(sibling, sibling.fnName, sibling.id);
    const ids = [lesson.id, ...lesson.siblings.map((s) => s.id)];
    expect(new Set(ids).size, 'sibling ids must be unique').toBe(3);
  });
});
