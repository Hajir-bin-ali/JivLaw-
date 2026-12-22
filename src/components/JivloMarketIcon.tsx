import React from 'react';

interface JivloMarketIconProps {
  className?: string;
  active?: boolean;
}

/**
 * Official Jivlo Market emblem rendered from the aurora crystal wireframe icon.
 */
export const JivloMarketIcon: React.FC<JivloMarketIconProps> = ({
  className = 'w-5 h-5',
  active = false,
}) => {
  return (
    <img
      src="/assets/jivlo-market-icon.png"
      alt=""
      aria-hidden="true"
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      className={`${className} object-contain select-none pointer-events-none transition-all duration-200 ${
        active
          ? 'scale-110 brightness-110 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]'
          : 'opacity-90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]'
      }`}
    />
  );
};
