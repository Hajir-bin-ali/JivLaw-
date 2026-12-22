import React from 'react';
import { BadgeCheck, ExternalLink, Info, Music2, ShieldCheck, X } from 'lucide-react';
import { useI18n } from '../i18n';
import type { AudioOwnerSummary } from '../types/jivlaw';
import { getAudioSourceUiCopy, getSafeExternalUrl } from '../utils/audioSourceCopy';
import { AudioOwnerAvatar } from './AudioOwnerAvatar';

export interface AudioSourceContext {
  owner: AudioOwnerSummary;
  soundTitle?: string;
  coverUrl?: string;
}

interface AudioSourceModalProps {
  source: AudioSourceContext;
  onClose: () => void;
}

export const AudioSourceModal: React.FC<AudioSourceModalProps> = ({ source, onClose }) => {
  const { language, t } = useI18n();
  const copy = getAudioSourceUiCopy(language);
  const { owner, soundTitle, coverUrl } = source;
  const safeUrl = getSafeExternalUrl(owner.sourceUrl);
  const isOfficial = owner.sourceType === 'official';

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      onTouchStart={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.modalTitle}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl holo-glass holo-border text-white shadow-2xl overflow-hidden pb-safe"
      >
        <div className="px-4 pt-4 pb-3 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-cyan-400/15 border border-cyan-300/35 flex items-center justify-center text-cyan-300 shrink-0">
              <Music2 className="w-4 h-4" />
            </div>
            <h2 className="font-display text-sm font-bold text-white truncate">
              {copy.modalTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={t.common.close}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-cyan-300/50 shrink-0 shadow-lg">
              <AudioOwnerAvatar
                src={owner.avatarUrl || coverUrl}
                displayName={owner.displayName}
                username={owner.username}
                className="w-full h-full rounded-2xl"
                textClassName="text-base font-bold"
              />
            </div>
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-400/15 border border-cyan-300/35 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                {isOfficial ? (
                  <>
                    <BadgeCheck className="w-3 h-3 text-cyan-300" />
                    {copy.officialSourceBadge}
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3 h-3 text-fuchsia-300" />
                    {safeUrl ? copy.externalSourceBadge : copy.noProfileBadge}
                  </>
                )}
              </span>

              <h3 className="mt-1.5 font-display text-base font-bold text-white truncate">
                {owner.displayName}
              </h3>

              {owner.sourceLabel && owner.sourceLabel !== owner.displayName && (
                <p className="text-xs text-cyan-200/90 truncate">{owner.sourceLabel}</p>
              )}

              {soundTitle && (
                <p className="mt-1 text-xs text-slate-300 truncate">{soundTitle}</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
            <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
            <p>{safeUrl ? copy.externalSourceNotice : copy.noProfileNotice}</p>
          </div>

          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[46px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 flex items-center justify-center gap-2 transition"
            >
              <span>{copy.openSourceLinkBtn}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
