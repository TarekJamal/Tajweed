'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  Headphones,
  ListChecks,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Trophy,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { MatchPair, Quiz } from '@/lib/types';
import { getLevel, QUIZ_ATTEMPT_SIZE } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useHydrated } from '@/hooks/useHydrated';
import { arNumber, cn, shuffle } from '@/lib/utils';
import { playAudioUrl, playSfx, speakArabic, stopSpeech } from '@/lib/audio';
import { quizXp } from '@/lib/gamification';
import { Button } from '@/components/ui/Button';
import { LottiePlayer } from '@/components/ui/LottiePlayer';
import successAnimation from '@/data/lottie/success.json';
import errorAnimation from '@/data/lottie/error.json';

/* ───────────────────────────── تجهيز الأسئلة ───────────────────────────── */

interface PreparedOption {
  text: string;
  char?: string;
}

type PreparedQuestion =
  | {
      type: 'mcq' | 'listen';
      id: string;
      prompt: string;
      explanation: string;
      options: PreparedOption[];
      answer: number;
      listenText?: string;
      audioSrc?: string;
    }
  | { type: 'truefalse'; id: string; prompt: string; explanation: string; answer: boolean }
  | { type: 'match'; id: string; prompt: string; explanation: string; pairs: MatchPair[]; rights: string[] }
  | { type: 'order'; id: string; prompt: string; explanation: string; items: string[]; shuffled: string[] };

function prepareQuestions(quiz: Quiz): PreparedQuestion[] {
  return shuffle(quiz.questions)
    .slice(0, Math.min(QUIZ_ATTEMPT_SIZE, quiz.questions.length))
    .map((question): PreparedQuestion => {
    switch (question.type) {
      case 'mcq':
      case 'listen': {
        const order = shuffle(question.options.map((_, index) => index));
        const options = order.map((originalIndex) => ({
          text: question.options[originalIndex],
          char: 'optionsChars' in question ? question.optionsChars?.[originalIndex] : undefined,
        }));
        return {
          type: question.type,
          id: question.id,
          prompt: question.prompt,
          explanation: question.explanation,
          options,
          answer: order.indexOf(question.answer),
          listenText: 'listenText' in question ? question.listenText : undefined,
          audioSrc: 'audioSrc' in question ? question.audioSrc : undefined,
        };
      }
      case 'truefalse':
        return {
          type: 'truefalse',
          id: question.id,
          prompt: question.prompt,
          explanation: question.explanation,
          answer: question.answer,
        };
      case 'match':
        return {
          type: 'match',
          id: question.id,
          prompt: question.prompt,
          explanation: question.explanation,
          pairs: question.pairs,
          rights: shuffle(question.pairs.map((pair) => pair.right)),
        };
      case 'order': {
        let shuffled = shuffle(question.items);
        if (shuffled.join('|') === question.items.join('|') && question.items.length > 1) {
          shuffled = [...shuffled.slice(1), shuffled[0]];
        }
        return {
          type: 'order',
          id: question.id,
          prompt: question.prompt,
          explanation: question.explanation,
          items: question.items,
          shuffled,
        };
      }
      default:
        throw new Error('unsupported-question');
    }
  });
}

function correctAnswerText(question: PreparedQuestion): string {
  switch (question.type) {
    case 'mcq':
    case 'listen':
      return question.options[question.answer]?.text ?? '';
    case 'truefalse':
      return question.answer ? 'صحيح' : 'خطأ';
    case 'match':
      return question.pairs.map((pair) => `${pair.left} ← ${pair.right}`).join(' • ');
    case 'order':
      return question.items.join(' ← ');
    default:
      return '';
  }
}

interface QuizResultData {
  correct: number;
  total: number;
  score: number;
  xpEarned: number;
  passed: boolean;
}

/* ───────────────────────────── المشغّل ───────────────────────────── */

export function QuizRunner({ quiz }: { quiz: Quiz }) {
  const hydrated = useHydrated();
  const level = getLevel(quiz.levelId);
  const quizProgress = useAppStore((s) => s.quizzes[quiz.levelId]);
  const recordQuiz = useAppStore((s) => s.recordQuiz);
  const systemReducedMotion = useReducedMotion();
  const settingReducedMotion = useAppStore((s) => s.settings.reduceMotion);
  const reduceMotion = Boolean(systemReducedMotion || settingReducedMotion);

  const [stage, setStage] = useState<'intro' | 'playing' | 'done'>('intro');
  const [questions, setQuestions] = useState<PreparedQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean } | null>(null);
  const [answers, setAnswers] = useState<{ id: string; correct: boolean }[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<QuizResultData | null>(null);
  const recorded = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const current = questions[index];
  const total = questions.length;
  const progress = total ? Math.round(((index + (feedback ? 1 : 0)) / total) * 100) : 0;

  useEffect(() => {
    return () => {
      stopSpeech();
      audioRef.current?.pause();
    };
  }, []);

  // تشغيل تلقائي لسؤال الاستماع بعد ظهوره
  useEffect(() => {
    if (stage !== 'playing' || !current || current.type !== 'listen') return;
    const timer = window.setTimeout(() => {
      if (current.audioSrc) {
        void playAudioUrl(current.audioSrc).then((audio) => {
          audioRef.current = audio;
        });
      } else {
        void speakArabic(current.listenText ?? current.prompt, { rate: 0.78 }).catch(() => undefined);
      }
    }, 420);
    return () => {
      window.clearTimeout(timer);
      stopSpeech();
      audioRef.current?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, index]);

  const resetQuestionState = () => {
    setSelectedOption(null);
    setSelectedBool(null);
    setAssignments({});
    setSelectedLeft(null);
    setOrder([]);
    setFeedback(null);
  };

  const begin = () => {
    const prepared = prepareQuestions(quiz);
    setQuestions(prepared);
    setIndex(0);
    setAnswers([]);
    setCorrectCount(0);
    setResult(null);
    resetQuestionState();
    recorded.current = false;
    setStage('playing');
    playSfx('whoosh');
  };

  const submit = (isCorrect: boolean) => {
    if (feedback || !current) return;
    setFeedback({ correct: isCorrect });
    setAnswers((previous) => [...previous, { id: current.id, correct: isCorrect }]);
    if (isCorrect) {
      setCorrectCount((count) => count + 1);
      playSfx('success');
    } else {
      playSfx('error');
    }
  };

  const finish = () => {
    const score = total ? Math.round((correctCount / total) * 100) : 0;
    const passed = score >= quiz.passScore;
    const xpEarned = quizXp(correctCount, total, passed);
    setResult({ correct: correctCount, total, score, xpEarned, passed });
    setStage('done');
    if (!recorded.current) {
      recorded.current = true;
      recordQuiz({ levelId: quiz.levelId, correct: correctCount, total, score, xpEarned });
    }
    playSfx(passed ? 'badge' : 'error');
  };

  const next = () => {
    if (index + 1 >= total) {
      finish();
      return;
    }
    setIndex((value) => value + 1);
    resetQuestionState();
    playSfx('tap');
  };

  const assign = (right: string) => {
    if (!selectedLeft || feedback) return;
    setAssignments((previous) => {
      const nextAssignments = { ...previous };
      for (const key of Object.keys(nextAssignments)) {
        if (nextAssignments[key] === right) delete nextAssignments[key];
      }
      nextAssignments[selectedLeft] = right;
      return nextAssignments;
    });
    setSelectedLeft(null);
    playSfx('tap');
  };

  const playListen = () => {
    if (!current || current.type !== 'listen') return;
    if (current.audioSrc) {
      void playAudioUrl(current.audioSrc).then((audio) => {
        audioRef.current = audio;
      });
    } else {
      void speakArabic(current.listenText ?? current.prompt, { rate: 0.78 }).catch(() => undefined);
    }
  };

  /* ─────────────── شاشة التعريف ─────────────── */
  if (stage === 'intro') {
    const types = new Set(quiz.questions.map((question) => question.type));
    return (
      <div className="mx-auto max-w-3xl">
        <div
          className="relative overflow-hidden rounded-[2rem] p-6 text-white shadow-float sm:p-8"
          style={{ background: `linear-gradient(135deg, ${level?.color ?? '#0B6E4F'}, #12121F)` }}
        >
          <span className="pattern-stars absolute inset-0 opacity-20" aria-hidden />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold backdrop-blur">
                <Target className="h-3.5 w-3.5" aria-hidden />
                اختبار {(level?.title ?? 'المستوى')}
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold">
                {arNumber(Math.min(QUIZ_ATTEMPT_SIZE, quiz.questions.length))} أسئلة عشوائية من{' '}
                {arNumber(quiz.questions.length)}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{quiz.title}</h1>
            <p className="mt-2 max-w-xl text-sm leading-7 text-white/80">{quiz.description}</p>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <IntroTile label="أفضل نتيجة" value={hydrated ? `${arNumber(quizProgress?.best ?? 0)}٪` : '—'} />
              <IntroTile label="درجة الاجتياز" value={`${arNumber(quiz.passScore)}٪`} />
              <IntroTile label="المحاولات" value={hydrated ? arNumber(quizProgress?.attempts ?? 0) : '—'} />
              <IntroTile label="أنواع الأسئلة" value={arNumber(types.size)} />
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {[
                { type: 'mcq', label: 'اختيار من متعدد' },
                { type: 'truefalse', label: 'صح أو خطأ' },
                { type: 'listen', label: 'استماع' },
                { type: 'match', label: 'مطابقة' },
                { type: 'order', label: 'ترتيب' },
              ].map((item) => (
                <span
                  key={item.type}
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                    types.has(item.type as never) ? 'border-gold-300/40 bg-gold-400/15 text-gold-200' : 'border-white/10 text-white/40',
                  )}
                >
                  {item.label}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Button variant="gold" size="lg" onClick={begin} icon={<Sparkles className="h-4 w-4" aria-hidden />}>
                ابدأ الاختبار
              </Button>
              <Link
                href={`/levels/${quiz.levelId}`}
                className="inline-flex h-14 items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur hover:bg-white/15"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden /> العودة للمستوى
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <InfoTile icon={<ListChecks className="h-4 w-4" aria-hidden />} title="أسئلة متجددة" text="تُسحب عشرة أسئلة عشوائية من بنك المستوى، ويُعاد ترتيب الخيارات في كل محاولة." />
          <InfoTile icon={<CheckCircle2 className="h-4 w-4" aria-hidden />} title="تصحيح فوري" text="تعرف الإجابة الصحيحة وشرحها مباشرة بعد الرد." />
          <InfoTile icon={<Star className="h-4 w-4" aria-hidden />} title="نقاط خبرة" text="كل إجابة صحيحة تمنحك XP، مع مكافأة للاجتياز والدرجة الكاملة." />
        </div>
      </div>
    );
  }

  /* ─────────────── شاشة النتيجة ─────────────── */
  if (stage === 'done' && result) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="card-surface overflow-hidden rounded-[2rem]">
          <div className="relative flex flex-col items-center p-6 text-center sm:p-8">
            <span className="pattern-stars absolute inset-0 opacity-25" aria-hidden />
            <div className="relative h-32 w-32">
              {result.passed ? (
                <LottiePlayer animation={successAnimation} loop className="h-full w-full" />
              ) : (
                <LottiePlayer animation={errorAnimation} loop className="h-full w-full" />
              )}
            </div>
            <span
              className={cn(
                'relative mt-2 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold',
                result.passed
                  ? 'bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
              )}
            >
              {result.passed ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <XCircle className="h-3.5 w-3.5" aria-hidden />}
              {result.passed ? 'اجتزت الاختبار' : 'لم تجتز بعد'}
            </span>
            <h1 className="relative mt-2 text-2xl font-extrabold">
              {result.score === 100 ? 'درجة كاملة، ما شاء الله!' : result.passed ? 'أداء جيد، واصل!' : 'لا بأس، المراجعة تصنع الإتقان'}
            </h1>

            <div className="relative mt-4 grid w-full max-w-md grid-cols-3 gap-2">
              <ResultTile label="النتيجة" value={`${arNumber(result.score)}٪`} highlight />
              <ResultTile label="الإجابات" value={`${arNumber(result.correct)}/${arNumber(result.total)}`} />
              <ResultTile label="الخبرة" value={`+${arNumber(result.xpEarned)}`} />
            </div>

            <p className="relative mt-3 max-w-md text-xs leading-6 text-content-muted">
              {result.passed
                ? `بارك الله فيك، اجتزت بدرجة ${arNumber(result.score)}٪ (درجة الاجتياز ${arNumber(quiz.passScore)}٪).`
                : `تحتاج ${arNumber(Math.max(0, quiz.passScore - result.score))} نقطة إضافية للوصول إلى درجة الاجتياز. راجع الشرح وحاول مرة أخرى.`}
            </p>

            <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2">
              <Button onClick={begin} icon={<RotateCcw className="h-4 w-4" aria-hidden />}>
                أعد المحاولة
              </Button>
              <Link
                href={`/levels/${quiz.levelId}`}
                className="inline-flex h-11 items-center gap-1.5 rounded-2xl border border-line bg-surface px-4 text-xs font-bold text-content-muted hover:text-content"
              >
                العودة للمستوى <ChevronLeft className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/certificate"
                className="inline-flex h-11 items-center gap-1.5 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 text-xs font-bold text-gold-700 hover:bg-gold-400/15 dark:text-gold-300"
              >
                <Trophy className="h-4 w-4" aria-hidden /> الشهادة
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-3xl border border-line bg-surface-2 p-4">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
            <ListChecks className="h-4 w-4 text-emerald-500" aria-hidden />
            مراجعة الإجابات
          </h2>
          <div className="mt-3 space-y-2">
            {questions.map((question, questionIndex) => {
              const answer = answers.find((item) => item.id === question.id);
              const isCorrect = Boolean(answer?.correct);
              return (
                <details key={question.id} className="group rounded-2xl border border-line bg-surface">
                  <summary className="flex cursor-pointer list-none items-center gap-2 p-3 marker:hidden">
                    <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[10px] font-extrabold', isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-500 text-white')}>
                      {isCorrect ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden /> : <X className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />}
                    </span>
                    <span className="min-w-0 flex-1 text-xs font-semibold">
                      <span className="ml-1 text-content-muted">{arNumber(questionIndex + 1)}.</span> {question.prompt}
                    </span>
                    <span className="text-content-muted transition-transform group-open:rotate-180">⌄</span>
                  </summary>
                  <div className="border-t border-line px-3 py-2.5 text-[11px] leading-6">
                    <p className="text-content-muted">{question.explanation}</p>
                    <p className="mt-1 font-bold text-emerald-700 dark:text-emerald-300">
                      الإجابة الصحيحة: {correctAnswerText(question)}
                    </p>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────── حالة فارغة ─────────────── */
  if (!current) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-line p-8 text-center text-sm text-content-muted">
        لا توجد أسئلة في هذا الاختبار.
      </div>
    );
  }

  /* ─────────────── شاشة الأسئلة ─────────────── */
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            audioRef.current?.pause();
            setStage('intro');
          }}
          className="inline-flex items-center gap-1 rounded-lg text-[11px] font-bold text-content-muted hover:text-content"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden /> إنهاء والخروج
        </button>
        <div className="flex items-center gap-2 text-[11px] font-bold text-content-muted">
          <span className="rounded-full bg-surface-3 px-2.5 py-1">
            سؤال {arNumber(index + 1)} من {arNumber(total)}
          </span>
          <span className="rounded-full bg-emerald-600/10 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">
            {arNumber(correctCount)} صحيحة
          </span>
        </div>
      </div>

      <div className="mb-4">
        <div className="h-2 overflow-hidden rounded-full bg-surface-3">
          <motion.div
            className="h-full rounded-full bg-gradient-to-l from-emerald-600 to-gold-400"
            animate={{ width: `${progress}%` }}
            transition={{ duration: reduceMotion ? 0 : 0.35 }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-content-muted">
          <span>{level?.title}</span>
          <span>{arNumber(progress)}٪</span>
        </div>
      </div>

      <div className="card-surface rounded-[2rem] p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gold-400/15 text-gold-600 dark:text-gold-400">
            <QuestionIcon type={current.type} />
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wide text-content-muted">
            {questionTypeLabel(current.type)}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={reduceMotion ? false : { opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: 14 }}
            transition={{ duration: reduceMotion ? 0 : 0.22 }}
          >
            <h1 className="mt-3 text-lg font-extrabold leading-8 sm:text-xl">{current.prompt}</h1>

            {/* استماع */}
            {current.type === 'listen' && (
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-line bg-surface p-4">
                <div className="relative">
                  {!feedback && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/20" aria-hidden />}
                  <button
                    type="button"
                    onClick={playListen}
                    className="btn-press relative grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-soft"
                    aria-label="استمع إلى السؤال"
                  >
                    <Headphones className="h-8 w-8" aria-hidden />
                  </button>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-content-muted">
                  <Volume2 className="h-3.5 w-3.5" aria-hidden />
                  اضغط للاستماع مرة أخرى
                </p>
              </div>
            )}

            {/* اختيار من متعدد / استماع */}
            {(current.type === 'mcq' || current.type === 'listen') && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {current.options.map((option, optionIndex) => {
                  const isChosen = selectedOption === optionIndex;
                  const isAnswer = optionIndex === current.answer;
                  const state = !feedback ? 'idle' : isAnswer ? 'correct' : isChosen ? 'wrong' : 'dim';
                  return (
                    <button
                      key={`${current.id}-${optionIndex}`}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => {
                        setSelectedOption(optionIndex);
                        submit(optionIndex === current.answer);
                      }}
                      className={cn(
                        'btn-press flex min-h-14 items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-right transition-colors',
                        state === 'idle' && 'border-line bg-surface hover:border-emerald-500/40 hover:bg-emerald-600/5',
                        state === 'correct' && 'border-emerald-500/50 bg-emerald-600/10 text-emerald-800 dark:text-emerald-200',
                        state === 'wrong' && 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-300',
                        state === 'dim' && 'border-line bg-surface opacity-55',
                      )}
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface-3 text-[11px] font-extrabold">
                        {option.char ? <span className="quran text-lg">{option.char}</span> : arNumber(optionIndex + 1)}
                      </span>
                      <span className="flex-1 text-sm font-semibold leading-6">{option.text}</span>
                      {state === 'correct' && <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden />}
                      {state === 'wrong' && <X className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* صح أو خطأ */}
            {current.type === 'truefalse' && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {[
                  { value: true, label: 'صحيح', icon: Check },
                  { value: false, label: 'خطأ', icon: X },
                ].map((option) => {
                  const isChosen = selectedBool === option.value;
                  const isAnswer = current.answer === option.value;
                  const state = !feedback ? 'idle' : isAnswer ? 'correct' : isChosen ? 'wrong' : 'dim';
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => {
                        setSelectedBool(option.value);
                        submit(option.value === current.answer);
                      }}
                      className={cn(
                        'btn-press flex min-h-16 items-center justify-center gap-2 rounded-2xl border text-base font-extrabold transition-colors',
                        state === 'idle' && 'border-line bg-surface hover:border-emerald-500/40 hover:bg-emerald-600/5',
                        state === 'correct' && 'border-emerald-500/50 bg-emerald-600/10 text-emerald-800 dark:text-emerald-200',
                        state === 'wrong' && 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-300',
                        state === 'dim' && 'border-line bg-surface opacity-55',
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={3} aria-hidden />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* مطابقة */}
            {current.type === 'match' && (
              <div className="mt-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="mb-1.5 text-[10px] font-bold text-content-muted">اختر عنصرًا، ثم مقابله</p>
                    <div className="space-y-1.5">
                      {current.pairs.map((pair) => {
                        const assigned = assignments[pair.left];
                        const selected = selectedLeft === pair.left;
                        return (
                          <button
                            key={pair.left}
                            type="button"
                            disabled={Boolean(feedback)}
                            onClick={() => setSelectedLeft(selected ? null : pair.left)}
                            aria-pressed={selected}
                            className={cn(
                              'flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right transition-colors disabled:opacity-90',
                              selected ? 'border-emerald-500 bg-emerald-600/10' : 'border-line bg-surface hover:bg-surface-3',
                            )}
                          >
                            <span className="quran min-w-0 flex-1 text-base font-bold">{pair.left}</span>
                            <span className="max-w-[55%] truncate rounded-lg bg-surface-3 px-2 py-0.5 text-[10px] font-semibold text-content-muted">
                              {assigned ?? 'اختر المقابل'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="mb-1.5 text-[10px] font-bold text-content-muted">الخيارات</p>
                    <div className="space-y-1.5">
                      {current.rights.map((right) => {
                        const usedBy = Object.entries(assignments).find(([, value]) => value === right)?.[0];
                        return (
                          <button
                            key={right}
                            type="button"
                            disabled={Boolean(feedback)}
                            onClick={() => assign(right)}
                            className={cn(
                              'flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs font-semibold transition-colors disabled:opacity-90',
                              usedBy ? 'border-emerald-500/40 bg-emerald-600/[0.07]' : 'border-line bg-surface hover:bg-surface-3',
                            )}
                          >
                            <span className="min-w-0 flex-1">{right}</span>
                            {usedBy && <span className="quran text-base font-bold text-emerald-700 dark:text-emerald-300">{usedBy}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {!feedback && (
                  <Button
                    className="mt-3"
                    fullWidth
                    disabled={!current.pairs.every((pair) => assignments[pair.left])}
                    onClick={() => submit(current.pairs.every((pair) => assignments[pair.left] === pair.right))}
                    icon={<CheckCircle2 className="h-4 w-4" aria-hidden />}
                  >
                    تحقق من المطابقة
                  </Button>
                )}

                {feedback && (
                  <div
                    className={cn(
                      'mt-3 rounded-xl border p-3 text-[11px] leading-6',
                      feedback.correct
                        ? 'border-emerald-500/30 bg-emerald-600/[0.06]'
                        : 'border-rose-500/30 bg-rose-500/[0.06]',
                    )}
                  >
                    <p className={cn('flex items-center gap-1.5 font-extrabold', feedback.correct ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200')}>
                      {feedback.correct ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <XCircle className="h-3.5 w-3.5" aria-hidden />}
                      {feedback.correct ? 'مطابقة صحيحة' : 'مطابقة غير صحيحة'}
                    </p>
                    <p className="mt-1 text-content-muted">{current.explanation}</p>
                    <p className="mt-1 font-bold text-emerald-800 dark:text-emerald-200">المطابقة الصحيحة:</p>
                    <p className="mt-0.5 text-content-muted">
                      {current.pairs.map((pair) => `${pair.left} ← ${pair.right}`).join(' • ')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ترتيب */}
            {current.type === 'order' && (
              <div className="mt-4">
                <p className="mb-1.5 text-[10px] font-bold text-content-muted">اختر العناصر بالترتيب الصحيح</p>
                <div className="flex min-h-14 flex-wrap items-center gap-1.5 rounded-2xl border border-dashed border-line bg-surface p-2.5">
                  {order.length ? (
                    order.map((item, itemIndex) => (
                      <button
                        key={`${item}-${itemIndex}`}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => setOrder((previous) => previous.filter((_, position) => position !== itemIndex))}
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-600/10 px-2.5 py-1.5 text-xs font-bold text-emerald-800 disabled:opacity-90 dark:text-emerald-200"
                        aria-label={`إزالة ${item}`}
                      >
                        <span className="grid h-4 w-4 place-items-center rounded bg-emerald-600 text-[8px] text-white">{arNumber(itemIndex + 1)}</span>
                        <span className="quran text-base">{item}</span>
                      </button>
                    ))
                  ) : (
                    <span className="px-1 text-[11px] text-content-muted">لم تختر شيئًا بعد…</span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {current.shuffled
                    .filter((item) => !order.includes(item))
                    .map((item) => (
                      <button
                        key={item}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => setOrder((previous) => [...previous, item])}
                        className="quran btn-press rounded-xl border border-line bg-surface px-3 py-2 text-lg font-bold transition-colors hover:border-emerald-500/40 hover:bg-emerald-600/5 disabled:opacity-50"
                      >
                        {item}
                      </button>
                    ))}
                </div>

                {!feedback && (
                  <div className="mt-3 flex gap-2">
                    {order.length > 0 && (
                      <Button variant="outline" onClick={() => setOrder([])}>
                        إعادة
                      </Button>
                    )}
                    <Button
                      fullWidth
                      disabled={order.length !== current.items.length}
                      onClick={() => submit(order.every((item, position) => item === current.items[position]))}
                      icon={<CheckCircle2 className="h-4 w-4" aria-hidden />}
                    >
                      تحقق من الترتيب
                    </Button>
                  </div>
                )}

                {feedback && (
                  <div
                    className={cn(
                      'mt-3 rounded-xl border p-3 text-[11px] leading-6',
                      feedback.correct
                        ? 'border-emerald-500/30 bg-emerald-600/[0.06]'
                        : 'border-rose-500/30 bg-rose-500/[0.06]',
                    )}
                  >
                    <p className={cn('flex items-center gap-1.5 font-extrabold', feedback.correct ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200')}>
                      {feedback.correct ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <XCircle className="h-3.5 w-3.5" aria-hidden />}
                      {feedback.correct ? 'ترتيب صحيح' : 'ترتيب غير صحيح'}
                    </p>
                    <p className="mt-1 text-content-muted">{current.explanation}</p>
                    <p className="mt-1 font-bold text-emerald-800 dark:text-emerald-200">الترتيب الصحيح:</p>
                    <p className="quran mt-0.5 text-base font-bold text-content">
                      {current.items.join(' ← ')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* التغذية الراجعة */}
            <AnimatePresence>
              {feedback && current.type !== 'match' && current.type !== 'order' && (
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                  className={cn(
                    'mt-4 rounded-2xl border p-3.5',
                    feedback.correct
                      ? 'border-emerald-500/30 bg-emerald-600/[0.07]'
                      : 'border-rose-500/30 bg-rose-500/[0.07]',
                  )}
                  role="status"
                  aria-live="polite"
                >
                  <p className={cn('flex items-center gap-1.5 text-xs font-extrabold', feedback.correct ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200')}>
                    {feedback.correct ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : <XCircle className="h-4 w-4" aria-hidden />}
                    {feedback.correct ? 'إجابة صحيحة' : 'إجابة غير صحيحة'}
                  </p>
                  <p className="mt-1 text-[11px] leading-6 text-content-muted">{current.explanation}</p>
                  {!feedback.correct && (
                    <p className="mt-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      الإجابة الصحيحة: {correctAnswerText(current)}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {feedback && (
              <div className="mt-4">
                <Button onClick={next} fullWidth iconEnd={<ArrowLeft className="h-4 w-4" aria-hidden />}>
                  {index + 1 >= total ? 'عرض النتيجة' : 'السؤال التالي'}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ───────────────────────────── عناصر مساعدة ───────────────────────────── */

function IntroTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-2.5 text-center backdrop-blur">
      <p className="text-[9px] font-semibold text-white/65">{label}</p>
      <p className="mt-0.5 text-sm font-extrabold">{value}</p>
    </div>
  );
}

function ResultTile({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn('rounded-2xl border p-3 text-center', highlight ? 'border-gold-400/40 bg-gold-400/10' : 'border-line bg-surface')}>
      <p className="text-[9px] font-semibold text-content-muted">{label}</p>
      <p className={cn('mt-0.5 text-lg font-extrabold', highlight && 'text-gold-700 dark:text-gold-300')}>{value}</p>
    </div>
  );
}

function InfoTile({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-3">
      <p className="flex items-center gap-1.5 text-xs font-extrabold">
        <span className="text-emerald-600 dark:text-emerald-400">{icon}</span>
        {title}
      </p>
      <p className="mt-1 text-[10px] leading-5 text-content-muted">{text}</p>
    </div>
  );
}

function questionTypeLabel(type: PreparedQuestion['type']): string {
  switch (type) {
    case 'mcq':
      return 'اختيار من متعدد';
    case 'truefalse':
      return 'صح أو خطأ';
    case 'listen':
      return 'سؤال استماع';
    case 'match':
      return 'مطابقة';
    case 'order':
      return 'ترتيب';
    default:
      return 'سؤال';
  }
}

function QuestionIcon({ type }: { type: PreparedQuestion['type'] }) {
  switch (type) {
    case 'listen':
      return <Headphones className="h-4 w-4" aria-hidden />;
    case 'match':
      return <ListChecks className="h-4 w-4" aria-hidden />;
    case 'order':
      return <Target className="h-4 w-4" aria-hidden />;
    case 'truefalse':
      return <CheckCircle2 className="h-4 w-4" aria-hidden />;
    default:
      return <Sparkles className="h-4 w-4" aria-hidden />;
  }
}
