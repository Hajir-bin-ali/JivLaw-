import React, { useEffect, useId, useRef } from 'react';
import type { FanClubLevel } from '../types/jivlaw';
import { FanClubLevelBadge } from './FanClubLevelBadge';

export interface FanClubCelebrationPayload {
  id: string;
  userName: string;
  userAvatar: string;
  level: FanClubLevel;
  memberNumber: number;
}

interface FanClubCelebrationOverlayProps {
  celebration: FanClubCelebrationPayload | null;
  onComplete: (celebrationId: string) => void;
}

const FIREWORK_RAYS = Array.from({ length: 16 }, (_, idx) => {
  const angleDeg = idx * 22.5;
  const colors = ['#ff6ec7', '#a855f7', '#38bdf8', '#fde047'];
  return {
    angleDeg,
    color: colors[idx % colors.length],
    length: idx % 2 === 0 ? 118 : 88,
  };
});

const RAINBOW_PARTICLES = [
  { x: '-118px', y: '-112px', size: 10, color: '#ff6ec7', delay: '0ms' },
  { x: '116px', y: '-104px', size: 11, color: '#38bdf8', delay: '40ms' },
  { x: '-136px', y: '-18px', size: 8, color: '#fde047', delay: '80ms' },
  { x: '136px', y: '-22px', size: 9, color: '#a855f7', delay: '60ms' },
  { x: '-102px', y: '88px', size: 10, color: '#38bdf8', delay: '100ms' },
  { x: '108px', y: '84px', size: 10, color: '#fde047', delay: '120ms' },
  { x: '-58px', y: '-138px', size: 9, color: '#a855f7', delay: '30ms' },
  { x: '64px', y: '-134px', size: 9, color: '#ff6ec7', delay: '90ms' },
  { x: '0px', y: '-154px', size: 11, color: '#fde047', delay: '50ms' },
  { x: '-148px', y: '38px', size: 7, color: '#ff6ec7', delay: '140ms' },
  { x: '146px', y: '36px', size: 7, color: '#38bdf8', delay: '110ms' },
  { x: '0px', y: '124px', size: 8, color: '#a855f7', delay: '130ms' },
];

export const FanClubCelebrationOverlay: React.FC<FanClubCelebrationOverlayProps> = ({
  celebration,
  onComplete,
}) => {
  const uid = useId().replace(/:/g, '');
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => {
      onCompleteRef.current(celebration.id);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [celebration?.id]);

  if (!celebration) return null;

  const starGradId = `fc_cel_star_${uid}`;
  const crownGradId = `fc_cel_crown_${uid}`;
  const haloGradId = `fc_cel_halo_${uid}`;

  return (
    <div
      key={celebration.id}
      data-testid="fan-club-celebration-overlay"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[78] flex items-center justify-center px-4 overflow-hidden select-none"
    >
      {/* Unified Single-Frame Celebration Composition */}
      <div className="relative flex flex-col items-center justify-center text-center max-w-[330px] w-full animate-fan-club-celebration-frame">
        {/* Layer 1: Large Fireworks + Rainbow Aurora Halo Behind */}
        <svg
          viewBox="-170 -170 340 340"
          aria-hidden="true"
          className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] overflow-visible animate-fan-club-fireworks"
        >
          <defs>
            <radialGradient id={haloGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.48" />
              <stop offset="38%" stopColor="#ff6ec7" stopOpacity="0.34" />
              <stop offset="68%" stopColor="#a855f7" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft Aurora Rainbow Glow */}
          <circle cx="0" cy="0" r="158" fill={`url(#${haloGradId})`} />

          {/* Expanding Firework Shockwave Rings */}
          <circle
            cx="0"
            cy="0"
            r="96"
            fill="none"
            stroke="#ff6ec7"
            strokeOpacity="0.65"
            strokeWidth="2.4"
            strokeDasharray="8 8"
          />
          <circle
            cx="0"
            cy="0"
            r="132"
            fill="none"
            stroke="#38bdf8"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="4 10"
          />

          {/* Main Central Firework Burst Rays */}
          {FIREWORK_RAYS.map((ray, idx) => {
            const rad = (ray.angleDeg * Math.PI) / 180;
            const x1 = Math.cos(rad) * 34;
            const y1 = Math.sin(rad) * 34;
            const x2 = Math.cos(rad) * ray.length;
            const y2 = Math.sin(rad) * ray.length;
            return (
              <g key={idx}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={ray.color}
                  strokeWidth={idx % 2 === 0 ? '2.6' : '1.8'}
                  strokeLinecap="round"
                  strokeOpacity="0.88"
                />
                <circle cx={x2} cy={y2} r={idx % 2 === 0 ? '3.5' : '2.4'} fill={ray.color} />
              </g>
            );
          })}

          {/* Secondary Side Firework Blasts (Left & Right) */}
          {[-112, 112].map((cxOffset, bIdx) => (
            <g key={bIdx} transform={`translate(${cxOffset}, ${bIdx === 0 ? -74 : -68})`}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, rIdx) => {
                const rad = (deg * Math.PI) / 180;
                const col = ['#fde047', '#ff6ec7', '#38bdf8', '#a855f7'][rIdx % 4];
                return (
                  <g key={rIdx}>
                    <line
                      x1={Math.cos(rad) * 10}
                      y1={Math.sin(rad) * 10}
                      x2={Math.cos(rad) * 34}
                      y2={Math.sin(rad) * 34}
                      stroke={col}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle cx={Math.cos(rad) * 37} cy={Math.sin(rad) * 37} r="2.2" fill={col} />
                  </g>
                );
              })}
            </g>
          ))}
        </svg>

        {/* Rainbow Sparkle Particles */}
        {RAINBOW_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 12px ${p.color}`,
              transform: `translate3d(${p.x}, ${p.y}, 0)`,
              animationDelay: p.delay,
            }}
            className="absolute left-1/2 top-[44%] rounded-full animate-fan-club-particle"
          />
        ))}

        {/* Layer 2: Glowing Crown Above + Central Aurora Crystal Star */}
        <div className="relative flex flex-col items-center">
          <svg
            viewBox="0 0 160 156"
            aria-hidden="true"
            className="w-36 h-36 drop-shadow-[0_0_26px_rgba(244,114,182,0.85)]"
          >
            <defs>
              <linearGradient id={crownGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#ff6ec7" />
              </linearGradient>
              <linearGradient id={starGradId} x1="10%" y1="5%" x2="90%" y2="95%">
                <stop offset="0%" stopColor="#ff6ec7" />
                <stop offset="38%" stopColor="#a855f7" />
                <stop offset="72%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#fde047" />
              </linearGradient>
            </defs>

            {/* Glowing Crown Perched Directly Above the Star */}
            <g className="drop-shadow-[0_0_12px_rgba(253,224,71,0.95)]">
              <path
                d="M50 42 L56 17 L70 30 L80 11 L90 30 L104 17 L110 42 Z"
                fill={`url(#${crownGradId})`}
                stroke="#fef9c3"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <rect x="52" y="43" width="56" height="6.5" rx="3.2" fill="#fde047" stroke="#ffffff" strokeWidth="1" />
              <circle cx="80" cy="11" r="3.4" fill="#ffffff" />
              <circle cx="56" cy="17" r="2.7" fill="#38bdf8" />
              <circle cx="104" cy="17" r="2.7" fill="#ff6ec7" />
            </g>

            {/* Central Multi-Faceted Aurora Crystal Star */}
            <g>
              <polygon
                points="80,48 93.5,79 127,82.5 101,105 108.5,138 80,120 51.5,138 59,105 33,82.5 66.5,79"
                fill={`url(#${starGradId})`}
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Crystal inner facets */}
              <polygon points="80,48 93.5,79 80,96 66.5,79" fill="#ffffff" fillOpacity="0.28" />
              <polygon points="80,96 127,82.5 101,105" fill="#38bdf8" fillOpacity="0.32" />
              <polygon points="80,96 33,82.5 59,105" fill="#ff6ec7" fillOpacity="0.32" />
              <polygon points="80,96 108.5,138 80,120 51.5,138" fill="#a855f7" fillOpacity="0.26" />
              <circle cx="80" cy="95" r="7" fill="#ffffff" fillOpacity="0.72" />
            </g>
          </svg>
        </div>

        {/* Layer 3: Headline + User Profile + Level Badge + Member Announcement */}
        <div className="relative z-10 -mt-2 flex flex-col items-center gap-2">
          <h2 className="font-display text-2xl sm:text-[26px] font-black tracking-wide bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(236,72,153,0.85)]">
            SELAMAT BERGABUNG!
          </h2>

          <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-slate-950/75 border border-pink-300/60 shadow-[0_8px_28px_rgba(168,85,247,0.5)]">
            <img
              src={celebration.userAvatar || '/icon.svg'}
              alt={celebration.userName}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border-2 border-amber-300 shrink-0"
            />
            <div className="text-start min-w-0">
              <p className="text-sm font-extrabold text-white truncate max-w-[165px]">
                {celebration.userName}
              </p>
              <div className="mt-0.5">
                <FanClubLevelBadge level={celebration.level} size="sm" showTitle />
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-[13px] font-bold text-white px-3 py-1 rounded-xl bg-slate-950/65 border border-cyan-300/45 [text-shadow:0_1px_8px_rgba(0,0,0,0.95)]">
            Telah bergabung menjadi anggota ke-{celebration.memberNumber.toLocaleString('id-ID')} Klub Host
          </p>
        </div>
      </div>
    </div>
  );
};
