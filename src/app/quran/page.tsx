import type { Metadata } from 'next';
import { QuranView } from '@/components/pages/QuranView';

export const metadata: Metadata = {
  title: 'التطبيق القرآني',
  description: 'استمع إلى سور مختارة، تابع التلوين التجويدي، كرر الآيات، وسجّل تلاوتك للمقارنة.',
};

export default function Page() {
  return <QuranView />;
}
