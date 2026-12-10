'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Info,
  Loader2,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { LevelId } from '@/lib/types';
import { levels } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { arNumber, cn } from '@/lib/utils';
import {
  arabicCertificateDate,
  certificateFileName,
  downloadBlob,
  renderCertificate,
  shareCertificate,
} from '@/lib/certificate';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { FadeIn } from '@/components/ui/AnimationWrapper';
import { GameIcon } from '@/components/ui/GameIcon';

export function CertificateView() {
  const hydrated = useHydrated();
  const xp = useAppStore((s) => s.xp);
  const completedLevels = useAppStore((s) => s.completedLevels);
  const [name, setName] = useState('طالب العلم');
  const [levelId, setLevelId] = useState<LevelId | ''>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [blob, setBlob] = useState<Blob | null>(null);
  const [generating, setGenerating] = useState(false);
  const [status, setStatus] = useState<string>('');
  const previewRef = useRef<string>('');

  const availableLevels = useMemo(() => {
    if (!hydrated) return [];
    return levels.filter((level) => completedLevels.includes(level.id));
  }, [completedLevels, hydrated]);

  const demo = hydrated && availableLevels.length === 0;
  const options = demo ? levels : availableLevels;
  const selected = options.find((level) => level.id === levelId) ?? options[0];

  useEffect(() => {
    if (options.length && !options.some((level) => level.id === levelId)) {
      setLevelId(options[0].id);
    }
  }, [options, levelId]);

  // توليد المعاينة بعد توقف الكتابة
  useEffect(() => {
    if (!hydrated || !selected) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setGenerating(true);
      try {
        const result = await renderCertificate({
          name: name.trim() || 'طالب العلم',
          levelTitle: selected.title,
          levelNumber: selected.number,
          date: arabicCertificateDate(),
          xp,
          demo,
        });
        if (cancelled) return;
        if (previewRef.current) URL.revokeObjectURL(previewRef.current);
        const url = URL.createObjectURL(result);
        previewRef.current = url;
        setPreviewUrl(url);
        setBlob(result);
      } catch {
        if (!cancelled) setStatus('تعذر إنشاء المعاينة على هذا المتصفح. جرّب متصفحًا حديثًا.');
      } finally {
        if (!cancelled) setGenerating(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [hydrated, name, selected, xp, demo]);

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const filename = certificateFileName(name);

  const handleDownload = () => {
    if (!blob) return;
    downloadBlob(blob, filename);
    setStatus('تم تنزيل الشهادة بصيغة PNG.');
  };

  const handleShare = async () => {
    if (!blob) return;
    const shared = await shareCertificate(blob, filename, 'شهادة إتمام من تجويد');
    if (!shared) {
      setStatus('المشاركة غير مدعومة هنا، فتم تنزيل الشهادة بدلًا من ذلك.');
      downloadBlob(blob, filename);
    } else {
      setStatus('تم فتح نافذة المشاركة.');
    }
  };

  return (
    <div>
      <PageHeader
        backHref="/progress"
        backLabel="العودة إلى التقدم"
        eyebrow="شهادة الإتمام"
        title="اصنع شهادتك وشاركها"
        description="اختر اسمك والمستوى المكتمل، ثم نزّل شهادة عالية الدقة بصيغة PNG أو شاركها مباشرة من جهازك."
        icon="trophy"
        color="#C9A227"
        action={
          <div className="flex items-center gap-2 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-3 py-2.5">
            <ShieldCheck className="h-5 w-5 text-gold-600 dark:text-gold-400" aria-hidden />
            <div className="text-xs">
              <p className="font-bold">شهادة محلية</p>
              <p className="text-content-muted">تُنشأ على جهازك فقط</p>
            </div>
          </div>
        }
      />

      {demo && (
        <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-gold-400/40 bg-gold-400/10 p-3.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600 dark:text-gold-400" aria-hidden />
          <div>
            <p className="text-xs font-extrabold text-gold-700 dark:text-gold-300">هذه معاينة تجريبية</p>
            <p className="mt-0.5 text-[11px] leading-6 text-content-muted">
              لم تُكمل أي مستوى بعد. أكمل دروس مستوى واجتز اختباره (٧٠٪ على الأقل) لتصبح الشهادة معتمدة
              بدون علامة «نموذج».
            </p>
            <Link
              href="/levels"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline dark:text-emerald-300"
            >
              ابدأ المسار الآن <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        {/* المعاينة */}
        <FadeIn>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface-2 p-2 sm:p-3">
            <div className="relative aspect-[1600/1130] w-full overflow-hidden rounded-2xl bg-ivory-100">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt={`معاينة شهادة إتمام مستوى ${selected?.title ?? ''}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="grid h-full place-items-center text-content-muted">
                  <div className="flex flex-col items-center gap-2 text-xs">
                    <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
                    جارٍ تجهيز المعاينة…
                  </div>
                </div>
              )}
              {generating && previewUrl && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-night-900/70 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> تحديث
                </span>
              )}
              {demo && (
                <span className="absolute right-3 top-3 rounded-full bg-night-900/70 px-2.5 py-1 text-[10px] font-bold text-gold-200 backdrop-blur">
                  نموذج
                </span>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              onClick={handleDownload}
              disabled={!blob || generating}
              icon={<Download className="h-4 w-4" aria-hidden />}
              className="flex-1 sm:flex-none"
            >
              تنزيل PNG
            </Button>
            <Button
              variant="gold"
              onClick={() => void handleShare()}
              disabled={!blob || generating}
              icon={<Share2 className="h-4 w-4" aria-hidden />}
              className="flex-1 sm:flex-none"
            >
              مشاركة
            </Button>
            <span className="text-[11px] text-content-muted">
              {blob ? `${arNumber(Math.round(blob.size / 1024))} ك.ب` : '—'}
            </span>
          </div>
          {status && (
            <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300" role="status">
              <Check className="h-3.5 w-3.5" aria-hidden /> {status}
            </p>
          )}
        </FadeIn>

        {/* الإعدادات */}
        <aside className="space-y-3">
          <div className="card-surface rounded-3xl p-4 sm:p-5">
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
              <Sparkles className="h-4 w-4 text-gold-500" aria-hidden /> بيانات الشهادة
            </h2>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-[11px] font-bold text-content-muted">الاسم على الشهادة</span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value.slice(0, 48))}
                maxLength={48}
                placeholder="اكتب اسمك"
                className="h-11 w-full rounded-2xl border border-line bg-surface px-3.5 text-sm font-semibold outline-none transition-colors focus:border-emerald-500/60"
                aria-label="الاسم على الشهادة"
              />
            </label>

            <div className="mt-4">
              <p className="mb-1.5 text-[11px] font-bold text-content-muted">
                {demo ? 'اختر مستوى للمعاينة' : 'المستوى المكتمل'}
              </p>
              <div className="space-y-1.5">
                {options.map((level) => {
                  const active = level.id === selected?.id;
                  return (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => setLevelId(level.id)}
                      aria-pressed={active}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-2xl border p-2.5 text-right transition-colors',
                        active
                          ? 'border-gold-400/60 bg-gold-400/10'
                          : 'border-line bg-surface hover:border-gold-300/50',
                      )}
                    >
                      <span
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white"
                        style={{ backgroundColor: level.color }}
                      >
                        <GameIcon name={level.icon} size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-extrabold">{level.title}</span>
                        <span className="block text-[10px] text-content-muted">
                          المستوى {arNumber(level.number)}
                        </span>
                      </span>
                      {active && <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />}
                    </button>
                  );
                })}
                {options.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-line p-3 text-[11px] text-content-muted">
                    لا توجد مستويات مكتملة بعد.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-surface p-2.5 text-center">
                <p className="text-[9px] text-content-muted">نقاط الخبرة</p>
                <p className="text-sm font-extrabold">{arNumber(xp)}</p>
              </div>
              <div className="rounded-xl border border-line bg-surface p-2.5 text-center">
                <p className="text-[9px] text-content-muted">التاريخ</p>
                <p className="text-[11px] font-extrabold">{arabicCertificateDate()}</p>
              </div>
            </div>
          </div>

          <div className="card-surface rounded-3xl p-4">
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
              <Trophy className="h-4 w-4 text-gold-500" aria-hidden /> كيف تُعتمد الشهادة؟
            </h2>
            <ul className="mt-2.5 space-y-2 text-[11px] leading-5 text-content-muted">
              <li className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden />
                أكمل جميع دروس المستوى.
              </li>
              <li className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden />
                اجتز اختبار المستوى بنسبة ٧٠٪ أو أكثر.
              </li>
              <li className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden />
                ستُفتح الشهادة تلقائيًا في صفحة التقدم.
              </li>
            </ul>
            <p className="mt-3 rounded-xl bg-surface-3/60 p-2.5 text-[10px] leading-5 text-content-muted">
              الشهادة أداة تحفيزية داخل التطبيق، وليست إجازة شرعية معتمدة في التجويد.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
