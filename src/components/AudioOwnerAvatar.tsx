import React, { useEffect, useState } from 'react';
import { Disc3 } from 'lucide-react';

export const DEFAULT_JIVLAW_AVATAR = '/icon.svg';

interface AudioOwnerAvatarProps {
  src?: string | null;
  displayName?: string | null;
  username?: string | null;
  className?: string;
  textClassName?: string;
}

export const AudioOwnerAvatar: React.FC<AudioOwnerAvatarProps> = ({
  src,
  displayName,
  username,
  className = 'w-8 h-8 rounded-full',
}) => {
  const [imgError, setImgError] = useState(false);
  const [defaultImgError, setDefaultImgError] = useState(false);

  const cleanSrc = typeof src === 'string' ? src.trim() : '';

  useEffect(() => {
    setImgError(false);
    setDefaultImgError(false);
  }, [cleanSrc]);

  if (cleanSrc && !imgError) {
    return (
      <img
        src={cleanSrc}
        alt={displayName || username || 'Audio owner'}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-cover`}
      />
    );
  }

  if (!defaultImgError) {
    return (
      <img
        src={DEFAULT_JIVLAW_AVATAR}
        alt={displayName || username || 'JivLaw'}
        onError={() => setDefaultImgError(true)}
        className={`${className} object-cover bg-slate-900`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${className} relative overflow-hidden bg-slate-900 flex items-center justify-center text-cyan-300 select-none`}
    >
      <Disc3 className="w-1/2 h-1/2" />
    </div>
  );
};
