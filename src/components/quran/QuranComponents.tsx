'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ListMusic, Loader2, Pause, Play, Repeat } from 'lucide-react';
import type { Ayah, Surah } from '@/lib/types';
import { getRuleOfWord, ruleColors, getHukm } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { arNumber, cn } from '@/lib/utils';
import { AudioPlayer } from '@/components/audio/AudioPlayer';
import { ReciteRecorder } from '@/components/audio/ReciteRecorder';
import { TajweedLegend } from '@/components/ahkam/HukmCard';
import { SpeakButton } from '@/components/audio/SpeakButton';

/* ───────────────────────────── مشغّل السورة كاملة ───────────────────────────── */

export function SurahPlayer({ surah }: { surah: Surah }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [loop, setLoop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const sound = useAppStore((s) => s.settings.sound);
  const ayah = surah.ayahs[index];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = rate;
  }, [rate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.load();
    setCurrent(0);
    setDuration(0);
    if (playing) {
      void audio.play().catch(() => setPlaying(false));
    }
    // نُعيد التشغيل عند الانتقال بين الآيات فقط؛ تغيير حالة التشغيل لا يعيد التحميل
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    setLoading(true);
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    } finally {
      setLoading(false);
    }
  };

  const next = () => {
    if (index + 1 >= surah.ayahs.length) {
      if (loop) setIndex(0);
      else setPlaying(false);
      return;
    }
    setIndex(index + 1);
  };

  const prev = () => {
    setIndex((i) => Math.max(0, i - 1));
  };

  return (
    <div className="card-surface overflow-hidden rounded-3xl">
      <div className="flex items-center gap-3 border-b border-line bg-gradient-to-l from-emerald-700/5 to-gold-500/5 px-4 py-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-300">
          <ListMusic className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">استمع للسورة كاملة</p>
          <p className="text-[11px] text-content-muted">
            الآية {arNumber(ayah.number)} من {arNumber(surah.ayahs.length)} • {surah.name}
          </p>
        </div>
        {!sound && <span className="text-[10px] font-bold text-rose-500">الصوت مكتوم</span>}
      </div>

      <audio
        ref={audioRef}
        src={ayah.audio}
        preload="metadata"
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
        onEnded={next}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />

      <div className="p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'إيقاف' : 'تشغيل السورة'}
            className="btn-press grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-soft"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
            ) : playing ? (
              <Pause className="h-5 w-5" fill="currentColor" aria-hidden />
            ) : (
              <Play className="h-5 w-5" fill="currentColor" aria-hidden />
            )}
          </button>
          <button
            type="button"
            onClick={prev}
            disabled={index === 0}
            aria-label="الآية السابقة"
            className="tap-target grid place-items-center rounded-xl border border-line text-content-muted disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => {
              if (index === surah.ayahs.length - 1) setIndex(0);
              else next();
            }}
            aria-label="الآية التالية"
            className="tap-target grid place-items-center rounded-xl border border-line text-content-muted"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>

          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={current}
            onChange={(event) => {
              const audio = audioRef.current;
              if (!audio) return;
              audio.currentTime = Number(event.target.value);
              setCurrent(Number(event.target.value));
            }}
            aria-label="موضع التلاوة"
            dir="ltr"
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-surface-3"
            style={{
              background: `linear-gradient(to right, #0B6E4F ${duration ? (current / duration) * 100 : 0}%, var(--surface-3) ${duration ? (current / duration) * 100 : 0}%)`,
            }}
          />

          <button
            type="button"
            onClick={() => setRate((r) => (r >= 1.5 ? 0.5 : r + 0.25))}
            className="tap-target rounded-xl border border-line px-2 text-[11px] font-bold text-content-muted"
            aria-label="سرعة التشغيل"
            dir="ltr"
          >
            {rate}×
          </button>
          <button
            type="button"
            onClick={() => setLoop((v) => !v)}
            aria-pressed={loop}
            aria-label="تكرار السورة"
            className={cn(
              'tap-target grid place-items-center rounded-xl border transition-colors',
              loop
                ? 'border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                : 'border-line text-content-muted',
            )}
          >
            <Repeat className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── آية ───────────────────────────── */

function AyahText({ ayah, colored, patterned }: { ayah: Ayah; colored: boolean; patterned: boolean }) {
  const [active, setActive] = useState<string | null>(null);
  const words = ayah.text.split(/\s+/);

  return (
    <div>
      <p className="quran flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[1.75rem] font-bold leading-[2.5] sm:text-[2.15rem]">
        {words.map((word, index) => {
          const rule = getRuleOfWord(ayah, word);
          const color = rule ? ruleColors[rule.ruleId] ?? '#C9A227' : undefined;
          const showColor = Boolean(rule && colored);
          const showPattern = Boolean(rule && patterned);
          return (
            <span key={`${word}-${index}`} className="relative inline-block">
              {rule && (colored || patterned) ? (
                <button
                  type="button"
                  onClick={() => setActive(active === word ? null : word)}
                  className={cn('ayah-word', showPattern && 'ayah-word--pattern')}
                  style={showColor ? { color, backgroundColor: `${color}14` } : undefined}
                  data-rule={showPattern ? rule.ruleId : undefined}
                  title={rule.note}
                  aria-label={`${word} — ${getHukm(rule.ruleId)?.name ?? ''}: ${rule.note}`}
                >
                  {word}
                </button>
              ) : (
                <span className="ayah-word">{word}</span>
              )}
            </span>
          );
        })}
        <span className="mr-1 inline-grid h-8 w-8 place-items-center rounded-full border border-gold-500/40 text-[11px] font-bold text-gold-600 dark:text-gold-400">
          {arNumber(ayah.number)}
        </span>
      </p>

      {active && (
        <p className="mx-auto mt-2 w-fit rounded-full border border-line bg-surface-3 px-4 py-1.5 text-[11px] font-semibold">
          {active}: {getRuleOfWord(ayah, active)?.note}
        </p>
      )}
    </div>
  );
}

export function AyahCard({
  surah,
  ayah,
  showRecorder = true,
}: {
  surah: Surah;
  ayah: Ayah;
  showRecorder?: boolean;
}) {
  const colored = useAppStore((s) => s.settings.showTajweedColors);
  const patterned = useAppStore((s) => s.settings.showTajweedPatterns);
  const notes = ayah.rules;

  return (
    <article className="card-surface overflow-hidden rounded-3xl">
      <div className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            الآية {arNumber(ayah.number)}
          </span>
          <SpeakButton text={ayah.text} label="نطق آلي" variant="ghost" size="sm" />
        </div>

        <AyahText ayah={ayah} colored={colored} patterned={patterned} />

        {notes.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {notes.map((note, index) => {
              const rule = getHukm(note.ruleId);
              const color = ruleColors[note.ruleId] ?? '#C9A227';
              return (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold"
                  style={{ borderColor: `${color}35`, backgroundColor: `${color}0D`, color }}
                  title={note.note}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                  {note.word}: {rule?.name ?? note.ruleId}
                </span>
              );
            })}
          </div>
        )}

        <div className="mt-4">
          <AudioPlayer src={ayah.audio} title={`${surah.name} — الآية ${arNumber(ayah.number)}`} compact />
        </div>

        {showRecorder && (
          <details className="mt-3 group">
            <summary className="cursor-pointer list-none text-center text-[11px] font-bold text-emerald-700 marker:hidden dark:text-emerald-300">
              تدرّب بصوتك بعد القارئ ▾
            </summary>
            <div className="mt-2">
              <ReciteRecorder
                surahId={surah.id}
                ayahNumber={ayah.number}
                title={`${surah.name} — ${ayah.number}`}
              />
            </div>
          </details>
        )}
      </div>
    </article>
  );
}

/* ───────────────────────────── عرض سورة ───────────────────────────── */

export function SurahView({ surah, recorder = true }: { surah: Surah; recorder?: boolean }) {
  const colored = useAppStore((s) => s.settings.showTajweedColors);
  const updateSettings = useAppStore((s) => s.updateSettings);

  return (
    <section aria-labelledby={`surah-${surah.id}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 id={`surah-${surah.id}`} className="text-xl font-extrabold">
            سورة {surah.name}
          </h3>
          <p className="mt-0.5 text-xs text-content-muted">
            {surah.meaning} • {arNumber(surah.ayahs.length)} آيات
          </p>
        </div>
        <button
          type="button"
          onClick={() => updateSettings({ showTajweedColors: !colored })}
          aria-pressed={colored}
          className={cn(
            'inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors',
            colored
              ? 'border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
              : 'border-line text-content-muted',
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {colored ? 'التلوين مفعّل' : 'التلوين متوقف'}
        </button>
      </div>

      <div className="mb-4 space-y-3">
        <SurahPlayer surah={surah} />
        <TajweedLegend />
      </div>

      {surah.bismillah && (
        <p className="quran mb-4 text-center text-2xl font-bold text-emerald-800 dark:text-emerald-300">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
      )}

      <div className="space-y-3">
        {surah.ayahs.map((ayah) => (
          <AyahCard key={ayah.number} surah={surah} ayah={ayah} showRecorder={recorder} />
        ))}
      </div>
    </section>
  );
}
