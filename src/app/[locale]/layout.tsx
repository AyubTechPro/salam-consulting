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
import {
  buildLocalizedMetadata,
  buildSiteKnowledgeGraph,
} from '@/lib/seo';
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
      'international university partnerships Tajikistan',
      'study abroad consulting Dushanbe',
      'university institutional agreements Central Asia',
      'Salam Consulting',
      'Abdurahmonbek Akhmedov',
      'higher education partnerships South Korea Turkiye Malaysia China',
      'таҳсил дар хориҷа Тоҷикистон',
      'шарикии донишгоҳӣ Душанбе',
      'партнерства с университетами Таджикистан',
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

  const [messages, tMeta, tCommon, tNav, tBrief] = await Promise.all([
    getMessages(),
    getTranslations({ locale, namespace: 'Metadata' }),
    getTranslations({ locale, namespace: 'Common' }),
    getTranslations({ locale, namespace: 'Navbar' }),
    getTranslations({ locale, namespace: 'PartnersBrief' }),
  ]);

  const schema = buildSiteKnowledgeGraph({
    locale,
    orgDescription: tMeta('orgDescription'),
    services: {
      partnerships: tMeta('servicePartnerships'),
      screening: tMeta('serviceScreening'),
      delegations: tMeta('serviceDelegations'),
      scholarships: tMeta('serviceScholarships'),
    },
    navigation: {
      home: tNav('home'),
      studyAbroad: tNav('destinations'),
      partnersBrief: tBrief('documentType'),
      contact: tNav('contact'),
    },
  });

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
