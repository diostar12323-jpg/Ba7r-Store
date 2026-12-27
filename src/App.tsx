import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { Plus, Search, X } from 'lucide-react';
import { AuthErrorModal } from './components/AuthErrorModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ListingCard } from './components/ListingCard';
import { ListingDetailDrawer } from './components/ListingDetailDrawer';
import { OrdersView } from './components/OrdersView';
import { SellView } from './components/SellView';
import { TrustSection } from './components/TrustSection';
import { CATEGORY_LABELS } from './lib/constants';
import {
  auth,
  extractFriendlyErrorMessage,
  getAuthErrorDetails,
  googleProvider,
  type AuthErrorDetails,
} from './lib/firebase';
import {
  createListing,
  createOrder,
  deleteListing,
  ensureUserProfile,
  fetchActiveListings,
  fetchBuyerOrders,
  fetchFavorites,
  fetchSellerListings,
  fetchSellerOrders,
  seedSampleListings,
  setFavorite,
  updateListingDetails,
  updateListingStatus,
  updateOrderStatus,
  type CreateListingInput,
} from './lib/marketplace';
import type { AppView, Listing, ListingCategory, ListingStatus, Order, OrderStatus } from './types';

type SortOption = 'newest' | 'price_asc' | 'price_desc';

interface ToastState {
  id: number;
  message: string;
  tone: 'info' | 'error';
}

function MarketplaceApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('market');
  const [listings, setListings] = useState<Listing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingsError, setListingsError] = useState<string | null>(null);

  const [sellerListings, setSellerListings] = useState<Listing[]>([]);
  const [buyerOrders, setBuyerOrders] = useState<Order[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ListingCategory>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorDetails | null>(null);
  const signInLockRef = useRef(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3600);
  }, []);

  const loadPublicListings = useCallback(async () => {
    setListingsLoading(true);
    setListingsError(null);
    try {
      const items = await fetchActiveListings();
      setListings(items);
    } catch (error) {
      setListingsError(extractFriendlyErrorMessage(error));
    } finally {
      setListingsLoading(false);
    }
  }, []);

  const loadUserWorkspace = useCallback(async (uid: string) => {
    setOrdersLoading(true);
    try {
      const [myListings, buying, selling, favs] = await Promise.all([
        fetchSellerListings(uid),
        fetchBuyerOrders(uid),
        fetchSellerOrders(uid),
        fetchFavorites(uid),
      ]);
      setSellerListings(myListings);
      setBuyerOrders(buying);
      setSellerOrders(selling);
      setSavedIds(favs);
    } catch (error) {
      showToast(extractFriendlyErrorMessage(error), 'error');
    } finally {
      setOrdersLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadPublicListings();
  }, [loadPublicListings]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          await ensureUserProfile(nextUser);
        } catch (error) {
          console.error(error);
        }
        await loadUserWorkspace(nextUser.uid);
      } else {
        setSellerListings([]);
        setBuyerOrders([]);
        setSellerOrders([]);
        setSavedIds([]);
      }
    });
    return unsubscribe;
  }, [loadUserWorkspace]);

  const handleSignIn = async () => {
    if (signInLockRef.current) return;
    signInLockRef.current = true;
    setSigningIn(true);
    setAuthError(null);
    try {
      // Call signInWithPopup immediately inside click activation (no prior await)
      await signInWithPopup(auth, googleProvider);
      showToast('تم تسجيل الدخول بنجاح.');
    } catch (error) {
      const details = getAuthErrorDetails(error);
      console.error('Firebase Auth Sign-In Error:', details.code, error);
      setAuthError(details);
    } finally {
      signInLockRef.current = false;
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setActiveView('market');
      setEditingListing(null);
      showToast('تم تسجيل الخروج.');
    } catch (error) {
      showToast(extractFriendlyErrorMessage(error), 'error');
    }
  };

  const handleNavigate = (view: AppView) => {
    if (view === 'trust') {
      setActiveView('market');
      window.setTimeout(() => {
        document.getElementById('trust-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    setActiveView(view);
    if (view !== 'sell') {
      setEditingListing(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSave = async (listingId: string) => {
    if (!user) {
      showToast('سجّل دخولك أولاً لحفظ الإعلانات.');
      return;
    }
    const willSave = !savedIds.includes(listingId);
    setSavedIds((prev) => (willSave ? [...prev, listingId] : prev.filter((id) => id !== listingId)));
    try {
      await setFavorite(user.uid, listingId, willSave);
      showToast(willSave ? 'تم حفظ الإعلان في المحفوظات.' : 'تمت الإزالة من المحفوظات.');
    } catch (error) {
      setSavedIds((prev) => (willSave ? prev.filter((id) => id !== listingId) : [...prev, listingId]));
      showToast(extractFriendlyErrorMessage(error), 'error');
    }
  };

  const handleSaveListing = async (input: CreateListingInput, editId?: string) => {
    if (!user) return;
    if (editId) {
      await updateListingDetails(editId, user, input);
      showToast('تم تحديث الإعلان بنجاح.');
      setEditingListing(null);
    } else {
      await createListing(user, input);
      showToast('تم نشر إعلانك في السوق.');
    }
    await Promise.all([loadPublicListings(), loadUserWorkspace(user.uid)]);
  };

  const handleChangeListingStatus = async (listingId: string, status: ListingStatus) => {
    if (!user) return;
    try {
      await updateListingStatus(listingId, status);
      showToast('تم تحديث حالة الإعلان.');
      await Promise.all([loadPublicListings(), loadUserWorkspace(user.uid)]);
    } catch (error) {
      showToast(extractFriendlyErrorMessage(error), 'error');
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    if (!user) return;
    try {
      await deleteListing(listingId);
      showToast('تم حذف الإعلان.');
      await Promise.all([loadPublicListings(), loadUserWorkspace(user.uid)]);
    } catch (error) {
      showToast(extractFriendlyErrorMessage(error), 'error');
    }
  };

  const handleSubmitOrder = async (listing: Listing, buyerDiscord: string, note: string) => {
    if (!user) {
      throw new Error('يرجى تسجيل الدخول أولاً.');
    }
    await createOrder(user, listing, buyerDiscord, note);
    showToast('تم إرسال طلب الشراء إلى البائع.');
    await loadUserWorkspace(user.uid);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!user) return;
    try {
      await updateOrderStatus(orderId, status);
      showToast('تم تحديث حالة الطلب.');
      await loadUserWorkspace(user.uid);
    } catch (error) {
      showToast(extractFriendlyErrorMessage(error), 'error');
    }
  };

  const handleSeedSamples = async () => {
    if (!user) {
      await handleSignIn();
      return;
    }
    setSeeding(true);
    try {
      await seedSampleListings(user);
      showToast('تمت إضافة 6 عروض تجريبية إلى السوق.');
      await Promise.all([loadPublicListings(), loadUserWorkspace(user.uid)]);
    } catch (error) {
      showToast(extractFriendlyErrorMessage(error), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = listings.filter((item) => {
      if (activeView === 'saved' && !savedIds.includes(item.id)) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.badgesSummary.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q) ||
        String(item.creationYear).includes(q)
      );
    });

    if (sortBy === 'price_asc') {
      return [...base].sort((a, b) => a.priceUsd - b.priceUsd);
    }
    if (sortBy === 'price_desc') {
      return [...base].sort((a, b) => b.priceUsd - a.priceUsd);
    }
    return base;
  }, [listings, activeView, savedIds, selectedCategory, searchQuery, sortBy]);

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#0A1F38]">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        user={user}
        authLoading={!authReady}
        signingIn={signingIn}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
      />

      <main className="flex-1">
        {activeView === 'market' ? (
          <>
            <HeroSection
              activeListingCount={listings.length}
              categoryCount={4}
              onBrowseMarket={() => {
                document.getElementById('market-catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              onSellClick={() => handleNavigate('sell')}
            />

            {/* Featured Marketplace Section */}
            <section id="market-catalog" className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-[#0A1F38] mb-2">
                    الحسابات المتاحة في السوق
                  </h2>
                  <p className="text-sm text-[#4E647E]">
                    اختر القسم أو ابحث بسنة الإنشاء ونوع الشارة للوصول للحساب المناسب.
                  </p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="relative flex-1 md:w-64">
                    <Search className="w-4 h-4 text-[#647B96] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث بالاسم أو السنة..."
                      className="w-full pr-10 pl-3 py-2.5 rounded-lg border border-[#C6D4E5] bg-white text-sm text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/15"
                    />
                  </div>
                  <select
                    aria-label="ترتيب النتائج"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-3.5 py-2.5 rounded-lg border border-[#C6D4E5] bg-white text-sm text-[#0A1F38] focus:outline-none focus:border-[#0A66C2] shrink-0 cursor-pointer"
                  >
                    <option value="newest">الأحدث</option>
                    <option value="price_asc">الأقل سعراً</option>
                    <option value="price_desc">الأعلى سعراً</option>
                  </select>
                </div>
              </div>

              {/* Interactive Category Filter Segmented Control */}
              <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#E8EEF6] rounded-xl mb-9 w-fit max-w-full">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-white text-[#0A1F38] shadow-sm font-semibold'
                      : 'text-[#4E647E] hover:text-[#0A1F38]'
                  }`}
                >
                  الكل
                </button>
                {(Object.keys(CATEGORY_LABELS) as ListingCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-white text-[#0A1F38] shadow-sm font-semibold'
                        : 'text-[#4E647E] hover:text-[#0A1F38]'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              {listingsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="bg-white border border-[#DCE5F0] rounded-xl overflow-hidden animate-pulse"
                    >
                      <div className="aspect-[4/3] bg-[#DCE5F0]" />
                      <div className="p-5 space-y-3">
                        <div className="h-3 w-1/3 bg-[#E6EDF5] rounded" />
                        <div className="h-5 w-4/5 bg-[#DCE5F0] rounded" />
                        <div className="h-4 w-1/2 bg-[#E6EDF5] rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : listingsError ? (
                <div className="bg-white border border-[#DCE5F0] rounded-xl p-10 text-center space-y-4">
                  <p className="text-sm text-[#B42318]">{listingsError}</p>
                  <button
                    type="button"
                    onClick={() => void loadPublicListings()}
                    className="px-5 py-2.5 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] transition-colors cursor-pointer"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : listings.length === 0 ? (
                <div className="bg-white border border-[#DCE5F0] rounded-xl p-12 text-center space-y-5">
                  <h3 className="font-display text-xl font-bold text-[#0A1F38]">
                    لا توجد حسابات معروضة حالياً
                  </h3>
                  <p className="text-sm text-[#4E647E] max-w-md mx-auto leading-relaxed">
                    يمكنك نشر أول حساب للبيع مباشرة، أو إضافة مجموعة عروض تجريبية لاستكشاف شكل السوق وتجربة الطلبات.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleNavigate('sell')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>نشر حساب للبيع</span>
                    </button>
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedSamples()}
                      className="px-5 py-2.5 rounded-lg border border-[#C6D4E5] bg-white text-sm font-semibold text-[#0A1F38] hover:border-[#0A66C2] hover:text-[#0A66C2] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {seeding
                        ? 'جاري إضافة العروض...'
                        : user
                          ? 'إضافة 6 عروض تجريبية'
                          : 'سجّل دخول لإضافة عروض تجريبية'}
                    </button>
                  </div>
                </div>
              ) : filteredListings.length === 0 ? (
                <div className="border-t border-b border-[#DCE5F0] py-14 text-center space-y-3">
                  <p className="text-sm text-[#4E647E]">
                    لا توجد نتائج مطابقة للبحث أو القسم المحدد.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="text-sm font-semibold text-[#0A66C2] hover:underline cursor-pointer"
                  >
                    عرض جميع الحسابات
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filteredListings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isSaved={savedIds.includes(listing.id)}
                      isOwnListing={Boolean(user && user.uid === listing.sellerId)}
                      onSelect={setSelectedListing}
                      onToggleSave={(id) => void handleToggleSave(id)}
                    />
                  ))}
                </div>
              )}
            </section>

            <TrustSection />
          </>
        ) : activeView === 'sell' ? (
          <SellView
            user={user}
            sellerListings={sellerListings}
            editingListing={editingListing}
            onCancelEdit={() => setEditingListing(null)}
            onSignIn={() => void handleSignIn()}
            signingIn={signingIn}
            onSaveListing={handleSaveListing}
            onChangeStatus={handleChangeListingStatus}
            onDeleteListing={handleDeleteListing}
            onEditClick={(item) => {
              setEditingListing(item);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : activeView === 'orders' ? (
          <OrdersView
            user={user}
            buyerOrders={buyerOrders}
            sellerOrders={sellerOrders}
            loading={ordersLoading}
            signingIn={signingIn}
            onSignIn={() => void handleSignIn()}
            onUpdateStatus={handleUpdateOrderStatus}
          />
        ) : (
          <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#0A1F38] mb-2">المحفوظات</h1>
                <p className="text-sm text-[#4E647E]">الحسابات التي حفظتها للرجوع إليها ومقارنتها لاحقاً.</p>
              </div>
              <button
                type="button"
                onClick={() => handleNavigate('market')}
                className="text-sm font-semibold text-[#0A66C2] hover:underline cursor-pointer"
              >
                العودة للسوق
              </button>
            </div>

            {!user ? (
              <div className="bg-white border border-[#DCE5F0] rounded-xl p-12 text-center space-y-4">
                <p className="text-sm text-[#4E647E]">سجّل دخولك لعرض قائمة الإعلانات المحفوظة.</p>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleSignIn()}
                  className="px-5 py-2.5 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] disabled:opacity-60 cursor-pointer"
                >
                  {signingIn ? 'جاري الفتح...' : 'تسجيل الدخول'}
                </button>
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="border-t border-b border-[#DCE5F0] py-16 text-center text-sm text-[#647B96]">
                لا توجد إعلانات محفوظة حالياً.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    isSaved={true}
                    isOwnListing={user.uid === listing.sellerId}
                    onSelect={setSelectedListing}
                    onToggleSave={(id) => void handleToggleSave(id)}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <ListingDetailDrawer
        listing={selectedListing}
        user={user}
        isSaved={selectedListing ? savedIds.includes(selectedListing.id) : false}
        onClose={() => setSelectedListing(null)}
        onSignIn={() => void handleSignIn()}
        signingIn={signingIn}
        onToggleSave={(id) => void handleToggleSave(id)}
        onSubmitOrder={handleSubmitOrder}
        onEditListing={(item) => {
          setEditingListing(item);
          setActiveView('sell');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <AuthErrorModal
        details={authError}
        signingIn={signingIn}
        onClose={() => setAuthError(null)}
        onRetry={() => void handleSignIn()}
      />

      {toast ? (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-[0_12px_28px_rgba(6,24,44,0.2)] text-sm font-medium max-w-sm ${
            toast.tone === 'error'
              ? 'bg-[#B42318] text-white'
              : 'bg-[#06182C] text-white'
          }`}
        >
          <span className="leading-snug">{toast.message}</span>
          <button
            type="button"
            aria-label="إغلاق التنبيه"
            onClick={() => setToast(null)}
            className="text-white/75 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MarketplaceApp />
    </ErrorBoundary>
  );
}
