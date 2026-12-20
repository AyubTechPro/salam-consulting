import { Suspense } from 'react';
import { getSupabaseAdmin } from '@/lib/supabase';
import { requireAdminSession } from '@/lib/auth';
import { getTranslations } from 'next-intl/server';
import LeadsViewSwitcher from '@/components/admin/LeadsViewSwitcher';
import type { Lead } from '@/lib/crm';

export const revalidate = 0;

export default async function LeadsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireAdminSession(locale);

  const t = await getTranslations({ locale, namespace: 'Admin.leads' });
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return (
      <div className="p-4 bg-[#FEF8E7] text-[#9A6700] rounded-[10px] text-sm font-medium border border-[#F3D999]">
        {t('dbNotConfigured')}
      </div>
    );
  }

  const { data: leads, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <div className="p-4 bg-[#FEF2F2] text-[#B91C1C] rounded-[10px] text-sm font-medium border border-[#FECACA]">
        {t('loadError')}
      </div>
    );
  }

  return (
    <Suspense fallback={null}>
      <LeadsViewSwitcher
        initialLeads={(leads ?? []) as Lead[]}
        title={t('title')}
        subtitle={t('subtitle')}
      />
    </Suspense>
  );
}
