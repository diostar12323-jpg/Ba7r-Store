import type { EmailStatus, ListingCategory, ListingStatus, OrderStatus } from '../types';

export const HERO_IMAGE = '/src/assets/images/ba7r_hero_banner_1798342458432.jpg';

export const CATEGORY_IMAGES: Record<ListingCategory, string> = {
  vintage: '/src/assets/images/listing_vintage_account_1798342458165.jpg',
  username: '/src/assets/images/listing_short_username_1798342458732.jpg',
  nitro: '/src/assets/images/listing_nitro_edition_1798342459142.jpg',
  badges: '/src/assets/images/listing_rare_badges_1798342460748.jpg',
};

export const CATEGORY_LABELS: Record<ListingCategory, string> = {
  vintage: 'حسابات قديمة',
  username: 'يوزرات نادرة',
  nitro: 'حسابات نيترو',
  badges: 'شارات مميزة',
};

export const EMAIL_STATUS_LABELS: Record<EmailStatus, string> = {
  original: 'الإيميل الأصلي متاح',
  transferable: 'تحويل إيميل آمن',
  changeable: 'قابل لتغيير الإيميل',
};

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  active: 'متاح للبيع',
  paused: 'موقوف مؤقتاً',
  sold: 'تم البيع',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'قيد المراجعة',
  accepted: 'مقبول — جاري التسليم',
  completed: 'مكتمل',
  cancelled: 'ملغي',
};

export const SAMPLE_LISTINGS_TEMPLATE: Array<{
  title: string;
  category: ListingCategory;
  priceUsd: number;
  creationYear: number;
  nitroMonths: number;
  badgesSummary: string;
  emailStatus: EmailStatus;
  description: string;
}> = [
  {
    title: 'حساب ديسكورد 2016 مع شارة Early Supporter',
    category: 'vintage',
    priceUsd: 240,
    creationYear: 2016,
    nitroMonths: 18,
    badgesSummary: 'Early Supporter · HypeSquad Bravery',
    emailStatus: 'original',
    description:
      'حساب نظيف بالكامل بدون أي مخالفات أو إنذارات سابقة. متاح مع تحويل ملكية الإيميل الأصلي مباشرة أثناء التسليم الآمن.',
  },
  {
    title: 'يوزر ديسكورد ثلاثي مميز جاهز للنقل',
    category: 'username',
    priceUsd: 165,
    creationYear: 2019,
    nitroMonths: 0,
    badgesSummary: 'Active Developer · HypeSquad Balance',
    emailStatus: 'changeable',
    description:
      'يوزر قصير من 3 أحرف إنجليزية سهل الحفظ ومناسب لأصحاب السيرفرات أو صناع المحتوى. الحساب خالي من أي ارتباطات سابقة.',
  },
  {
    title: 'حساب نيترو سنوي مدفوع مع Boost مزدوج',
    category: 'nitro',
    priceUsd: 85,
    creationYear: 2021,
    nitroMonths: 12,
    badgesSummary: 'Nitro 12m · Server Booster',
    emailStatus: 'transferable',
    description:
      'حساب مشترك بباقة Nitro السنوية الكاملة مع استمرار سلسلة الـ Boost لمدة طويلة وتاريخ فواتير واضح ونظيف.',
  },
  {
    title: 'حساب جامع شارات قديمة 2017 نظيف',
    category: 'badges',
    priceUsd: 310,
    creationYear: 2017,
    nitroMonths: 24,
    badgesSummary: 'Early Supporter · Booster 24m · Brilliance',
    emailStatus: 'original',
    description:
      'حساب نادر يجمع بين تاريخ إنشاء قديم وسلسلة اشتراك نيترو متواصلة لعامين كاملين مع شارات أصلية بدون مخالفات.',
  },
  {
    title: 'حساب 2018 بدون مخالفات مع إيميل أصلي',
    category: 'vintage',
    priceUsd: 65,
    creationYear: 2018,
    nitroMonths: 3,
    badgesSummary: 'HypeSquad Bravery · Quest Badge',
    emailStatus: 'original',
    description:
      'مناسب لمن يبحث عن حساب قديم موثوق بسعر مناسب للاستخدام الشخصي أو إدارة المجتمعات. يتم تسليم بيانات النقل بأمان.',
  },
  {
    title: 'يوزر رباعي متناسق مناسب للبراندات',
    category: 'username',
    priceUsd: 110,
    creationYear: 2020,
    nitroMonths: 6,
    badgesSummary: 'Active Developer · Nitro 6m',
    emailStatus: 'changeable',
    description:
      'يوزر من 4 أحرف متناسقة بدون أرقام أو رموز عشوائية. جاهز للتحويل الفوري إلى بريد المشتري عند قبول الطلب.',
  },
];

export const CURRENCY_EGP_RATE = 50;

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}

export function formatEgpApprox(amountUsd: number): string {
  const egp = Math.round(amountUsd * CURRENCY_EGP_RATE);
  return `${egp.toLocaleString('en-US')} ج.م`;
}

export function sanitizeImageUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (trimmed.length > 500) return undefined;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return undefined;
}
