'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  LayoutDashboard,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  FileText,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { CommandPalette } from '@/components/admin/CommandPalette';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const ADMIN_LOCALES = [
  { code: 'tg', label: 'TG' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
] as const;

interface SidebarProps {
  navItems: NavItem[];
  pathname: string;
  locale: string;
  workspaceLabel: string;
  publicSiteLabel: string;
  logoutLabel: string;
  onNavigate: () => void;
  onLogout: () => void;
}

function SidebarContent({
  navItems,
  pathname,
  locale,
  workspaceLabel,
  publicSiteLabel,
  logoutLabel,
  onNavigate,
  onLogout,
}: SidebarProps) {
  return (
    <div className="flex flex-col h-full bg-[#F4F4F1] text-[#111827] border-r border-[#E5E5E0]">
      <div className="h-14 px-4 flex items-center gap-2.5 border-b border-[#E5E5E0]">
        <div className="w-7 h-7 rounded-[6px] bg-[#0B489A] text-white flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
        </div>
        <span className="font-semibold tracking-tight text-sm text-[#111827]" translate="no">
          {workspaceLabel}
        </span>
      </div>

      <nav className="flex-1 py-4 px-2.5 flex flex-col gap-1" aria-label={workspaceLabel}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                isActive
                  ? 'bg-[#EEF4FC] text-[#0B489A] font-semibold'
                  : 'text-[#4B5563] hover:text-[#111827] hover:bg-[#ECECE7]'
              }`}
            >
              <item.icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#0B489A]' : 'text-[#6B7280]'
                }`}
                strokeWidth={isActive ? 2 : 1.75}
                aria-hidden="true"
              />
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-2.5 border-t border-[#E5E5E0] space-y-1">
        <Link
          href={`/${locale}`}
          onClick={onNavigate}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] text-sm font-medium text-[#4B5563] hover:bg-[#ECECE7] hover:text-[#111827] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
        >
          <span>{publicSiteLabel}</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-sm font-medium text-[#4B5563] hover:bg-[#FEF2F2] hover:text-[#B91C1C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
        >
          <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{logoutLabel}</span>
        </button>
      </div>
    </div>
  );
}

export default function AdminShell({
  children,
  isDatabaseConfigured = true,
}: {
  children: React.ReactNode;
  isDatabaseConfigured?: boolean;
}) {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const locale = (typeof params?.locale === 'string' ? params.locale : 'en');
  const t = useTranslations('Admin.sidebar');
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMobileOpen]);

  if (pathname.includes('/login')) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push(`/${locale}/admin/login`);
    router.refresh();
  };

  const navItems: NavItem[] = [
    { name: t('dashboard'), href: `/${locale}/admin`, icon: LayoutDashboard },
    { name: t('leads'), href: `/${locale}/admin/leads`, icon: Users },
    { name: t('content'), href: `/${locale}/admin/content`, icon: FileText },
    { name: t('settings'), href: `/${locale}/admin/settings`, icon: Settings },
  ];

  const switchLanguage = (newLocale: string) => {
    if (newLocale === locale) return;
    const suffix = pathname.replace(`/${locale}`, '');
    router.push(`/${newLocale}${suffix}`);
    router.refresh();
  };

  const currentSection =
    navItems.find((item) => item.href === pathname)?.name ?? t('dashboard');

  return (
    <div className="min-h-screen bg-[#FBFBF9] flex font-sans text-[#111827]">
      {/* Desktop Sidebar (248px per DESIGN.md) */}
      <aside className="hidden md:block w-[248px] shrink-0 h-screen sticky top-0 z-20">
        <SidebarContent
          navItems={navItems}
          pathname={pathname}
          locale={locale}
          workspaceLabel={t('workspaceLabel')}
          publicSiteLabel={t('publicSite')}
          logoutLabel={t('logout')}
          onNavigate={() => setIsMobileOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isMobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('workspaceLabel')}
          className="md:hidden fixed inset-0 z-50 flex"
        >
          <button
            type="button"
            aria-label={t('closeMenu')}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-[#0A192F]/35 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-[264px] h-full shadow-[0_24px_64px_-12px_rgba(10,25,47,0.2)] overscroll-contain">
            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              aria-label={t('closeMenu')}
              className="absolute top-1.5 right-1.5 z-20 w-11 h-11 rounded-[6px] flex items-center justify-center text-[#4B5563] hover:bg-[#ECECE7]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <SidebarContent
              navItems={navItems}
              pathname={pathname}
              locale={locale}
              workspaceLabel={t('workspaceLabel')}
              publicSiteLabel={t('publicSite')}
              logoutLabel={t('logout')}
              onNavigate={() => setIsMobileOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Sticky 56px Top Header */}
        <header className="bg-white h-14 border-b border-[#E5E5E0] flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 sticky top-0 z-10">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label={t('openMenu')}
              className="md:hidden w-11 h-11 shrink-0 flex items-center justify-center rounded-[6px] border border-[#E5E5E0] text-[#4B5563] hover:bg-[#F4F4F1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-[#6B7280] min-w-0">
              <span className="hidden sm:inline">{t('adminSection')}</span>
              <ChevronRight
                className="hidden sm:inline w-3.5 h-3.5 text-[#9CA3AF] shrink-0"
                aria-hidden="true"
              />
              <span className="font-semibold text-[#111827] truncate">
                {currentSection}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <CommandPalette isDatabaseConfigured={isDatabaseConfigured} />

            {/* Full Trilingual Locale Switcher: TG / RU / EN */}
            <div
              role="group"
              aria-label={t('languageSwitchLabel')}
              className="flex items-center gap-0.5 bg-[#F4F4F1] p-0.5 rounded-[6px] border border-[#E5E5E0]"
            >
              {ADMIN_LOCALES.map((item) => {
                const active = locale === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => switchLanguage(item.code)}
                    className={`min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:px-2 md:py-1 flex items-center justify-center text-[11px] font-mono font-semibold rounded-[4px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                      active
                        ? 'bg-white text-[#0B489A] shadow-[0_1px_2px_rgba(17,24,39,0.06)]'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto w-full min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
