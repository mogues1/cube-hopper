import { describe, expect, it } from 'vitest';
import { soundsFor } from '../src/audio/cues.ts';
import { babble, JINGLES, midi, SFX, soundLength, VOICES, VOWELS } from '../src/audio/sounds.ts';
import type { SoundSpec } from '../src/audio/sounds.ts';
import { createGame, updateGame } from '../src/game/game.ts';
import type { GameEvent } from '../src/game/game.ts';
import { createRng } from '../src/game/rng.ts';
import { DESTINATION, INTERMEDIATE, START } from '../src/game/rules.ts';

function sane(s: SoundSpec): void {
  expect(s.tones.length + s.noise.length, s.name).toBeGreaterThan(0);
  for (const t of s.tones) {
    expect(t.start, s.name).toBeGreaterThanOrEqual(0);
    expect(t.dur, s.name).toBeGreaterThan(0);
    for (const f of [t.freq, t.freqEnd ?? t.freq]) {
      expect(f, s.name).toBeGreaterThanOrEqual(40);
      expect(f, s.name).toBeLessThanOrEqual(12_000);
    }
    expect(t.gain, s.name).toBeGreaterThan(0);
    expect(t.gain, s.name).toBeLessThanOrEqual(0.5);
  }
  for (const n of s.noise) {
    expect(n.dur, s.name).toBeGreaterThan(0);
    expect(n.gain, s.name).toBeLessThanOrEqual(0.5);
  }
}

describe('sound definitions', () => {
  it('every effect is short, audible and not too loud', () => {
    for (const s of Object.values(SFX)) {
      sane(s);
      expect(soundLength(s), s.name).toBeLessThanOrEqual(1.5);
    }
  });

  it('every jingle fits between rounds', () => {
    for (const s of Object.values(JINGLES)) {
      sane(s);
      expect(soundLength(s), s.name).toBeLessThanOrEqual(4);
    }
    // The round-complete jingle must end before the flash does (120 frames = 2 s).
    expect(soundLength(JINGLES.roundComplete)).toBeLessThanOrEqual(2);
  });

  it('midi() maps A4 to 440 Hz and octaves to doublings', () => {
    expect(midi(69)).toBeCloseTo(440);
    expect(midi(81)).toBeCloseTo(880);
    expect(midi(57)).toBeCloseTo(220);
  });
});

describe('babble', () => {
  it('is a few vowel-shaped syllables in the voice’s range, different each time', () => {
    for (const voice of Object.values(VOICES)) {
      const a = babble(voice, createRng(1));
      sane(a);
      expect(a.tones.length).toBeGreaterThanOrEqual(voice.syllables[0]);
      expect(a.tones.length).toBeLessThanOrEqual(voice.syllables[1]);
      for (const t of a.tones) {
        expect(VOWELS).toContainEqual(t.formants);
        expect(t.freq).toBeGreaterThan(voice.pitch * 0.7);
        expect(t.freq).toBeLessThan(voice.pitch * 1.4);
      }
      // Syllables do not overlap.
      for (let i = 1; i < a.tones.length; i++) {
        expect(a.tones[i]!.start).toBeGreaterThan(a.tones[i - 1]!.start + a.tones[i - 1]!.dur);
      }
      expect(babble(voice, createRng(1))).toEqual(a); // same seed, same babble
      expect(babble(voice, createRng(2))).not.toEqual(a);
    }
  });
});

describe('cues', () => {
  const rng = createRng(3);
  const names = (events: GameEvent[]): string[] => soundsFor(events, rng).map((s) => s.name);

  it('maps game events to sounds', () => {
    expect(names([{ kind: 'hero', event: 'hopStart' }])).toEqual(['hop']);
    expect(names([{ kind: 'hero', event: 'fellOff' }])).toEqual(['fall']);
    expect(names([{ kind: 'hero', event: 'boarded' }])).toEqual(['lift']);
    expect(names([{ kind: 'cubeChanged', cell: { row: 1, col: 0 }, color: INTERMEDIATE, points: 15 }])).toEqual(['cubeIntermediate']);
    expect(names([{ kind: 'cubeChanged', cell: { row: 1, col: 0 }, color: DESTINATION, points: 25 }])).toEqual(['cubeGoal']);
    expect(names([{ kind: 'cubeChanged', cell: { row: 1, col: 0 }, color: START, points: 0 }])).toEqual(['cubeReverted']);
    expect(names([{ kind: 'caught', by: 'ball' }])).toEqual(['caught', 'babble:pip']);
    expect(names([{ kind: 'chaserLured', points: 500 }])).toEqual(['lured', 'babble:chaser']);
    expect(names([{ kind: 'collected', enemy: 'freezeOrb', points: 100 }])).toEqual(['freeze']);
    expect(names([{ kind: 'collected', enemy: 'undoer', points: 300 }])).toEqual(['catchUndoer']);
    expect(names([{ kind: 'spawned', enemy: 'crawlerLeft' }])).toEqual(['skitter']);
    expect(names([{ kind: 'spawned', enemy: 'ball' }])).toEqual(['drop']);
    expect(names([{ kind: 'demoStart', level: 1 }])).toEqual(['levelStart']);
    expect(names([{ kind: 'roundComplete', stage: { level: 1, round: 1 }, bonus: 1000, padBonus: 0 }])).toEqual([
      'roundComplete',
    ]);
    expect(names([{ kind: 'gameOver', score: 0 }])).toEqual(['gameOver']);
    expect(names([{ kind: 'extraLife', lives: 4 }])).toEqual(['extraLife']);
  });

  it('a played round makes sounds, never more than a handful per frame', () => {
    const game = createGame({ seed: 4 });
    const r = createRng(9);
    let heard = 0;
    let most = 0;
    for (let f = 0; f < 3000; f++) {
      const dir = f % 40 === 0 ? ((['downLeft', 'downRight'] as const)[r.int(2)] ?? null) : null;
      const n = soundsFor(updateGame(game, dir), r).length;
      heard += n;
      most = Math.max(most, n);
    }
    expect(heard).toBeGreaterThan(10);
    expect(most).toBeLessThanOrEqual(4);
  });
});
