import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLevel, getLesson, lessons } from '@/lib/data';
import { LessonView } from '@/components/lesson/LessonView';

export function generateStaticParams() {
  return lessons.map((lesson) => ({ lessonId: lesson.id }));
}

export function generateMetadata({ params }: { params: { lessonId: string } }): Metadata {
  const lesson = getLesson(params.lessonId);
  const level = lesson ? getLevel(lesson.levelId) : undefined;
  return {
    title: lesson ? lesson.title : 'الدرس',
    description: lesson?.subtitle ?? level?.description,
  };
}

export default function Page({ params }: { params: { lessonId: string } }) {
  const lesson = getLesson(params.lessonId);
  if (!lesson) notFound();
  return <LessonView lessonId={lesson.id} />;
}
