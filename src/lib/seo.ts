import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';

export const SITE_URL = 'https://www.salamconsultingedu.com';

const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  ru: 'ru_RU',
  tg: 'tg_TJ',
};

export function buildLocalizedMetadata(params: {
  locale: string;
  routePath: '' | '/study-abroad' | '/contact';
  title: string;
  description: string;
}): Metadata {
  const { locale, routePath, title, description } = params;
  const canonicalUrl = `${SITE_URL}/${locale}${routePath}`;
  const ogLocale = OG_LOCALE_MAP[locale] ?? 'en_US';
  const alternateLocale = routing.locales
    .filter((l) => l !== locale)
    .map((l) => OG_LOCALE_MAP[l] ?? l);

  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    languages[loc] = `${SITE_URL}/${loc}${routePath}`;
  }
  languages['x-default'] = `${SITE_URL}/${routing.defaultLocale}${routePath}`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'Salam Consulting',
      images: [
        {
          url: '/logo/salamconsulting-logo-original.png',
          width: 800,
          height: 200,
          alt: 'Salam Consulting — International Education Advisory',
        },
      ],
      locale: ogLocale,
      alternateLocale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/logo/salamconsulting-logo-original.png'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}
