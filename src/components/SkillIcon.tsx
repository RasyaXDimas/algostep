import { BookOpen, FlaskConical, PencilLine, Replace } from 'lucide-react';
import type { SkillKey } from '@/types/curriculum';

const ICONS = { read: BookOpen, write: PencilLine, test: FlaskConical, change: Replace };

export const SkillIcon = ({ skill, className }: { skill: SkillKey; className?: string }) => {
  const Icon = ICONS[skill];
  return <Icon aria-hidden className={className} />;
};
