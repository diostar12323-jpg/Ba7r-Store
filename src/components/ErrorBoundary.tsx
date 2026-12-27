import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let message = 'حدث خطأ أثناء عرض الصفحة. يمكنك إعادة التحميل للمتابعة.';
    if (error.message.includes('Quota exceeded')) {
      message = 'تم الوصول للحد اليومي للعمليات. يرجى المحاولة لاحقاً.';
    } else if (error.message.includes('permission-denied') || error.message.includes('insufficient permissions')) {
      message = 'لا تملك صلاحية للوصول إلى هذا العنصر حالياً.';
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error) {
    console.error('BA7R UI ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-6 text-[#0A1F38]"
        >
          <div className="max-w-md w-full bg-white border border-[#DCE5F0] rounded-xl p-8 text-center">
            <div className="w-12 h-12 mx-auto mb-5 rounded-lg bg-[#E6F0FC] text-[#0A66C2] flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold mb-2">تعذر إتمام العملية</h1>
            <p className="text-sm text-[#4E647E] leading-relaxed mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#0D4B8C] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة تحميل الصفحة</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
