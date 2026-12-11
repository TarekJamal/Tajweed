'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { cn } from '@/lib/utils';

const Lottie = dynamic(() => import('lottie-react'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-full bg-surface-3" />,
}) as ComponentType<{
  animationData: unknown;
  loop?: boolean;
  autoplay?: boolean;
  className?: string;
  style?: React.CSSProperties;
}>;

/** عرض رسوم Lottie (نجاح/خطأ) مع تحميل كسول وآمن من SSR. */
export function LottiePlayer({
  animation,
  loop = false,
  className,
}: {
  animation: unknown;
  loop?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('pointer-events-none', className)} aria-hidden>
      <Lottie animationData={animation} loop={loop} autoplay className="h-full w-full" />
    </div>
  );
}
