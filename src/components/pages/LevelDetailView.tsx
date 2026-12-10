'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, Lock, Sparkles, Star, Target, Trophy } from 'lucide-react';
import type { LevelId } from '@/lib/types';
import { getLessonsOfLevel, getLevel, getQuizOfLevel, levels } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { arNumber, cn, formatMinutes } from '@/lib/utils';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { AnimatedBar, FadeIn } from '@/components/ui/AnimationWrapper';
import { GameIcon } from '@/components/ui/GameIcon';

export function LevelDetailView({ levelId }: { levelId: LevelId }) {
  const level = getLevel(levelId);
  const hydrated = useHydrated();
  const lessonProgress = useAppStore((s) => s.lessons);
  const quizProgress = useAppStore((s) => s.quizzes[levelId]);

  if (!level) return null;

  const levelLessons = getLessonsOfLevel(level.id);
  const quiz = getQuizOfLevel(level.id);
  const done = levelLessons.filter((lesson) => lessonProgress[lesson.id]?.completed).length;
  const percent = Math.round((done / Math.max(1, levelLessons.length)) * 100);
  const best = quizProgress?.best ?? 0;
  const passed = best >= (quiz?.passScore ?? 70);
  const complete = done === levelLessons.length && passed;
  const nextLevel = levels.find((item) => item.number === level.number + 1);
  const prevLevel = levels.find((item) => item.number === level.number - 1);
  const nextLesson = levelLessons.find((lesson) => !lessonProgress[lesson.id]?.completed) ?? levelLessons[0];

  return (
    <div>
      <PageHeader
        backHref="/levels"
        backLabel="العودة إلى المسار"
        eyebrow={`المستوى ${arNumber(level.number)}`}
        title={level.title}
        description={level.description}
        icon={level.icon}
        color={level.color}
        action={
          <ProgressRing value={hydrated ? percent : 0} size={72} stroke={7} color={level.color} label="تقدم المستوى">
            <span className="text-xs font-extrabold">{hydrated ? `${arNumber(percent)}٪` : '—'}</span>
          </ProgressRing>
        }
      />

      <section
        className="relative mb-6 overflow-hidden rounded-[2rem] p-5 text-white shadow-float sm:p-7"
        style={{ background: `linear-gradient(135deg, ${level.color}, #12121F)` }}
      >
        <span className="pattern-stars absolute inset-0 opacity-20" aria-hidden />
        <div className="relative grid gap-5 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur">
                {level.subtitle}
              </span>
              {complete && (
                <span className="inline-flex items-center gap-1 rounded-full bg-gold-400 px-2.5 py-0.5 text-[10px] font-extrabold text-night-900">
                  <Trophy className="h-3 w-3" aria-hidden /> مستوى مكتمل
                </span>
              )}
            </div>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">
              {done ? 'واصل رحلتك في هذا المستوى' : 'ابدأ أول خطوة اليوم'}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-white/80">{level.description}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {level.skills.map((skill) => (
                <span key={skill} className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/90">
                  {skill}
                </span>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                href={`/lessons/${nextLesson.id}`}
                className="btn-press inline-flex h-11 items-center gap-1.5 rounded-2xl bg-gold-400 px-4 text-sm font-extrabold text-night-900 hover:bg-gold-300"
              >
                <BookOpen className="h-4 w-4" aria-hidden />
                {done ? 'تابع الدرس' : 'ابدأ الدرس الأول'}
                <ArrowLeft className="h-4 w-4" aria-hidden />
              </Link>
              <span className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold">
                <Clock className="h-3.5 w-3.5" aria-hidden /> {formatMinutes(level.duration)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold">
                <BookOpen className="h-3.5 w-3.5" aria-hidden /> {arNumber(levelLessons.length)} دروس
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
            <SummaryTile label="الدروس المكتملة" value={hydrated ? `${arNumber(done)}/${arNumber(levelLessons.length)}` : '—'} />
            <SummaryTile label="أفضل نتيجة" value={hydrated ? `${arNumber(best)}٪` : '—'} />
            <SummaryTile label="حالة الاختبار" value={hydrated ? (passed ? 'مجتاز' : 'لم يُجتز') : '—'} />
            <SummaryTile label="التقدم الكلي" value={hydrated ? `${arNumber(percent)}٪` : '—'} />
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_19rem]">
        <div>
          <div className="mb-3 flex items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold">دروس المستوى</h2>
              <p className="text-xs text-content-muted">أكمل الدروس بالترتيب، ثم اختبر نفسك.</p>
            </div>
            <span className="rounded-full bg-surface-3 px-2.5 py-1 text-[11px] font-bold text-content-muted">
              {hydrated ? `${arNumber(done)} من ${arNumber(levelLessons.length)}` : `${arNumber(levelLessons.length)} دروس`}
            </span>
          </div>

          <AnimatedBar value={hydrated ? percent : 0} className="mb-3" color="bg-gradient-to-l from-emerald-600 to-gold-400" />

          <ol className="space-y-2.5">
            {levelLessons.map((lesson, index) => {
              const completed = Boolean(lessonProgress[lesson.id]?.completed);
              return (
                <FadeIn key={lesson.id} delay={Math.min(index * 0.04, 0.2)}>
                  <li>
                    <Link
                      href={`/lessons/${lesson.id}`}
                      className={cn(
                        'group flex items-center gap-3 rounded-2xl border bg-surface-2 p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-soft',
                        completed ? 'border-emerald-500/30' : 'border-line hover:border-gold-300/50',
                      )}
                    >
                      <span
                        className={cn(
                          'grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-extrabold',
                          completed ? 'bg-emerald-600 text-white' : 'bg-surface-3 text-content-muted',
                        )}
                      >
                        {completed ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden /> : arNumber(index + 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold leading-tight">{lesson.title}</h3>
                          {completed && (
                            <span className="rounded-full bg-emerald-600/10 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                              مكتمل
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-content-muted">{lesson.subtitle}</p>
                        <div className="mt-1 flex items-center gap-3 text-[10px] font-semibold text-content-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" aria-hidden /> {arNumber(lesson.duration)} د
                          </span>
                          <span className="inline-flex items-center gap-1 text-gold-600 dark:text-gold-400">
                            <Star className="h-3 w-3" aria-hidden /> +{arNumber(lesson.xp)} XP
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <GameIcon name={lesson.icon} size={12} /> {arNumber(lesson.sections.length)} أقسام
                          </span>
                        </div>
                      </div>
                      <ArrowLeft className="h-4 w-4 shrink-0 text-content-muted transition-transform group-hover:-translate-x-1" aria-hidden />
                    </Link>
                  </li>
                </FadeIn>
              );
            })}
          </ol>
        </div>

        <aside className="space-y-3">
          <div className="card-surface rounded-3xl p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-400/15 text-gold-600 dark:text-gold-400">
                <Target className="h-[1.1rem] w-[1.1rem]" aria-hidden />
              </span>
              <div>
                <h2 className="text-sm font-extrabold">اختبار المستوى</h2>
                <p className="text-[10px] text-content-muted">{quiz?.title ?? 'اختبار المستوى'}</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-content-muted">
              {quiz?.description ?? 'أسئلة متنوعة تُعاد ترتيبها في كل محاولة، مع تصحيح فوري وشرح.'}
            </p>

            <div className="mt-3 rounded-2xl border border-line bg-surface p-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-content-muted">أفضل نتيجة</span>
                <span className="font-extrabold">{hydrated ? `${arNumber(best)}٪` : '—'}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-content-muted">درجة الاجتياز</span>
                <span className="font-extrabold">{arNumber(quiz?.passScore ?? 70)}٪</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-content-muted">المحاولات</span>
                <span className="font-extrabold">{hydrated ? arNumber(quizProgress?.attempts ?? 0) : '—'}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-content-muted">عدد الأسئلة</span>
                <span className="font-extrabold">{arNumber(quiz?.questions.length ?? 0)}</span>
              </div>
            </div>

            <Link
              href={`/quiz/${level.id}`}
              className={cn(
                'mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition-colors',
                passed
                  ? 'border border-emerald-500/30 bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600/15 dark:text-emerald-300'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700',
              )}
            >
              {passed ? 'أعد الاختبار لتحسين نتيجتك' : 'ابدأ الاختبار'}
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          <div className="card-surface rounded-3xl p-4">
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
              <Sparkles className="h-4 w-4 text-gold-500" aria-hidden /> أهداف المستوى
            </h2>
            <ul className="mt-2 space-y-2">
              {levelLessons[0]?.objectives.slice(0, 3).map((objective) => (
                <li key={objective} className="flex items-start gap-1.5 text-[11px] leading-5 text-content-muted">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden />
                  {objective}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-2">
            {prevLevel ? (
              <Link
                href={`/levels/${prevLevel.id}`}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-line bg-surface-2 text-[11px] font-bold text-content-muted hover:text-content"
              >
                <ArrowRight className="h-3.5 w-3.5" aria-hidden /> السابق
              </Link>
            ) : (
              <span className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-dashed border-line text-[11px] text-content-muted">
                <Lock className="h-3 w-3" aria-hidden /> البداية
              </span>
            )}
            {nextLevel ? (
              <Link
                href={`/levels/${nextLevel.id}`}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-line bg-surface-2 text-[11px] font-bold text-content-muted hover:text-content"
              >
                التالي <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : (
              <span className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-dashed border-line text-[11px] text-content-muted">
                النهاية
              </span>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-2.5 text-center backdrop-blur">
      <p className="text-[9px] font-semibold text-white/65">{label}</p>
      <p className="mt-0.5 text-sm font-extrabold">{value}</p>
    </div>
  );
}
