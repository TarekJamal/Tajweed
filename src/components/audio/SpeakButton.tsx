'use client';

import { useState } from 'react';
import { Loader2, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { playLetter, speakArabic } from '@/lib/audio';
import { cn } from '@/lib/utils';

interface SpeakButtonProps {
  text: string;
  label?: string;
  letterId?: string;
  name?: string;
  mode?: 'name' | 'sound';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'solid' | 'soft' | 'ghost';
  className?: string;
}

/** زر الاستماع: يستخدم تسجيل الحرف إن وُجد، وإلا محرك النطق العربي. */
export function SpeakButton({
  text,
  label,
  letterId,
  name,
  mode = 'name',
  size = 'md',
  variant = 'soft',
  className,
}: SpeakButtonProps) {
  const [busy, setBusy] = useState(false);

  const handlePlay = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (letterId) {
        await playLetter(letterId, text, mode, name);
      } else {
        await speakArabic(text);
      }
    } catch {
      /* النطق غير مدعوم */
    } finally {
      window.setTimeout(() => setBusy(false), 400);
    }
  };

  const dimensions =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';

  const variantClass =
    variant === 'solid'
      ? 'bg-emerald-600 text-white shadow-soft hover:bg-emerald-700'
      : variant === 'ghost'
        ? 'text-content-muted hover:bg-surface-3 hover:text-content'
        : 'bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600/20 dark:text-emerald-300';

  return (
    <button
      type="button"
      onClick={handlePlay}
      aria-label={label ?? `استمع إلى ${text}`}
      title={label ?? 'استمع'}
      className={cn(
        'btn-press tap-target grid shrink-0 place-items-center rounded-full transition-colors',
        !label && dimensions,
        label && 'h-10 gap-2 rounded-2xl px-3.5',
        variantClass,
        className,
      )}
    >
      {busy ? (
        <motion.span
          animate={{ scale: [1, 1.18, 1] }}
          transition={{ duration: 0.9, repeat: Infinity }}
          className="grid place-items-center"
        >
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        </motion.span>
      ) : (
        <Volume2 className="h-[1.15rem] w-[1.15rem]" aria-hidden />
      )}
      {label && <span className="text-sm font-semibold">{label}</span>}
    </button>
  );
}
