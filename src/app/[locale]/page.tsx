import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Hero from '@/components/Hero';
import EngagementModels from '@/components/EngagementModels';
import HomeAbout from '@/components/HomeAbout';
import PartnerLogos from '@/components/PartnerLogos';
import ComplianceStandards from '@/components/ComplianceStandards';
import Gallery from '@/components/Gallery';
import Pathfinder from '@/components/Pathfinder';
import Faq from '@/components/Faq';
import Cta from '@/components/Cta';
import { getSupabasePublic } from '@/lib/supabase';
import { buildFaqJsonLd, buildLocalizedMetadata, FAQ_KEYS } from '@/lib/seo';
import { routing } from '@/i18n/routing';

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
    routePath: '',
    title: t('title'),
    description: t('description'),
  });
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = routing.locales.includes(locale as 'en' | 'ru' | 'tg')
    ? locale
    : routing.defaultLocale;

  const supabase = getSupabasePublic();

  const [tFaq, partnersResult, destinationsResult] = await Promise.all([
    getTranslations({ locale: safeLocale, namespace: 'Faq' }),
    supabase
      ? supabase
          .from('partners')
          .select('id, name, logo_url, website_url')
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
    supabase
      ? supabase
          .from('destinations')
          .select('id, name')
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  const faqSchema = buildFaqJsonLd(
    safeLocale,
    FAQ_KEYS.map((key) => ({
      question: tFaq(`items.${key}.question`),
      answer: tFaq(`items.${key}.answer`),
    }))
  );

  return (
    <main className="flex min-h-screen flex-col bg-[#FBFBF9] font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Hero />
      <EngagementModels />
      <HomeAbout />
      <PartnerLogos partners={partnersResult.data || []} />
      <ComplianceStandards />
      <Gallery />
      <Pathfinder destinations={destinationsResult.data || []} />
      <Faq />
      <Cta />
    </main>
  );
}
