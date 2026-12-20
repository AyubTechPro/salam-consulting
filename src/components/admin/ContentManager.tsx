'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Plus,
  Map,
  Building2,
  X,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  isConfiguredImageUrl,
  isSafeHttpUrl,
  resolveAssetUrl,
} from '@/lib/url';

export interface DestinationItem {
  id: string;
  name: string;
  description?: string | null;
  image_url?: string | null;
}

export interface PartnerItem {
  id: string;
  name: string;
  logo_url?: string | null;
  website_url?: string | null;
}

interface ContentManagerProps {
  initialDestinations: DestinationItem[];
  initialPartners: PartnerItem[];
}

function getImageUrlValidation(
  value: string,
  messages: {
    invalid: string;
    unconfigured: string;
    valid: string;
  }
): { status: 'empty' | 'valid' | 'warn' | 'error'; message?: string } {
  const trimmed = value.trim();
  if (!trimmed) return { status: 'empty' };
  if (!isSafeHttpUrl(trimmed, { allowRelative: true })) {
    return { status: 'error', message: messages.invalid };
  }
  if (!isConfiguredImageUrl(trimmed)) {
    return { status: 'warn', message: messages.unconfigured };
  }
  return { status: 'valid', message: messages.valid };
}

export default function ContentManager({
  initialDestinations,
  initialPartners,
}: ContentManagerProps) {
  const t = useTranslations('Admin.content');
  const [activeTab, setActiveTab] = useState<'destinations' | 'partners'>(
    'destinations'
  );
  const [destinations, setDestinations] =
    useState<DestinationItem[]>(initialDestinations);
  const [partners, setPartners] = useState<PartnerItem[]>(initialPartners);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [isDestModalOpen, setIsDestModalOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [destForm, setDestForm] = useState({
    name: '',
    description: '',
    image_url: '',
  });
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    logo_url: '',
    website_url: '',
  });

  useEffect(() => {
    if (!isDestModalOpen && !isPartnerModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDestModalOpen(false);
        setIsPartnerModalOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isDestModalOpen, isPartnerModalOpen]);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4500);
  };

  const destImgValidation = getImageUrlValidation(destForm.image_url, {
    invalid: t('urlInvalidHttp'),
    unconfigured: t('urlUnconfiguredHost'),
    valid: t('urlValidPreview'),
  });

  const partnerLogoValidation = getImageUrlValidation(partnerForm.logo_url, {
    invalid: t('urlInvalidHttp'),
    unconfigured: t('urlUnconfiguredHost'),
    valid: t('urlValidPreview'),
  });

  const partnerWebsiteInvalid =
    partnerForm.website_url.trim() !== '' &&
    !isSafeHttpUrl(partnerForm.website_url.trim());

  const handleCreateDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (destImgValidation.status === 'error') return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/content/destinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(destForm),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error || t('error'));
      }
      const { destination } = (await res.json()) as {
        destination: DestinationItem;
      };
      setDestinations((prev) => [destination, ...prev]);
      setIsDestModalOpen(false);
      setDestForm({ name: '', description: '', image_url: '' });
      showFeedback('success', t('success'));
    } catch (err: unknown) {
      showFeedback(
        'error',
        err instanceof Error && err.message ? err.message : t('error')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDestination = async (id: string) => {
    try {
      const res = await fetch('/api/admin/content/destinations', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error(t('error'));
      setDestinations((prev) => prev.filter((d) => d.id !== id));
      setConfirmDeleteId(null);
      showFeedback('success', t('success'));
    } catch {
      showFeedback('error', t('error'));
    }
  };

  const handleCreatePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (partnerLogoValidation.status === 'error' || partnerWebsiteInvalid) {
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/content/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partnerForm),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error || t('error'));
      }
      const { partner } = (await res.json()) as { partner: PartnerItem };
      setPartners((prev) => [partner, ...prev]);
      setIsPartnerModalOpen(false);
      setPartnerForm({ name: '', logo_url: '', website_url: '' });
      showFeedback('success', t('success'));
    } catch (err: unknown) {
      showFeedback(
        'error',
        err instanceof Error && err.message ? err.message : t('error')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePartner = async (id: string) => {
    try {
      const res = await fetch('/api/admin/content/partners', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error(t('error'));
      setPartners((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      showFeedback('success', t('success'));
    } catch {
      showFeedback('error', t('error'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-[#E5E5E0] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#111827] tracking-tight">
            {t('title')}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">{t('subtitle')}</p>
        </div>

        <button
          type="button"
          onClick={() =>
            activeTab === 'destinations'
              ? setIsDestModalOpen(true)
              : setIsPartnerModalOpen(true)
          }
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-[6px] bg-[#0B489A] hover:bg-[#083675] text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>
            {activeTab === 'destinations'
              ? t('addDestination')
              : t('addPartner')}
          </span>
        </button>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        className="flex items-center gap-5 border-b border-[#E5E5E0]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'destinations'}
          onClick={() => {
            setActiveTab('destinations');
            setConfirmDeleteId(null);
          }}
          className={`flex items-center gap-2 pb-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${
            activeTab === 'destinations'
              ? 'border-[#0B489A] text-[#0B489A]'
              : 'border-transparent text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <Map className="w-4 h-4" aria-hidden="true" />
          <span>{t('destinations')}</span>
          <span className="font-mono text-xs px-1.5 py-0.5 rounded-[4px] bg-[#F4F4F1] text-[#4B5563] tabular-nums">
            {destinations.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'partners'}
          onClick={() => {
            setActiveTab('partners');
            setConfirmDeleteId(null);
          }}
          className={`flex items-center gap-2 pb-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${
            activeTab === 'partners'
              ? 'border-[#0B489A] text-[#0B489A]'
              : 'border-transparent text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <Building2 className="w-4 h-4" aria-hidden="true" />
          <span>{t('partners')}</span>
          <span className="font-mono text-xs px-1.5 py-0.5 rounded-[4px] bg-[#F4F4F1] text-[#4B5563] tabular-nums">
            {partners.length}
          </span>
        </button>
      </div>

      {/* Inline Feedback Banner */}
      {feedback ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`px-3.5 py-2.5 rounded-[8px] border text-xs font-semibold flex items-center justify-between gap-2 ${
            feedback.type === 'error'
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
              : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-0.5 rounded hover:bg-black/5"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Destinations Tab */}
      {activeTab === 'destinations' ? (
        destinations.length === 0 ? (
          <div className="bg-white rounded-[10px] border border-[#E5E5E0] p-12 text-center flex flex-col items-center justify-center min-h-[260px]">
            <div className="w-11 h-11 bg-[#F4F4F1] rounded-[8px] flex items-center justify-center mb-3 border border-[#E5E5E0]">
              <Map className="w-5 h-5 text-[#6B7280]" aria-hidden="true" />
            </div>
            <h2 className="text-sm font-semibold text-[#111827]">
              {t('noDestinationsTitle')}
            </h2>
            <p className="text-xs text-[#6B7280] max-w-sm mt-1 leading-relaxed">
              {t('noDestinationsDesc')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {destinations.map((dest) => {
              const safeImg = dest.image_url
                ? resolveAssetUrl(dest.image_url, '')
                : '';
              const isConfirming = confirmDeleteId === dest.id;
              return (
                <article
                  key={dest.id}
                  className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden flex flex-col"
                >
                  {safeImg ? (
                    <div className="h-36 bg-[#F4F4F1] relative">
                      <Image
                        src={safeImg}
                        alt={dest.name}
                        fill
                        sizes="(max-width: 768px) 96vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-36 bg-[#F4F4F1] flex items-center justify-center border-b border-[#E5E5E0]">
                      <Map className="w-7 h-7 text-[#9CA3AF]" aria-hidden="true" />
                    </div>
                  )}

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-sm text-[#111827] truncate">
                        {dest.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#4B5563] line-clamp-2 leading-relaxed">
                        {dest.description || t('noDescription')}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#E5E5E0] flex items-center justify-end gap-2">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 rounded-[5px] text-xs font-medium text-[#4B5563] hover:bg-[#F4F4F1]"
                          >
                            {t('cancel')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDestination(dest.id)}
                            className="px-2.5 py-1 rounded-[5px] bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]"
                          >
                            {t('confirmDeleteAction')}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(dest.id)}
                          aria-label={`${t('delete')} ${dest.name}`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-[5px] text-xs font-medium text-[#6B7280] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t('delete')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : /* Partners Tab */
      partners.length === 0 ? (
        <div className="bg-white rounded-[10px] border border-[#E5E5E0] p-12 text-center flex flex-col items-center justify-center min-h-[260px]">
          <div className="w-11 h-11 bg-[#F4F4F1] rounded-[8px] flex items-center justify-center mb-3 border border-[#E5E5E0]">
            <Building2 className="w-5 h-5 text-[#6B7280]" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-semibold text-[#111827]">
            {t('noPartnersTitle')}
          </h2>
          <p className="text-xs text-[#6B7280] max-w-sm mt-1 leading-relaxed">
            {t('noPartnersDesc')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {partners.map((partner) => {
            const safeLogo =
              partner.logo_url && isConfiguredImageUrl(partner.logo_url)
                ? partner.logo_url.trim()
                : '';
            const safeWebsite =
              partner.website_url && isSafeHttpUrl(partner.website_url)
                ? partner.website_url.trim()
                : null;
            const isConfirming = confirmDeleteId === partner.id;

            return (
              <article
                key={partner.id}
                className="bg-white rounded-[10px] border border-[#E5E5E0] p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col items-center text-center">
                  {safeLogo ? (
                    <div className="relative w-24 h-16 mb-3">
                      <Image
                        src={safeLogo}
                        alt={partner.name}
                        fill
                        sizes="96px"
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 bg-[#F4F4F1] rounded-[8px] flex items-center justify-center mb-3 border border-[#E5E5E0]">
                      <Building2
                        className="w-6 h-6 text-[#9CA3AF]"
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  <h3 className="text-sm font-semibold text-[#111827] truncate w-full">
                    {partner.name}
                  </h3>

                  {safeWebsite ? (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#0B489A] hover:underline"
                    >
                      <span>{t('visitWebsite')}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>

                <div className="pt-2.5 border-t border-[#E5E5E0] flex items-center justify-end gap-2">
                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded-[5px] text-xs font-medium text-[#4B5563] hover:bg-[#F4F4F1]"
                      >
                        {t('cancel')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePartner(partner.id)}
                        className="px-2 py-1 rounded-[5px] bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]"
                      >
                        {t('confirmDeleteAction')}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(partner.id)}
                      aria-label={`${t('delete')} ${partner.name}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-[5px] text-xs font-medium text-[#6B7280] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('delete')}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add Destination Modal */}
      {isDestModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('addDestinationModalTitle')}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label={t('cancel')}
            onClick={() => setIsDestModalOpen(false)}
            className="fixed inset-0 bg-[#0A192F]/35 backdrop-blur-[2px]"
          />

          <div className="relative z-10 bg-white w-full max-w-md rounded-[10px] border border-[#E5E5E0] shadow-[0_24px_64px_-12px_rgba(10,25,47,0.22)] overflow-hidden flex flex-col max-h-[90vh] overscroll-contain">
            <div className="px-5 py-3.5 border-b border-[#E5E5E0] flex items-center justify-between bg-[#F4F4F1]">
              <h2 className="text-sm font-semibold text-[#111827]">
                {t('addDestinationModalTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setIsDestModalOpen(false)}
                aria-label={t('cancel')}
                className="p-1 text-[#6B7280] hover:text-[#111827] rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleCreateDestination}
              className="p-5 overflow-y-auto space-y-4"
            >
              <div>
                <label
                  htmlFor="dest-name"
                  className="block text-xs font-semibold text-[#111827] mb-1.5"
                >
                  {t('nameLabel')} *
                </label>
                <input
                  id="dest-name"
                  required
                  value={destForm.name}
                  onChange={(e) =>
                    setDestForm({ ...destForm, name: e.target.value })
                  }
                  placeholder={t('namePlaceholderDest')}
                  className="w-full px-3 py-2 border border-[#CFCFC7] rounded-[6px] text-sm text-[#111827] focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="dest-image-url"
                  className="block text-xs font-semibold text-[#111827] mb-1.5"
                >
                  {t('imageUrlLabel')}
                </label>
                <input
                  id="dest-image-url"
                  value={destForm.image_url}
                  spellCheck={false}
                  onChange={(e) =>
                    setDestForm({ ...destForm, image_url: e.target.value })
                  }
                  placeholder="https://… or /destinations/korea.webp"
                  className="w-full px-3 py-2 border border-[#CFCFC7] rounded-[6px] text-sm font-mono text-[#111827] focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25"
                />
                <p className="mt-1 text-[11px] text-[#6B7280]">
                  {t('imageUrlHint')}
                </p>

                {destImgValidation.status !== 'empty' ? (
                  <p
                    className={`mt-1.5 text-xs font-medium ${
                      destImgValidation.status === 'error'
                        ? 'text-[#B91C1C]'
                        : destImgValidation.status === 'warn'
                          ? 'text-[#9A6700]'
                          : 'text-[#047857]'
                    }`}
                  >
                    {destImgValidation.message}
                  </p>
                ) : null}

                {destImgValidation.status === 'valid' ? (
                  <div className="mt-2.5">
                    <p className="text-[11px] font-medium text-[#6B7280] mb-1">
                      {t('imagePreviewLabel')}
                    </p>
                    <div className="relative h-28 w-full rounded-[8px] overflow-hidden border border-[#E5E5E0] bg-[#F4F4F1]">
                      <Image
                        src={resolveAssetUrl(destForm.image_url, '')}
                        alt={destForm.name || t('imagePreviewLabel')}
                        fill
                        sizes="360px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="dest-desc"
                  className="block text-xs font-semibold text-[#111827] mb-1.5"
                >
                  {t('descriptionLabel')}
                </label>
                <textarea
                  id="dest-desc"
                  rows={3}
                  value={destForm.description}
                  onChange={(e) =>
                    setDestForm({ ...destForm, description: e.target.value })
                  }
                  placeholder={t('descriptionPlaceholder')}
                  className="w-full px-3 py-2 border border-[#CFCFC7] rounded-[6px] text-sm text-[#111827] focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 resize-y"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2.5 border-t border-[#E5E5E0]">
                <button
                  type="button"
                  onClick={() => setIsDestModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#F4F4F1] rounded-[6px]"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={
                    isSubmitting || destImgValidation.status === 'error'
                  }
                  className="px-4 py-2 text-xs font-semibold bg-[#0B489A] hover:bg-[#083675] text-white rounded-[6px] disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? t('saving') : t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Add Partner Modal */}
      {isPartnerModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('addPartnerModalTitle')}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label={t('cancel')}
            onClick={() => setIsPartnerModalOpen(false)}
            className="fixed inset-0 bg-[#0A192F]/35 backdrop-blur-[2px]"
          />

          <div className="relative z-10 bg-white w-full max-w-md rounded-[10px] border border-[#E5E5E0] shadow-[0_24px_64px_-12px_rgba(10,25,47,0.22)] overflow-hidden flex flex-col max-h-[90vh] overscroll-contain">
            <div className="px-5 py-3.5 border-b border-[#E5E5E0] flex items-center justify-between bg-[#F4F4F1]">
              <h2 className="text-sm font-semibold text-[#111827]">
                {t('addPartnerModalTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setIsPartnerModalOpen(false)}
                aria-label={t('cancel')}
                className="p-1 text-[#6B7280] hover:text-[#111827] rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleCreatePartner}
              className="p-5 overflow-y-auto space-y-4"
            >
              <div>
                <label
                  htmlFor="partner-name"
                  className="block text-xs font-semibold text-[#111827] mb-1.5"
                >
                  {t('nameLabel')} *
                </label>
                <input
                  id="partner-name"
                  required
                  value={partnerForm.name}
                  onChange={(e) =>
                    setPartnerForm({ ...partnerForm, name: e.target.value })
                  }
                  placeholder={t('namePlaceholderPartner')}
                  className="w-full px-3 py-2 border border-[#CFCFC7] rounded-[6px] text-sm text-[#111827] focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="partner-logo-url"
                  className="block text-xs font-semibold text-[#111827] mb-1.5"
                >
                  {t('logoUrlLabel')}
                </label>
                <input
                  id="partner-logo-url"
                  value={partnerForm.logo_url}
                  spellCheck={false}
                  onChange={(e) =>
                    setPartnerForm({ ...partnerForm, logo_url: e.target.value })
                  }
                  placeholder="https://… or /partner-logos/partner-01.webp"
                  className="w-full px-3 py-2 border border-[#CFCFC7] rounded-[6px] text-sm font-mono text-[#111827] focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25"
                />
                <p className="mt-1 text-[11px] text-[#6B7280]">
                  {t('imageUrlHint')}
                </p>

                {partnerLogoValidation.status !== 'empty' ? (
                  <p
                    className={`mt-1.5 text-xs font-medium ${
                      partnerLogoValidation.status === 'error'
                        ? 'text-[#B91C1C]'
                        : partnerLogoValidation.status === 'warn'
                          ? 'text-[#9A6700]'
                          : 'text-[#047857]'
                    }`}
                  >
                    {partnerLogoValidation.message}
                  </p>
                ) : null}

                {partnerLogoValidation.status === 'valid' ? (
                  <div className="mt-2.5 flex items-center gap-3 p-2.5 rounded-[8px] border border-[#E5E5E0] bg-[#FBFBF9]">
                    <div className="relative w-16 h-12 shrink-0">
                      <Image
                        src={partnerForm.logo_url.trim()}
                        alt={partnerForm.name || t('imagePreviewLabel')}
                        fill
                        sizes="64px"
                        className="object-contain"
                      />
                    </div>
                    <span className="text-xs text-[#4B5563]">
                      {t('imagePreviewLabel')}
                    </span>
                  </div>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="partner-website-url"
                  className="block text-xs font-semibold text-[#111827] mb-1.5"
                >
                  {t('websiteUrlLabel')}
                </label>
                <input
                  id="partner-website-url"
                  type="url"
                  spellCheck={false}
                  value={partnerForm.website_url}
                  onChange={(e) =>
                    setPartnerForm({
                      ...partnerForm,
                      website_url: e.target.value,
                    })
                  }
                  placeholder="https://university.edu"
                  className="w-full px-3 py-2 border border-[#CFCFC7] rounded-[6px] text-sm font-mono text-[#111827] focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25"
                />
                <p
                  className={`mt-1 text-[11px] ${
                    partnerWebsiteInvalid ? 'text-[#B91C1C] font-medium' : 'text-[#6B7280]'
                  }`}
                >
                  {t('websiteUrlHint')}
                </p>
              </div>

              <div className="pt-3 flex justify-end gap-2.5 border-t border-[#E5E5E0]">
                <button
                  type="button"
                  onClick={() => setIsPartnerModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#F4F4F1] rounded-[6px]"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    partnerLogoValidation.status === 'error' ||
                    partnerWebsiteInvalid
                  }
                  className="px-4 py-2 text-xs font-semibold bg-[#0B489A] hover:bg-[#083675] text-white rounded-[6px] disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? t('saving') : t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
