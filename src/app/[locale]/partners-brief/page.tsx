import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import {
  buildBreadcrumbJsonLd,
  buildLocalizedMetadata,
  buildSpeakableWebPageJsonLd,
} from '@/lib/seo';
import { routing } from '@/i18n/routing';
import PartnerBriefPrintBar from '@/components/PartnerBriefPrintBar';

const CAPABILITY_KEYS = ['agreement', 'pipeline', 'delegations', 'mobility'] as const;
const SCREENING_KEYS = ['academic', 'language', 'financial', 'visa'] as const;
const CORRIDOR_KEYS = [
  'korea',
  'turkiye',
  'malaysia',
  'china',
  'azerbaijan',
  'uzbekistan',
] as const;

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

  return buildLocalizedMetadata({
    locale: safeLocale,
    routePath: '/partners-brief',
    title: t('partnersBriefTitle'),
    description: t('partnersBriefDescription'),
  });
}

export default async function PartnersBriefPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = routing.locales.includes(locale as 'en' | 'ru' | 'tg')
    ? locale
    : routing.defaultLocale;

  const [tBrief, tModels, tDest, tFooter, tNav, tMeta] = await Promise.all([
    getTranslations({ locale: safeLocale, namespace: 'PartnersBrief' }),
    getTranslations({ locale: safeLocale, namespace: 'EngagementModels' }),
    getTranslations({ locale: safeLocale, namespace: 'Destinations' }),
    getTranslations({ locale: safeLocale, namespace: 'Footer' }),
    getTranslations({ locale: safeLocale, namespace: 'Navbar' }),
    getTranslations({ locale: safeLocale, namespace: 'Metadata' }),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd(safeLocale, [
    { name: tNav('home'), path: '' },
    { name: tBrief('documentType'), path: '/partners-brief' },
  ]);

  const speakableSchema = buildSpeakableWebPageJsonLd({
    locale: safeLocale,
    routePath: '/partners-brief',
    name: tMeta('partnersBriefTitle'),
    description: tMeta('partnersBriefDescription'),
    cssSelectors: ['#partners-brief-title', '#partners-brief-summary'],
  });

  const identityRows = [
    { label: tBrief('legalNameLabel'), value: tBrief('legalNameValue') },
    { label: tBrief('foundedLabel'), value: tBrief('foundedValue') },
    { label: tBrief('founderLabel'), value: tBrief('founderValue') },
    { label: tBrief('hqLabel'), value: tBrief('hqValue') },
    { label: tBrief('languagesLabel'), value: tBrief('languagesValue') },
    { label: tBrief('coverageLabel'), value: tBrief('coverageValue') },
  ];

  const milestones = [
    {
      date: tBrief('milestone1Date'),
      title: tBrief('milestone1Title'),
      detail: tBrief('milestone1Detail'),
    },
    {
      date: tBrief('milestone2Date'),
      title: tBrief('milestone2Title'),
      detail: tBrief('milestone2Detail'),
    },
    {
      date: tBrief('milestone3Date'),
      title: tBrief('milestone3Title'),
      detail: tBrief('milestone3Detail'),
    },
  ];

  return (
    <main className="min-h-screen bg-[#F4F4F1] print:bg-white pb-16 print:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(speakableSchema) }}
      />
      <PartnerBriefPrintBar
        backLabel={tBrief('backToSite')}
        printLabel={tBrief('printBtn')}
        contactLabel={tBrief('contactBtn')}
      />

      <div className="max-w-[960px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 print:px-0 print:pt-0 print:max-w-none">
        <article className="bg-white border border-[#E5E5E0] rounded-2xl print:rounded-none print:border-0 px-6 py-8 sm:px-12 sm:py-12 print:px-0 print:py-0 shadow-[0_1px_3px_rgba(17,24,39,0.05)] print:shadow-none">
          {/* Document Masthead */}
          <header className="pb-7 border-b-2 border-[#0A192F] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="min-w-0">
              <Image
                src="/logo/salamconsulting-logo-original.svg"
                alt="Salam Consulting"
                width={180}
                height={44}
                priority
                className="h-9 w-auto mb-5"
              />
              <p className="text-xs font-semibold text-[#0B489A]">
                {tBrief('documentType')}
              </p>
              <h1
                id="partners-brief-title"
                className="mt-1.5 font-editorial text-2xl sm:text-[2rem] font-semibold leading-[1.16] tracking-[-0.02em] text-[#111827]"
              >
                {tBrief('title')}
              </h1>
              <p
                id="partners-brief-summary"
                className="mt-2.5 text-sm text-[#4B5563] leading-relaxed max-w-[60ch]"
              >
                {tBrief('subtitle')}
              </p>
            </div>

            <div className="shrink-0 sm:text-right text-xs text-[#4B5563] space-y-1">
              <p className="font-mono font-semibold text-[#111827]">
                {tBrief('editionLabel')}
              </p>
              <p>info@salamconsultingedu.com</p>
              <p className="tabular-nums">+992 94 007 60 06</p>
            </div>
          </header>

          {/* Section 1: Corporate Identity */}
          <section className="py-7 border-b border-[#E5E5E0] print-section">
            <h2 className="text-base font-semibold text-[#111827] mb-4">
              {tBrief('identityHeading')}
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 divide-y sm:divide-y-0 border-t border-[#E5E5E0]">
              {identityRows.map((row) => (
                <div
                  key={row.label}
                  className="py-3 sm:border-b border-[#ECECE7] grid grid-cols-12 gap-3 items-baseline"
                >
                  <dt className="col-span-5 text-xs font-medium text-[#6B7280]">
                    {row.label}
                  </dt>
                  <dd className="col-span-7 text-sm font-medium text-[#111827]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Section 2: Institutional Capabilities */}
          <section className="py-7 border-b border-[#E5E5E0] print-section">
            <h2 className="text-base font-semibold text-[#111827] mb-4">
              {tBrief('capabilitiesHeading')}
            </h2>
            <div className="divide-y divide-[#ECECE7] border-t border-[#E5E5E0]">
              {CAPABILITY_KEYS.map((key) => (
                <div
                  key={key}
                  className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-4">
                    <h3 className="text-sm font-semibold text-[#111827]">
                      {tModels(`items.${key}.title`)}
                    </h3>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      {tModels(`items.${key}.scope`)}
                    </p>
                  </div>
                  <p className="sm:col-span-8 text-sm text-[#4B5563] leading-relaxed">
                    {tModels(`items.${key}.description`)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: Applicant Screening & Documentation Review */}
          <section className="py-7 border-b border-[#E5E5E0] print-section">
            <h2 className="text-base font-semibold text-[#111827] mb-4">
              {tBrief('screeningHeading')}
            </h2>
            <ol className="divide-y divide-[#ECECE7] border-t border-[#E5E5E0]">
              {SCREENING_KEYS.map((key, index) => (
                <li
                  key={key}
                  className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-6 items-baseline"
                >
                  <span className="sm:col-span-2 font-mono text-xs font-semibold text-[#0B489A] tabular-nums">
                    0{index + 1}
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="text-sm font-semibold text-[#111827]">
                      {tBrief(`screening.${key}.title`)}
                    </h3>
                    <p className="mt-1 text-sm text-[#4B5563] leading-relaxed">
                      {tBrief(`screening.${key}.description`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Section 4: Active Destinations Table */}
          <section className="py-7 border-b border-[#E5E5E0] print-section">
            <h2 className="text-base font-semibold text-[#111827] mb-4">
              {tBrief('corridorsHeading')}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <caption className="sr-only">
                  {tBrief('corridorsHeading')}
                </caption>
                <thead>
                  <tr className="border-y border-[#111827] text-xs font-semibold text-[#111827]">
                    <th scope="col" className="py-2.5 pr-4">
                      {tBrief('corridorColCountry')}
                    </th>
                    <th scope="col" className="py-2.5 pr-4">
                      {tBrief('corridorColLanguages')}
                    </th>
                    <th scope="col" className="py-2.5 pr-4">
                      {tBrief('corridorColFields')}
                    </th>
                    <th scope="col" className="py-2.5">
                      {tBrief('corridorColIntakes')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECECE7]">
                  {CORRIDOR_KEYS.map((key) => (
                    <tr key={key}>
                      <td className="py-2.5 pr-4 font-semibold text-[#111827] whitespace-nowrap">
                        {tDest(key)}
                      </td>
                      <td className="py-2.5 pr-4 text-[#4B5563]">
                        {tDest(`facts.${key}.languages`)}
                      </td>
                      <td className="py-2.5 pr-4 text-[#4B5563]">
                        {tDest(`facts.${key}.fields`)}
                      </td>
                      <td className="py-2.5 text-[#4B5563] whitespace-nowrap">
                        {tDest(`facts.${key}.intakes`)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 5: Verified Institutional Activity */}
          <section className="py-7 border-b border-[#E5E5E0] print-section">
            <h2 className="text-base font-semibold text-[#111827] mb-4">
              {tBrief('milestonesHeading')}
            </h2>
            <div className="divide-y divide-[#ECECE7] border-t border-[#E5E5E0]">
              {milestones.map((item) => (
                <div
                  key={item.title}
                  className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-6 items-baseline"
                >
                  <span className="sm:col-span-3 font-mono text-xs font-semibold text-[#0B489A] tabular-nums">
                    {item.date}
                  </span>
                  <div className="sm:col-span-9">
                    <h3 className="text-sm font-semibold text-[#111827]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#4B5563] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 6: Direct Executive Contacts */}
          <section className="pt-7 print-section">
            <h2 className="text-base font-semibold text-[#111827] mb-4">
              {tBrief('contactsHeading')}
            </h2>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 border-t border-[#E5E5E0] pt-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-[#6B7280]">
                  {tBrief('emailLabel')}
                </dt>
                <dd className="mt-1 font-semibold text-[#0B489A] break-all">
                  info@salamconsultingedu.com
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#6B7280]">
                  {tBrief('whatsappLabel')}
                </dt>
                <dd className="mt-1 font-semibold text-[#111827] tabular-nums">
                  +992 94 007 60 06
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#6B7280]">
                  {tBrief('telegramLabel')}
                </dt>
                <dd className="mt-1 font-semibold text-[#111827]">
                  @salamconsultingedu
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#6B7280]">
                  {tBrief('hoursLabel')}
                </dt>
                <dd className="mt-1 font-medium text-[#111827] tabular-nums">
                  {tFooter('hoursLabel')}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-[#6B7280]">
                  {tBrief('websiteLabel')}
                </dt>
                <dd className="mt-1 font-medium text-[#111827]">
                  https://www.salamconsultingedu.com
                </dd>
              </div>
            </dl>

            <p className="mt-6 pt-4 border-t border-[#ECECE7] text-xs text-[#4B5563] leading-relaxed">
              {tBrief('studentNote')}
            </p>

            <footer className="mt-6 pt-4 border-t border-[#111827] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#6B7280]">
              <span>{tBrief('footerNotice')}</span>
              <span>{tBrief('editionLabel')}</span>
            </footer>
          </section>
        </article>
      </div>
    </main>
  );
}
