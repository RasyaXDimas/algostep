import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CircleXIcon, InfoIcon } from 'lucide-react';
import { renderMessage } from '@/components/stage';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface Feedback {
  text: string;
  /** false = information (e.g. "also right, but use the other way"), not a mistake. */
  error: boolean;
}

export interface ContextualDeckProps {
  options: string[];
  /** Changes with every new question. */
  questionKey: string | number;
  wrongPicks: string[];
  /** Set once the answer is revealed. */
  revealed?: string;
  feedback: Feedback | null;
  /** Right pick: return the function that moves on; it runs after the green flash. Otherwise return null. */
  onPick: (option: string) => (() => void) | null;
}

const FLASH_MS = 200;

/** The answer buttons for one question; the question itself is above the code (StageLayout). */
export function ContextualDeck({ options, questionKey, wrongPicks, revealed, feedback, onPick }: ContextualDeckProps) {
  const [flash, setFlash] = useState<string | null>(null);
  const [rightCount, setRightCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const refocus = useRef(false);

  const struck = (option: string) => wrongPicks.includes(option) || (revealed !== undefined && option !== revealed);

  const pick = (option: string) => {
    if (flash !== null || struck(option)) return;
    const hadFocus = ref.current?.contains(document.activeElement) ?? false;
    const commit = onPick(option);
    if (!commit) return;
    setFlash(option);
    setRightCount((n) => n + 1);
    timer.current = setTimeout(() => {
      refocus.current = hadFocus;
      setFlash(null);
      commit();
    }, FLASH_MS);
  };

  useEffect(() => {
    if (refocus.current) ref.current?.querySelector('button')?.focus();
    refocus.current = false;
    // A question that changes under a running flash (undo, unmount) drops that pick.
    return () => {
      clearTimeout(timer.current);
      setFlash(null);
    };
  }, [questionKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key)) return;
      if ((e.target as Element).closest?.('input, textarea, select, [role="dialog"], [contenteditable]:not([contenteditable="false"])')) return;
      const option = options[Number(e.key) - 1];
      if (option === undefined) return;
      e.preventDefault();
      pick(option);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const longest = Math.max(...options.map((o) => o.length));
  // Desktops have a 48rem column: one row when every option fits a quarter of it, so the code keeps its height.
  const columns =
    longest > 18
      ? 'grid-cols-1 short:grid-cols-2 lg:grid-cols-2'
      : longest <= 7 && options.length === 3
        ? 'grid-cols-3'
        : cn('grid-cols-2', longest <= 16 && (options.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'));
  const Icon = feedback?.error ? CircleXIcon : InfoIcon;

  return (
    <div ref={ref} className="flex flex-col gap-2">
      <div className={cn('grid gap-2', columns)}>
        {options.map((option, i) => {
          const off = struck(option);
          return (
            <Button
              key={`${questionKey} ${option}`}
              variant="outline"
              aria-disabled={off || undefined}
              onClick={() => pick(option)}
              className={cn(
                'relative h-auto min-h-12 min-w-0 flex-col gap-0.5 border-b-4 px-5 py-1.5 font-mono text-sm whitespace-normal wrap-anywhere',
                off ? 'cursor-default border-dashed text-muted-foreground line-through opacity-60' : 'active:border-b-2',
                wrongPicks.includes(option) && 'animate-shake',
                option === revealed && 'border-green-600 py-0 dark:border-green-500',
                option === flash && 'border-green-600! bg-green-600! text-white!',
              )}
            >
              <span aria-hidden className="absolute top-1 left-1.5 hidden font-sans text-[0.65rem] text-muted-foreground pointer-fine:inline">
                {i + 1}
              </span>
              {option}
              {option === revealed && (
                <span className="flex items-center gap-1 font-sans text-xs whitespace-nowrap text-green-700 dark:text-green-400">
                  <CheckIcon aria-hidden className="size-3" /> Jawaban
                </span>
              )}
            </Button>
          );
        })}
      </div>

      {/* Below the buttons and with its space reserved where the code is above them, so the buttons stay where they are. */}
      <div className="min-h-12 side:min-h-0">
        {feedback && (
          <p key={`${wrongPicks.length} ${feedback.text}`} role={feedback.error ? 'alert' : 'status'} className="flex gap-2 text-sm">
            <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', feedback.error ? 'text-destructive' : 'text-muted-foreground')} />
            <span className="min-w-0">{renderMessage(feedback.text)}</span>
          </p>
        )}
      </div>

      <p aria-live="polite" className="sr-only">
        {rightCount > 0 && <span key={rightCount}>Benar</span>}
      </p>
    </div>
  );
}
