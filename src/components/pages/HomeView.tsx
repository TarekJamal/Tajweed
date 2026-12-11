'use client';

import Link from 'next/link';
import { useMemo, type ReactNode } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarCheck,
  Check,
  ChevronLeft,
  Clock,
  Flame,
  GraduationCap,
  Headphones,
  MapPin,
  Play,
  Shapes,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import { badges, getLessonsOfLevel, levels, surahs } from '@/lib/data';
import { useDerivedProgress } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import {
  arNumber,
  cn,
  dateKey,
  formatMinutes,
  getGreeting,
  lastNDays,
  todayKey,
  weekdayLabel,
} from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { XPCounter } from '@/components/ui/XPCounter';
import { StatCard } from '@/components/ui/StatCard';
import { GameIcon } from '@/components/ui/GameIcon';
import { BadgeCard } from '@/components/gamification/BadgeCard';
import { LevelCard } from '@/components/levels/LevelCard';
import { FadeIn, AnimatedBar } from '@/components/ui/AnimationWrapper';

const quickActions = [
  { href: '/letters', label: 'الحروف', hint: '٢٨ حرفًا', icon: Shapes, color: '#0B6E4F' },
  { href: '/articulation', label: 'المخارج', hint: '١٧ مخرجًا', icon: MapPin, color: '#2E86AB' },
  { href: '/levels/sifaat', label: 'الصفات', hint: 'لازمة وعارضة', icon: Sparkles, color: '#C9A227' },
  { href: '/levels/ahkam', label: 'الأحكام', hint: 'تطبيق عملي', icon: BookOpen, color: '#7C5CBF' },
  { href: '/quran', label: 'القرآن', hint: 'تلاوة واستماع', icon: Headphones, color: '#2E7D32' },
  { href: '/quiz', label: 'اختبر نفسك', hint: '٥ اختبارات', icon: Target, color: '#D9536F' },
];

export function HomeView() {
  const hydrated = useHydrated();
  const progress = useDerivedProgress();
  const {
    xp,
    streak,
    minutes,
    lessons,
    quizzes,
    activity,
    earnedBadges,
    levelProgress,
    accuracy,
    completedLessonCount,
    rank,
  } = progress;

  const today = todayKey();

  const nextLesson = useMemo(() => {
    for (const level of levels) {
      const lesson = getLessonsOfLevel(level.id).find((item) => !lessons[item.id]?.completed);
      if (lesson) return { level, lesson };
    }
    return null;
  }, [lessons]);

  const week = useMemo(() => (hydrated ? lastNDays(7) : []), [hydrated]);
  const weekMax = Math.max(1, ...week.map((day) => activity[day] ?? 0));
  const weekTotal = week.reduce((sum, day) => sum + (activity[day] ?? 0), 0);

  const lessonToday = Object.values(lessons).some(
    (item) => item.completedAt && dateKey(new Date(item.completedAt)) === today,
  );
  const quizToday = Object.values(quizzes).some(
    (item) => item?.lastAt && dateKey(new Date(item.lastAt)) === today,
  );
  const todayMinutes = activity[today] ?? 0;

  const previewBadges = useMemo(() => {
    const earned = new Set(earnedBadges);
    return [...badges]
      .sort((a, b) => Number(earned.has(b.id)) - Number(earned.has(a.id)))
      .slice(0, 4);
  }, [earnedBadges]);

  const nextLevel = levelProgress.find((item) => !item.complete) ?? levelProgress[levelProgress.length - 1];

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* ───────────────────────── البطل ───────────────────────── */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-800 via-emerald-900 to-night-950 p-5 text-white shadow-float sm:p-8">
        <div className="pattern-stars absolute inset-0 opacity-20" aria-hidden />
        <div className="absolute -left-16 -top-20 h-64 w-64 rounded-full bg-gold-400/25 blur-3xl" aria-hidden />
        <div className="absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" aria-hidden />

        <div className="relative grid gap-7 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold text-gold-200 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              بسم الله نبدأ رحلة الإتقان
            </span>
            <p className="mt-4 text-sm font-medium text-emerald-100/80">
              {hydrated ? `${getGreeting()}، طالب العلم` : 'أهلًا بك، طالب العلم'}
            </p>
            <h1 className="mt-1 text-3xl font-extrabold leading-[1.25] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              أتقن التلاوة <span className="text-gold-300">حرفًا حرفًا</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/80 sm:text-base">
              من مخارج الحروف إلى أحكام التلاوة، دروس قصيرة وتطبيق صوتي واختبارات ذكية، مع مسار يحفظ
              تقدمك ويعمل دون اتصال.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link
                href={nextLesson ? `/lessons/${nextLesson.lesson.id}` : '/levels'}
                className="btn-press inline-flex h-12 items-center gap-2 rounded-2xl bg-gradient-to-l from-gold-400 to-gold-500 px-5 text-sm font-extrabold text-night-900 shadow-gold transition-transform hover:scale-[1.02]"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden />
                {nextLesson ? 'تابع من حيث توقفت' : 'ابدأ المسار'}
                <ArrowLeft className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/letters"
                className="btn-press inline-flex h-12 items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur transition-colors hover:bg-white/15"
              >
                <Shapes className="h-4 w-4" aria-hidden />
                استكشف الحروف
              </Link>
            </div>

            <div className="mt-7 grid max-w-lg grid-cols-3 gap-2">
              <HeroStat
                icon={<Flame className="h-4 w-4 text-orange-300" aria-hidden />}
                value={hydrated ? arNumber(streak.current) : '—'}
                label="يوم متتالٍ"
              />
              <HeroStat
                icon={<Clock className="h-4 w-4 text-emerald-200" aria-hidden />}
                value={hydrated ? formatMinutes(minutes) : '—'}
                label="وقت التعلم"
              />
              <HeroStat
                icon={<GraduationCap className="h-4 w-4 text-gold-200" aria-hidden />}
                value={`${hydrated ? arNumber(completedLessonCount) : '—'}/${arNumber(20)}`}
                label="درسًا مكتملًا"
              />
            </div>
          </div>

          <div className="glass rounded-3xl border-white/15 bg-white/10 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-emerald-100/70">رتبتك الحالية</p>
                <p className="mt-0.5 text-xl font-extrabold text-white">{rank.rank.name}</p>
              </div>
              <span
                className="grid h-10 w-10 place-items-center rounded-2xl text-night-900"
                style={{ backgroundColor: rank.rank.color }}
              >
                <GameIcon name={rank.rank.icon} size={20} />
              </span>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <ProgressRing
                value={hydrated ? rank.progress : 0}
                size={104}
                stroke={9}
                color="#C9A227"
                trackColor="rgba(255,255,255,0.16)"
                label="التقدم إلى الرتبة التالية"
              >
                <span className="text-center text-[10px] font-bold text-emerald-100/70">XP</span>
                <span className="text-lg font-extrabold leading-none text-white">
                  <XPCounter value={hydrated ? xp : 0} />
                </span>
              </ProgressRing>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white/90">
                  {rank.next ? `الرتبة التالية: ${rank.next.name}` : 'وصلت إلى أعلى رتبة'}
                </p>
                <p className="mt-1 text-[11px] leading-5 text-emerald-100/70">
                  {rank.next
                    ? `تبقّى ${arNumber(rank.remaining)} نقطة للترقية`
                    : 'بارك الله فيك، واصل الإتقان.'}
                </p>
                <AnimatedBar
                  value={hydrated ? rank.progress : 0}
                  className="mt-2 h-1.5 bg-white/15"
                  color="bg-gradient-to-l from-gold-300 to-gold-500"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <MiniStat label="الدقة" value={hydrated ? `${arNumber(accuracy)}٪` : '—'} />
              <MiniStat
                label="الشارات"
                value={hydrated ? `${arNumber(earnedBadges.length)}/${arNumber(badges.length)}` : '—'}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────── اختصارات ───────────────────────── */}
      <section aria-label="اختصارات سريعة">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="btn-press group flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3 transition-all hover:-translate-y-0.5 hover:border-gold-300/50 hover:shadow-soft"
              >
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                  style={{ backgroundColor: `${action.color}16`, color: action.color }}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-bold">{action.label}</span>
                  <span className="block truncate text-[10px] text-content-muted">{action.hint}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ───────────────────────── خطة اليوم ───────────────────────── */}
      <FadeIn>
        <SectionHeading
          eyebrow="خطة اليوم"
          title="خطوة صغيرة، أثر كبير"
          description="ثلاث مهام قصيرة تصنع عادة يومية ثابتة في تعلم التجويد."
          action={
            <Link
              href="/progress"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-300"
            >
              لوحة التقدم <ChevronLeft className="h-4 w-4" aria-hidden />
            </Link>
          }
        />

        <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <Card variant="default" padding="md" className="border-emerald-500/20">
            <div className="flex items-start gap-3">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white"
                style={{
                  background: `linear-gradient(135deg, ${nextLevel?.level.color ?? '#0B6E4F'}, ${
                    nextLevel?.level.color ?? '#0B6E4F'
                  }aa)`,
                }}
              >
                <GameIcon name={nextLesson?.level.icon ?? 'book'} size={21} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-content-muted">
                  {nextLesson
                    ? `المستوى ${arNumber(nextLesson.level.number)} • ${nextLesson.level.title}`
                    : 'أتممت المسار التعليمي'}
                </p>
                <h3 className="mt-0.5 text-lg font-extrabold leading-tight">
                  {nextLesson ? nextLesson.lesson.title : 'راجع واحتفل بإنجازك'}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-content-muted">
                  {nextLesson
                    ? nextLesson.lesson.subtitle
                    : 'يمكنك الآن مراجعة أي درس أو تحميل شهادة الإتمام.'}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                href={nextLesson ? `/lessons/${nextLesson.lesson.id}` : '/certificate'}
                className="btn-press inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
              >
                {nextLesson ? 'ابدأ الدرس الآن' : 'شهادة الإتمام'}
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              </Link>
              {nextLesson && (
                <span className="inline-flex items-center gap-1 rounded-xl border border-line px-2.5 py-1.5 text-[10px] font-semibold text-content-muted">
                  <Clock className="h-3.5 w-3.5" aria-hidden /> {arNumber(nextLesson.lesson.duration)} دقائق
                </span>
              )}
              {nextLesson && (
                <span className="inline-flex items-center gap-1 rounded-xl border border-gold-400/30 bg-gold-400/10 px-2.5 py-1.5 text-[10px] font-bold text-gold-700 dark:text-gold-300">
                  <Star className="h-3.5 w-3.5" aria-hidden /> +{arNumber(nextLesson.lesson.xp)} XP
                </span>
              )}
            </div>
          </Card>

          <div className="grid gap-2.5">
            <DailyTask
              done={lessonToday}
              icon={<BookOpen className="h-4 w-4" aria-hidden />}
              title="درس واحد"
              hint={lessonToday ? 'أنجزت درس اليوم، بارك الله فيك' : 'اختر درسًا قصيرًا من مسارك'}
            />
            <DailyTask
              done={quizToday}
              icon={<Target className="h-4 w-4" aria-hidden />}
              title="تدريب أو اختبار"
              hint={quizToday ? 'تدربت اليوم، استمر' : 'اختبر فهمك في دقيقتين'}
            />
            <DailyTask
              done={todayMinutes > 0 || streak.current > 0}
              icon={<Flame className="h-4 w-4" aria-hidden />}
              title="حافظ على السلسلة"
              hint={
                streak.current > 0
                  ? `سلسلتك ${arNumber(streak.current)} يومًا`
                  : 'ابدأ سلسلة جديدة اليوم'
              }
            />
          </div>
        </div>
      </FadeIn>

      {/* ───────────────────────── المسار ───────────────────────── */}
      <FadeIn>
        <SectionHeading
          eyebrow="المسار التعليمي"
          title="خمسة مستويات متدرجة"
          description="كل مستوى يبني على ما قبله: الحروف، ثم المخارج، فالصفات، فالأحكام، ثم التطبيق القرآني."
          action={
            <Link
              href="/levels"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-300"
            >
              عرض المسار <ChevronLeft className="h-4 w-4" aria-hidden />
            </Link>
          }
        />
        <div className="grid gap-3 lg:grid-cols-2">
          {levelProgress.map((item) => (
            <LevelCard key={item.level.id} data={item} compact />
          ))}
        </div>
      </FadeIn>

      {/* ───────────────────────── النشاط والشارات ───────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <FadeIn>
          <Card padding="md" className="h-full">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-content-muted">نشاط هذا الأسبوع</p>
                <p className="mt-0.5 text-lg font-extrabold">{formatMinutes(weekTotal)}</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-2.5 py-1 text-[10px] font-bold text-orange-600 dark:text-orange-300">
                <Flame className="h-3.5 w-3.5" aria-hidden /> أطول سلسلة{' '}
                {hydrated ? arNumber(streak.longest) : '—'}
              </span>
            </div>

            <div className="mt-5 flex h-32 items-end justify-between gap-1.5">
              {week.map((day) => {
                const value = activity[day] ?? 0;
                const height = value ? Math.max(12, Math.round((value / weekMax) * 100)) : 5;
                const isToday = day === today;
                return (
                  <div key={day} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-24 w-full items-end justify-center">
                      <div
                        className={cn(
                          'w-full max-w-8 rounded-t-lg transition-all duration-500',
                          value ? 'bg-gradient-to-t from-emerald-700 to-emerald-400' : 'bg-surface-3',
                          isToday && 'ring-2 ring-gold-400/50',
                        )}
                        style={{ height: `${height}%` }}
                        title={`${weekdayLabel(day)}: ${formatMinutes(value)}`}
                      />
                    </div>
                    <span
                      className={cn(
                        'text-[9px] font-bold',
                        isToday ? 'text-gold-600 dark:text-gold-400' : 'text-content-muted',
                      )}
                    >
                      {weekdayLabel(day)}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-content-muted">
              <CalendarCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden />
              {todayMinutes > 0
                ? `تعلمت ${formatMinutes(todayMinutes)} اليوم. أحسنت!`
                : 'لم تسجل دقائق اليوم بعد — خمس دقائق تكفي للبدء.'}
            </p>
          </Card>
        </FadeIn>

        <FadeIn delay={0.08}>
          <Card padding="md" className="h-full">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-content-muted">الشارات</p>
                <p className="mt-0.5 text-lg font-extrabold">
                  {hydrated
                    ? `${arNumber(earnedBadges.length)} من ${arNumber(badges.length)}`
                    : `0 من ${arNumber(badges.length)}`}
                </p>
              </div>
              <Link
                href="/progress"
                className="text-[11px] font-bold text-emerald-700 hover:underline dark:text-emerald-300"
              >
                الكل
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {previewBadges.map((badge) => (
                <BadgeCard
                  key={badge.id}
                  badge={badge}
                  earned={earnedBadges.includes(badge.id)}
                  showHint
                  compact
                />
              ))}
            </div>
          </Card>
        </FadeIn>
      </div>

      {/* ───────────────────────── آية اليوم ───────────────────────── */}
      <FadeIn>
        <section className="relative overflow-hidden rounded-[2rem] border border-gold-300/40 bg-gradient-to-br from-gold-50/80 via-surface-2 to-emerald-50/50 p-6 text-center shadow-soft dark:border-gold-700/30 dark:from-gold-900/15 dark:via-surface-2 dark:to-emerald-900/10 sm:p-8">
          <span className="pattern-stars absolute inset-0 opacity-30" aria-hidden />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/15 px-3 py-1 text-[11px] font-bold text-gold-700 dark:text-gold-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> من كتاب الله
            </span>
            <p className="quran mx-auto mt-4 max-w-2xl text-[1.7rem] font-bold leading-[2.4] sm:text-[2rem]">
              {surahs[0]?.ayahs[0]?.text ?? 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'}
            </p>
            <p className="mt-2 text-xs text-content-muted">سورة الفاتحة — الآية الأولى</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/quran"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Headphones className="h-4 w-4" aria-hidden />
                استمع وتدرب
              </Link>
              <Link
                href="/levels/quran"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-4 text-xs font-bold text-content-muted hover:text-content"
              >
                مستوى التطبيق القرآني
              </Link>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* ───────────────────────── إحصاءات ───────────────────────── */}
      <section aria-label="ملخص الإحصاءات" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Clock className="h-5 w-5" aria-hidden />}
          label="وقت التعلم"
          value={hydrated ? formatMinutes(minutes) : '—'}
          hint="تراكمي منذ البداية"
          color="#2E86AB"
        />
        <StatCard
          icon={<Target className="h-5 w-5" aria-hidden />}
          label="دقة الإجابات"
          value={hydrated ? `${arNumber(accuracy)}٪` : '—'}
          hint="من الاختبارات والتدريبات"
          color="#0B6E4F"
        />
        <StatCard
          icon={<Flame className="h-5 w-5" aria-hidden />}
          label="أطول سلسلة"
          value={hydrated ? `${arNumber(streak.longest)} يومًا` : '—'}
          hint={hydrated && streak.current ? `الحالية ${arNumber(streak.current)} يومًا` : 'ابدأ اليوم'}
          color="#E07A2F"
        />
        <StatCard
          icon={<Trophy className="h-5 w-5" aria-hidden />}
          label="المستويات المكتملة"
          value={hydrated ? `${arNumber(progress.completedLevels.length)} من ${arNumber(levels.length)}` : '—'}
          hint="شهادة عند إتمام المستويات"
          color="#C9A227"
        />
      </section>
    </div>
  );
}

function HeroStat({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-2.5 py-2 backdrop-blur">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-100/70">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-0.5 truncate text-sm font-extrabold text-white">{value}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-center">
      <p className="text-[9px] font-semibold text-emerald-100/60">{label}</p>
      <p className="text-xs font-extrabold text-white">{value}</p>
    </div>
  );
}

function DailyTask({
  done,
  icon,
  title,
  hint,
}: {
  done: boolean;
  icon: ReactNode;
  title: string;
  hint: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-2xl border p-3 transition-colors',
        done ? 'border-emerald-500/30 bg-emerald-600/[0.06]' : 'border-line bg-surface-2',
      )}
    >
      <span
        className={cn(
          'grid h-9 w-9 shrink-0 place-items-center rounded-xl',
          done ? 'bg-emerald-600 text-white' : 'bg-surface-3 text-content-muted',
        )}
      >
        {done ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden /> : icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-bold">{title}</p>
        <p className="truncate text-[10px] text-content-muted">{hint}</p>
      </div>
      <span className="mr-auto shrink-0 text-[10px] font-bold text-content-muted">
        {done ? 'تم' : '—'}
      </span>
    </div>
  );
}
