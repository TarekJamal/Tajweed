'use client';

import Link from 'next/link';
import { ArrowLeft, Headphones, Info, MapPin, Search, Shapes, Sparkles, Target } from 'lucide-react';
import { letters, makhrajGroups, makhrajPoints } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { arNumber, cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { StatCard } from '@/components/ui/StatCard';
import { LettersGrid } from '@/components/letters/LettersGrid';
import { FadeIn } from '@/components/ui/AnimationWrapper';

export function LettersView() {
  const hydrated = useHydrated();
  const explored = useAppStore((s) => s.exploredLetters);
  const percent = Math.round((explored.length / Math.max(1, letters.length)) * 100);

  return (
    <div>
      <PageHeader
        eyebrow="المستوى الأول"
        title="الحروف الهجائية"
        description="ثمانية وعشرون حرفًا: اضغط على أي حرف لتسمع اسمه وصوته، وتتعرف على أشكاله في أول الكلمة ووسطها وآخرها، وحركاته وصفاته."
        icon="letters"
        color="#0B6E4F"
        action={
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3">
            <ProgressRing value={hydrated ? percent : 0} size={58} stroke={6} color="#0B6E4F" label="الحروف المستكشفة">
              <span className="text-[10px] font-extrabold">{hydrated ? `${arNumber(percent)}٪` : '—'}</span>
            </ProgressRing>
            <div className="text-xs">
              <p className="font-bold">الحروف المستكشفة</p>
              <p className="text-content-muted">{hydrated ? `${arNumber(explored.length)} من ${arNumber(letters.length)}` : '—'}</p>
            </div>
          </div>
        }
      />

      <section className="mb-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4" aria-label="إحصاءات الحروف">
        <StatCard icon={<Shapes className="h-5 w-5" aria-hidden />} label="الحروف" value={arNumber(letters.length)} hint="من الهمزة إلى الياء" color="#0B6E4F" />
        <StatCard icon={<MapPin className="h-5 w-5" aria-hidden />} label="المخارج العامة" value={arNumber(makhrajGroups.length)} hint={`${arNumber(makhrajPoints.length)} مخرجًا تفصيليًا`} color="#2E86AB" />
        <StatCard icon={<Search className="h-5 w-5" aria-hidden />} label="مستكشف" value={hydrated ? arNumber(explored.length) : '—'} hint="حرفًا فتحت تفاصيله" color="#C9A227" />
        <StatCard icon={<Target className="h-5 w-5" aria-hidden />} label="اختبار الحروف" value={`${arNumber(10)} أسئلة`} hint="عشوائي في كل مرة" color="#D9536F" />
      </section>

      <section aria-label="مجموعات المخارج" className="mb-7">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {makhrajGroups.map((group) => {
            const count = letters.filter((letter) => {
              const point = makhrajPoints.find((p) => p.id === letter.makhrajId);
              return point?.group === group.id;
            }).length;
            // لون الذهب الأصلي فاتح على الخلفية الفاتحة، لذا نستخدم درجة أغمق للنص.
            const isGold = group.color.toUpperCase() === '#C9A227';
            return (
              <Link
                key={group.id}
                href={`/articulation?group=${group.id}`}
                className="group rounded-2xl border border-line bg-surface-2 p-3 transition-all hover:-translate-y-0.5 hover:shadow-soft"
                style={{ borderTopColor: group.color, borderTopWidth: 3 }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold">{group.name}</span>
                  <span className="text-[10px] font-bold text-content-muted">{arNumber(count)} حروف</span>
                </div>
                <p
                  className={cn(
                    'quran mt-1.5 truncate text-xl font-bold',
                    isGold && 'text-[#8A6D12] dark:text-gold-300',
                  )}
                  style={isGold ? undefined : { color: group.color }}
                >
                  {group.letters.join(' ')}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <FadeIn>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold">اختر حرفًا واستكشفه</h2>
            <p className="text-xs text-content-muted">استمع، شاهد الأشكال والحركات والصفات، ثم انتقل للحرف التالي.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/articulation"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 text-[11px] font-bold text-content-muted hover:text-content"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden /> خريطة المخارج
            </Link>
            <Link
              href="/quiz/letters"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-[11px] font-bold text-white hover:bg-emerald-700"
            >
              <Target className="h-3.5 w-3.5" aria-hidden /> اختبر الحروف
            </Link>
          </div>
        </div>

        <LettersGrid />
      </FadeIn>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-gold-300/40 bg-gold-100/50 p-4 dark:border-gold-700/30 dark:bg-gold-900/15">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-gold-700 dark:text-gold-300">
            <Headphones className="h-4 w-4" aria-hidden /> كيف تستمع؟
          </p>
          <p className="mt-1.5 text-[11px] leading-6 text-content-muted">
            زر «اسم الحرف» ينطق اسمه، وزر «صوت الحرف» ينطق الحرف بالحركة. إذا وُجدت تسجيلات مضمّنة في
            <span className="mx-1 rounded bg-surface-3 px-1 font-mono text-[10px]" dir="ltr">public/audio/letters</span>
            فستُستخدم تلقائيًا؛ وإلا يعتمد التطبيق على محرك النطق العربي في جهازك.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface-2 p-4">
          <p className="flex items-center gap-1.5 text-xs font-extrabold">
            <Info className="h-4 w-4 text-emerald-500" aria-hidden /> ملاحظة تعليمية
          </p>
          <p className="mt-1.5 text-[11px] leading-6 text-content-muted">
            الألف (ا) حرف مدّ لا يُبتدأ به، ولهذا تبدأ القائمة بالهمزة (ء). أما الألف فتظهر في دروس المدود والجوف.
            <span className="mx-1 inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3 w-3" aria-hidden /> معلومة
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface-2 p-4">
        <p className="text-xs font-semibold">أتقنت الحروف؟ انتقل إلى خريطة المخارج التفاعلية.</p>
        <Link
          href="/articulation"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-[11px] font-bold text-white hover:bg-emerald-700"
        >
          المخارج <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
