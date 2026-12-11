/** قواعد التحفيز: الخبرة، الشارات، إتمام المستويات */
import type { Badge, LevelId } from './types';
import { badges, getLessonsOfLevel, getQuizOfLevel, levels } from './data';

export const XP_REWARDS = {
  lessonBase: 20,
  letterExplore: 2,
  makhrajExplore: 3,
  quizCorrect: 10,
  quizPass: 20,
  quizPerfect: 20,
  levelComplete: 50,
  dailyVisit: 10,
} as const;

export interface BadgeStats {
  lessonsCompleted: number;
  lettersExplored: number;
  makharijExplored: number;
  xp: number;
  streak: number;
  minutes: number;
  perfectQuizzes: number;
  quizScores: Partial<Record<LevelId, number>>;
  completedLevels: LevelId[];
}

/** هل تحقق شرط الشارة؟ */
export function isBadgeEarned(badge: Badge, stats: BadgeStats): boolean {
  const c = badge.condition;
  switch (c.type) {
    case 'lessons':
      return stats.lessonsCompleted >= c.value;
    case 'letters':
      return stats.lettersExplored >= c.value;
    case 'makharij':
      return stats.makharijExplored >= c.value;
    case 'xp':
      return stats.xp >= c.value;
    case 'streak':
      return stats.streak >= c.value;
    case 'minutes':
      return stats.minutes >= c.value;
    case 'perfectQuiz':
      return stats.perfectQuizzes >= c.value;
    case 'quizScore':
      return (stats.quizScores[c.levelId] ?? 0) >= c.value;
    case 'level':
      return stats.completedLevels.includes(c.levelId);
    default:
      return false;
  }
}

/** الشارات المستحقة الجديدة فقط. */
export function findNewBadges(earned: string[], stats: BadgeStats): Badge[] {
  return badges.filter((badge) => !earned.includes(badge.id) && isBadgeEarned(badge, stats));
}

/** شارات المستخدم مع حالة الفتح. */
export function badgeStatuses(earned: string[], stats: BadgeStats) {
  return badges.map((badge) => ({
    badge,
    earned: earned.includes(badge.id),
    unlockedNow: !earned.includes(badge.id) && isBadgeEarned(badge, stats),
  }));
}

/** نسبة إتمام مستوى = 70% دروس + 30% أفضل نتيجة اختبار. */
export function levelCompletion(levelId: LevelId, completedLessonIds: string[], bestQuiz = 0): number {
  const levelLessons = getLessonsOfLevel(levelId);
  const done = levelLessons.filter((l) => completedLessonIds.includes(l.id)).length;
  const lessonRatio = levelLessons.length ? done / levelLessons.length : 0;
  return Math.round((lessonRatio * 0.7 + (bestQuiz / 100) * 0.3) * 100);
}

/** هل أُكمل المستوى؟ (كل الدروس + اجتياز الاختبار) */
export function isLevelComplete(levelId: LevelId, completedLessonIds: string[], bestQuiz = 0): boolean {
  const levelLessons = getLessonsOfLevel(levelId);
  const allLessons = levelLessons.every((l) => completedLessonIds.includes(l.id));
  const quiz = getQuizOfLevel(levelId);
  return allLessons && bestQuiz >= (quiz?.passScore ?? 70);
}

/** مستويات مكتملة من حالة التقدم. */
export function completedLevelIds(completedLessonIds: string[], quizScores: Partial<Record<LevelId, number>>): LevelId[] {
  return levels
    .filter((level) => isLevelComplete(level.id, completedLessonIds, quizScores[level.id] ?? 0))
    .map((level) => level.id);
}

export function quizXp(correct: number, total: number, passed: boolean): number {
  const base = correct * XP_REWARDS.quizCorrect;
  const passBonus = passed ? XP_REWARDS.quizPass : 0;
  const perfectBonus = total > 0 && correct === total ? XP_REWARDS.quizPerfect : 0;
  return base + passBonus + perfectBonus;
}
