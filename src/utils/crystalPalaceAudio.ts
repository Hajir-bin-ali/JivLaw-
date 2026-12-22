import { getSharedGiftAudioContext } from './giftSoundEngine';

export interface CrystalPalaceAudioHandle {
  stop: () => void;
  setMuted: (muted: boolean) => void;
}

/**
 * 5.0-second cinematic LIVE gift soundtrack for Crystal Palace (25,000 Star):
 * - 0.00s - 0.90s: Dramatic WHOOSH + luminous golden chime DING
 * - 0.25s - 4.55s: Epic orchestral fantasy swell, soft choir, cascading harp,
 *                  soothing waterfall ambience, and sparkling crystal chimes
 * - 4.05s - 5.00s: Finale sparkle burst + cinematic bass boom
 * - Strictly instrumental & SFX (zero dialogue)
 */
export function playCrystalPalaceAudio(options: {
  muted?: boolean;
  volume?: number;
} = {}): CrystalPalaceAudioHandle {
  const muted = Boolean(options.muted);
  const volume = Math.max(0, Math.min(1, options.volume ?? 0.85));

  if (muted || volume <= 0.005) {
    return {
      stop: () => undefined,
      setMuted: () => undefined,
    };
  }

  const ctx = getSharedGiftAudioContext();
  if (!ctx) {
    return {
      stop: () => undefined,
      setMuted: () => undefined,
    };
  }

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => undefined);
  }

  let stopped = false;
  const nodesToStop: Array<{ stop: (when?: number) => void }> = [];

  try {
    const t0 = ctx.currentTime + 0.01;
    const durationSec = 5.0;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-13, t0);
    comp.knee.setValueAtTime(18, t0);
    comp.ratio.setValueAtTime(4, t0);
    comp.attack.setValueAtTime(0.004, t0);
    comp.release.setValueAtTime(0.22, t0);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, t0);
    masterGain.gain.linearRampToValueAtTime(0.55 * volume, t0 + 0.08);
    masterGain.gain.setValueAtTime(0.55 * volume, t0 + 4.55);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.98);

    comp.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Reusable warm pink/white noise buffer (2.5s) for Whoosh + Waterfall
    const noiseLen = Math.max(1, Math.floor(ctx.sampleRate * 2.5));
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < noiseLen; i += 1) {
      const w = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + w * 0.03;
      b1 = 0.98 * b1 + w * 0.04;
      b2 = 0.93 * b2 + w * 0.05;
      nd[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.22) * 1.35));
    }

    // ------------------------------------------------------------------
    // 1. 0.00s - 0.85s: Opening WHOOSH + Sub Impact
    // ------------------------------------------------------------------
    const whooshSrc = ctx.createBufferSource();
    whooshSrc.buffer = noiseBuf;
    const whooshFilt = ctx.createBiquadFilter();
    whooshFilt.type = 'bandpass';
    whooshFilt.Q.setValueAtTime(1.5, t0);
    whooshFilt.frequency.setValueAtTime(150, t0);
    whooshFilt.frequency.exponentialRampToValueAtTime(2400, t0 + 0.28);
    whooshFilt.frequency.exponentialRampToValueAtTime(420, t0 + 0.85);
    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0.0001, t0);
    whooshGain.gain.linearRampToValueAtTime(0.42, t0 + 0.18);
    whooshGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.86);
    whooshSrc.connect(whooshFilt);
    whooshFilt.connect(whooshGain);
    whooshGain.connect(comp);
    whooshSrc.start(t0);
    whooshSrc.stop(t0 + 0.9);
    nodesToStop.push(whooshSrc);

    const openSub = ctx.createOscillator();
    openSub.type = 'sine';
    openSub.frequency.setValueAtTime(140, t0 + 0.12);
    openSub.frequency.exponentialRampToValueAtTime(48, t0 + 0.65);
    const openSubGain = ctx.createGain();
    openSubGain.gain.setValueAtTime(0.0001, t0 + 0.12);
    openSubGain.gain.linearRampToValueAtTime(0.32, t0 + 0.17);
    openSubGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
    openSub.connect(openSubGain);
    openSubGain.connect(comp);
    openSub.start(t0 + 0.12);
    openSub.stop(t0 + 0.75);
    nodesToStop.push(openSub);

    // ------------------------------------------------------------------
    // 2. 0.18s: Golden Chime DING (Rich Crystal Bell Harmonic Overtones)
    // ------------------------------------------------------------------
    const playBell = (freq: number, startOffset: number, dur: number, amp: number) => {
      const bt = t0 + startOffset;
      const partials = [
        { mult: 1, gain: 1.0, type: 'sine' as OscillatorType, tail: dur },
        { mult: 1.5, gain: 0.48, type: 'triangle' as OscillatorType, tail: dur * 0.75 },
        { mult: 2.0, gain: 0.42, type: 'sine' as OscillatorType, tail: dur * 0.82 },
        { mult: 2.756, gain: 0.18, type: 'sine' as OscillatorType, tail: dur * 0.45 },
      ];
      for (const p of partials) {
        const osc = ctx.createOscillator();
        osc.type = p.type;
        osc.frequency.setValueAtTime(freq * p.mult, bt);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, bt);
        g.gain.linearRampToValueAtTime(amp * p.gain, bt + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, bt + p.tail);
        osc.connect(g);
        g.connect(comp);
        osc.start(bt);
        osc.stop(bt + p.tail + 0.04);
        nodesToStop.push(osc);
      }
    };

    // Hero opening Golden Chime DING (C6 + G6 octave sparkle)
    playBell(1046.5, 0.18, 1.45, 0.24);
    playBell(1567.98, 0.23, 1.35, 0.16);
    playBell(2093.0, 0.27, 1.2, 0.13);

    // ------------------------------------------------------------------
    // 3. 0.30s - 4.70s: Epic Orchestral Fantasy Strings + Soft Choir
    // ------------------------------------------------------------------
    const chordProgression = [
      { start: 0.28, dur: 1.45, freqs: [130.81, 196.0, 261.63, 329.63, 493.88] }, // Cmaj7
      { start: 1.55, dur: 1.35, freqs: [174.61, 261.63, 349.23, 440.0, 523.25] }, // Fmaj7
      { start: 2.75, dur: 1.35, freqs: [196.0, 293.66, 392.0, 493.88, 587.33] },  // Gsus4/G
      { start: 3.92, dur: 1.05, freqs: [261.63, 392.0, 523.25, 659.25, 783.99] }, // Cmaj Grand Finale
    ];

    const orchBus = ctx.createBiquadFilter();
    orchBus.type = 'lowpass';
    orchBus.frequency.setValueAtTime(620, t0 + 0.28);
    orchBus.frequency.linearRampToValueAtTime(2200, t0 + 2.6);
    orchBus.frequency.linearRampToValueAtTime(2900, t0 + 4.35);
    orchBus.Q.setValueAtTime(0.75, t0 + 0.28);
    orchBus.connect(comp);

    for (const chord of chordProgression) {
      const ct = t0 + chord.start;
      chord.freqs.forEach((f, idx) => {
        const oscA = ctx.createOscillator();
        const oscB = ctx.createOscillator();
        oscA.type = idx < 2 ? 'sawtooth' : 'triangle';
        oscB.type = 'sawtooth';
        oscA.frequency.setValueAtTime(f * 0.996, ct);
        oscB.frequency.setValueAtTime(f * 1.004, ct);

        const cGain = ctx.createGain();
        const voiceAmp = idx === 0 ? 0.075 : 0.05;
        cGain.gain.setValueAtTime(0.0001, ct);
        cGain.gain.linearRampToValueAtTime(voiceAmp, ct + 0.28);
        cGain.gain.setValueAtTime(voiceAmp * 0.92, ct + chord.dur * 0.65);
        cGain.gain.exponentialRampToValueAtTime(0.0001, ct + chord.dur + 0.15);

        oscA.connect(cGain);
        oscB.connect(cGain);
        cGain.connect(orchBus);
        oscA.start(ct);
        oscB.start(ct);
        oscA.stop(ct + chord.dur + 0.2);
        oscB.stop(ct + chord.dur + 0.2);
        nodesToStop.push(oscA, oscB);
      });
    }

    // Soft Choir Pad (Dual Vocal Formant Filter + Gentle Vibrato)
    const choirNotes = [261.63, 329.63, 392.0, 523.25];
    const choirF1 = ctx.createBiquadFilter();
    choirF1.type = 'bandpass';
    choirF1.frequency.setValueAtTime(700, t0 + 0.7);
    choirF1.Q.setValueAtTime(3.2, t0 + 0.7);

    const choirF2 = ctx.createBiquadFilter();
    choirF2.type = 'bandpass';
    choirF2.frequency.setValueAtTime(1180, t0 + 0.7);
    choirF2.Q.setValueAtTime(3.5, t0 + 0.7);

    const choirGain = ctx.createGain();
    choirGain.gain.setValueAtTime(0.0001, t0 + 0.7);
    choirGain.gain.linearRampToValueAtTime(0.14, t0 + 1.45);
    choirGain.gain.setValueAtTime(0.14, t0 + 3.85);
    choirGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.78);

    choirF1.connect(choirGain);
    choirF2.connect(choirGain);
    choirGain.connect(comp);

    const vibratoLfo = ctx.createOscillator();
    vibratoLfo.frequency.setValueAtTime(4.8, t0 + 0.7);
    const vibratoDepth = ctx.createGain();
    vibratoDepth.gain.setValueAtTime(2.6, t0 + 0.7);
    vibratoLfo.connect(vibratoDepth);
    vibratoLfo.start(t0 + 0.7);
    vibratoLfo.stop(t0 + 4.82);
    nodesToStop.push(vibratoLfo);

    for (const nf of choirNotes) {
      const cOsc = ctx.createOscillator();
      cOsc.type = 'sawtooth';
      cOsc.frequency.setValueAtTime(nf, t0 + 0.7);
      vibratoDepth.connect(cOsc.frequency);
      cOsc.connect(choirF1);
      cOsc.connect(choirF2);
      cOsc.start(t0 + 0.7);
      cOsc.stop(t0 + 4.82);
      nodesToStop.push(cOsc);
    }

    // ------------------------------------------------------------------
    // 4. Waterfall Shimmer Ambience (0.90s - 4.65s)
    // ------------------------------------------------------------------
    const waterSrc = ctx.createBufferSource();
    waterSrc.buffer = noiseBuf;
    waterSrc.loop = true;
    const waterHp = ctx.createBiquadFilter();
    waterHp.type = 'highpass';
    waterHp.frequency.setValueAtTime(380, t0 + 0.9);
    const waterBp = ctx.createBiquadFilter();
    waterBp.type = 'bandpass';
    waterBp.frequency.setValueAtTime(1020, t0 + 0.9);
    waterBp.frequency.linearRampToValueAtTime(1380, t0 + 2.6);
    waterBp.frequency.linearRampToValueAtTime(920, t0 + 4.5);
    waterBp.Q.setValueAtTime(0.8, t0 + 0.9);

    const waterGain = ctx.createGain();
    waterGain.gain.setValueAtTime(0.0001, t0 + 0.85);
    waterGain.gain.linearRampToValueAtTime(0.11, t0 + 1.35);
    waterGain.gain.setValueAtTime(0.11, t0 + 3.85);
    waterGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.65);

    waterSrc.connect(waterHp);
    waterHp.connect(waterBp);
    waterBp.connect(waterGain);
    waterGain.connect(comp);
    waterSrc.start(t0 + 0.85);
    waterSrc.stop(t0 + 4.7);
    nodesToStop.push(waterSrc);

    // ------------------------------------------------------------------
    // 4b. Gentle Aerial Wind Sweeping Through the Clouds (0.15s - 4.75s)
    // ------------------------------------------------------------------
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;
    const windBp = ctx.createBiquadFilter();
    windBp.type = 'bandpass';
    windBp.frequency.setValueAtTime(240, t0 + 0.15);
    windBp.frequency.linearRampToValueAtTime(520, t0 + 2.35);
    windBp.frequency.linearRampToValueAtTime(320, t0 + 4.65);
    windBp.Q.setValueAtTime(1.35, t0 + 0.15);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.0001, t0 + 0.15);
    windGain.gain.linearRampToValueAtTime(0.14, t0 + 0.9);
    windGain.gain.setValueAtTime(0.12, t0 + 3.8);
    windGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.78);

    windSrc.connect(windBp);
    windBp.connect(windGain);
    windGain.connect(comp);
    windSrc.start(t0 + 0.15);
    windSrc.stop(t0 + 4.82);
    nodesToStop.push(windSrc);

    // ------------------------------------------------------------------
    // 5. Harp Arpeggios + Sparkling Crystal Chimes (0.55s - 4.05s)
    // ------------------------------------------------------------------
    const playHarpPluck = (freq: number, delay: number, amp = 0.13) => {
      const ht = t0 + delay;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ht);
      const harm = ctx.createOscillator();
      harm.type = 'sine';
      harm.frequency.setValueAtTime(freq * 2, ht);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ht);
      g.gain.linearRampToValueAtTime(amp, ht + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ht + 0.72);

      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.0001, ht);
      hg.gain.linearRampToValueAtTime(amp * 0.4, ht + 0.008);
      hg.gain.exponentialRampToValueAtTime(0.0001, ht + 0.36);

      osc.connect(g);
      harm.connect(hg);
      g.connect(comp);
      hg.connect(comp);
      osc.start(ht);
      harm.start(ht);
      osc.stop(ht + 0.76);
      harm.stop(ht + 0.4);
      nodesToStop.push(osc, harm);
    };

    const harpSweep1 = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
    harpSweep1.forEach((f, i) => playHarpPluck(f, 0.56 + i * 0.068, 0.11));

    const harpSweep2 = [587.33, 698.46, 880.0, 1046.5, 1174.66, 1396.91, 1760.0, 2093.0];
    harpSweep2.forEach((f, i) => playHarpPluck(f, 1.92 + i * 0.065, 0.1));

    // Sparkling crystalline chimes across atmospheric middle phase
    const chimeTimes = [
      { t: 1.25, f: 2093.0 },
      { t: 1.48, f: 2637.02 },
      { t: 2.38, f: 2349.32 },
      { t: 2.68, f: 3135.96 },
      { t: 3.12, f: 2637.02 },
      { t: 3.45, f: 3520.0 },
      { t: 3.74, f: 3951.07 },
    ];
    for (const c of chimeTimes) {
      playBell(c.f, c.t, 0.65, 0.065);
    }

    // ------------------------------------------------------------------
    // 6. 4.05s - 5.00s: Finale Sparkle Burst + Cinematic Bass Boom
    // ------------------------------------------------------------------
    const boomTime = t0 + 4.06;
    const bassOsc = ctx.createOscillator();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(108, boomTime);
    bassOsc.frequency.exponentialRampToValueAtTime(34, boomTime + 0.78);

    const bassPunch = ctx.createOscillator();
    bassPunch.type = 'triangle';
    bassPunch.frequency.setValueAtTime(160, boomTime);
    bassPunch.frequency.exponentialRampToValueAtTime(44, boomTime + 0.28);

    const bassGain = ctx.createGain();
    bassGain.gain.setValueAtTime(0.0001, boomTime);
    bassGain.gain.linearRampToValueAtTime(0.62, boomTime + 0.025);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, boomTime + 0.88);

    const punchGain = ctx.createGain();
    punchGain.gain.setValueAtTime(0.0001, boomTime);
    punchGain.gain.linearRampToValueAtTime(0.28, boomTime + 0.015);
    punchGain.gain.exponentialRampToValueAtTime(0.0001, boomTime + 0.32);

    bassOsc.connect(bassGain);
    bassPunch.connect(punchGain);
    bassGain.connect(comp);
    punchGain.connect(comp);
    bassOsc.start(boomTime);
    bassPunch.start(boomTime);
    bassOsc.stop(boomTime + 0.92);
    bassPunch.stop(boomTime + 0.35);
    nodesToStop.push(bassOsc, bassPunch);

    // Finale bright chime burst cascade
    const finaleSparkles = [
      { t: 4.08, f: 1046.5 },
      { t: 4.13, f: 1318.51 },
      { t: 4.18, f: 1567.98 },
      { t: 4.23, f: 2093.0 },
      { t: 4.28, f: 2637.02 },
      { t: 4.33, f: 3135.96 },
      { t: 4.39, f: 4186.01 },
    ];
    finaleSparkles.forEach((s) => playBell(s.f, s.t, 0.78, 0.11));

    // Safety timer to guarantee master disconnect cleanly at end
    const cleanupTimer = window.setTimeout(() => {
      if (!stopped) {
        try {
          masterGain.disconnect();
          comp.disconnect();
        } catch {
          // ignore
        }
      }
    }, Math.ceil(durationSec * 1000) + 150);

    return {
      stop: () => {
        if (stopped) return;
        stopped = true;
        window.clearTimeout(cleanupTimer);
        try {
          masterGain.gain.cancelScheduledValues(ctx.currentTime);
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
        } catch {
          // ignore
        }
        for (const n of nodesToStop) {
          try {
            n.stop();
          } catch {
            // ignore already stopped
          }
        }
        window.setTimeout(() => {
          try {
            masterGain.disconnect();
            comp.disconnect();
          } catch {
            // ignore
          }
        }, 120);
      },
      setMuted: (m) => {
        try {
          masterGain.gain.setTargetAtTime(m ? 0.0001 : 0.55 * volume, ctx.currentTime, 0.03);
        } catch {
          // ignore
        }
      },
    };
  } catch {
    return {
      stop: () => undefined,
      setMuted: () => undefined,
    };
  }
}
