import { useState } from 'react';
import { Check, Copy, ExternalLink, ShieldAlert, X } from 'lucide-react';
import type { AuthErrorDetails } from '../lib/firebase';

interface AuthErrorModalProps {
  details: AuthErrorDetails | null;
  signingIn: boolean;
  onClose: () => void;
  onRetry: () => void;
}

export function AuthErrorModal({ details, signingIn, onClose, onRetry }: AuthErrorModalProps) {
  const [copied, setCopied] = useState(false);

  if (!details) return null;

  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyDomain = async () => {
    try {
      await navigator.clipboard.writeText(hostname);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-error-title"
    >
      <button
        type="button"
        aria-label="إغلاق"
        onClick={onClose}
        className="absolute inset-0 bg-[#06182C]/55 backdrop-blur-[2px] cursor-pointer"
      />

      <div className="relative w-full max-w-md bg-white border border-[#DCE5F0] rounded-xl shadow-[0_20px_50px_rgba(6,24,44,0.22)] p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E6F0FC] text-[#0A66C2] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 id="auth-error-title" className="font-display text-lg font-bold text-[#0A1F38]">
                {details.title}
              </h2>
              {details.code ? (
                <p className="font-mono text-[11px] text-[#647B96]" dir="ltr">
                  {details.code}
                </p>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-lg border border-[#DCE5F0] text-[#4E647E] hover:text-[#0A1F38] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#4E647E] leading-relaxed">{details.message}</p>

        {details.hint ? (
          <div className="p-3.5 rounded-lg bg-[#F4F7FB] border border-[#DCE5F0] text-xs text-[#2F4B6E] leading-relaxed">
            {details.hint}
          </div>
        ) : null}

        {details.showCopyDomain && hostname ? (
          <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#F4F7FB] border border-[#DCE5F0]">
            <span className="font-mono text-xs text-[#0A1F38] truncate" dir="ltr">
              {hostname}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyDomain()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#C6D4E5] text-xs font-medium text-[#0A1F38] hover:border-[#0A66C2] hover:text-[#0A66C2] shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#067647]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'تم النسخ' : 'نسخ النطاق'}</span>
            </button>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={signingIn}
            onClick={onRetry}
            className="flex-1 py-2.5 px-4 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {signingIn ? 'جاري الفتح...' : 'إعادة المحاولة'}
          </button>

          {details.showOpenNewTab && currentUrl ? (
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg border border-[#C6D4E5] bg-white text-sm font-medium text-[#0A1F38] hover:border-[#0A66C2] hover:text-[#0A66C2] transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" />
              <span>فتح في تبويب مستقل</span>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
