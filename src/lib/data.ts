/**
 * طبقة الوصول إلى المحتوى: تحويل ملفات JSON إلى كائنات مطبوعة الأنواع
 * ودوال مساعدة للبحث والربط بين الحروف والمخارج والصفات والأحكام.
 */
import lettersJson from '@/data/letters.json';
import makharijJson from '@/data/makharij.json';
import sifaatJson from '@/data/sifaat.json';
import ahkamJson from '@/data/ahkam.json';
import levelsJson from '@/data/levels.json';
import lessonsJson from '@/data/lessons.json';
import quizzesJson from '@/data/quizzes.json';
import ayatJson from '@/data/ayat.json';
import badgesJson from '@/data/badges.json';

import type {
  AhkamModule,
  Ayah,
  Badge,
  Hukm,
  Lesson,
  Letter,
  Level,
  LevelId,
  MakhrajGroup,
  MakhrajPoint,
  Quiz,
  Sifah,
  Surah,
} from './types';

/* ───────────────────────────── البيانات الخام ───────────────────────────── */

export const letters = (lettersJson.letters as unknown) as Letter[];
export const makhrajGroups = (makharijJson.groups as unknown) as MakhrajGroup[];
export const makhrajPoints = (makharijJson.points as unknown) as MakhrajPoint[];
export const sifaat = (sifaatJson.sifaat as unknown) as Sifah[];
export const ahkamModules = (ahkamJson.modules as unknown) as AhkamModule[];
export const levels = (levelsJson.levels as unknown) as Level[];
export const lessons = (lessonsJson.lessons as unknown) as Lesson[];
export const quizzes = (quizzesJson.quizzes as unknown) as Quiz[];
export const surahs = (ayatJson.surahs as unknown) as Surah[];
export const badges = (badgesJson.badges as unknown) as Badge[];

/** عدد الأسئلة المسحوبة عشوائيًا من بنك كل مستوى في المحاولة الواحدة. */
export const QUIZ_ATTEMPT_SIZE = 10;

/* ───────────────────────────── فهارس سريعة ───────────────────────────── */

export const lettersById = new Map(letters.map((l) => [l.id, l]));
export const lettersByChar = new Map(letters.map((l) => [l.char, l]));
export const makhrajById = new Map(makhrajPoints.map((m) => [m.id, m]));
export const makhrajGroupById = new Map(makhrajGroups.map((g) => [g.id, g]));
export const sifahById = new Map(sifaat.map((s) => [s.id, s]));
export const levelById = new Map(levels.map((l) => [l.id, l]));
export const lessonById = new Map(lessons.map((l) => [l.id, l]));
export const quizById = new Map(quizzes.map((q) => [q.id, q]));
export const surahById = new Map(surahs.map((s) => [s.id, s]));
export const badgeById = new Map(badges.map((b) => [b.id, b]));

/** كل الأحكام مسطّحة مع اسم وحدتها. */
export const allRules: (Hukm & { moduleId: string; moduleTitle: string })[] = ahkamModules.flatMap(
  (module) => module.rules.map((rule) => ({ ...rule, moduleId: module.id, moduleTitle: module.title })),
);

export const ruleById = new Map(allRules.map((r) => [r.id, r]));

export const ruleColors: Record<string, string> = Object.fromEntries(
  allRules.map((r) => [r.id, r.color]),
);

/* ───────────────────────────── دوال مساعدة ───────────────────────────── */

export function getLetter(id: string): Letter | undefined {
  return lettersById.get(id);
}

export function getLetterByChar(char: string): Letter | undefined {
  return lettersByChar.get(char);
}

export function getMakhraj(id: string): MakhrajPoint | undefined {
  return makhrajById.get(id);
}

export function getMakhrajGroup(id: string): MakhrajGroup | undefined {
  return makhrajGroupById.get(id as MakhrajGroup['id']);
}

export function getMakhrajOfLetter(letter: Letter | string): MakhrajPoint | undefined {
  const l = typeof letter === 'string' ? getLetterByChar(letter) ?? getLetter(letter) : letter;
  return l ? makhrajById.get(l.makhrajId) : undefined;
}

export function getLettersOfMakhraj(id: string): Letter[] {
  const point = makhrajById.get(id);
  if (!point) return [];
  return point.letters
    .map((char) => lettersByChar.get(char))
    .filter((l): l is Letter => Boolean(l));
}

/** الصفات اللازمة لحرف معيّن (بمطابقة رمز الحرف). */
export function getSifaatOfLetter(char: string): Sifah[] {
  return sifaat.filter((s) => s.category === 'لازمة' && s.letters.includes(char));
}

export function getSifaatByCategory(category: Sifah['category']): Sifah[] {
  return sifaat.filter((s) => s.category === category).sort((a, b) => a.rank - b.rank);
}

export function getLevel(id: string): Level | undefined {
  return levelById.get(id as LevelId);
}

export function getLesson(id: string): Lesson | undefined {
  return lessonById.get(id);
}

export function getLessonsOfLevel(levelId: LevelId): Lesson[] {
  return lessons.filter((l) => l.levelId === levelId).sort((a, b) => a.order - b.order);
}

export function getQuiz(id: string): Quiz | undefined {
  return quizById.get(id);
}

export function getQuizOfLevel(levelId: LevelId): Quiz | undefined {
  return quizzes.find((q) => q.levelId === levelId);
}

export function getSurah(id: string): Surah | undefined {
  return surahById.get(id);
}

export function getBadge(id: string): Badge | undefined {
  return badgeById.get(id);
}

export function getHukm(id: string): Hukm | undefined {
  return ruleById.get(id);
}

export function getRuleOfWord(ayah: Ayah, word: string) {
  return ayah.rules.find((r) => r.word === word);
}

/* ───────────────────────────── نصوص عربية ───────────────────────────── */

/** إزالة التشكيل والعلامات لتسهيل البحث. */
export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

/** تقسيم نص إلى أجزاء مع تمييز موضع قاعدة معينة. */
export function splitHighlight(text: string, highlight: string): { text: string; mark: boolean }[] {
  if (!highlight) return [{ text, mark: false }];
  const index = text.indexOf(highlight);
  if (index === -1) return [{ text, mark: false }];
  const before = text.slice(0, index);
  const after = text.slice(index + highlight.length);
  return [
    ...(before ? [{ text: before, mark: false }] : []),
    { text: highlight, mark: true },
    ...(after ? [{ text: after, mark: false }] : []),
  ];
}

export function totalAyahs(): number {
  return surahs.reduce((sum, s) => sum + s.ayahs.length, 0);
}
