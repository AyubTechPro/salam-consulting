import { getSupabaseAdmin } from '@/lib/supabase';
import { requireAdminSession } from '@/lib/auth';
import { getTranslations } from 'next-intl/server';
import LeadsViewSwitcher from '@/components/admin/LeadsViewSwitcher';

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
      <div className="p-4 bg-amber-50 text-amber-800 rounded-xl font-medium border border-amber-200">
        Database is not configured. Please set Supabase environment variables.
      </div>
    );
  }

  const { data: leads, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-600 rounded-xl font-medium">
        Error loading CRM data.
      </div>
    );
  }

  return (
    <LeadsViewSwitcher
      initialLeads={leads || []}
      title={t('title')}
      subtitle={t('subtitle')}
    />
  );
}
