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
  open?: TierKey;
  className?: string;
}

/** One segment per stage. Decoration only: whoever uses it says the same in text. */
export function StageProgress({ attempts, lessonId, open, className }: StageProgressProps) {
  const passed = passedTiers(attempts, lessonId);
  return (
    <span aria-hidden className={cn('flex h-1 gap-1', className)}>
      {stageGroups(lessonId).map((group) => (
        <span key={group.label} className="flex gap-px" style={{ flex: group.tiers.length }}>
          {group.tiers.map((tier) => (
            <span key={tier} className={cn('flex-1', tier === open ? 'bg-sky-500' : passed.has(tier) ? 'bg-foreground' : 'bg-border')} />
          ))}
        </span>
      ))}
    </span>
  );
}
