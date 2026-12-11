'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState, type CSSProperties } from 'react';
import { ArrowLeft, Info, MapPin, Sparkles, Target, Trophy } from 'lucide-react';
import { makhrajGroups, makhrajPoints } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { arNumber, cn, readableInk } from '@/lib/utils';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { StatCard } from '@/components/ui/StatCard';
import { ArticulationMap, getGroupColor } from '@/components/articulation/ArticulationMap';
import { MakhrajChallenge } from '@/components/articulation/MakhrajChallenge';
import { FadeIn } from '@/components/ui/AnimationWrapper';
import { SpeakButton } from '@/components/audio/SpeakButton';

type View = 'map' | 'challenge';

export function ArticulationView() {
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const explored = useAppStore((s) => s.exploredMakharij);
  const [view, setView] = useState<View>(searchParams.get('challenge') === '1' ? 'challenge' : 'map');

  const pointParam = searchParams.get('point');
  const groupParam = searchParams.get('group');
  const activeGroup = makhrajGroups.find((group) => group.id === groupParam);
  const allowedPointIds = useMemo(
    () => (activeGroup ? makhrajPoints.filter((point) => point.group === activeGroup.id).map((point) => point.id) : undefined),
    [activeGroup],
  );

  const percent = Math.round((explored.length / Math.max(1, makhrajPoints.length)) * 100);

  return (
    <div>
      <PageHeader
        eyebrow="المستوى الثاني"
        title="مخارج الحروف"
        description="خريطة تفاعلية للجهاز النطقي: سبعة عشر مخرجًا موزعة على خمسة مخارج عامة. اضغط على أي نقطة مضيئة لتتعرف على المخرج وحروفه، واستمع لكل حرف."
        icon="map"
        color="#2E86AB"
        action={
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3">
            <ProgressRing value={hydrated ? percent : 0} size={58} stroke={6} color="#2E86AB" label="المخارج المستكشفة">
              <span className="text-[10px] font-extrabold">{hydrated ? `${arNumber(percent)}٪` : '—'}</span>
            </ProgressRing>
            <div className="text-xs">
              <p className="font-bold">المخارج المستكشفة</p>
              <p className="text-content-muted">
                {hydrated ? `${arNumber(explored.length)} من ${arNumber(makhrajPoints.length)}` : '—'}
              </p>
            </div>
          </div>
        }
      />

      <section className="mb-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4" aria-label="إحصاءات المخارج">
        <StatCard icon={<MapPin className="h-5 w-5" aria-hidden />} label="المخارج التفصيلية" value={arNumber(makhrajPoints.length)} hint="موزعة على خمس مجموعات" color="#2E86AB" />
        <StatCard icon={<Sparkles className="h-5 w-5" aria-hidden />} label="المجموعات" value={arNumber(makhrajGroups.length)} hint="جوف، حلق، لسان، شفتان، خيشوم" color="#0B6E4F" />
        <StatCard icon={<Trophy className="h-5 w-5" aria-hidden />} label="تحدي المخارج" value={`${arNumber(8)} أسئلة`} hint="نقاط خبرة لكل إجابة" color="#C9A227" />
        <StatCard icon={<Target className="h-5 w-5" aria-hidden />} label="اختبار المستوى" value={`${arNumber(10)} أسئلة`} hint="اجتز ٧٠٪" color="#D9536F" />
      </section>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="طريقة دراسة المخارج" className="inline-flex items-center gap-1 rounded-2xl border border-line bg-surface-3/70 p-1">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'map'}
            onClick={() => setView('map')}
            className={cn(
              'btn-press inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors',
              view === 'map' ? 'bg-surface-2 text-emerald-700 shadow-sm dark:text-emerald-300' : 'text-content-muted hover:text-content',
            )}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden /> الخريطة التفاعلية
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'challenge'}
            onClick={() => setView('challenge')}
            className={cn(
              'btn-press inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors',
              view === 'challenge' ? 'bg-surface-2 text-emerald-700 shadow-sm dark:text-emerald-300' : 'text-content-muted hover:text-content',
            )}
          >
            <Trophy className="h-3.5 w-3.5" aria-hidden /> التحدي
          </button>
        </div>
        {activeGroup && view === 'map' && (
          <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold" style={{ borderColor: `${activeGroup.color}50`, color: activeGroup.color, backgroundColor: `${activeGroup.color}10` }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: activeGroup.color }} />
            {activeGroup.name}
          </span>
        )}
        <span className="mr-auto hidden items-center gap-1 text-[11px] text-content-muted sm:flex">
          <Info className="h-3.5 w-3.5 text-gold-500" aria-hidden />
          كل حرف له مخرج واحد، وبعض المخارج تشترك في أكثر من حرف.
        </span>
      </div>

      {view === 'map' ? (
        <FadeIn>
          <ArticulationMap initialPointId={pointParam} allowedPointIds={allowedPointIds} />
        </FadeIn>
      ) : (
        <FadeIn>
          <MakhrajChallenge onExit={() => setView('map')} />
        </FadeIn>
      )}

      <section className="mt-7">
        <h2 className="mb-3 text-lg font-extrabold">المجموعات الخمس</h2>
        <div className="space-y-2">
          {makhrajGroups.map((group) => {
            const points = makhrajPoints.filter((point) => point.group === group.id);
            return (
              <div key={group.id} className="rounded-2xl border border-line bg-surface-2 p-3.5" style={{ borderRightColor: group.color, borderRightWidth: 4 }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: getGroupColor(group.id) }} aria-hidden />
                    <h3 className="text-sm font-extrabold">{group.name}</h3>
                    <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-content-muted">
                      {arNumber(points.length)} مخارج • {arNumber(group.letters.length)} حروف
                    </span>
                  </div>
                  <SpeakButton text={group.letters.join(' ')} label="استمع للحروف" size="sm" variant="ghost" />
                </div>
                <p className="mt-1 text-[11px] leading-5 text-content-muted">{group.description}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {points.map((point) => (
                    <button
                      key={point.id}
                      type="button"
                      onClick={() => {
                        setView('map');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[10px] font-bold text-content-muted transition-colors hover:border-emerald-500/40 hover:text-content"
                      aria-label={`${point.name}: ${point.letters.join(' ')}`}
                    >
                      {point.shortName}
                      <span
                        className="quran text-xs font-bold [color:var(--makhraj-ink)] dark:[color:var(--makhraj-ink-dark)]"
                        style={
                          {
                            '--makhraj-ink': readableInk(group.color),
                            '--makhraj-ink-dark': group.color,
                          } as CSSProperties
                        }
                      >
                        {point.letters.join(' ')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface-2 p-4">
        <p className="text-xs font-semibold">اختبر معرفتك بالمخارج في اختبار المستوى الرسمي.</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView('challenge')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-[11px] font-bold text-content-muted hover:text-content"
          >
            <Trophy className="h-3.5 w-3.5" aria-hidden /> تحدي سريع
          </button>
          <Link
            href="/quiz/makharij"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-[11px] font-bold text-white hover:bg-emerald-700"
          >
            اختبار المخارج <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  );
}
