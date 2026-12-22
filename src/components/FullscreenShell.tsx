import React from 'react';

interface FullscreenShellProps {
  children: React.ReactNode;
  className?: string;
  withBottomNavPadding?: boolean;
  safeTop?: boolean;
  safeBottom?: boolean;
  fixedOverlay?: boolean;
}

/**
 * Reusable 100% x 100% edge-to-edge fullscreen shell used by top-level pages
 * and any future screens so zero unwanted margins or blank viewport gaps occur.
 */
export const FullscreenShell: React.FC<FullscreenShellProps> = ({
  children,
  className = '',
  withBottomNavPadding = false,
  safeTop = false,
  safeBottom = false,
  fixedOverlay = false,
}) => {
  const baseClasses = [
    fixedOverlay ? 'fixed inset-0 jivlaw-screen' : 'jivlaw-viewport-shell',
    'w-full m-0 p-0 flex flex-col overflow-hidden',
    safeTop ? 'pt-safe' : '',
    safeBottom ? 'pb-safe' : '',
    withBottomNavPadding ? 'pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))]' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={baseClasses}>{children}</div>;
};
