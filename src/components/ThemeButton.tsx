import { MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toggleTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

/** Icon and name follow the .dark class, so the button needs no state. */
export function ThemeButton({ className }: { className?: string }) {
  return (
    <Button type="button" variant="ghost" size="icon" onClick={toggleTheme} className={cn('size-11', className)}>
      <MoonIcon aria-hidden className="size-5 dark:hidden" />
      <SunIcon aria-hidden className="hidden size-5 dark:block" />
      <span className="sr-only">
        <span className="dark:hidden">Ganti ke mode gelap</span>
        <span className="hidden dark:inline">Ganti ke mode terang</span>
      </span>
    </Button>
  );
}
