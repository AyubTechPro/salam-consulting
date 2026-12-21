import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export const DISALLOWED_PATHS = ['/api/', '/admin', '/*/admin', '/*/admin/'];

export const EXPLICIT_CRAWLERS = [
  // Search & Regional
  'Googlebot',
  'Bingbot',
  'YandexBot',
  'Yeti',
  'Applebot',
  'DuckAssistBot',
  // OpenAI
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  // Anthropic
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  // Perplexity
  'PerplexityBot',
  'Perplexity-User',
  // Google AI
  'Google-Extended',
  'Google-CloudVertexBot',
  'Google-Agent',
  // Apple / Meta / xAI / Mistral / Amazon / Asian AI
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
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...EXPLICIT_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: DISALLOWED_PATHS,
      })),
      {
        userAgent: '*',
        allow: '/',
        disallow: DISALLOWED_PATHS,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
