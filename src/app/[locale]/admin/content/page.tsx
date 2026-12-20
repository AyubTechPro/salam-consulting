import { getTranslations } from 'next-intl/server';
import { requireAdminSession } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import ContentManager, {
  type DestinationItem,
  type PartnerItem,
} from '@/components/admin/ContentManager';

export const revalidate = 0;

export default async function ContentCMSPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireAdminSession(locale);

  const t = await getTranslations({ locale, namespace: 'Admin.content' });
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return (
      <div className="p-4 bg-[#FEF8E7] text-[#9A6700] rounded-[10px] text-sm font-medium border border-[#F3D999]">
        {t('dbNotConfigured')}
      </div>
    );
  }

  const [destinationsRes, partnersRes] = await Promise.all([
    supabase
      .from('destinations')
      .select('id, name, description, image_url')
      .order('created_at', { ascending: false }),
    supabase
      .from('partners')
      .select('id, name, logo_url, website_url')
      .order('created_at', { ascending: false }),
  ]);

  return (
    <ContentManager
      initialDestinations={(destinationsRes.data ?? []) as DestinationItem[]}
      initialPartners={(partnersRes.data ?? []) as PartnerItem[]}
    />
  );
}
