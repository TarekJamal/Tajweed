'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { playSfx } from '@/lib/audio';
import type { NotificationKind } from '@/lib/types';
import { GameIcon } from '@/components/ui/GameIcon';
import { cn } from '@/lib/utils';

const styles: Record<NotificationKind, { ring: string; badge: string }> = {
  xp: { ring: 'border-gold-400/40', badge: 'bg-gold-400/15 text-gold-700 dark:text-gold-300' },
  badge: { ring: 'border-gold-400/50', badge: 'bg-gradient-to-br from-gold-400 to-gold-600 text-night-900' },
  level: { ring: 'border-emerald-500/40', badge: 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300' },
  info: { ring: 'border-line', badge: 'bg-surface-3 text-content-muted' },
  success: { ring: 'border-emerald-500/40', badge: 'bg-emerald-600 text-white' },
  streak: { ring: 'border-orange-400/40', badge: 'bg-orange-500/15 text-orange-600 dark:text-orange-300' },
};

/** إشعارات داخل التطبيق للخبرة والشارات وإتمام المستويات. */
export function NotificationCenter() {
  const notifications = useAppStore((s) => s.notifications);
  const dismissNotification = useAppStore((s) => s.dismissNotification);
  const scheduled = useRef<Set<string>>(new Set());
  const previousIds = useRef<string[]>([]);

  // جدولة الإخفاء التلقائي
  useEffect(() => {
    notifications.forEach((notification) => {
      if (scheduled.current.has(notification.id)) return;
      scheduled.current.add(notification.id);
      window.setTimeout(() => {
        dismissNotification(notification.id);
        scheduled.current.delete(notification.id);
      }, 5600);
    });
  }, [notifications, dismissNotification]);

  // نغمة قصيرة عند وصول إشعار جديد
  useEffect(() => {
    const newOnes = notifications.filter((n) => !previousIds.current.includes(n.id));
    previousIds.current = notifications.map((n) => n.id);
    if (!newOnes.length) return;
    const kind = newOnes[newOnes.length - 1].kind;
    if (kind === 'badge') playSfx('badge');
    else if (kind === 'success' || kind === 'level') playSfx('success');
    else if (kind === 'xp') playSfx('xp');
    else playSfx('tap');
  }, [notifications]);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-[4.6rem] z-[70] flex flex-col items-center gap-2 px-3 sm:items-end sm:px-5"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence initial={false}>
        {notifications.map((notification) => {
          const style = styles[notification.kind] ?? styles.info;
          return (
            <motion.div
              key={notification.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className={cn(
                'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-surface-2/95 p-3 shadow-float backdrop-blur',
                style.ring,
              )}
              role="status"
            >
              <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', style.badge)}>
                <GameIcon name={notification.icon ?? 'star'} size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-5">{notification.title}</p>
                {notification.message && (
                  <p className="mt-0.5 text-[11px] leading-5 text-content-muted">{notification.message}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissNotification(notification.id)}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-content-muted transition-colors hover:bg-surface-3 hover:text-content"
                aria-label="إغلاق الإشعار"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
