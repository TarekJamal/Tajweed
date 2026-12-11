'use client';

import { useEffect } from 'react';

/**
 * تسجيل عامل الخدمة (Service Worker) وإدارة التحديثات.
 * يُسجّل في الإنتاج فقط حتى لا يتعارض مع تحديثات التطوير السريعة.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV !== 'production') return;

    let reloadOnController = false;

    const onControllerChange = () => {
      if (reloadOnController) window.location.reload();
    };

    const acceptUpdate = async () => {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (!registration?.waiting) {
          window.location.reload();
          return;
        }
        reloadOnController = true;
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        window.setTimeout(() => window.location.reload(), 1200);
      } catch {
        window.location.reload();
      }
    };

    const announceUpdate = () => window.dispatchEvent(new Event('tagweed:update'));

    const refresh = () => {
      navigator.serviceWorker
        .getRegistration()
        .then((registration) => registration?.update())
        .catch(() => undefined);
    };

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        if (registration.waiting && navigator.serviceWorker.controller) announceUpdate();
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          installing?.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) announceUpdate();
          });
        });
      } catch (error) {
        // لا نُفشل التطبيق إذا تعذّر تسجيل عامل الخدمة
        console.info('[PWA] تعذّر تسجيل عامل الخدمة', error);
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    window.addEventListener('tagweed:accept-update', acceptUpdate);
    void register();

    const interval = window.setInterval(refresh, 60 * 60 * 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      window.removeEventListener('tagweed:accept-update', acceptUpdate);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(interval);
    };
  }, []);

  return null;
}
