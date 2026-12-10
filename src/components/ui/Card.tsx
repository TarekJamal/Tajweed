import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'gradient' | 'outline' | 'gold';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
  children: ReactNode;
}

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

const variants = {
  default: 'card-surface',
  glass: 'glass shadow-soft',
  gradient: 'bg-gradient-to-br from-emerald-700 via-emerald-800 to-night-900 text-white border border-white/10',
  outline: 'border border-line bg-transparent',
  gold: 'bg-gradient-to-br from-gold-50 to-ivory-200 text-night-900 border border-gold-200/70 dark:from-gold-900/30 dark:to-night-800 dark:text-ivory-100 dark:border-gold-700/30',
};

export function Card({
  className,
  variant = 'default',
  padding = 'md',
  hover = false,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-3xl',
        variants[variant],
        paddings[padding],
        hover && 'transition-all duration-300 hover:-translate-y-1 hover:shadow-float',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn('text-lg font-bold tracking-tight', className)}>{children}</h3>;
}

export function CardDescription({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-sm leading-6 text-content-muted', className)}>{children}</p>;
}
