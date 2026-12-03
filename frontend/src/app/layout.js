import Script from 'next/script';
import '@/styles/mockup-tokens.css';
import '@/styles/mockup-base.css';
import '@/styles/mockup-components.css';
import '@/styles/compat.css';
import '@/styles/mascot.css';
import '@/styles/deck-illustrations.css';
import '@/styles/learning-refinements.css';
import '@/styles/effects.css';
import '@/styles/paper.css';
import '@/styles/tier.css';
import '@/styles/shell.css';
import '@/styles/marketing.css';
import '@/styles/appearance.css';
import { fontClasses } from '@/lib/fonts';
import { Providers } from './providers';
import { MucCompanion } from '@/components/mascot/MucCompanion';
import { MucLaunch } from '@/components/mascot/MucLaunch';
import { OnboardingTour } from '@/components/onboarding/OnboardingTour';
import { RouteProgress } from '@/components/layout/RouteProgress';
import { NetworkStatus } from '@/components/layout/NetworkStatus';
import { RouteTitle } from '@/components/layout/RouteTitle';

export const metadata = {
  title: { default: 'VocabLearning', template: '%s — VocabLearning' },
  description: 'Học từ vựng tiếng Anh thông minh với hệ thống SRS',
  icons: { icon: '/mascot.svg', shortcut: '/mascot.svg', apple: '/app-icon.svg' },
  appleWebApp: { capable: true, title: 'VocabLearning', statusBarStyle: 'default' },
};

export const viewport = {
  themeColor: '#3549BB',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={fontClasses} suppressHydrationWarning>
      <head><Script src="/theme.js" strategy="beforeInteractive" /></head>
      <body>
        <a className="skip-link" href="#main">Bỏ qua, đến nội dung chính</a>
        <Providers>
          <RouteProgress />
          <NetworkStatus />
          <RouteTitle />
          {children}
          <MucCompanion />
          <MucLaunch />
          <OnboardingTour />
        </Providers>
        <Script src="/fx.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
