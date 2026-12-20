import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Hero from '@/components/Hero';
import Pathfinder from '@/components/Pathfinder';
import HomeAbout from '@/components/HomeAbout';
import PartnerLogos from '@/components/PartnerLogos';
import Gallery from '@/components/Gallery';
import Cta from '@/components/Cta';
import { getSupabasePublic } from '@/lib/supabase';
import { buildLocalizedMetadata } from '@/lib/seo';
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

export default async function Home() {
  const supabase = getSupabasePublic();

  const [partnersResult, destinationsResult] = supabase
    ? await Promise.all([
        supabase
          .from('partners')
          .select('id, name, logo_url, website_url')
          .order('created_at', { ascending: false }),
        supabase
          .from('destinations')
          .select('id, name')
          .order('created_at', { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <main className="flex min-h-screen flex-col bg-[#FBFBF9] font-sans">
      <Hero />
      <Pathfinder destinations={destinationsResult.data || []} />
      <HomeAbout />
      <PartnerLogos partners={partnersResult.data || []} />
      <Gallery />
      <Cta />
    </main>
  );
}
