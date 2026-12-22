import React from 'react';

export type MagicLexSpriteKind = 'star' | 'love' | 'flame' | 'diamond' | 'butterfly';

export interface MagicLexTapParticle {
  id: number;
  kind: MagicLexSpriteKind;
  x: number;
  y: number;
  sizePx: number;
  risePx: number;
  swayMidPx: number;
  swayEndPx: number;
  rotStartDeg: number;
  rotEndDeg: number;
  durationMs: number;
}

export interface MagicLexTapFlash {
  id: number;
  x: number;
  y: number;
}

interface MagicLexTapLayerProps {
  particles: MagicLexTapParticle[];
  flashes: MagicLexTapFlash[];
  topBoundaryPx?: number;
}

const SpriteSvg: React.FC<{ kind: MagicLexSpriteKind; uid: number }> = ({ kind, uid }) => {
  switch (kind) {
    case 'star':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]">
          <defs>
            <linearGradient id={`ml-s-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
          <path
            d="M18 3 L22.2 12.6 L32.6 13.6 L24.8 20.6 L27.1 30.8 L18 25.4 L8.9 30.8 L11.2 20.6 L3.4 13.6 L13.8 12.6 Z"
            fill={`url(#ml-s-${uid})`}
            stroke="#f0f9ff"
            strokeWidth="1.2"
          />
          <circle cx="9" cy="29" r="1.4" fill="#67e8f9" opacity="0.85" />
          <circle cx="28" cy="8" r="1.2" fill="#fef08a" opacity="0.85" />
        </svg>
      );
    case 'love':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full drop-shadow-[0_0_8px_rgba(244,114,182,0.88)]">
          <defs>
            <linearGradient id={`ml-l-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="50%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <path
            d="M18 31 C18 31 5 22.5 5 13.2 C5 8.2 8.8 5 13.1 5 C15.8 5 17.4 6.5 18 8.2 C18.6 6.5 20.2 5 22.9 5 C27.2 5 31 8.2 31 13.2 C31 22.5 18 31 18 31 Z"
            fill={`url(#ml-l-${uid})`}
            stroke="#fdf2f8"
            strokeWidth="1.2"
          />
          <circle cx="26" cy="26" r="1.3" fill="#f9a8d4" opacity="0.85" />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full drop-shadow-[0_0_9px_rgba(251,146,60,0.88)]">
          <defs>
            <linearGradient id={`ml-f-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="55%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#67e8f9" />
            </linearGradient>
          </defs>
          <path
            d="M18 4 C23.5 10.5 27.5 15 26.5 22.5 C26 28 21.8 32 17.5 32 C12 32 8.2 27.8 8.8 21.8 C9.3 15.8 13.2 12.6 14.8 9.8 C15.7 12.6 17 13.6 18 13.6 C18.5 10.2 18 7 18 4 Z"
            fill={`url(#ml-f-${uid})`}
            stroke="#fef3c7"
            strokeWidth="1.1"
          />
          <circle cx="11" cy="11" r="1.2" fill="#67e8f9" opacity="0.85" />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full drop-shadow-[0_0_9px_rgba(56,189,248,0.92)]">
          <defs>
            <linearGradient id={`ml-d-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#cffafe" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <polygon
            points="10,7 26,7 31,14.5 18,31 5,14.5"
            fill={`url(#ml-d-${uid})`}
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          <polygon points="10,7 26,7 22,14.5 14,14.5" fill="#ffffff" opacity="0.48" />
          <circle cx="29" cy="24" r="1.3" fill="#e0f2fe" opacity="0.85" />
        </svg>
      );
    case 'butterfly':
    default:
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full drop-shadow-[0_0_8px_rgba(168,85,247,0.85)]">
          <defs>
            <linearGradient id={`ml-b-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="50%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <path
            d="M18 16 C12.5 6 3.5 7 5.8 16 C7 20.5 12.5 20.5 17 18.8 C11.5 21.5 8 27 12.5 30.2 C15.8 31.4 17.5 26 18 21.5 C18.5 26 20.2 31.4 23.5 30.2 C28 27 24.5 21.5 19 18.8 C23.5 20.5 29 20.5 30.2 16 C32.5 7 23.5 6 18 16 Z"
            fill={`url(#ml-b-${uid})`}
            stroke="#ffffff"
            strokeWidth="1.05"
          />
          <circle cx="9" cy="29" r="1.2" fill="#f9a8d4" opacity="0.85" />
        </svg>
      );
  }
};

export const MagicLexTapLayer: React.FC<MagicLexTapLayerProps> = ({
  particles,
  flashes,
  topBoundaryPx = 128,
}) => {
  if (particles.length === 0 && flashes.length === 0) return null;

  const maskGradient =
    'linear-gradient(to bottom, transparent 0px, rgba(0, 0, 0, 0.45) 14px, #000000 32px, #000000 100%)';

  return (
    <div
      data-testid="magic-lex-tap-layer"
      style={{
        top: `${Math.max(0, Math.round(topBoundaryPx))}px`,
        WebkitMaskImage: maskGradient,
        maskImage: maskGradient,
      }}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 overflow-hidden"
      aria-hidden="true"
    >
      {flashes.map((flash) => (
        <div
          key={`flash-${flash.id}`}
          style={{ left: `${flash.x}px`, top: `${flash.y}px` }}
          className="absolute w-11 h-11 rounded-full border border-cyan-200/75 bg-gradient-to-br from-cyan-300/25 via-purple-400/20 to-pink-400/25 animate-magic-lex-flash will-change-transform"
        />
      ))}

      {particles.map((p) => {
        const styleVars = {
          left: `${p.x}px`,
          top: `${p.y}px`,
          width: `${p.sizePx}px`,
          height: `${p.sizePx}px`,
          '--ml-rise': `${-p.risePx}px`,
          '--ml-sway-mid': `${p.swayMidPx}px`,
          '--ml-sway-end': `${p.swayEndPx}px`,
          '--ml-rot-start': `${p.rotStartDeg}deg`,
          '--ml-rot-end': `${p.rotEndDeg}deg`,
          '--ml-dur': `${p.durationMs}ms`,
        } as React.CSSProperties;

        return (
          <div key={p.id} style={styleVars} className="absolute animate-magic-lex-y will-change-transform">
            <div style={styleVars} className="w-full h-full animate-magic-lex-sway will-change-transform">
              <SpriteSvg kind={p.kind} uid={p.id % 100000} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
