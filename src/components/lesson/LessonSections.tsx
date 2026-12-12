'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ArrowLeft, Lightbulb, Target } from 'lucide-react';
import type { LessonSection } from '@/lib/types';
import {
  getHukm,
  getLetter,
  getLevel,
  getQuizOfLevel,
  getSurah,
  QUIZ_ATTEMPT_SIZE,
} from '@/lib/data';
import { arNumber, cn } from '@/lib/utils';
import { SpeakButton } from '@/components/audio/SpeakButton';
import { LettersGrid } from '@/components/letters/LettersGrid';
import { ArticulationMap } from '@/components/articulation/ArticulationMap';
import { SifaatTable } from '@/components/sifaat/SifaatTable';
import { HukmCard } from '@/components/ahkam/HukmCard';
import { SurahView } from '@/components/quran/QuranComponents';
import { speakArabic } from '@/lib/audio';

const harakat = [
  { label: 'فتحة', mark: 'َ' },
  { label: 'ضمة', mark: 'ُ' },
  { label: 'كسرة', mark: 'ِ' },
  { label: 'سكون', mark: 'ْ' },
];

const tanween = [
  { label: 'تنوين فتح', mark: 'ً' },
  { label: 'تنوين ضم', mark: 'ٌ' },
  { label: 'تنوين كسر', mark: 'ٍ' },
];

/** يعرض قسمًا واحدًا من أقسام الدرس حسب نوعه. */
export function LessonSectionView({ section, index }: { section: LessonSection; index: number }) {
  switch (section.type) {
    case 'text':
      return (
        <SectionShell index={index} title={section.title}>
          <p className="whitespace-pre-line text-sm leading-8 text-content-muted sm:text-[0.95rem]">{section.body}</p>
        </SectionShell>
      );

    case 'tip':
      return (
        <div className="flex items-start gap-2.5 rounded-2xl border border-gold-300/40 bg-gold-100/50 p-4 dark:border-gold-700/30 dark:bg-gold-900/15">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold-600 dark:text-gold-400" aria-hidden />
          <p className="text-xs leading-6 text-content">{section.body}</p>
        </div>
      );

    case 'list':
      return (
        <SectionShell index={index} title={section.title}>
          {section.ordered ? (
            <ol className="space-y-2">
              {section.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex items-start gap-2.5 rounded-xl border border-line bg-surface-2 p-3 text-sm leading-7 text-content-muted">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-emerald-600/10 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                    {arNumber(itemIndex + 1)}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          ) : (
            <ul className="space-y-2">
              {section.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex items-start gap-2.5 rounded-xl border border-line bg-surface-2 p-3 text-sm leading-7 text-content-muted">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </SectionShell>
      );

    case 'example':
      return (
        <SectionShell index={index} title={section.title ?? 'مثال تطبيقي'}>
          <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-600/[0.06] to-gold-400/[0.06] p-4 text-center">
            <span className="pattern-stars absolute inset-0 opacity-20" aria-hidden />
            <p className="quran relative text-[1.8rem] font-bold leading-[2.3] sm:text-[2.1rem]">{section.text}</p>
            {section.note && <p className="relative mt-1 text-xs text-content-muted">{section.note}</p>}
            <div className="relative mt-2 flex justify-center">
              <SpeakButton text={section.text} label="استمع للمثال" size="sm" />
            </div>
          </div>
        </SectionShell>
      );

    case 'letters':
      return (
        <SectionShell index={index} title={section.title ?? 'الحروف'}>
          <LettersGrid ids={section.ids?.length ? section.ids : undefined} compact showFilters={!section.ids?.length} />
        </SectionShell>
      );

    case 'forms':
      return (
        <SectionShell index={index} title={section.title ?? 'أشكال الحروف'}>
          <FormsTable ids={section.ids} />
        </SectionShell>
      );

    case 'harakat':
      return (
        <SectionShell index={index} title={section.title ?? 'الحركات'}>
          <HarakatBoard ids={section.ids} />
        </SectionShell>
      );

    case 'makharij':
      return (
        <SectionShell index={index} title={section.title ?? 'خريطة المخارج'}>
          <ArticulationMap
            allowedPointIds={section.pointIds}
            initialPointId={section.pointIds?.[0] ?? null}
            compact={false}
          />
        </SectionShell>
      );

    case 'sifaat':
      return (
        <SectionShell index={index} title={section.title ?? 'الصفات'}>
          <SifaatTable category={section.category ?? 'الكل'} />
        </SectionShell>
      );

    case 'ahkam':
      return (
        <SectionShell index={index} title={section.title ?? 'الأحكام'}>
          <div className="grid gap-3 lg:grid-cols-2">
            {section.ruleIds.map((id) => {
              const rule = getHukm(id);
              return rule ? <HukmCard key={id} rule={rule} /> : null;
            })}
          </div>
        </SectionShell>
      );

    case 'surah': {
      const surah = getSurah(section.surahId);
      if (!surah) return null;
      return (
        <SectionShell index={index} title={`تطبيق: سورة ${surah.name}`}>
          <SurahView surah={surah} recorder />
        </SectionShell>
      );
    }

    case 'compare':
      return (
        <SectionShell index={index} title={section.title ?? 'قارن'}>
          <div className="grid gap-2 sm:grid-cols-2">
            {section.pairs.map((pair, pairIndex) => (
              <div key={pairIndex} className="rounded-2xl border border-line bg-surface-2 p-3">
                <div className="flex items-center justify-center gap-3">
                  <div className="flex flex-col items-center">
                    <span className="quran text-3xl font-bold text-emerald-700 dark:text-emerald-300">{pair.left}</span>
                    <SpeakButton text={pair.left} size="sm" variant="ghost" />
                  </div>
                  <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[9px] font-bold text-content-muted">مقابل</span>
                  <div className="flex flex-col items-center">
                    <span className="quran text-3xl font-bold text-gold-600 dark:text-gold-400">{pair.right}</span>
                    <SpeakButton text={pair.right} size="sm" variant="ghost" />
                  </div>
                </div>
                {pair.note && <p className="mt-2 text-center text-[11px] leading-5 text-content-muted">{pair.note}</p>}
              </div>
            ))}
          </div>
        </SectionShell>
      );

    case 'quiz-link': {
      const level = getLevel(section.levelId);
      const quiz = getQuizOfLevel(section.levelId);
      if (!level) return null;
      return (
        <div className="relative overflow-hidden rounded-3xl border border-gold-300/40 bg-gradient-to-br from-gold-50/80 to-surface-2 p-5 dark:border-gold-700/30 dark:from-gold-900/15 dark:to-surface-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-400/20 text-gold-700 dark:text-gold-300">
                <Target className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h3 className="text-sm font-extrabold">جاهز لاختبار {level.title}؟</h3>
                <p className="mt-0.5 text-[11px] text-content-muted">
                  {quiz
                    ? `${arNumber(Math.min(QUIZ_ATTEMPT_SIZE, quiz.questions.length))} أسئلة عشوائية من بنك ${arNumber(
                        quiz.questions.length,
                      )} • درجة الاجتياز ${arNumber(quiz.passScore)}٪`
                    : 'اختبر فهمك لما تعلمت'}
                </p>
              </div>
            </div>
            <Link
              href={`/quiz/${level.id}`}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
            >
              ابدأ الاختبار <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}

function SectionShell({
  index,
  title,
  children,
}: {
  index: number;
  title?: string;
  children: ReactNode;
}) {
  return (
    <section id={`section-${index}`} className="scroll-mt-24">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-600/10 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
          {arNumber(index + 1)}
        </span>
        <h2 className="text-lg font-extrabold leading-tight">{title ?? 'تأمل'}</h2>
      </div>
      {children}
    </section>
  );
}

function FormsTable({ ids }: { ids: string[] }) {
  const letters = ids.map((id) => getLetter(id)).filter(Boolean);
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface-2">
      <table className="w-full min-w-[32rem] text-center text-sm">
        <thead>
          <tr className="border-b border-line bg-surface-3/60 text-[11px] text-content-muted">
            <th scope="col" className="p-2.5 text-right font-bold">الحرف</th>
            <th scope="col" className="p-2.5 font-bold">منفصل</th>
            <th scope="col" className="p-2.5 font-bold">أول</th>
            <th scope="col" className="p-2.5 font-bold">وسط</th>
            <th scope="col" className="p-2.5 font-bold">آخر</th>
            <th scope="col" className="p-2.5 font-bold">استمع</th>
          </tr>
        </thead>
        <tbody>
          {letters.map((letter) =>
            letter ? (
              <tr key={letter.id} className="border-b border-line/60 last:border-0">
                <th scope="row" className="p-2.5 text-right">
                  <span className="font-bold">{letter.name}</span>
                  <span className="mr-1.5 rounded bg-surface-3 px-1.5 py-0.5 text-[9px] text-content-muted">{letter.latin}</span>
                </th>
                {(['isolated', 'initial', 'medial', 'final'] as const).map((form) => (
                  <td key={form} className="p-2.5">
                    <span className="quran text-2xl font-bold">{letter.forms[form]}</span>
                  </td>
                ))}
                <td className="p-2.5">
                  <div className="flex justify-center">
                    <SpeakButton text={letter.char} letterId={letter.id} name={letter.name} size="sm" variant="ghost" />
                  </div>
                </td>
              </tr>
            ) : null,
          )}
        </tbody>
      </table>
    </div>
  );
}

function HarakatBoard({ ids }: { ids: string[] }) {
  const [active, setActive] = useState<string | null>(null);
  const letters = ids.map((id) => getLetter(id)).filter(Boolean);

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {letters.map((letter) =>
        letter ? (
          <div key={letter.id} className="rounded-2xl border border-line bg-surface-2 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="quran text-3xl font-bold text-emerald-700 dark:text-emerald-300">{letter.char}</span>
                <div>
                  <p className="text-xs font-bold">{letter.name}</p>
                  <p className="text-[10px] text-content-muted">{letter.example.word}</p>
                </div>
              </div>
              <SpeakButton text={letter.char} letterId={letter.id} name={letter.name} size="sm" variant="soft" />
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {harakat.map((mark) => {
                const text = `${letter.char}${mark.mark}`;
                const key = `${letter.id}-${mark.label}`;
                return (
                  <button
                    key={mark.label}
                    type="button"
                    onClick={() => {
                      setActive(key);
                      void speakArabic(text, { rate: 0.7 });
                    }}
                    aria-label={`${letter.name} ${mark.label}`}
                    className={cn(
                      'btn-press rounded-xl border py-1.5 text-center transition-colors',
                      active === key ? 'border-emerald-500/50 bg-emerald-600/10' : 'border-line bg-surface hover:bg-surface-3',
                    )}
                  >
                    <span className="quran block text-xl font-bold">{text}</span>
                    <span className="block text-[9px] font-semibold text-content-muted">{mark.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {tanween.map((mark) => {
                const text = `${letter.char}${mark.mark}`;
                return (
                  <button
                    key={mark.label}
                    type="button"
                    onClick={() => void speakArabic(text, { rate: 0.7 })}
                    aria-label={`${letter.name} ${mark.label}`}
                    className="btn-press rounded-xl border border-line bg-surface py-1 text-center hover:bg-surface-3"
                  >
                    <span className="quran block text-lg font-bold">{text}</span>
                    <span className="block text-[8px] font-semibold text-content-muted">{mark.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null,
      )}
    </div>
  );
}
