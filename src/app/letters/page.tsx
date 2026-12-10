import type { Metadata } from 'next';
import { LettersView } from '@/components/pages/LettersView';

export const metadata: Metadata = {
  title: 'الحروف الهجائية',
  description: 'تعلّم الحروف الثمانية والعشرين: أسماؤها وأصواتها وأشكالها وحركاتها وصفاتها مع الاستماع.',
};

export default function Page() {
  return <LettersView />;
}
