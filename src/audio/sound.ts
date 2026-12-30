/**
 * Procedural Web Audio API sound engine (zero external audio assets).
 * Strictly opt-in (muted by default) so visitors never experience unexpected noise.
 */
class CorporateAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) {
      this.ensureContext();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0,
    slideToFreq?: number
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, start + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  }

  public playClick(): void {
    this.playTone(640, 0.06, 'sine', 0.035, 0, 520);
  }

  public playHandoff(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.04, 0, 659.25);
    this.playTone(783.99, 0.22, 'sine', 0.03, 0.08);
  }

  public playApprovalNeeded(): void {
    // Two calm, unmistakable ascending fifths
    this.playTone(440, 0.22, 'sine', 0.055, 0);
    this.playTone(659.25, 0.28, 'sine', 0.055, 0.16);
    this.playTone(587.33, 0.2, 'sine', 0.045, 0.42);
    this.playTone(880, 0.36, 'sine', 0.05, 0.56);
  }

  public playMissionComplete(): void {
    // Warm major 9th chord arpeggio
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => {
      this.playTone(n, 0.65, 'sine', 0.04, i * 0.075);
    });
  }
}

export const soundEngine = new CorporateAudioEngine();
