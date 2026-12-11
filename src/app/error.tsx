'use client';

import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
      <span className="grid h-20 w-20 place-items-center rounded-3xl bg-rose-500/10 text-rose-600 dark:text-rose-300">
        <AlertTriangle className="h-9 w-9" aria-hidden />
      </span>
      <h1 className="mt-5 text-xl font-extrabold">حدث خطأ غير متوقع</h1>
      <p className="mt-2 max-w-sm text-sm leading-7 text-content-muted">
        جرّب إعادة تحميل الصفحة. إذا استمرت المشكلة فأعد فتح التطبيق أو أعد ضبط التقدم من الإعدادات.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
      >
        <RefreshCw className="h-4 w-4" aria-hidden /> إعادة المحاولة
      </button>
    </div>
  );
}
