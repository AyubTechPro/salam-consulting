import type { Metadata, Viewport } from 'next';
import {
  Source_Serif_4,
  IBM_Plex_Sans,
  IBM_Plex_Mono,
} from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { routing } from '@/i18n/routing';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WinterSnowfall from '@/components/WinterSnowfall';
import { PostHogProvider, PostHogPageview } from '@/lib/posthog';
import { buildLocalizedMetadata, SITE_URL } from '@/lib/seo';
import '../globals.css';

const sourceSerif = Source_Serif_4({
  variable: '--font-source-serif',
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: '--font-ibm-plex-sans',
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: '--font-ibm-plex-mono',
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#FBFBF9',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale = routing.locales.includes(locale as 'en' | 'ru' | 'tg')
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: 'Metadata' });

  return {
    ...buildLocalizedMetadata({
      locale: safeLocale,
      routePath: '',
      title: t('title'),
      description: t('description'),
    }),
    keywords: [
      'study abroad Tajikistan',
      'education consulting Dushanbe',
      'Salam Consulting',
      'B2B university partnerships Central Asia',
      'scholarships South Korea Turkiye Malaysia China',
      'таҳсил дар хориҷа',
      'донишгоҳҳои хориҷӣ',
      'обучение за рубежом Таджикистан',
    ],
  };
}

export default async function RootLayout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;

  const isValidLocale = routing.locales.some((cur) => cur === locale);
  if (!isValidLocale) {
    notFound();
  }

  const [messages, tMeta, tCommon] = await Promise.all([
    getMessages(),
    getTranslations({ locale, namespace: 'Metadata' }),
    getTranslations({ locale, namespace: 'Common' }),
  ]);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Salam Consulting',
    url: `${SITE_URL}/${locale}`,
    inLanguage: locale,
    logo: `${SITE_URL}/logo/salamconsulting-logo-original.svg`,
    image: `${SITE_URL}/logo/salamconsulting-logo-original.png`,
    foundingDate: '2024-02',
    founder: {
      '@type': 'Person',
      name: 'Abdurahmonbek Akhmedov',
    },
    description: tMeta('orgDescription'),
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Rudaki Avenue 53',
      addressLocality: 'Dushanbe',
      postalCode: '734001',
      addressCountry: 'TJ',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+992940076006',
      contactType: 'admissions and partnerships',
      email: 'info@salamconsultingedu.com',
      areaServed: ['TJ', 'UZ', 'KZ', 'KG', 'RU'],
      availableLanguage: ['English', 'Russian', 'Tajik'],
    },
    sameAs: [
      'https://www.instagram.com/salamconsultingedu',
      'https://t.me/salamconsultingedu',
      'https://www.linkedin.com/company/salamconsulting/',
    ],
  };

  return (
    <html
      lang={locale}
      className={`${sourceSerif.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FBFBF9] text-[#111827] font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[#0B489A] focus:text-white focus:text-sm focus:font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0B489A]"
        >
          {tCommon('skipToContent')}
        </a>
        <PostHogProvider>
          <Suspense fallback={null}>
            <PostHogPageview />
          </Suspense>
          <NextIntlClientProvider messages={messages}>
            <Navbar />
            <div id="main-content" className="flex-grow min-w-0">
              {props.children}
            </div>
            <Footer />
            <WinterSnowfall />
          </NextIntlClientProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
