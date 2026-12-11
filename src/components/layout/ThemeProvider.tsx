'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/lib/store';

/**
 * يطبّق السمة (فاتح/داكن/تلقائي) وحجم الخط وتقليل الحركة على عنصر html.
 * يكتب السمة في localStorage لتفادي وميض الشاشة قبل تحميل React.
 */
export function ThemeProvider() {
  const theme = useAppStore((s) => s.settings.theme);
  const fontScale = useAppStore((s) => s.settings.fontScale);
  const reduceMotion = useAppStore((s) => s.settings.reduceMotion);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      root.classList.toggle('dark', dark);
      root.style.colorScheme = dark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#12121F' : '#0B6E4F');
    };

    applyTheme();
    try {
      localStorage.setItem('tagweed-theme', theme);
      localStorage.setItem('tagweed-scale', String(fontScale));
    } catch {
      /* التخزين المحلي قد يكون معطلًا */
    }

    if (theme === 'system') {
      media.addEventListener('change', applyTheme);
      return () => media.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
    try {
      localStorage.setItem('tagweed-scale', String(fontScale));
    } catch {
      /* تجاهل */
    }
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduceMotion ? 'true' : 'false';
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

  return null;
}

/** سكربت صغير يُحقن في <head> لتطبيق السمة قبل أول رسم. */
export const themeInitScript = `
(function(){
  try {
    var theme = localStorage.getItem('tagweed-theme') || 'system';
    var dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    var scale = parseFloat(localStorage.getItem('tagweed-scale') || '1');
    if (scale && scale >= 0.85 && scale <= 1.35) document.documentElement.style.setProperty('--font-scale', String(scale));
  } catch (e) {}
})();
`;
