import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Bookmark, Check, ShieldCheck, X } from 'lucide-react';
import {
  CATEGORY_IMAGES,
  CATEGORY_LABELS,
  EMAIL_STATUS_LABELS,
  LISTING_STATUS_LABELS,
  formatEgpApprox,
  formatUsd,
} from '../lib/constants';
import { FIELD_LIMITS, type Listing } from '../types';
import { SafeImage } from './SafeImage';

interface ListingDetailDrawerProps {
  listing: Listing | null;
  user: User | null;
  isSaved: boolean;
  onClose: () => void;
  onSignIn: () => void;
  signingIn?: boolean;
  onToggleSave: (listingId: string) => void;
  onSubmitOrder: (listing: Listing, buyerDiscord: string, note: string) => Promise<void>;
  onEditListing: (listing: Listing) => void;
}

export function ListingDetailDrawer({
  listing,
  user,
  isSaved,
  onClose,
  onSignIn,
  signingIn = false,
  onToggleSave,
  onSubmitOrder,
  onEditListing,
}: ListingDetailDrawerProps) {
  const [buyerDiscord, setBuyerDiscord] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [orderSent, setOrderSent] = useState(false);

  useEffect(() => {
    setBuyerDiscord('');
    setNote('');
    setFormError(null);
    setOrderSent(false);
  }, [listing?.id]);

  useEffect(() => {
    if (!listing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [listing, onClose]);

  if (!listing) return null;

  const isOwner = Boolean(user && user.uid === listing.sellerId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const handle = buyerDiscord.trim();
    if (handle.length < FIELD_LIMITS.discordHandle.min) {
      setFormError('اكتب يوزر ديسكورد صحيح للتواصل (حرفين على الأقل).');
      return;
    }
    if (handle.length > FIELD_LIMITS.discordHandle.max) {
      setFormError('يوزر ديسكورد طويل جداً.');
      return;
    }
    if (note.trim().length > FIELD_LIMITS.note.max) {
      setFormError('الملاحظة يجب ألا تتجاوز 500 حرف.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitOrder(listing, handle, note.trim());
      setOrderSent(true);
      setBuyerDiscord('');
      setNote('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'تعذر إرسال الطلب حالياً.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={listing.title}>
      <button
        type="button"
        aria-label="إغلاق النافذة"
        onClick={onClose}
        className="absolute inset-0 bg-[#06182C]/55 backdrop-blur-[2px] cursor-pointer"
      />

      <div className="relative w-full max-w-xl bg-white h-full overflow-y-auto shadow-[-12px_0_40px_rgba(6,24,44,0.2)] flex flex-col">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md border-b border-[#DCE5F0] px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-xs text-[#647B96] truncate">
            <span>{CATEGORY_LABELS[listing.category]}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{LISTING_STATUS_LABELS[listing.status]}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(listing.id)}
              aria-label={isSaved ? 'إزالة من المحفوظات' : 'حفظ الإعلان'}
              className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[#0A66C2] bg-[#E6F0FC] text-[#0A66C2]'
                  : 'border-[#DCE5F0] text-[#4E647E] hover:border-[#0A66C2] hover:text-[#0A66C2]'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-10 h-10 rounded-lg border border-[#DCE5F0] text-[#4E647E] hover:text-[#0A1F38] hover:border-[#9AB0C9] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 flex-1 space-y-6">
          {/* Image */}
          <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#0B2442]">
            <SafeImage
              src={CATEGORY_IMAGES[listing.category]}
              alt={listing.title}
              fallbackLabel={CATEGORY_LABELS[listing.category]}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Contiguous Purchase Header */}
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#0A1F38] leading-snug">
              {listing.title}
            </h2>
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-3xl font-semibold text-[#0A66C2] tabular-nums">
                {formatUsd(listing.priceUsd)}
              </span>
              <span className="text-sm text-[#647B96] tabular-nums">
                ≈ {formatEgpApprox(listing.priceUsd)}
              </span>
            </div>
          </div>

          {/* Key Specs Table (clean hairlines, no cards-within-cards) */}
          <dl className="divide-y divide-[#EBF1F7] border-t border-b border-[#DCE5F0] text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#647B96]">البائع</dt>
              <dd className="font-medium text-[#0A1F38] truncate">{listing.sellerName}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#647B96]">سنة إنشاء الحساب</dt>
              <dd className="font-mono font-medium text-[#0A1F38] tabular-nums">
                {listing.creationYear}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#647B96]">حالة الإيميل</dt>
              <dd className="font-medium text-[#0A1F38]">{EMAIL_STATUS_LABELS[listing.emailStatus]}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#647B96]">مدة اشتراك Nitro</dt>
              <dd className="font-mono font-medium text-[#0A1F38] tabular-nums">
                {listing.nitroMonths > 0 ? `${listing.nitroMonths} شهر` : 'غير مشترك'}
              </dd>
            </div>
            <div className="py-3 flex items-start justify-between gap-4">
              <dt className="text-[#647B96] shrink-0">الشارات</dt>
              <dd className="font-medium text-[#0A1F38] text-left" dir="ltr">
                {listing.badgesSummary}
              </dd>
            </div>
          </dl>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold text-[#0A1F38] mb-2">تفاصيل الحساب</h3>
            <p className="text-sm text-[#4E647E] leading-[1.8] whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Safety Note */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F4F7FB] border border-[#DCE5F0]">
            <ShieldCheck className="w-5 h-5 text-[#0A66C2] shrink-0 mt-0.5" />
            <p className="text-xs text-[#4E647E] leading-relaxed">
              لا ترسل أي كلمات مرور أو رموز أمان أو توكن في الملاحظات. يبدأ طلب الشراء بالتنسيق بينك وبين البائع عبر يوزر ديسكورد فقط.
            </p>
          </div>

          {/* Order Action Area */}
          {isOwner ? (
            <div className="pt-2 space-y-3">
              <p className="text-sm text-[#4E647E]">
                هذا الإعلان تابع لحسابك. يمكنك تعديل بياناته أو تغيير حالته من قسم بيع حساب.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditListing(listing);
                }}
                className="w-full py-3 px-5 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] transition-colors cursor-pointer"
              >
                تعديل الإعلان
              </button>
            </div>
          ) : orderSent ? (
            <div className="p-5 rounded-xl bg-[#E6F0FC] border border-[#B8D4F5] text-[#0A1F38] space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#0A66C2]">
                <Check className="w-5 h-5" />
                <span>تم إرسال طلب الشراء بنجاح</span>
              </div>
              <p className="text-sm text-[#2F4B6E] leading-relaxed">
                يمكنك متابعة حالة الطلب من صفحة «طلباتي» حتى يقبل البائع التنسيق.
              </p>
            </div>
          ) : !user ? (
            <div className="pt-2">
              <button
                type="button"
                disabled={signingIn}
                onClick={onSignIn}
                className="w-full py-3 px-5 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {signingIn ? 'جاري فتح نافذة جوجل...' : 'سجّل دخولك لتقديم طلب شراء'}
              </button>
            </div>
          ) : listing.status !== 'active' ? (
            <p className="text-sm font-medium text-[#647B96] pt-2">
              هذا الحساب غير متاح للطلب في الوقت الحالي.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-[#DCE5F0]">
              <h3 className="text-base font-bold text-[#0A1F38]">تقديم طلب شراء</h3>

              <div>
                <label
                  htmlFor="buyer-discord"
                  className="block text-sm font-medium text-[#0A1F38] mb-1.5"
                >
                  يوزر ديسكورد للتواصل
                </label>
                <input
                  id="buyer-discord"
                  type="text"
                  dir="ltr"
                  required
                  maxLength={FIELD_LIMITS.discordHandle.max}
                  value={buyerDiscord}
                  onChange={(e) => setBuyerDiscord(e.target.value)}
                  placeholder="example.user"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] bg-white text-sm text-[#0A1F38] text-left focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="buyer-note"
                  className="block text-sm font-medium text-[#0A1F38] mb-1.5"
                >
                  ملاحظة للبائع (اختياري)
                </label>
                <textarea
                  id="buyer-note"
                  rows={3}
                  maxLength={FIELD_LIMITS.note.max}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="اكتب وقتك المناسب للتواصل أو طريقة الدفع المفضلة..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] bg-white text-sm text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15 resize-none"
                />
              </div>

              {formError ? (
                <p className="text-xs font-medium text-[#B42318]" role="alert">
                  {formError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-5 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'جاري إرسال الطلب...' : `إرسال طلب شراء — ${formatUsd(listing.priceUsd)}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
