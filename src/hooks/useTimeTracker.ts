'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/lib/store';

/**
 * يحتسب وقت التعلم: يضيف دقيقة واحدة كل 60 ثانية طالما الصفحة مرئية.
 * يُستخدم في صفحات الدروس والتلاوة فقط.
 */
export function useTimeTracker(enabled = true): void {
  const addMinutes = useAppStore((s) => s.addMinutes);

  useEffect(() => {
    if (!enabled) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') addMinutes(1);
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [addMinutes, enabled]);
}
