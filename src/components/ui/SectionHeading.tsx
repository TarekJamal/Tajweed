import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
  align = 'start',
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  align?: 'start' | 'center';
}) {
  return (
    <div
      className={cn(
        'mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'items-center text-center sm:flex-col sm:items-center',
        className,
      )}
    >
      <div className={cn(align === 'center' && 'mx-auto max-w-2xl')}>
        {eyebrow && (
          <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-gold-300/50 bg-gold-100/60 px-3 py-1 text-xs font-bold text-gold-700 dark:border-gold-700/40 dark:bg-gold-900/20 dark:text-gold-300">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden />
            {eyebrow}
          </span>
        )}
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
        {description && <p className="mt-2 max-w-2xl text-sm leading-7 text-content-muted sm:text-base">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
