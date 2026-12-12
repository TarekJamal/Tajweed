'use client';

import { Info, Lightbulb } from 'lucide-react';
import Link from 'next/link';
import type { Hukm } from '@/lib/types';
import { splitHighlight } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { cn, arNumber } from '@/lib/utils';
import { GameIcon } from '@/components/ui/GameIcon';
import { SpeakButton } from '@/components/audio/SpeakButton';

/** بطاقة حكم تجويد كاملة: تعريف، أمثلة ملوّنة، وتطبيق صوتي. */
export function HukmCard({ rule, className }: { rule: Hukm; className?: string }) {
  const parts = splitHighlight(rule.example.text, rule.example.highlight);

  return (
    <article
      className={cn('relative overflow-hidden rounded-3xl border border-line bg-surface-2', className)}
      style={{ borderTopColor: rule.color, borderTopWidth: 3 }}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-10 w-10 place-items-center rounded-xl text-white"
              style={{ backgroundColor: rule.color }}
            >
              <GameIcon name={rule.icon} size={19} />
            </span>
            <div>
              <h3 className="text-base font-extrabold leading-tight">{rule.name}</h3>
              {rule.letters.length > 0 && (
                <p className="mt-0.5 text-[11px] text-content-muted">
                  {arNumber(rule.letters.length)} حرفًا: <span className="quran font-bold">{rule.letters.join(' ')}</span>
                </p>
              )}
            </div>
          </div>
          <SpeakButton text={rule.example.text} label="استمع للمثال" />
        </div>

        <p className="mt-3 text-sm leading-7 text-content-muted">{rule.definition}</p>

        <div
          className="mt-3 rounded-2xl border p-3.5 text-center"
          style={{ backgroundColor: `${rule.color}0D`, borderColor: `${rule.color}30` }}
        >
          <p className="quran text-[1.55rem] font-bold leading-[2.2] sm:text-[1.8rem]">
            {parts.map((part, index) =>
              part.mark ? (
                <mark
                  key={index}
                  className="rounded-lg px-1 py-0.5 text-content"
                  style={{ backgroundColor: `${rule.color}28`, boxShadow: `inset 0 -2px 0 ${rule.color}55` }}
                >
                  {part.text}
                </mark>
              ) : (
                <span key={index}>{part.text}</span>
              ),
            )}
          </p>
          <p className="mt-1 text-[11px] text-content-muted">{rule.example.note}</p>
        </div>

        <details className="group mt-3">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-bold text-emerald-700 marker:hidden dark:text-emerald-300">
            <Info className="h-3.5 w-3.5" aria-hidden />
            كيف تُؤدّى؟
            <span className="text-content-muted transition-transform group-open:rotate-180">⌄</span>
          </summary>
          <p className="mt-2 rounded-xl bg-surface-3/60 p-3 text-xs leading-6 text-content-muted">{rule.how}</p>
        </details>

        <p className="mt-3 flex items-start gap-1.5 rounded-xl border border-gold-300/40 bg-gold-100/40 p-2.5 text-[11px] leading-5 dark:border-gold-700/30 dark:bg-gold-900/15">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600 dark:text-gold-400" aria-hidden />
          {rule.tip}
        </p>
      </div>
    </article>
  );
}

const legend = [
  { id: 'izhar', label: 'إظهار', color: '#2E7D32' },
  { id: 'idgham', label: 'إدغام', color: '#7C5CBF' },
  { id: 'iqlab', label: 'إقلاب', color: '#D9536F' },
  { id: 'ikhfa', label: 'إخفاء', color: '#C9A227' },
  { id: 'madd', label: 'مدود', color: '#2E86AB' },
  { id: 'qalqalah', label: 'قلقلة', color: '#C05621' },
  { id: 'tafkheem', label: 'تفخيم', color: '#A8841F' },
];

/** مجموعات العلامات غير اللونية، مرتبطة بأنماط التسطير في globals.css. */
const patternLegend = [
  { id: 'izhar', label: 'إظهار', rule: 'izhar' },
  { id: 'idgham', label: 'إدغام', rule: 'idgham-ghunna' },
  { id: 'iqlab', label: 'إقلاب', rule: 'iqlab' },
  { id: 'ikhfa', label: 'إخفاء', rule: 'ikhfa' },
  { id: 'madd', label: 'مدود', rule: 'madd-tabeei' },
  { id: 'qalqalah', label: 'قلقلة', rule: 'qalqalah' },
  { id: 'tafkheem', label: 'تفخيم وترقيق', rule: 'tafkheem' },
  { id: 'ghunna', label: 'غنة', rule: 'ghunna' },
];

export function TajweedLegend() {
  const colored = useAppStore((s) => s.settings.showTajweedColors);
  const patterned = useAppStore((s) => s.settings.showTajweedPatterns);

  if (!colored && !patterned) {
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-line bg-surface-2/70 px-3 py-2 text-[10px] font-semibold text-content-muted">
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span>علامات الأحكام مخفية.</span>
        <Link href="/settings" className="font-bold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">
          فعّلها من الإعدادات
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface-2/70 px-3 py-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {colored && (
          <>
            <span className="text-[10px] font-bold text-content-muted">دليل التلوين:</span>
            {legend.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-content-muted"
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                {item.label}
              </span>
            ))}
          </>
        )}
        {patterned && (
          <>
            <span className={cn('text-[10px] font-bold text-content-muted', colored && 'basis-full')}>
              {colored ? 'ودليل العلامات غير اللونية:' : 'دليل العلامات غير اللونية:'}
            </span>
            {patternLegend.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-content-muted"
              >
                <span
                  className="ayah-word--pattern quran text-[11px] leading-none"
                  data-rule={item.rule}
                  aria-hidden
                >
                  ــ
                </span>
                {item.label}
              </span>
            ))}
          </>
        )}
      </div>
      {colored && patterned && (
        <p className="mt-1 text-[9px] text-content-muted">
          الأشكال تحت الكلمة تبقى واضحة حتى لو تعذّر تمييز الألوان.
        </p>
      )}
    </div>
  );
}
