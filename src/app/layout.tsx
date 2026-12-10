import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { ThemeProvider, themeInitScript } from '@/components/layout/ThemeProvider';
import { AppShell } from '@/components/layout/AppShell';
import { SplashScreen } from '@/components/layout/SplashScreen';
import { NotificationCenter } from '@/components/layout/NotificationCenter';
import { ServiceWorkerRegister } from '@/components/layout/ServiceWorkerRegister';
import { ReminderAgent } from '@/components/layout/ReminderAgent';
import { ConnectivityBar } from '@/components/layout/ConnectivityBar';
import { ScrollToTop } from '@/components/layout/ScrollToTop';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tagweed.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'تجويد — تعلّم التجويد والمخارج والصفات تفاعليًا',
    template: '%s • تجويد',
  },
  description:
    'تطبيق عربي تفاعلي لإتقان التجويد: الحروف ومخارجها وصفاتها وأحكام التلاوة مع تلاوات وأمثلة قرآنية واختبارات وشهادة إتمام. يعمل دون اتصال.',
  applicationName: 'تجويد',
  authors: [{ name: 'تجويد' }],
  creator: 'تجويد',
  keywords: ['التجويد', 'مخارج الحروف', 'صفات الحروف', 'أحكام التلاوة', 'القرآن', 'تعلم التجويد', 'تطبيق إسلامي'],
  category: 'education',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icons/favicon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: ['/icons/favicon.svg'],
  },
  appleWebApp: {
    capable: true,
    title: 'تجويد',
    statusBarStyle: 'default',
  },
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: 'website',
    locale: 'ar_SA',
    url: siteUrl,
    siteName: 'تجويد',
    title: 'تجويد — رحلة إتقان التلاوة',
    description: 'تعلّم الحروف ومخارجها وصفاتها وأحكام التجويد عبر دروس تفاعلية واختبارات وتلاوات.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'تجويد — رحلة إتقان التلاوة',
    description: 'تعلّم التجويد تفاعليًا: الحروف، المخارج، الصفات، الأحكام، والتلاوة.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0B6E4F' },
    { media: '(prefers-color-scheme: dark)', color: '#12121F' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/fonts/fonts.css" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh antialiased">
        <ThemeProvider />
        <SplashScreen />
        <ScrollToTop />
        <AppShell>{children}</AppShell>
        <NotificationCenter />
        <ConnectivityBar />
        <ReminderAgent />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
