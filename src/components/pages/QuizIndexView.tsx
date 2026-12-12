'use client';

import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Clock, ListChecks, RotateCcw, Target, Trophy, XCircle } from 'lucide-react';
import { getLevel, quizzes, QUIZ_ATTEMPT_SIZE } from '@/lib/data';
import { useDerivedProgress } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { arNumber, cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { StatCard } from '@/components/ui/StatCard';
import { GameIcon } from '@/components/ui/GameIcon';
import { FadeIn } from '@/components/ui/AnimationWrapper';

export function QuizIndexView() {
  const hydrated = useHydrated();
  const progress = useDerivedProgress();
  const passedCount = quizzes.filter((quiz) => (progress.quizzes[quiz.levelId]?.best ?? 0) >= quiz.passScore).length;
  const totalQuestions = quizzes.reduce((sum, quiz) => sum + quiz.questions.length, 0);
  const attempts = Object.values(progress.quizzes).reduce((sum, item) => sum + (item?.attempts ?? 0), 0);
  const bestAverage = Math.round(
    quizzes.reduce((sum, quiz) => sum + (progress.quizzes[quiz.levelId]?.best ?? 0), 0) / Math.max(1, quizzes.length),
  );
  const percent = Math.round((passedCount / Math.max(1, quizzes.length)) * 100);

  return (
    <div>
      <PageHeader
        eyebrow="الاختبارات"
        title="اختبر فهمك وثبّت معرفتك"
        description="خمسة اختبارات تغطي مستويات المسار. الأسئلة والخيارات تُعاد ترتيبها في كل محاولة، مع تصحيح فوري وشرح لكل إجابة."
        icon="target"
        color="#D9536F"
        action={
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3">
            <ProgressRing value={hydrated ? percent : 0} size={58} stroke={6} color="#D9536F" label="الاختبارات المجتازة">
              <span className="text-[10px] font-extrabold">{hydrated ? `${arNumber(percent)}٪` : '—'}</span>
            </ProgressRing>
            <div className="text-xs">
              <p className="font-bold">الاختبارات المجتازة</p>
              <p className="text-content-muted">{hydrated ? `${arNumber(passedCount)} من ${arNumber(quizzes.length)}` : '—'}</p>
            </div>
          </div>
        }
      />

      <section className="mb-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4" aria-label="إحصاءات الاختبارات">
        <StatCard icon={<ListChecks className="h-5 w-5" aria-hidden />} label="إجمالي الأسئلة" value={arNumber(totalQuestions)} hint="متنوعة الأنواع" color="#D9536F" />
        <StatCard icon={<Target className="h-5 w-5" aria-hidden />} label="متوسط الأفضل" value={hydrated ? `${arNumber(bestAverage)}٪` : '—'} hint="أفضل نتيجة لكل اختبار" color="#0B6E4F" />
        <StatCard icon={<RotateCcw className="h-5 w-5" aria-hidden />} label="محاولاتك" value={hydrated ? arNumber(attempts) : '—'} hint="ابدأ محاولة جديدة متى شئت" color="#2E86AB" />
        <StatCard icon={<Trophy className="h-5 w-5" aria-hidden />} label="درجة الاجتياز" value="٧٠٪" hint="لكل اختبار مستوى" color="#C9A227" />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {quizzes.map((quiz, index) => {
          const level = getLevel(quiz.levelId);
          const stored = progress.quizzes[quiz.levelId];
          const best = stored?.best ?? 0;
          const passed = best >= quiz.passScore;
          const types = new Set(quiz.questions.map((question) => question.type));

          return (
            <FadeIn key={quiz.id} delay={Math.min(index * 0.06, 0.3)}>
              <article className="group relative h-full overflow-hidden rounded-3xl border border-line bg-surface-2 p-4 transition-all hover:-translate-y-0.5 hover:shadow-float sm:p-5">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-[0.08]"
                  style={{ background: `linear-gradient(180deg, ${level?.color ?? '#0B6E4F'}, transparent)` }}
                  aria-hidden
                />
                <div className="relative flex items-start gap-3">
                  <span
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-soft"
                    style={{ background: `linear-gradient(135deg, ${level?.color ?? '#0B6E4F'}, ${level?.color ?? '#0B6E4F'}aa)` }}
                  >
                    <GameIcon name={level?.icon ?? 'target'} size={23} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold leading-tight">{quiz.title}</h2>
                      {passed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" aria-hidden /> مجتاز
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-content-muted">
                          <XCircle className="h-3 w-3" aria-hidden /> لم يُجتز
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-content-muted">{quiz.description}</p>
                  </div>
                </div>

                <div className="relative mt-3 grid grid-cols-3 gap-1.5">
                  <MiniTile label="بنك الأسئلة" value={arNumber(quiz.questions.length)} />
                  <MiniTile label="الاجتياز" value={`${arNumber(quiz.passScore)}٪`} />
                  <MiniTile label="أفضل نتيجة" value={hydrated ? `${arNumber(best)}٪` : '—'} highlight={passed} />
                </div>

                <p className="relative mt-2 text-[10px] text-content-muted">
                  كل محاولة: {arNumber(Math.min(QUIZ_ATTEMPT_SIZE, quiz.questions.length))} أسئلة عشوائية من البنك.
                </p>

                <div className="relative mt-3">
                  <div className="flex items-center justify-between text-[10px] text-content-muted">
                    <span>تقدمك نحو الاجتياز</span>
                    <span>{hydrated ? `${arNumber(best)} من ${arNumber(quiz.passScore)}` : '—'}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3">
                    <div
                      className={cn('h-full rounded-full transition-all duration-700', passed ? 'bg-emerald-500' : 'bg-gradient-to-l from-gold-500 to-gold-300')}
                      style={{ width: `${Math.min(100, (best / quiz.passScore) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="relative mt-2.5 flex flex-wrap items-center gap-1.5">
                  {[
                    ['mcq', 'اختيار'],
                    ['truefalse', 'صح/خطأ'],
                    ['listen', 'استماع'],
                    ['match', 'مطابقة'],
                    ['order', 'ترتيب'],
                  ]
                    .filter(([type]) => types.has(type as never))
                    .map(([type, label]) => (
                      <span key={type} className="rounded-full border border-line bg-surface px-2 py-0.5 text-[9px] font-semibold text-content-muted">
                        {label}
                      </span>
                    ))}
                  {hydrated && stored && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface-3 px-2 py-0.5 text-[9px] font-semibold text-content-muted">
                      <Clock className="h-2.5 w-2.5" aria-hidden /> {arNumber(stored.attempts)} محاولات
                    </span>
                  )}
                </div>

                <div className="relative mt-3 flex items-center justify-between gap-2">
                  <Link
                    href={`/levels/${quiz.levelId}`}
                    className="text-[10px] font-bold text-content-muted hover:text-content"
                  >
                    {level?.title}
                  </Link>
                  <Link
                    href={`/quiz/${quiz.levelId}`}
                    className={cn(
                      'btn-press inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[11px] font-extrabold transition-colors',
                      passed
                        ? 'border border-emerald-500/30 bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600/15 dark:text-emerald-300'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700',
                    )}
                  >
                    {passed ? 'حسّن نتيجتك' : best ? 'أكمل المحاولة' : 'ابدأ الاختبار'}
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              </article>
            </FadeIn>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-300/40 bg-gold-100/50 p-4 dark:border-gold-700/30 dark:bg-gold-900/15">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-gold-600 dark:text-gold-400" aria-hidden />
          <div>
            <p className="text-xs font-extrabold">هل أتممت مستوى؟</p>
            <p className="text-[11px] text-content-muted">احصل على شهادة إتمام قابلة للتحميل والمشاركة.</p>
          </div>
        </div>
        <Link
          href="/certificate"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gold-500 px-3 text-[11px] font-extrabold text-night-900 hover:bg-gold-400"
        >
          الشهادة <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

function MiniTile({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn('rounded-xl border p-2 text-center', highlight ? 'border-emerald-500/30 bg-emerald-600/[0.07]' : 'border-line bg-surface')}>
      <p className="text-[9px] text-content-muted">{label}</p>
      <p className={cn('mt-0.5 text-xs font-extrabold', highlight && 'text-emerald-700 dark:text-emerald-300')}>{value}</p>
    </div>
  );
}
