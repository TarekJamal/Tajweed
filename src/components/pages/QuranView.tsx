'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Check, Download, Headphones, Info, Mic, Sparkles } from 'lucide-react';
import { surahs, totalAyahs } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { useTimeTracker } from '@/hooks/useTimeTracker';
import { cacheAudio } from '@/lib/db';
import { arNumber, cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { SurahView } from '@/components/quran/QuranComponents';
import { FadeIn } from '@/components/ui/AnimationWrapper';

export function QuranView() {
  const hydrated = useHydrated();
  const touchStreak = useAppStore((s) => s.touchStreak);
  const [selectedId, setSelectedId] = useState(surahs[0]?.id ?? '');
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(0);

  useTimeTracker(true);

  useEffect(() => {
    touchStreak();
  }, [touchStreak]);

  const selected = surahs.find((surah) => surah.id === selectedId) ?? surahs[0];

  const downloadSurah = async () => {
    if (!selected || downloading) return;
    setDownloading(true);
    setDownloaded(0);
    for (const ayah of selected.ayahs) {
      await cacheAudio(ayah.audio);
      setDownloaded((count) => count + 1);
    }
    setDownloading(false);
  };

  return (
    <div className="readable-text">
      <PageHeader
        eyebrow="المستوى الخامس"
        title="التطبيق القرآني"
        description="استمع إلى سور مختارة، تابع التلوين التجويدي كلمة كلمة، كرر الآيات بسرعات مختلفة، وسجّل تلاوتك للمقارنة. كل شيء يعمل دون اتصال بعد التحميل."
        icon="quran"
        color="#2E7D32"
        action={
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface-2 px-3 py-2.5">
            <Headphones className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
            <div className="text-xs">
              <p className="font-bold">تلاوة مشاري العفاسي</p>
              <p className="text-content-muted">صوت واضح بجودة مناسبة للجوال</p>
            </div>
          </div>
        }
      />

      <section className="mb-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4" aria-label="إحصاءات القرآن">
        <StatCard icon={<BookOpen className="h-5 w-5" aria-hidden />} label="السور" value={arNumber(surahs.length)} hint="قصار السور والفاتحة" color="#2E7D32" />
        <StatCard icon={<Sparkles className="h-5 w-5" aria-hidden />} label="الآيات" value={arNumber(totalAyahs())} hint="مع تلوين أحكام التجويد" color="#0B6E4F" />
        <StatCard icon={<Download className="h-5 w-5" aria-hidden />} label="الاستماع دون اتصال" value="متاح" hint="بعد تحميل السورة" color="#2E86AB" />
        <StatCard icon={<Mic className="h-5 w-5" aria-hidden />} label="تسجيل التلاوة" value="اختياري" hint="يُحفظ على جهازك فقط" color="#C9A227" />
      </section>

      <section aria-labelledby="surah-picker" className="mb-5">
        <h2 id="surah-picker" className="mb-2 text-lg font-extrabold">اختر سورة</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {surahs.map((surah) => {
            const active = surah.id === selected?.id;
            return (
              <button
                key={surah.id}
                type="button"
                onClick={() => {
                  setSelectedId(surah.id);
                  setDownloaded(0);
                }}
                aria-pressed={active}
                className={cn(
                  'btn-press flex items-center gap-2.5 rounded-2xl border p-3 text-right transition-all',
                  active
                    ? 'border-emerald-500/50 bg-emerald-600/10 shadow-soft'
                    : 'border-line bg-surface-2 hover:-translate-y-0.5 hover:border-gold-300/50',
                )}
              >
                <span
                  className={cn(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold',
                    active ? 'bg-emerald-600 text-white' : 'bg-surface-3 text-content-muted',
                  )}
                >
                  {arNumber(surah.number)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold">{surah.name}</span>
                  <span className="block text-[10px] text-content-muted">
                    {arNumber(surah.ayahs.length)} آيات • {surah.meaning}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {selected && (
        <FadeIn>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface-2 p-3">
            <p className="flex items-center gap-1.5 text-[11px] text-content-muted">
              <Info className="h-3.5 w-3.5 text-gold-500" aria-hidden />
              لوّن الأحكام واضغط على أي كلمة ملوّنة لمعرفة حكمها. التلوين يعمل مع الأجهزة دون اتصال.
            </p>
            <button
              type="button"
              onClick={downloadSurah}
              disabled={downloading}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-3 text-[11px] font-bold text-emerald-700 transition-colors hover:bg-emerald-600/15 disabled:opacity-60 dark:text-emerald-300"
            >
              {downloading ? (
                <>
                  <Download className="h-3.5 w-3.5 animate-bounce" aria-hidden />
                  يحفظ {arNumber(downloaded)}/{arNumber(selected.ayahs.length)}
                </>
              ) : downloaded >= selected.ayahs.length ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden /> تم حفظ السورة
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" aria-hidden /> نزّل السورة للاستخدام دون اتصال
                </>
              )}
            </button>
          </div>

          <SurahView surah={selected} recorder />
        </FadeIn>
      )}

      <div className="mt-6 rounded-2xl border border-gold-300/40 bg-gold-100/50 p-4 dark:border-gold-700/30 dark:bg-gold-900/15">
        <p className="flex items-center gap-1.5 text-xs font-extrabold text-gold-700 dark:text-gold-300">
          <Mic className="h-4 w-4" aria-hidden /> تدريب التلاوة
        </p>
        <p className="mt-1 text-[11px] leading-6 text-content-muted">
          بعد الاستماع لكل آية، افتح «تدرّب بصوتك» وسجّل تلاوتك. تُحفظ التسجيلات في IndexedDB على جهازك فقط،
          ويمكنك الرجوع إليها من صفحة التقدم. لا يُرسل أي صوت إلى خادم.
        </p>
        {!hydrated && <p className="mt-1 text-[10px] text-content-muted">جارٍ تحميل حالة الصوت…</p>}
      </div>
    </div>
  );
}
