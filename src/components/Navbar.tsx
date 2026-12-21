'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname, useRouter, Link, routing } from '@/i18n/routing';
import {
  ChevronDown,
  Globe,
  Menu,
  X,
  Check,
  ArrowUpRight,
  Snowflake,
} from 'lucide-react';
import Image from 'next/image';
import { isWinterEditionActive } from '@/lib/winter';

const LANGUAGES = [
  { code: 'tg', short: 'TG', native: 'Тоҷикӣ' },
  { code: 'ru', short: 'RU', native: 'Русский' },
  { code: 'en', short: 'EN', native: 'English' },
] as const;

const WINTER_BANNER_STORAGE_KEY = 'salam:winter-2027-banner-dismissed';
const EMPTY_SUBSCRIBE = () => () => {};

function getBannerDismissedSnapshot(): boolean {
  try {
    return window.sessionStorage.getItem(WINTER_BANNER_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function EditorialSantaHat() {
  return (
    <svg
      viewBox="0 0 40 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="pointer-events-none select-none absolute -top-[9px] -left-[5px] sm:-top-[10px] sm:-left-[6px] w-[22px] h-[17px] sm:w-[27px] sm:h-[20px] -rotate-[14deg] drop-shadow-[0_1px_1px_rgba(10,25,47,0.18)]"
    >
      {/* Tail & crown */}
      <path
        d="M7 20C9 10.5 17 5 26 7.5C30 8.6 33 11.5 34.5 14.5C30.8 14.2 28.2 14.5 26.2 16C25.2 13.8 22.8 12.6 19.8 13C16.2 13.5 13.5 16.5 12.5 20H7Z"
        fill="#B91C1C"
      />
      <path
        d="M7 20C9.5 10.8 17.2 5.4 25.5 7.4C22.2 8.2 17.2 11.5 15.2 19.5H7V20Z"
        fill="#DC2626"
      />
      {/* Crisp white fur trim */}
      <rect
        x="4.5"
        y="18.2"
        width="23.5"
        height="5.6"
        rx="2.8"
        fill="#FFFFFF"
        stroke="#E5E5E0"
        strokeWidth="1"
      />
      {/* Minimalist pom-pom */}
      <circle
        cx="35"
        cy="14.8"
        r="3.1"
        fill="#FFFFFF"
        stroke="#E5E5E0"
        strokeWidth="0.9"
      />
    </svg>
  );
}

export default function Navbar() {
  const t = useTranslations('Navbar');
  const tCommon = useTranslations('Common');
  const tFooter = useTranslations('Footer');
  const tWinter = useTranslations('Winter');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [dismissedOverride, setDismissedOverride] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  const isBannerStoredDismissed = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    getBannerDismissedSnapshot,
    () => false
  );

  const isWinter = isClient && isWinterEditionActive();
  const isBannerDismissed = dismissedOverride || isBannerStoredDismissed;

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(event.target as Node)
      ) {
        setIsLangOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsLangOpen(false);
        setIsMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  if (pathname.includes('/admin')) {
    return null;
  }

  const currentLang =
    LANGUAGES.find((l) => l.code === locale) ??
    LANGUAGES.find((l) => l.code === routing.defaultLocale) ??
    LANGUAGES[0];

  const changeLanguage = (nextLocale: string) => {
    setIsLangOpen(false);
    setIsMobileOpen(false);
    if (nextLocale !== locale) {
      router.replace(pathname, { locale: nextLocale });
    }
  };

  const dismissBanner = () => {
    setDismissedOverride(true);
    try {
      window.sessionStorage.setItem(WINTER_BANNER_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const navLinks = [
    { name: t('home'), href: '/' as const, isActive: pathname === '/' },
    {
      name: t('destinations'),
      href: '/study-abroad' as const,
      isActive: pathname.startsWith('/study-abroad'),
    },
    {
      name: t('contact'),
      href: '/contact' as const,
      isActive: pathname.startsWith('/contact'),
    },
  ];

  const showWinterBanner = isWinter && !isBannerDismissed;

  return (
    <>
      <header className="sticky top-0 left-0 right-0 z-50 bg-[#FBFBF9]/95 backdrop-blur-md border-b border-[#E5E5E0] print:hidden">
        {showWinterBanner ? (
          <div className="bg-[#0A192F] text-white border-b border-white/10">
            <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 min-h-[38px] py-1.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0 text-xs sm:text-[13px] leading-snug">
                <Snowflake
                  className="w-3.5 h-3.5 text-[#E5B95C] shrink-0"
                  aria-hidden="true"
                />
                <p className="truncate text-white/90">
                  <span className="font-semibold text-[#F3D999]">
                    {tWinter('bannerGreeting')}
                  </span>
                  <span className="mx-1.5 text-white/35" aria-hidden="true">
                    ·
                  </span>
                  <span>{tWinter('bannerMessage')}</span>
                </p>
                <Link
                  href="/partners-brief"
                  className="hidden sm:inline-flex items-center gap-1 shrink-0 font-semibold text-[#F3D999] hover:text-white underline underline-offset-4 decoration-[#E5B95C]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                >
                  <span>{tWinter('bannerCta')}</span>
                </Link>
              </div>

              <button
                type="button"
                onClick={dismissBanner}
                aria-label={tWinter('dismissBanner')}
                className="shrink-0 w-7 h-7 flex items-center justify-center rounded-md text-white/65 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        <nav
          aria-label={tCommon('navLabel')}
          className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-3"
        >
          {/* Left: Brand Logo (with tasteful Winter 2027 editorial Santa hat) */}
          <Link
            href="/"
            className="shrink-0 flex items-center min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2 rounded-md"
            translate="no"
          >
            <span className="relative inline-flex items-center">
              {isWinter ? <EditorialSantaHat /> : null}
              <Image
                src="/logo/salamconsulting-logo-original.svg"
                alt="Salam Consulting"
                width={196}
                height={48}
                priority
                className="h-7 sm:h-10 md:h-11 w-auto"
              />
            </span>
          </Link>

          {/* Center: Clean 3-Link Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={link.isActive ? 'page' : undefined}
                className={`px-4 py-2 text-[15px] font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                  link.isActive
                    ? 'text-[#0B489A] bg-[#EEF4FC]'
                    : 'text-[#4B5563] hover:text-[#111827] hover:bg-[#F4F4F1]'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right: Desktop Language Switcher & Consultation CTA */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={() => setIsLangOpen((prev) => !prev)}
                aria-expanded={isLangOpen}
                aria-haspopup="listbox"
                aria-label={tCommon('selectLanguage')}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E5E5E0] bg-white text-[#111827] hover:border-[#CFCFC7] hover:bg-[#F4F4F1] transition-colors text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
              >
                <Globe className="w-4 h-4 text-[#0B489A]" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold">
                  {currentLang.short}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#6B7280] transition-transform duration-150 ${
                    isLangOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isLangOpen ? (
                <div
                  role="listbox"
                  aria-label={tCommon('selectLanguage')}
                  className="absolute right-0 mt-2 w-44 bg-white border border-[#E5E5E0] rounded-xl shadow-[0_12px_32px_-8px_rgba(10,25,47,0.14)] p-1.5 z-50"
                >
                  {LANGUAGES.map((lang) => {
                    const active = lang.code === currentLang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => changeLanguage(lang.code)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                          active
                            ? 'bg-[#EEF4FC] text-[#0B489A] font-semibold'
                            : 'text-[#4B5563] hover:bg-[#F4F4F1] hover:text-[#111827]'
                        }`}
                      >
                        <span>{lang.native}</span>
                        <span className="flex items-center gap-1.5 font-mono text-xs">
                          {lang.short}
                          {active ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <Link
              href="/contact"
              className="px-4 py-2 rounded-lg bg-[#0B489A] text-white text-sm font-semibold hover:bg-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
            >
              {t('bookConsultation')}
            </Link>
          </div>

          {/* Mobile Controls: Effortless 1-Tap TG/RU/EN Switcher + Drawer Toggle (>= 44x44px tap targets) */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <div
              role="group"
              aria-label={tCommon('selectLanguage')}
              className="flex items-center bg-[#F4F4F1] border border-[#E5E5E0] rounded-lg p-0.5"
            >
              {LANGUAGES.map((lang) => {
                const active = lang.code === currentLang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => changeLanguage(lang.code)}
                    aria-pressed={active}
                    className={`min-w-[44px] min-h-[44px] flex items-center justify-center text-xs font-mono font-semibold rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                      active
                        ? 'bg-white text-[#0B489A] shadow-[0_1px_2px_rgba(17,24,39,0.08)]'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {lang.short}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsMobileOpen((prev) => !prev)}
              aria-expanded={isMobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                isMobileOpen ? tCommon('closeMenu') : tCommon('openMenu')
              }
              className="w-11 h-11 flex items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[#111827] hover:bg-[#F4F4F1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
            >
              {isMobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Navigation Slide-Over Drawer */}
      {isMobileOpen ? (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={t('menuLabel')}
          className="md:hidden fixed inset-0 z-50 flex justify-end"
        >
          <button
            type="button"
            aria-label={tCommon('closeMenu')}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-[#0A192F]/45 backdrop-blur-[2px]"
          />

          <div className="relative z-10 w-[85vw] max-w-[320px] h-full bg-white border-l border-[#E5E5E0] shadow-[0_24px_64px_-12px_rgba(10,25,47,0.22)] flex flex-col overscroll-contain overflow-y-auto">
            <div className="h-16 px-5 border-b border-[#E5E5E0] flex items-center justify-between">
              <span
                className="font-semibold text-sm text-[#111827]"
                translate="no"
              >
                Salam Consulting
              </span>
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                aria-label={tCommon('closeMenu')}
                className="w-11 h-11 flex items-center justify-center rounded-lg border border-[#E5E5E0] text-[#4B5563] hover:text-[#111827] hover:bg-[#F4F4F1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 flex-1 flex flex-col gap-6">
              <div className="flex flex-col gap-1.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileOpen(false)}
                    aria-current={link.isActive ? 'page' : undefined}
                    className={`px-3.5 py-3 rounded-lg text-base font-medium transition-colors ${
                      link.isActive
                        ? 'bg-[#EEF4FC] text-[#0B489A] font-semibold'
                        : 'text-[#111827] hover:bg-[#F4F4F1]'
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>

              <div className="border-t border-[#E5E5E0] pt-5">
                <p className="text-xs font-semibold text-[#6B7280] mb-3">
                  {t('languageLabel')}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {LANGUAGES.map((lang) => {
                    const active = lang.code === currentLang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => changeLanguage(lang.code)}
                        aria-pressed={active}
                        className={`py-2.5 px-2 rounded-lg border text-center transition-colors ${
                          active
                            ? 'bg-[#EEF4FC] border-[#0B489A] text-[#0B489A] font-semibold'
                            : 'bg-[#FBFBF9] border-[#E5E5E0] text-[#4B5563] hover:text-[#111827]'
                        }`}
                      >
                        <span className="block font-mono text-xs font-semibold">
                          {lang.short}
                        </span>
                        <span className="block text-[11px] mt-0.5 truncate">
                          {lang.native}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#E5E5E0] pt-5 flex flex-col gap-3 mt-auto">
                <Link
                  href="/contact"
                  onClick={() => setIsMobileOpen(false)}
                  className="w-full py-3 px-4 rounded-lg bg-[#0B489A] text-white text-center text-sm font-semibold hover:bg-[#083675] transition-colors"
                >
                  {t('bookConsultation')}
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="https://wa.me/992940076006"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E5E5E0] text-xs font-medium text-[#111827] hover:bg-[#F4F4F1] transition-colors"
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[#6B7280]"
                      aria-hidden="true"
                    />
                  </a>
                  <a
                    href="https://t.me/salamconsultingedu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E5E5E0] text-xs font-medium text-[#111827] hover:bg-[#F4F4F1] transition-colors"
                  >
                    <span>Telegram</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[#6B7280]"
                      aria-hidden="true"
                    />
                  </a>
                </div>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  {tFooter('address')}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
