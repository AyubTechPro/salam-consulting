'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';

const EVENT_PHOTOS = [
  { id: '09', src: '/partners/event-09.webp', objectPosition: 'object-top' },
  { id: '04', src: '/partners/event-04.webp', objectPosition: 'object-center' },
  { id: '08', src: '/partners/event-08.webp', objectPosition: 'object-top' },
  { id: '02', src: '/partners/event-02.webp', objectPosition: 'object-top' },
  { id: '05', src: '/partners/event-05.webp', objectPosition: 'object-center' },
  { id: '03', src: '/partners/event-03.webp', objectPosition: 'object-top' },
  { id: '07', src: '/partners/event-07.webp', objectPosition: 'object-top' },
  { id: '10', src: '/partners/event-10.webp', objectPosition: 'object-top' },
  { id: '11', src: '/partners/event-11.webp', objectPosition: 'object-top' },
  { id: '12', src: '/partners/event-12.webp', objectPosition: 'object-top' },
  { id: '01', src: '/partners/event-01.webp', objectPosition: 'object-center' },
  { id: '06', src: '/partners/event-06.webp', objectPosition: 'object-top' },
] as const;

const INITIAL_VISIBLE = 6;

export default function Gallery() {
  const t = useTranslations('Gallery');
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visiblePhotos = showAll
    ? EVENT_PHOTOS
    : EVENT_PHOTOS.slice(0, INITIAL_VISIBLE);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % EVENT_PHOTOS.length
        );
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + EVENT_PHOTOS.length) % EVENT_PHOTOS.length
        );
      }
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex]);

  const activePhoto = activeIndex !== null ? EVENT_PHOTOS[activeIndex] : null;

  return (
    <section
      id="gallery"
      className="py-16 md:py-28 bg-white border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
          <div className="max-w-2xl">
            <h2 className="font-editorial text-[1.75rem] sm:text-[2.25rem] font-semibold leading-[1.2] tracking-[-0.015em] text-[#111827] text-balance">
              {t('title')}
            </h2>
            <p className="mt-3 text-base text-[#4B5563] leading-relaxed">
              {t('subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="self-start sm:self-auto px-4 py-2.5 rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] text-sm font-semibold text-[#111827] hover:bg-[#F4F4F1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
          >
            {showAll
              ? t('showLess')
              : t('showAll', { count: EVENT_PHOTOS.length })}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {visiblePhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`${t('viewPhoto')} ${index + 1}`}
              className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#F4F4F1] border border-[#E5E5E0] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
            >
              <Image
                src={photo.src}
                alt={t('eventAlt', { number: index + 1 })}
                fill
                sizes="(max-width: 640px) 96vw, (max-width: 1024px) 46vw, 31vw"
                className={`object-cover ${photo.objectPosition} transition-transform duration-300 group-hover:scale-[1.03]`}
              />
              <div className="absolute inset-0 bg-[#0A192F]/0 group-hover:bg-[#0A192F]/20 transition-colors" />
              <span className="absolute bottom-3 right-3 w-9 h-9 rounded-lg bg-white/95 text-[#111827] border border-[#E5E5E0] flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                <Expand className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Accessible Lightbox Modal */}
      {activePhoto !== null && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('viewPhoto')}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-[100] bg-[#0A192F]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl flex flex-col items-center gap-4"
          >
            <div className="w-full flex items-center justify-between text-white">
              <span className="font-mono text-xs tabular-nums text-white/80">
                {t('photoCounter', {
                  current: activeIndex + 1,
                  total: EVENT_PHOTOS.length,
                })}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label={t('closeLightbox')}
                className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-[#0A192F] border border-white/15">
              <Image
                src={activePhoto.src}
                alt={t('eventAlt', { number: activeIndex + 1 })}
                fill
                sizes="95vw"
                className="object-contain"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (activeIndex - 1 + EVENT_PHOTOS.length) %
                      EVENT_PHOTOS.length
                  )
                }
                aria-label={t('prevPhoto')}
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center gap-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t('prevPhoto')}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex + 1) % EVENT_PHOTOS.length)
                }
                aria-label={t('nextPhoto')}
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center gap-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{t('nextPhoto')}</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
