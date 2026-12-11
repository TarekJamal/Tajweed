'use client';

import { useMemo, useState } from 'react';
import { Info, Search } from 'lucide-react';
import {
  getMakhraj,
  getMakhrajGroup,
  getSifaatByCategory,
  getSifaatOfLetter,
  letters,
  sifaat,
} from '@/lib/data';
import type { Sifah, SifahCategory } from '@/lib/types';
import { cn, arNumber } from '@/lib/utils';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SpeakButton } from '@/components/audio/SpeakButton';

/* ───────────────────────────── جدول الصفات ───────────────────────────── */

export function SifaatTable({
  category = 'الكل',
  compact = false,
}: {
  category?: SifahCategory | 'الكل';
  compact?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SifahCategory | 'الكل'>(category);
  const [expanded, setExpanded] = useState<string | null>(null);

  const items = useMemo(() => {
    return sifaat
      .filter((s) => (filter === 'الكل' ? true : s.category === filter))
      .filter((s) => {
        if (!query.trim()) return true;
        const q = query.trim();
        return (
          s.name.includes(q) ||
          s.definition.includes(q) ||
          s.letters.some((letter) => letter.includes(q))
        );
      })
      .sort((a, b) => a.rank - b.rank);
  }, [filter, query]);

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث عن صفة أو حرف…"
            aria-label="بحث في الصفات"
            className="h-10 w-full rounded-2xl border border-line bg-surface-2 pr-10 pl-4 text-sm outline-none transition-colors focus:border-emerald-500/50"
          />
        </div>
        <SegmentedControl
          label="نوع الصفة"
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'الكل', label: 'الكل' },
            { value: 'لازمة', label: 'لازمة' },
            { value: 'عارضة', label: 'عارضة' },
          ]}
        />
      </div>

      <div className="space-y-2">
        {items.map((sifah) => {
          const open = expanded === sifah.id;
          const opposite = sifah.opposite ? sifaat.find((s) => s.id === sifah.opposite) : undefined;
          return (
            <div
              key={sifah.id}
              className={cn(
                'overflow-hidden rounded-2xl border border-line bg-surface-2 transition-colors',
                open && 'border-emerald-500/30',
              )}
            >
              <button
                type="button"
                onClick={() => setExpanded(open ? null : sifah.id)}
                aria-expanded={open}
                className="flex w-full items-center gap-3 p-3 text-right"
              >
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold text-white"
                  style={{ backgroundColor: sifah.color }}
                >
                  {arNumber(sifah.rank)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{sifah.name}</span>
                    <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-content-muted">
                      {sifah.category}
                    </span>
                    {sifah.kind === 'ضد' && (
                      <span className="rounded-full border border-line px-2 py-0.5 text-[10px] text-content-muted">
                        ضدها: {opposite?.name ?? '—'}
                      </span>
                    )}
                  </span>
                  {!compact && (
                    <span className="mt-0.5 line-clamp-1 block text-[11px] text-content-muted">{sifah.definition}</span>
                  )}
                </span>
                <span className="quran hidden shrink-0 text-lg font-bold text-content-muted sm:block">
                  {sifah.letters.slice(0, 7).join(' ')}
                  {sifah.letters.length > 7 ? ' …' : ''}
                </span>
              </button>

              {open && (
                <div className="border-t border-line px-4 pb-4 pt-3">
                  <p className="text-sm leading-7 text-content-muted">{sifah.definition}</p>
                  <p className="mt-2 text-xs leading-6 text-content-muted">
                    <span className="font-bold text-content">الأثر:</span> {sifah.effect}
                  </p>
                  <div className="mt-3">
                    <p className="mb-1.5 text-[11px] font-bold text-content-muted">حروفها ({arNumber(sifah.letters.length)})</p>
                    <div className="flex flex-wrap gap-1.5">
                      {sifah.letters.map((char) => (
                        <span
                          key={char}
                          className="quran grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface text-lg font-bold"
                        >
                          {char}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-3/60 px-3 py-2">
                    <p className="text-[11px] text-content-muted">
                      <span className="font-bold text-content">مفتاح الحفظ:</span> {sifah.mnemonic} • مثال: {sifah.example}
                    </p>
                    <SpeakButton text={sifah.example} label="استمع" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {!items.length && (
          <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-content-muted">
            لا توجد صفات مطابقة.
          </p>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── رسم بياني ───────────────────────────── */

export function SifaatChart({ category = 'لازمة' }: { category?: SifahCategory }) {
  const items = getSifaatByCategory(category).slice(0, 12);
  const max = Math.max(...items.map((s) => s.letters.length), 1);
  return (
    <div className="card-surface rounded-3xl p-4">
      <p className="mb-3 text-xs font-bold text-content-muted">عدد حروف كل صفة (الأكثر أولًا)</p>
      <div className="space-y-2">
        {[...items]
          .sort((a, b) => b.letters.length - a.letters.length)
          .map((sifah) => (
            <div key={sifah.id} className="flex items-center gap-2">
              <span className="w-20 shrink-0 truncate text-[11px] font-semibold">{sifah.name}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${(sifah.letters.length / max) * 100}%`, backgroundColor: sifah.color }}
                />
              </div>
              <span className="w-6 text-left text-[10px] font-bold text-content-muted">{arNumber(sifah.letters.length)}</span>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ───────────────────────────── تحليل حرف ───────────────────────────── */

export function LetterSifaatAnalyzer() {
  const [letterId, setLetterId] = useState('taa');
  const letter = letters.find((l) => l.id === letterId) ?? letters[0];
  const makhraj = getMakhraj(letter.makhrajId);
  const group = makhraj ? getMakhrajGroup(makhraj.group) : undefined;
  const ownSifaat = getSifaatOfLetter(letter.char);

  return (
    <div className="card-surface rounded-3xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <div
          className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl border border-line"
          style={{ background: `linear-gradient(140deg, ${group?.color ?? '#0B6E4F'}20, transparent)` }}
        >
          <span className="quran text-5xl font-bold" style={{ color: group?.color }}>
            {letter.char}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <label htmlFor="letter-analyzer" className="text-[11px] font-bold text-content-muted">
            اختر حرفًا لتحليل صفاته
          </label>
          <select
            id="letter-analyzer"
            value={letter.id}
            onChange={(event) => setLetterId(event.target.value)}
            className="mt-1 h-10 w-full max-w-xs rounded-xl border border-line bg-surface-2 px-3 text-sm font-semibold outline-none focus:border-emerald-500/50"
          >
            {letters.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.char})
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-[11px] text-content-muted">
            المخرج: {makhraj?.shortName} • {ownSifaat.length} صفة لازمة
          </p>
        </div>
        <SpeakButton text={letter.char} letterId={letter.id} name={letter.name} label="استمع" variant="soft" />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {ownSifaat.map((sifah) => (
          <span
            key={sifah.id}
            title={sifah.definition}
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

      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-content-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-500" aria-hidden />
        كل حرف له مخرج واحد وصفات متعددة؛ ومعرفة الصفات تميّز الحروف المتشابهة في المخرج.
      </p>
    </div>
  );
}

/* ───────────────────────────── أزواج الصفات ───────────────────────────── */

export function SifaatPairs() {
  const pairs = useMemo(() => {
    const result: { first: Sifah; second?: Sifah }[] = [];
    const seen = new Set<string>();
    for (const sifah of getSifaatByCategory('لازمة')) {
      if (seen.has(sifah.id)) continue;
      const opposite = sifah.opposite ? sifaat.find((s) => s.id === sifah.opposite) : undefined;
      if (opposite) {
        seen.add(sifah.id);
        seen.add(opposite.id);
        result.push({ first: sifah, second: opposite });
      } else if (sifah.kind === 'بين') {
        seen.add(sifah.id);
        result.push({ first: sifah });
      }
    }
    return result;
  }, []);

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {pairs.map(({ first, second }) => (
        <div key={first.id} className="rounded-2xl border border-line bg-surface-2 p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: first.color }} />
            <span className="text-sm font-bold">{first.name}</span>
            {second && (
              <>
                <span className="text-xs text-content-muted">↔</span>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: second.color }} />
                <span className="text-sm font-bold">{second.name}</span>
              </>
            )}
            {!second && <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] text-content-muted">بين ضدين</span>}
          </div>
          <p className="mt-1 text-[11px] leading-5 text-content-muted">{first.definition}</p>
        </div>
      ))}
    </div>
  );
}
