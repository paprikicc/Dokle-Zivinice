// Synthesized gentle game audio feedback via Web Audio API

class SoundEffects {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, gainVal = 0.08): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playAccepted(isBomb: boolean): void {
    if (isBomb) {
      this.tone(523.25, 0.14, 'triangle', 0, 0.1);
      this.tone(659.25, 0.14, 'triangle', 0.09, 0.1);
      this.tone(783.99, 0.16, 'triangle', 0.18, 0.1);
      this.tone(1046.5, 0.32, 'triangle', 0.27, 0.12);
    } else {
      this.tone(523.25, 0.12, 'sine', 0, 0.08);
      this.tone(659.25, 0.18, 'sine', 0.08, 0.09);
    }
  }

  public playWrong(): void {
    this.tone(220, 0.12, 'sawtooth', 0, 0.04);
    this.tone(185, 0.16, 'sawtooth', 0.08, 0.04);
  }

  public playTick(): void {
    this.tone(880, 0.04, 'sine', 0, 0.03);
  }

  public playRoundEnd(): void {
    this.tone(440, 0.15, 'sine', 0, 0.07);
    this.tone(554.37, 0.22, 'sine', 0.1, 0.07);
  }

  public playVictory(): void {
    this.tone(523.25, 0.15, 'triangle', 0, 0.09);
    this.tone(659.25, 0.15, 'triangle', 0.12, 0.09);
    this.tone(783.99, 0.15, 'triangle', 0.24, 0.09);
    this.tone(1046.5, 0.45, 'triangle', 0.36, 0.11);
  }
}

export const soundFX = new SoundEffects();
