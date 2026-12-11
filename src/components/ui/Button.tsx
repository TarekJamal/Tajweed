'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'gold' | 'outline' | 'ghost' | 'soft' | 'danger' | 'dark';
type Size = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  iconEnd?: ReactNode;
  fullWidth?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    'bg-gradient-to-l from-emerald-700 to-emerald-600 text-white shadow-soft hover:from-emerald-800 hover:to-emerald-700',
  gold: 'bg-gradient-to-l from-gold-600 to-gold-400 text-night-900 shadow-gold hover:from-gold-500 hover:to-gold-300',
  outline: 'border border-line bg-transparent text-content hover:bg-surface-3',
  ghost: 'bg-transparent text-content-muted hover:bg-surface-3 hover:text-content',
  soft: 'bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600/15 dark:text-emerald-300',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-soft',
  dark: 'bg-night-800 text-ivory-100 hover:bg-night-700 dark:bg-ivory-100 dark:text-night-900 dark:hover:bg-white',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-[0.95rem] gap-2 rounded-2xl',
  lg: 'h-14 px-7 text-base gap-2.5 rounded-2xl',
  icon: 'h-11 w-11 rounded-2xl justify-center',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant = 'primary',
    size = 'md',
    loading = false,
    icon,
    iconEnd,
    fullWidth,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'btn-press inline-flex select-none items-center justify-center font-semibold',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : icon}
      {children}
      {!loading && iconEnd}
    </button>
  );
});

export const IconButton = forwardRef<HTMLButtonElement, ButtonProps & { label: string }>(
  function IconButton({ label, className, size = 'icon', variant = 'ghost', ...props }, ref) {
    return (
      <Button
        ref={ref}
        size={size}
        variant={variant}
        aria-label={label}
        title={label}
        className={cn('rounded-2xl', className)}
        {...props}
      />
    );
  },
);
