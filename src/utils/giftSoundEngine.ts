// Procedural Web Audio API sound effect synthesizer tailored to each JIVLO LIVE gift object.
// Zero external MP3/WAV URLs -> zero 404 errors and works offline/Android cleanly.

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

export function getSharedGiftAudioContext(): AudioContext | null {
  return getAudioContext();
}

export function unlockGiftAudio(): void {
  getAudioContext();
}

export type GiftSoundProfile =
  | 'aurora_star'
  | 'flower_bloom'
  | 'fruit_heart'
  | 'fruit_split'
  | 'food_stack'
  | 'drink_fizz'
  | 'animal_cute'
  | 'butterfly_flutter'
  | 'dolphin_splash'
  | 'vehicle_turbo'
  | 'rocket_launch'
  | 'music_chord'
  | 'meteor_boom'
  | 'luxury_prism'
  | 'fantasy_portal';

export function resolveGiftSoundProfile(giftCode: string, category?: string): GiftSoundProfile {
  const code = giftCode.toLowerCase();
  if (code.includes('strawberry') || code.includes('heart') || code.includes('love')) {
    return 'fruit_heart';
  }
  if (code.includes('watermelon') || code.includes('melon')) {
    return 'fruit_split';
  }
  if (code.includes('butterfly')) {
    return 'butterfly_flutter';
  }
  if (code.includes('dolphin') || code.includes('whale') || code.includes('swan')) {
    return 'dolphin_splash';
  }
  if (code.includes('rocket') || code.includes('spaceship') || code.includes('galaxy_ship')) {
    return 'rocket_launch';
  }
  if (code.includes('car') || code.includes('motorcycle') || code.includes('scooter') || code.includes('hoverboard') || code.includes('yacht')) {
    return 'vehicle_turbo';
  }
  if (code.includes('meteor') || code.includes('comet') || code.includes('shooting_star') || code.includes('supernova')) {
    return 'meteor_boom';
  }
  if (category === 'Futuristic Drinks' || code.includes('ice_cream') || code.includes('boba') || code.includes('soda') || code.includes('coffee')) {
    return 'drink_fizz';
  }
  if (category === 'Futuristic Food') {
    return 'food_stack';
  }
  if (category === 'Futuristic Flowers') {
    return 'flower_bloom';
  }
  if (category === 'Futuristic Fruits') {
    return 'fruit_heart';
  }
  if (category === 'Animals') {
    return 'animal_cute';
  }
  if (category === 'Music & Entertainment') {
    return 'music_chord';
  }
  if (category === 'Luxury & Jewelry') {
    return 'luxury_prism';
  }
  if (category === 'Fantasy & Magic') {
    return 'fantasy_portal';
  }
  return 'aurora_star';
}

function playTone(
  ctx: AudioContext,
  master: GainNode,
  freqStart: number,
  freqEnd: number,
  delaySec: number,
  durationSec: number,
  type: OscillatorType,
  peakGain: number
): void {
  const t0 = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freqStart), t0);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + durationSec);
  }
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(peakGain, t0 + Math.min(0.035, durationSec * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + durationSec + 0.02);
}

export function playGiftSoundEffect(
  giftCode: string,
  category?: string,
  unitCoins = 1,
  muted = false
): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const master = ctx.createGain();
    const isPremium = unitCoins >= 1000;
    master.gain.setValueAtTime(isPremium ? 0.16 : 0.12, ctx.currentTime);
    master.connect(ctx.destination);

    const profile = resolveGiftSoundProfile(giftCode, category);

    switch (profile) {
      case 'aurora_star':
      case 'luxury_prism': {
        const notes = profile === 'luxury_prism' ? [587.33, 739.99, 880, 1174.66, 1479.98] : [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((f, i) => {
          playTone(ctx, master, f, f * 1.01, i * 0.075, 0.52, 'triangle', 0.26);
          playTone(ctx, master, f * 2, f * 2, i * 0.075 + 0.02, 0.36, 'sine', 0.1);
        });
        break;
      }
      case 'flower_bloom': {
        const arp = [392.0, 493.88, 587.33, 783.99, 987.77];
        arp.forEach((f, i) => {
          playTone(ctx, master, f, f, i * 0.11, 0.72, 'sine', 0.24);
        });
        break;
      }
      case 'fruit_heart': {
        playTone(ctx, master, 523.25, 659.25, 0, 0.18, 'sine', 0.28);
        playTone(ctx, master, 659.25, 987.77, 0.14, 0.28, 'triangle', 0.26);
        playTone(ctx, master, 1046.5, 1318.51, 0.3, 0.36, 'sine', 0.22);
        break;
      }
      case 'fruit_split': {
        playTone(ctx, master, 780, 240, 0.28, 0.18, 'sawtooth', 0.14);
        playTone(ctx, master, 587.33, 1174.66, 0.36, 0.35, 'triangle', 0.28);
        playTone(ctx, master, 880, 1318.5, 0.44, 0.4, 'sine', 0.2);
        break;
      }
      case 'food_stack': {
        // Sequential layer drops followed by warm chime
        [180, 220, 260, 310].forEach((f, i) => {
          playTone(ctx, master, f, f * 0.75, i * 0.12, 0.12, 'triangle', 0.25);
        });
        playTone(ctx, master, 523.25, 783.99, 0.54, 0.45, 'sine', 0.26);
        break;
      }
      case 'drink_fizz': {
        [480, 640, 760, 920, 1140, 1320].forEach((f, i) => {
          playTone(ctx, master, f, f * 1.25, i * 0.065, 0.14, 'sine', 0.2);
        });
        break;
      }
      case 'animal_cute': {
        playTone(ctx, master, 540, 740, 0.05, 0.16, 'sine', 0.24);
        playTone(ctx, master, 720, 960, 0.24, 0.22, 'triangle', 0.22);
        playTone(ctx, master, 880, 1180, 0.46, 0.26, 'sine', 0.2);
        break;
      }
      case 'butterfly_flutter': {
        for (let i = 0; i < 6; i++) {
          const base = 660 + (i % 3) * 140;
          playTone(ctx, master, base, base * 1.15, i * 0.085, 0.22, 'sine', 0.16);
        }
        break;
      }
      case 'dolphin_splash': {
        playTone(ctx, master, 320, 780, 0.04, 0.38, 'sine', 0.22);
        playTone(ctx, master, 980, 420, 0.42, 0.36, 'triangle', 0.2);
        playTone(ctx, master, 620, 1240, 0.5, 0.34, 'sine', 0.16);
        break;
      }
      case 'vehicle_turbo': {
        playTone(ctx, master, 110, 420, 0, 0.48, 'sawtooth', 0.14);
        playTone(ctx, master, 440, 220, 0.5, 0.38, 'triangle', 0.16);
        break;
      }
      case 'rocket_launch': {
        playTone(ctx, master, 85, 360, 0.05, 0.72, 'sawtooth', 0.15);
        playTone(ctx, master, 523.25, 1046.5, 0.45, 0.55, 'triangle', 0.24);
        break;
      }
      case 'music_chord': {
        [261.63, 329.63, 392.0, 493.88, 587.33].forEach((f, i) => {
          playTone(ctx, master, f, f, i * 0.045, 0.85, 'triangle', 0.2);
        });
        break;
      }
      case 'meteor_boom': {
        playTone(ctx, master, 920, 140, 0, 0.46, 'sawtooth', 0.14);
        playTone(ctx, master, 130, 55, 0.42, 0.58, 'sine', 0.3);
        playTone(ctx, master, 783.99, 1567.98, 0.46, 0.5, 'triangle', 0.22);
        break;
      }
      case 'fantasy_portal': {
        [349.23, 440, 523.25, 698.46, 880].forEach((f, i) => {
          playTone(ctx, master, f * 0.92, f, i * 0.09, 0.65, 'sine', 0.2);
        });
        break;
      }
    }
  } catch {
    // Audio playback should never interrupt gift visuals
  }
}

export function playPkTenSecondAlertSound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const scheduleAlert = () => {
    if (ctx.state !== 'running') return;
    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.13, ctx.currentTime);
      master.connect(ctx.destination);

      // Crisp 2-pulse PK 10s countdown warning chime (non-blocking, gentle fade)
      playTone(ctx, master, 880, 932.33, 0, 0.14, 'triangle', 0.34);
      playTone(ctx, master, 1174.66, 1244.51, 0.17, 0.22, 'triangle', 0.38);
      playTone(ctx, master, 1760, 1760, 0.18, 0.18, 'sine', 0.12);
    } catch {
      // Never block LIVE stream or UI
    }
  };

  if (ctx.state === 'running') {
    scheduleAlert();
  } else if (ctx.state === 'suspended') {
    ctx.resume().then(scheduleAlert).catch(() => undefined);
  }
}
