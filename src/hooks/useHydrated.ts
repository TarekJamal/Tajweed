'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';

/** هل تم استرجاع الحالة من IndexedDB؟ (لتجنب اختلاف SSR) */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (useAppStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const unsubFinish = useAppStore.persist.onFinishHydration(() => setHydrated(true));
    // في حال فشل الاسترجاع لأي سبب لا نُبقي الواجهة معلقة
    const timer = window.setTimeout(() => setHydrated(true), 2500);
    return () => {
      unsubFinish();
      window.clearTimeout(timer);
    };
  }, []);

  return hydrated;
}
