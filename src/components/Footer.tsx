'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { MapPin, Mail, Send, MessageCircle, Clock } from 'lucide-react';
import { Link, usePathname } from '@/i18n/routing';
import { useIsWinterClient } from '@/components/WinterOrnaments';

const FOOTER_DESTINATIONS = [
  'korea',
  'turkiye',
  'malaysia',
  'china',
  'azerbaijan',
  'uzbekistan',
] as const;

export default function Footer() {
  const tNav = useTranslations('Navbar');
  const tDest = useTranslations('Destinations');
  const tFooter = useTranslations('Footer');
  const pathname = usePathname();
  const isWinter = useIsWinterClient();

  if (pathname.includes('/admin')) {
    return null;
  }

  return (
    <footer className="relative bg-[#0A192F] border-t border-white/10 text-white print:hidden">
      {isWinter ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E5B95C]/45 to-transparent"
        />
      ) : null}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        {/* 4 Balanced Executive Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Brand & Dushanbe HQ */}
          <div className="lg:col-span-4 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center mb-5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A192F]"
              translate="no"
            >
              <Image
                src="/logo/salamconsulting-logo-original.svg"
                alt="Salam Consulting"
                width={200}
                height={50}
                className="h-9 sm:h-10 w-auto brightness-0 invert"
              />
            </Link>

            <p className="text-[#CBD5E1] text-[14.5px] leading-relaxed max-w-sm">
              {tFooter('empowering')}
            </p>

            <div className="mt-5 pt-4 border-t border-white/10">
              <p className="text-[11px] font-mono font-semibold text-[#F3D999] mb-1.5">
                {tFooter('hqLabel')}
              </p>
              <a
                href="https://maps.google.com/maps?q=Rudaki+Avenue+53,+Dushanbe+734001,+Tajikistan"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-2.5 text-sm text-[#CBD5E1] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
              >
                <MapPin
                  className="w-4 h-4 text-[#E5B95C] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{tFooter('address')}</span>
              </a>
            </div>
          </div>

          {/* Column 2: Study Destinations */}
          <div className="lg:col-span-3 min-w-0">
            <h2 className="text-sm font-semibold text-white mb-5">
              {tFooter('destinationsHeading')}
            </h2>
            <ul className="space-y-3 text-[14.5px]">
              {FOOTER_DESTINATIONS.map((corridor) => (
                <li key={corridor}>
                  <Link
                    href={`/?destination=${corridor}#pathfinder`}
                    className="text-[#CBD5E1] hover:text-[#F3D999] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                  >
                    {tDest(corridor)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Navigation */}
          <div className="lg:col-span-2 min-w-0">
            <h2 className="text-sm font-semibold text-white mb-5">
              {tFooter('quickLinks')}
            </h2>
            <ul className="space-y-3 text-[14.5px]">
              <li>
                <Link
                  href="/"
                  className="text-[#CBD5E1] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                >
                  {tNav('home')}
                </Link>
              </li>
              <li>
                <Link
                  href="/study-abroad"
                  className="text-[#CBD5E1] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                >
                  {tNav('destinations')}
                </Link>
              </li>
              <li>
                <Link
                  href="/partners-brief"
                  className="text-[#CBD5E1] hover:text-[#F3D999] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                >
                  {tFooter('factSheetLink')}
                </Link>
              </li>
              <li>
                <Link
                  href="/#pathfinder"
                  className="text-[#CBD5E1] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                >
                  {tFooter('pathfinderLink')}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-[#CBD5E1] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                >
                  {tNav('contact')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Direct Advisory */}
          <div className="lg:col-span-3 min-w-0">
            <h2 className="text-sm font-semibold text-white mb-5">
              {tFooter('directAdvisoryHeading')}
            </h2>
            <ul className="space-y-3.5 text-[14.5px]">
              <li>
                <a
                  href="https://wa.me/992940076006"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[#CBD5E1] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                >
                  <MessageCircle
                    className="w-4 h-4 text-[#34D399] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{tFooter('whatsappUs')}</span>
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/salamconsultingedu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[#CBD5E1] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                >
                  <Send
                    className="w-4 h-4 text-[#60A5FA] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{tFooter('telegramSupport')}</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@salamconsultingedu.com"
                  className="flex items-center gap-3 text-[#CBD5E1] hover:text-white transition-colors break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C] rounded"
                >
                  <Mail
                    className="w-4 h-4 text-[#E5B95C] shrink-0"
                    aria-hidden="true"
                  />
                  <span>info@salamconsultingedu.com</span>
                </a>
              </li>
              <li className="pt-2 border-t border-white/10 flex items-center gap-3 text-xs text-[#94A3B8] tabular-nums">
                <Clock
                  className="w-4 h-4 text-[#E5B95C] shrink-0"
                  aria-hidden="true"
                />
                <span>{tFooter('hoursLabel')}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Social Bar */}
        <div className="pt-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#94A3B8] tabular-nums">
            © {new Date().getFullYear()}{' '}
            <span translate="no" className="text-white/90 font-medium">
              Salam Consulting
            </span>
            . {tFooter('allRightsReserved')}
          </p>

          <div className="flex items-center gap-2.5">
            <a
              href="https://www.instagram.com/salamconsultingedu?igsh=MWl0ZGk4Zm94NmhpNw=="
              target="_blank"
              rel="noopener noreferrer"
              aria-label={tFooter('instagramLabel')}
              className="w-10 h-10 rounded-lg bg-white/[0.04] border border-white/15 flex items-center justify-center text-[#CBD5E1] hover:text-white hover:border-[#E5B95C]/70 hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>

            <a
              href="https://www.linkedin.com/company/salamconsulting/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={tFooter('linkedinLabel')}
              className="w-10 h-10 rounded-lg bg-white/[0.04] border border-white/15 flex items-center justify-center text-[#CBD5E1] hover:text-white hover:border-[#E5B95C]/70 hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect width="4" height="12" x="2" y="9" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>

            <a
              href="https://t.me/salamconsultingedu"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={tFooter('telegramLabel')}
              className="w-10 h-10 rounded-lg bg-white/[0.04] border border-white/15 flex items-center justify-center text-[#CBD5E1] hover:text-white hover:border-[#E5B95C]/70 hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B95C]"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
