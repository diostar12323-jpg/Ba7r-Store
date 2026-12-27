import { useState } from 'react';
import { Shield } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#06182C] via-[#0B2442] to-[#0D4B8C] text-white/80 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shield className="w-8 h-8 mb-2 text-[#6CB4FF]" />
        {fallbackLabel ? (
          <span className="text-xs font-medium text-white/75 px-3 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
