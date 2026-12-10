import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ArticulationView } from '@/components/pages/ArticulationView';

export const metadata: Metadata = {
  title: 'مخارج الحروف',
  description: 'خريطة تفاعلية للمخارج السبعة عشر موزعة على الجوف والحلق واللسان والشفتين والخيشوم.',
};

function MapFallback() {
  return (
    <div className="space-y-3">
      <div className="skeleton h-24 rounded-3xl" />
      <div className="skeleton h-[28rem] rounded-3xl" />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<MapFallback />}>
      <ArticulationView />
    </Suspense>
  );
}
