'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, ExternalLink, Search, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  getLettersOfMakhraj,
  getMakhraj,
  getMakhrajGroup,
  getSifaatOfLetter,
  letters as allLetters,
  makhrajGroups,
  normalizeArabic,
} from '@/lib/data';
import type { Letter } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { useHydrated } from '@/hooks/useHydrated';
import { Modal } from '@/components/ui/Modal';
import { SpeakButton } from '@/components/audio/SpeakButton';
import { GameIcon } from '@/components/ui/GameIcon';
import { SegmentedControl } from '@/components/ui/SegmentedControl';

/* ───────────────────────────── بطاقة الحرف ───────────────────────────── */

export function LetterCard({
  letter,
  explored,
  onClick,
  compact = false,
}: {
  letter: Letter;
  explored?: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  const group = getMakhrajGroup(letter.makhrajId.startsWith('halq') ? 'halq' : getMakhraj(letter.makhrajId)?.group ?? 'lisan');
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${letter.name} — ${group?.name ?? ''}. اضغط لعرض التفاصيل`}
      className={cn(
        'btn-press group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface-2 text-center shadow-sm hover:-translate-y-1 hover:border-gold-300/60 hover:shadow-gold',
        compact ? 'aspect-square p-1.5' : 'aspect-[4/5] p-2',
      )}
    >
      <span
        className="absolute inset-x-0 top-0 h-1 opacity-70"
        style={{ backgroundColor: group?.color ?? '#0B6E4F' }}
        aria-hidden
      />
      {explored && (
        <span className="absolute left-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-emerald-600 text-white">
          <Check size={10} strokeWidth={3} aria-hidden />
        </span>
      )}
      <span
        className={cn(
          'quran font-bold leading-none transition-transform duration-300 group-hover:scale-110',
          compact ? 'text-[2rem]' : 'text-[2.6rem]',
        )}
        style={{ color: group?.color }}
      >
        {letter.char}
      </span>
      <span className={cn('mt-1 font-semibold text-content-muted', compact ? 'text-[9px]' : 'text-[11px]')}>
        {letter.name}
      </span>
    </button>
  );
}

/* ───────────────────────────── تفاصيل الحرف ───────────────────────────── */

const formLabels = [
  { key: 'isolated', label: 'منفصل' },
  { key: 'initial', label: 'أول' },
  { key: 'medial', label: 'وسط' },
  { key: 'final', label: 'آخر' },
] as const;

const harakat = [
  { label: 'فتحة', mark: 'َ' },
  { label: 'ضمة', mark: 'ُ' },
  { label: 'كسرة', mark: 'ِ' },
  { label: 'سكون', mark: 'ْ' },
];

export function LetterDetail({
  letter,
  onPrevious,
  onNext,
}: {
  letter: Letter;
  onPrevious?: () => void;
  onNext?: () => void;
}) {
  const makhraj = getMakhraj(letter.makhrajId);
  const group = makhraj ? getMakhrajGroup(makhraj.group) : undefined;
  const sifaat = getSifaatOfLetter(letter.char);
  const exploreLetter = useAppStore((s) => s.exploreLetter);
  const explored = useAppStore((s) => s.exploredLetters.includes(letter.id));
  const [selectedHaraka, setSelectedHaraka] = useState<string | null>(null);

  // تسجيل الاستكشاف عند فتح البطاقة
  useEffect(() => {
    exploreLetter(letter.id);
  }, [letter.id, exploreLetter]);

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div
          className="relative grid h-32 w-32 shrink-0 place-items-center self-center overflow-hidden rounded-3xl border border-line sm:self-start"
          style={{ background: `linear-gradient(140deg, ${group?.color ?? '#0B6E4F'}18, transparent)` }}
        >
          <span className="pattern-stars absolute inset-0 opacity-40" aria-hidden />
          <span className="quran relative text-[5.5rem] font-bold leading-none" style={{ color: group?.color }}>
            {letter.char}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-2xl font-extrabold">{letter.name}</h3>
            <span className="rounded-full bg-surface-3 px-2.5 py-0.5 text-[11px] font-bold text-content-muted">
              {letter.latin}
            </span>
            {explored && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                <Check size={11} strokeWidth={3} aria-hidden /> تم الاستكشاف
              </span>
            )}
          </div>
          <p className="mt-2 text-sm leading-7 text-content-muted">{letter.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <SpeakButton text={letter.char} letterId={letter.id} name={letter.name} label="اسم الحرف" />
            <SpeakButton text={letter.char} letterId={letter.id} name={letter.name} mode="sound" label="صوت الحرف" variant="soft" />
            {makhraj && (
              <Link
                href={`/articulation?point=${makhraj.id}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-line px-3 text-xs font-bold text-content-muted transition-colors hover:bg-surface-3 hover:text-content"
              >
                <GameIcon name="location" size={14} />
                {makhraj.shortName}
                <ExternalLink className="h-3 w-3" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* أشكال الحرف */}
      <section className="mt-6" aria-labelledby={`forms-${letter.id}`}>
        <h4 id={`forms-${letter.id}`} className="mb-2 text-sm font-bold">أشكال الحرف</h4>
        <div className="grid grid-cols-4 gap-2">
          {formLabels.map((form) => (
            <div key={form.key} className="rounded-2xl border border-line bg-surface-2 p-2 text-center">
              <span className="quran block text-3xl font-bold">{letter.forms[form.key]}</span>
              <span className="mt-1 block text-[10px] font-semibold text-content-muted">{form.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* الحركات */}
      <section className="mt-5" aria-labelledby={`harakat-${letter.id}`}>
        <h4 id={`harakat-${letter.id}`} className="mb-2 text-sm font-bold">مع الحركات</h4>
        <div className="grid grid-cols-4 gap-2">
          {harakat.map((h) => {
            const text = `${letter.char}${h.mark}`;
            return (
              <button
                key={h.label}
                type="button"
                onClick={() => {
                  setSelectedHaraka(h.label);
                  void import('@/lib/audio').then((mod) => mod.speakArabic(text));
                }}
                className={cn(
                  'btn-press rounded-2xl border p-2 text-center transition-colors',
                  selectedHaraka === h.label
                    ? 'border-emerald-500/50 bg-emerald-600/10'
                    : 'border-line bg-surface-2 hover:bg-surface-3',
                )}
                aria-label={`${letter.name} ${h.label}`}
              >
                <span className="quran block text-2xl font-bold">{text}</span>
                <span className="mt-1 block text-[10px] font-semibold text-content-muted">{h.label}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[
            { label: 'تنوين فتح', text: `${letter.char}ًا` },
            { label: 'تنوين ضم', text: `${letter.char}ٌ` },
            { label: 'تنوين كسر', text: `${letter.char}ٍ` },
          ].map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => void import('@/lib/audio').then((mod) => mod.speakArabic(t.text))}
              className="btn-press rounded-2xl border border-line bg-surface-2 p-2 text-center hover:bg-surface-3"
              aria-label={`${letter.name} ${t.label}`}
            >
              <span className="quran block text-2xl font-bold">{t.text}</span>
              <span className="mt-1 block text-[10px] font-semibold text-content-muted">{t.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* الصفات */}
      <section className="mt-5" aria-labelledby={`sifaat-${letter.id}`}>
        <h4 id={`sifaat-${letter.id}`} className="mb-2 text-sm font-bold">صفاته اللازمة</h4>
        <div className="flex flex-wrap gap-1.5">
          {sifaat.map((sifah) => (
            <span
              key={sifah.id}
              className="rounded-full border px-2.5 py-1 text-[11px] font-bold"
              style={{
                borderColor: `${sifah.color}45`,
                backgroundColor: `${sifah.color}12`,
                color: sifah.color,
              }}
            >
              {sifah.name}
            </span>
          ))}
        </div>
      </section>

      {/* المثال */}
      <section className="mt-5 rounded-2xl border border-gold-300/40 bg-gold-100/50 p-4 dark:border-gold-700/30 dark:bg-gold-900/15">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-gold-700 dark:text-gold-300">مثال</p>
            <p className="quran mt-1 text-3xl font-bold">{letter.example.word}</p>
            <p className="mt-1 text-xs text-content-muted">{letter.example.note}</p>
          </div>
          <SpeakButton text={letter.example.word} label="استمع" variant="soft" />
        </div>
      </section>

      {letter.note && (
        <p className="mt-4 flex items-start gap-2 text-xs leading-6 text-content-muted">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-500" aria-hidden />
          {letter.note}
        </p>
      )}

      {(onPrevious || onNext) && (
        <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!onPrevious}
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-xs font-bold disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5 rotate-180" aria-hidden /> السابق
          </button>
          <span className="text-[11px] text-content-muted">تنقّل بين الحروف</span>
          <button
            type="button"
            onClick={onNext}
            disabled={!onNext}
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-xs font-bold disabled:opacity-40"
          >
            التالي <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────────── شبكة الحروف ───────────────────────────── */

export function LettersGrid({
  ids,
  compact = false,
  showFilters = true,
  className,
}: {
  ids?: string[];
  compact?: boolean;
  showFilters?: boolean;
  className?: string;
}) {
  const hydrated = useHydrated();
  const exploredLetters = useAppStore((s) => s.exploredLetters);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'all' | string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const source = useMemo(() => {
    if (ids && ids.length) {
      return ids.map((id) => allLetters.find((l) => l.id === id)).filter((l): l is Letter => Boolean(l));
    }
    return allLetters;
  }, [ids]);

  const filtered = useMemo(() => {
    const q = normalizeArabic(query);
    return source.filter((letter) => {
      const makhraj = getMakhraj(letter.makhrajId);
      const matchGroup = group === 'all' || makhraj?.group === group;
      const matchQuery =
        !q ||
        normalizeArabic(letter.name).includes(q) ||
        letter.char.includes(query) ||
        letter.latin.toLowerCase().includes(query.toLowerCase());
      return matchGroup && matchQuery;
    });
  }, [source, group, query]);

  const selectedLetter = selectedId ? allLetters.find((l) => l.id === selectedId) : undefined;
  const selectedIndex = selectedLetter ? filtered.findIndex((l) => l.id === selectedLetter.id) : -1;

  return (
    <div className={className}>
      {showFilters && (
        <div className="mb-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث باسم الحرف أو رمزه…"
              aria-label="بحث في الحروف"
              className="h-11 w-full rounded-2xl border border-line bg-surface-2 pr-10 pl-4 text-sm outline-none transition-colors placeholder:text-content-muted/70 focus:border-emerald-500/50"
            />
          </div>
          <div className="no-scrollbar overflow-x-auto pb-1">
            <SegmentedControl
              label="تصفية حسب المخرج"
              size="sm"
              value={group}
              onChange={setGroup}
              options={[
                { value: 'all', label: 'كل الحروف' },
                ...makhrajGroups.map((g) => ({ value: g.id, label: g.name })),
              ]}
            />
          </div>
        </div>
      )}

      {filtered.length ? (
        <div className={cn('grid gap-2.5', compact ? 'grid-cols-4 sm:grid-cols-7' : 'grid-cols-4 sm:grid-cols-6 lg:grid-cols-7')}>
          {filtered.map((letter) => (
            <LetterCard
              key={letter.id}
              letter={letter}
              compact={compact}
              explored={hydrated && exploredLetters.includes(letter.id)}
              onClick={() => setSelectedId(letter.id)}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-content-muted">
          لا توجد حروف مطابقة لبحثك.
        </p>
      )}

      <Modal
        open={Boolean(selectedLetter)}
        onClose={() => setSelectedId(null)}
        title={selectedLetter ? `${selectedLetter.name}` : 'الحرف'}
        description="استمع، وشاهد الأشكال والحركات والصفات"
        size="lg"
      >
        {selectedLetter && (
          <LetterDetail
            letter={selectedLetter}
            onPrevious={
              selectedIndex > 0 ? () => setSelectedId(filtered[selectedIndex - 1].id) : undefined
            }
            onNext={
              selectedIndex >= 0 && selectedIndex < filtered.length - 1
                ? () => setSelectedId(filtered[selectedIndex + 1].id)
                : undefined
            }
          />
        )}
      </Modal>
    </div>
  );
}

/** شبكة مصغّرة لعرض حروف مخرج معيّن. */
export function MakhrajLetters({ makhrajId }: { makhrajId: string }) {
  const letters = getLettersOfMakhraj(makhrajId);
  return (
    <div className="flex flex-wrap gap-2">
      {letters.map((letter) => (
        <motion.span
          key={letter.id}
          className="quran grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface-2 text-2xl font-bold"
          whileHover={{ y: -3 }}
        >
          {letter.char}
        </motion.span>
      ))}
    </div>
  );
}
