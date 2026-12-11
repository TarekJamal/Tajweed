/** أدوات مساعدة عامة */

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/* ───────────────────────────── الأرقام العربية ───────────────────────────── */

const arabicNumber = new Intl.NumberFormat('ar-EG', { useGrouping: true });

export function arNumber(value: number): string {
  return arabicNumber.format(value);
}

export function arPercent(value: number): string {
  return `${arNumber(Math.round(value))}٪`;
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${arNumber(Math.round(minutes))} دقيقة`;
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return rest ? `${arNumber(hours)} س ${arNumber(rest)} د` : `${arNumber(hours)} ساعة`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return '٠:٠٠';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${arNumber(m)}:${s.toString().padStart(2, '0')}`;
}

/* ───────────────────────────── التواريخ والسلاسل ───────────────────────────── */

export function dateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey(): string {
  return dateKey();
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

/** فرق الأيام بين مفتاحين (b - a). */
export function daysBetween(a: string, b: string): number {
  const start = Date.UTC(parseDateKey(a).getFullYear(), parseDateKey(a).getMonth(), parseDateKey(a).getDate());
  const end = Date.UTC(parseDateKey(b).getFullYear(), parseDateKey(b).getMonth(), parseDateKey(b).getDate());
  return Math.round((end - start) / 86_400_000);
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'طاب سحَرُك';
  if (hour < 12) return 'صباح النور';
  if (hour < 17) return 'طاب نهارك';
  if (hour < 21) return 'مساء الخير';
  return 'مساء النور';
}

/** آخر n يومًا كسلسلة تواريخ (الأقدم أولًا). */
export function lastNDays(n: number): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push(dateKey(d));
  }
  return days;
}

export const weekdayShort = ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];

export function weekdayLabel(key: string): string {
  return weekdayShort[parseDateKey(key).getDay()] ?? '';
}

/* ───────────────────────────── المستويات والنقاط ───────────────────────────── */

export interface Rank {
  id: string;
  name: string;
  min: number;
  max: number | null;
  color: string;
  icon: string;
}

export const RANKS: Rank[] = [
  { id: 'beginner', name: 'مبتدئ', min: 0, max: 500, color: '#2E86AB', icon: 'seedling' },
  { id: 'intermediate', name: 'متوسط', min: 500, max: 1500, color: '#0B6E4F', icon: 'sprout' },
  { id: 'advanced', name: 'متقدم', min: 1500, max: 3000, color: '#C9A227', icon: 'tree' },
  { id: 'master', name: 'حافظ متقن', min: 3000, max: null, color: '#7C5CBF', icon: 'crown' },
];

export function getRank(xp: number): {
  rank: Rank;
  next: Rank | null;
  progress: number;
  remaining: number;
} {
  const index = RANKS.findIndex((r) => xp >= r.min && (r.max === null || xp < r.max));
  const rank = RANKS[Math.max(0, index)];
  const next = rank.max === null ? null : RANKS[Math.max(0, index) + 1] ?? null;
  const span = rank.max === null ? 1 : rank.max - rank.min;
  const progress = rank.max === null ? 100 : clamp(((xp - rank.min) / span) * 100, 0, 100);
  const remaining = rank.max === null ? 0 : Math.max(0, rank.max - xp);
  return { rank, next, progress, remaining };
}

/* ───────────────────────────── أخرى ───────────────────────────── */

export function average(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** تحويل نص إلى معرف لاتيني بسيط (للروابط). */
export function slugify(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, '-');
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * يعيد درجة أغمق من لون العلامة عند استخدامه كنص على خلفية فاتحة،
 * لضمان تباين WCAG AA دون التضحية بهوية اللون.
 */
export function readableInk(hex: string): string {
  const safeInk: Record<string, string> = {
    '#C9A227': '#8A6D12',
    '#D9536F': '#B23A55',
    '#2E86AB': '#24718F',
    '#7C5CBF': '#6D4FA8',
  };
  return safeInk[hex.toUpperCase()] ?? hex;
}
