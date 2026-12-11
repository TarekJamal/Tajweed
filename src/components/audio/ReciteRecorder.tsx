'use client';

import { useState } from 'react';
import { Check, Mic, RotateCcw, Square, Trash2 } from 'lucide-react';
import { useRecorder } from '@/hooks/useRecorder';
import { saveRecording } from '@/lib/db';
import { cn } from '@/lib/utils';
import { arNumber } from '@/lib/utils';

/**
 * مسجّل تلاوة المستخدم: يسجل صوتًا، يتيح الاستماع، ويحفظ النسخة في IndexedDB.
 * اختياري حسب دعم المتصفح وإذن الميكروفون.
 */
export function ReciteRecorder({
  surahId,
  ayahNumber,
  title,
  className,
}: {
  surahId: string;
  ayahNumber: number;
  title: string;
  className?: string;
}) {
  const { status, error, blob, url, seconds, start, stop, reset } = useRecorder();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!blob) return;
    setSaving(true);
    try {
      await saveRecording({
        surahId,
        ayahNumber,
        title,
        blob,
        duration: seconds,
        createdAt: Date.now(),
      });
      setSaved(true);
    } catch {
      /* التخزين قد يكون ممتلئًا */
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={cn('rounded-2xl border border-line bg-surface-2/70 p-3', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-content-muted">تدرّب بصوتك</span>
        <div className="mr-auto flex items-center gap-1.5">
          {status === 'recording' ? (
            <button
              type="button"
              onClick={stop}
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white"
            >
              <Square className="h-3.5 w-3.5" fill="currentColor" aria-hidden />
              إيقاف {arNumber(seconds)}ث
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600/10 px-3 text-xs font-bold text-emerald-700 hover:bg-emerald-600/20 dark:text-emerald-300"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden />
              سجّل
            </button>
          )}

          {url && (
            <>
              <audio
                src={url}
                controls
                preload="metadata"
                className="h-9 max-w-[190px] rounded-xl"
                aria-label="تشغيل التسجيل"
              />
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || saved}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-2.5 text-xs font-bold text-emerald-700 disabled:opacity-60 dark:text-emerald-300"
              >
                {saved ? <Check className="h-3.5 w-3.5" aria-hidden /> : null}
                {saved ? 'محفوظ' : saving ? 'يحفظ…' : 'احفظ'}
              </button>
              <button
                type="button"
                onClick={() => {
                  reset();
                  setSaved(false);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line text-content-muted hover:bg-surface-3"
                aria-label="حذف التسجيل"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
              </button>
            </>
          )}
          {status === 'ready' && !saved && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line text-content-muted hover:bg-surface-3"
              aria-label="إعادة التسجيل"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            </button>
          )}
        </div>
      </div>

      {error && <p className="mt-2 text-[11px] text-rose-600 dark:text-rose-400">{error}</p>}
      {status === 'recording' && (
        <div className="mt-2 flex items-center gap-2 text-[11px] text-content-muted">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-600" />
          </span>
          يسجّل الآن… تحدث بوضوح ثم اضغط إيقاف.
        </div>
      )}
      {saved && <p className="mt-2 text-[11px] text-emerald-700 dark:text-emerald-300">تم حفظ التسجيل محليًا على جهازك.</p>}
    </div>
  );
}
