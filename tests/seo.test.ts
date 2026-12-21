import { describe, expect, it } from 'vitest';
import robots, { EXPLICIT_CRAWLERS, DISALLOWED_PATHS } from '@/app/robots';
import sitemap from '@/app/sitemap';
import {
  DEFAULT_SITE_URL,
  SITE_URL,
  SQUARE_LOGO_URL,
  buildBreadcrumbJsonLd,
  buildLocalizedMetadata,
  buildSiteKnowledgeGraph,
  buildSpeakableWebPageJsonLd,
  resolveSameAsUrls,
  resolveSiteUrl,
} from '@/lib/seo';

describe('SEO, Brand SERP, Knowledge Graph, and 2026 AI Visibility', () => {
  it('normalizes NEXT_PUBLIC_SITE_URL without trailing slashes and falls back cleanly', () => {
    expect(resolveSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl('')).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl('not-a-url')).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl('javascript:alert(1)')).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl('https://www.salamconsultingedu.com/en/')).toBe(
      'https://www.salamconsultingedu.com'
    );
  });

  it('builds verified Dushanbe sameAs profiles without ?igsh= and merges optional Facebook/LinkedIn/Wikidata URLs', () => {
    const base = resolveSameAsUrls({});
    expect(base).toContain('https://www.instagram.com/salamconsultingedu');
    expect(base).toContain('https://t.me/salamconsultingedu');
    expect(base.every((u) => !u.includes('igsh='))).toBe(true);

    const extended = resolveSameAsUrls({
      NEXT_PUBLIC_FACEBOOK_URL: 'https://www.facebook.com/salamconsultingedu',
      NEXT_PUBLIC_WIKIDATA_URL: 'https://www.wikidata.org/wiki/Q123456789',
      NEXT_PUBLIC_LINKEDIN_URL: 'http://insecure.example.com',
    });
    expect(extended).toContain('https://www.facebook.com/salamconsultingedu');
    expect(extended).toContain('https://www.wikidata.org/wiki/Q123456789');
    expect(extended).not.toContain('http://insecure.example.com');
  });

  it('links the webmanifest and 2026 AI Discovery Trio in localized metadata', () => {
    const meta = buildLocalizedMetadata({
      locale: 'en',
      routePath: '/study-abroad',
      title: 'Study Abroad',
      description: 'Destinations',
    });

    expect(meta.manifest).toBe('/site.webmanifest');
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/en/study-abroad`);
    expect(meta.alternates?.languages?.['x-default']).toBe(
      `${SITE_URL}/en/study-abroad`
    );

    const textAlternates = meta.alternates?.types?.['text/plain'];
    const jsonAlternates = meta.alternates?.types?.['application/json'];
    expect(Array.isArray(textAlternates)).toBe(true);
    expect(Array.isArray(jsonAlternates)).toBe(true);
    expect(JSON.stringify(textAlternates)).toContain('/llms.txt');
    expect(JSON.stringify(textAlternates)).toContain('/llms-full.txt');
    expect(JSON.stringify(jsonAlternates)).toContain(
      '/.well-known/brand-facts.json'
    );
  });

  it('builds connected Knowledge Graph with 512x512 square logo, SiteNavigationElement, BreadcrumbList, and SpeakableSpecification', () => {
    const graph = buildSiteKnowledgeGraph({
      locale: 'en',
      orgDescription: 'International university partnerships in Dushanbe.',
      services: {
        partnerships: 'University Partnerships',
        screening: 'Student Screening',
        delegations: 'Dushanbe Visits',
        scholarships: 'Scholarships',
      },
      navigation: {
        home: 'Home',
        studyAbroad: 'Study Abroad',
        partnersBrief: 'Partner Fact Sheet',
        contact: 'Contact',
      },
    });
    // Organization + Person + WebSite + 4 SiteNavigationElement nodes
    expect(graph['@graph']).toHaveLength(7);
    const org = graph['@graph'][0] as {
      foundingDate: string;
      legalName: string;
      logo: { url: string; width: number; height: number };
      knowsAbout: string[];
      sameAs: string[];
    };
    expect(org.foundingDate).toBe('2024-02');
    expect(org.legalName).toBe('Salam Consulting');
    expect(org.logo.url).toBe(SQUARE_LOGO_URL);
    expect(org.logo.width).toBe(512);
    expect(org.logo.height).toBe(512);
    expect(org.knowsAbout).toContain('International Higher Education');
    expect(org.knowsAbout).toContain('Study Abroad South Korea');
    expect(org.sameAs.length).toBeGreaterThanOrEqual(2);

    const website = graph['@graph'][2] as { '@type': string; url: string };
    expect(website['@type']).toBe('WebSite');
    expect(website.url).toBe(SITE_URL);

    const navNodes = graph['@graph'].filter(
      (n) => (n as { '@type': string })['@type'] === 'SiteNavigationElement'
    );
    expect(navNodes).toHaveLength(4);

    const breadcrumb = buildBreadcrumbJsonLd('tg', [
      { name: 'Асосӣ', path: '' },
      { name: 'Таҳсил дар хориҷа', path: '/study-abroad' },
    ]);
    expect(breadcrumb['@type']).toBe('BreadcrumbList');
    expect(breadcrumb.itemListElement).toHaveLength(2);
    expect(breadcrumb.itemListElement[1].item).toBe(
      `${SITE_URL}/tg/study-abroad`
    );

    const speakable = buildSpeakableWebPageJsonLd({
      locale: 'en',
      routePath: '/partners-brief',
      name: 'Partner Fact Sheet',
      description: 'Operational profile',
      cssSelectors: ['#partners-brief-title', '#partners-brief-summary'],
    });
    expect(speakable.speakable['@type']).toBe('SpeakableSpecification');
    expect(speakable.speakable.cssSelector).toEqual([
      '#partners-brief-title',
      '#partners-brief-summary',
    ]);
  });

  it('allows all 30 global search and AI crawlers in robots.ts while disallowing /api/ and /admin', () => {
    const config = robots();
    expect(EXPLICIT_CRAWLERS.length).toBe(30);
    expect(DISALLOWED_PATHS).toContain('/api/');
    expect(DISALLOWED_PATHS).toContain('/admin');

    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    const agents = rules.map((r) => r.userAgent);
    for (const bot of [
      'Googlebot',
      'Bingbot',
      'YandexBot',
      'Yeti',
      'Applebot',
      'DuckAssistBot',
      'GPTBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'ClaudeBot',
      'Claude-SearchBot',
      'Claude-User',
      'PerplexityBot',
      'Perplexity-User',
      'Google-Extended',
      'Google-CloudVertexBot',
      'Google-Agent',
      'Applebot-Extended',
      'Meta-WebIndexer',
      'Meta-ExternalAgent',
      'Meta-ExternalFetcher',
      'GrokBot',
      'xAI-SearchBot',
      'MistralAI-Index',
      'MistralAI-User',
      'Amazonbot',
      'Amzn-SearchBot',
      'DeepSeekBot',
      'Qwenbot',
      'Kimi-SearchBot',
      '*',
    ]) {
      expect(agents).toContain(bot);
    }
  });

  it('emits all 12 canonical localized routes with x-default alternates in sitemap.ts', () => {
    const entries = sitemap();
    expect(entries).toHaveLength(12);
    for (const entry of entries) {
      expect(entry.alternates?.languages?.en).toBeTruthy();
      expect(entry.alternates?.languages?.ru).toBeTruthy();
      expect(entry.alternates?.languages?.tg).toBeTruthy();
      expect(entry.alternates?.languages?.['x-default']).toBeTruthy();
    }
  });
});
