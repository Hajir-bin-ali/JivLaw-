import React, { useRef, useState } from 'react';
import { Scissors } from 'lucide-react';
import { useI18n } from '../i18n';
import { formatAudioClock } from '../utils/personalAudio';

interface PersonalAudioTimelineProps {
  trackTitle: string;
  trackDuration: number;
  videoDuration: number;
  videoCurrentOffset: number;
  audioTrimStart: number;
  audioTrimEnd: number;
  audioOffsetSeconds: number;
  onChangeTrimStart: (val: number) => void;
  onChangeTrimEnd: (val: number) => void;
  onChangeOffsetSeconds: (val: number) => void;
  onMatchVideoDuration: () => void;
}

export const PersonalAudioTimeline: React.FC<PersonalAudioTimelineProps> = ({
  trackTitle,
  trackDuration,
  videoDuration,
  videoCurrentOffset,
  audioTrimStart,
  audioTrimEnd,
  audioOffsetSeconds,
  onChangeTrimStart,
  onChangeTrimEnd,
  onChangeOffsetSeconds,
  onMatchVideoDuration,
}) => {
  const { t, fmt } = useI18n();
  const trackRailRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ clientX: number; initialOffset: number }>({
    clientX: 0,
    initialOffset: 0,
  });

  const safeVideoDur = Math.max(1, videoDuration);
  const safeTrackDur = Math.max(0.5, trackDuration);
  const selectedClipDur = Math.max(0.5, audioTrimEnd - audioTrimStart);
  const maxOffset = Math.max(0, Number((safeVideoDur - 0.5).toFixed(1)));
  const clampedOffset = Math.max(0, Math.min(maxOffset, audioOffsetSeconds));

  const leftPct = Math.min(95, (clampedOffset / safeVideoDur) * 100);
  const visibleClipDur = Math.min(selectedClipDur, Math.max(0.3, safeVideoDur - clampedOffset));
  const widthPct = Math.max(8, Math.min(100 - leftPct, (visibleClipDur / safeVideoDur) * 100));
  const playheadPct = Math.max(0, Math.min(100, (videoCurrentOffset / safeVideoDur) * 100));

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      clientX: e.clientX,
      initialOffset: clampedOffset,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !trackRailRef.current) return;
    const rect = trackRailRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const deltaSec = (dx / rect.width) * safeVideoDur;
    const next = Math.max(0, Math.min(maxOffset, dragStartRef.current.initialOffset + deltaSec));
    onChangeOffsetSeconds(Number(next.toFixed(1)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="space-y-3 pt-2 border-t border-white/10">
      {/* Match video duration quick action + readout */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-slate-300 tabular-nums">
          {fmt(t.editor.audioClipReadout, {
            start: formatAudioClock(audioTrimStart),
            end: formatAudioClock(audioTrimEnd),
            dur: `${selectedClipDur.toFixed(1)}${t.common.secondsShort}`,
          })}
        </p>
        <button
          type="button"
          onClick={onMatchVideoDuration}
          className="min-h-[38px] px-3 rounded-xl bg-cyan-400/15 hover:bg-cyan-400/25 border border-cyan-300/40 text-xs font-semibold text-cyan-100 inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
        >
          <Scissors className="w-3.5 h-3.5 text-cyan-300" />
          {t.editor.matchVideoDurBtn}
        </button>
      </div>

      {/* Trim Start & End Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block text-xs text-slate-200 tabular-nums">
          {fmt(t.editor.audioStartLabel, { time: formatAudioClock(audioTrimStart) })}
          <input
            type="range"
            min={0}
            max={Math.max(0, Number((audioTrimEnd - 0.5).toFixed(1)))}
            step={0.1}
            value={audioTrimStart}
            onChange={(e) => onChangeTrimStart(Number(e.target.value))}
            className="w-full accent-cyan-400 mt-1"
          />
        </label>

        <label className="block text-xs text-slate-200 tabular-nums">
          {fmt(t.editor.audioEndLabel, { time: formatAudioClock(audioTrimEnd) })}
          <input
            type="range"
            min={Math.min(safeTrackDur, Number((audioTrimStart + 0.5).toFixed(1)))}
            max={safeTrackDur}
            step={0.1}
            value={audioTrimEnd}
            onChange={(e) => onChangeTrimEnd(Number(e.target.value))}
            className="w-full accent-fuchsia-400 mt-1"
          />
        </label>
      </div>

      {/* Draggable Timeline Bar */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-white">{t.editor.audioTimelineTitle}</span>
          <span className="text-cyan-200 font-medium tabular-nums shrink-0">
            {fmt(t.editor.audioOffsetReadout, { sec: clampedOffset.toFixed(1) })}
          </span>
        </div>
        <p className="text-[11px] text-slate-300">{t.editor.audioTimelineHint}</p>

        <div
          ref={trackRailRef}
          dir="ltr"
          className="relative h-12 rounded-xl bg-slate-950/60 border border-white/15 overflow-hidden select-none"
        >
          {/* Subtle ruler ticks */}
          <div className="absolute inset-0 flex justify-between px-2 py-1 pointer-events-none text-[10px] text-slate-400 tabular-nums">
            <span>0{t.common.secondsShort}</span>
            <span>{(safeVideoDur / 2).toFixed(1)}{t.common.secondsShort}</span>
            <span>{safeVideoDur.toFixed(1)}{t.common.secondsShort}</span>
          </div>

          {/* Draggable Music Block */}
          <div
            role="slider"
            aria-label={t.editor.audioTimelineTitle}
            aria-valuemin={0}
            aria-valuemax={maxOffset}
            aria-valuenow={clampedOffset}
            tabIndex={0}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
            className={`touch-none absolute bottom-1.5 top-4 rounded-lg px-2 flex items-center cursor-grab active:cursor-grabbing border transition-shadow ${
              dragging
                ? 'bg-gradient-to-r from-cyan-400/55 via-purple-500/55 to-pink-500/55 border-cyan-200 shadow-[0_0_14px_rgba(34,211,238,0.55)]'
                : 'bg-gradient-to-r from-cyan-500/35 via-purple-500/35 to-pink-500/35 border-cyan-300/60'
            }`}
          >
            <span className="text-[10px] font-semibold text-white truncate">{trackTitle}</span>
          </div>

          {/* Current Video Playhead Needle */}
          <div
            style={{ left: `${playheadPct}%` }}
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_#fff]"
          />
        </div>

        {/* Fine Timeline Position Slider for accessible precision */}
        <input
          dir="ltr"
          type="range"
          min={0}
          max={maxOffset}
          step={0.1}
          value={clampedOffset}
          aria-label={t.editor.audioTimelineTitle}
          onChange={(e) => onChangeOffsetSeconds(Number(e.target.value))}
          className="w-full accent-purple-400"
        />
      </div>
    </div>
  );
};
