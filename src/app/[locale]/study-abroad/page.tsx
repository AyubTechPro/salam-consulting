import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Destinations from '@/components/Destinations';
import Services from '@/components/Services';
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
    routePath: '/study-abroad',
    title: t('studyAbroadTitle'),
    description: t('studyAbroadDescription'),
  });
}

export default async function StudyAbroadPage() {
  const supabase = getSupabasePublic();
  const { data: destinations } = supabase
    ? await supabase
        .from('destinations')
        .select('id, name, description, image_url')
        .order('created_at', { ascending: false })
    : { data: [] };

  const safeDestinations = destinations || [];

  return (
    <main className="flex min-h-screen flex-col bg-[#FBFBF9] font-sans">
      <Destinations destinations={safeDestinations} />
      <Services />
      <Cta />
    </main>
  );
}
