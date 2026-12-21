import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';

export const DEFAULT_SITE_URL = 'https://www.salamconsultingedu.com';

export function resolveSiteUrl(rawUrl = process.env.NEXT_PUBLIC_SITE_URL): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return DEFAULT_SITE_URL;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return DEFAULT_SITE_URL;
    }
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = resolveSiteUrl();

export const ORG_ID = `${SITE_URL}/#organization`;
export const FOUNDER_ID = `${SITE_URL}/#founder`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SQUARE_LOGO_URL = `${SITE_URL}/logo/salam-square-512.png`;

const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  ru: 'ru_RU',
  tg: 'tg_TJ',
};

const DEFAULT_SAME_AS = [
  'https://www.instagram.com/salamconsultingedu',
  'https://t.me/salamconsultingedu',
] as const;

export function resolveSameAsUrls(
  env: Record<string, string | undefined> = process.env
): string[] {
  const urls = new Set<string>(DEFAULT_SAME_AS);
  const candidates = [
    env.NEXT_PUBLIC_FACEBOOK_URL,
    env.NEXT_PUBLIC_LINKEDIN_URL,
    env.NEXT_PUBLIC_WIKIDATA_URL,
  ];

  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:') {
        parsed.searchParams.delete('igsh');
        urls.add(parsed.toString());
      }
    } catch {
      // Ignore malformed optional profile URLs
    }
  }

  return Array.from(urls);
}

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
    manifest: '/site.webmanifest',
    alternates: {
      canonical: canonicalUrl,
      languages,
      types: {
        'text/plain': [
          {
            url: `${SITE_URL}/llms.txt`,
            title: 'Salam Consulting LLMs Overview (llms.txt)',
          },
          {
            url: `${SITE_URL}/llms-full.txt`,
            title: 'Salam Consulting Full AI Dossier (llms-full.txt)',
          },
        ],
        'application/json': [
          {
            url: `${SITE_URL}/.well-known/brand-facts.json`,
            title: 'Salam Consulting Brand Facts JSON',
          },
        ],
      },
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
          alt: 'Salam Consulting — International University Partnerships & Study Abroad in Tajikistan',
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
  navigation?: {
    home: string;
    studyAbroad: string;
    partnersBrief: string;
    contact: string;
  };
}

export function buildSiteKnowledgeGraph(input: SiteKnowledgeGraphInput) {
  const { locale, orgDescription, services } = input;
  const nav = input.navigation ?? {
    home: 'Home',
    studyAbroad: 'Study Abroad',
    partnersBrief: 'Partner Fact Sheet',
    contact: 'Contact',
  };

  const navItems: { id: string; name: string; path: PublicRoutePath }[] = [
    { id: 'home', name: nav.home, path: '' },
    { id: 'study-abroad', name: nav.studyAbroad, path: '/study-abroad' },
    { id: 'partners-brief', name: nav.partnersBrief, path: '/partners-brief' },
    { id: 'contact', name: nav.contact, path: '/contact' },
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'EducationalOrganization', 'ProfessionalService'],
        '@id': ORG_ID,
        name: 'Salam Consulting',
        legalName: 'Salam Consulting',
        url: SITE_URL,
        inLanguage: locale,
        logo: {
          '@type': 'ImageObject',
          '@id': `${SITE_URL}/#logo`,
          url: SQUARE_LOGO_URL,
          contentUrl: SQUARE_LOGO_URL,
          width: 512,
          height: 512,
          caption: 'Salam Consulting',
        },
        image: { '@id': `${SITE_URL}/#logo` },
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
          'International Higher Education',
          'University Partnerships in Tajikistan',
          'Central Asia Student Admissions',
          'International University Partnerships',
          'University Cooperation Agreements in Central Asia',
          'Study Abroad Advising in Tajikistan',
          'Study Abroad South Korea',
          'Study Abroad Türkiye',
          'Study Abroad Malaysia',
          'Study Abroad China',
          'Study Abroad Azerbaijan',
          'Study Abroad Uzbekistan',
          'Student Application and Visa Document Review',
          'University Delegation Visits in Dushanbe',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+992940076006',
          contactType: 'institutional partnerships and student advising',
          email: 'info@salamconsultingedu.com',
          areaServed: 'TJ',
          availableLanguage: ['English', 'Russian', 'Tajik'],
        },
        sameAs: resolveSameAsUrls(),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'University Partnerships and Study Abroad Services',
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
        url: SITE_URL,
        name: 'Salam Consulting',
        description: orgDescription,
        publisher: { '@id': ORG_ID },
        inLanguage: ['en', 'ru', 'tg'],
      },
      ...navItems.map((item) => ({
        '@type': 'SiteNavigationElement',
        '@id': `${SITE_URL}/${locale}#nav-${item.id}`,
        name: item.name,
        url: `${SITE_URL}/${locale}${item.path}`,
        isPartOf: { '@id': WEBSITE_ID },
      })),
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

export interface BreadcrumbItem {
  name: string;
  path: PublicRoutePath;
}

export function buildBreadcrumbJsonLd(locale: string, items: BreadcrumbItem[]) {
  const leafPath = items[items.length - 1]?.path ?? '';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${SITE_URL}/${locale}${leafPath}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}/${locale}${item.path}`,
    })),
  };
}

export interface SpeakableWebPageInput {
  locale: string;
  routePath: PublicRoutePath;
  name: string;
  description: string;
  cssSelectors: string[];
}

export function buildSpeakableWebPageJsonLd(input: SpeakableWebPageInput) {
  const pageUrl = `${SITE_URL}/${input.locale}${input.routePath}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: input.name,
    description: input.description,
    inLanguage: input.locale,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: input.cssSelectors,
    },
  };
}
