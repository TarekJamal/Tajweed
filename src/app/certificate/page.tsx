import type { Metadata } from 'next';
import { CertificateView } from '@/components/pages/CertificateView';

export const metadata: Metadata = {
  title: 'شهادة الإتمام',
  description: 'أنشئ شهادة إتمام عالية الدقة بصيغة PNG وشاركها عند إكمال مستوى واجتياز اختباره.',
};

export default function Page() {
  return <CertificateView />;
}
