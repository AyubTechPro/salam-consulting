import { getSupabaseAdmin } from '@/lib/supabase';
import { requireAdminSession } from '@/lib/auth';
import {
  formatRelativeTime,
  getStageConfig,
  isB2BOrVipLead,
} from '@/lib/crm';
import {
  Users,
  Inbox,
  ShieldCheck,
  TrendingUp,
  Clock,
  Mail,
  Globe,
  MousePointerClick,
  Laptop,
  Smartphone,
  Layers,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import LeadsChart from '@/components/admin/LeadsChart';
import { getTranslations } from 'next-intl/server';

export const revalidate = 0;

interface DashboardLead {
  id: string;
  name: string;
  email: string;
  subject?: string | null;
  status: string;
  created_at: string;
  country?: string | null;
  referrer?: string | null;
  os?: string | null;
  device_type?: string | null;
}

function getTopItems(
  data: DashboardLead[],
  key: 'country' | 'referrer' | 'os' | 'device_type',
  limit = 4
) {
  if (!data || data.length === 0) return [];
  const counts: Record<string, number> = {};
  for (const item of data) {
    const val = item[key]?.trim();
    if (val && val !== 'Unknown') {
      counts[val] = (counts[val] || 0) + 1;
    }
  }
  const totalWithKey = Object.values(counts).reduce((a, b) => a + b, 0);

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({
      name: name.length > 28 ? `${name.slice(0, 28)}…` : name,
      count,
      percentage:
        totalWithKey > 0 ? Math.round((count / totalWithKey) * 100) : 0,
    }));
}

export default async function AdminDashboard({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireAdminSession(locale);

  const [t, tLeads] = await Promise.all([
    getTranslations({ locale, namespace: 'Admin.dashboard' }),
    getTranslations({ locale, namespace: 'Admin.leads' }),
  ]);

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return (
      <div className="p-4 bg-[#FEF8E7] text-[#9A6700] rounded-[10px] text-sm font-medium border border-[#F3D999]">
        {t('dbNotConfigured')}
      </div>
    );
  }

  const [leadsRes, destCountRes, partnerCountRes] = await Promise.all([
    supabase
      .from('leads')
      .select(
        'id, name, email, subject, status, created_at, country, referrer, os, device_type'
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('destinations')
      .select('id', { count: 'exact', head: true }),
    supabase.from('partners').select('id', { count: 'exact', head: true }),
  ]);

  if (leadsRes.error) {
    return (
      <div className="p-4 bg-[#FEF2F2] text-[#B91C1C] rounded-[10px] text-sm font-medium border border-[#FECACA]">
        {t('loadError')}
      </div>
    );
  }

  const leads = (leadsRes.data ?? []) as DashboardLead[];
  const destinationsCount = destCountRes.count ?? 0;
  const partnersCount = partnerCountRes.count ?? 0;

  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => l.status === 'new').length;
  const respondedLeads = leads.filter((l) => l.status !== 'new').length;
  const enrolledOrMou = leads.filter(
    (l) => l.status === 'enrolled' || l.status === 'mou'
  ).length;
  const vipLeads = leads.filter((l) => isB2BOrVipLead(l));
  const newVipLeads = vipLeads.filter((l) => l.status === 'new').length;
  const responseRate =
    totalLeads > 0 ? Math.round((respondedLeads / totalLeads) * 100) : 0;

  const recentLeads = leads.slice(0, 6);
  const topCountries = getTopItems(leads, 'country');
  const topReferrers = getTopItems(leads, 'referrer').map((r) => ({
    ...r,
    name: r.name
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0],
  }));
  const topOS = getTopItems(leads, 'os');
  const topDevices = getTopItems(leads, 'device_type');

  return (
    <div className="space-y-6 pb-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5E5E0]">
        <div>
          <h1 className="text-2xl font-semibold text-[#111827] tracking-tight">
            {t('greeting')}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">
            {newLeads > 0
              ? t('waitingResponse', { count: newLeads })
              : t('allCaughtUp')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {newVipLeads > 0 ? (
            <Link
              href={`/${locale}/admin/leads?segment=vip`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#FEF8E7] border border-[#F3D999] text-[#9A6700] text-xs font-semibold tabular-nums hover:bg-[#FCEFC7] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('vipActionRequired', { count: newVipLeads })}</span>
            </Link>
          ) : null}

          <Link
            href={`/${locale}/admin/leads`}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#0B489A] text-white rounded-[6px] hover:bg-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
          >
            <span>{t('viewCrmPipeline')}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Real Computed KPI Grid (Zero Fake Deltas) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-[10px] border border-[#E5E5E0] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-medium text-[#6B7280]">
              {t('totalLeads')}
            </span>
            <Users className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
          </div>
          <p className="text-3xl font-semibold text-[#111827] tabular-nums tracking-tight">
            {totalLeads}
          </p>
          <p className="mt-1.5 text-xs text-[#6B7280] tabular-nums">
            {t('enrolledAndMou', { count: enrolledOrMou })}
          </p>
        </div>

        <div className="bg-white p-5 rounded-[10px] border border-[#C7DDF8] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-[#0B489A]">
              {t('newLeads')}
            </span>
            <Inbox className="w-4 h-4 text-[#0B489A]" aria-hidden="true" />
          </div>
          <p className="text-3xl font-semibold text-[#0B489A] tabular-nums tracking-tight">
            {newLeads}
          </p>
          <p className="mt-1.5 text-xs text-[#4B5563] tabular-nums">
            {t('contacted')}: {respondedLeads}
          </p>
        </div>

        <div className="bg-[#FEF8E7] p-5 rounded-[10px] border border-[#F3D999] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-[#9A6700]">
              {t('vipLeads')}
            </span>
            <ShieldCheck className="w-4 h-4 text-[#9A6700]" aria-hidden="true" />
          </div>
          <p className="text-3xl font-semibold text-[#111827] tabular-nums tracking-tight">
            {vipLeads.length}
          </p>
          <p className="mt-1.5 text-xs text-[#9A6700] tabular-nums">
            {t('vipActionRequired', { count: newVipLeads })}
          </p>
        </div>

        <div className="bg-white p-5 rounded-[10px] border border-[#E5E5E0] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-medium text-[#6B7280]">
              {t('conversion')}
            </span>
            <TrendingUp className="w-4 h-4 text-[#047857]" aria-hidden="true" />
          </div>
          <p className="text-3xl font-semibold text-[#111827] tabular-nums tracking-tight">
            {responseRate}%
          </p>
          <p className="mt-1.5 text-xs text-[#6B7280] flex items-center gap-1.5 tabular-nums">
            <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t('cmsDestinationsCount', { count: destinationsCount })} ·{' '}
              {t('cmsPartnersCount', { count: partnersCount })}
            </span>
          </p>
        </div>
      </div>

      {/* Main Analytics + Recent Leads Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white p-5 rounded-[10px] border border-[#E5E5E0] flex flex-col">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[#111827]">
              {t('chartTitle')}
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {t('chartSubtitle')}
            </p>
          </div>
          <div className="flex-1 w-full">
            <LeadsChart leads={leads} />
          </div>
        </div>

        <div className="bg-white rounded-[10px] border border-[#E5E5E0] flex flex-col overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#E5E5E0] flex items-center justify-between bg-[#F4F4F1]">
            <h2 className="text-sm font-semibold text-[#111827]">
              {t('intelligence.activityPulse')}
            </h2>
            <Link
              href={`/${locale}/admin/leads`}
              className="text-xs font-semibold text-[#0B489A] hover:underline"
            >
              {t('intelligence.viewAllPulse')}
            </Link>
          </div>

          <div className="flex-1 divide-y divide-[#E5E5E0]">
            {recentLeads.length > 0 ? (
              recentLeads.map((lead) => {
                const isVip = isB2BOrVipLead(lead);
                const stage = getStageConfig(lead.status);
                return (
                  <Link
                    key={lead.id}
                    href={`/${locale}/admin/leads?lead=${lead.id}`}
                    className={`block p-3.5 hover:bg-[#FBFBF9] transition-colors ${
                      isVip ? 'bg-[#FEF8E7]/45' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-[6px] flex items-center justify-center text-[11px] font-semibold shrink-0 ${
                            isVip
                              ? 'bg-[#FEF8E7] text-[#9A6700] border border-[#F3D999]'
                              : 'bg-[#EEF4FC] text-[#0B489A] border border-[#C7DDF8]'
                          }`}
                        >
                          {lead.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="font-semibold text-sm text-[#111827] truncate">
                          {lead.name}
                        </span>
                        {isVip ? (
                          <span className="shrink-0 px-1.5 py-0.5 bg-[#FEF8E7] border border-[#F3D999] text-[#9A6700] text-[10px] font-semibold rounded-[4px]">
                            VIP
                          </span>
                        ) : null}
                      </div>
                      <span className="text-[11px] text-[#6B7280] tabular-nums whitespace-nowrap flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {formatRelativeTime(lead.created_at, locale)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pl-8">
                      <span className="text-xs text-[#4B5563] truncate flex items-center gap-1">
                        <Mail className="w-3 h-3 text-[#6B7280] shrink-0" aria-hidden="true" />
                        {lead.email}
                      </span>
                      <span
                        className={`shrink-0 px-1.5 py-0.5 rounded-[4px] text-[10px] font-semibold border ${stage.badgeClass}`}
                      >
                        {tLeads(`status.${stage.id}`)}
                      </span>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="p-8 text-center">
                <p className="text-sm text-[#6B7280]">{tLeads('empty')}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Telemetry & Attribution Breakdown */}
      <div className="pt-2">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#111827]">
            {t('intelligence.title')}
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5">
            {t('intelligence.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Geography */}
          <div className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5E5E0] flex items-center gap-2 bg-[#F4F4F1]">
              <Globe className="w-4 h-4 text-[#0B489A]" aria-hidden="true" />
              <h3 className="text-xs font-semibold text-[#111827]">
                {t('intelligence.globalRadar')}
              </h3>
            </div>
            <div className="p-4 space-y-3">
              {topCountries.length > 0 ? (
                topCountries.map((c) => (
                  <div key={c.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#111827] truncate pr-2">
                        {c.name}
                      </span>
                      <span className="font-mono text-[#6B7280] tabular-nums">
                        {c.count} ({c.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-[#ECECE7] rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-[#0B489A] h-1.5 rounded-full"
                        style={{ width: `${c.percentage}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#6B7280] py-3 text-center">
                  {t('intelligence.noCountryData')}
                </p>
              )}
            </div>
          </div>

          {/* Traffic Sources */}
          <div className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5E5E0] flex items-center gap-2 bg-[#F4F4F1]">
              <MousePointerClick
                className="w-4 h-4 text-[#9A6700]"
                aria-hidden="true"
              />
              <h3 className="text-xs font-semibold text-[#111827]">
                {t('intelligence.trafficSources')}
              </h3>
            </div>
            <div className="p-4 space-y-3">
              {topReferrers.length > 0 ? (
                topReferrers.map((r) => (
                  <div key={r.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#111827] truncate pr-2">
                        {r.name}
                      </span>
                      <span className="font-mono text-[#6B7280] tabular-nums">
                        {r.count} ({r.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-[#ECECE7] rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-[#9A6700] h-1.5 rounded-full"
                        style={{ width: `${r.percentage}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#6B7280] py-3 text-center">
                  {t('intelligence.noReferrerData')}
                </p>
              )}
            </div>
          </div>

          {/* Client Devices */}
          <div className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-[#E5E5E0] flex items-center gap-2 bg-[#F4F4F1]">
              <Laptop className="w-4 h-4 text-[#047857]" aria-hidden="true" />
              <h3 className="text-xs font-semibold text-[#111827]">
                {t('intelligence.deviceFingerprints')}
              </h3>
            </div>
            <div className="p-4 space-y-4 flex-1">
              <div>
                <p className="text-[11px] font-medium text-[#6B7280] mb-2">
                  {t('intelligence.operatingSystems')}
                </p>
                <div className="space-y-1.5">
                  {topOS.length > 0 ? (
                    topOS.map((o) => (
                      <div
                        key={o.name}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="font-medium text-[#111827]">
                          {o.name}
                        </span>
                        <span className="font-mono px-1.5 py-0.5 bg-[#F4F4F1] text-[#4B5563] rounded-[4px] tabular-nums">
                          {o.count}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[#6B7280]">
                      {t('intelligence.noOsData')}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E5E0]">
                <p className="text-[11px] font-medium text-[#6B7280] mb-2">
                  {t('intelligence.formFactor')}
                </p>
                <div className="flex flex-wrap gap-3">
                  {topDevices.length > 0 ? (
                    topDevices.map((d) => (
                      <span
                        key={d.name}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111827] tabular-nums"
                      >
                        {d.name.toLowerCase().includes('mobile') ? (
                          <Smartphone
                            className="w-3.5 h-3.5 text-[#6B7280]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Laptop
                            className="w-3.5 h-3.5 text-[#6B7280]"
                            aria-hidden="true"
                          />
                        )}
                        {d.name}: {d.percentage}%
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-[#6B7280]">
                      {t('intelligence.noDeviceData')}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
