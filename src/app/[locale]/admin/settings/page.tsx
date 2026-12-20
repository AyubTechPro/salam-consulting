import { getTranslations } from 'next-intl/server';
import { requireAdminSession } from '@/lib/auth';
import {
  CheckCircle2,
  AlertCircle,
  Server,
  ShieldCheck,
  Info,
} from 'lucide-react';

export const revalidate = 0;

interface IntegrationStatus {
  id: string;
  name: string;
  description: string;
  configured: boolean;
  envVars: string[];
}

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireAdminSession(locale);

  const t = await getTranslations({ locale, namespace: 'Admin.settings' });

  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasTelegram = Boolean(
    process.env.TELEGRAM_BOT_TOKEN?.trim() &&
      process.env.TELEGRAM_CHAT_ID?.trim()
  );
  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() || '';
  const hasPosthog =
    posthogKey.length > 0 && posthogKey !== 'phc_placeholder_key';
  const hasUpstash = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
  const hasJwtSecret = (process.env.JWT_SECRET?.trim().length ?? 0) >= 32;
  const hasAdminPassword = Boolean(process.env.ADMIN_PASSWORD?.trim());

  const integrations: IntegrationStatus[] = [
    {
      id: 'supabase',
      name: t('supabaseCRM'),
      description: t('supabaseCRMDesc'),
      configured: hasSupabase,
      envVars: ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
    },
    {
      id: 'resend',
      name: t('resendEmails'),
      description: t('resendEmailsDesc'),
      configured: hasResend,
      envVars: ['RESEND_API_KEY', 'EMAIL_FROM', 'EMAIL_TO'],
    },
    {
      id: 'telegram',
      name: t('telegramAlerts'),
      description: t('telegramAlertsDesc'),
      configured: hasTelegram,
      envVars: ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'],
    },
    {
      id: 'posthog',
      name: t('posthog'),
      description: t('posthogDesc'),
      configured: hasPosthog,
      envVars: ['NEXT_PUBLIC_POSTHOG_KEY', 'NEXT_PUBLIC_POSTHOG_HOST'],
    },
  ];

  const securityControls: IntegrationStatus[] = [
    {
      id: 'jwt',
      name: t('jwtAuth'),
      description: t('jwtAuthDesc'),
      configured: hasJwtSecret,
      envVars: ['JWT_SECRET'],
    },
    {
      id: 'admin-password',
      name: t('adminPassword'),
      description: t('adminPasswordDesc'),
      configured: hasAdminPassword,
      envVars: ['ADMIN_PASSWORD'],
    },
    {
      id: 'upstash',
      name: t('upstashRateLimit'),
      description: t('upstashRateLimitDesc'),
      configured: hasUpstash,
      envVars: ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
    },
  ];

  const renderBadge = (configured: boolean) =>
    configured ? (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-xs font-semibold shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t('configured')}</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#FEF8E7] border border-[#F3D999] text-[#9A6700] text-xs font-semibold shrink-0">
        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t('notConfigured')}</span>
      </span>
    );

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-4 border-b border-[#E5E5E0]">
        <h1 className="text-2xl font-semibold text-[#111827] tracking-tight">
          {t('title')}
        </h1>
        <p className="text-sm text-[#4B5563] mt-1">{t('subtitle')}</p>
      </div>

      {/* Honest Server-Env Notice */}
      <div className="flex items-start gap-3 p-4 rounded-[10px] bg-[#EEF4FC] border border-[#C7DDF8] text-[#0B489A] text-sm">
        <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">{t('envReadOnlyNotice')}</p>
      </div>

      {/* Platform Integrations */}
      <section className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E5E0] flex items-center gap-3 bg-[#F4F4F1]">
          <Server className="w-4 h-4 text-[#0B489A]" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              {t('platformIntegrations')}
            </h2>
            <p className="text-xs text-[#6B7280]">
              {t('platformIntegrationsDesc')}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E5E5E0]">
          {integrations.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#111827]">
                  {item.name}
                </h3>
                <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                  {item.description}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#6B7280]">
                    {t('envVarLabel')}:
                  </span>
                  {item.envVars.map((envKey) => (
                    <code
                      key={envKey}
                      className="font-mono text-[11px] px-1.5 py-0.5 rounded-[4px] bg-[#F4F4F1] border border-[#E5E5E0] text-[#111827]"
                    >
                      {envKey}
                    </code>
                  ))}
                </div>
              </div>
              {renderBadge(item.configured)}
            </div>
          ))}
        </div>
      </section>

      {/* Security & Rate Limiting Guardrails */}
      <section className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E5E0] flex items-center gap-3 bg-[#F4F4F1]">
          <ShieldCheck className="w-4 h-4 text-[#0B489A]" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              {t('securitySectionTitle')}
            </h2>
            <p className="text-xs text-[#6B7280]">
              {t('securitySectionDesc')}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E5E5E0]">
          {securityControls.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#111827]">
                  {item.name}
                </h3>
                <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                  {item.description}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {item.envVars.map((envKey) => (
                    <code
                      key={envKey}
                      className="font-mono text-[11px] px-1.5 py-0.5 rounded-[4px] bg-[#F4F4F1] border border-[#E5E5E0] text-[#111827]"
                    >
                      {envKey}
                    </code>
                  ))}
                </div>
              </div>
              {renderBadge(item.configured)}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
