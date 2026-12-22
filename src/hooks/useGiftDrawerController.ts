import { useCallback, useEffect, useRef, useState } from 'react';

export const GIFT_DRAWER_AUTO_CLOSE_MS = 1000;
export const GIFT_DRAWER_EXIT_ANIMATION_MS = 210;
export const GIFT_DRAWER_TOGGLE_DEBOUNCE_MS = 260;
export const GIFT_DRAWER_POST_OPEN_GUARD_MS = 320;

export type GiftDrawerPhase = 'closed' | 'open' | 'closing';

export interface UseGiftDrawerControllerOptions {
  autoCloseMs?: number;
  exitDurationMs?: number;
  paused?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

/**
 * Single-state, single-timer controller for the Jivlo Gift Drawer:
 * - Single primary state (`isOpen`) + smooth GPU slide phase (`open` -> `closing` -> `closed`)
 * - Stays open cleanly when opened so users can browse & tap gifts without instant self-dismissal
 * - Starts a cancelable 1000ms (1s) countdown once the user taps a gift
 * - Cancels & resets the 1000ms timer on every subsequent tap or interaction inside the drawer
 * - Prevents event bubbling out of the drawer to stage, fullscreen, or back navigation handlers
 */
export function useGiftDrawerController(options: UseGiftDrawerControllerOptions = {}) {
  const {
    autoCloseMs = GIFT_DRAWER_AUTO_CLOSE_MS,
    exitDurationMs = GIFT_DRAWER_EXIT_ANIMATION_MS,
    paused = false,
    onOpen,
    onClose,
  } = options;

  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [phase, setPhase] = useState<GiftDrawerPhase>('closed');

  const isOpenRef = useRef(false);
  const pausedRef = useRef(paused);
  const autoCloseArmedRef = useRef(false);
  const autoCloseTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const openedAtRef = useRef(0);
  const lastActivityAtRef = useRef(0);
  const lastMoveNotifyAtRef = useRef(0);
  const lastToggleAtRef = useRef(0);
  const activePointersRef = useRef<Set<number>>(new Set());
  const isTouchActiveRef = useRef(false);
  const onOpenRef = useRef(onOpen);
  const onCloseRef = useRef(onClose);

  onOpenRef.current = onOpen;
  onCloseRef.current = onClose;

  const clearAutoCloseTimer = useCallback(() => {
    if (autoCloseTimerRef.current !== null) {
      window.clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
  }, []);

  const clearExitTimer = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const close = useCallback(() => {
    clearAutoCloseTimer();
    autoCloseArmedRef.current = false;
    activePointersRef.current.clear();
    isTouchActiveRef.current = false;

    if (!isOpenRef.current) {
      return;
    }

    isOpenRef.current = false;
    setIsOpen(false);
    setPhase('closing');
    onCloseRef.current?.();

    clearExitTimer();
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      if (!isOpenRef.current) {
        setPhase('closed');
        setIsMounted(false);
      }
    }, exitDurationMs);
  }, [clearAutoCloseTimer, clearExitTimer, exitDurationMs]);

  const scheduleAutoClose = useCallback(
    (delayMs = autoCloseMs) => {
      clearAutoCloseTimer();
      if (
        !isOpenRef.current ||
        !autoCloseArmedRef.current ||
        pausedRef.current ||
        activePointersRef.current.size > 0 ||
        isTouchActiveRef.current
      ) {
        return;
      }

      const safeDelay = Math.max(20, delayMs);
      autoCloseTimerRef.current = window.setTimeout(() => {
        autoCloseTimerRef.current = null;
        if (
          !isOpenRef.current ||
          !autoCloseArmedRef.current ||
          pausedRef.current ||
          activePointersRef.current.size > 0 ||
          isTouchActiveRef.current
        ) {
          return;
        }

        const elapsedSinceActivity = performance.now() - lastActivityAtRef.current;
        if (elapsedSinceActivity < autoCloseMs - 15) {
          const remaining = Math.max(20, autoCloseMs - elapsedSinceActivity);
          scheduleAutoClose(remaining);
          return;
        }

        close();
      }, safeDelay);
    },
    [autoCloseMs, clearAutoCloseTimer, close]
  );

  const markActivity = useCallback(() => {
    if (!isOpenRef.current) return;
    lastActivityAtRef.current = performance.now();
    if (!autoCloseArmedRef.current) {
      clearAutoCloseTimer();
      return;
    }
    if (
      pausedRef.current ||
      activePointersRef.current.size > 0 ||
      isTouchActiveRef.current
    ) {
      clearAutoCloseTimer();
      return;
    }
    scheduleAutoClose(autoCloseMs);
  }, [autoCloseMs, clearAutoCloseTimer, scheduleAutoClose]);

  const markGiftInteraction = useCallback(() => {
    if (!isOpenRef.current) return;
    autoCloseArmedRef.current = true;
    lastActivityAtRef.current = performance.now();
    if (
      pausedRef.current ||
      activePointersRef.current.size > 0 ||
      isTouchActiveRef.current
    ) {
      clearAutoCloseTimer();
      return;
    }
    scheduleAutoClose(autoCloseMs);
  }, [autoCloseMs, clearAutoCloseTimer, scheduleAutoClose]);

  const open = useCallback(() => {
    clearExitTimer();
    clearAutoCloseTimer();
    autoCloseArmedRef.current = false;
    activePointersRef.current.clear();
    isTouchActiveRef.current = false;
    const now = performance.now();
    openedAtRef.current = now;
    lastActivityAtRef.current = now;

    const wasClosed = !isOpenRef.current;
    isOpenRef.current = true;
    setIsMounted(true);
    setPhase('open');
    setIsOpen(true);

    if (wasClosed) {
      onOpenRef.current?.();
    }
  }, [clearAutoCloseTimer, clearExitTimer]);

  const toggle = useCallback(() => {
    const now = performance.now();
    if (now - lastToggleAtRef.current < GIFT_DRAWER_TOGGLE_DEBOUNCE_MS) {
      return isOpenRef.current;
    }
    lastToggleAtRef.current = now;

    if (isOpenRef.current) {
      if (now - openedAtRef.current < GIFT_DRAWER_POST_OPEN_GUARD_MS) {
        return true;
      }
      close();
      return false;
    }
    open();
    return true;
  }, [close, open]);

  // Sync paused state (e.g. when Demo 3D preview, Insufficient Balance popup, or sending is active)
  useEffect(() => {
    pausedRef.current = paused;
    if (!isOpenRef.current) return;
    if (paused) {
      clearAutoCloseTimer();
    } else if (autoCloseArmedRef.current) {
      lastActivityAtRef.current = performance.now();
      scheduleAutoClose(autoCloseMs);
    }
  }, [autoCloseMs, clearAutoCloseTimer, paused, scheduleAutoClose]);

  // Global pointer/touch release cleanup when gesture moves outside drawer bounds
  useEffect(() => {
    if (!isOpen) return;

    const handleGlobalPointerRelease = (e: PointerEvent) => {
      if (activePointersRef.current.has(e.pointerId)) {
        activePointersRef.current.delete(e.pointerId);
        if (
          activePointersRef.current.size === 0 &&
          !isTouchActiveRef.current &&
          autoCloseArmedRef.current
        ) {
          lastActivityAtRef.current = performance.now();
          scheduleAutoClose(autoCloseMs);
        }
      }
    };

    const handleGlobalTouchRelease = (e: TouchEvent) => {
      if (e.touches.length === 0 && (isTouchActiveRef.current || activePointersRef.current.size > 0)) {
        isTouchActiveRef.current = false;
        activePointersRef.current.clear();
        if (autoCloseArmedRef.current) {
          lastActivityAtRef.current = performance.now();
          scheduleAutoClose(autoCloseMs);
        }
      }
    };

    const handleWindowBlur = () => {
      isTouchActiveRef.current = false;
      activePointersRef.current.clear();
      if (autoCloseArmedRef.current) {
        lastActivityAtRef.current = performance.now();
        scheduleAutoClose(autoCloseMs);
      }
    };

    window.addEventListener('pointerup', handleGlobalPointerRelease, true);
    window.addEventListener('pointercancel', handleGlobalPointerRelease, true);
    window.addEventListener('touchend', handleGlobalTouchRelease, true);
    window.addEventListener('touchcancel', handleGlobalTouchRelease, true);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('pointerup', handleGlobalPointerRelease, true);
      window.removeEventListener('pointercancel', handleGlobalPointerRelease, true);
      window.removeEventListener('touchend', handleGlobalTouchRelease, true);
      window.removeEventListener('touchcancel', handleGlobalTouchRelease, true);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [autoCloseMs, isOpen, scheduleAutoClose]);

  useEffect(() => {
    return () => {
      clearAutoCloseTimer();
      clearExitTimer();
    };
  }, [clearAutoCloseTimer, clearExitTimer]);

  const drawerEventProps = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      e.stopPropagation();
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      e.stopPropagation();
    },
    onTouchStart: (e: React.TouchEvent<HTMLElement>) => {
      e.stopPropagation();
    },
    onTouchEnd: (e: React.TouchEvent<HTMLElement>) => {
      e.stopPropagation();
    },
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      e.stopPropagation();
    },
    onPointerDownCapture: (e: React.PointerEvent<HTMLElement>) => {
      activePointersRef.current.add(e.pointerId);
      lastActivityAtRef.current = performance.now();
      clearAutoCloseTimer();
    },
    onPointerMoveCapture: (e: React.PointerEvent<HTMLElement>) => {
      const now = performance.now();
      if (e.pointerType === 'touch' || e.buttons > 0) {
        activePointersRef.current.add(e.pointerId);
        lastActivityAtRef.current = now;
        clearAutoCloseTimer();
        return;
      }
      if (now - lastMoveNotifyAtRef.current >= 140) {
        lastMoveNotifyAtRef.current = now;
        markActivity();
      }
    },
    onPointerUpCapture: (e: React.PointerEvent<HTMLElement>) => {
      activePointersRef.current.delete(e.pointerId);
      if (
        activePointersRef.current.size === 0 &&
        !isTouchActiveRef.current &&
        autoCloseArmedRef.current
      ) {
        lastActivityAtRef.current = performance.now();
        scheduleAutoClose(autoCloseMs);
      }
    },
    onPointerCancelCapture: (e: React.PointerEvent<HTMLElement>) => {
      activePointersRef.current.delete(e.pointerId);
      if (
        activePointersRef.current.size === 0 &&
        !isTouchActiveRef.current &&
        autoCloseArmedRef.current
      ) {
        lastActivityAtRef.current = performance.now();
        scheduleAutoClose(autoCloseMs);
      }
    },
    onTouchStartCapture: () => {
      isTouchActiveRef.current = true;
      lastActivityAtRef.current = performance.now();
      clearAutoCloseTimer();
    },
    onTouchMoveCapture: () => {
      isTouchActiveRef.current = true;
      lastActivityAtRef.current = performance.now();
      clearAutoCloseTimer();
    },
    onTouchEndCapture: (e: React.TouchEvent<HTMLElement>) => {
      if (e.touches.length === 0) {
        isTouchActiveRef.current = false;
        activePointersRef.current.clear();
        if (autoCloseArmedRef.current) {
          lastActivityAtRef.current = performance.now();
          scheduleAutoClose(autoCloseMs);
        }
      }
    },
    onTouchCancelCapture: () => {
      isTouchActiveRef.current = false;
      activePointersRef.current.clear();
      if (autoCloseArmedRef.current) {
        lastActivityAtRef.current = performance.now();
        scheduleAutoClose(autoCloseMs);
      }
    },
    onScrollCapture: () => {
      markActivity();
    },
    onWheelCapture: () => {
      markActivity();
    },
    onClickCapture: () => {
      markActivity();
    },
    onKeyDownCapture: () => {
      markActivity();
    },
    onFocusCapture: () => {
      markActivity();
    },
  };

  return {
    isOpen,
    isMounted,
    phase,
    open,
    close,
    toggle,
    markActivity,
    markGiftInteraction,
    drawerEventProps,
  };
}
