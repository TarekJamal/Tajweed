'use client';

import Link from 'next/link';
import { ArrowLeft, BookOpen, Clock, GraduationCap, Sparkles, Target, Trophy } from 'lucide-react';
import { lessons, levels, quizzes } from '@/lib/data';
import { useDerivedProgress } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { arNumber, cn, formatMinutes } from '@/lib/utils';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { StatCard } from '@/components/ui/StatCard';
import { LevelCard } from '@/components/levels/LevelCard';
import { FadeIn } from '@/components/ui/AnimationWrapper';
import { GameIcon } from '@/components/ui/GameIcon';

const totalMinutes = levels.reduce((sum, level) => sum + level.duration, 0);

export function LevelsView() {
  const hydrated = useHydrated();
  const progress = useDerivedProgress();
  const overall = Math.round(
    progress.levelProgress.reduce((sum, item) => sum + item.percent, 0) / Math.max(1, progress.levelProgress.length),
  );

  return (
    <div>
      <PageHeader
        eyebrow="المسار التعليمي"
        title="رحلتك إلى الإتقان"
        description="خمسة مستويات متتابعة تأخذك من معرفة الحروف إلى التطبيق الواعي لأحكام التلاوة. أكمل دروس المستوى واجتز اختباره لتفتح شهادته."
        icon="route"
        color="#0B6E4F"
        action={
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3">
            <ProgressRing value={hydrated ? overall : 0} size={58} stroke={6} color="#0B6E4F" label="تقدم المسار">
              <span className="text-[10px] font-extrabold">{hydrated ? `${arNumber(overall)}٪` : '—'}</span>
            </ProgressRing>
            <div className="text-xs">
              <p className="font-bold">تقدم المسار</p>
              <p className="text-content-muted">
                {hydrated ? `${arNumber(progress.completedLevels.length)} من ${arNumber(levels.length)} مستويات مكتملة` : '—'}
              </p>
            </div>
          </div>
        }
      />

      <section className="mb-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4" aria-label="إحصاءات المسار">
        <StatCard icon={<GraduationCap className="h-5 w-5" aria-hidden />} label="المستويات" value={arNumber(levels.length)} hint="متدرجة" color="#0B6E4F" />
        <StatCard icon={<BookOpen className="h-5 w-5" aria-hidden />} label="الدروس" value={arNumber(lessons.length)} hint="قصيرة وتفاعلية" color="#2E86AB" />
        <StatCard icon={<Target className="h-5 w-5" aria-hidden />} label="الاختبارات" value={arNumber(quizzes.length)} hint="بشرط اجتياز ٧٠٪" color="#D9536F" />
        <StatCard icon={<Clock className="h-5 w-5" aria-hidden />} label="الوقت المقدر" value={formatMinutes(totalMinutes)} hint="موزع على خمس مراحل" color="#C9A227" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="relative">
          <h2 className="sr-only">المستويات التعليمية</h2>
          <div className="absolute bottom-8 right-[1.4rem] top-8 hidden w-px bg-gradient-to-b from-emerald-500/40 via-gold-400/30 to-transparent sm:block" aria-hidden />
          <div className="space-y-3">
            {progress.levelProgress.map((item, index) => (
              <FadeIn key={item.level.id} delay={Math.min(index * 0.05, 0.25)}>
                <div className="relative sm:pr-12">
                  <span
                    className={cn(
                      'absolute right-0 top-5 hidden h-11 w-11 place-items-center rounded-full border-4 border-surface text-sm font-extrabold text-white shadow-soft sm:grid',
                      item.complete && 'ring-2 ring-gold-400/50',
                    )}
                    style={{ backgroundColor: item.level.color }}
                  >
                    {item.complete ? <GameIcon name="check" size={18} /> : arNumber(item.level.number)}
                  </span>
                  <LevelCard data={item} />
                </div>
              </FadeIn>
            ))}
          </div>
        </div>

        <aside className="space-y-3">
          <div className="card-surface rounded-3xl p-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <Sparkles className="h-4 w-4 text-gold-500" aria-hidden />
              كيف تتعلم؟
            </h2>
            <ol className="mt-3 space-y-3">
              {[
                { title: 'شاهد واستمع', text: 'كل درس يبدأ بشرح موجز وأمثلة صوتية يمكن تكرارها بسرعات مختلفة.' },
                { title: 'طبّق بيدك', text: 'الخرائط التفاعلية والجداول والبطاقات تجعل المفاهيم أقرب للحفظ.' },
                { title: 'اختبر وثبّت', text: 'اختبار عشوائي في كل محاولة مع تصحيح فوري وشرح لكل إجابة.' },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-2.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-600/10 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                    {arNumber(index + 1)}
                  </span>
                  <div>
                    <p className="text-xs font-bold">{step.title}</p>
                    <p className="mt-0.5 text-[11px] leading-5 text-content-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 to-night-900 p-5 text-white shadow-float">
            <span className="pattern-stars absolute inset-0 opacity-20" aria-hidden />
            <div className="relative">
              <Trophy className="h-7 w-7 text-gold-300" aria-hidden />
              <h2 className="mt-2 text-base font-extrabold">شهادة الإتمام</h2>
              <p className="mt-1 text-[11px] leading-5 text-emerald-100/80">
                عند إتمام دروس المستوى واجتياز اختباره، يمكنك تحميل شهادة PNG جاهزة للمشاركة.
              </p>
              <Link
                href="/certificate"
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-gold-400 px-3 text-xs font-extrabold text-night-900 hover:bg-gold-300"
              >
                صفحة الشهادة <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
