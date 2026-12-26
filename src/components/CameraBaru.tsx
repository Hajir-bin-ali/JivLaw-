import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraBaruFacing = 'user' | 'environment';

export interface CameraBaruProps {
  facing?: CameraBaruFacing;
  onToggleFacing?: () => void;
  hideDefaultFlipButton?: boolean;
  embedded?: boolean;
  hidden?: boolean;
  retryKey?: number;
  onVideoRef?: (el: HTMLVideoElement | null) => void;
  onStreamChange?: (stream: MediaStream | null) => void;
  onError?: (err: unknown) => void;
  onClick?: () => void;
  onDoubleClick?: () => void;
}

export default function CameraBaru({
  facing,
  onToggleFacing,
  hideDefaultFlipButton = false,
  embedded = false,
  hidden = false,
  retryKey = 0,
  onVideoRef,
  onStreamChange,
  onError,
  onClick,
  onDoubleClick,
}: CameraBaruProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [internalFacing, setInternalFacing] = useState<CameraBaruFacing>('user');
  const activeFacing = facing ?? internalFacing;

  const onVideoRefStable = useRef(onVideoRef);
  const onStreamChangeStable = useRef(onStreamChange);
  const onErrorStable = useRef(onError);
  onVideoRefStable.current = onVideoRef;
  onStreamChangeStable.current = onStreamChange;
  onErrorStable.current = onError;

  const setVideoNode = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    onVideoRefStable.current?.(el);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: activeFacing },
      });

      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      onStreamChangeStable.current?.(stream);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    }

    start().catch((err) => {
      if (!cancelled) {
        onErrorStable.current?.(err);
      }
    });

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      onStreamChangeStable.current?.(null);
    };
  }, [activeFacing, retryKey]);

  const handleFlip = () => {
    if (onToggleFacing) {
      onToggleFacing();
    } else {
      setInternalFacing((prev) => (prev === 'user' ? 'environment' : 'user'));
    }
  };

  return (
    <div
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      style={{
        position: embedded ? 'absolute' : 'fixed',
        inset: 0,
        width: '100%',
        height: embedded ? '100%' : '100dvh',
        overflow: 'hidden',
        background: '#000',
      }}
    >
      <video
        ref={setVideoNode}
        autoPlay
        playsInline
        muted
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: activeFacing === 'user' ? 'scaleX(-1)' : 'none',
          opacity: hidden ? 0 : 1,
        }}
      />
      {!hideDefaultFlipButton && (
        <button
          type="button"
          onClick={handleFlip}
          style={{
            position: 'absolute',
            right: 16,
            top: 120,
            zIndex: 10,
          }}
        >
          Balik
        </button>
      )}
    </div>
  );
}
