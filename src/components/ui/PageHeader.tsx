import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GameIcon } from './GameIcon';

/** ترويسة صفحة موحّدة مع رابط رجوع ووصف وإجراء اختياري. */
export function PageHeader({
  eyebrow,
  title,
  description,
  icon,
  color = '#0B6E4F',
  action,
  backHref,
  backLabel = 'رجوع',
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: string;
  color?: string;
  action?: ReactNode;
  backHref?: string;
  backLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn('mb-6 sm:mb-8', className)}>
      {backHref && (
        <Link
          href={backHref}
          className="mb-3 inline-flex items-center gap-1 rounded-lg text-xs font-bold text-content-muted transition-colors hover:text-content"
        >
          <ChevronRight className="h-4 w-4" aria-hidden />
          {backLabel}
        </Link>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-gold-300/50 bg-gold-100/60 px-3 py-1 text-[11px] font-bold text-gold-700 dark:border-gold-700/40 dark:bg-gold-900/20 dark:text-gold-300">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden />
              {eyebrow}
            </span>
          )}
          <div className="flex items-center gap-3">
            {icon && (
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white shadow-soft"
                style={{ background: `linear-gradient(135deg, ${color}, ${color}bb)` }}
              >
                <GameIcon name={icon} size={21} />
              </span>
            )}
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
              {description && (
                <p className="mt-1.5 max-w-2xl text-sm leading-7 text-content-muted">{description}</p>
              )}
            </div>
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
