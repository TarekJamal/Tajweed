'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { scheduleDailyReminder } from '@/lib/reminders';
import { todayKey } from '@/lib/utils';

/**
 * تذكير يومي اختياري عبر إشعارات المتصفح.
 * يعمل فقط عندما يكون التطبيق مفتوحًا أو مثبتًا، ولا يطلب الإذن تلقائيًا.
 */
export function ReminderAgent() {
  const reminder = useAppStore((s) => s.settings.reminder);

  useEffect(() => {
    if (!reminder.enabled) return;
    void scheduleDailyReminder(reminder.time);
  }, [reminder.enabled, reminder.time]);

  useEffect(() => {
    if (!reminder.enabled || typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const check = () => {
      const now = new Date();
      const current = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      if (current !== reminder.time) return;

      const key = `tagweed-reminder-${todayKey()}`;
      try {
        if (localStorage.getItem(key)) return;
        localStorage.setItem(key, '1');
      } catch {
        return;
      }

      try {
        new Notification('حان وقت مراجعة التجويد', {
          body: 'خصص دقائق قليلة اليوم لحفظ حروفك وتثبيت أحكامك. خطوة صغيرة كل يوم تصنع إتقانًا.',
          icon: '/icons/icon-192.png',
          tag: 'tagweed-reminder',
        });
      } catch {
        /* بعض المتصفحات تمنع إنشاء الإشعار مباشرة */
      }
    };

    check();
    const interval = window.setInterval(check, 30_000);
    return () => window.clearInterval(interval);
  }, [reminder.enabled, reminder.time]);

  return null;
}
