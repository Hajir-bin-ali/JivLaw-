import React, { useId } from 'react';

interface JivloAuroraStarIconProps {
  className?: string;
  decorative?: boolean;
}

/**
 * Unified Jivlo Rainbow Aurora Crystal Star:
 * - Single consistent faceted 5-point crystal star geometry
 * - Smooth rainbow aurora gradient strictly across pink -> purple -> blue
 * - Soft luminous crystal glow with zero color/shape variations
 */
export const JivloAuroraStarIcon: React.FC<JivloAuroraStarIconProps> = ({
  className = 'w-8 h-8',
  decorative = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `jivlo_aurora_crystal_star_${uid}`;
  const sheenId = `jivlo_aurora_crystal_sheen_${uid}`;

  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Jivlo Crystal Star'}
      className={`inline-block shrink-0 drop-shadow-[0_0_8px_rgba(168,85,247,0.52)] ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="10%" y1="6%" x2="90%" y2="94%">
          <stop offset="0%" stopColor="#ff6ec7" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id={sheenId} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#f5d0fe" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      {/* Outer faceted 5-point crystal star silhouette */}
      <polygon
        points="18,2 22.5,12.1 33.6,13.1 25.1,20.4 27.7,31.4 18,25.5 8.3,31.4 10.9,20.4 2.4,13.1 13.5,12.1"
        fill={`url(#${gradId})`}
        stroke="#f5f3ff"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />

      {/* Upper crystal prism reflection */}
      <polygon
        points="18,3.8 21.3,12.6 30.8,13.5 23.6,19.3 18,18 12.4,19.3 5.2,13.5 14.7,12.6"
        fill={`url(#${sheenId})`}
      />

      {/* Inner faceted crystal gem core */}
      <polygon
        points="18,8.6 20.8,14.8 27.5,15.4 22.4,19.8 24,26.3 18,22.7 12,26.3 13.6,19.8 8.5,15.4 15.2,14.8"
        fill="#ffffff"
        fillOpacity="0.24"
      />

      {/* Delicate crystal facet edge lines */}
      <path
        d="M18 2.4 L18 25.3 M2.8 13.2 L18 18 L33.2 13.2 M8.6 31 L18 18 L27.4 31"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.32"
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </svg>
  );
};
