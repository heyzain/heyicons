import { type IconStyleId } from '../data/heyicons';

/**
 * Tactile Web Audio synthesizer for Heyicons.
 * Zero external audio assets — generates quiet, physical drafting-tool
 * micro-sounds (clicks, mechanical style detents, copy plucks, mascot wave).
 */

class HeySoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem('heyicons-sound');
        this.enabled = stored === 'on';
      } catch {
        // Ignore restricted storage
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('heyicons-sound', next ? 'on' : 'off');
      } catch {
        // Ignore restricted storage
      }
    }
    if (next) {
      this.playToggle(true);
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.enabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Subtle ceramic tap for hovering or picking an icon */
  public playTick(pitch = 720): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, now + 0.032);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  }

  /** Distinct mechanical detent tuned to each of the 5 icon styles */
  public playStyleShift(style: IconStyleId): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const config: Record<
      IconStyleId,
      { type: OscillatorType; f1: number; f2: number; dur: number; vol: number; second?: number }
    > = {
      line: { type: 'sine', f1: 880, f2: 640, dur: 0.055, vol: 0.045 },
  'two-tone': { type: 'triangle', f1: 280, f2: 140, dur: 0.075, vol: 0.065 },
  'solid': { type: 'triangle', f1: 420, f2: 200, dur: 0.065, vol: 0.06 },
  'duotone-line': { type: 'sine', f1: 520, f2: 780, dur: 0.09, vol: 0.042, second: 660 },
  'duotone-solid': { type: 'sine', f1: 680, f2: 520, dur: 0.045, vol: 0.038, second: 920 },
    };

    const c = config[style];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = c.type;
    osc.frequency.setValueAtTime(c.f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, c.f2), now + c.dur);

    gain.gain.setValueAtTime(c.vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + c.dur + 0.01);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + c.dur + 0.015);

    if (c.second) {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      const offset = 0.036;
      osc2.frequency.setValueAtTime(c.second, now + offset);
      osc2.frequency.exponentialRampToValueAtTime(c.second * 0.85, now + offset + 0.055);
      gain2.gain.setValueAtTime(0.028, now + offset);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.06);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + offset);
      osc2.stop(now + offset + 0.065);
    }
  }

  /** Toggle click for drafting guides & theme switcher */
  public playToggle(on: boolean): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = on ? 480 : 380;
    const end = on ? 660 : 260;
    osc.frequency.setValueAtTime(start, now);
    osc.frequency.exponentialRampToValueAtTime(end, now + 0.045);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Crisp ascending two-note confirmation when copying imports or downloading SVGs */
  public playCopy(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [587.33, 880]; // D5 -> A5
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.048;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.036, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  /** Warm subtle double-chirp for the Hey hand mascot wave */
  public playWave(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [440, 554.37, 659.25]; // soft A major triad arpeggio
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.026, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  /** Playful knock/bonk pitch drop when double-tapping the mascot */
  public playBonk(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.13);

    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    // Quick cartoon spring rebound chirp
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(220, now + 0.09);
    osc2.frequency.exponentialRampToValueAtTime(520, now + 0.22);
    gain2.gain.setValueAtTime(0.032, now + 0.09);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.09);
    osc2.stop(now + 0.26);
  }

  /** Soft cushioned pop when the mascot lands on a section ledge */
  public playLand(intensity = 0.7): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clamped = Math.max(0.2, Math.min(1, intensity));

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160 + clamped * 90, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.08);

    gain.gain.setValueAtTime(0.025 + clamped * 0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /** Soft pick-up sound when grabbing the mascot to drag/fling */
  public playGrab(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.055);
    gain.gain.setValueAtTime(0.036, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Escalating pentatonic bonk tone for consecutive combos */
  public playComboBonk(combo: number): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = [340, 392, 440, 523.25, 587.33];
    const f1 = scale[Math.min(combo - 1, scale.length - 1)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(95 + combo * 16, now + 0.14);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  /** Sparkling upward chord when a 4+ bonk combo triggers a global style shift */
  public playStyleJackpot(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.032, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }
}

export const heySound = new HeySoundEngine();
