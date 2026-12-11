import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function StatCard({
  icon,
  label,
  value,
  hint,
  color,
  className,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
  color?: string;
  className?: string;
}) {
  return (
    <div className={cn('card-surface flex items-center gap-3 rounded-3xl p-4', className)}>
      <div
        className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl"
        style={{ backgroundColor: `${color ?? '#0B6E4F'}18`, color: color ?? '#0B6E4F' }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-content-muted">{label}</p>
        <div className="text-xl font-extrabold leading-tight">{value}</div>
        {hint && <p className="mt-0.5 truncate text-[11px] text-content-muted">{hint}</p>}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-surface-2/50 px-6 py-12 text-center">
      {icon && <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-surface-3 text-content-muted">{icon}</div>}
      <p className="font-bold">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm leading-6 text-content-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
