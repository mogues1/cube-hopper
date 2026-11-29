// Colors. Every screen uses at most 16: the 10 fixed colors below plus the 6 cube colors of
// the current round's palette (tests enforce this for every round). Original palette; see
// docs/IP.md.

import { stageIndex } from './rules.ts';
import type { Stage } from './rules.ts';

/** Colors that never change: background, text and every character. */
export const PALETTE = {
  background: '#0d0f1f',
  text: '#f4f4ec',
  pipBody: '#2bb5a0',
  pipHighlight: '#8ff0dc',
  pipOutline: '#12333a',
  pipEyeWhite: '#f4f4ec', // same color as text
  pipFeet: '#f0a030', // also the Undoer's body and a lift-pad color
  pipSprout: '#6cc04a', // also the side crawlers
  hazardRed: '#d8323c',
  chaserViolet: '#8a4fd0',
  freezeIce: '#bfe8ff',
} as const;

export type PaletteName = keyof typeof PALETTE;

/** The six cube colors that change from round to round. */
export interface CubePalette {
  readonly name: string;
  readonly topStart: string;
  readonly topIntermediate: string;
  readonly topGoal: string;
  readonly left: string;
  readonly right: string;
  /** The dark line between a cube's left and right faces. */
  readonly edge: string;
}

const cube = (name: string, ...c: [string, string, string, string, string, string]): CubePalette => ({
  name,
  topStart: c[0],
  topIntermediate: c[1],
  topGoal: c[2],
  left: c[3],
  right: c[4],
  edge: c[5],
});

/**
 * Round palettes, cycled through the 36 rounds. Chosen so no character's main color comes
 * within an RGB distance of 70 of any cube top or face, the three top colors stay at least
 * 80 apart, and faces read apart from tops and from each other (see tests/palette.test.ts).
 */
export const CUBE_PALETTES: readonly CubePalette[] = [
  cube('gold, blue, pink', '#e0d070', '#4f7fe0', '#e86fa0', '#9a6a4a', '#5a2a35', '#2a1420'),
  cube('sand, orchid, navy', '#e6d3a3', '#e070b0', '#2f4a9a', '#7a6a50', '#4a3e2e', '#1e1a14'),
  cube('grey, yellow, plum', '#a8a8b8', '#f2e05a', '#7a2f6a', '#5a6a8a', '#363e56', '#16182a'),
  cube('peach, blue, maroon', '#f0b89a', '#4a7ae0', '#8a2438', '#4f7a6a', '#2e4a40', '#121e1a'),
  cube('cream, olive, blue', '#f0e6c8', '#a08a30', '#3a5ad0', '#8a5a7a', '#4e3046', '#1e121c'),
  cube('lime, pink, indigo', '#c8e070', '#ff8ac0', '#3a2a90', '#8a6040', '#503620', '#1e140a'),
  cube('rose, teal, ink', '#f07a8a', '#1f7a7a', '#2a2a5a', '#9a8a6a', '#5a5040', '#201c14'),
  cube('khaki, magenta, sky', '#c8b878', '#c03aa0', '#70b0f0', '#6a4a8a', '#3e2a52', '#160e20'),
  cube('tan, mauve, moss', '#e0d0b0', '#a05a80', '#4a6a2a', '#5a7a9a', '#34485e', '#121a22'),
  cube('sage, navy, rose', '#b8c870', '#2a3a7a', '#f0a0b8', '#7a3a3a', '#4a2222', '#1c0c0c'),
  cube('stone, coral, forest', '#b0b0a0', '#f06a80', '#2a6a4a', '#8a6a3a', '#523e22', '#20180c'),
  cube('butter, steel, wine', '#f0e4a0', '#8a9ab0', '#7a1a3a', '#4a6a7a', '#2a3e4a', '#0e161c'),
];

/** The cube palette for a round: one per round, cycling every 12 rounds. */
export function cubePaletteFor(stage: Stage): CubePalette {
  const p = CUBE_PALETTES[stageIndex(stage) % CUBE_PALETTES.length];
  if (!p) throw new Error('no cube palettes');
  return p;
}

/** Every distinct color that can be on screen during a round. */
export function screenColors(stage: Stage): string[] {
  const p = cubePaletteFor(stage);
  return [
    ...new Set([...Object.values(PALETTE), p.topStart, p.topIntermediate, p.topGoal, p.left, p.right, p.edge]),
  ];
}
