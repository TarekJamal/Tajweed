'use client';

/**
 * متجر الحالة العام (Zustand) مع حفظ دائم في IndexedDB.
 * يحتوي على التقدم، الإعدادات، الشارات، والإشعارات.
 */
import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';
import type {
  AppNotification,
  AppSettings,
  ActivityMap,
  BackupFile,
  LevelId,
  QuizProgress,
  QuizResult,
  StreakData,
} from './types';
import { getLesson, getQuizOfLevel, levels } from './data';
import {
  XP_REWARDS,
  completedLevelIds,
  findNewBadges,
  isLevelComplete,
  quizXp,
  type BadgeStats,
} from './gamification';
import { idbStorage } from './db';
import { arNumber, arPercent, daysBetween, getRank, todayKey, uid } from './utils';

export interface AppState {
  /* التقدم */
  xp: number;
  streak: StreakData;
  lessons: Record<string, { completed: boolean; completedAt?: string; visits?: number }>;
  quizzes: Partial<Record<LevelId, QuizProgress>>;
  exploredLetters: string[];
  exploredMakharij: string[];
  earnedBadges: string[];
  completedLevels: LevelId[];
  minutes: number;
  totalAnswers: number;
  totalCorrect: number;
  perfectQuizzes: number;
  activity: ActivityMap;

  /* الإعدادات والإشعارات */
  settings: AppSettings;
  notifications: AppNotification[];

  /* الأفعال */
  touchStreak: () => void;
  completeLesson: (lessonId: string) => void;
  visitLesson: (lessonId: string) => void;
  exploreLetter: (letterId: string) => void;
  exploreMakhraj: (makhrajId: string) => void;
  recordQuiz: (result: QuizResult) => void;
  practice: (correct: number, total: number, xpEarned: number) => void;
  addMinutes: (minutes: number) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  dismissNotification: (id: string) => void;
  restoreBackup: (backup: BackupFile) => void;
  resetProgress: () => void;
}

const defaultSettings: AppSettings = {
  theme: 'system',
  sound: true,
  volume: 0.9,
  fontScale: 1,
  reduceMotion: false,
  showTajweedColors: true,
  showTajweedPatterns: false,
  reminder: { enabled: false, time: '20:00' },
  reciter: 'alafasy',
};

const defaultStreak: StreakData = { current: 0, longest: 0, lastActive: null };

/** الإعدادات الافتراضية، تُستخدم أيضًا عند استيراد نسخة ناقصة الحقول. */
export const DEFAULT_SETTINGS = defaultSettings;

/** إحصاءات الشارات من الحالة الحالية. */
export function getBadgeStats(state: AppState): BadgeStats {
  const lessonIds = Object.entries(state.lessons)
    .filter(([, value]) => value.completed)
    .map(([id]) => id);
  const quizScores = Object.fromEntries(
    Object.entries(state.quizzes).map(([levelId, value]) => [levelId, value?.best ?? 0]),
  ) as Partial<Record<LevelId, number>>;
  return {
    lessonsCompleted: lessonIds.length,
    lettersExplored: state.exploredLetters.length,
    makharijExplored: state.exploredMakharij.length,
    xp: state.xp,
    streak: state.streak.current,
    minutes: state.minutes,
    perfectQuizzes: state.perfectQuizzes,
    quizScores,
    completedLevels: state.completedLevels,
  };
}

function pushNotification(
  notifications: AppNotification[],
  notification: Omit<AppNotification, 'id'>,
): AppNotification[] {
  return [...notifications, { ...notification, id: uid('notif') }].slice(-4);
}

/** يضيف الشارات والإشعارات المستحقة بعد أي تغيير في التقدم. */
function applyGamification(prev: AppState, next: AppState): AppState {
  const lessonIds = Object.entries(next.lessons)
    .filter(([, value]) => value.completed)
    .map(([id]) => id);
  const quizScores = Object.fromEntries(
    Object.entries(next.quizzes).map(([levelId, value]) => [levelId, value?.best ?? 0]),
  ) as Partial<Record<LevelId, number>>;

  const completed = completedLevelIds(lessonIds, quizScores);
  const stats: BadgeStats = {
    lessonsCompleted: lessonIds.length,
    lettersExplored: next.exploredLetters.length,
    makharijExplored: next.exploredMakharij.length,
    xp: next.xp,
    streak: next.streak.current,
    minutes: next.minutes,
    perfectQuizzes: next.perfectQuizzes,
    quizScores,
    completedLevels: completed,
  };

  let notifications = next.notifications;
  const newBadges = findNewBadges(next.earnedBadges, stats);
  for (const badge of newBadges) {
    notifications = pushNotification(notifications, {
      kind: 'badge',
      title: `شارة جديدة: ${badge.name}`,
      message: badge.description,
      icon: badge.icon,
    });
  }

  const newlyCompleted = completed.filter((id) => !prev.completedLevels.includes(id));
  for (const id of newlyCompleted) {
    const level = levels.find((l) => l.id === id);
    if (level) {
      notifications = pushNotification(notifications, {
        kind: 'level',
        title: `أتممت مستوى ${level.title}`,
        message: 'يمكنك الآن تحميل شهادة الإتمام من صفحة التقدم.',
        icon: 'trophy',
      });
    }
  }

  const oldRank = getRank(prev.xp).rank;
  const newRank = getRank(next.xp).rank;
  if (next.xp > prev.xp && oldRank.id !== newRank.id) {
    notifications = pushNotification(notifications, {
      kind: 'level',
      title: `ترقّيت إلى ${newRank.name}`,
      message: 'واصل التقدم للوصول إلى أعلى المستويات.',
      icon: 'crown',
    });
  }

  return {
    ...next,
    completedLevels: completed,
    earnedBadges: [...next.earnedBadges, ...newBadges.map((b) => b.id)],
    notifications,
  };
}

const initialProgress = {
  xp: 0,
  streak: defaultStreak,
  lessons: {},
  quizzes: {},
  exploredLetters: [] as string[],
  exploredMakharij: [] as string[],
  earnedBadges: [] as string[],
  completedLevels: [] as LevelId[],
  minutes: 0,
  totalAnswers: 0,
  totalCorrect: 0,
  perfectQuizzes: 0,
  activity: {} as ActivityMap,
};

/** الحقول التي تُحفظ فعليًا في IndexedDB (بدون الإشعارات والأفعال). */
type PersistedAppState = Pick<
  AppState,
  | 'xp'
  | 'streak'
  | 'lessons'
  | 'quizzes'
  | 'exploredLetters'
  | 'exploredMakharij'
  | 'earnedBadges'
  | 'completedLevels'
  | 'minutes'
  | 'totalAnswers'
  | 'totalCorrect'
  | 'perfectQuizzes'
  | 'activity'
  | 'settings'
>;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialProgress,
      settings: defaultSettings,
      notifications: [],

      touchStreak: () => {
        set((state) => {
          const today = todayKey();
          const last = state.streak.lastActive;
          if (last === today) return state;

          let current = 1;
          let longest = Math.max(state.streak.longest, 1);
          let message = 'بدأت سلسلة جديدة اليوم. استمر!';
          let title = 'سلسلة جديدة';

          if (last) {
            const diff = daysBetween(last, today);
            if (diff === 1) {
              current = state.streak.current + 1;
              longest = Math.max(state.streak.longest, current);
              title = `سلسلة ${current} أيام متتالية`;
              message = 'أحسنت! واصل التعلم غدًا للحفاظ على سلسلتك.';
            } else if (diff > 1) {
              current = 1;
              title = 'عودة إلى المسار';
              message = 'انقطعت السلسلة، لكن البداية الجديدة أفضل من الانتظار.';
            } else {
              return state;
            }
          }

          const next: AppState = {
            ...state,
            xp: state.xp + XP_REWARDS.dailyVisit,
            streak: { current, longest, lastActive: today },
            notifications: pushNotification(state.notifications, {
              kind: 'streak',
              title,
              message,
              icon: 'flame',
            }),
          };
          return applyGamification(state, next);
        });
      },

      completeLesson: (lessonId: string) => {
        const lesson = getLesson(lessonId);
        if (!lesson) return;
        set((state) => {
          const existing = state.lessons[lessonId];
          if (existing?.completed) {
            return {
              ...state,
              lessons: {
                ...state.lessons,
                [lessonId]: { ...existing, visits: (existing.visits ?? 1) + 1 },
              },
            };
          }
          const today = todayKey();
          const next: AppState = {
            ...state,
            lessons: {
              ...state.lessons,
              [lessonId]: {
                completed: true,
                completedAt: new Date().toISOString(),
                visits: 1,
              },
            },
            xp: state.xp + lesson.xp,
            minutes: state.minutes + lesson.duration,
            activity: {
              ...state.activity,
              [today]: (state.activity[today] ?? 0) + lesson.duration,
            },
            notifications: pushNotification(state.notifications, {
              kind: 'xp',
              title: `+${arNumber(lesson.xp)} نقطة خبرة`,
              message: `أكملت درس: ${lesson.title}`,
              icon: 'star',
            }),
          };
          return applyGamification(state, next);
        });
      },

      visitLesson: (lessonId: string) => {
        set((state) => {
          const existing = state.lessons[lessonId];
          return {
            ...state,
            lessons: {
              ...state.lessons,
              [lessonId]: {
                completed: existing?.completed ?? false,
                completedAt: existing?.completedAt,
                visits: (existing?.visits ?? 0) + 1,
              },
            },
          };
        });
      },

      exploreLetter: (letterId: string) => {
        set((state) => {
          if (state.exploredLetters.includes(letterId)) return state;
          const next: AppState = {
            ...state,
            exploredLetters: [...state.exploredLetters, letterId],
            xp: state.xp + XP_REWARDS.letterExplore,
          };
          return applyGamification(state, next);
        });
      },

      exploreMakhraj: (makhrajId: string) => {
        set((state) => {
          if (state.exploredMakharij.includes(makhrajId)) return state;
          const next: AppState = {
            ...state,
            exploredMakharij: [...state.exploredMakharij, makhrajId],
            xp: state.xp + XP_REWARDS.makhrajExplore,
          };
          return applyGamification(state, next);
        });
      },

      recordQuiz: (result: QuizResult) => {
        set((state) => {
          const old = state.quizzes[result.levelId];
          const oldBest = old?.best ?? 0;
          const best = Math.max(oldBest, result.score);
          const passScore = getQuizOfLevel(result.levelId)?.passScore ?? 70;
          const passed = best >= passScore;
          const completedIds = Object.entries(state.lessons)
            .filter(([, value]) => value.completed)
            .map(([id]) => id);
          const quizScores = Object.fromEntries(
            Object.entries({ ...state.quizzes, [result.levelId]: { best } as QuizProgress }).map(
              ([levelId, value]) => [levelId, value?.best ?? 0],
            ),
          ) as Partial<Record<LevelId, number>>;
          const wasComplete = isLevelComplete(result.levelId, completedIds, oldBest);
          const nowComplete = isLevelComplete(result.levelId, completedIds, best);
          const bonus = nowComplete && !wasComplete ? XP_REWARDS.levelComplete : 0;

          const next: AppState = {
            ...state,
            xp: state.xp + result.xpEarned + bonus,
            quizzes: {
              ...state.quizzes,
              [result.levelId]: {
                best,
                lastScore: result.score,
                attempts: (old?.attempts ?? 0) + 1,
                passed,
                lastAt: new Date().toISOString(),
              },
            },
            totalAnswers: state.totalAnswers + result.total,
            totalCorrect: state.totalCorrect + result.correct,
            perfectQuizzes: state.perfectQuizzes + (result.score === 100 ? 1 : 0),
            minutes: state.minutes + 3,
            activity: {
              ...state.activity,
              [todayKey()]: (state.activity[todayKey()] ?? 0) + 3,
            },
            notifications: pushNotification(state.notifications, {
              kind: result.score >= 70 ? 'success' : 'info',
              title: `نتيجة الاختبار: ${arPercent(result.score)}`,
              message:
                result.score >= 70
                  ? `أجبت إجابة صحيحة على ${arNumber(result.correct)} من ${arNumber(result.total)}.`
                  : 'لا بأس، راجع الشرح وحاول مرة أخرى.',
              icon: result.score >= 70 ? 'trophy' : 'target',
            }),
          };
          return applyGamification(state, next);
        });
      },

      practice: (correct: number, total: number, xpEarned: number) => {
        if (total <= 0) return;
        set((state) => {
          const day = todayKey();
          const safeCorrect = Math.max(0, Math.min(total, Math.round(correct)));
          const next: AppState = {
            ...state,
            xp: state.xp + Math.max(0, Math.round(xpEarned)),
            totalAnswers: state.totalAnswers + total,
            totalCorrect: state.totalCorrect + safeCorrect,
            minutes: state.minutes + 1,
            activity: { ...state.activity, [day]: (state.activity[day] ?? 0) + 1 },
            notifications: pushNotification(state.notifications, {
              kind: safeCorrect === total ? 'success' : 'info',
              title: `تدريب: ${arNumber(safeCorrect)} من ${arNumber(total)}`,
              message:
                safeCorrect === total
                  ? 'أداء ممتاز! استمر في التدريب.'
                  : 'راجع النقاط وحاول مرة أخرى.',
              icon: 'target',
            }),
          };
          return applyGamification(state, next);
        });
      },

      addMinutes: (minutes: number) => {
        if (minutes <= 0) return;
        set((state) => {
          const day = todayKey();
          return {
            ...state,
            minutes: state.minutes + minutes,
            activity: { ...state.activity, [day]: (state.activity[day] ?? 0) + minutes },
          };
        });
      },

      updateSettings: (patch: Partial<AppSettings>) => {
        set((state) => ({
          ...state,
          settings: {
            ...state.settings,
            ...patch,
            reminder: { ...state.settings.reminder, ...(patch.reminder ?? {}) },
          },
        }));
      },

      dismissNotification: (id: string) => {
        set((state) => ({
          ...state,
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },

      restoreBackup: (backup: BackupFile) => {
        set((state) => ({
          ...state,
          ...backup.progress,
          settings: {
            ...defaultSettings,
            ...backup.settings,
            reminder: { ...defaultSettings.reminder, ...(backup.settings?.reminder ?? {}) },
          },
          notifications: pushNotification(state.notifications, {
            kind: 'success',
            title: 'تم استيراد تقدمك',
            message: 'عادت نقاطك ودروسك وشاراتك إلى هذا الجهاز.',
            icon: 'check',
          }),
        }));
      },

      resetProgress: () => {
        set((state) => ({
          ...state,
          ...initialProgress,
          notifications: pushNotification([], {
            kind: 'info',
            title: 'تمت إعادة التقدم',
            message: 'بدأت رحلة جديدة. بالتوفيق!',
            icon: 'refresh',
          }),
        }));
      },
    }),
    {
      name: 'tagweed-state-v1',
      version: 1,
      storage: idbStorage as PersistStorage<PersistedAppState>,
      partialize: (state): PersistedAppState => ({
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
        settings: state.settings,
      }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<AppState>;
        return {
          ...current,
          ...saved,
          settings: { ...current.settings, ...(saved.settings ?? {}) },
          streak: { ...current.streak, ...(saved.streak ?? {}) },
          notifications: [],
        };
      },
    },
  ),
);

/** حساب إحصاءات التقدم المشتقة لعرضها في اللوحات. */
export function useDerivedProgress() {
  const state = useAppStore();
  const rank = getRank(state.xp);
  const completedIds = Object.entries(state.lessons)
    .filter(([, value]) => value.completed)
    .map(([id]) => id);
  const completedLessonCount = completedIds.length;
  const accuracy = state.totalAnswers ? Math.round((state.totalCorrect / state.totalAnswers) * 100) : 0;
  const levelProgress = levels.map((level) => {
    const quizBest = state.quizzes[level.id]?.best ?? 0;
    const done = level.lessonIds.filter((id) => state.lessons[id]?.completed).length;
    return {
      level,
      done,
      total: level.lessonIds.length,
      quizBest,
      percent: Math.round(((level.lessonIds.length ? done / level.lessonIds.length : 0) * 0.7 + (quizBest / 100) * 0.3) * 100),
      complete: isLevelComplete(level.id, completedIds, quizBest),
    };
  });
  return { ...state, rank, completedLessonCount, accuracy, levelProgress };
}

export { quizXp };
