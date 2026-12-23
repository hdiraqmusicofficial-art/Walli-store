import React, { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'block' | 'compact';
  onNotify?: (message: string) => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'block',
  onNotify,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Hide install button once already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        onNotify?.('تم تثبيت تطبيق Wall-i Store على جهازك بنجاح');
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#0077ff] hover:bg-[#008cff] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>تثبيت</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-gradient-to-l from-[#0055dd] to-[#008cff] hover:from-[#0066ff] hover:to-[#0ea5e9] border border-sky-300/35 text-sm font-bold text-white shadow-[0_8px_22px_rgba(0,119,255,0.3)] transition-all"
        >
          <span className="flex items-center gap-2.5">
            <Smartphone className="w-4 h-4 shrink-0" />
            <span>تثبيت تطبيق Wall-i Store</span>
          </span>
          <Download className="w-4 h-4 shrink-0" />
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="طريقة تثبيت التطبيق"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[#090c12] border border-sky-400/35 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">تثبيت Wall-i Store</h3>
                  <p className="text-[11px] text-slate-400">
                    {isIOS ? 'لأجهزة iPhone و iPad (Safari)' : 'لأجهزة أندرويد والحاسوب'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <li className="flex items-center gap-2.5">
                  <Share className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>اضغط على زر <strong>المشاركة (Share)</strong> أسفل Safari.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <PlusSquare className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Download className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>اضغط <strong>إضافة (Add)</strong> وسيظهر كتطبيق مستقل على هاتفك.</span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <li>1. افتح قائمة المتصفح (⋮) أعلى الشاشة في Chrome أو Edge.</li>
                <li>2. اختر <strong>تثبيت التطبيق (Install app)</strong> أو <strong>إضافة إلى الشاشة الرئيسية</strong>.</li>
                <li>3. اضغط <strong>تثبيت</strong> وسيعمل المتجر كتطبيق مستقل بدون شريط المتصفح.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full h-10 rounded-xl bg-[#0077ff] hover:bg-[#008cff] text-white text-xs font-bold transition-colors"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};
