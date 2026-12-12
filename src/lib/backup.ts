'use client';

/**
 * نسخ احتياطي محلي للتقدم والإعدادات بصيغة JSON مُصدَّرة.
 * لا يشمل التسجيلات الصوتية (تبقى في IndexedDB ولا تُصدَّر).
 */
import type {
  ActivityMap,
  AppSettings,
  BackupFile,
  LessonProgress,
  LevelId,
  ProgressBackup,
  QuizProgress,
  StreakData,
} from './types';
import { levels } from './data';
import { DEFAULT_SETTINGS, useAppStore } from './store';
import { downloadBlob } from './certificate';
import { todayKey } from './utils';

export const CURRENT_BACKUP_VERSION = 1;
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export type ImportResult =
  | { ok: true; backup: BackupFile; summary: BackupSummary }
  | { ok: false; error: string };

export interface BackupSummary {
  exportedAt: string;
  xp: number;
  lessons: number;
  quizzes: number;
  badges: number;
}

const VALID_LEVELS = new Set<string>(levels.map((level) => level.id));
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const TIME_VALUE = /^([01]\d|2[0-3]):[0-5]\d$/;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonNegativeInt(value: unknown): number {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.round(number);
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

function sanitizeSettings(value: unknown): AppSettings {
  const saved = isObject(value) ? value : {};
  const reminder = isObject(saved.reminder) ? saved.reminder : {};
  const theme = saved.theme === 'light' || saved.theme === 'dark' || saved.theme === 'system'
    ? saved.theme
    : DEFAULT_SETTINGS.theme;
  const time = typeof reminder.time === 'string' && TIME_VALUE.test(reminder.time)
    ? reminder.time
    : DEFAULT_SETTINGS.reminder.time;
  const volume = Number(saved.volume);
  const fontScale = Number(saved.fontScale);

  return {
    theme,
    sound: typeof saved.sound === 'boolean' ? saved.sound : DEFAULT_SETTINGS.sound,
    volume: Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : DEFAULT_SETTINGS.volume,
    fontScale: Number.isFinite(fontScale) ? Math.min(1.6, Math.max(0.85, fontScale)) : DEFAULT_SETTINGS.fontScale,
    reduceMotion: typeof saved.reduceMotion === 'boolean' ? saved.reduceMotion : DEFAULT_SETTINGS.reduceMotion,
    showTajweedColors:
      typeof saved.showTajweedColors === 'boolean' ? saved.showTajweedColors : DEFAULT_SETTINGS.showTajweedColors,
    showTajweedPatterns:
      typeof saved.showTajweedPatterns === 'boolean'
        ? saved.showTajweedPatterns
        : DEFAULT_SETTINGS.showTajweedPatterns,
    reminder: {
      enabled: typeof reminder.enabled === 'boolean' ? reminder.enabled : DEFAULT_SETTINGS.reminder.enabled,
      time,
    },
    reciter: 'alafasy',
  };
}

function sanitizeLessons(value: unknown): Record<string, LessonProgress> {
  if (!isObject(value)) return {};
  const lessons: Record<string, LessonProgress> = {};
  for (const [id, entry] of Object.entries(value)) {
    if (!id || !isObject(entry)) continue;
    const visits = Number(entry.visits);
    lessons[id] = {
      completed: Boolean(entry.completed),
      ...(typeof entry.completedAt === 'string' ? { completedAt: entry.completedAt } : {}),
      ...(Number.isFinite(visits) && visits >= 0 ? { visits: Math.round(visits) } : {}),
    };
  }
  return lessons;
}

function sanitizeQuizzes(value: unknown): Partial<Record<LevelId, QuizProgress>> {
  if (!isObject(value)) return {};
  const quizzes: Partial<Record<LevelId, QuizProgress>> = {};
  for (const [levelId, entry] of Object.entries(value)) {
    if (!VALID_LEVELS.has(levelId) || !isObject(entry)) continue;
    const best = nonNegativeInt(entry.best);
    const lastScore = nonNegativeInt(entry.lastScore);
    quizzes[levelId as LevelId] = {
      best: Math.min(100, best),
      lastScore: Math.min(100, lastScore),
      attempts: nonNegativeInt(entry.attempts),
      passed: Boolean(entry.passed),
      lastAt: typeof entry.lastAt === 'string' ? entry.lastAt : new Date(0).toISOString(),
    };
  }
  return quizzes;
}

function sanitizeActivity(value: unknown): ActivityMap {
  if (!isObject(value)) return {};
  const activity: ActivityMap = {};
  for (const [day, minutes] of Object.entries(value)) {
    if (!DATE_KEY.test(day)) continue;
    const amount = nonNegativeInt(minutes);
    if (amount > 0) activity[day] = amount;
  }
  return activity;
}

function sanitizeStreak(value: unknown): StreakData {
  const streak = isObject(value) ? value : {};
  return {
    current: nonNegativeInt(streak.current),
    longest: nonNegativeInt(streak.longest),
    lastActive: typeof streak.lastActive === 'string' && DATE_KEY.test(streak.lastActive) ? streak.lastActive : null,
  };
}

function sanitizeProgress(value: unknown): ProgressBackup {
  const progress = isObject(value) ? value : {};
  return {
    xp: nonNegativeInt(progress.xp),
    streak: sanitizeStreak(progress.streak),
    lessons: sanitizeLessons(progress.lessons),
    quizzes: sanitizeQuizzes(progress.quizzes),
    exploredLetters: stringArray(progress.exploredLetters),
    exploredMakharij: stringArray(progress.exploredMakharij),
    earnedBadges: stringArray(progress.earnedBadges),
    completedLevels: stringArray(progress.completedLevels).filter((id): id is LevelId => VALID_LEVELS.has(id)),
    minutes: nonNegativeInt(progress.minutes),
    totalAnswers: nonNegativeInt(progress.totalAnswers),
    totalCorrect: nonNegativeInt(progress.totalCorrect),
    perfectQuizzes: nonNegativeInt(progress.perfectQuizzes),
    activity: sanitizeActivity(progress.activity),
  } as ProgressBackup;
}

/** يبني كائن النسخة الاحتياطية من الحالة الحالية. */
export function createBackup(): BackupFile {
  const state = useAppStore.getState();
  const progress: ProgressBackup = {
    xp: state.xp,
    streak: state.streak,
    lessons: state.lessons,
    quizzes: state.quizzes,
    exploredLetters: state.exploredLetters,
    exploredMakharij: state.exploredMakharij,
    earnedBadges: state.earnedBadges,
    completedLevels: state.completedLevels,
    minutes: state.minutes,
    totalAnswers: state.totalAnswers,
    totalCorrect: state.totalCorrect,
    perfectQuizzes: state.perfectQuizzes,
    activity: state.activity,
  };

  return {
    app: 'tagweed',
    version: CURRENT_BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    progress,
    settings: state.settings,
  };
}

/** ينزّل ملف JSON يحمل التقدم والإعدادات. */
export function exportBackup(): BackupFile {
  const backup = createBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' });
  downloadBlob(blob, `tagweed-progress-${todayKey()}.json`);
  return backup;
}

/** يتحقق من محتوى الملف ويعيد نسخة مطهّرة أو رسالة خطأ عربية. */
export function parseBackup(raw: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'الملف ليس JSON صالحًا.' };
  }
  if (!isObject(data)) return { ok: false, error: 'بنية الملف غير معروفة.' };
  if (data.app !== 'tagweed') {
    return { ok: false, error: 'هذا الملف ليس نسخة احتياطية من تطبيق تجويد.' };
  }
  const version = Number(data.version);
  if (!Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'رقم إصدار النسخة غير صالح.' };
  }
  if (version > CURRENT_BACKUP_VERSION) {
    return { ok: false, error: 'النسخة أُنشئت بإصدار أحدث من التطبيق. حدّث التطبيق ثم أعد المحاولة.' };
  }
  if (!isObject(data.progress)) {
    return { ok: false, error: 'لا يحتوي الملف على بيانات تقدم.' };
  }

  const progress = sanitizeProgress(data.progress);
  const backup: BackupFile = {
    app: 'tagweed',
    version: CURRENT_BACKUP_VERSION,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : '',
    progress,
    settings: sanitizeSettings(data.settings),
  };

  return {
    ok: true,
    backup,
    summary: {
      exportedAt: backup.exportedAt,
      xp: progress.xp,
      lessons: Object.keys(progress.lessons).length,
      quizzes: Object.values(progress.quizzes).filter((quiz): quiz is QuizProgress => Boolean(quiz)).length,
      badges: progress.earnedBadges.length,
    },
  };
}

/** يقرأ ملف المستخدم ثم يعيد نتيجة التحقق. */
export async function readBackupFile(file: File): Promise<ImportResult> {
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: 'حجم الملف كبير جدًا. الحد الأقصى ٢ ميغابايت.' };
  }
  try {
    return parseBackup(await file.text());
  } catch {
    return { ok: false, error: 'تعذّرت قراءة الملف.' };
  }
}

/** يطبّق نسخة تحقق منها على المتجر. */
export function applyBackup(backup: BackupFile): void {
  useAppStore.getState().restoreBackup(backup);
}
