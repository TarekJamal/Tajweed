import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLevel, getQuizOfLevel, levels } from '@/lib/data';
import { QuizRunner } from '@/components/quiz/QuizRunner';

export function generateStaticParams() {
  return levels.map((level) => ({ levelId: level.id }));
}

export function generateMetadata({ params }: { params: { levelId: string } }): Metadata {
  const level = getLevel(params.levelId);
  const quiz = level ? getQuizOfLevel(level.id) : undefined;
  return {
    title: quiz ? quiz.title : 'اختبار المستوى',
    description: quiz?.description,
  };
}

export default function Page({ params }: { params: { levelId: string } }) {
  const level = getLevel(params.levelId);
  const quiz = level ? getQuizOfLevel(level.id) : undefined;
  if (!quiz) notFound();
  return <QuizRunner quiz={quiz} />;
}
