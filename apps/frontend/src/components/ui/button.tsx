import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary:
    'bg-brand text-white shadow-sm hover:bg-brand-deep hover:-translate-y-px hover:shadow-md focus-visible:ring-brand/50',
  secondary: 'bg-surface-strong text-ink hover:bg-surface-strong/80 focus-visible:ring-brand/40',
  outline:
    'border border-ink/15 bg-white/60 text-ink backdrop-blur hover:border-brand hover:text-brand-deep focus-visible:ring-brand/40',
  ghost: 'text-ink hover:bg-surface-strong/70 focus-visible:ring-brand/40',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 shadow-sm focus-visible:ring-rose-300',
  gold: 'bg-gold text-brand-ink shadow-sm hover:bg-gold-deep hover:-translate-y-px hover:shadow-md focus-visible:ring-gold/50',
};

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-sm rounded-md',
  md: 'h-10 px-4 text-sm rounded-lg',
  lg: 'h-12 px-6 text-base rounded-xl',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', size = 'md', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
});
