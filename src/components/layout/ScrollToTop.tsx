'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** يعيد التمرير لأعلى الصفحة عند الانتقال بين الصفحات. */
export function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}
