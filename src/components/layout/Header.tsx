'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Flame,
  Home,
  Moon,
  Settings,
  Shapes,
  Star,
  Sun,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { arNumber, cn } from '@/lib/utils';
import { IconButton } from '@/components/ui/Button';

const links = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/levels', label: 'المسار', icon: BookOpen },
  { href: '/letters', label: 'الحروف', icon: Shapes },
  { href: '/articulation', label: 'المخارج', icon: Target },
  { href: '/quran', label: 'القرآن', icon: BookOpen },
  { href: '/quiz', label: 'الاختبارات', icon: Target },
  { href: '/progress', label: 'تقدمي', icon: BarChart3 },
];

/** الشريط العلوي: الهوية، التنقل على الشاشات الكبيرة، ومؤشرات التقدم السريعة. */
export function Header() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const xp = useAppStore((s) => s.xp);
  const streak = useAppStore((s) => s.streak.current);
  const theme = useAppStore((s) => s.settings.theme);
  const sound = useAppStore((s) => s.settings.sound);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, [theme]);

  const toggleTheme = () => {
    const nextDark = !document.documentElement.classList.contains('dark');
    updateSettings({ theme: nextDark ? 'dark' : 'light' });
    setDark(nextDark);
  };

  return (
    <header className="glass-strong sticky top-0 z-40 border-x-0 border-t-0 border-b border-line/70">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-2 px-3 sm:px-5 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5 rounded-2xl" aria-label="تجويد — الصفحة الرئيسية">
          <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-800 to-night-900 shadow-soft ring-1 ring-inset ring-gold-400/40">
            <span className="pattern-stars absolute inset-0 opacity-40" aria-hidden />
            <span className="quran relative text-[1.55rem] font-bold leading-none text-gold-200">ت</span>
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-lg font-extrabold tracking-tight">تجويد</span>
            <span className="block text-[10px] font-medium text-content-muted">رحلة إتقان التلاوة</span>
          </span>
        </Link>

        <nav aria-label="التنقل الرئيسي" className="mr-2 hidden items-center gap-0.5 lg:flex">
          {links.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors',
                  active
                    ? 'bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                    : 'text-content-muted hover:bg-surface-3 hover:text-content',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="mr-auto flex items-center gap-1">
          <Link
            href="/progress"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-2.5 text-xs font-bold text-content-muted transition-colors hover:text-content"
            aria-label={`السلسلة الحالية ${hydrated ? arNumber(streak) : '—'} أيام`}
          >
            <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden />
            <span className="tabular-nums">{hydrated ? arNumber(streak) : '—'}</span>
          </Link>
          <Link
            href="/progress"
            className="hidden h-9 items-center gap-1.5 rounded-xl border border-gold-400/30 bg-gold-400/10 px-2.5 text-xs font-extrabold text-gold-700 transition-colors hover:bg-gold-400/20 sm:inline-flex dark:text-gold-300"
            aria-label={`نقاط الخبرة ${hydrated ? arNumber(xp) : '—'}`}
          >
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
            <span className="tabular-nums">{hydrated ? arNumber(xp) : '—'}</span>
            <span className="hidden text-[10px] font-bold opacity-70 xl:inline">XP</span>
          </Link>

          <IconButton
            label={sound ? 'كتم الصوت' : 'تفعيل الصوت'}
            size="sm"
            onClick={() => updateSettings({ sound: !sound })}
            aria-pressed={sound}
          >
            {sound ? <Volume2 className="h-[1.1rem] w-[1.1rem]" aria-hidden /> : <VolumeX className="h-[1.1rem] w-[1.1rem]" aria-hidden />}
          </IconButton>
          <IconButton label="تبديل الوضع الليلي" size="sm" onClick={toggleTheme} aria-pressed={dark}>
            {dark ? <Sun className="h-[1.1rem] w-[1.1rem]" aria-hidden /> : <Moon className="h-[1.1rem] w-[1.1rem]" aria-hidden />}
          </IconButton>
          <Link
            href="/settings"
            className={cn(
              'btn-press grid h-9 w-9 place-items-center rounded-2xl text-content-muted transition-colors hover:bg-surface-3 hover:text-content',
              pathname.startsWith('/settings') && 'bg-emerald-600/10 text-emerald-700 dark:text-emerald-300',
            )}
            aria-label="الإعدادات"
            title="الإعدادات"
          >
            <Settings className="h-[1.1rem] w-[1.1rem]" aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  );
}
