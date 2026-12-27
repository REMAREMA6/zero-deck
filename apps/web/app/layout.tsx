import type { Metadata } from 'next';
import './globals.css';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { webInitialMetrics } from '../src/rn-web/webSafeAreaMetrics';

export const metadata: Metadata = {
  title: { default: 'ZeroDeck', template: '%s · ZeroDeck' },
  description: 'Personal security tools with transparent, user-controlled checks.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SafeAreaProvider initialMetrics={webInitialMetrics}>{children}</SafeAreaProvider>
      </body>
    </html>
  );
}
