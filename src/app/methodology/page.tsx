import type { Metadata } from 'next';
import { MethodologyView } from '@/components/pages/MethodologyView';

export const metadata: Metadata = {
  title: 'المنهج والمراجع',
  description: 'منهج محتوى تطبيق تجويد، ومصادره العلمية، وحالة المراجعة، وحدود الاستخدام.',
};

export default function Page() {
  return <MethodologyView />;
}
