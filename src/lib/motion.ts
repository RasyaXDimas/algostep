import type { PictureRow, Tone } from '../types/curriculum';

/** CSS `animation` values by index of the box or link. What has none stays still. */
export interface RowMotion {
  boxes: Record<number, string>;
  /** What is written in the box. */
  values: Record<number, string>;
  under: Record<number, string>;
  links: Record<number, string>;
}

const MARKED: Record<Tone, string | undefined> = {
  look: 'bump 0.35s ease-out',
  yes: 'bump 0.35s ease-out',
  no: 'shake 0.38s ease-out',
  off: 'shrink 0.35s ease-out',
  water: undefined,
};

/**
 * For the rows of a picture, or of a step of the code. Only what differs from the one before moves, one thing after the other in reading order, and the outcome (`end`) comes last.
 * The delays count in `--step`, so a picture with many changes takes about as long as one with a few.
 */
export function motionOf(picture: PictureRow[], before?: PictureRow[]): { rows: RowMotion[]; end: string; step: string } {
  let turn = 0;
  const now = (...names: (string | undefined)[]) => names.flatMap((name) => (name ? `${name} calc(var(--step) * ${turn}) both` : [])).join(', ');
  const rows = picture.map((row, r) => {
    const was = before?.[r];
    // Another number of boxes: this is another row.
    const old: PictureRow | undefined = was?.cells.length === row.cells.length ? was : undefined;
    const motion: RowMotion = { boxes: {}, values: {}, under: {}, links: {} };
    row.cells.forEach((cell, i) => {
      const mark = row.marks?.[i];
      const marked = mark !== undefined && mark !== old?.marks?.[i];
      const written = cell !== null && cell !== old?.cells[i];
      const noted = !!row.under?.[i] && row.under[i] !== old?.under?.[i];
      if (!marked && !written && !noted) return;
      const arrives = written && (row.bars ? 'climb 0.5s ease-out' : !before && 'pop-in 0.3s ease-out');
      const box = now(arrives || (marked ? MARKED[mark] : undefined), marked ? 'tint 0.3s ease-out' : undefined);
      if (box) motion.boxes[i] = box;
      // A number in a bar that has yet to grow would look squashed.
      if (written && (!arrives || row.bars)) motion.values[i] = now(row.bars ? 'appear 0.4s ease-in' : 'drop 0.35s ease-out');
      if (noted) motion.under[i] = now('appear 0.3s ease-out');
      turn++;
    });
    row.links?.forEach((link, i) => {
      if (old?.links?.some((other) => String(other) === String(link))) return;
      motion.links[i] = now('appear 0.4s ease-out');
      turn++;
    });
    return motion;
  });
  return { rows, end: now('appear 0.4s ease-out'), step: `${Math.min(130, Math.round(900 / Math.max(turn, 1)))}ms` };
}
