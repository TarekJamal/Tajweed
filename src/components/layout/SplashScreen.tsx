'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * شاشة البداية: تظهر مرة واحدة في كل جلسة، وتهدأ الحركة تلقائيًا.
 * لا تعتمد على الصور، لذا تعمل offline وتظهر فورًا.
 */
export function SplashScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let shown = false;
    try {
      shown = sessionStorage.getItem('tagweed-splash') === '1';
    } catch {
      shown = false;
    }
    if (shown) return;

    setVisible(true);
    try {
      sessionStorage.setItem('tagweed-splash', '1');
    } catch {
      /* تجاهل */
    }
    const timer = window.setTimeout(() => setVisible(false), 1750);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-gradient-to-br from-[#073B2A] via-[#0B6E4F] to-[#12121F]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45 } }}
          role="status"
          aria-label="جارٍ فتح تطبيق تجويد"
        >
          <div className="pattern-stars absolute inset-0 opacity-30" aria-hidden />
          <div className="absolute -top-24 right-1/2 h-72 w-72 translate-x-1/2 rounded-full bg-gold-400/20 blur-3xl" aria-hidden />

          <motion.div
            className="relative flex flex-col items-center px-6 text-center"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative mb-5 grid h-24 w-24 place-items-center rounded-[2rem] bg-white/10 shadow-2xl ring-1 ring-inset ring-gold-300/40 backdrop-blur">
              <span className="absolute inset-2 rounded-[1.5rem] border border-gold-300/25" aria-hidden />
              <span className="quran text-6xl font-bold leading-none text-gold-200">ت</span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white">تجويد</h1>
            <p className="mt-1.5 text-sm font-medium text-emerald-100/80">رحلة إتقان التلاوة خطوة بخطوة</p>

            <div className="mt-8 flex items-center gap-1.5" aria-hidden>
              {[0, 1, 2].map((index) => (
                <motion.span
                  key={index}
                  className="h-1.5 w-1.5 rounded-full bg-gold-300"
                  animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1.15, 0.85] }}
                  transition={{ duration: 1.1, repeat: Infinity, delay: index * 0.16 }}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
