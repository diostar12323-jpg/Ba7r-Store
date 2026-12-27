import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Pencil, Trash2 } from 'lucide-react';
import {
  CATEGORY_LABELS,
  EMAIL_STATUS_LABELS,
  LISTING_STATUS_LABELS,
  formatUsd,
} from '../lib/constants';
import type { CreateListingInput } from '../lib/marketplace';
import {
  FIELD_LIMITS,
  type EmailStatus,
  type Listing,
  type ListingCategory,
  type ListingStatus,
} from '../types';

interface SellViewProps {
  user: User | null;
  sellerListings: Listing[];
  editingListing: Listing | null;
  onCancelEdit: () => void;
  onSignIn: () => void;
  signingIn?: boolean;
  onSaveListing: (input: CreateListingInput, editId?: string) => Promise<void>;
  onChangeStatus: (listingId: string, status: ListingStatus) => Promise<void>;
  onDeleteListing: (listingId: string) => Promise<void>;
  onEditClick: (listing: Listing) => void;
}

const DEFAULT_FORM = {
  title: '',
  category: 'vintage' as ListingCategory,
  priceUsd: '80',
  creationYear: '2019',
  nitroMonths: '0',
  badgesSummary: 'HypeSquad Balance',
  emailStatus: 'original' as EmailStatus,
  description: '',
};

export function SellView({
  user,
  sellerListings,
  editingListing,
  onCancelEdit,
  onSignIn,
  signingIn = false,
  onSaveListing,
  onChangeStatus,
  onDeleteListing,
  onEditClick,
}: SellViewProps) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (editingListing) {
      setForm({
        title: editingListing.title,
        category: editingListing.category,
        priceUsd: String(editingListing.priceUsd),
        creationYear: String(editingListing.creationYear),
        nitroMonths: String(editingListing.nitroMonths),
        badgesSummary: editingListing.badgesSummary,
        emailStatus: editingListing.emailStatus,
        description: editingListing.description,
      });
      setError(null);
    } else {
      setForm(DEFAULT_FORM);
    }
  }, [editingListing]);

  if (!user) {
    return (
      <section className="max-w-[900px] mx-auto px-5 md:px-8 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0A1F38] mb-3">
          اعرض حساب ديسكورد للبيع على BA7R
        </h1>
        <p className="text-base text-[#4E647E] max-w-md mx-auto mb-8 leading-relaxed">
          سجّل دخولك بحساب جوجل لإضافة إعلاناتك ومتابعة طلبات الشراء من مكان واحد.
        </p>
        <button
          type="button"
          disabled={signingIn}
          onClick={onSignIn}
          className="px-6 py-3 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {signingIn ? 'جاري فتح نافذة جوجل...' : 'تسجيل الدخول بحساب جوجل'}
        </button>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const price = Number(form.priceUsd);
    const year = Number(form.creationYear);
    const nitro = Number(form.nitroMonths);

    if (form.title.trim().length < FIELD_LIMITS.title.min) {
      setError('عنوان الإعلان قصير جداً (4 أحرف على الأقل).');
      return;
    }
    if (!Number.isFinite(price) || price < FIELD_LIMITS.priceUsd.min || price > FIELD_LIMITS.priceUsd.max) {
      setError('أدخل سعراً صحيحاً بين 1 و 50,000 دولار.');
      return;
    }
    if (!Number.isFinite(year) || year < FIELD_LIMITS.creationYear.min || year > FIELD_LIMITS.creationYear.max) {
      setError('سنة الإنشاء يجب أن تكون بين 2015 و 2026.');
      return;
    }
    if (!Number.isFinite(nitro) || nitro < FIELD_LIMITS.nitroMonths.min || nitro > FIELD_LIMITS.nitroMonths.max) {
      setError('مدة النيترو يجب أن تكون بين 0 و 120 شهراً.');
      return;
    }
    if (form.badgesSummary.trim().length < FIELD_LIMITS.badgesSummary.min) {
      setError('أدخل ملخص الشارات أو اكتب بدون شارات.');
      return;
    }
    if (form.description.trim().length < FIELD_LIMITS.description.min) {
      setError('اكتب وصفاً أوضح للحساب (10 أحرف على الأقل).');
      return;
    }

    setSubmitting(true);
    try {
      await onSaveListing(
        {
          title: form.title.trim(),
          category: form.category,
          priceUsd: price,
          creationYear: year,
          nitroMonths: nitro,
          badgesSummary: form.badgesSummary.trim(),
          emailStatus: form.emailStatus,
          description: form.description.trim(),
        },
        editingListing?.id
      );
      setForm(DEFAULT_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ الإعلان حالياً.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-[1000px] mx-auto px-5 md:px-8 py-12 space-y-14">
      {/* Publish / Edit Form */}
      <div>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#0A1F38] mb-2">
              {editingListing ? 'تعديل الإعلان' : 'نشر حساب ديسكورد جديد'}
            </h1>
            <p className="text-sm text-[#4E647E]">
              اكتب مواصفات الحساب بوضوح. يُمنع وضع كلمات المرور أو التوكن داخل الإعلان.
            </p>
          </div>
          {editingListing ? (
            <button
              type="button"
              onClick={onCancelEdit}
              className="text-sm font-medium text-[#4E647E] hover:text-[#0A1F38] underline underline-offset-4 cursor-pointer"
            >
              إلغاء التعديل
            </button>
          ) : null}
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#DCE5F0] rounded-xl p-6 md:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label htmlFor="listing-title" className="block text-sm font-medium text-[#0A1F38] mb-1.5">
                عنوان الإعلان
              </label>
              <input
                id="listing-title"
                type="text"
                required
                maxLength={FIELD_LIMITS.title.max}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="مثال: حساب ديسكورد 2017 نظيف مع شارة مبكرة"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] text-sm text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15"
              />
            </div>

            <div>
              <label htmlFor="listing-category" className="block text-sm font-medium text-[#0A1F38] mb-1.5">
                القسم
              </label>
              <select
                id="listing-category"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as ListingCategory }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] bg-white text-sm text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15"
              >
                {(Object.keys(CATEGORY_LABELS) as ListingCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="listing-price" className="block text-sm font-medium text-[#0A1F38] mb-1.5">
                السعر بالدولار (USD)
              </label>
              <input
                id="listing-price"
                type="number"
                min={FIELD_LIMITS.priceUsd.min}
                max={FIELD_LIMITS.priceUsd.max}
                required
                value={form.priceUsd}
                onChange={(e) => setForm((f) => ({ ...f, priceUsd: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] text-sm font-mono tabular-nums text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15"
              />
            </div>

            <div>
              <label htmlFor="listing-year" className="block text-sm font-medium text-[#0A1F38] mb-1.5">
                سنة إنشاء الحساب
              </label>
              <input
                id="listing-year"
                type="number"
                min={FIELD_LIMITS.creationYear.min}
                max={FIELD_LIMITS.creationYear.max}
                required
                value={form.creationYear}
                onChange={(e) => setForm((f) => ({ ...f, creationYear: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] text-sm font-mono tabular-nums text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15"
              />
            </div>

            <div>
              <label htmlFor="listing-nitro" className="block text-sm font-medium text-[#0A1F38] mb-1.5">
                عدد شهور Nitro
              </label>
              <input
                id="listing-nitro"
                type="number"
                min={FIELD_LIMITS.nitroMonths.min}
                max={FIELD_LIMITS.nitroMonths.max}
                required
                value={form.nitroMonths}
                onChange={(e) => setForm((f) => ({ ...f, nitroMonths: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] text-sm font-mono tabular-nums text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15"
              />
            </div>

            <div>
              <label htmlFor="listing-email" className="block text-sm font-medium text-[#0A1F38] mb-1.5">
                حالة الإيميل
              </label>
              <select
                id="listing-email"
                value={form.emailStatus}
                onChange={(e) => setForm((f) => ({ ...f, emailStatus: e.target.value as EmailStatus }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] bg-white text-sm text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15"
              >
                {(Object.keys(EMAIL_STATUS_LABELS) as EmailStatus[]).map((status) => (
                  <option key={status} value={status}>
                    {EMAIL_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="listing-badges" className="block text-sm font-medium text-[#0A1F38] mb-1.5">
                الشارات الموجودة
              </label>
              <input
                id="listing-badges"
                type="text"
                dir="ltr"
                required
                maxLength={FIELD_LIMITS.badgesSummary.max}
                value={form.badgesSummary}
                onChange={(e) => setForm((f) => ({ ...f, badgesSummary: e.target.value }))}
                placeholder="Early Supporter · HypeSquad Bravery"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] text-sm text-[#0A1F38] text-left focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="listing-desc" className="block text-sm font-medium text-[#0A1F38] mb-1.5">
                وصف الحساب وطريقة التسليم
              </label>
              <textarea
                id="listing-desc"
                rows={4}
                required
                maxLength={FIELD_LIMITS.description.max}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="اشرح حالة الحساب، تاريخ المخالفات، وكيف سيتم نقل الملكية بأمان..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] text-sm text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15 resize-none"
              />
            </div>
          </div>

          {error ? (
            <p className="text-sm font-medium text-[#B42318]" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {editingListing ? (
              <button
                type="button"
                onClick={onCancelEdit}
                className="px-5 py-2.5 rounded-lg border border-[#C6D4E5] text-sm font-medium text-[#4E647E] hover:text-[#0A1F38] transition-colors cursor-pointer"
              >
                إلغاء
              </button>
            ) : null}
            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-2.5 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting
                ? 'جاري الحفظ...'
                : editingListing
                  ? 'حفظ التعديلات'
                  : 'نشر الإعلان الآن'}
            </button>
          </div>
        </form>
      </div>

      {/* Seller Listings Management */}
      <div>
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#0A1F38]">إعلاناتي</h2>
          <span className="text-sm text-[#647B96] tabular-nums">{sellerListings.length} إعلان</span>
        </div>

        {sellerListings.length === 0 ? (
          <div className="border-t border-b border-[#DCE5F0] py-10 text-center text-sm text-[#647B96]">
            لم تنشر أي إعلانات بعد. استخدم النموذج أعلاه لإضافة أول حساب لك.
          </div>
        ) : (
          <div className="divide-y divide-[#DCE5F0] border-t border-b border-[#DCE5F0]">
            {sellerListings.map((item) => (
              <div
                key={item.id}
                className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#647B96] mb-1">
                    <span>{CATEGORY_LABELS[item.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.creationYear}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#0A66C2]">
                      {LISTING_STATUS_LABELS[item.status]}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0A1F38] truncate">
                    {item.title}
                  </h3>
                  <p className="font-mono text-sm font-semibold text-[#0A1F38] tabular-nums mt-1">
                    {formatUsd(item.priceUsd)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label={`حالة إعلان ${item.title}`}
                    value={item.status}
                    onChange={(e) => void onChangeStatus(item.id, e.target.value as ListingStatus)}
                    className="px-3 py-2 rounded-lg border border-[#C6D4E5] bg-white text-xs font-medium text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] cursor-pointer"
                  >
                    <option value="active">متاح للبيع</option>
                    <option value="paused">موقوف مؤقتاً</option>
                    <option value="sold">تم البيع</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => onEditClick(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C6D4E5] text-xs font-medium text-[#0A1F38] hover:border-[#0A66C2] hover:text-[#0A66C2] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>

                  {pendingDeleteId === item.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPendingDeleteId(null);
                          void onDeleteListing(item.id);
                        }}
                        className="px-3 py-2 rounded-lg bg-[#B42318] text-white text-xs font-semibold hover:bg-[#912018] transition-colors cursor-pointer"
                      >
                        تأكيد الحذف
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="px-2.5 py-2 text-xs text-[#4E647E] hover:text-[#0A1F38] cursor-pointer"
                      >
                        تراجع
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#F3D0CE] text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
