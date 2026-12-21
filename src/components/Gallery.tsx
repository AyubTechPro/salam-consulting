'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';

type CuratedPhotoKey =
  | 'knuCooperation'
  | 'knuSigning'
  | 'busanSigning'
  | 'tashkentTextile'
  | 'uzswluMeeting'
  | 'koreaProViza';

const CURATED_PHOTOS: readonly {
  id: string;
  key: CuratedPhotoKey;
  src: string;
  imageClassName: string;
}[] = [
  {
    id: '03',
    key: 'knuCooperation',
    src: '/partners/event-03.webp',
    imageClassName: 'object-contain bg-[#F4F4F1]',
  },
  {
    id: '01',
    key: 'knuSigning',
    src: '/partners/event-01.webp',
    imageClassName: 'object-cover object-[50%_75%]',
  },
  {
    id: '12',
    key: 'busanSigning',
    src: '/partners/event-12.webp',
    imageClassName: 'object-cover object-[50%_82%]',
  },
  {
    id: '08',
    key: 'tashkentTextile',
    src: '/partners/event-08.webp',
    imageClassName: 'object-cover object-[50%_80%]',
  },
  {
    id: '09',
    key: 'uzswluMeeting',
    src: '/partners/event-09.webp',
    imageClassName: 'object-cover object-[50%_40%]',
  },
  {
    id: '06',
    key: 'koreaProViza',
    src: '/partners/event-06.webp',
    imageClassName: 'object-cover object-[50%_55%]',
  },
] as const;

export default function Gallery() {
  const t = useTranslations('Gallery');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % CURATED_PHOTOS.length
        );
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + CURATED_PHOTOS.length) % CURATED_PHOTOS.length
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

  const activePhoto = activeIndex !== null ? CURATED_PHOTOS[activeIndex] : null;

  return (
    <section
      id="gallery"
      className="py-16 md:py-24 bg-[#FBFBF9] border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 md:mb-12">
          <h2 className="font-editorial text-[1.75rem] sm:text-[2.25rem] font-semibold leading-[1.2] tracking-[-0.015em] text-[#111827] text-balance">
            {t('title')}
          </h2>
          <p className="mt-3 text-base text-[#4B5563] leading-relaxed">
            {t('subtitle')}
          </p>
        </div>

        {/* Curated 3x2 Editorial Grid with Face-Safe Framing & Accurate Trilingual Captions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {CURATED_PHOTOS.map((photo, index) => {
            const title = t(`items.${photo.key}.title`);
            const location = t(`items.${photo.key}.location`);

            return (
              <figure
                key={photo.id}
                className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-[#E5E5E0] hover:border-[#CFCFC7] transition-colors shadow-[0_1px_2px_rgba(17,24,39,0.03)]"
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`${t('viewPhoto')}: ${title}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F4F1] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0B489A]"
                >
                  <Image
                    src={photo.src}
                    alt={`${title} — ${location}`}
                    fill
                    sizes="(max-width: 640px) 96vw, (max-width: 1024px) 46vw, 31vw"
                    className={`${photo.imageClassName} transition-transform duration-300 group-hover:scale-[1.03]`}
                  />
                  <div className="absolute inset-0 bg-[#0A192F]/0 group-hover:bg-[#0A192F]/18 transition-colors" />
                  <span className="absolute bottom-3 right-3 w-9 h-9 rounded-lg bg-white/95 text-[#111827] border border-[#E5E5E0] flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shadow-sm">
                    <Expand className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>

                <figcaption className="px-4 py-3.5 sm:px-5 sm:py-4 border-t border-[#ECECE7] flex flex-col gap-0.5 bg-white">
                  <p className="text-[14px] sm:text-[15px] font-semibold text-[#111827] leading-snug">
                    {title}
                  </p>
                  <p className="text-xs text-[#6B7280] leading-relaxed">
                    {location}
                  </p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Accessible Lightbox Modal (Full Uncropped View) */}
      {activePhoto !== null && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('viewPhoto')}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-[100] bg-[#0A192F]/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl flex flex-col items-center gap-4"
          >
            <div className="w-full flex items-center justify-between gap-4 text-white">
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-semibold text-white truncate">
                  {t(`items.${activePhoto.key}.title`)}
                </p>
                <p className="text-xs text-white/70 truncate">
                  {t(`items.${activePhoto.key}.location`)}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-xs tabular-nums text-white/75">
                  {t('photoCounter', {
                    current: activeIndex + 1,
                    total: CURATED_PHOTOS.length,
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
            </div>

            <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-[#061121] border border-white/15">
              <Image
                src={activePhoto.src}
                alt={`${t(`items.${activePhoto.key}.title`)} — ${t(`items.${activePhoto.key}.location`)}`}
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
                    (activeIndex - 1 + CURATED_PHOTOS.length) %
                      CURATED_PHOTOS.length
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
                  setActiveIndex((activeIndex + 1) % CURATED_PHOTOS.length)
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
