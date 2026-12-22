import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { t } = useI18n();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center justify-center gap-2 rounded-xl crystal-btn px-4 py-2.5 min-h-[44px] text-xs font-semibold text-slate-950 transition-transform active:scale-95 whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4" />
        {compact ? t.pwa.installCompact : t.pwa.installFull}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl holo-glass px-4 py-2.5 min-h-[44px] text-xs font-medium text-sky-100 hover:bg-white/15 transition whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-4 h-4 text-cyan-300" />
          {t.pwa.installIos}
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4">
            <div className="w-full max-w-sm rounded-2xl holo-glass p-6 text-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-semibold">{t.pwa.iosModalTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-white/10"
                  aria-label={t.common.close}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-slate-200 leading-relaxed">
                <li>{t.pwa.iosStep1}</li>
                <li>{t.pwa.iosStep2}</li>
                <li>{t.pwa.iosStep3}</li>
              </ol>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
