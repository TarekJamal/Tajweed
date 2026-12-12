/**
 * أنواع البيانات المشتركة في التطبيق
 * كل المحتوى يُقرأ من ملفات JSON في src/data ويُعامل عبر هذه الأنواع.
 */

export type LevelId = 'letters' | 'makharij' | 'sifaat' | 'ahkam' | 'quran';
export type MakhrajGroupId = 'jauf' | 'halq' | 'lisan' | 'shafatan' | 'khayshum';
export type ThemeMode = 'system' | 'light' | 'dark';
export type SifahCategory = 'لازمة' | 'عارضة';
export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'emerald';

/* ───────────────────────────── الحروف ───────────────────────────── */

export interface LetterForms {
  isolated: string;
  initial: string;
  medial: string;
  final: string;
}

export interface Letter {
  id: string;
  char: string;
  name: string;
  latin: string;
  order: number;
  makhrajId: string;
  forms: LetterForms;
  example: { word: string; note: string };
  description: string;
  note?: string;
}

/* ───────────────────────────── المخارج ───────────────────────────── */

export interface MakhrajGroup {
  id: MakhrajGroupId;
  name: string;
  description: string;
  color: string;
  letters: string[];
}

export interface MakhrajPoint {
  id: string;
  group: MakhrajGroupId;
  name: string;
  shortName: string;
  description: string;
  tip: string;
  letters: string[];
  x: number;
  y: number;
  order: number;
}

/* ───────────────────────────── الصفات ───────────────────────────── */

export interface Sifah {
  id: string;
  name: string;
  category: SifahCategory;
  kind: 'ضد' | 'لا ضد' | 'بين';
  opposite?: string;
  rank: number;
  definition: string;
  letters: string[];
  effect: string;
  example: string;
  color: string;
  mnemonic: string;
}

/* ───────────────────────────── الأحكام ───────────────────────────── */

export interface RuleExample {
  text: string;
  highlight: string;
  note: string;
}

export interface Hukm {
  id: string;
  name: string;
  order: number;
  letters: string[];
  definition: string;
  how: string;
  example: RuleExample;
  tip: string;
  color: string;
  icon: string;
}

export interface AhkamModule {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  icon: string;
  color: string;
  rules: Hukm[];
}

/* ───────────────────────────── الدروس ───────────────────────────── */

export interface Level {
  id: LevelId;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  gradient: string;
  icon: string;
  duration: number;
  skills: string[];
  lessonIds: string[];
  quizId: string;
}

export interface ComparePair {
  left: string;
  right: string;
  note?: string;
}

export type LessonSection =
  | { type: 'text'; title?: string; body: string }
  | { type: 'tip'; body: string }
  | { type: 'list'; title?: string; items: string[]; ordered?: boolean }
  | { type: 'example'; title?: string; text: string; note?: string }
  | { type: 'letters'; title?: string; ids?: string[] }
  | { type: 'forms'; title?: string; ids: string[] }
  | { type: 'harakat'; title?: string; ids: string[] }
  | { type: 'makharij'; title?: string; pointIds?: string[] }
  | { type: 'sifaat'; title?: string; category?: SifahCategory | 'الكل' }
  | { type: 'ahkam'; title?: string; ruleIds: string[] }
  | { type: 'surah'; surahId: string }
  | { type: 'compare'; title?: string; pairs: ComparePair[] }
  | { type: 'quiz-link'; levelId: LevelId };

export interface Lesson {
  id: string;
  levelId: LevelId;
  title: string;
  subtitle: string;
  order: number;
  duration: number;
  xp: number;
  icon: string;
  objectives: string[];
  sections: LessonSection[];
}

/* ───────────────────────────── الاختبارات ───────────────────────────── */

interface QuestionBase {
  id: string;
  prompt: string;
  explanation: string;
}

export interface McqQuestion extends QuestionBase {
  type: 'mcq';
  options: string[];
  answer: number;
  optionsChars?: string[];
}

export interface TrueFalseQuestion extends QuestionBase {
  type: 'truefalse';
  answer: boolean;
}

export interface ListenQuestion extends QuestionBase {
  type: 'listen';
  options: string[];
  answer: number;
  listenText?: string;
  audioSrc?: string;
}

export interface MatchPair {
  left: string;
  right: string;
}

export interface MatchQuestion extends QuestionBase {
  type: 'match';
  pairs: MatchPair[];
}

export interface OrderQuestion extends QuestionBase {
  type: 'order';
  items: string[];
}

export type Question = McqQuestion | TrueFalseQuestion | ListenQuestion | MatchQuestion | OrderQuestion;

export interface Quiz {
  id: string;
  levelId: LevelId;
  title: string;
  description: string;
  passScore: number;
  questions: Question[];
}

/* ───────────────────────────── القرآن ───────────────────────────── */

export interface AyahRule {
  word: string;
  ruleId: string;
  note: string;
}

export interface Ayah {
  number: number;
  text: string;
  audio: string;
  rules: AyahRule[];
}

export interface Surah {
  id: string;
  number: number;
  name: string;
  meaning: string;
  bismillah: boolean;
  ayahs: Ayah[];
}

/* ───────────────────────────── الشارات ───────────────────────────── */

export type BadgeCondition =
  | { type: 'lessons'; value: number }
  | { type: 'letters'; value: number }
  | { type: 'makharij'; value: number }
  | { type: 'xp'; value: number }
  | { type: 'streak'; value: number }
  | { type: 'minutes'; value: number }
  | { type: 'perfectQuiz'; value: number }
  | { type: 'quizScore'; value: number; levelId: LevelId }
  | { type: 'level'; value: number; levelId: LevelId };

export interface Badge {
  id: string;
  name: string;
  description: string;
  hint: string;
  icon: string;
  tier: BadgeTier;
  condition: BadgeCondition;
}

/* ───────────────────────────── التقدم ───────────────────────────── */

export type NotificationKind = 'xp' | 'badge' | 'level' | 'info' | 'success' | 'streak';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message?: string;
  icon?: string;
}

export interface LessonProgress {
  completed: boolean;
  completedAt?: string;
  visits?: number;
}

export interface QuizProgress {
  best: number;
  lastScore: number;
  attempts: number;
  passed: boolean;
  lastAt: string;
}

export interface ReminderSettings {
  enabled: boolean;
  time: string;
}

export interface AppSettings {
  theme: ThemeMode;
  sound: boolean;
  volume: number;
  fontScale: number;
  reduceMotion: boolean;
  showTajweedColors: boolean;
  /** علامات تجويد لا تعتمد على اللون (تسطير ونقش) لمن لديه عمى ألوان. */
  showTajweedPatterns: boolean;
  reminder: ReminderSettings;
  reciter: 'alafasy';
}

export interface StreakData {
  current: number;
  longest: number;
  lastActive: string | null;
}

/** خريطة النشاط اليومي: التاريخ ← دقائق التعلم */
export type ActivityMap = Record<string, number>;

/* ───────────────────────────── النسخ الاحتياطي ───────────────────────────── */

/** التقدم القابل للتصدير والاستيراد (لا يشمل التسجيلات الصوتية). */
export interface ProgressBackup {
  xp: number;
  streak: StreakData;
  lessons: Record<string, LessonProgress>;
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
}

export interface BackupFile {
  app: 'tagweed';
  version: number;
  exportedAt: string;
  progress: ProgressBackup;
  settings: AppSettings;
}

export interface QuizResult {
  levelId: LevelId;
  correct: number;
  total: number;
  score: number;
  xpEarned: number;
}
