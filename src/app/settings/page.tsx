import type { Metadata } from 'next';
import { SettingsView } from '@/components/pages/SettingsView';

export const metadata: Metadata = {
  title: 'الإعدادات',
  description: 'خصّص المظهر والصوت وحجم الخط والتذكير اليومي، وتعرّف على مساحة التخزين المحلية.',
};

export default function Page() {
  return <SettingsView />;
}
