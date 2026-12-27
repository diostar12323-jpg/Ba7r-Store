import type { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#06182C] text-[#9BB7D6]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('market')}
            className="font-display text-xl font-extrabold tracking-tight text-white cursor-pointer"
          >
            BA7R
          </button>
          <span className="text-xs text-[#7E9EBF]">سوق حسابات ديسكورد</span>
        </div>

        <div className="flex items-center gap-6 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('market')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            السوق
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sell')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            بيع حساب
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            طلباتي
          </button>
          <button
            type="button"
            onClick={() => onNavigate('trust')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            الضمان
          </button>
        </div>

        <p className="text-xs text-[#7E9EBF] tabular-nums">© 2026 BA7R</p>
      </div>
    </footer>
  );
}
