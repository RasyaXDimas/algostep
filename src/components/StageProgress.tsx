import { tiersOf } from '@/data/lessons';
import type { Attempt } from '@/engine/learner';
import { cn } from '@/lib/utils';
import { STAGE_GROUPS, type TierKey } from '@/types/curriculum';

/** STAGE_GROUPS cut down to the stages this lesson has. */
export function stageGroups(lessonId: string) {
  const tiers = tiersOf(lessonId);
  return STAGE_GROUPS.map((g) => ({ ...g, tiers: g.tiers.filter((t) => tiers.includes(t)) })).filter((g) => g.tiers.length > 0);
}

export const passedTiers = (attempts: Attempt[], lessonId: string): Set<TierKey> =>
  new Set(attempts.filter((a) => a.lessonId === lessonId && a.passed).map((a) => a.tier));

interface StageProgressProps {
  attempts: Attempt[];
  lessonId: string;
  /** The step that is blue. Without it nothing is current. */
  open?: TierKey;
  /** Plays once: the blue step rises, or the whole flight does when nothing is current. */
  climb?: boolean;
  /** Needs a height and a width. */
  className?: string;
}

/** The stairs of the logo, one step per stage. Decoration only: whoever uses it says the same in text. */
export function StageProgress({ attempts, lessonId, open, climb, className }: StageProgressProps) {
  const passed = passedTiers(attempts, lessonId);
  const tiers = tiersOf(lessonId);
  return (
    <span aria-hidden className={cn('flex shrink-0 items-end gap-0.5', className)}>
      {tiers.map((tier, i) => (
        <span
          key={tier}
          style={{ height: `${22 + ((i + 1) / tiers.length) * 78}%`, animationDelay: open ? '200ms' : `${i * 50}ms` }}
          className={cn(
            'flex-1 rounded-[1px]',
            tier === open ? 'bg-sky-600' : passed.has(tier) ? 'bg-primary' : 'bg-foreground/15',
            climb && (open === undefined || tier === open) && 'animate-climb',
          )}
        />
      ))}
    </span>
  );
}
