'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bell,
  BellRing,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Database,
  Download,
  Info,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  Settings,
  Smartphone,
  Sun,
  Trash2,
  Type,
  Upload,
  Volume2,
  Zap,
} from 'lucide-react';
import type { ThemeMode } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { getStorageUsage, listRecordings } from '@/lib/db';
import { applyBackup, exportBackup, readBackupFile, type ImportResult } from '@/lib/backup';
import { downloadReminderIcs, supportsScheduledNotifications } from '@/lib/reminders';
import { arNumber, cn } from '@/lib/utils';
import { playSfx } from '@/lib/audio';
import { PageHeader } from '@/components/ui/PageHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Toggle } from '@/components/ui/Toggle';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { FadeIn } from '@/components/ui/AnimationWrapper';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const themeOptions = [
  { value: 'system' as ThemeMode, label: 'تلقائي', icon: <Monitor className="h-3.5 w-3.5" aria-hidden /> },
  { value: 'light' as ThemeMode, label: 'فاتح', icon: <Sun className="h-3.5 w-3.5" aria-hidden /> },
  { value: 'dark' as ThemeMode, label: 'داكن', icon: <Moon className="h-3.5 w-3.5" aria-hidden /> },
];

const scaleOptions = [
  { value: '0.9', label: 'صغير' },
  { value: '1', label: 'عادي' },
  { value: '1.1', label: 'كبير' },
  { value: '1.25', label: 'أكبر' },
];

function formatBytes(bytes: number): string {
  if (!bytes) return '٠ بايت';
  const units = ['بايت', 'ك.ب', 'م.ب', 'ج.ب'];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** index;
  return `${arNumber(Math.round(value * 10) / 10)} ${units[index]}`;
}

export function SettingsView() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetProgress = useAppStore((s) => s.resetProgress);

  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null);
  const [recordingsCount, setRecordingsCount] = useState(0);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [status, setStatus] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [importPreview, setImportPreview] = useState<Extract<ImportResult, { ok: true }> | null>(null);
  const [importError, setImportError] = useState('');
  const [scheduledReminders, setScheduledReminders] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isIOS = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return /iPad|iPhone|iPod/.test(navigator.userAgent);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('Notification' in window) setPermission(Notification.permission);
    else setPermission('unsupported');
    setStandalone(
      window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone),
    );
    setScheduledReminders(supportsScheduledNotifications());

    void getStorageUsage().then(setStorage);
    void listRecordings()
      .then((rows) => setRecordingsCount(rows.length))
      .catch(() => setRecordingsCount(0));

    const handler = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const requestPermission = async (): Promise<NotificationPermission | 'unsupported'> => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      return Notification.permission;
    }
  };

  const handleReminderToggle = async (enabled: boolean) => {
    if (!enabled) {
      updateSettings({ reminder: { enabled: false, time: settings.reminder.time } });
      setStatus('تم إيقاف التذكير اليومي.');
      return;
    }
    const result = permission === 'granted' ? 'granted' : await requestPermission();
    if (result !== 'granted') {
      updateSettings({ reminder: { enabled: false, time: settings.reminder.time } });
      setStatus('لم يُمنح إذن الإشعارات. يمكنك تفعيله من إعدادات المتصفح.');
      return;
    }
    updateSettings({ reminder: { enabled: true, time: settings.reminder.time } });
    setStatus(
      scheduledReminders
        ? 'تم تفعيل التذكير. سيُجدول إشعار يومي في المتصفح، مع بقاء بديل التقويم متاحًا.'
        : 'تم تفعيل التذكير داخل التطبيق. للإشعار والتطبيق مغلق، أضف التذكير إلى تقويم جهازك.',
    );
  };

  const handleExportBackup = () => {
    try {
      const backup = exportBackup();
      setStatus(
        `تم تصدير نسخة احتياطية: ${arNumber(backup.progress.xp)} نقطة خبرة و${arNumber(
          Object.keys(backup.progress.lessons).length,
        )} درسًا.`,
      );
      playSfx('success');
    } catch {
      setStatus('تعذّر إنشاء النسخة الاحتياطية. حاول مرة أخرى.');
    }
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setImportBusy(true);
    setImportError('');
    setImportPreview(null);
    const result = await readBackupFile(file);
    setImportBusy(false);
    if (result.ok) setImportPreview(result);
    else setImportError(result.error);
    setImportOpen(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const confirmImport = () => {
    if (!importPreview) return;
    applyBackup(importPreview.backup);
    setImportOpen(false);
    setStatus(
      `تم استيراد التقدم: ${arNumber(importPreview.summary.xp)} نقطة خبرة و${arNumber(
        importPreview.summary.lessons,
      )} درسًا.`,
    );
    setImportPreview(null);
    playSfx('success');
  };

  const handleCalendarReminder = () => {
    downloadReminderIcs(settings.reminder.time);
    setStatus('تم تنزيل ملف تقويم. افتحه لإضافة تذكير يومي متكرر يعمل حتى دون فتح التطبيق.');
  };

  const handleInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice.catch(() => null);
    if (choice?.outcome === 'accepted') setStatus('جارٍ تثبيت التطبيق…');
    setInstallEvent(null);
  };

  const handleReset = () => {
    resetProgress();
    setResetOpen(false);
    setStatus('تمت إعادة التقدم والبدء من جديد.');
    playSfx('whoosh');
  };

  return (
    <div className="readable-text">
      <PageHeader
        eyebrow="الإعدادات"
        title="خصّص تجربتك"
        description="تحكم في المظهر والأصوات وحجم الخط والتذكير اليومي. تُحفظ الإعدادات على جهازك وتعمل دون اتصال."
        icon="settings"
        color="#0B6E4F"
        action={
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface-2 px-3 py-2.5">
            <Settings className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
            <div className="text-xs">
              <p className="font-bold">تُحفظ محليًا</p>
              <p className="text-content-muted">دون حساب أو خادم</p>
            </div>
          </div>
        }
      />

      {status && (
        <div
          className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-600/[0.07] p-3 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
          {status}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* المظهر */}
        <FadeIn>
          <section className="card-surface rounded-3xl p-4 sm:p-5" aria-label="المظهر">
            <SectionTitle icon={<Palette className="h-4 w-4" aria-hidden />} title="المظهر" hint="الوضع الليلي تلقائيًا حسب النظام" />
            <div className="mt-3">
              <SegmentedControl
                label="وضع العرض"
                options={themeOptions}
                value={settings.theme}
                onChange={(value) => updateSettings({ theme: value })}
              />
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <Toggle
                checked={settings.reduceMotion}
                onChange={(value) => updateSettings({ reduceMotion: value })}
                label="تقليل الحركة"
                description="إيقاف أغلب الحركات والانتقالات لتجربة أهدأ."
              />
              <Toggle
                checked={settings.showTajweedColors}
                onChange={(value) => updateSettings({ showTajweedColors: value })}
                label="تلوين أحكام التجويد"
                description="إظهار ألوان الأحكام داخل الآيات القرآنية."
              />
              <Toggle
                checked={settings.showTajweedPatterns}
                onChange={(value) => updateSettings({ showTajweedPatterns: value })}
                label="علامات غير لونية للأحكام"
                description="تسطير ونقش على كلمات الأحكام، لتمييزها دون الاعتماد على اللون."
              />
            </div>
          </section>
        </FadeIn>

        {/* الصوت */}
        <FadeIn delay={0.05}>
          <section className="card-surface rounded-3xl p-4 sm:p-5" aria-label="الصوت">
            <SectionTitle icon={<Volume2 className="h-4 w-4" aria-hidden />} title="الصوت" hint="مؤثرات قصيرة ونطق الحروف" />
            <div className="mt-2">
              <Toggle
                checked={settings.sound}
                onChange={(value) => updateSettings({ sound: value })}
                label="تشغيل الصوت"
                description="المؤثرات الصوتية والنطق وتلاوات الآيات."
              />
            </div>

            <label className={cn('mt-1 block', !settings.sound && 'opacity-60')}>
              <span className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-content-muted">
                <span>مستوى الصوت</span>
                <span className="tabular-nums">{arNumber(Math.round(settings.volume * 100))}٪</span>
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.volume}
                disabled={!settings.sound}
                onChange={(event) => updateSettings({ volume: Number(event.target.value) })}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-3 accent-emerald-600"
                aria-label="مستوى الصوت"
              />
            </label>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  playSfx('success');
                  setStatus('تم تشغيل نغمة تجريبية.');
                }}
                icon={<Volume2 className="h-3.5 w-3.5" aria-hidden />}
                disabled={!settings.sound}
              >
                تجربة الصوت
              </Button>
              <span className="text-[10px] text-content-muted">
                القارئ: مشاري العفاسي (تلاوات محفوظة محليًا)
              </span>
            </div>

            <div className="mt-4 border-t border-line pt-3">
              <span className="mb-1.5 flex items-center gap-1 text-[11px] font-bold text-content-muted">
                <Type className="h-3.5 w-3.5" aria-hidden /> حجم الخط
              </span>
              <SegmentedControl
                label="حجم الخط"
                size="sm"
                options={scaleOptions}
                value={String(settings.fontScale)}
                onChange={(value) => updateSettings({ fontScale: Number(value) })}
              />
            </div>
          </section>
        </FadeIn>

        {/* التذكير */}
        <FadeIn delay={0.1}>
          <section className="card-surface rounded-3xl p-4 sm:p-5" aria-label="التذكير اليومي">
            <SectionTitle icon={<BellRing className="h-4 w-4" aria-hidden />} title="التذكير اليومي" hint="إشعار واحد في الوقت الذي تختاره" />
            <div className="mt-2">
              <Toggle
                checked={settings.reminder.enabled}
                onChange={(value) => void handleReminderToggle(value)}
                label="تفعيل التذكير"
                description="إشعار داخل التطبيق، وربما إشعار مجدول في المتصفحات الداعمة."
              />
            </div>

            <label className="mt-1 flex items-center justify-between gap-3 py-2">
              <span className="text-xs font-semibold">وقت التذكير</span>
              <input
                type="time"
                value={settings.reminder.time}
                onChange={(event) =>
                  updateSettings({ reminder: { enabled: settings.reminder.enabled, time: event.target.value } })
                }
                className="h-10 rounded-xl border border-line bg-surface px-3 text-sm font-bold tabular-nums outline-none focus:border-emerald-500/60"
                aria-label="وقت التذكير اليومي"
              />
            </label>

            <div className="mt-2 flex items-center gap-2 rounded-xl bg-surface-3/60 p-2.5 text-[10px] leading-5 text-content-muted">
              <Bell className="h-3.5 w-3.5 shrink-0 text-gold-500" aria-hidden />
              {permission === 'granted'
                ? scheduledReminders
                  ? 'إذن الإشعارات ممنوح، وهذا المتصفح يدعم الجدولة. يبقى بديل التقويم الأكثر موثوقية.'
                  : 'إذن الإشعارات ممنوح، لكن المتصفح لا يدعم الإشعار المجدول والتطبيق مغلق. استخدم بديل التقويم.'
                : permission === 'denied'
                  ? 'إذن الإشعارات مرفوض. فعّله من إعدادات المتصفح، أو استخدم بديل التقويم.'
                  : permission === 'unsupported'
                    ? 'متصفحك لا يدعم الإشعارات. استخدم بديل التقويم أدناه.'
                    : 'سيُطلب إذن الإشعارات عند تفعيل التذكير.'}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleCalendarReminder}
                icon={<CalendarPlus className="h-3.5 w-3.5" aria-hidden />}
              >
                أضف التذكير إلى التقويم
              </Button>
              <span className="text-[10px] text-content-muted">ملف ICS متكرر يوميًا</span>
            </div>

            <p className="mt-2 text-[10px] leading-5 text-content-muted">
              لا يوجد خادم إشعارات في هذا التطبيق، لذا لا يمكن ضمان إشعار النظام عندما يكون التطبيق مغلقًا في
              كل المتصفحات. ملف التقويم هو البديل الموثوق.
            </p>
          </section>
        </FadeIn>

        {/* التطبيق والتخزين */}
        <FadeIn delay={0.15}>
          <section className="card-surface rounded-3xl p-4 sm:p-5" aria-label="التطبيق والتخزين">
            <SectionTitle icon={<Smartphone className="h-4 w-4" aria-hidden />} title="التطبيق والتخزين" hint="ثبّت التطبيق واستعرض مساحة البيانات" />

            <div className="mt-3 rounded-2xl border border-line bg-surface p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-300">
                    <Download className="h-4 w-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold">تثبيت التطبيق</p>
                    <p className="text-[10px] text-content-muted">
                      {standalone ? 'التطبيق مثبت ويعمل كتطبيق مستقل.' : 'أضف تجويد إلى شاشتك الرئيسية.'}
                    </p>
                  </div>
                </div>
                {standalone ? (
                  <span className="rounded-full bg-emerald-600/10 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    مثبت
                  </span>
                ) : installEvent ? (
                  <Button size="sm" variant="soft" onClick={() => void handleInstall()}>
                    تثبيت
                  </Button>
                ) : (
                  <span className="text-[10px] text-content-muted">
                    {isIOS ? 'شارك ← إضافة إلى الشاشة الرئيسية' : 'من قائمة المتصفح'}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-surface p-2.5">
                <p className="text-[9px] text-content-muted">المساحة المستخدمة</p>
                <p className="mt-0.5 text-xs font-extrabold">
                  {storage ? formatBytes(storage.usage) : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface p-2.5">
                <p className="text-[9px] text-content-muted">التسجيلات المحفوظة</p>
                <p className="mt-0.5 text-xs font-extrabold">{arNumber(recordingsCount)}</p>
              </div>
            </div>

            <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-5 text-content-muted">
              <Database className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              يُخزّن التطبيق التقدم والإعدادات والتسجيلات في IndexedDB على جهازك. لا توجد حسابات ولا
              مزامنة سحابية.
            </p>
          </section>
        </FadeIn>
      </div>

      {/* النسخة الاحتياطية */}
      <FadeIn>
        <section
          className="card-surface mt-4 rounded-3xl p-4 sm:p-5"
          aria-labelledby="settings-backup"
        >
          <SectionTitle
            icon={<Database className="h-4 w-4" aria-hidden />}
            title="النسخة الاحتياطية"
            hint="تصدير واستيراد التقدم والإعدادات"
          />
          <p className="mt-2 text-[11px] leading-6 text-content-muted">
            احفظ تقدمك في ملف JSON على جهازك، أو انقله إلى جهاز آخر. الملف يشمل نقاط الخبرة والدروس
            والاختبارات والشارات والسلاسل والإعدادات، ولا يشمل التسجيلات الصوتية.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface-2 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-extrabold">
                <Download className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
                تصدير نسخة
              </p>
              <p className="mt-1 text-[10px] leading-5 text-content-muted">
                ينزّل ملفًا باسم يبدأ بـ tagweed-progress. احتفظ به في مكان آمن.
              </p>
              <Button
                size="sm"
                variant="soft"
                className="mt-2.5"
                onClick={handleExportBackup}
                icon={<Download className="h-3.5 w-3.5" aria-hidden />}
              >
                تصدير التقدم
              </Button>
            </div>

            <div className="rounded-2xl border border-line bg-surface-2 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-extrabold">
                <Upload className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden />
                استيراد نسخة
              </p>
              <p className="mt-1 text-[10px] leading-5 text-content-muted">
                يقرأ الملف ويتحقق منه قبل الاستبدال، ويطلب تأكيدك.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(event) => void handleImportFile(event.target.files?.[0])}
                aria-label="اختر ملف نسخة احتياطية JSON"
              />
              <Button
                size="sm"
                variant="outline"
                className="mt-2.5"
                disabled={importBusy}
                onClick={() => fileInputRef.current?.click()}
                icon={<Upload className="h-3.5 w-3.5" aria-hidden />}
              >
                {importBusy ? 'جارٍ قراءة الملف…' : 'اختر ملفًا'}
              </Button>
            </div>
          </div>

          <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-5 text-content-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            الاستيراد يستبدل التقدم الحالي بعد التأكيد. لا تُرفع بياناتك إلى أي خادم.
          </p>
        </section>
      </FadeIn>

      {/* معلومات وإعادة الضبط */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <FadeIn>
          <section className="card-surface rounded-3xl p-4 sm:p-5" aria-label="حول التطبيق">
            <SectionTitle icon={<Info className="h-4 w-4" aria-hidden />} title="حول تجويد" hint="الإصدار ١٫١" />
            <p className="mt-2 text-[11px] leading-6 text-content-muted">
              تطبيق عربي تفاعلي لتعلم التجويد: الحروف وأشكالها وحركاتها، المخارج السبعة عشر، الصفات
              اللازمة والعارضة، أحكام النون والميم والمدود والقلقلة والتفخيم، مع تطبيق قرآني واختبارات
              وشهادة إتمام. يعمل دون اتصال بعد أول زيارة.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {['يعمل دون اتصال', 'بدون تتبع', 'بيانات محلية', 'مجاني'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-emerald-500/25 bg-emerald-600/[0.07] px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                >
                  {tag}
                </span>
              ))}
            </div>
            <Link
              href="/methodology"
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 text-[11px] font-bold text-purple-700 hover:bg-purple-500/15 dark:text-purple-300"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden />
              المنهج والمراجع وحالة المراجعة
            </Link>
          </section>
        </FadeIn>

        <FadeIn delay={0.05}>
          <section className="card-surface rounded-3xl border-rose-500/20 p-4 sm:p-5" aria-label="إعادة ضبط التقدم">
            <SectionTitle
              icon={<Zap className="h-4 w-4" aria-hidden />}
              title="إعادة ضبط التقدم"
              hint="لا يمكن التراجع عن هذا الإجراء"
            />
            <p className="mt-2 text-[11px] leading-6 text-content-muted">
              سيُحذف كل التقدم: نقاط الخبرة، الدروس، الاختبارات، الشارات، والسلاسل. تبقى إعداداتك
              وتسجيلاتك الصوتية كما هي.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => setResetOpen(true)}
                icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden />}
              >
                إعادة ضبط التقدم
              </Button>
              <span className="flex items-center gap-1 text-[10px] text-content-muted">
                <AlertTriangle className="h-3 w-3 text-rose-500" aria-hidden />
                سيبدأ كل شيء من الصفر
              </span>
            </div>
          </section>
        </FadeIn>
      </div>

      <Modal
        open={importOpen}
        onClose={() => {
          setImportOpen(false);
          setImportPreview(null);
          setImportError('');
        }}
        title={importPreview ? 'استيراد نسخة احتياطية؟' : 'تعذّر استيراد الملف'}
        description={
          importPreview
            ? 'راجع البيانات، ثم أكّد استبدال التقدم الحالي.'
            : 'تحقق من أن الملف نسخة تجويد صالحة ثم حاول مرة أخرى.'
        }
        footer={
          importPreview ? (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setImportOpen(false);
                  setImportPreview(null);
                }}
              >
                إلغاء
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={confirmImport}
                icon={<Upload className="h-3.5 w-3.5" aria-hidden />}
              >
                استبدال التقدم
              </Button>
            </div>
          ) : (
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => {
                  setImportOpen(false);
                  setImportError('');
                }}
              >
                حسنًا
              </Button>
            </div>
          )
        }
      >
        {importError && (
          <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs leading-6 text-rose-700 dark:text-rose-300">
            {importError}
          </p>
        )}
        {importPreview && (
          <div className="space-y-3">
            <p className="text-sm leading-7 text-content-muted">
              سيُستبدل التقدم الحالي على هذا الجهاز بالبيانات التالية. لا يمكن التراجع إلا إذا صدّرت نسخة أولًا.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-surface-2 p-2.5">
                <p className="text-[9px] text-content-muted">نقاط الخبرة</p>
                <p className="mt-0.5 text-sm font-extrabold">{arNumber(importPreview.summary.xp)}</p>
              </div>
              <div className="rounded-xl border border-line bg-surface-2 p-2.5">
                <p className="text-[9px] text-content-muted">الدروس</p>
                <p className="mt-0.5 text-sm font-extrabold">{arNumber(importPreview.summary.lessons)}</p>
              </div>
              <div className="rounded-xl border border-line bg-surface-2 p-2.5">
                <p className="text-[9px] text-content-muted">الاختبارات</p>
                <p className="mt-0.5 text-sm font-extrabold">{arNumber(importPreview.summary.quizzes)}</p>
              </div>
              <div className="rounded-xl border border-line bg-surface-2 p-2.5">
                <p className="text-[9px] text-content-muted">الشارات</p>
                <p className="mt-0.5 text-sm font-extrabold">{arNumber(importPreview.summary.badges)}</p>
              </div>
            </div>
            <p className="text-[10px] text-content-muted">
              تاريخ التصدير:{' '}
              {importPreview.summary.exportedAt
                ? new Date(importPreview.summary.exportedAt).toLocaleString('ar-EG', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })
                : 'غير محدد'}
            </p>
            <p className="flex items-start gap-1.5 rounded-xl border border-gold-300/40 bg-gold-100/40 p-2.5 text-[10px] leading-5 dark:border-gold-700/30 dark:bg-gold-900/15">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600 dark:text-gold-400" aria-hidden />
              التسجيلات الصوتية لا تُستورد ولا تُستبدل، وتبقى كما هي على هذا الجهاز.
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="إعادة ضبط التقدم؟"
        description="سيُحذف تقدمك وشاراتك وسلاسلك نهائيًا من هذا الجهاز."
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setResetOpen(false)}>
              إلغاء
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleReset}
              icon={<Trash2 className="h-3.5 w-3.5" aria-hidden />}
            >
              نعم، أعد الضبط
            </Button>
          </div>
        }
      >
        <p className="text-sm leading-7 text-content-muted">
          تبقى الإعدادات الحالية (المظهر والصوت والتذكير) والتسجيلات الصوتية دون تغيير. يمكنك البدء من
          جديد في أي وقت.
        </p>
      </Modal>
    </div>
  );
}

function SectionTitle({ icon, title, hint }: { icon: ReactNode; title: string; hint?: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-300">
        {icon}
      </span>
      <div>
        <h2 className="text-sm font-extrabold leading-tight">{title}</h2>
        {hint && <p className="mt-0.5 text-[10px] text-content-muted">{hint}</p>}
      </div>
    </div>
  );
}
