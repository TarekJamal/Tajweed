'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, Repeat, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { cacheAudio, getCachedAudio } from '@/lib/db';
import { useAppStore } from '@/lib/store';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];

interface AudioPlayerProps {
  src: string;
  title?: string;
  subtitle?: string;
  className?: string;
  compact?: boolean;
}

/**
 * مشغّل صوتي مخصص للآيات:
 * تشغيل/إيقاف، سرعة، تكرار، شريط تقدم، ودعم التخزين offline.
 */
export function AudioPlayer({ src, title, subtitle, className, compact = false }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [rate, setRate] = useState(1);
  const [loop, setLoop] = useState(false);
  const [failed, setFailed] = useState(false);
  const soundEnabled = useAppStore((s) => s.settings.sound);

  // محاولة استخدام النسخة المخزنة في IndexedDB
  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;
    setCurrent(0);
    setDuration(0);
    setPlaying(false);
    setFailed(false);
    (async () => {
      const cached = await getCachedAudio(src);
      if (cancelled || !audioRef.current) return;
      if (cached) {
        objectUrl = URL.createObjectURL(cached);
        audioRef.current.src = objectUrl;
      } else {
        void cacheAudio(src);
      }
    })();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = rate;
    audio.loop = loop;
  }, [rate, loop]);

  const toggle = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!soundEnabled) {
      setFailed(true);
      return;
    }
    if (playing) {
      audio.pause();
      return;
    }
    try {
      setLoading(true);
      await audio.play();
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [playing, soundEnabled]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!soundEnabled && !audio.paused) audio.pause();
  }, [soundEnabled]);

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrent(value);
  };

  const progress = duration ? (current / duration) * 100 : 0;

  return (
    <div
      className={cn(
        'card-surface overflow-hidden rounded-3xl',
        compact ? 'p-3' : 'p-4 sm:p-5',
        className,
      )}
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrent(0);
        }}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onError={() => setFailed(true)}
        className="sr-only"
      />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
          className={cn(
            'btn-press grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-soft transition-transform hover:scale-105',
            compact ? 'h-11 w-11' : 'h-14 w-14',
          )}
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          ) : playing ? (
            <Pause className={compact ? 'h-4 w-4' : 'h-6 w-6'} fill="currentColor" aria-hidden />
          ) : (
            <Play className={compact ? 'h-4 w-4' : 'h-6 w-6'} fill="currentColor" aria-hidden />
          )}
        </button>

        <div className="min-w-0 flex-1">
          {title && (
            <div className="flex items-baseline justify-between gap-2">
              <p className={cn('truncate font-bold', compact ? 'text-sm' : 'text-base')}>{title}</p>
              {subtitle && <span className="shrink-0 text-xs text-content-muted">{subtitle}</span>}
            </div>
          )}

          <div className="mt-2 flex items-center gap-2.5">
            <span className="w-8 shrink-0 text-center text-[10px] tabular-nums text-content-muted" dir="ltr">
              {formatTime(current)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={current}
              onChange={(event) => seek(Number(event.target.value))}
              aria-label="موضع التشغيل"
              dir="ltr"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-3 accent-emerald-600"
              style={{
                background: `linear-gradient(to right, #0B6E4F ${progress}%, var(--surface-3) ${progress}%)`,
              }}
            />
            <span className="w-8 shrink-0 text-center text-[10px] tabular-nums text-content-muted" dir="ltr">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setRate((r) => SPEEDS[(SPEEDS.indexOf(r) + 1) % SPEEDS.length])}
            aria-label="سرعة التشغيل"
            className="tap-target rounded-xl border border-line px-2 text-[11px] font-bold text-content-muted transition-colors hover:bg-surface-3"
            dir="ltr"
          >
            {rate}×
          </button>
          {!compact && (
            <button
              type="button"
              onClick={() => setLoop((v) => !v)}
              aria-label="تكرار الآية"
              aria-pressed={loop}
              className={cn(
                'tap-target grid place-items-center rounded-xl border transition-colors',
                loop
                  ? 'border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-line text-content-muted hover:bg-surface-3',
              )}
            >
              <Repeat className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      {failed && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400" role="status">
          <Volume2 className="h-3.5 w-3.5" aria-hidden />
          {soundEnabled
            ? 'تعذر تحميل التلاوة. تأكد من الاتصال أو أعد تحميل الصفحة.'
            : 'الصوت مكتوم. فعّل الصوت من الإعدادات.'}
        </p>
      )}

      {playing && (
        <div className="mt-3 flex h-4 items-end justify-center gap-[3px]" aria-hidden>
          {[0.4, 0.9, 0.6, 1, 0.5, 0.8, 0.35, 0.7, 0.45].map((h, index) => (
            <motion.span
              key={index}
              className="w-1 rounded-full bg-emerald-500/70"
              animate={{ height: [`${h * 40}%`, `${h * 100}%`, `${h * 55}%`] }}
              transition={{ duration: 0.9 + index * 0.07, repeat: Infinity, repeatType: 'reverse' }}
              style={{ height: `${h * 60}%` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
