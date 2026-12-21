import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Destinations from '@/components/Destinations';
import Services from '@/components/Services';
import Cta from '@/components/Cta';
import { getSupabasePublic } from '@/lib/supabase';
import { buildBreadcrumbJsonLd, buildLocalizedMetadata } from '@/lib/seo';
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

export default async function StudyAbroadPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = routing.locales.includes(locale as 'en' | 'ru' | 'tg')
    ? locale
    : routing.defaultLocale;

  const supabase = getSupabasePublic();
  const [tNav, destinationsResult] = await Promise.all([
    getTranslations({ locale: safeLocale, namespace: 'Navbar' }),
    supabase
      ? supabase
          .from('destinations')
          .select('id, name, description, image_url')
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  const safeDestinations = destinationsResult.data || [];
  const breadcrumbSchema = buildBreadcrumbJsonLd(safeLocale, [
    { name: tNav('home'), path: '' },
    { name: tNav('destinations'), path: '/study-abroad' },
  ]);

  return (
    <main className="flex min-h-screen flex-col bg-[#FBFBF9] font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Destinations destinations={safeDestinations} />
      <Services />
      <Cta />
    </main>
  );
}
