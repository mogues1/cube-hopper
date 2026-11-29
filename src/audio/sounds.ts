// Every sound in the game, described as data: synthesized tones, noise bursts and babble.
// No samples, no DOM; src/audio/player.ts turns these into Web Audio nodes. All sounds and
// melodies are original (see docs/IP.md).

import type { Rng } from '../game/rng.ts';

export type Wave = 'sine' | 'square' | 'triangle' | 'sawtooth';

/** One oscillator note: times in seconds from the start of the sound, frequency in Hz. */
export interface Tone {
  readonly start: number;
  readonly dur: number;
  readonly wave: Wave;
  readonly freq: number;
  /** Glide to this frequency over the note (exponential). */
  readonly freqEnd?: number;
  /** Peak level, 0..1. */
  readonly gain: number;
  /** Band-pass formant filters (Hz) the tone is shaped through, for voice-like vowels. */
  readonly formants?: readonly number[];
}

/** A burst of white noise through a filter (thuds, cracks, hiss). */
export interface NoiseBurst {
  readonly start: number;
  readonly dur: number;
  readonly gain: number;
  readonly filter: 'lowpass' | 'highpass' | 'bandpass';
  readonly cutoff: number;
}

export interface SoundSpec {
  readonly name: string;
  readonly tones: readonly Tone[];
  readonly noise: readonly NoiseBurst[];
}

const sound = (name: string, tones: Tone[], noise: NoiseBurst[] = []): SoundSpec => ({ name, tones, noise });

/** Frequency of a MIDI note number (69 = A4 = 440 Hz). */
export function midi(note: number): number {
  return 440 * 2 ** ((note - 69) / 12);
}

/** A melody from [midi note, beats] pairs (0 = rest) at `bpm`. */
function melody(name: string, bpm: number, wave: Wave, gain: number, notes: readonly [number, number][]): SoundSpec {
  const beat = 60 / bpm;
  const tones: Tone[] = [];
  let t = 0;
  for (const [note, beats] of notes) {
    if (note > 0) tones.push({ start: t, dur: beats * beat * 0.9, wave, freq: midi(note), gain });
    t += beats * beat;
  }
  return sound(name, tones);
}

/** Two melodies played together (lead and bass). */
function duet(name: string, a: SoundSpec, b: SoundSpec): SoundSpec {
  return sound(name, [...a.tones, ...b.tones], [...a.noise, ...b.noise]);
}

// --- Sound effects --------------------------------------------------------------------------

export const SFX = {
  hop: sound('hop', [{ start: 0, dur: 0.06, wave: 'square', freq: 320, freqEnd: 520, gain: 0.12 }]),
  cubeIntermediate: sound('cubeIntermediate', [{ start: 0, dur: 0.09, wave: 'triangle', freq: midi(76), gain: 0.25 }]),
  cubeGoal: sound('cubeGoal', [
    { start: 0, dur: 0.07, wave: 'triangle', freq: midi(79), gain: 0.25 },
    { start: 0.05, dur: 0.1, wave: 'triangle', freq: midi(84), gain: 0.22 },
  ]),
  cubeReverted: sound('cubeReverted', [{ start: 0, dur: 0.14, wave: 'triangle', freq: midi(72), freqEnd: midi(64), gain: 0.2 }]),
  fall: sound('fall', [{ start: 0, dur: 1.0, wave: 'sine', freq: 1400, freqEnd: 120, gain: 0.25 }]),
  caught: sound(
    'caught',
    [{ start: 0, dur: 0.3, wave: 'sawtooth', freq: 160, freqEnd: 70, gain: 0.2 }],
    [{ start: 0, dur: 0.2, gain: 0.25, filter: 'lowpass', cutoff: 1800 }],
  ),
  drop: sound('drop', [{ start: 0, dur: 0.12, wave: 'sine', freq: 180, freqEnd: 60, gain: 0.25 }]),
  skitter: sound('skitter', [], [
    { start: 0, dur: 0.04, gain: 0.12, filter: 'highpass', cutoff: 3000 },
    { start: 0.07, dur: 0.04, gain: 0.12, filter: 'highpass', cutoff: 3500 },
    { start: 0.14, dur: 0.04, gain: 0.12, filter: 'highpass', cutoff: 3000 },
  ]),
  hatch: sound(
    'hatch',
    [{ start: 0.05, dur: 0.25, wave: 'square', freq: 200, freqEnd: 600, gain: 0.12 }],
    [{ start: 0, dur: 0.06, gain: 0.3, filter: 'bandpass', cutoff: 2500 }],
  ),
  lift: sound('lift', [
    { start: 0, dur: 1.4, wave: 'triangle', freq: 220, freqEnd: 1320, gain: 0.18 },
    { start: 0, dur: 1.4, wave: 'sine', freq: 330, freqEnd: 1980, gain: 0.1 },
  ]),
  freeze: sound('freeze', [
    { start: 0, dur: 0.12, wave: 'triangle', freq: midi(88), gain: 0.18 },
    { start: 0.08, dur: 0.12, wave: 'triangle', freq: midi(91), gain: 0.16 },
    { start: 0.16, dur: 0.12, wave: 'triangle', freq: midi(95), gain: 0.14 },
    { start: 0.24, dur: 0.3, wave: 'sine', freq: midi(100), gain: 0.12 },
  ]),
  thaw: sound('thaw', [{ start: 0, dur: 0.25, wave: 'triangle', freq: midi(95), freqEnd: midi(83), gain: 0.14 }]),
  catchUndoer: sound('catchUndoer', [
    { start: 0, dur: 0.07, wave: 'square', freq: midi(72), gain: 0.14 },
    { start: 0.07, dur: 0.07, wave: 'square', freq: midi(76), gain: 0.14 },
    { start: 0.14, dur: 0.07, wave: 'square', freq: midi(79), gain: 0.14 },
    { start: 0.21, dur: 0.15, wave: 'square', freq: midi(84), gain: 0.14 },
  ]),
  lured: sound(
    'lured',
    [{ start: 0, dur: 0.9, wave: 'sawtooth', freq: 600, freqEnd: 60, gain: 0.16 }],
    [{ start: 0.85, dur: 0.25, gain: 0.3, filter: 'lowpass', cutoff: 400 }],
  ),
} as const satisfies Record<string, SoundSpec>;

// --- Jingles --------------------------------------------------------------------------------

export const JINGLES = {
  levelStart: duet(
    'levelStart',
    melody('lead', 150, 'square', 0.12, [
      [72, 0.5], [76, 0.5], [79, 0.5], [84, 1], [0, 0.5], [79, 0.5], [84, 1.5],
    ]),
    melody('bass', 150, 'triangle', 0.2, [
      [48, 1], [55, 1], [48, 1.5], [0, 0.5], [43, 0.5], [48, 1.5],
    ]),
  ),
  roundComplete: duet(
    'roundComplete',
    melody('lead', 180, 'square', 0.12, [
      [79, 0.5], [77, 0.5], [79, 0.5], [84, 0.5], [88, 0.5], [86, 0.5], [88, 1.5],
    ]),
    melody('bass', 180, 'triangle', 0.2, [
      [48, 1], [53, 1], [55, 1], [48, 1.5],
    ]),
  ),
  extraLife: melody('extraLife', 200, 'square', 0.12, [
    [84, 0.25], [88, 0.25], [91, 0.25], [96, 0.75], [91, 0.25], [96, 1],
  ]),
  gameOver: duet(
    'gameOver',
    melody('lead', 110, 'triangle', 0.18, [
      [72, 1], [71, 1], [69, 1], [67, 0.5], [64, 0.5], [60, 2],
    ]),
    melody('bass', 110, 'sine', 0.2, [
      [48, 2], [45, 2], [43, 1], [36, 2],
    ]),
  ),
} as const satisfies Record<string, SoundSpec>;

// --- Babble voices --------------------------------------------------------------------------

/** Vowel formants (F1, F2 in Hz), roughly a e i o u, for gibberish syllables. */
export const VOWELS: readonly (readonly [number, number])[] = [
  [800, 1200],
  [500, 1900],
  [300, 2300],
  [500, 900],
  [320, 800],
];

export interface Voice {
  readonly name: string;
  /** Base pitch in Hz; syllables wander around it. */
  readonly pitch: number;
  readonly wave: Wave;
  readonly syllables: readonly [number, number];
  readonly gain: number;
}

export const VOICES = {
  /** Pip grumbling after being caught: quick, high, buzzy. */
  pip: { name: 'pip', pitch: 260, wave: 'sawtooth', syllables: [5, 8], gain: 0.22 },
  /** The Chaser yelling as it falls off: slower and lower. */
  chaser: { name: 'chaser', pitch: 120, wave: 'square', syllables: [3, 5], gain: 0.18 },
} as const satisfies Record<string, Voice>;

/**
 * Procedural gibberish: a few syllables, each a pitched buzz shaped through one vowel's
 * formants, with a wandering pitch contour. Different every time (given a different rng).
 */
export function babble(voice: Voice, rng: Rng): SoundSpec {
  const [lo, hi] = voice.syllables;
  const count = lo + rng.int(hi - lo + 1);
  const tones: Tone[] = [];
  let t = 0;
  for (let i = 0; i < count; i++) {
    const dur = 0.06 + rng.next() * 0.07;
    const vowel = VOWELS[rng.int(VOWELS.length)] ?? VOWELS[0]!;
    const bend = 0.8 + rng.next() * 0.5;
    const freq = voice.pitch * bend;
    tones.push({
      start: t,
      dur,
      wave: voice.wave,
      freq,
      freqEnd: freq * (0.85 + rng.next() * 0.3),
      gain: voice.gain,
      formants: vowel,
    });
    t += dur + 0.015 + rng.next() * 0.03;
  }
  return sound(`babble:${voice.name}`, tones);
}

/** Length of a sound in seconds (its last note or burst ending). */
export function soundLength(s: SoundSpec): number {
  return Math.max(0, ...s.tones.map((n) => n.start + n.dur), ...s.noise.map((n) => n.start + n.dur));
}
