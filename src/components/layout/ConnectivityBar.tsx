'use client';

import { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

/** شريط صغير يوضح حالة الاتصال وتوفر تحديث للتطبيق. */
export function ConnectivityBar() {
  const [online, setOnline] = useState(true);
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    setOnline(navigator.onLine);
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    const onUpdate = () => setUpdateReady(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    window.addEventListener('tagweed:update', onUpdate);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('tagweed:update', onUpdate);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[5.2rem] z-50 flex flex-col items-center gap-2 px-3 lg:bottom-5">
      <AnimatePresence>
        {updateReady && (
          <motion.button
            key="update"
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => {
              setUpdateReady(false);
              window.dispatchEvent(new Event('tagweed:accept-update'));
            }}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/15 px-4 py-2 text-xs font-bold text-gold-800 shadow-gold backdrop-blur dark:text-gold-200"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
            يتوفر تحديث جديد — اضغط للتحديث
          </motion.button>
        )}
        {!online && (
          <motion.div
            key="offline"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-line bg-night-900/90 px-4 py-2 text-xs font-bold text-ivory-100 shadow-float backdrop-blur"
            role="status"
          >
            <WifiOff className="h-3.5 w-3.5 text-gold-300" aria-hidden />
            أنت غير متصل — المحتوى المحفوظ متاح
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
