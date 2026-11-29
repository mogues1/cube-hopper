// Plays SoundSpecs through Web Audio. Browsers (iOS Safari especially) only allow audio after
// a user gesture, so the context is created or resumed by unlock(), called on the first key
// press or tap. Everything is silent and harmless before that, or where Web Audio is missing.

import type { NoiseBurst, SoundSpec, Tone } from './sounds.ts';

/** Short attack and release so notes do not click. */
const ATTACK_S = 0.005;
const RELEASE_S = 0.03;
/** Never schedule more than this many sounds at once (a burst of events). */
const MAX_SOUNDS_PER_CALL = 6;

export class AudioPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private readonly volume: number;

  constructor(volume = 0.5) {
    this.volume = volume;
  }

  get isMuted(): boolean {
    return this.muted;
  }

  /** Create or resume the audio context. Call from a user gesture. */
  unlock(): void {
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : this.volume;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null; // audio unavailable: stay silent
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : this.volume;
  }

  /** Pause or resume output (e.g. while the tab is hidden). */
  suspend(on: boolean): void {
    if (!this.ctx) return;
    void (on ? this.ctx.suspend() : this.ctx.resume());
  }

  play(sounds: readonly SoundSpec[]): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || this.muted || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.01;
    for (const s of sounds.slice(0, MAX_SOUNDS_PER_CALL)) {
      for (const tone of s.tones) this.playTone(ctx, master, tone, now);
      for (const burst of s.noise) this.playNoise(ctx, master, burst, now);
    }
  }

  private envelope(ctx: AudioContext, start: number, dur: number, peak: number): GainNode {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(peak, start + ATTACK_S);
    g.gain.setValueAtTime(peak, Math.max(start + ATTACK_S, start + dur - RELEASE_S));
    g.gain.linearRampToValueAtTime(0, start + dur);
    return g;
  }

  private playTone(ctx: AudioContext, out: AudioNode, tone: Tone, t0: number): void {
    const start = t0 + tone.start;
    const end = start + tone.dur;
    const osc = ctx.createOscillator();
    osc.type = tone.wave;
    osc.frequency.setValueAtTime(tone.freq, start);
    if (tone.freqEnd) osc.frequency.exponentialRampToValueAtTime(tone.freqEnd, end);
    const env = this.envelope(ctx, start, tone.dur, tone.gain);
    if (tone.formants && tone.formants.length > 0) {
      // Parallel band-pass filters make a buzz sound like a vowel.
      for (const f of tone.formants) {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = f;
        bp.Q.value = 8;
        osc.connect(bp).connect(env);
      }
    } else {
      osc.connect(env);
    }
    env.connect(out);
    osc.start(start);
    osc.stop(end + 0.01);
  }

  private playNoise(ctx: AudioContext, out: AudioNode, burst: NoiseBurst, t0: number): void {
    if (!this.noiseBuffer) {
      const len = ctx.sampleRate; // one second of white noise, reused
      this.noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    const start = t0 + burst.start;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = burst.filter;
    filter.frequency.value = burst.cutoff;
    const env = this.envelope(ctx, start, burst.dur, burst.gain);
    src.connect(filter).connect(env).connect(out);
    src.start(start);
    src.stop(start + burst.dur + 0.01);
  }
}
