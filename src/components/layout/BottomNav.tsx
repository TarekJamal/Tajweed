'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, BookOpen, Home, Shapes, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

const items = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/levels', label: 'المسار', icon: BookOpen },
  { href: '/quiz', label: 'اختبر', icon: Target, center: true },
  { href: '/letters', label: 'الحروف', icon: Shapes },
  { href: '/progress', label: 'تقدمي', icon: BarChart3 },
];

/** شريط التنقل السفلي للجوال، مع زر اختبار مميّز في المنتصف. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="التنقل السريع"
      className="glass-strong fixed inset-x-0 bottom-0 z-40 border-t border-line/70 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid h-[4.35rem] max-w-lg grid-cols-5 items-center px-1.5">
        {items.map((item) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          const Icon = item.icon;
          if (item.center) {
            return (
              <li key={item.href} className="relative flex justify-center">
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'btn-press -mt-6 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-gold-400 via-gold-500 to-gold-700 text-night-900 shadow-gold ring-4 ring-surface',
                    active && 'ring-gold-300/60',
                  )}
                  aria-label={item.label}
                >
                  <Icon className="h-6 w-6" strokeWidth={2.2} aria-hidden />
                  <span className="sr-only">{item.label}</span>
                </Link>
                <span className="absolute -bottom-0.5 text-[9px] font-bold text-content-muted">{item.label}</span>
              </li>
            );
          }
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'btn-press flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-[10px] font-bold transition-colors',
                  active ? 'text-emerald-700 dark:text-emerald-300' : 'text-content-muted hover:text-content',
                )}
              >
                <span
                  className={cn(
                    'grid h-8 w-12 place-items-center rounded-xl transition-colors',
                    active && 'bg-emerald-600/10',
                  )}
                >
                  <Icon className="h-[1.2rem] w-[1.2rem]" strokeWidth={active ? 2.4 : 1.9} aria-hidden />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
