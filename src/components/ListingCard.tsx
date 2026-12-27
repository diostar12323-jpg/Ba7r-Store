import { Bookmark } from 'lucide-react';
import {
  CATEGORY_IMAGES,
  CATEGORY_LABELS,
  EMAIL_STATUS_LABELS,
  formatEgpApprox,
  formatUsd,
} from '../lib/constants';
import type { Listing } from '../types';
import { SafeImage } from './SafeImage';

interface ListingCardProps {
  listing: Listing;
  isSaved: boolean;
  isOwnListing: boolean;
  onSelect: (listing: Listing) => void;
  onToggleSave: (listingId: string) => void;
}

export function ListingCard({
  listing,
  isSaved,
  isOwnListing,
  onSelect,
  onToggleSave,
}: ListingCardProps) {
  const imageSrc = CATEGORY_IMAGES[listing.category];

  return (
    <article className="group bg-white border border-[#DCE5F0] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A8C6E8] hover:shadow-[0_12px_28px_rgba(10,31,56,0.08)]">
      <div className="relative aspect-[4/3] bg-[#0B2442] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(listing)}
          className="block w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1374E0]"
          aria-label={`عرض تفاصيل ${listing.title}`}
        >
          <SafeImage
            src={imageSrc}
            alt={listing.title}
            fallbackLabel={CATEGORY_LABELS[listing.category]}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(listing.id);
          }}
          aria-label={isSaved ? 'إزالة من المحفوظات' : 'حفظ الإعلان'}
          aria-pressed={isSaved}
          className={`absolute top-3 left-3 w-10 h-10 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
            isSaved
              ? 'bg-[#0A66C2] text-white'
              : 'bg-[#06182C]/75 text-white hover:bg-[#0A66C2]'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata (zero pills) */}
        <div className="flex items-center gap-2 text-xs text-[#647B96] mb-2 truncate">
          <span>{CATEGORY_LABELS[listing.category]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{listing.creationYear}</span>
          {listing.nitroMonths > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Nitro {listing.nitroMonths}m</span>
            </>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onSelect(listing)}
          className="text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A66C2] rounded"
        >
          <h3 className="font-display text-[17px] font-bold text-[#0A1F38] leading-snug mb-2 line-clamp-2 group-hover:text-[#0A66C2] transition-colors">
            {listing.title}
          </h3>
        </button>

        <p className="text-xs text-[#4E647E] truncate mb-4">
          {EMAIL_STATUS_LABELS[listing.emailStatus]}
          <span aria-hidden="true" className="mx-1.5 text-[#9AB0C9]">·</span>
          <span>{listing.sellerName}</span>
          {isOwnListing ? (
            <>
              <span aria-hidden="true" className="mx-1.5 text-[#9AB0C9]">·</span>
              <span className="text-[#0A66C2] font-medium">إعلانك</span>
            </>
          ) : null}
        </p>

        <div className="mt-auto pt-3.5 border-t border-[#EBF1F7] flex items-baseline justify-between gap-3">
          <div>
            <p className="font-mono text-lg font-semibold text-[#0A1F38] tabular-nums">
              {formatUsd(listing.priceUsd)}
            </p>
            <p className="text-[11px] text-[#647B96] tabular-nums">
              ≈ {formatEgpApprox(listing.priceUsd)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelect(listing)}
            className="text-sm font-semibold text-[#0A66C2] hover:text-[#0D4B8C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            عرض التفاصيل
          </button>
        </div>
      </div>
    </article>
  );
}
