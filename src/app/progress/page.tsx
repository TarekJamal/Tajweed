import type { Metadata } from 'next';
import { ProgressView } from '@/components/pages/ProgressView';

export const metadata: Metadata = {
  title: 'لوحة التقدم',
  description: 'تابع نقاط الخبرة والرتب والسلاسل والشارات وتقدمك في المستويات وتسجيلات تلاوتك.',
};

export default function Page() {
  return <ProgressView />;
}
