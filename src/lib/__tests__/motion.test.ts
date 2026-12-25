import { describe, expect, it } from 'vitest';
import { INTROS } from '../../data/intros';
import { motionOf } from '../motion';
import type { Intro } from '../../types/curriculum';

const moving = (id: keyof typeof INTROS, picture: number) => {
  const { scenes } = INTROS[id] as Intro;
  const { rows, end, step } = motionOf(scenes[picture - 1].rows, scenes[picture - 2]?.rows);
  const keys = (of: Record<number, string>) => Object.keys(of).map(Number);
  return { rows: rows.map((r) => ({ boxes: keys(r.boxes), values: keys(r.values), links: keys(r.links) })), raw: rows, end, step };
};

describe('motionOf', () => {
  it('brings in every box of the first picture', () => {
    expect(moving('sum-to-n', 1).rows).toEqual([{ boxes: [0, 1, 2, 3], values: [], links: [] }]);
  });

  it('moves only what changed, one after the other, with the outcome last', () => {
    const { rows, raw, end } = moving('sum-to-n', 3);
    // 3 lights up, then the new total 6 falls into its box.
    expect(rows).toEqual([
      { boxes: [2], values: [], links: [] },
      { boxes: [2], values: [2], links: [] },
    ]);
    expect(raw[0].boxes[2]).toContain('* 0)');
    expect(raw[1].values[2]).toContain('* 1)');
    expect(end).toContain('* 2)');
  });

  it('treats a row with another number of boxes as new', () => {
    expect(moving('merge-sorted', 4).rows[0].values).toHaveLength(INTROS['merge-sorted'].scenes[3].rows[0].cells.length);
  });

  it('starts the last animation of every picture within a second, and never leaves a picture without any', () => {
    for (const { scenes } of Object.values(INTROS) as Intro[])
      scenes.forEach((scene, i) => {
        const { end, step } = motionOf(scene.rows, scenes[i - 1]?.rows);
        const turns = Number(/\* (\d+)\)/.exec(end)?.[1]);
        expect(turns, scene.say).toBeGreaterThan(0);
        expect(turns * parseInt(step), scene.say).toBeLessThanOrEqual(1000);
      });
  });
});
