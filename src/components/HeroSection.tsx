import { ArrowLeft } from 'lucide-react';
import { HERO_IMAGE } from '../lib/constants';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  activeListingCount: number;
  categoryCount: number;
  onBrowseMarket: () => void;
  onSellClick: () => void;
}

export function HeroSection({
  activeListingCount,
  categoryCount,
  onBrowseMarket,
  onSellClick,
}: HeroSectionProps) {
  return (
    <section className="bg-[#06182C] text-white">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 pt-12 pb-10 md:pt-16 md:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <p className="text-sm font-medium text-[#7CB8FF] mb-4 tracking-wide">
              منصة BA7R لبيع وشراء حسابات ديسكورد
            </p>
            <h1 className="font-display text-[clamp(2.1rem,3.8vw,3.35rem)] font-extrabold leading-[1.18] text-white mb-5 max-w-xl">
              سوق أزرق هادئ لحسابات ديسكورد النادرة والموثوقة
            </h1>
            <p className="text-base text-[#C4D6EB] leading-[1.7] max-w-lg mb-8">
              تصفح الحسابات القديمة، اليوزرات الثلاثية والرباعية، واشتراكات النيترو المعروضة مباشرة من البائعين مع متابعة واضحة لكل طلب شراء.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBrowseMarket}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#1374E0] text-white text-sm font-semibold hover:bg-[#0A66C2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7CB8FF]"
              >
                <span>تصفح الحسابات</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onSellClick}
                className="px-5 py-3 text-sm font-semibold text-[#D6E6F7] hover:text-white underline underline-offset-8 decoration-[#3A6595] hover:decoration-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                اعرض حسابك للبيع
              </button>
            </div>
          </div>

          {/* Media Column */}
          <div className="lg:col-span-6 relative rounded-xl overflow-hidden min-h-[260px] lg:min-h-[360px] border border-white/10">
            <SafeImage
              src={HERO_IMAGE}
              alt="مشهد معماري بحري أزرق يمثل منصة BA7R"
              fallbackLabel="BA7R Marketplace"
              className="w-full h-full object-cover lg:h-full"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#06182C]/65 via-transparent to-transparent"
            />
          </div>
        </div>

        {/* Full-width 4-column summary strip directly below hero split */}
        <div className="mt-10 pt-7 border-t border-white/12 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="font-mono text-2xl font-semibold text-white tabular-nums">
              {activeListingCount}
            </p>
            <p className="text-xs text-[#9BB7D6] mt-1">إعلان متاح حالياً</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-white tabular-nums">
              {categoryCount}
            </p>
            <p className="text-xs text-[#9BB7D6] mt-1">أقسام متخصصة للحسابات</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-white">بدون كلمات مرور</p>
            <p className="text-xs text-[#9BB7D6] mt-1">لا نطلب بيانات الدخول أبداً</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-white">متابعة مباشرة</p>
            <p className="text-xs text-[#9BB7D6] mt-1">حالة واضحة لكل طلب شراء</p>
          </div>
        </div>
      </div>
    </section>
  );
}
