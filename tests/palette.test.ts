import { describe, expect, it } from 'vitest';
import { CUBE_PALETTES, cubePaletteFor, PALETTE, screenColors } from '../src/game/palette.ts';
import { ALL_SPRITES, LIFT_PAD_COLORS } from '../src/game/sprites.ts';

function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function distance(a: string, b: string): number {
  const x = rgb(a);
  const y = rgb(b);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

/** Each character's main body color: what must stand out against the cubes. */
const CHARACTER_COLORS = {
  Pip: PALETTE.pipBody,
  'hazard ball': PALETTE.hazardRed,
  'egg / Chaser': PALETTE.chaserViolet,
  'freeze orb': PALETTE.freezeIce,
  'side crawler': PALETTE.pipSprout,
  Undoer: PALETTE.pipFeet,
};

const stages = Array.from({ length: 36 }, (_, i) => ({ level: Math.floor(i / 4) + 1, round: (i % 4) + 1 }));

describe('16-color limit', () => {
  it('every round shows at most 16 distinct colors', () => {
    for (const stage of stages) expect(screenColors(stage).length, `L${stage.level}R${stage.round}`).toBeLessThanOrEqual(16);
  });

  it('sprites and lift pads use only the fixed colors, so they are the same every round', () => {
    const fixed = new Set<string>(Object.values(PALETTE));
    for (const [name, sprite] of Object.entries(ALL_SPRITES)) {
      for (const c of Object.values(sprite.colors)) expect(fixed.has(c), name).toBe(true);
    }
    for (const c of LIFT_PAD_COLORS) expect(fixed.has(c)).toBe(true);
  });

  it('cube colors change from round to round', () => {
    for (let i = 1; i < stages.length; i++) {
      expect(cubePaletteFor(stages[i]!).name).not.toBe(cubePaletteFor(stages[i - 1]!).name);
    }
    expect(new Set(CUBE_PALETTES.map((p) => p.name)).size).toBe(CUBE_PALETTES.length);
  });
});

describe('readability', () => {
  for (const pal of CUBE_PALETTES) {
    it(`${pal.name}: characters stand out from every cube top and face`, () => {
      for (const [who, c] of Object.entries(CHARACTER_COLORS)) {
        for (const cube of [pal.topStart, pal.topIntermediate, pal.topGoal, pal.left, pal.right]) {
          expect(distance(c, cube), `${who} vs ${cube}`).toBeGreaterThanOrEqual(70);
        }
      }
    });

    it(`${pal.name}: the three top colors, the tops and faces, and the two faces are distinct`, () => {
      const tops = [pal.topStart, pal.topIntermediate, pal.topGoal];
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(distance(tops[i]!, tops[j]!)).toBeGreaterThanOrEqual(80);
      for (const t of tops) for (const f of [pal.left, pal.right]) expect(distance(t, f)).toBeGreaterThanOrEqual(60);
      expect(distance(pal.left, pal.right)).toBeGreaterThanOrEqual(50);
    });
  }
});
