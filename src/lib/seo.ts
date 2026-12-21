import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';

export const SITE_URL = 'https://www.salamconsultingedu.com';

export const ORG_ID = `${SITE_URL}/#organization`;
export const FOUNDER_ID = `${SITE_URL}/#founder`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  ru: 'ru_RU',
  tg: 'tg_TJ',
};

export type PublicRoutePath =
  | ''
  | '/study-abroad'
  | '/contact'
  | '/partners-brief';

export function buildLocalizedMetadata(params: {
  locale: string;
  routePath: PublicRoutePath;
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
          alt: 'Salam Consulting — International University Partnerships & Study Abroad Advisory',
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

export interface SiteKnowledgeGraphInput {
  locale: string;
  orgDescription: string;
  services: {
    partnerships: string;
    screening: string;
    delegations: string;
    scholarships: string;
  };
}

export function buildSiteKnowledgeGraph(input: SiteKnowledgeGraphInput) {
  const { locale, orgDescription, services } = input;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['EducationalOrganization', 'ProfessionalService'],
        '@id': ORG_ID,
        name: 'Salam Consulting',
        url: SITE_URL,
        inLanguage: locale,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/logo/salamconsulting-logo-original.svg`,
        },
        image: `${SITE_URL}/logo/salamconsulting-logo-original.png`,
        foundingDate: '2024-02',
        founder: { '@id': FOUNDER_ID },
        description: orgDescription,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Rudaki Avenue 53',
          addressLocality: 'Dushanbe',
          postalCode: '734001',
          addressCountry: 'TJ',
        },
        areaServed: [
          { '@type': 'Country', name: 'Tajikistan' },
          { '@type': 'Place', name: 'Central Asia' },
        ],
        knowsAbout: [
          'International University Partnerships',
          'Institutional University Cooperation Agreements',
          'Study Abroad Advisory in Tajikistan',
          'Applicant Document and Visa Readiness Review',
          'Higher Education Delegation Hosting in Dushanbe',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+992940076006',
          contactType: 'institutional partnerships and student advising',
          email: 'info@salamconsultingedu.com',
          areaServed: 'TJ',
          availableLanguage: ['English', 'Russian', 'Tajik'],
        },
        sameAs: [
          'https://www.instagram.com/salamconsultingedu',
          'https://t.me/salamconsultingedu',
          'https://www.linkedin.com/company/salamconsulting/',
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'International University Partnerships and Study Abroad Services',
          itemListElement: [
            {
              '@type': 'Service',
              '@id': `${SITE_URL}/#service-partnerships`,
              name: services.partnerships,
              provider: { '@id': ORG_ID },
              areaServed: 'TJ',
            },
            {
              '@type': 'Service',
              '@id': `${SITE_URL}/#service-screening`,
              name: services.screening,
              provider: { '@id': ORG_ID },
              areaServed: 'TJ',
            },
            {
              '@type': 'Service',
              '@id': `${SITE_URL}/#service-delegations`,
              name: services.delegations,
              provider: { '@id': ORG_ID },
              areaServed: 'TJ',
            },
            {
              '@type': 'Service',
              '@id': `${SITE_URL}/#service-scholarships`,
              name: services.scholarships,
              provider: { '@id': ORG_ID },
              areaServed: 'TJ',
            },
          ],
        },
      },
      {
        '@type': 'Person',
        '@id': FOUNDER_ID,
        name: 'Abdurahmonbek Akhmedov',
        jobTitle: 'Founder and Managing Director',
        worksFor: { '@id': ORG_ID },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Dushanbe',
          addressCountry: 'TJ',
        },
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: `${SITE_URL}/${locale}`,
        name: 'Salam Consulting',
        description: orgDescription,
        publisher: { '@id': ORG_ID },
        inLanguage: ['en', 'ru', 'tg'],
      },
    ],
  };
}

export const FAQ_KEYS = ['q1', 'q2', 'q3', 'q4'] as const;
export type FaqKey = (typeof FAQ_KEYS)[number];

export interface FaqJsonLdItem {
  question: string;
  answer: string;
}

export function buildFaqJsonLd(locale: string, items: FaqJsonLdItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/${locale}#faq`,
    url: `${SITE_URL}/${locale}#faq`,
    inLanguage: locale,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
