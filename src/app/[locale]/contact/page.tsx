import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Contact from '@/components/Contact';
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
    routePath: '/contact',
    title: t('contactTitle'),
    description: t('contactDescription'),
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = routing.locales.includes(locale as 'en' | 'ru' | 'tg')
    ? locale
    : routing.defaultLocale;

  const tNav = await getTranslations({ locale: safeLocale, namespace: 'Navbar' });
  const breadcrumbSchema = buildBreadcrumbJsonLd(safeLocale, [
    { name: tNav('home'), path: '' },
    { name: tNav('contact'), path: '/contact' },
  ]);

  return (
    <main className="flex min-h-screen flex-col bg-[#FBFBF9] font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Contact />
    </main>
  );
}
