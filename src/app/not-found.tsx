import Link from 'next/link';
import { Compass, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
      <span className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-emerald-600 to-night-900 text-gold-200 shadow-float">
        <Compass className="h-9 w-9" aria-hidden />
      </span>
      <p className="mt-5 text-4xl font-extrabold tracking-tight">٤٠٤</p>
      <h1 className="mt-1 text-xl font-extrabold">الصفحة غير موجودة</h1>
      <p className="mt-2 max-w-sm text-sm leading-7 text-content-muted">
        ربما تغيّر الرابط أو حُذفت الصفحة. يمكنك العودة إلى الرئيسية أو استكشاف المسار التعليمي.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
        >
          <Home className="h-4 w-4" aria-hidden /> الرئيسية
        </Link>
        <Link
          href="/levels"
          className="inline-flex h-11 items-center gap-2 rounded-2xl border border-line bg-surface-2 px-5 text-sm font-bold text-content-muted hover:text-content"
        >
          <Search className="h-4 w-4" aria-hidden /> المسار التعليمي
        </Link>
      </div>
    </div>
  );
}
