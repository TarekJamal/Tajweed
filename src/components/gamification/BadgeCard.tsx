import { Check, Lock } from 'lucide-react';
import type { Badge } from '@/lib/types';
import { cn } from '@/lib/utils';
import { GameIcon } from '@/components/ui/GameIcon';

const tierStyles: Record<Badge['tier'], string> = {
  bronze: 'from-[#B87333] to-[#8A4F1D] shadow-[0_8px_24px_-10px_rgba(184,115,51,0.7)]',
  silver: 'from-[#B9C0C9] to-[#7E8791] shadow-[0_8px_24px_-10px_rgba(126,135,145,0.7)]',
  gold: 'from-gold-400 to-gold-600 shadow-gold',
  emerald: 'from-emerald-500 to-emerald-800 shadow-soft',
};

const tierNames: Record<Badge['tier'], string> = {
  bronze: 'برونزية',
  silver: 'فضية',
  gold: 'ذهبية',
  emerald: 'زمردية',
};

export function BadgeCard({
  badge,
  earned,
  showHint = false,
  compact = false,
}: {
  badge: Badge;
  earned: boolean;
  showHint?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'relative flex items-center gap-3 rounded-3xl border p-4 transition-all duration-300',
        earned
          ? 'border-gold-300/50 bg-gradient-to-br from-gold-50/80 to-surface-2 dark:border-gold-700/30 dark:from-gold-900/15'
          : 'border-line bg-surface-2/60 opacity-80',
      )}
    >
      <div
        className={cn(
          'relative grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white',
          earned ? tierStyles[badge.tier] : 'from-night-300 to-night-400 grayscale dark:from-night-500 dark:to-night-600',
          compact ? 'h-11 w-11' : 'h-14 w-14',
        )}
      >
        {earned ? <GameIcon name={badge.icon} size={compact ? 20 : 26} /> : <Lock size={compact ? 16 : 19} aria-hidden />}
        {earned && !compact && (
          <span className="absolute -bottom-1 -left-1 grid h-5 w-5 place-items-center rounded-full border-2 border-surface-2 bg-emerald-600 text-white">
            <Check size={11} strokeWidth={3} aria-hidden />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={cn('truncate font-bold', compact ? 'text-sm' : 'text-[0.95rem]')}>{badge.name}</p>
          <span className="shrink-0 rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-content-muted">
            {tierNames[badge.tier]}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-content-muted">
          {earned ? badge.description : showHint ? badge.hint : 'لم تُفتح بعد'}
        </p>
      </div>
    </div>
  );
}
