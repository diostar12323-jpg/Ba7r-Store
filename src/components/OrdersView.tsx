import { useState } from 'react';
import type { User } from 'firebase/auth';
import { ORDER_STATUS_LABELS, formatUsd } from '../lib/constants';
import type { Order, OrderStatus } from '../types';

interface OrdersViewProps {
  user: User | null;
  buyerOrders: Order[];
  sellerOrders: Order[];
  loading: boolean;
  signingIn?: boolean;
  onSignIn: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

const STATUS_TEXT_COLOR: Record<OrderStatus, string> = {
  pending: 'text-[#0A66C2]',
  accepted: 'text-[#067647]',
  completed: 'text-[#0A1F38]',
  cancelled: 'text-[#B42318]',
};

export function OrdersView({
  user,
  buyerOrders,
  sellerOrders,
  loading,
  signingIn = false,
  onSignIn,
  onUpdateStatus,
}: OrdersViewProps) {
  const [tab, setTab] = useState<'buying' | 'selling'>('buying');
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!user) {
    return (
      <section className="max-w-[900px] mx-auto px-5 md:px-8 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0A1F38] mb-3">
          متابعة طلبات الشراء والمبيعات
        </h1>
        <p className="text-base text-[#4E647E] max-w-md mx-auto mb-8 leading-relaxed">
          سجّل دخولك لعرض الطلبات التي أرسلتها أو الطلبات الواردة على إعلاناتك.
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

  const activeList = tab === 'buying' ? buyerOrders : sellerOrders;

  const handleAction = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyId(orderId);
    try {
      await onUpdateStatus(orderId, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="max-w-[1000px] mx-auto px-5 md:px-8 py-12">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0A1F38] mb-2">الطلبات</h1>
          <p className="text-sm text-[#4E647E]">
            إدارة حالة الطلبات بين المشتري والبائع بخطوات واضحة وموثقة.
          </p>
        </div>

        {/* Interactive segmented control */}
        <div className="inline-flex items-center p-1 bg-[#E8EEF6] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setTab('buying')}
            className={`px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
              tab === 'buying'
                ? 'bg-white text-[#0A1F38] shadow-sm font-semibold'
                : 'text-[#4E647E] hover:text-[#0A1F38]'
            }`}
          >
            مشترياتي ({buyerOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('selling')}
            className={`px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
              tab === 'selling'
                ? 'bg-white text-[#0A1F38] shadow-sm font-semibold'
                : 'text-[#4E647E] hover:text-[#0A1F38]'
            }`}
          >
            طلبات البيع ({sellerOrders.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#647B96]">جاري تحميل الطلبات...</div>
      ) : activeList.length === 0 ? (
        <div className="border-t border-b border-[#DCE5F0] py-16 text-center text-sm text-[#647B96]">
          {tab === 'buying'
            ? 'لا توجد طلبات شراء حتى الآن. تصفح السوق وقدّم طلبك الأول.'
            : 'لم يصلك أي طلب شراء على إعلاناتك حتى الآن.'}
        </div>
      ) : (
        <div className="divide-y divide-[#DCE5F0] border-t border-b border-[#DCE5F0]">
          {activeList.map((order) => {
            const isSeller = tab === 'selling';
            const isBusy = busyId === order.id;

            return (
              <div
                key={order.id}
                className="py-6 flex flex-col md:flex-row md:items-start justify-between gap-5"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#647B96]">
                    <span className={`font-semibold ${STATUS_TEXT_COLOR[order.status]}`}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums" dir="ltr">
                      #{order.id.slice(0, 6).toUpperCase()}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {isSeller ? `المشتري: ${order.buyerName}` : `البائع: ${order.sellerName}`}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#0A1F38]">
                    {order.listingTitle}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#4E647E]">
                    <span className="font-mono font-semibold text-[#0A1F38] tabular-nums">
                      {formatUsd(order.listingPriceUsd)}
                    </span>
                    <span>
                      يوزر التواصل:{' '}
                      <strong className="font-mono text-[#0A1F38]" dir="ltr">
                        {order.buyerDiscord}
                      </strong>
                    </span>
                  </div>

                  {order.note ? (
                    <p className="text-sm text-[#4E647E] pt-1 leading-relaxed max-w-2xl">
                      {order.note}
                    </p>
                  ) : null}
                </div>

                {/* Action buttons matching Firestore rules state machine */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {isSeller && order.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleAction(order.id, 'accepted')}
                        className="px-4 py-2 rounded-lg bg-[#0A66C2] text-white text-xs font-semibold hover:bg-[#0D4B8C] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        قبول الطلب
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleAction(order.id, 'cancelled')}
                        className="px-4 py-2 rounded-lg border border-[#F3D0CE] text-[#B42318] text-xs font-semibold hover:bg-[#FEF3F2] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        رفض وإلغاء
                      </button>
                    </>
                  ) : null}

                  {!isSeller && order.status === 'pending' ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleAction(order.id, 'cancelled')}
                      className="px-4 py-2 rounded-lg border border-[#F3D0CE] text-[#B42318] text-xs font-semibold hover:bg-[#FEF3F2] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      إلغاء الطلب
                    </button>
                  ) : null}

                  {order.status === 'accepted' ? (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleAction(order.id, 'completed')}
                        className="px-4 py-2 rounded-lg bg-[#0A66C2] text-white text-xs font-semibold hover:bg-[#0D4B8C] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        تأكيد إتمام التسليم
                      </button>
                      {isSeller ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleAction(order.id, 'cancelled')}
                          className="px-4 py-2 rounded-lg border border-[#F3D0CE] text-[#B42318] text-xs font-semibold hover:bg-[#FEF3F2] disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          إلغاء
                        </button>
                      ) : null}
                    </>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
