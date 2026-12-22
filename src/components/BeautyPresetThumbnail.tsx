import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { CameraBeautyThumbnailMotif } from '../data/creativeStudio';

interface BeautyPresetThumbnailProps {
  motif?: CameraBeautyThumbnailMotif | 'original';
  thumbnailUrl?: string;
  label?: string;
  swatchGradient: string;
  active: boolean;
}

/**
 * Photorealistic portrait thumbnail card for the 15 JivLaw Camera Beauty Effects + Original button.
 */
export const BeautyPresetThumbnail: React.FC<BeautyPresetThumbnailProps> = ({
  motif = 'natural',
  thumbnailUrl,
  label = 'Efek Wajah',
  swatchGradient,
  active,
}) => {
  if (motif === 'original') {
    return (
      <div
        className={`relative w-[54px] h-[68px] rounded-2xl overflow-hidden flex flex-col items-center justify-center border transition ${
          active
            ? 'bg-white/20 border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.65)]'
            : 'bg-slate-900/75 border-white/25 hover:border-white/50'
        }`}
      >
        <RotateCcw className="w-5 h-5 text-white/95" />
      </div>
    );
  }

  return (
    <div
      className={`relative w-[54px] h-[68px] rounded-2xl overflow-hidden border transition ${
        active
          ? 'ring-2 ring-cyan-300 border-white/80 shadow-[0_0_18px_rgba(103,232,249,0.75)] scale-[1.04]'
          : 'border-white/25 hover:border-white/55'
      }`}
      style={{ background: swatchGradient }}
    >
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt={label}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-top select-none pointer-events-none"
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent pointer-events-none" />
      {active && (
        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#67E8F9]" />
      )}
    </div>
  );
};
