import type { Metadata } from 'next';
import AdminShell from '@/components/admin/AdminShell';
import { isSupabaseAdminConfigured } from '@/lib/supabase';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminShell isDatabaseConfigured={isSupabaseAdminConfigured()}>
      {children}
    </AdminShell>
  );
}
