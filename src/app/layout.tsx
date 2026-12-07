import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource-variable/jetbrains-mono/index.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'AM SECURE – videonadzor in alarmni sistemi',
  description: 'Videonadzor in alarmni sistemi za hiše in podjetja. Svetovanje, načrtovanje in montaža kamer – od prvega ogleda do predaje sistema.',
  metadataBase: new URL('https://am-secure.xyz'),
  alternates: { canonical: '/' },
  keywords: ['videonadzor', 'alarmni sistemi', 'montaža kamer', 'varnostne kamere', 'tehnično varovanje'],
  openGraph: { title: 'AM SECURE – videonadzor in alarmni sistemi', locale: 'sl_SI', type: 'website' },
};
export const viewport: Viewport = { themeColor: '#0A0A0A', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sl" data-view="night">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'LocalBusiness',
              name: 'AM SECURE',
              url: 'https://am-secure.xyz',
              description: 'Videonadzor in alarmni sistemi – svetovanje in montaža za hiše in podjetja.',
              email: 'am1varovanje@gmail.com',
              address: { '@type': 'PostalAddress', addressCountry: 'SI' },
              knowsAbout: ['videonadzor', 'alarmni sistemi', 'montaža kamer'],
            }),
          }}
        />
      </body>
    </html>
  );
}
