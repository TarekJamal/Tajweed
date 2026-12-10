'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  ListChecks,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import type { LessonSection } from '@/lib/types';
import { getLessonsOfLevel, getLevel, getLesson, getQuizOfLevel } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { useTimeTracker } from '@/hooks/useTimeTracker';
import { arNumber, cn } from '@/lib/utils';
import { playSfx } from '@/lib/audio';
import { PageHeader } from '@/components/ui/PageHeader';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { LottiePlayer } from '@/components/ui/LottiePlayer';
import { GameIcon } from '@/components/ui/GameIcon';
import { AnimatedBar } from '@/components/ui/AnimationWrapper';
import { LessonSectionView } from './LessonSections';
import successAnimation from '@/data/lottie/success.json';

function sectionTitle(section: LessonSection, index: number): string {
  switch (section.type) {
    case 'text':
      return section.title ?? 'مقدمة';
    case 'tip':
      return 'نصيحة';
    case 'list':
      return section.title ?? 'عناصر الدرس';
    case 'example':
      return section.title ?? 'مثال';
    case 'letters':
      return section.title ?? 'الحروف';
    case 'forms':
      return section.title ?? 'أشكال الحروف';
    case 'harakat':
      return section.title ?? 'الحركات';
    case 'makharij':
      return section.title ?? 'المخارج';
    case 'sifaat':
      return section.title ?? 'الصفات';
    case 'ahkam':
      return section.title ?? 'الأحكام';
    case 'surah':
      return 'تطبيق قرآني';
    case 'compare':
      return section.title ?? 'مقارنة';
    case 'quiz-link':
      return 'اختبر نفسك';
    default:
      return `قسم ${index + 1}`;
  }
}

export function LessonView({ lessonId }: { lessonId: string }) {
  const lesson = getLesson(lessonId);
  const hydrated = useHydrated();
  const visitLesson = useAppStore((s) => s.visitLesson);
  const touchStreak = useAppStore((s) => s.touchStreak);
  const completeLesson = useAppStore((s) => s.completeLesson);
  const storedProgress = useAppStore((s) => s.lessons[lessonId]);
  const lessonProgress = useAppStore((s) => s.lessons);
  const [celebrate, setCelebrate] = useState(false);
  const [readPercent, setReadPercent] = useState(0);

  useTimeTracker(Boolean(lesson));

  useEffect(() => {
    if (!lesson) return;
    visitLesson(lesson.id);
    touchStreak();
  }, [lesson, visitLesson, touchStreak]);

  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setReadPercent(height > 0 ? Math.min(100, Math.round((window.scrollY / height) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const level = lesson ? getLevel(lesson.levelId) : undefined;
  const levelLessons = useMemo(() => (lesson ? getLessonsOfLevel(lesson.levelId) : []), [lesson]);
  const index = lesson ? levelLessons.findIndex((item) => item.id === lesson.id) : -1;
  const nextLesson = index >= 0 ? levelLessons[index + 1] : undefined;
  const prevLesson = index > 0 ? levelLessons[index - 1] : undefined;
  const quiz = lesson ? getQuizOfLevel(lesson.levelId) : undefined;
  const isCompleted = hydrated && Boolean(storedProgress?.completed);

  if (!lesson || !level) return null;

  const handleComplete = () => {
    if (isCompleted) {
      setCelebrate(true);
      return;
    }
    completeLesson(lesson.id);
    setCelebrate(true);
    playSfx('success');
  };

  return (
    <div>
      {/* شريط تقدم القراءة */}
      <div className="fixed inset-x-0 top-16 z-30 h-0.5 bg-transparent" aria-hidden>
        <div className="h-full bg-gradient-to-l from-emerald-500 to-gold-400 transition-[width] duration-150" style={{ width: `${readPercent}%` }} />
      </div>

      <PageHeader
        backHref={`/levels/${level.id}`}
        backLabel={`العودة إلى ${level.title}`}
        eyebrow={`${level.title} • الدرس ${arNumber(index + 1)} من ${arNumber(levelLessons.length)}`}
        title={lesson.title}
        description={lesson.subtitle}
        icon={lesson.icon}
        color={level.color}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface-2 px-2.5 py-1.5 text-[11px] font-semibold text-content-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden /> {arNumber(lesson.duration)} دقائق
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl border border-gold-400/30 bg-gold-400/10 px-2.5 py-1.5 text-[11px] font-bold text-gold-700 dark:text-gold-300">
              <Star className="h-3.5 w-3.5" aria-hidden /> +{arNumber(lesson.xp)} XP
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-600/10 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> مكتمل
              </span>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_17.5rem]">
        <div className="min-w-0">
          {/* أهداف الدرس */}
          <div className="mb-6 rounded-2xl border border-emerald-500/20 bg-emerald-600/[0.05] p-4">
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
              <ListChecks className="h-4 w-4 text-emerald-500" aria-hidden />
              أهداف هذا الدرس
            </h2>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {lesson.objectives.map((objective) => (
                <li key={objective} className="flex items-start gap-1.5 text-[11px] leading-5 text-content-muted">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={3} aria-hidden />
                  {objective}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-8">
            {lesson.sections.map((section, sectionIndex) => (
              <LessonSectionView key={`${section.type}-${sectionIndex}`} section={section} index={sectionIndex} />
            ))}
          </div>

          {/* شريط الإتمام */}
          <div
            className={cn(
              'mt-8 rounded-3xl border p-4 sm:p-5',
              isCompleted ? 'border-emerald-500/30 bg-emerald-600/[0.06]' : 'border-line bg-surface-2',
            )}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className={cn('grid h-11 w-11 place-items-center rounded-2xl', isCompleted ? 'bg-emerald-600 text-white' : 'bg-gold-400/15 text-gold-600 dark:text-gold-400')}>
                  {isCompleted ? <Trophy className="h-5 w-5" aria-hidden /> : <Sparkles className="h-5 w-5" aria-hidden />}
                </span>
                <div>
                  <h2 className="text-sm font-extrabold">
                    {isCompleted ? 'أتممت هذا الدرس' : 'أكملت قراءة الدرس؟'}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-content-muted">
                    {isCompleted
                      ? 'يمكنك مراجعته في أي وقت، أو الانتقال للدرس التالي.'
                      : `أضف الدرس إلى تقدمك واحصل على ${arNumber(lesson.xp)} نقطة خبرة.`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {!isCompleted ? (
                  <Button onClick={handleComplete} icon={<CheckCircle2 className="h-4 w-4" aria-hidden />}>
                    أكمل الدرس
                  </Button>
                ) : null}
                {nextLesson ? (
                  <Link
                    href={`/lessons/${nextLesson.id}`}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface px-4 text-xs font-bold text-content-muted transition-colors hover:text-content"
                  >
                    الدرس التالي <ArrowLeft className="h-4 w-4" aria-hidden />
                  </Link>
                ) : (
                  <Link
                    href={`/levels/${level.id}`}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface px-4 text-xs font-bold text-content-muted transition-colors hover:text-content"
                  >
                    العودة للمستوى <ArrowLeft className="h-4 w-4" aria-hidden />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* تنقل الدروس */}
          <div className="mt-4 flex items-center justify-between gap-2">
            {prevLesson ? (
              <Link
                href={`/lessons/${prevLesson.id}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 text-[11px] font-bold text-content-muted hover:text-content"
              >
                <ChevronLeft className="h-3.5 w-3.5 rotate-180" aria-hidden /> السابق
              </Link>
            ) : (
              <span />
            )}
            {nextLesson ? (
              <Link
                href={`/lessons/${nextLesson.id}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 text-[11px] font-bold text-content-muted hover:text-content"
              >
                التالي <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : null}
          </div>
        </div>

        {/* الشريط الجانبي */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-3">
            <div className="card-surface rounded-3xl p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold">محتويات الدرس</h2>
                <span className="text-[10px] font-bold text-content-muted">{arNumber(lesson.sections.length)} أقسام</span>
              </div>
              <AnimatedBar value={readPercent} className="mt-2 h-1" color="bg-gradient-to-l from-emerald-600 to-gold-400" />
              <nav aria-label="محتويات الدرس" className="mt-3">
                <ol className="space-y-1">
                  {lesson.sections.map((section, sectionIndex) => (
                    <li key={`toc-${sectionIndex}`}>
                      <a
                        href={`#section-${sectionIndex}`}
                        className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-[11px] leading-5 text-content-muted transition-colors hover:bg-surface-3 hover:text-content"
                      >
                        <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded bg-surface-3 text-[8px] font-bold">
                          {arNumber(sectionIndex + 1)}
                        </span>
                        {sectionTitle(section, sectionIndex)}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>

            <div className="card-surface rounded-3xl p-4">
              <div className="flex items-center gap-2">
                <GameIcon name={level.icon} size={18} className="text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-sm font-extrabold">{level.title}</h2>
              </div>
              <p className="mt-1 text-[11px] text-content-muted">{level.subtitle}</p>
              <div className="mt-3 space-y-1.5">
                {levelLessons.map((item, itemIndex) => {
                  const current = item.id === lesson.id;
                  const lessonDone = hydrated && Boolean(lessonProgress[item.id]?.completed);
                  return (
                    <Link
                      key={item.id}
                      href={`/lessons/${item.id}`}
                      className={cn(
                        'flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] transition-colors',
                        current ? 'bg-emerald-600/10 font-bold text-emerald-700 dark:text-emerald-300' : 'text-content-muted hover:bg-surface-3 hover:text-content',
                      )}
                    >
                      <span className={cn('grid h-4 w-4 shrink-0 place-items-center rounded-full text-[8px] font-bold', lessonDone ? 'bg-emerald-600 text-white' : 'bg-surface-3')}>
                        {lessonDone ? <Check className="h-2.5 w-2.5" strokeWidth={4} aria-hidden /> : arNumber(itemIndex + 1)}
                      </span>
                      <span className="truncate">{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {quiz && (
              <Link
                href={`/quiz/${level.id}`}
                className="flex items-center justify-between gap-2 rounded-2xl border border-gold-300/40 bg-gold-100/50 p-3 text-xs font-bold text-gold-800 transition-colors hover:bg-gold-100 dark:border-gold-700/30 dark:bg-gold-900/15 dark:text-gold-200"
              >
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" aria-hidden /> اختبار المستوى
                </span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              </Link>
            )}
          </div>
        </aside>
      </div>

      <Modal
        open={celebrate}
        onClose={() => setCelebrate(false)}
        title={isCompleted ? 'درس مكتمل' : 'أحسنت!'}
        description={isCompleted ? 'يمكنك مراجعة الدرس متى شئت.' : 'خطوة جديدة في رحلتك إلى الإتقان.'}
        size="sm"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setCelebrate(false)}>
              متابعة القراءة
            </Button>
            {nextLesson ? (
              <Link
                href={`/lessons/${nextLesson.id}`}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                الدرس التالي <ArrowLeft className="h-4 w-4" aria-hidden />
              </Link>
            ) : (
              <Link
                href={`/levels/${level.id}`}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                العودة للمستوى <ArrowLeft className="h-4 w-4" aria-hidden />
              </Link>
            )}
          </div>
        }
      >
        <div className="text-center">
          <div className="mx-auto h-32 w-32">
            <LottiePlayer animation={successAnimation} loop className="h-full w-full" />
          </div>
          <p className="mt-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
            {isCompleted ? 'مراجعة قيمة، بارك الله فيك.' : `+${arNumber(lesson.xp)} نقطة خبرة`}
          </p>
          <p className="mt-1 text-xs text-content-muted">
            {isCompleted ? 'واصل حفظك وتطبيقك.' : `أضفت ${arNumber(lesson.duration)} دقائق إلى وقت تعلمك.`}
          </p>
        </div>
      </Modal>
    </div>
  );
}
