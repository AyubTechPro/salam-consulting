import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { SITE_URL } from '@/lib/seo';

const PUBLIC_ROUTES = [
  '',
  '/study-abroad',
  '/partners-brief',
  '/contact',
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const route of PUBLIC_ROUTES) {
      const languages: Record<string, string> = {};
      for (const altLocale of routing.locales) {
        languages[altLocale] = `${SITE_URL}/${altLocale}${route}`;
      }
      languages['x-default'] = `${SITE_URL}/${routing.defaultLocale}${route}`;

      const priority =
        route === '' ? 1.0 : route === '/partners-brief' ? 0.9 : 0.85;

      entries.push({
        url: `${SITE_URL}/${locale}${route}`,
        lastModified,
        changeFrequency: route === '' ? 'weekly' : 'monthly',
        priority,
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
