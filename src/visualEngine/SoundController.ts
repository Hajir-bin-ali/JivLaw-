import { getSharedGiftAudioContext, playGiftSoundEffect } from '../utils/giftSoundEngine';
import { buildLipSyncTrackFromAudioBuffer } from './LipSyncEngine';
import type { LipSyncTrack, VisualAssetStatus } from './types';

export interface SoundPlaybackHandle {
  stop: () => void;
  setVolume: (vol: number) => void;
  setMuted: (muted: boolean) => void;
  getSourceType: () => VisualAssetStatus['audioSource'];
  getMasterAudioTimeSec: () => number | null;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const u = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return u * u * (3 - 2 * u);
}

/**
 * SoundController
 * Master-timeline Web Audio API controller supporting:
 * - User-interaction-safe audio unlock & calibrated outputLatency reporting
 * - MediaStreamAudioDestinationNode tap for deterministic Canvas+Audio video export
 * - Lip-Sync AudioBuffer playback & AudioBuffer PCM decoding from external audio files
 * - Procedural Lion Roar + Footsteps + Sonic Energy Wave harmonic synthesis
 */
export class SoundController {
  private volume = 0.8;
  private muted = false;
  private activeHandles = new Set<SoundPlaybackHandle>();
  private exportDest: MediaStreamAudioDestinationNode | null = null;

  public setVolume(next: number): void {
    this.volume = clamp01(next);
    for (const h of this.activeHandles) {
      h.setVolume(this.volume);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    for (const h of this.activeHandles) {
      h.setMuted(muted);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockFromUserInteraction(): AudioContext | null {
    return getSharedGiftAudioContext();
  }

  public getAudioLatencySec(): number {
    const ctx = getSharedGiftAudioContext();
    if (!ctx) return 0;
    const base = typeof ctx.baseLatency === 'number' ? ctx.baseLatency : 0;
    const out = typeof (ctx as AudioContext & { outputLatency?: number }).outputLatency === 'number'
      ? (ctx as AudioContext & { outputLatency: number }).outputLatency
      : 0;
    return Math.max(0, Math.min(0.25, base + out));
  }

  public ensureExportAudioDestination(): MediaStreamAudioDestinationNode | null {
    const ctx = getSharedGiftAudioContext();
    if (!ctx || typeof ctx.createMediaStreamDestination !== 'function') return null;
    if (!this.exportDest) {
      this.exportDest = ctx.createMediaStreamDestination();
    }
    return this.exportDest;
  }

  public async decodeAudioUrlToTrack(url: string, label?: string): Promise<LipSyncTrack | null> {
    const ctx = getSharedGiftAudioContext() || (typeof AudioContext !== 'undefined' ? new AudioContext() : null);
    if (!ctx) return null;
    try {
      const resp = await fetch(url);
      const arr = await resp.arrayBuffer();
      const buf = await ctx.decodeAudioData(arr);
      return buildLipSyncTrackFromAudioBuffer(buf, label || 'Audio Eksternal');
    } catch {
      return null;
    }
  }

  /**
   * Plays a pre-rendered or decoded AudioBuffer cleanly through dynamics compressor + highpass noise guard,
   * exposing `getMasterAudioTimeSec()` so visual animation stays sample-accurate with audio.
   */
  public playAudioBuffer(
    buffer: AudioBuffer,
    options: {
      offsetSec?: number;
      muted?: boolean;
      volume?: number;
      sourceType?: VisualAssetStatus['audioSource'];
      routeToExportDest?: boolean;
    } = {}
  ): SoundPlaybackHandle {
    const ctx = getSharedGiftAudioContext();
    const srcType = options.sourceType ?? 'text_formant_audio';
    if (!ctx || ctx.state !== 'running') {
      return {
        stop: () => undefined,
        setVolume: () => undefined,
        setMuted: () => undefined,
        getSourceType: () => srcType,
        getMasterAudioTimeSec: () => null,
      };
    }

    const effectiveMuted = Boolean(options.muted ?? this.muted);
    const effectiveVol = clamp01(options.volume ?? this.volume);
    const offset = Math.max(0, Math.min(buffer.duration - 0.02, options.offsetSec ?? 0));

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 65;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(effectiveMuted ? 0.0001 : 0.85 * effectiveVol, ctx.currentTime);

    source.connect(hp);
    hp.connect(comp);
    comp.connect(masterGain);
    masterGain.connect(ctx.destination);
    if (options.routeToExportDest && this.exportDest) {
      masterGain.connect(this.exportDest);
    }

    const startedAtCtxTime = ctx.currentTime;
    source.start(startedAtCtxTime, offset);

    let stopped = false;
    const handle: SoundPlaybackHandle = {
      stop: () => {
        if (stopped) return;
        stopped = true;
        try {
          source.stop();
          masterGain.disconnect();
        } catch {
          // ignore
        }
        this.activeHandles.delete(handle);
      },
      setVolume: (v) => {
        try {
          masterGain.gain.setTargetAtTime(0.85 * clamp01(v), ctx.currentTime, 0.03);
        } catch {
          // ignore
        }
      },
      setMuted: (m) => {
        try {
          masterGain.gain.setTargetAtTime(m ? 0.0001 : 0.85 * this.volume, ctx.currentTime, 0.03);
        } catch {
          // ignore
        }
      },
      getSourceType: () => srcType,
      getMasterAudioTimeSec: () => (stopped ? null : offset + Math.max(0, ctx.currentTime - startedAtCtxTime)),
    };

    source.onended = () => {
      this.activeHandles.delete(handle);
    };

    this.activeHandles.add(handle);
    return handle;
  }

  public getLegendaryRoarEnvelope(tSec: number): number {
    const growl = smoothstep(2.92, 3.18, tSec) * (1 - smoothstep(3.38, 3.6, tSec)) * 0.24;
    const roarAttack = smoothstep(3.4, 3.68, tSec);
    const roarSustain = 1 - smoothstep(5.32, 5.88, tSec);
    const subPulse = 0.9 + 0.1 * Math.sin(tSec * 19.0);
    return clamp01(Math.max(growl, roarAttack * roarSustain * subPulse));
  }

  public playGiftChime(giftCode: string, category?: string, unitCoins = 1): void {
    if (this.muted || this.volume <= 0.01) return;
    playGiftSoundEffect(giftCode, category, unitCoins, false);
  }

  public playLegendaryLionRoar(options: {
    muted?: boolean;
    volume?: number;
    externalAudioUrl?: string;
    durationSec?: number;
    routeToExportDest?: boolean;
  } = {}): SoundPlaybackHandle {
    const effectiveMuted = Boolean(options.muted ?? this.muted);
    const effectiveVol = clamp01(options.volume ?? this.volume);
    const durationSec = Math.max(4.5, options.durationSec ?? 6.2);

    if (effectiveMuted || effectiveVol <= 0.005) {
      return {
        stop: () => undefined,
        setVolume: () => undefined,
        setMuted: () => undefined,
        getSourceType: () =>
          options.externalAudioUrl ? 'external_audio' : 'procedural_web_audio',
        getMasterAudioTimeSec: () => null,
      };
    }

    if (options.externalAudioUrl && typeof Audio !== 'undefined') {
      try {
        const audioEl = new Audio(options.externalAudioUrl);
        audioEl.volume = effectiveVol;
        audioEl.currentTime = 0;
        let stopped = false;

        audioEl.play().catch(() => {
          if (!stopped) {
            this.startProceduralLionRoar(effectiveVol, durationSec, options.routeToExportDest);
          }
        });

        const handle: SoundPlaybackHandle = {
          stop: () => {
            stopped = true;
            try {
              audioEl.pause();
              audioEl.currentTime = 0;
            } catch {
              // ignore
            }
            this.activeHandles.delete(handle);
          },
          setVolume: (v) => {
            audioEl.volume = clamp01(v);
          },
          setMuted: (m) => {
            audioEl.muted = m;
          },
          getSourceType: () => 'external_audio',
          getMasterAudioTimeSec: () => (stopped ? null : audioEl.currentTime),
        };
        this.activeHandles.add(handle);
        return handle;
      } catch {
        // Fallback below
      }
    }

    return this.startProceduralLionRoar(effectiveVol, durationSec, options.routeToExportDest);
  }

  private startProceduralLionRoar(
    initialVol: number,
    durationSec: number,
    routeToExportDest = false
  ): SoundPlaybackHandle {
    const ctx = getSharedGiftAudioContext();
    if (!ctx || ctx.state !== 'running') {
      return {
        stop: () => undefined,
        setVolume: () => undefined,
        setMuted: () => undefined,
        getSourceType: () => 'procedural_web_audio',
        getMasterAudioTimeSec: () => null,
      };
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.72 * initialVol, ctx.currentTime);
    masterGain.connect(ctx.destination);
    if (routeToExportDest && this.exportDest) {
      masterGain.connect(this.exportDest);
    }

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -13;
    comp.knee.value = 16;
    comp.ratio.value = 4.5;
    comp.attack.value = 0.005;
    comp.release.value = 0.2;
    comp.connect(masterGain);

    const noiseLen = Math.max(1, Math.floor(ctx.sampleRate * 2.5));
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < noiseLen; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + w * 0.03;
      b1 = 0.982 * b1 + w * 0.035;
      b2 = 0.94 * b2 + w * 0.05;
      nd[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.16) * 1.4));
    }

    const t0 = ctx.currentTime;

    const breeze = ctx.createBufferSource();
    breeze.buffer = noiseBuf;
    breeze.loop = true;
    const bFilter = ctx.createBiquadFilter();
    bFilter.type = 'bandpass';
    bFilter.frequency.setValueAtTime(300, t0);
    bFilter.frequency.linearRampToValueAtTime(540, t0 + 3.6);
    bFilter.frequency.linearRampToValueAtTime(280, t0 + durationSec);
    bFilter.Q.value = 0.85;
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.0001, t0);
    bGain.gain.linearRampToValueAtTime(0.11, t0 + 0.45);
    bGain.gain.linearRampToValueAtTime(0.2, t0 + 3.8);
    bGain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
    breeze.connect(bFilter);
    bFilter.connect(bGain);
    bGain.connect(comp);
    breeze.start(t0);
    breeze.stop(t0 + durationSec);

    const stepTimes = [0.78, 1.24, 1.7, 2.16, 2.62];
    stepTimes.forEach((stepSec, idx) => {
      const st = t0 + stepSec;
      const stepOsc = ctx.createOscillator();
      stepOsc.type = 'triangle';
      stepOsc.frequency.setValueAtTime(92 + idx * 4, st);
      stepOsc.frequency.exponentialRampToValueAtTime(34, st + 0.15);
      const stepGain = ctx.createGain();
      stepGain.gain.setValueAtTime(0.0001, st);
      stepGain.gain.linearRampToValueAtTime(0.24 + idx * 0.025, st + 0.014);
      stepGain.gain.exponentialRampToValueAtTime(0.0001, st + 0.18);
      stepOsc.connect(stepGain);
      stepGain.connect(comp);
      stepOsc.start(st);
      stepOsc.stop(st + 0.2);

      const grassBrush = ctx.createBufferSource();
      grassBrush.buffer = noiseBuf;
      const gFilt = ctx.createBiquadFilter();
      gFilt.type = 'bandpass';
      gFilt.frequency.setValueAtTime(520, st);
      gFilt.Q.value = 1.2;
      const gGain = ctx.createGain();
      gGain.gain.setValueAtTime(0.0001, st);
      gGain.gain.linearRampToValueAtTime(0.1, st + 0.02);
      gGain.gain.exponentialRampToValueAtTime(0.0001, st + 0.15);
      grassBrush.connect(gFilt);
      gFilt.connect(gGain);
      gGain.connect(comp);
      grassBrush.start(st);
      grassBrush.stop(st + 0.17);
    });

    const gStart = t0 + 2.92;
    const growlOsc = ctx.createOscillator();
    growlOsc.type = 'sawtooth';
    growlOsc.frequency.setValueAtTime(52, gStart);
    growlOsc.frequency.linearRampToValueAtTime(68, gStart + 0.5);
    const growlFilt = ctx.createBiquadFilter();
    growlFilt.type = 'lowpass';
    growlFilt.frequency.setValueAtTime(220, gStart);
    growlFilt.Q.value = 2.6;
    const growlGain = ctx.createGain();
    growlGain.gain.setValueAtTime(0.0001, gStart);
    growlGain.gain.linearRampToValueAtTime(0.26, gStart + 0.24);
    growlGain.gain.exponentialRampToValueAtTime(0.0001, gStart + 0.58);
    growlOsc.connect(growlFilt);
    growlFilt.connect(growlGain);
    growlGain.connect(comp);
    growlOsc.start(gStart);
    growlOsc.stop(gStart + 0.62);

    const rStart = t0 + 3.42;
    const rDur = 2.46;

    const glottal = ctx.createOscillator();
    glottal.type = 'sawtooth';
    glottal.frequency.setValueAtTime(84, rStart);
    glottal.frequency.exponentialRampToValueAtTime(132, rStart + 0.36);
    glottal.frequency.exponentialRampToValueAtTime(66, rStart + 1.98);
    glottal.frequency.exponentialRampToValueAtTime(44, rStart + rDur);

    const raspLfo = ctx.createOscillator();
    raspLfo.type = 'sine';
    raspLfo.frequency.setValueAtTime(28, rStart);
    raspLfo.frequency.linearRampToValueAtTime(15, rStart + rDur);
    const raspGain = ctx.createGain();
    raspGain.gain.value = 21;
    raspLfo.connect(raspGain);
    raspGain.connect(glottal.frequency);

    const subOsc = ctx.createOscillator();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(42, rStart);
    subOsc.frequency.exponentialRampToValueAtTime(58, rStart + 0.4);
    subOsc.frequency.exponentialRampToValueAtTime(32, rStart + rDur);

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(220, rStart);
    f1.frequency.linearRampToValueAtTime(310, rStart + 0.44);
    f1.frequency.linearRampToValueAtTime(175, rStart + rDur);
    f1.Q.value = 2.5;

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(530, rStart);
    f2.frequency.linearRampToValueAtTime(720, rStart + 0.42);
    f2.frequency.linearRampToValueAtTime(390, rStart + rDur);
    f2.Q.value = 2.7;

    const roarEnv = ctx.createGain();
    roarEnv.gain.setValueAtTime(0.0001, rStart);
    roarEnv.gain.linearRampToValueAtTime(0.68, rStart + 0.24);
    roarEnv.gain.setValueAtTime(0.64, rStart + 1.45);
    roarEnv.gain.exponentialRampToValueAtTime(0.0001, rStart + rDur);

    const subEnv = ctx.createGain();
    subEnv.gain.setValueAtTime(0.0001, rStart);
    subEnv.gain.linearRampToValueAtTime(0.52, rStart + 0.26);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, rStart + rDur);

    glottal.connect(f1);
    glottal.connect(f2);
    f1.connect(roarEnv);
    f2.connect(roarEnv);
    roarEnv.connect(comp);
    subOsc.connect(subEnv);
    subEnv.connect(comp);

    const wStart = t0 + 3.48;
    const waveAir = ctx.createBufferSource();
    waveAir.buffer = noiseBuf;
    waveAir.loop = true;
    const waveFilt = ctx.createBiquadFilter();
    waveFilt.type = 'bandpass';
    waveFilt.frequency.setValueAtTime(360, wStart);
    waveFilt.frequency.exponentialRampToValueAtTime(1420, wStart + 0.55);
    waveFilt.frequency.exponentialRampToValueAtTime(390, wStart + 2.15);
    waveFilt.Q.value = 1.6;
    const waveEnv = ctx.createGain();
    waveEnv.gain.setValueAtTime(0.0001, wStart);
    waveEnv.gain.linearRampToValueAtTime(0.32, wStart + 0.3);
    waveEnv.gain.exponentialRampToValueAtTime(0.0001, wStart + 2.2);
    waveAir.connect(waveFilt);
    waveFilt.connect(waveEnv);
    waveEnv.connect(comp);

    const chord = [293.66, 440.0, 587.33];
    for (const freq of chord) {
      const shimmer = ctx.createOscillator();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(freq, wStart);
      shimmer.frequency.exponentialRampToValueAtTime(freq * 1.12, wStart + 0.78);
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.0001, wStart);
      sGain.gain.linearRampToValueAtTime(0.075, wStart + 0.22);
      sGain.gain.exponentialRampToValueAtTime(0.0001, wStart + 1.9);
      shimmer.connect(sGain);
      sGain.connect(comp);
      shimmer.start(wStart);
      shimmer.stop(wStart + 1.95);
    }

    glottal.start(rStart);
    subOsc.start(rStart);
    raspLfo.start(rStart);
    waveAir.start(wStart);

    const stopAt = rStart + rDur + 0.05;
    glottal.stop(stopAt);
    subOsc.stop(stopAt);
    raspLfo.stop(stopAt);
    waveAir.stop(wStart + 2.25);

    let stopped = false;
    const handle: SoundPlaybackHandle = {
      stop: () => {
        stopped = true;
        try {
          masterGain.gain.cancelScheduledValues(ctx.currentTime);
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
          window.setTimeout(() => {
            try {
              masterGain.disconnect();
              comp.disconnect();
            } catch {
              // ignore
            }
          }, 160);
        } catch {
          // ignore
        }
        this.activeHandles.delete(handle);
      },
      setVolume: (v) => {
        try {
          masterGain.gain.setTargetAtTime(0.72 * clamp01(v), ctx.currentTime, 0.04);
        } catch {
          // ignore
        }
      },
      setMuted: (m) => {
        try {
          masterGain.gain.setTargetAtTime(m ? 0.0001 : 0.72 * this.volume, ctx.currentTime, 0.04);
        } catch {
          // ignore
        }
      },
      getSourceType: () => 'procedural_web_audio',
      getMasterAudioTimeSec: () => (stopped ? null : Math.max(0, ctx.currentTime - t0)),
    };

    this.activeHandles.add(handle);
    return handle;
  }

  public stopAll(): void {
    for (const h of Array.from(this.activeHandles)) {
      h.stop();
    }
    this.activeHandles.clear();
  }
}

export const sharedSoundController = new SoundController();
