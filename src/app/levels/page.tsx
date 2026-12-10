import type { Metadata } from 'next';
import { LevelsView } from '@/components/pages/LevelsView';

export const metadata: Metadata = {
  title: 'المسار التعليمي',
  description: 'خمسة مستويات متدرجة لتعلم التجويد: الحروف، المخارج، الصفات، الأحكام، والتطبيق القرآني.',
};

export default function Page() {
  return <LevelsView />;
}
