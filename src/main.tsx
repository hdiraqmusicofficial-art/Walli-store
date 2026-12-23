import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  window.location.hostname.startsWith('ais-dev-')
) {
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => {
      regs.forEach((reg) => {
        void reg.unregister();
      });
    })
    .catch(() => {
      // ignore
    });
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : String(error),
    };
  }

  private handleReset = () => {
    try {
      localStorage.removeItem('walli_store_cart_v4');
      localStorage.removeItem('walli_store_favs_v4');
      localStorage.removeItem('walli_store_orders_v4');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#050608] text-white flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full rounded-2xl bg-[#0d1017] border border-sky-400/30 p-6 text-center space-y-4 shadow-2xl">
            <h1 className="text-lg font-extrabold text-white">تعذر عرض الصفحة مؤقتاً</h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              حدث خطأ غير متوقع أثناء تحميل المتجر. اضغط إعادة المحاولة لتحديث الصفحة واستعادة العرض.
            </p>
            {this.state.message && (
              <p
                dir="ltr"
                className="text-[11px] text-rose-300 bg-rose-950/40 border border-rose-500/25 rounded-lg p-2.5 break-words text-left font-mono"
              >
                {this.state.message}
              </p>
            )}
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 h-10 rounded-xl bg-[#0077ff] hover:bg-[#008cff] text-white text-xs font-bold transition-colors"
              >
                تحديث الصفحة
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="px-4 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                مسح الذاكرة وإعادة التشغيل
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
