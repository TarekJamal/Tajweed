'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  Clock,
  Download,
  Flame,
  Mic,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { RecordingRow } from '@/lib/db';
import { deleteRecording, listRecordings } from '@/lib/db';
import { badgeStatuses } from '@/lib/gamification';
import { levels } from '@/lib/data';
import { getBadgeStats, useDerivedProgress } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import {
  arNumber,
  cn,
  formatDuration,
  formatMinutes,
  lastNDays,
  weekdayShort,
} from '@/lib/utils';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { StatCard } from '@/components/ui/StatCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { BadgeCard } from '@/components/gamification/BadgeCard';
import { FadeIn, AnimatedBar, StaggerGroup, StaggerItem } from '@/components/ui/AnimationWrapper';
import { GameIcon } from '@/components/ui/GameIcon';
import { EmptyState } from '@/components/ui/StatCard';

function formatBytes(bytes: number): string {
  if (!bytes) return '٠ بايت';
  const units = ['بايت', 'ك.ب', 'م.ب', 'ج.ب'];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** index;
  return `${arNumber(Math.round(value * 10) / 10)} ${units[index]}`;
}

export function ProgressView() {
  const hydrated = useHydrated();
  const progress = useDerivedProgress();
  const {
    xp,
    streak,
    minutes,
    activity,
    earnedBadges,
    levelProgress,
    accuracy,
    completedLessonCount,
    completedLevels,
    rank,
    totalAnswers,
  } = progress;

  const [recordings, setRecordings] = useState<RecordingRow[]>([]);
  const [urls, setUrls] = useState<Record<number, string>>({});
  const urlsRef = useRef<string[]>([]);

  const loadRecordings = useCallback(async () => {
    try {
      const rows = await listRecordings();
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current = [];
      const map: Record<number, string> = {};
      rows.forEach((row) => {
        if (typeof row.id === 'number') {
          const url = URL.createObjectURL(row.blob);
          map[row.id] = url;
          urlsRef.current.push(url);
        }
      });
      setRecordings(rows);
      setUrls(map);
    } catch {
      setRecordings([]);
      setUrls({});
    }
  }, []);

  useEffect(() => {
    void loadRecordings();
    return () => {
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current = [];
    };
  }, [loadRecordings]);

  const stats = useMemo(() => getBadgeStats(progress), [progress]);
  const badgesWithStatus = useMemo(() => badgeStatuses(earnedBadges, stats), [earnedBadges, stats]);
  const overall = Math.round(
    levelProgress.reduce((sum, item) => sum + item.percent, 0) / Math.max(1, levelProgress.length),
  );

  const days = useMemo(() => (hydrated ? lastNDays(28) : []), [hydrated]);
  const dayMax = Math.max(1, ...days.map((day) => activity[day] ?? 0));
  const activeDays = days.filter((day) => (activity[day] ?? 0) > 0).length;
  const monthMinutes = days.reduce((sum, day) => sum + (activity[day] ?? 0), 0);

  const removeRecording = async (id: number) => {
    await deleteRecording(id);
    await loadRecordings();
  };

  const dateLabel = (timestamp: number) => {
    try {
      return new Intl.DateTimeFormat('ar-SA', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(timestamp),
      );
    } catch {
      return new Date(timestamp).toLocaleDateString('ar');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="لوحة التقدم"
        title="رحلة إتقانك بالأرقام"
        description="تابع مستواك ورتبتك، واستعرض نشاطك اليومي وشاراتك وتسجيلاتك، واطلب شهادة الإتمام عند استحقاقها."
        icon="chart"
        color="#2E86AB"
        action={
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3">
            <ProgressRing value={hydrated ? overall : 0} size={58} stroke={6} color="#2E86AB" label="التقدم الكلي">
              <span className="text-[10px] font-extrabold">{hydrated ? `${arNumber(overall)}٪` : '—'}</span>
            </ProgressRing>
            <div className="text-xs">
              <p className="font-bold">التقدم الكلي</p>
              <p className="text-content-muted">
                {hydrated ? `${arNumber(completedLevels.length)} من ${arNumber(levels.length)} مستويات` : '—'}
              </p>
            </div>
          </div>
        }
      />

      {/* بطاقة الرتبة */}
      <section className="relative mb-5 overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-800 via-emerald-900 to-night-950 p-5 text-white shadow-float sm:p-7">
        <div className="pattern-stars absolute inset-0 opacity-20" aria-hidden />
        <div className="absolute -left-16 -top-24 h-56 w-56 rounded-full bg-gold-400/20 blur-3xl" aria-hidden />
        <div className="relative grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex items-center gap-4">
            <span
              className="grid h-16 w-16 place-items-center rounded-3xl text-night-900 shadow-gold"
              style={{ backgroundColor: rank.rank.color }}
            >
              <GameIcon name={rank.rank.icon} size={30} />
            </span>
            <div>
              <p className="text-[11px] font-bold text-emerald-100/70">رتبتك الحالية</p>
              <p className="text-2xl font-extrabold">{rank.rank.name}</p>
              <p className="mt-0.5 text-xs text-emerald-100/70">
                {arNumber(xp)} نقطة خبرة
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur">
            <div className="flex items-center justify-between text-[11px] text-emerald-100/80">
              <span>{rank.next ? `التالي: ${rank.next.name}` : 'أعلى رتبة'}</span>
              <span>{rank.next ? `${arNumber(rank.remaining)} نقطة متبقية` : 'مكتمل'}</span>
            </div>
            <AnimatedBar
              value={hydrated ? rank.progress : 0}
              className="mt-2 h-2 bg-white/15"
              color="bg-gradient-to-l from-gold-300 to-gold-500"
            />
            <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
              <MiniStat label="السلسلة" value={hydrated ? `${arNumber(streak.current)} يوم` : '—'} />
              <MiniStat label="الدقة" value={hydrated ? `${arNumber(accuracy)}٪` : '—'} />
              <MiniStat
                label="الشارات"
                value={hydrated ? `${arNumber(earnedBadges.length)}/${arNumber(badgesWithStatus.length)}` : '—'}
              />
            </div>
          </div>
        </div>
      </section>

      {/* الإحصاءات */}
      <section className="mb-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4" aria-label="إحصاءات التعلم">
        <StatCard
          icon={<Clock className="h-5 w-5" aria-hidden />}
          label="وقت التعلم"
          value={hydrated ? formatMinutes(minutes) : '—'}
          hint="تراكمي منذ البداية"
          color="#2E86AB"
        />
        <StatCard
          icon={<BarChart3 className="h-5 w-5" aria-hidden />}
          label="الدروس المكتملة"
          value={hydrated ? arNumber(completedLessonCount) : '—'}
          hint={`من إجمالي ${arNumber(20)} درسًا`}
          color="#0B6E4F"
        />
        <StatCard
          icon={<Target className="h-5 w-5" aria-hidden />}
          label="دقة الإجابات"
          value={hydrated ? `${arNumber(accuracy)}٪` : '—'}
          hint={hydrated ? `${arNumber(totalAnswers)} إجابة مسجلة` : '—'}
          color="#7C5CBF"
        />
        <StatCard
          icon={<Flame className="h-5 w-5" aria-hidden />}
          label="أطول سلسلة"
          value={hydrated ? `${arNumber(streak.longest)} يومًا` : '—'}
          hint={hydrated && streak.current ? `الحالية ${arNumber(streak.current)} يومًا` : 'ابدأ اليوم'}
          color="#E07A2F"
        />
      </section>

      {/* تقدم المستويات */}
      <FadeIn>
        <SectionHeading
          eyebrow="المستويات"
          title="تقدمك في المسار"
          description="نسبة الإنجاز تجمع الدروس المكتملة مع أفضل نتيجة اختبار لكل مستوى."
          action={
            <Link
              href="/levels"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-300"
            >
              المسار الكامل <ArrowLeft className="h-4 w-4" aria-hidden />
            </Link>
          }
        />
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {levelProgress.map((item) => (
            <Link
              key={item.level.id}
              href={`/levels/${item.level.id}`}
              className={cn(
                'group flex flex-col items-center gap-2.5 rounded-3xl border bg-surface-2 p-4 text-center transition-all hover:-translate-y-0.5 hover:shadow-soft',
                item.complete ? 'border-emerald-500/40' : 'border-line',
              )}
            >
              <ProgressRing
                value={hydrated ? item.percent : 0}
                size={82}
                stroke={7}
                color={item.level.color}
                label={`تقدم ${item.level.title}`}
              >
                <GameIcon name={item.level.icon} size={22} />
              </ProgressRing>
              <div>
                <p className="text-xs font-extrabold leading-tight">{item.level.title}</p>
                <p className="mt-0.5 text-[10px] text-content-muted">
                  {hydrated ? `${arNumber(item.percent)}٪ • ${arNumber(item.done)}/${arNumber(item.total)} دروس` : '—'}
                </p>
              </div>
              {item.complete && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Trophy className="h-2.5 w-2.5" aria-hidden /> مكتمل
                </span>
              )}
            </Link>
          ))}
        </div>
      </FadeIn>

      {/* النشاط */}
      <div className="mt-7 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <FadeIn>
          <div className="card-surface h-full rounded-3xl p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-content-muted">آخر ٢٨ يومًا</p>
                <p className="mt-0.5 text-lg font-extrabold">{formatMinutes(monthMinutes)}</p>
              </div>
              <span className="rounded-full bg-surface-3 px-2.5 py-1 text-[10px] font-bold text-content-muted">
                {hydrated ? `${arNumber(activeDays)} يوم نشاط` : '—'}
              </span>
            </div>

            <div className="mt-4">
              <div className="grid grid-cols-7 gap-1 text-center">
                {weekdayShort.map((day) => (
                  <span key={day} className="text-[9px] font-bold text-content-muted">
                    {day}
                  </span>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1" role="list" aria-label="خريطة النشاط اليومي">
                {days.map((day) => {
                  const value = activity[day] ?? 0;
                  const level = value === 0 ? 0 : Math.min(4, Math.ceil(value / Math.max(1, dayMax / 4)));
                  const classes = [
                    'bg-surface-3',
                    'bg-emerald-600/25',
                    'bg-emerald-600/45',
                    'bg-emerald-600/70',
                    'bg-emerald-600',
                  ][level];
                  return (
                    <span
                      key={day}
                      role="listitem"
                      className={cn('aspect-square rounded-md', classes)}
                      title={`${day}: ${formatMinutes(value)}`}
                      aria-label={`${day}: ${formatMinutes(value)}`}
                    />
                  );
                })}
              </div>
              <div className="mt-2 flex items-center justify-end gap-1 text-[9px] text-content-muted">
                <span>أقل</span>
                {[0, 1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={cn(
                      'h-2.5 w-2.5 rounded-sm',
                      ['bg-surface-3', 'bg-emerald-600/25', 'bg-emerald-600/45', 'bg-emerald-600/70', 'bg-emerald-600'][level],
                    )}
                  />
                ))}
                <span>أكثر</span>
              </div>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.08}>
          <div className="card-surface flex h-full flex-col rounded-3xl p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-400/15 text-gold-600 dark:text-gold-400">
                <Award className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-extrabold">الشارات</p>
                <p className="text-[10px] text-content-muted">
                  {hydrated ? `${arNumber(earnedBadges.length)} مفتوحة من ${arNumber(badgesWithStatus.length)}` : '—'}
                </p>
              </div>
            </div>
            <AnimatedBar
              value={hydrated ? (earnedBadges.length / Math.max(1, badgesWithStatus.length)) * 100 : 0}
              className="mt-3 h-1.5"
              color="bg-gradient-to-l from-gold-500 to-gold-300"
            />
            <p className="mt-3 text-[11px] leading-6 text-content-muted">
              كل شارة تُفتح تلقائيًا عند تحقيق شرطها. مرّر على الشارة المقفلة لرؤية تلميح يساعدك على فتحها.
            </p>
          </div>
        </FadeIn>
      </div>

      {/* الشارات */}
      <section className="mt-7" aria-label="الشارات">
        <SectionHeading
          eyebrow="الإنجازات"
          title="شاراتك وتلميحات الفتح"
          description="تُمنح الشارات تلقائيًا عند إكمال الدروس واستكشاف الحروف وتحقيق السلاسل."
        />
        <StaggerGroup className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {badgesWithStatus.map(({ badge, earned }) => (
            <StaggerItem key={badge.id}>
              <BadgeCard badge={badge} earned={earned} showHint />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* الشهادة */}
      <FadeIn className="mt-7">
        <section className="relative overflow-hidden rounded-3xl border border-gold-300/40 bg-gradient-to-br from-gold-50/80 via-surface-2 to-emerald-50/50 p-5 dark:border-gold-700/30 dark:from-gold-900/15 dark:via-surface-2 dark:to-emerald-900/10 sm:p-6">
          <span className="pattern-stars absolute inset-0 opacity-20" aria-hidden />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold-400/20 text-gold-700 dark:text-gold-300">
                <Trophy className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h2 className="text-base font-extrabold">شهادة الإتمام</h2>
                <p className="mt-1 text-xs leading-6 text-content-muted">
                  {hydrated && completedLevels.length
                    ? `لديك ${arNumber(completedLevels.length)} مستوى مكتمل. يمكنك إنشاء شهادة PNG ومشاركتها.`
                    : 'أكمل دروس مستوى واجتز اختباره لتفتح شهادة إتمام قابلة للتحميل والمشاركة.'}
                </p>
                {hydrated && completedLevels.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {completedLevels.map((id) => {
                      const level = levels.find((item) => item.id === id);
                      return level ? (
                        <span
                          key={id}
                          className="rounded-full border border-gold-400/40 bg-gold-400/10 px-2 py-0.5 text-[10px] font-bold text-gold-700 dark:text-gold-300"
                        >
                          {level.title}
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            </div>
            <Link
              href="/certificate"
              className="btn-press inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gold-500 px-4 text-xs font-extrabold text-night-900 hover:bg-gold-400"
            >
              <Download className="h-3.5 w-3.5" aria-hidden /> أنشئ شهادتك
            </Link>
          </div>
        </section>
      </FadeIn>

      {/* التسجيلات */}
      <section className="mt-7" aria-label="تسجيلاتي">
        <SectionHeading
          eyebrow="تسجيلاتي"
          title="تلاواتك المحفوظة"
          description="تُحفظ التسجيلات على جهازك فقط داخل IndexedDB، ويمكنك الاستماع إليها أو حذفها."
        />
        {recordings.length === 0 ? (
          <EmptyState
            icon={<Mic className="h-6 w-6" aria-hidden />}
            title="لا توجد تسجيلات بعد"
            description="افتح صفحة القرآن، استمع للآية، ثم استخدم «تدرّب بصوتك» لتسجيل تلاوتك."
            action={
              <Link
                href="/quran"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
              >
                اذهب إلى القرآن <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              </Link>
            }
          />
        ) : (
          <ul className="space-y-2">
            {recordings.map((recording) => (
              <li
                key={recording.id}
                className="rounded-2xl border border-line bg-surface-2 p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-300">
                      <Mic className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{recording.title}</p>
                      <p className="text-[10px] text-content-muted">
                        {dateLabel(recording.createdAt)} • {formatDuration(recording.duration)}
                      </p>
                    </div>
                  </div>
                  {typeof recording.id === 'number' && (
                    <button
                      type="button"
                      onClick={() => void removeRecording(recording.id as number)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 text-[11px] font-bold text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-300"
                      aria-label={`حذف تسجيل ${recording.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden /> حذف
                    </button>
                  )}
                </div>
                {typeof recording.id === 'number' && urls[recording.id] && (
                  // eslint-disable-next-line jsx-a11y/media-has-caption
                  <audio controls preload="none" src={urls[recording.id]} className="mt-3 h-10 w-full">
                    متصفحك لا يدعم الصوت.
                  </audio>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-1.5">
      <p className="text-[9px] font-semibold text-emerald-100/60">{label}</p>
      <p className="text-xs font-extrabold text-white">{value}</p>
    </div>
  );
}
