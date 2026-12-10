import Link from 'next/link';
import { ArrowLeft, Check, Clock, Lock } from 'lucide-react';
import type { Level } from '@/lib/types';
import { arNumber, cn } from '@/lib/utils';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { GameIcon } from '@/components/ui/GameIcon';
import { AnimatedBar } from '@/components/ui/AnimationWrapper';

export interface LevelCardData {
  level: Level;
  done: number;
  total: number;
  quizBest: number;
  percent: number;
  complete: boolean;
  unlocked?: boolean;
}

/** بطاقة مستوى تعليمي مع حلقة تقدم وروابط الدروس. */
export function LevelCard({
  data,
  compact = false,
  className,
}: {
  data: LevelCardData;
  compact?: boolean;
  className?: string;
}) {
  const { level, done, total, quizBest, percent, complete, unlocked = true } = data;

  return (
    <article
      className={cn(
        'group relative overflow-hidden rounded-3xl border border-line bg-surface-2 p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-float sm:p-5',
        complete && 'border-emerald-500/30',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-[0.08]"
        style={{ background: `linear-gradient(180deg, ${level.color}, transparent)` }}
        aria-hidden
      />
      <div className="relative flex items-start gap-3">
        <span
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-soft"
          style={{ background: `linear-gradient(135deg, ${level.color}, ${level.color}aa)` }}
        >
          <GameIcon name={level.icon} size={23} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wide text-content-muted">
                المستوى {arNumber(level.number)}
              </p>
              <h3 className="mt-0.5 text-lg font-extrabold leading-tight">{level.title}</h3>
              <p className="mt-0.5 line-clamp-1 text-xs text-content-muted">{level.subtitle}</p>
            </div>
            <ProgressRing
              value={percent}
              size={compact ? 48 : 56}
              stroke={5}
              color={level.color}
              className="shrink-0"
              label={`إنجاز ${level.title} ${arNumber(percent)} بالمئة`}
            >
              <span className="text-[10px] font-extrabold tabular-nums">{arNumber(percent)}٪</span>
            </ProgressRing>
          </div>

          {!compact && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {level.skills.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold text-content-muted"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          <div className="mt-3 flex items-center gap-3 text-[11px] font-semibold text-content-muted">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden /> {arNumber(level.duration)} د
            </span>
            <span>
              {arNumber(done)}/{arNumber(total)} دروس
            </span>
            <span className={cn(quizBest >= 70 ? 'text-emerald-600 dark:text-emerald-400' : '')}>
              الاختبار {arNumber(quizBest)}٪
            </span>
            {complete && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600/10 px-1.5 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
                <Check className="h-3 w-3" strokeWidth={3} aria-hidden /> مكتمل
              </span>
            )}
          </div>

          <AnimatedBar value={percent} className="mt-2.5 h-1.5" color="bg-gradient-to-l from-gold-500 to-emerald-500" />

          <div className="mt-3 flex items-center justify-between gap-2">
            <Link
              href={`/levels/${level.id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600/10 px-3 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-600/20 dark:text-emerald-300"
            >
              {complete ? 'مراجعة المستوى' : done ? 'واصل التعلم' : 'ابدأ المستوى'}
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            </Link>
            {!unlocked && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-content-muted">
                <Lock className="h-3 w-3" aria-hidden /> أكمل المستوى السابق
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
