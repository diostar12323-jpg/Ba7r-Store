import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { LogOut, Bookmark, Package, PlusCircle } from 'lucide-react';
import type { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  authLoading: boolean;
  signingIn?: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'market', label: 'السوق' },
  { id: 'sell', label: 'بيع حساب' },
  { id: 'orders', label: 'طلباتي' },
  { id: 'trust', label: 'الضمان' },
];

export function Header({
  activeView,
  onNavigate,
  user,
  authLoading,
  signingIn = false,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const firstLabel = user?.displayName?.split(' ')[0] || 'حسابي';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE5F0]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('market')}
          className="font-display text-2xl font-extrabold tracking-tight text-[#0A66C2] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A66C2] rounded"
        >
          BA7R
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A66C2] rounded ${
                  isActive
                    ? 'text-[#0A66C2] font-semibold'
                    : 'text-[#4E647E] hover:text-[#0A1F38]'
                }`}
              >
                {item.label}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-18px] left-0 right-0 h-[2px] bg-[#0A66C2]"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="relative shrink-0" ref={menuRef}>
          {user ? (
            <>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="px-4 py-2 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] transition-colors whitespace-nowrap shrink-0 max-w-[160px] truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A66C2]"
              >
                {firstLabel}
              </button>

              {menuOpen ? (
                <div className="absolute left-0 top-12 w-56 bg-white border border-[#DCE5F0] rounded-xl shadow-[0_12px_32px_rgba(6,24,44,0.12)] p-2 z-50">
                  <div className="px-3 py-2.5 border-b border-[#DCE5F0] mb-1">
                    <p className="text-sm font-semibold text-[#0A1F38] truncate">
                      {user.displayName || 'مستخدم BA7R'}
                    </p>
                    <p className="text-xs text-[#647B96] truncate" dir="ltr">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('sell');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#0A1F38] hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4 text-[#0A66C2]" />
                    <span>نشر حساب للبيع</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('orders');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#0A1F38] hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                  >
                    <Package className="w-4 h-4 text-[#0A66C2]" />
                    <span>طلباتي ومبيعاتي</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('saved');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#0A1F38] hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 text-[#0A66C2]" />
                    <span>المحفوظات</span>
                  </button>
                  <div className="my-1 border-t border-[#DCE5F0]" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#B42318] hover:bg-[#FEF3F2] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <button
              type="button"
              disabled={authLoading || signingIn}
              onClick={onSignIn}
              className="px-5 py-2 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A66C2]"
            >
              {authLoading ? 'جاري التحميل' : signingIn ? 'جاري الفتح...' : 'تسجيل الدخول'}
            </button>
          )}
        </div>
      </div>

      {/* Compact single-row mobile navigation (stays well under 15% mobile viewport cap) */}
      <nav
        aria-label="التنقل للجوال"
        className="flex md:hidden items-center justify-around border-t border-[#DCE5F0] bg-white px-2 h-11"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive ? 'text-[#0A66C2] font-semibold' : 'text-[#4E647E]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
