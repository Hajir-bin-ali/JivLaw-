import type { LipSyncFrame, LipSyncTrack, VisemeId } from './types';

interface VisemePreset {
  jawOpen: number;
  lipRound: number;
  lipWide: number;
  lipPress: number;
  tongueLift: number;
  f1: number;
  f2: number;
  voiced: boolean;
}

const VISEME_TABLE: Record<VisemeId, VisemePreset> = {
  SIL: { jawOpen: 0.0, lipRound: 0.0, lipWide: 0.0, lipPress: 0.1, tongueLift: 0.0, f1: 300, f2: 1200, voiced: false },
  AA: { jawOpen: 0.72, lipRound: 0.12, lipWide: 0.25, lipPress: 0.0, tongueLift: 0.15, f1: 730, f2: 1120, voiced: true },
  EE: { jawOpen: 0.34, lipRound: 0.0, lipWide: 0.78, lipPress: 0.0, tongueLift: 0.65, f1: 310, f2: 2250, voiced: true },
  IH: { jawOpen: 0.42, lipRound: 0.0, lipWide: 0.55, lipPress: 0.0, tongueLift: 0.52, f1: 420, f2: 1950, voiced: true },
  OH: { jawOpen: 0.58, lipRound: 0.76, lipWide: 0.0, lipPress: 0.0, tongueLift: 0.22, f1: 520, f2: 880, voiced: true },
  OU: { jawOpen: 0.28, lipRound: 0.95, lipWide: 0.0, lipPress: 0.0, tongueLift: 0.32, f1: 320, f2: 740, voiced: true },
  FV: { jawOpen: 0.14, lipRound: 0.0, lipWide: 0.28, lipPress: 0.55, tongueLift: 0.25, f1: 350, f2: 1650, voiced: false },
  MBP: { jawOpen: 0.02, lipRound: 0.05, lipWide: 0.0, lipPress: 0.92, tongueLift: 0.1, f1: 260, f2: 1050, voiced: true },
  WQ: { jawOpen: 0.24, lipRound: 0.85, lipWide: 0.0, lipPress: 0.0, tongueLift: 0.3, f1: 340, f2: 780, voiced: true },
  ROAR: { jawOpen: 0.96, lipRound: 0.34, lipWide: 0.32, lipPress: 0.0, tongueLift: 0.12, f1: 610, f2: 1040, voiced: true },
};

function charToViseme(ch: string, nextCh: string): { viseme: VisemeId; dur: number } {
  const c = ch.toLowerCase();
  const n = nextCh.toLowerCase();
  if (c === ' ' || c === ',') return { viseme: 'SIL', dur: 0.085 };
  if (c === '.' || c === '!' || c === '?') return { viseme: 'SIL', dur: 0.18 };
  if (c === 'a') return { viseme: 'AA', dur: 0.115 };
  if (c === 'e') return { viseme: 'EE', dur: 0.105 };
  if (c === 'i' || c === 'y') return { viseme: 'IH', dur: 0.105 };
  if (c === 'o') return { viseme: 'OH', dur: 0.115 };
  if (c === 'u') return { viseme: 'OU', dur: 0.115 };
  if (c === 'm' || c === 'b' || c === 'p') return { viseme: 'MBP', dur: 0.075 };
  if (c === 'f' || c === 'v') return { viseme: 'FV', dur: 0.08 };
  if (c === 'w' || c === 'q') return { viseme: 'WQ', dur: 0.085 };
  if ((c === 'n' && n === 'g') || c === 'l' || c === 'r' || c === 'd' || c === 't') {
    return { viseme: 'IH', dur: 0.072 };
  }
  if (c === 's' || c === 'z' || c === 'c' || c === 'j') {
    return { viseme: 'EE', dur: 0.075 };
  }
  return { viseme: 'AA', dur: 0.072 };
}

/**
 * Generates timed Phoneme-to-Viseme frames + matching multi-formant AudioBuffer
 * using OfflineAudioContext so sound & mouth motion share one deterministic timeline.
 */
export async function buildLipSyncTrackFromText(
  rawText: string,
  language: 'id' | 'en' | 'auto' = 'auto',
  basePitchHz = 128
): Promise<LipSyncTrack> {
  const text = rawText.trim() || 'Selamat datang di Jivlo Studio!';
  const frames: LipSyncFrame[] = [];
  let cursor = 0.08;

  frames.push({
    timeSec: 0,
    durationSec: 0.08,
    viseme: 'SIL',
    ...VISEME_TABLE.SIL,
    energy: 0,
    phonemeLabel: '_',
  });

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const nextCh = text[i + 1] || '';
    const mapped = charToViseme(ch, nextCh);
    const preset = VISEME_TABLE[mapped.viseme];
    const isEndPunct = ch === '!' || ch === '?';
    const boost = isEndPunct ? 1.15 : 1.0;

    frames.push({
      timeSec: cursor,
      durationSec: mapped.dur,
      viseme: mapped.viseme,
      jawOpen: Math.min(1, preset.jawOpen * boost),
      lipRound: preset.lipRound,
      lipWide: preset.lipWide,
      lipPress: preset.lipPress,
      tongueLift: preset.tongueLift,
      energy: mapped.viseme === 'SIL' ? 0.04 : 0.86,
      phonemeLabel: ch,
    });
    cursor += mapped.dur;
  }

  frames.push({
    timeSec: cursor,
    durationSec: 0.25,
    viseme: 'SIL',
    ...VISEME_TABLE.SIL,
    energy: 0,
    phonemeLabel: '_',
  });
  const totalDuration = Math.max(1.2, cursor + 0.25);

  // Render clean, low-noise multi-formant AudioBuffer locked 1:1 to `frames`
  let audioBuffer: AudioBuffer | null = null;
  if (typeof OfflineAudioContext !== 'undefined') {
    try {
      const sampleRate = 44100;
      const offCtx = new OfflineAudioContext(1, Math.ceil(totalDuration * sampleRate), sampleRate);

      const glottal = offCtx.createOscillator();
      glottal.type = 'sawtooth';
      glottal.frequency.setValueAtTime(basePitchHz, 0);

      const f1 = offCtx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.Q.value = 4.2;

      const f2 = offCtx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.Q.value = 5.0;

      const voiceGain = offCtx.createGain();
      voiceGain.gain.setValueAtTime(0.0001, 0);

      // Gentle breath/fricative air for unvoiced consonants
      const noiseBuf = offCtx.createBuffer(1, sampleRate, sampleRate);
      const nd = noiseBuf.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) nd[i] = (Math.random() * 2 - 1) * 0.22;
      const noiseSrc = offCtx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;
      const noiseFilter = offCtx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.value = 2400;
      const noiseGain = offCtx.createGain();
      noiseGain.gain.setValueAtTime(0.0001, 0);

      const comp = offCtx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 4;

      glottal.connect(f1);
      glottal.connect(f2);
      f1.connect(voiceGain);
      f2.connect(voiceGain);
      voiceGain.connect(comp);

      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(comp);
      comp.connect(offCtx.destination);

      for (let idx = 0; idx < frames.length; idx++) {
        const fr = frames[idx];
        const p = VISEME_TABLE[fr.viseme];
        const t = fr.timeSec;
        const intonation = 1 + Math.sin((t / totalDuration) * Math.PI * 2.5) * 0.14;
        glottal.frequency.linearRampToValueAtTime(basePitchHz * intonation, t + 0.02);
        f1.frequency.linearRampToValueAtTime(p.f1, t + 0.025);
        f2.frequency.linearRampToValueAtTime(p.f2, t + 0.025);

        if (fr.viseme === 'SIL') {
          voiceGain.gain.linearRampToValueAtTime(0.0001, t + 0.03);
          noiseGain.gain.linearRampToValueAtTime(0.0001, t + 0.03);
        } else if (p.voiced) {
          voiceGain.gain.linearRampToValueAtTime(0.42 * fr.energy, t + 0.022);
          noiseGain.gain.linearRampToValueAtTime(0.005, t + 0.022);
        } else {
          voiceGain.gain.linearRampToValueAtTime(0.08, t + 0.02);
          noiseGain.gain.linearRampToValueAtTime(0.22, t + 0.02);
        }
      }

      glottal.start(0);
      noiseSrc.start(0);
      glottal.stop(totalDuration);
      noiseSrc.stop(totalDuration);
      audioBuffer = await offCtx.startRendering();
    } catch {
      audioBuffer = null;
    }
  }

  return {
    sourceType: 'text_formant',
    scriptText: text,
    language,
    durationSec: totalDuration,
    frames,
    audioBuffer,
  };
}

/**
 * Analyzes an uploaded AudioBuffer (.mp3 / .wav / mic recording) via PCM RMS energy +
 * Zero-Crossing Rate (ZCR) spectral brightness proxy to drive real-time synced Visemes.
 */
export function buildLipSyncTrackFromAudioBuffer(
  audioBuffer: AudioBuffer,
  label = 'Audio Eksternal'
): LipSyncTrack {
  const ch = audioBuffer.getChannelData(0);
  const sr = audioBuffer.sampleRate;
  const frameDur = 1 / 45; // 45 Hz analysis cadence
  const samplesPerFrame = Math.max(256, Math.floor(sr * frameDur));
  const frames: LipSyncFrame[] = [];

  for (let offset = 0; offset < ch.length; offset += samplesPerFrame) {
    const end = Math.min(ch.length, offset + samplesPerFrame);
    let sumSq = 0;
    let zc = 0;
    let prev = ch[offset] || 0;
    for (let i = offset; i < end; i++) {
      const s = ch[i];
      sumSq += s * s;
      if ((s >= 0 && prev < 0) || (s < 0 && prev >= 0)) zc++;
      prev = s;
    }
    const n = Math.max(1, end - offset);
    const rms = Math.sqrt(sumSq / n);
    const zcr = zc / n;
    const normEnergy = Math.min(1, rms * 3.8);

    let viseme: VisemeId = 'SIL';
    if (normEnergy < 0.06) viseme = 'SIL';
    else if (normEnergy > 0.78) viseme = 'ROAR';
    else if (zcr > 0.16) viseme = 'EE';
    else if (zcr < 0.045) viseme = 'OU';
    else if (normEnergy > 0.44) viseme = 'AA';
    else viseme = 'OH';

    const p = VISEME_TABLE[viseme];
    const t = offset / sr;
    frames.push({
      timeSec: t,
      durationSec: frameDur,
      viseme,
      jawOpen: Math.min(1, p.jawOpen * (0.45 + normEnergy * 0.85)),
      lipRound: p.lipRound,
      lipWide: p.lipWide,
      lipPress: p.lipPress,
      tongueLift: p.tongueLift,
      energy: normEnergy,
      phonemeLabel: viseme,
    });
  }

  return {
    sourceType: 'audio_pcm',
    scriptText: label,
    language: 'auto',
    durationSec: audioBuffer.duration,
    frames,
    audioBuffer,
  };
}

/**
 * Samples smooth co-articulated mouth & lip targets at exact `masterTimeSec - latencyOffsetSec`.
 */
export function sampleVisemeAt(
  frames: LipSyncFrame[],
  masterTimeSec: number,
  latencyOffsetSec = 0
): {
  viseme: VisemeId;
  jawOpen: number;
  lipRound: number;
  lipWide: number;
  lipPress: number;
  tongueLift: number;
} {
  if (frames.length === 0) {
    return { viseme: 'SIL', jawOpen: 0, lipRound: 0, lipWide: 0, lipPress: 0, tongueLift: 0 };
  }
  const t = Math.max(0, masterTimeSec - latencyOffsetSec);

  let lo = 0;
  let hi = frames.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (frames[mid].timeSec <= t) lo = mid;
    else hi = mid - 1;
  }

  const cur = frames[lo];
  const nxt = frames[Math.min(frames.length - 1, lo + 1)];
  const span = Math.max(0.02, cur.durationSec);
  const blend = Math.min(1, Math.max(0, (t - cur.timeSec) / span));
  const smooth = blend * blend * (3 - 2 * blend);
  const lerp = (a: number, b: number) => a + (b - a) * smooth;

  return {
    viseme: cur.viseme,
    jawOpen: lerp(cur.jawOpen, nxt.jawOpen),
    lipRound: lerp(cur.lipRound, nxt.lipRound),
    lipWide: lerp(cur.lipWide, nxt.lipWide),
    lipPress: lerp(cur.lipPress, nxt.lipPress),
    tongueLift: lerp(cur.tongueLift, nxt.tongueLift),
  };
}
