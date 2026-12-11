import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { LevelId } from '@/lib/types';
import { getLevel, levels } from '@/lib/data';
import { arNumber } from '@/lib/utils';
import { LevelDetailView } from '@/components/pages/LevelDetailView';

export function generateStaticParams() {
  return levels.map((level) => ({ levelId: level.id }));
}

export function generateMetadata({ params }: { params: { levelId: string } }): Metadata {
  const level = getLevel(params.levelId);
  return {
    title: level ? `المستوى ${arNumber(level.number)}: ${level.title}` : 'المستوى',
    description: level?.description,
  };
}

export default function Page({ params }: { params: { levelId: string } }) {
  const level = getLevel(params.levelId);
  if (!level) notFound();
  return <LevelDetailView levelId={level.id as LevelId} />;
}
