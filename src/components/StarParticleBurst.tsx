import React, { useState } from 'react';
import { useI18n } from '../i18n';
import { formatCompactNumber } from '../lib/api';

interface Particle {
  id: number;
  kind: 'star' | 'butterfly' | 'flower' | 'spark';
  dx: number;
  dy: number;
  scale: number;
  rotate: number;
  color: string;
}

interface StarLikeButtonProps {
  liked: boolean;
  count: number;
  onToggle: () => void;
}

const PARTICLE_COLORS = ['#A855F7', '#F472B6', '#22D3EE', '#38BDF8', '#F8FAFC'];
const PARTICLE_KINDS: Particle['kind'][] = ['star', 'butterfly', 'flower', 'spark'];
let nextStarParticleId = 1;

export const StarLikeButton: React.FC<StarLikeButtonProps> = ({ liked, count, onToggle }) => {
  const { t } = useI18n();
  const [particles, setParticles] = useState<Particle[]>([]);

  const handleClick = () => {
    if (!liked) {
      const next: Particle[] = Array.from({ length: 10 }).map((_, idx) => {
        const angle = (-Math.PI * 0.85) + (idx / 9) * (Math.PI * 0.95) - 0.3;
        const dist = 42 + Math.random() * 52;
        return {
          id: nextStarParticleId++,
          kind: PARTICLE_KINDS[Math.floor(Math.random() * PARTICLE_KINDS.length)],
          dx: Math.cos(angle) * dist - 18,
          dy: Math.sin(angle) * dist - 12,
          scale: 0.75 + Math.random() * 0.55,
          rotate: -35 + Math.random() * 70,
          color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
        };
      });
      setParticles(next);
      window.setTimeout(() => {
        setParticles([]);
      }, 1600);
    }
    onToggle();
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Randomized Non-Blocking Particle Burst (1.6s) */}
      <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            style={{
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              '--rot': `${p.rotate}deg`,
              '--scl': p.scale,
              color: p.color,
              animation: 'jivlaw-particle 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            } as React.CSSProperties}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_8px_currentColor]"
          >
            {p.kind === 'star' && (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" />
              </svg>
            )}
            {p.kind === 'butterfly' && (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 11c-1.8-4.5-6.5-6.5-8.5-4.5-1.5 1.5-.8 4.8 2 6.2-2.2 1.2-2.6 4.2-.8 5.5 2 1.4 5.6-.3 7.3-4.2 1.7 3.9 5.3 5.6 7.3 4.2 1.8-1.3 1.4-4.3-.8-5.5 2.8-1.4 3.5-4.7 2-6.2-2-2-6.7 0-8.5 4.5z" />
              </svg>
            )}
            {p.kind === 'flower' && (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a3 3 0 013 3c0 .9-.4 1.7-1 2.3A3 3 0 0119 10a3 3 0 01-2.3 2.9A3 3 0 0118 18a3 3 0 01-3.8 1.2A3 3 0 0112 22a3 3 0 01-2.2-2.8A3 3 0 016 18a3 3 0 011.3-5.1A3 3 0 015 10a3 3 0 015-2.7A3 3 0 019 5a3 3 0 013-3z" />
              </svg>
            )}
            {p.kind === 'spark' && (
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4L12 1z" />
              </svg>
            )}
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={handleClick}
        aria-label={liked ? t.feed.unlikeStarAria : t.feed.likeStarAria}
        className="min-h-[46px] min-w-[46px] flex items-center justify-center bg-transparent transition-transform duration-200 active:scale-90 hover:scale-105 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
      >
        <svg
          viewBox="0 0 24 24"
          className={`w-7 h-7 transition-all duration-300 ${
            liked
              ? 'drop-shadow-[0_0_12px_rgba(244,114,182,0.85)] scale-110'
              : 'text-pearl-white text-slate-100'
          }`}
        >
          <defs>
            <linearGradient id="jivlaw-star-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="50%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
          </defs>
          <path
            d="M12 2.2l2.88 6.12 6.72.92-4.92 4.72 1.22 6.68L12 17.42l-5.9 3.22 1.22-6.68-4.92-4.72 6.72-.92L12 2.2z"
            fill={liked ? 'url(#jivlaw-star-grad)' : 'rgba(248,250,252,0.12)'}
            stroke={liked ? '#F9A8D4' : '#F8FAFC'}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <span className="mt-1 text-[11px] font-medium text-white tabular-nums drop-shadow">
        {formatCompactNumber(count)}
      </span>

      <style>{`
        @keyframes jivlaw-particle {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.4) rotate(0deg);
          }
          20% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(var(--scl)) rotate(var(--rot));
          }
        }
      `}</style>
    </div>
  );
};
