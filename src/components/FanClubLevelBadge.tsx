import React, { useId } from 'react';
import type { FanClubLevel, FanClubTierConfig } from '../types/jivlaw';

export const FAN_CLUB_TIERS: FanClubTierConfig[] = [
  {
    level: 1,
    name: 'LEVEL 1',
    badgeTitle: 'Aurora Spark',
    priceStars: 1,
    description: 'Lencana anggota resmi & tanda cinta Klub Host.',
  },
  {
    level: 2,
    name: 'LEVEL 2',
    badgeTitle: 'Crystal Halo',
    priceStars: 10,
    description: 'Lencana Crystal Halo bersinar & status penggemar setia.',
  },
  {
    level: 3,
    name: 'LEVEL 3',
    badgeTitle: 'Royal Aurora Crown',
    priceStars: 50,
    description: 'Lencana mahkota aurora tertinggi & kehormatan VIP Host.',
  },
];

export function getFanClubTier(level: FanClubLevel | number | undefined): FanClubTierConfig {
  return FAN_CLUB_TIERS.find((t) => t.level === level) || FAN_CLUB_TIERS[0];
}

interface FanClubLevelBadgeProps {
  level: FanClubLevel;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showTitle?: boolean;
  className?: string;
}

export const FanClubLevelBadge: React.FC<FanClubLevelBadgeProps> = ({
  level,
  size = 'sm',
  showTitle = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const tier = getFanClubTier(level);

  const gradId = `fc_badge_grad_${level}_${uid}`;
  const sizeStyles =
    size === 'xs'
      ? { wrap: 'px-1.5 py-[1px] gap-1 text-[9px]', icon: 'w-3 h-3' }
      : size === 'lg'
        ? { wrap: 'px-3.5 py-1.5 gap-2 text-xs', icon: 'w-6 h-6' }
        : size === 'md'
          ? { wrap: 'px-2.5 py-1 gap-1.5 text-[11px]', icon: 'w-4 h-4' }
          : { wrap: 'px-2 py-0.5 gap-1 text-[10px]', icon: 'w-3.5 h-3.5' };

  const containerTheme =
    level === 3
      ? 'bg-gradient-to-r from-amber-500/30 via-pink-500/35 to-purple-500/35 border-amber-300/80 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.42)]'
      : level === 2
        ? 'bg-gradient-to-r from-fuchsia-500/30 via-purple-500/30 to-cyan-500/30 border-cyan-300/75 text-cyan-100 shadow-[0_0_12px_rgba(56,189,248,0.34)]'
        : 'bg-gradient-to-r from-pink-500/30 to-purple-500/30 border-pink-300/70 text-pink-100 shadow-[0_0_10px_rgba(244,114,182,0.28)]';

  return (
    <span
      data-testid={`fan-club-level-badge-${level}`}
      className={`inline-flex items-center rounded-full border font-extrabold tracking-wide leading-none whitespace-nowrap shrink-0 ${sizeStyles.wrap} ${containerTheme} ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`${sizeStyles.icon} shrink-0`}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            {level === 3 ? (
              <>
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="50%" stopColor="#f472b6" />
                <stop offset="100%" stopColor="#38bdf8" />
              </>
            ) : level === 2 ? (
              <>
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="55%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#f472b6" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#ff6ec7" />
                <stop offset="100%" stopColor="#a855f7" />
              </>
            )}
          </linearGradient>
        </defs>
        {level === 3 ? (
          <>
            <path
              d="M3.5 17.5 L5.2 7.8 L9.3 12 L12 5.2 L14.7 12 L18.8 7.8 L20.5 17.5 Z"
              fill={`url(#${gradId})`}
              stroke="#fef08a"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <rect x="4.5" y="18.2" width="15" height="2.2" rx="1.1" fill="#fde047" />
          </>
        ) : level === 2 ? (
          <path
            d="M12 2.5 L20.5 7.5 L18.5 16.5 L12 21.5 L5.5 16.5 L3.5 7.5 Z"
            fill={`url(#${gradId})`}
            stroke="#bae6fd"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M12 20.5 C12 20.5 3.6 14.9 3.6 9.1 C3.6 6.1 6 3.8 8.9 3.8 C10.6 3.8 11.7 4.7 12 5.8 C12.3 4.7 13.4 3.8 15.1 3.8 C18 3.8 20.4 6.1 20.4 9.1 C20.4 14.9 12 20.5 12 20.5 Z"
            fill={`url(#${gradId})`}
            stroke="#fce7f3"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        )}
      </svg>
      <span>LV {level}</span>
      {showTitle && <span className="font-semibold opacity-95">· {tier.badgeTitle}</span>}
    </span>
  );
};
