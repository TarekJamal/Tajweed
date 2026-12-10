'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, Sparkles } from 'lucide-react';
import {
  getLetter,
  getLettersOfMakhraj,
  getMakhraj,
  getMakhrajOfLetter,
  makhrajGroups,
  makhrajPoints,
} from '@/lib/data';
import type { MakhrajGroupId, MakhrajPoint } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { GameIcon } from '@/components/ui/GameIcon';
import { SpeakButton } from '@/components/audio/SpeakButton';

interface ArticulationMapProps {
  className?: string;
  compact?: boolean;
  initialPointId?: string | null;
  activeLetterId?: string | null;
  showPanel?: boolean;
  allowedPointIds?: string[];
  onSelectPoint?: (point: MakhrajPoint | null) => void;
}

const groupFilters: { id: MakhrajGroupId | 'all'; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'jauf', label: 'الجوف' },
  { id: 'halq', label: 'الحلق' },
  { id: 'lisan', label: 'اللسان' },
  { id: 'shafatan', label: 'الشفتان' },
  { id: 'khayshum', label: 'الخيشوم' },
];

export function ArticulationMap({
  className,
  compact = false,
  initialPointId = null,
  activeLetterId = null,
  showPanel = true,
  allowedPointIds,
  onSelectPoint,
}: ArticulationMapProps) {
  const uid = useId().replace(/:/g, '');
  const [selectedId, setSelectedId] = useState<string | null>(initialPointId);
  const [filter, setFilter] = useState<MakhrajGroupId | 'all'>('all');
  const exploreMakhraj = useAppStore((s) => s.exploreMakhraj);

  const points = useMemo(() => {
    const list = allowedPointIds
      ? makhrajPoints.filter((p) => allowedPointIds.includes(p.id))
      : makhrajPoints;
    return [...list].sort((a, b) => a.order - b.order);
  }, [allowedPointIds]);

  const selected = selectedId ? getMakhraj(selectedId) : null;
  const selectedGroup = selected?.group;

  // عند اختيار حرف معيّن، انتقل تلقائيًا إلى مخرجه
  useEffect(() => {
    if (!activeLetterId) return;
    const letter = getLetter(activeLetterId);
    const makhraj = letter ? getMakhrajOfLetter(letter) : undefined;
    if (makhraj) setSelectedId(makhraj.id);
  }, [activeLetterId]);

  const choose = (point: MakhrajPoint | null) => {
    setSelectedId(point?.id ?? null);
    if (point) exploreMakhraj(point.id);
    onSelectPoint?.(point);
  };

  const isDimmed = (point: MakhrajPoint) =>
    filter !== 'all' && point.group !== filter;

  return (
    <div className={cn('w-full', className)}>
      {!compact && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {groupFilters.map((item) => {
            const group = item.id !== 'all' ? makhrajGroups.find((g) => g.id === item.id) : null;
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  'btn-press inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors',
                  active
                    ? 'border-transparent text-white shadow-sm'
                    : 'border-line bg-surface-2 text-content-muted hover:text-content',
                )}
                style={active ? { backgroundColor: group?.color ?? '#0B6E4F' } : undefined}
              >
                {group && <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: group.color }} />}
                {item.label}
              </button>
            );
          })}
          <span className="ml-auto hidden items-center gap-1 text-[11px] text-content-muted sm:flex">
            <Sparkles className="h-3.5 w-3.5 text-gold-500" aria-hidden />
            اضغط على أي نقطة مضيئة
          </span>
        </div>
      )}

      <div
        className={cn(
          'relative w-full overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-[#F7ECDA] via-[#FAF3E6] to-[#EFE2CC] dark:from-[#1D1D31] dark:via-[#191928] dark:to-[#141422]',
          !compact && 'shadow-soft',
        )}
        style={{ aspectRatio: '800 / 640' }}
      >
        <div className="pattern-dots absolute inset-0 opacity-40 dark:opacity-20" aria-hidden />

        <svg
          viewBox="0 0 800 640"
          className="relative h-full w-full"
          role="group"
          aria-label="رسم تفاعلي للجهاز النطقي: الفم واللسان والحلق والشفتان والخيشوم"
        >
          <defs>
            <linearGradient id={`skin-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F7E9D3" />
              <stop offset="100%" stopColor="#EBD5B6" />
            </linearGradient>
            <linearGradient id={`tongue-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E88C88" />
              <stop offset="100%" stopColor="#C96366" />
            </linearGradient>
            <linearGradient id={`cavity-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8C3A3D" />
              <stop offset="100%" stopColor="#5F2428" />
            </linearGradient>
            <linearGradient id={`nasal-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F0C9C3" />
              <stop offset="100%" stopColor="#D9A29F" />
            </linearGradient>
            <radialGradient id={`halo-${uid}`}>
              <stop offset="0%" stopColor="#C9A227" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
            </radialGradient>
            <filter id={`soft-${uid}`}>
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>

          {/* الرقبة والحلق */}
          <path d="M258 548 L548 548 C560 580 560 608 556 640 L262 640 C254 610 252 578 258 548 Z" fill="#E8D2B4" className="dark:fill-[#232338]" />
          <path d="M300 560 L510 560 L516 640 L294 640 Z" fill="#D9BFA0" className="dark:fill-[#1C1C2D]" opacity="0.6" />

          {/* الرأس */}
          <path
            d="M512 44 C430 26 306 52 256 126 C232 164 238 198 224 226 C212 250 188 276 172 300 C158 322 160 336 178 343 C192 348 196 358 192 368 C188 380 194 389 204 392 C196 400 196 410 204 418 C216 430 224 448 230 466 C240 496 252 520 258 552 L548 552 C590 514 640 472 674 412 C712 336 716 238 692 166 C668 92 592 52 512 44 Z"
            fill={`url(#skin-${uid})`}
            stroke="#C9A227"
            strokeOpacity="0.35"
            strokeWidth="2"
            className="dark:stroke-[#C9A227] dark:stroke-opacity-30"
          />

          {/* تجويف الأنف */}
          <g className="transition-opacity duration-300" opacity={selectedGroup && selectedGroup !== 'khayshum' ? 0.55 : 1}>
            <path
              d="M244 250 C268 214 320 196 372 196 C424 196 474 210 506 238 C514 256 508 276 486 288 C444 272 404 266 360 270 C316 274 282 284 252 300 C238 286 236 266 244 250 Z"
              fill={`url(#nasal-${uid})`}
              className={cn('transition-all duration-300', selectedGroup === 'khayshum' && 'glow-gold')}
            />
            <path d="M300 208 C336 224 372 236 408 244" fill="none" stroke="#B87878" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
            <path d="M290 236 C330 250 360 262 396 270" fill="none" stroke="#B87878" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            <path d="M420 226 C446 232 466 242 482 254" fill="none" stroke="#B87878" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          </g>

          {/* التجويف الفموي */}
          <path
            d="M206 366 C234 344 286 332 340 328 L468 312 C506 310 536 322 552 346 L552 436 C520 452 470 456 410 450 L300 442 C250 438 218 424 206 404 Z"
            fill={`url(#cavity-${uid})`}
            opacity={selectedGroup === 'jauf' ? 0.55 : 0.35}
            className={cn('transition-all duration-300', selectedGroup === 'jauf' && 'glow-emerald')}
          />

          {/* الحلق والبلعوم */}
          <g>
            <path
              d="M528 318 C562 318 582 336 590 366 L600 468 C604 508 592 538 570 562 L526 562 C510 520 506 470 508 432 Z"
              fill="#C97C7C"
              className={cn('transition-all duration-300 dark:opacity-80', selectedGroup === 'halq' && 'glow-gold')}
              opacity={selectedGroup === 'halq' ? 1 : 0.72}
            />
            <path d="M544 330 C570 342 580 366 584 398 L590 470" fill="none" stroke="#A85555" strokeWidth="2" opacity="0.5" />
            <path d="M536 492 C560 500 578 512 584 532" fill="none" stroke="#A85555" strokeWidth="2" opacity="0.4" />
          </g>

          {/* الحنك واللهاة */}
          <path
            d="M228 330 C290 306 360 300 430 302 C484 304 522 314 548 332 L548 348 C512 330 468 320 430 318 C360 316 292 326 232 350 Z"
            fill="#EBCEB2"
            stroke="#C9A227"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            className="dark:fill-[#3A3350] dark:stroke-[#C9A227] dark:stroke-opacity-25"
          />
          <path d="M540 338 C546 350 548 364 544 378 C540 366 536 352 532 340 Z" fill="#D98A8A" />

          {/* اللسان */}
          <g>
            <path
              d="M236 398 C252 380 280 372 312 370 L440 366 C486 366 520 380 540 402 C530 430 490 446 438 450 C380 454 322 448 280 436 C252 428 236 414 236 398 Z"
              fill={`url(#tongue-${uid})`}
              stroke="#B5565A"
              strokeOpacity="0.4"
              strokeWidth="1.5"
              className={cn('transition-all duration-300', selectedGroup === 'lisan' && 'glow-emerald')}
            />
            <path d="M270 404 C330 392 400 388 470 394" fill="none" stroke="#A94C52" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
            <path d="M300 426 C360 416 420 414 480 420" fill="none" stroke="#A94C52" strokeWidth="1.5" opacity="0.3" strokeLinecap="round" />
          </g>

          {/* الأسنان العلوية والسفلية */}
          <g>
            <path d="M218 326 L258 326 L258 350 L218 350 Z" fill="#FFFDF5" stroke="#C9A227" strokeOpacity="0.3" />
            <path d="M230 326 L230 350 M242 326 L242 350" stroke="#D9C7A6" strokeWidth="1" />
            <path d="M216 408 L258 408 L258 430 L216 430 Z" fill="#FFFDF5" stroke="#C9A227" strokeOpacity="0.3" />
            <path d="M230 408 L230 430 M242 408 L242 430" stroke="#D9C7A6" strokeWidth="1" />
          </g>

          {/* الشفتان */}
          <g>
            <path
              d="M170 360 C184 350 200 352 214 362 C202 374 186 376 174 372 Z"
              fill="#D96C74"
              className={cn('transition-all duration-300', selectedGroup === 'shafatan' && 'glow-gold')}
            />
            <path
              d="M170 408 C186 400 202 404 214 412 C204 424 186 428 172 420 Z"
              fill="#C95B66"
              className={cn('transition-all duration-300', selectedGroup === 'shafatan' && 'glow-gold')}
            />
            <path d="M172 386 C186 382 200 382 212 386" fill="none" stroke="#8E3B3B" strokeWidth="2" opacity="0.35" strokeLinecap="round" />
          </g>

          {/* الحنجرة والقصبة */}
          <g>
            <path d="M540 500 L596 500 L602 640 L530 640 Z" fill="#D8BFA4" className="dark:fill-[#26263A]" />
            <path d="M546 516 L592 516 M544 534 L594 534 M542 552 L596 552 M540 572 L598 572" stroke="#B8956F" strokeWidth="2" opacity="0.5" />
          </g>

          {/* نقاط المخارج */}
          {points.map((point) => {
            const pointSelected = selectedId === point.id;
            const dimmed = isDimmed(point);
            return (
              <g
                key={point.id}
                role="button"
                tabIndex={0}
                aria-label={`${point.name}: ${point.letters.join(' ')}`}
                aria-pressed={pointSelected}
                onClick={() => choose(point)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    choose(point);
                  }
                }}
                className="cursor-pointer focus-visible:outline-none"
                style={{ opacity: dimmed ? 0.18 : 1, transition: 'opacity 0.25s' }}
              >
                {pointSelected && (
                  <circle cx={point.x} cy={point.y} r="30" fill={`url(#halo-${uid})`} className="animate-pulse-glow" pointerEvents="none" />
                )}
                <circle cx={point.x} cy={point.y} r="18" fill="transparent" />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={pointSelected ? 11 : 8}
                  fill={getGroupColor(point.group)}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  className="transition-all duration-200 hover:brightness-110"
                />
                {pointSelected ? (
                  <text
                    x={point.x}
                    y={point.y + 3.5}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#FFFFFF"
                    pointerEvents="none"
                  >
                    ✓
                  </text>
                ) : (
                  <circle cx={point.x} cy={point.y} r="2.4" fill="#FFFFFF" opacity="0.9" pointerEvents="none" />
                )}
              </g>
            );
          })}
        </svg>

        {/* بطاقة توضيحية عائمة عند اختيار مخرج */}
        <AnimatePresence>
          {selected && (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pointer-events-none absolute bottom-3 right-3 max-w-[75%] rounded-2xl border border-white/20 bg-night-900/85 px-3.5 py-2.5 text-white shadow-float backdrop-blur-md sm:max-w-xs"
            >
              <p className="flex items-center gap-1.5 text-xs font-bold text-gold-300">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
                {selected.shortName}
              </p>
              <p className="mt-1 text-[11px] leading-5 text-white/80">{selected.description}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {!selected && (
          <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-center">
            <span className="rounded-full bg-night-900/70 px-4 py-2 text-[11px] font-semibold text-white/90 backdrop-blur">
              اختر نقطة من الرسم لاكتشاف المخرج
            </span>
          </div>
        )}
      </div>

      {showPanel && (
        <div className="mt-4">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className="card-surface rounded-3xl p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="grid h-9 w-9 place-items-center rounded-xl text-white"
                        style={{ backgroundColor: getGroupColor(selected.group) }}
                      >
                        <GameIcon name="location" size={18} />
                      </span>
                      <div>
                        <h3 className="font-extrabold leading-tight">{selected.name}</h3>
                        <p className="text-[11px] font-semibold text-content-muted">
                          {makhrajGroups.find((g) => g.id === selected.group)?.name} • المخرج {selected.order} من 17
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-content-muted">{selected.description}</p>
                  </div>
                  <span className="rounded-full bg-surface-3 px-3 py-1 text-[11px] font-bold text-content-muted">
                    {selected.letters.length} حرفًا
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {getLettersOfMakhraj(selected.id).map((letter) => (
                    <div
                      key={letter.id}
                      className="flex items-center gap-1.5 rounded-2xl border border-line bg-surface-2 py-1 pl-1 pr-2.5"
                    >
                      <span className="quran grid h-9 w-9 place-items-center rounded-xl bg-emerald-600/10 text-xl font-bold text-emerald-800 dark:text-emerald-300">
                        {letter.char}
                      </span>
                      <div className="leading-tight">
                        <p className="text-[11px] font-bold">{letter.name}</p>
                        <p className="text-[9px] text-content-muted">{letter.example.word}</p>
                      </div>
                      <SpeakButton text={letter.char} letterId={letter.id} name={letter.name} size="sm" variant="ghost" />
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-2xl border border-gold-300/40 bg-gold-100/50 p-3 dark:border-gold-700/30 dark:bg-gold-900/15">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600 dark:text-gold-400" aria-hidden />
                  <p className="text-xs leading-6 text-content">{selected.tip}</p>
                </div>
              </motion.div>
            ) : (
              <div className="rounded-3xl border border-dashed border-line bg-surface-2/60 p-5 text-center text-sm text-content-muted">
                اضغط على نقطة مضيئة في الرسم لعرض تفاصيل المخرج وحروفه واستماع أصواته.
              </div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export function getGroupColor(group: MakhrajGroupId): string {
  return makhrajGroups.find((g) => g.id === group)?.color ?? '#0B6E4F';
}
