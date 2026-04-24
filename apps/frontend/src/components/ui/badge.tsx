import { cn } from '@/lib/utils';

type Tono = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'gold';

const tonos: Record<Tono, string> = {
  neutral: 'bg-surface-strong text-ink-soft',
  success: 'bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-600/20',
  warning: 'bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-600/20',
  danger: 'bg-rose-100 text-rose-800 ring-1 ring-inset ring-rose-600/20',
  info: 'bg-brand/10 text-brand-deep ring-1 ring-inset ring-brand/20',
  gold: 'bg-gold/15 text-gold-deep ring-1 ring-inset ring-gold/30',
};

export function Badge({
  className,
  tono = 'neutral',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tono?: Tono }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        tonos[tono],
        className,
      )}
      {...props}
    />
  );
}
