'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { MapPin, Mail, Send, MessageCircle } from 'lucide-react';
import { Link, usePathname } from '@/i18n/routing';

export default function Footer() {
  const tNav = useTranslations('Navbar');
  const tFooter = useTranslations('Footer');
  const pathname = usePathname();

  if (pathname.includes('/admin')) {
    return null;
  }

  return (
    <footer className="bg-[#F4F4F1] border-t border-[#E5E5E0] text-[#111827]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        {/* Strict 3-column grid matching actual content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14 pb-12 border-b border-[#E5E5E0]">
          {/* Column 1: Institutional Brand */}
          <div className="min-w-0">
            <Link href="/" className="inline-block mb-5" translate="no">
              <Image
                src="/logo/salamconsulting-logo-original.svg"
                alt="Salam Consulting"
                width={200}
                height={50}
                className="h-10 w-auto"
              />
            </Link>
            <p className="text-[#4B5563] text-[15px] leading-relaxed max-w-sm">
              {tFooter('empowering')}
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#111827] mb-5">
              {tFooter('quickLinks')}
            </h2>
            <ul className="space-y-3.5 text-[15px]">
              <li>
                <Link
                  href="/"
                  className="text-[#4B5563] hover:text-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
                >
                  {tNav('home')}
                </Link>
              </li>
              <li>
                <Link
                  href="/study-abroad"
                  className="text-[#4B5563] hover:text-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
                >
                  {tNav('destinations')}
                </Link>
              </li>
              <li>
                <Link
                  href="/#pathfinder"
                  className="text-[#4B5563] hover:text-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
                >
                  {tFooter('pathfinderLink')}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-[#4B5563] hover:text-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
                >
                  {tNav('contact')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Direct Channels & Office */}
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#111827] mb-5">
              {tFooter('directChannels')}
            </h2>
            <ul className="space-y-3.5 text-[15px]">
              <li>
                <a
                  href="https://maps.google.com/maps?q=Rudaki+Avenue+53,+Dushanbe+734001,+Tajikistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-[#4B5563] hover:text-[#0B489A] transition-colors"
                >
                  <MapPin
                    className="w-4 h-4 text-[#0B489A] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>{tFooter('address')}</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@salamconsultingedu.com"
                  className="flex items-center gap-3 text-[#4B5563] hover:text-[#0B489A] transition-colors break-all"
                >
                  <Mail
                    className="w-4 h-4 text-[#0B489A] shrink-0"
                    aria-hidden="true"
                  />
                  <span>info@salamconsultingedu.com</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/992940076006"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[#4B5563] hover:text-[#047857] transition-colors"
                >
                  <MessageCircle
                    className="w-4 h-4 text-[#047857] shrink-0"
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
                  className="flex items-center gap-3 text-[#4B5563] hover:text-[#0B489A] transition-colors"
                >
                  <Send
                    className="w-4 h-4 text-[#0B489A] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{tFooter('telegramSupport')}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Social Bar */}
        <div className="pt-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#6B7280] tabular-nums">
            © {new Date().getFullYear()} <span translate="no">Salam Consulting</span>.{' '}
            {tFooter('allRightsReserved')}
          </p>

          <div className="flex items-center gap-2.5">
            <a
              href="https://www.instagram.com/salamconsultingedu?igsh=MWl0ZGk4Zm94NmhpNw=="
              target="_blank"
              rel="noopener noreferrer"
              aria-label={tFooter('instagramLabel')}
              className="w-10 h-10 rounded-lg bg-white border border-[#E5E5E0] flex items-center justify-center text-[#4B5563] hover:text-[#0B489A] hover:border-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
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
              className="w-10 h-10 rounded-lg bg-white border border-[#E5E5E0] flex items-center justify-center text-[#4B5563] hover:text-[#0B489A] hover:border-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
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
              className="w-10 h-10 rounded-lg bg-white border border-[#E5E5E0] flex items-center justify-center text-[#4B5563] hover:text-[#0B489A] hover:border-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
