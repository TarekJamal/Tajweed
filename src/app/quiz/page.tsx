import type { Metadata } from 'next';
import { QuizIndexView } from '@/components/pages/QuizIndexView';

export const metadata: Metadata = {
  title: 'الاختبارات',
  description: 'خمسة اختبارات تفاعلية تغطي مستويات التجويد، بأسئلة عشوائية وتصحيح فوري وشرح.',
};

export default function Page() {
  return <QuizIndexView />;
}
