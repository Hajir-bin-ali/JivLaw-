import React from 'react';
import { VISUAL_ENGINE_CSS_CLASSES } from '../visualEngine';

interface JivLawLogoProps {
  size?: number;
  animated?: boolean;
  showWordmark?: boolean;
  className?: string;
}

export const JivLawLogo: React.FC<JivLawLogoProps> = ({
  size = 36,
  animated = false,
  showWordmark = false,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`relative shrink-0 flex items-center justify-center rounded-2xl overflow-hidden border border-cyan-300/40 ${VISUAL_ENGINE_CSS_CLASSES.auroraLogoAura} ${
          animated ? 'animate-pulse' : ''
        }`}
        style={{ width: size, height: size }}
      >
        <img
          src="/assets/aistudio/IMG-20261115-WA1548_05b6485c.jpg"
          alt="JivLaw"
          className="w-full h-full object-cover scale-[1.06]"
        />
      </div>
      {showWordmark && (
        <span className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-cyan-300 via-sky-200 to-fuchsia-300 bg-clip-text text-transparent whitespace-nowrap">
          JivLaw
        </span>
      )}
    </div>
  );
};
