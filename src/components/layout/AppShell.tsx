import type { ReactNode } from 'react';
import Link from 'next/link';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

/** الهيكل العام: شريط علوي، محتوى، تذييل، وشريط تنقل سفلي للجوال. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[90] focus:rounded-xl focus:bg-emerald-700 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        تجاوز إلى المحتوى
      </a>

      <Header />

      <main id="main-content" className="mx-auto w-full max-w-7xl px-3 pb-32 pt-5 sm:px-5 lg:px-8 lg:pb-16">
        {children}
      </main>

      <footer className="mx-auto w-full max-w-7xl px-4 pb-28 sm:px-6 lg:pb-8">
        <div className="divider-gold mb-4" />
        <div className="flex flex-col items-center justify-between gap-2 text-center text-[11px] text-content-muted sm:flex-row sm:text-right">
          <p>تجويد — رحلة إتقان التلاوة. صُنع لخدمة كتاب الله.</p>
          <nav aria-label="روابط التذييل" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link href="/levels" className="hover:text-content">المسار التعليمي</Link>
            <Link href="/methodology" className="hover:text-content">المنهج والمراجع</Link>
            <Link href="/certificate" className="hover:text-content">الشهادة</Link>
            <Link href="/settings" className="hover:text-content">الإعدادات</Link>
          </nav>
        </div>
      </footer>

      <BottomNav />
    </div>
  );
}
