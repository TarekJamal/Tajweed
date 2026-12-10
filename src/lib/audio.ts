'use client';

/**
 * محرك الصوت:
 * - تشغيل تلاوات الآيات من ملفات MP3 مع دعم التخزين في IndexedDB.
 * - نطق الحروف والكلمات عبر محرك النطق العربي في الجهاز (Web Speech API).
 * - مؤثرات صوتية مولّدة عبر Web Audio API (تعمل offline ولا تحتاج ملفات).
 */
import { getCachedAudio, cacheAudio } from './db';
import { useAppStore } from './store';

/* ───────────────────────────── النطق ───────────────────────────── */

let cachedVoices: SpeechSynthesisVoice[] = [];

export function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length) cachedVoices = voices;
  return cachedVoices;
}

export function getArabicVoice(): SpeechSynthesisVoice | undefined {
  const voices = loadVoices();
  return (
    voices.find((v) => v.lang?.toLowerCase().startsWith('ar') && /(ar-SA|ar-EG|ar-001)/i.test(v.lang)) ??
    voices.find((v) => v.lang?.toLowerCase().startsWith('ar'))
  );
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  lang?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

/** نطق نص عربي. يرفض الوعد إذا لم يدعم الجهاز النطق. */
export function speakArabic(text: string, options: SpeakOptions = {}): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!speechSupported()) {
      reject(new Error('speech-unsupported'));
      return;
    }
    const { volume } = useAppStore.getState().settings;
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = options.lang ?? 'ar-SA';
    const voice = getArabicVoice();
    if (voice) utterance.voice = voice;
    utterance.rate = options.rate ?? 0.82;
    utterance.pitch = options.pitch ?? 1;
    utterance.volume = Math.max(0, Math.min(1, (options.volume ?? 1) * volume));

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => {
      options.onEnd?.();
      resolve();
    };
    utterance.onerror = () => {
      options.onError?.();
      reject(new Error('speech-error'));
    };

    // بعض المتصفحات تحتاج تأخيرًا بسيطًا بعد cancel
    window.setTimeout(() => synth.speak(utterance), 60);
  });
}

export function stopSpeech(): void {
  if (speechSupported()) window.speechSynthesis.cancel();
}

/* ───────────────────────────── المؤثرات الصوتية ───────────────────────────── */

type SfxName = 'success' | 'error' | 'tap' | 'xp' | 'badge' | 'whoosh';

let audioContext: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  gainValue: number,
  type: OscillatorType = 'sine',
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + start);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(gainValue, ctx.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(ctx.currentTime + start);
  oscillator.stop(ctx.currentTime + start + duration + 0.05);
}

/** نغمة قصيرة غير مزعجة. */
export function playSfx(name: SfxName): void {
  const { sound, volume } = useAppStore.getState().settings;
  if (!sound) return;
  const ctx = getContext();
  if (!ctx) return;
  const master = Math.max(0.02, Math.min(0.35, volume * 0.2));

  switch (name) {
    case 'success':
      tone(ctx, 523.25, 0, 0.18, master, 'sine');
      tone(ctx, 659.25, 0.1, 0.2, master, 'sine');
      tone(ctx, 783.99, 0.22, 0.35, master * 0.9, 'sine');
      break;
    case 'error':
      tone(ctx, 220, 0, 0.18, master, 'triangle');
      tone(ctx, 174.61, 0.14, 0.28, master, 'triangle');
      break;
    case 'xp':
      tone(ctx, 659.25, 0, 0.12, master * 0.8, 'sine');
      tone(ctx, 880, 0.08, 0.22, master * 0.8, 'sine');
      break;
    case 'badge':
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(ctx, f, i * 0.09, 0.3, master * 0.8, 'sine'),
      );
      break;
    case 'whoosh':
      tone(ctx, 300, 0, 0.15, master * 0.4, 'sine');
      break;
    case 'tap':
    default:
      tone(ctx, 440, 0, 0.06, master * 0.5, 'sine');
      break;
  }
}

/* ───────────────────────────── أصوات الحروف ───────────────────────────── */

let letterManifest: Record<string, string> | null = null;

async function loadLetterManifest(): Promise<Record<string, string>> {
  if (letterManifest) return letterManifest;
  try {
    const res = await fetch('/audio/letters/index.json', { cache: 'force-cache' });
    if (res.ok) {
      letterManifest = (await res.json()) as Record<string, string>;
    } else {
      letterManifest = {};
    }
  } catch {
    letterManifest = {};
  }
  return letterManifest;
}

/** هل يوجد تسجيل مضمّن للحرف؟ */
export async function hasLetterAudio(letterId: string): Promise<boolean> {
  const manifest = await loadLetterManifest();
  return Boolean(manifest[letterId]);
}

/**
 * تشغيل صوت حرف: يحاول التسجيل المضمّن أولًا، ثم النطق الآلي.
 * mode = 'name' لاسم الحرف، و'sound' لصوته مع حركة.
 */
export async function playLetter(
  letterId: string,
  char: string,
  mode: 'name' | 'sound' = 'name',
  name?: string,
): Promise<void> {
  const { sound } = useAppStore.getState().settings;
  if (!sound) return;
  const manifest = await loadLetterManifest();
  const file = manifest[letterId];
  if (file && mode === 'name') {
    try {
      const audio = new Audio(file);
      await audio.play();
      return;
    } catch {
      /* الانتقال إلى النطق الآلي */
    }
  }
  const text = mode === 'name' ? name ?? char : `${char}َ`;
  try {
    await speakArabic(text, { rate: mode === 'name' ? 0.8 : 0.7 });
  } catch {
    playSfx('tap');
  }
}

/* ───────────────────────────── تلاوات الآيات ───────────────────────────── */

export interface PlayAudioOptions {
  rate?: number;
  loop?: boolean;
  volume?: number;
  onEnded?: () => void;
}

/** تشغيل ملف صوتي مع محاولة الاستفادة من النسخة المخزنة offline. */
export async function playAudioUrl(src: string, options: PlayAudioOptions = {}): Promise<HTMLAudioElement | null> {
  const { sound, volume } = useAppStore.getState().settings;
  if (!sound) return null;

  let url = src;
  const blob = (await getCachedAudio(src)) ?? (await cacheAudio(src));
  if (blob) url = URL.createObjectURL(blob);

  const audio = new Audio(url);
  audio.playbackRate = options.rate ?? 1;
  audio.loop = Boolean(options.loop);
  audio.volume = Math.max(0, Math.min(1, (options.volume ?? 1) * volume));
  audio.addEventListener('ended', () => {
    options.onEnded?.();
    if (url.startsWith('blob:')) URL.revokeObjectURL(url);
  });
  try {
    await audio.play();
    return audio;
  } catch {
    if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    return null;
  }
}

/** تنسيق النطق البطيء للترديد. */
export const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5] as const;
