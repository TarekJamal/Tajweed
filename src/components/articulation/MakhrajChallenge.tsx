'use client';

import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, RotateCcw, Trophy, X } from 'lucide-react';
import { makhrajGroups, makhrajPoints } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { arNumber, cn, shuffle } from '@/lib/utils';
import { playSfx } from '@/lib/audio';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Button } from '@/components/ui/Button';
import { LottiePlayer } from '@/components/ui/LottiePlayer';
import successAnimation from '@/data/lottie/success.json';

interface ChallengeQuestion {
  id: string;
  letter: string;
  pointId: string;
  pointName: string;
  options: { id: string; label: string }[];
  correctIndex: number;
}

const QUESTION_COUNT = 8;

function buildQuestions(): ChallengeQuestion[] {
  const pool = shuffle(makhrajPoints.filter((point) => point.letters.length > 0)).slice(0, QUESTION_COUNT);
  return pool.map((point) => {
    const letter = point.letters[Math.floor(Math.random() * point.letters.length)];
    const others = shuffle(
      makhrajPoints.filter((other) => other.id !== point.id && other.shortName !== point.shortName),
    ).slice(0, 3);
    const options = shuffle([point, ...others]).map((item) => ({ id: item.id, label: item.shortName }));
    return {
      id: `${point.id}-${letter}`,
      letter,
      pointId: point.id,
      pointName: point.shortName,
      options,
      correctIndex: options.findIndex((option) => option.id === point.id),
    };
  });
}

/** تحدي سريع: من أي مخرج يخرج هذا الحرف؟ */
export function MakhrajChallenge({ onExit }: { onExit?: () => void }) {
  const practice = useAppStore((s) => s.practice);
  const [stage, setStage] = useState<'idle' | 'playing' | 'done'>('idle');
  const [questions, setQuestions] = useState<ChallengeQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const recorded = useRef(false);

  const question = questions[index];
  const score = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;
  const xp = correctCount * 5 + (questions.length > 0 && correctCount === questions.length ? 10 : 0);

  const start = () => {
    setQuestions(buildQuestions());
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    recorded.current = false;
    setStage('playing');
  };

  const answer = (optionIndex: number) => {
    if (selected !== null) return;
    setSelected(optionIndex);
    if (optionIndex === question.correctIndex) {
      setCorrectCount((count) => count + 1);
      playSfx('success');
    } else {
      playSfx('error');
    }
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      if (!recorded.current) {
        recorded.current = true;
        practice(correctCount, questions.length, xp);
      }
      setStage('done');
      playSfx(correctCount === questions.length ? 'badge' : 'xp');
      return;
    }
    setIndex((current) => current + 1);
    setSelected(null);
  };

  const groupName = useMemo(() => {
    const point = makhrajPoints.find((item) => item.id === question?.pointId);
    return point ? makhrajGroups.find((group) => group.id === point.group)?.name : '';
  }, [question?.pointId]);

  if (stage === 'idle') {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface-2 p-5">
        <span className="pattern-dots absolute inset-0 opacity-40" aria-hidden />
        <div className="relative flex flex-col items-center text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gold-400/15 text-gold-600 dark:text-gold-400">
            <Trophy className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-3 text-lg font-extrabold">تحدي المخارج</h2>
          <p className="mt-1 max-w-md text-xs leading-6 text-content-muted">
            ثمانية أسئلة عشوائية: يظهر لك حرف، فحدد المخرج الذي يخرج منه. تصحيح فوري، ونقاط خبرة عند كل إجابة صحيحة.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Button onClick={start} icon={<Trophy className="h-4 w-4" aria-hidden />}>
              ابدأ التحدي
            </Button>
            {onExit && (
              <Button variant="outline" onClick={onExit}>
                العودة للخريطة
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'done') {
    return (
      <div className="card-surface overflow-hidden rounded-3xl">
        <div className="relative flex flex-col items-center p-6 text-center">
          <span className="pattern-stars absolute inset-0 opacity-25" aria-hidden />
          <div className="relative h-28 w-28">
            {correctCount === questions.length ? (
              <LottiePlayer animation={successAnimation} loop className="h-full w-full" />
            ) : (
              <ProgressRing value={score} size={112} stroke={9} color="#0B6E4F" label="نتيجة التحدي">
                <span className="text-2xl font-extrabold">{arNumber(score)}٪</span>
              </ProgressRing>
            )}
          </div>
          <h2 className="relative mt-3 text-xl font-extrabold">
            {correctCount === questions.length ? 'أداء مثالي!' : correctCount >= questions.length / 2 ? 'نتيجة جيدة' : 'تحتاج مراجعة'}
          </h2>
          <p className="relative mt-1 text-xs text-content-muted">
            أجبت إجابة صحيحة على {arNumber(correctCount)} من {arNumber(questions.length)} أسئلة.
          </p>
          <div className="relative mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-gold-400/15 px-3 py-1 text-gold-700 dark:text-gold-300">+{arNumber(xp)} XP</span>
            <span className="rounded-full bg-surface-3 px-3 py-1 text-content-muted">الدقة {arNumber(score)}٪</span>
          </div>
          <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2">
            <Button onClick={start} icon={<RotateCcw className="h-4 w-4" aria-hidden />}>
              أعد التحدي
            </Button>
            {onExit && (
              <Button variant="outline" onClick={onExit}>
                العودة للخريطة
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isCorrect = selected === question.correctIndex;

  return (
    <div className="card-surface overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold-400/15 text-gold-600 dark:text-gold-400">
            <Trophy className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-extrabold">تحدي المخارج</p>
            <p className="text-[10px] text-content-muted">
              سؤال {arNumber(index + 1)} من {arNumber(questions.length)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-content-muted">
            {arNumber(correctCount)} صحيحة
          </span>
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="tap-target grid place-items-center rounded-lg text-content-muted hover:bg-surface-3 hover:text-content"
              aria-label="إغلاق التحدي"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
          <motion.div
            className="h-full rounded-full bg-gradient-to-l from-emerald-600 to-gold-400"
            animate={{ width: `${((index + (selected !== null ? 1 : 0)) / questions.length) * 100}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={question.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="mt-4"
          >
            <p className="text-center text-xs font-semibold text-content-muted">من أي مخرج يخرج هذا الحرف؟</p>
            <div className="mx-auto mt-3 grid h-24 w-24 place-items-center rounded-3xl border border-gold-300/40 bg-gradient-to-br from-gold-50 to-ivory-200 dark:from-gold-900/20 dark:to-night-800">
              <span className="quran text-6xl font-bold leading-none text-emerald-800 dark:text-emerald-200">{question.letter}</span>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => {
                const chosen = selected === optionIndex;
                const isAnswer = optionIndex === question.correctIndex;
                const state =
                  selected === null
                    ? 'idle'
                    : isAnswer
                      ? 'correct'
                      : chosen
                        ? 'wrong'
                        : 'dim';
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => answer(optionIndex)}
                    className={cn(
                      'btn-press flex min-h-12 items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-right text-sm font-bold transition-colors',
                      state === 'idle' && 'border-line bg-surface hover:border-emerald-500/40 hover:bg-emerald-600/5',
                      state === 'correct' && 'border-emerald-500/50 bg-emerald-600/10 text-emerald-800 dark:text-emerald-200',
                      state === 'wrong' && 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-300',
                      state === 'dim' && 'border-line bg-surface opacity-55',
                    )}
                  >
                    <span>{option.label}</span>
                    {state === 'correct' && <Check className="h-4 w-4" strokeWidth={3} aria-hidden />}
                    {state === 'wrong' && <X className="h-4 w-4" strokeWidth={3} aria-hidden />}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div
                className={cn(
                  'mt-3 rounded-2xl border p-3 text-xs leading-6',
                  isCorrect
                    ? 'border-emerald-500/30 bg-emerald-600/[0.07] text-emerald-800 dark:text-emerald-200'
                    : 'border-rose-500/30 bg-rose-500/[0.07] text-rose-800 dark:text-rose-200',
                )}
                role="status"
              >
                <p className="font-extrabold">{isCorrect ? 'إجابة صحيحة!' : 'إجابة غير صحيحة'}</p>
                <p className="mt-0.5">
                  الحرف <span className="quran text-base font-bold">{question.letter}</span> يخرج من{' '}
                  <span className="font-bold">{question.pointName}</span>
                  {groupName ? ` — ${groupName}` : ''}.
                </p>
              </div>
            )}

            {selected !== null && (
              <Button onClick={next} fullWidth className="mt-3" iconEnd={<ArrowLeft className="h-4 w-4" aria-hidden />}>
                {index + 1 >= questions.length ? 'عرض النتيجة' : 'السؤال التالي'}
              </Button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
