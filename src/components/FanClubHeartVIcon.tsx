import React, { useId } from 'react';

interface FanClubHeartVIconProps {
  isMember: boolean;
  className?: string;
}

/**
 * Jivlo LIVE Host Fan Club Badge ("Love V"):
 * - Heart silhouette containing a crisp letter "V".
 * - When not yet a member (`!isMember`): displays a clear "+" badge at bottom-right.
 * - When joined (`isMember`): removes "+" and renders an active aurora crystal member heart-V.
 */
export const FanClubHeartVIcon: React.FC<FanClubHeartVIconProps> = ({
  isMember,
  className = 'w-6 h-6',
}) => {
  const uid = useId().replace(/:/g, '');
  const activeGradId = `fan_club_active_grad_${uid}`;
  const inactiveGradId = `fan_club_idle_grad_${uid}`;
  const plusGradId = `fan_club_plus_grad_${uid}`;

  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={`inline-block shrink-0 overflow-visible ${
        isMember
          ? 'drop-shadow-[0_0_8px_rgba(236,72,153,0.78)]'
          : 'drop-shadow-[0_1px_5px_rgba(0,0,0,0.85)]'
      } ${className}`}
    >
      <defs>
        <linearGradient id={activeGradId} x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stopColor="#ff6ec7" />
          <stop offset="52%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id={inactiveGradId} x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stopColor="#f472b6" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0.88" />
        </linearGradient>
        <linearGradient id={plusGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>

      {/* Heart Silhouette */}
      <path
        d="M16 26.8 C16 26.8 4.4 19.3 4.4 11.4 C4.4 7.5 7.5 4.5 11.3 4.5 C13.6 4.5 15.1 5.7 16 7.2 C16.9 5.7 18.4 4.5 20.7 4.5 C24.5 4.5 27.6 7.5 27.6 11.4 C27.6 19.3 16 26.8 16 26.8 Z"
        fill={isMember ? `url(#${activeGradId})` : `url(#${inactiveGradId})`}
        stroke={isMember ? '#fef08a' : '#fce7f3'}
        strokeWidth={isMember ? '1.45' : '1.25'}
        strokeLinejoin="round"
      />

      {/* Active crystal sheen */}
      {isMember && (
        <path
          d="M8.1 9.6 C8.7 7.6 10.6 6.7 12.6 7.1"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.72"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      )}

      {/* Letter V centered inside the Heart */}
      <path
        d="M12.1 10.7 L16 19.3 L19.9 10.7"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Plus (+) badge only when NOT yet a member */}
      {!isMember && (
        <g>
          <circle
            cx="24.8"
            cy="23.4"
            r="5.4"
            fill={`url(#${plusGradId})`}
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          <path
            d="M24.8 20.8 V26 M22.2 23.4 H27.4"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
};
