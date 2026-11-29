// Pixel-art sprites as character grids. All art is original (see docs/IP.md).
// Each character maps to a fixed palette color; '.' is transparent. Sprites only use the
// fixed colors, so they look the same whatever the round's cube palette.

import { PALETTE } from './palette.ts';

export interface PixelSprite {
  readonly width: number;
  readonly height: number;
  readonly rows: readonly string[];
  readonly colors: Readonly<Record<string, string>>;
  /** Pixel inside the sprite that sits on the ground point. */
  readonly anchorX: number;
  readonly anchorY: number;
}

/** Same sprite with some rows replaced (for animation frames). */
function withRows(base: PixelSprite, replace: Readonly<Record<number, string>>): PixelSprite {
  return { ...base, rows: base.rows.map((row, i) => replace[i] ?? row) };
}

// --- Pip ------------------------------------------------------------------------------------

const PIP_COLORS = {
  o: PALETTE.pipOutline,
  b: PALETTE.pipBody,
  h: PALETTE.pipHighlight,
  w: PALETTE.pipEyeWhite,
  k: PALETTE.pipOutline,
  f: PALETTE.pipFeet,
  g: PALETTE.pipSprout,
} as const;

/** Pip facing right, eye visible (used for downward hops; mirrored for left). */
export const PIP_FRONT: PixelSprite = {
  width: 16,
  height: 16,
  anchorX: 8,
  anchorY: 15,
  colors: PIP_COLORS,
  rows: [
    '......gg........',
    '.......g........',
    '.....oooooo.....',
    '...oobbbbbboo...',
    '..obhhbbbbbbbo..',
    '..obhbbwwwwbbo..',
    '.obbbbwwwkkwbbo.',
    '.obbbbwwwkkwbbo.',
    '.obbbbbwwwwbbbo.',
    '.obbbbbbbbbbbbo.',
    '..obbbbbbbbbbo..',
    '..obbbbbbbbbbo..',
    '...oobbbbbboo...',
    '.....oooooo.....',
    '....ff....ff....',
    '...fff...fff....',
  ],
};

/** Mid-hop: feet tucked up under the body. */
export const PIP_FRONT_HOP: PixelSprite = withRows(PIP_FRONT, {
  0: '.....gg.........',
  14: '.....ff..ff.....',
  15: '................',
});

/** Caught: eye crossed out while everything freezes. */
export const PIP_DAZED: PixelSprite = withRows(PIP_FRONT, {
  6: '.obbbbwkwwkwbbo.',
  7: '.obbbbwwkkwwbbo.',
  8: '.obbbbbkwwkbbbo.',
});

const noEye = (s: PixelSprite): PixelSprite => ({ ...s, rows: s.rows.map((r) => r.replace(/[wk]/g, 'b')) });

/** Pip seen from behind (used for upward hops). */
export const PIP_BACK: PixelSprite = noEye(PIP_FRONT);
export const PIP_BACK_HOP: PixelSprite = noEye(PIP_FRONT_HOP);

// --- Enemies --------------------------------------------------------------------------------

/** Hazard ball: glossy crimson sphere with one highlight. */
export const HAZARD_BALL: PixelSprite = {
  width: 10,
  height: 10,
  anchorX: 5,
  anchorY: 9,
  colors: { r: PALETTE.hazardRed, w: PALETTE.pipEyeWhite, k: PALETTE.pipOutline },
  rows: [
    '...rrrr...',
    '.rrrrrrrr.',
    '.rwwrrrrr.',
    'rrwrrrrrrr',
    'rrrrrrrrrr',
    'rrrrrrrrrr',
    'rrrrrrrrrr',
    '.rrrrrrrr.',
    '.krrrrrrk.',
    '...kkkk...',
  ],
};

/** The hazard ball squashed flat for a moment after each landing. */
export const HAZARD_BALL_SQUASH: PixelSprite = {
  ...HAZARD_BALL,
  rows: [
    '..........',
    '..........',
    '..rrrrrr..',
    '.rwwrrrrr.',
    'rrwrrrrrrr',
    'rrrrrrrrrr',
    'rrrrrrrrrr',
    'rrrrrrrrrr',
    '.krrrrrrk.',
    '..kkkkkk..',
  ],
};

/** The Chaser's egg: speckled violet oval. */
export const CHASER_EGG: PixelSprite = {
  width: 10,
  height: 12,
  anchorX: 5,
  anchorY: 11,
  colors: { v: PALETTE.chaserViolet, w: PALETTE.pipEyeWhite, k: PALETTE.pipOutline },
  rows: [
    '...vvvv...',
    '..vvvvvv..',
    '.vvwvvvvv.',
    '.vvvvvwvv.',
    'vvvvvvvvvv',
    'vwvvvvvvvv',
    'vvvvvwvvvv',
    'vvvvvvvvwv',
    'vvwvvvvvvv',
    '.vvvvvvvv.',
    '.kvvvvvvk.',
    '...kkkk...',
  ],
};

/** The Chaser: lanky violet lizard with a big eye and a curled tail, facing right. */
export const CHASER: PixelSprite = {
  width: 16,
  height: 16,
  anchorX: 8,
  anchorY: 15,
  colors: { v: PALETTE.chaserViolet, w: PALETTE.pipEyeWhite, k: PALETTE.pipOutline, f: PALETTE.pipFeet },
  rows: [
    '................',
    '.....kkkkk......',
    '....kvvvvvk.....',
    '...kvvwwwvvk....',
    '...kvvwkkwvk....',
    '...kvvvwwvvvkkk.',
    '....kvvvvvvvvvk.',
    '.....kvvvvkkkk..',
    '......kvvk......',
    '.....kvvvvk.....',
    '....kvvvvvvk.kk.',
    '....kvvvvvvkkvvk',
    '.....kvvvvk.kvk.',
    '.....kvvvvkkvk..',
    '......kvvk.kk...',
    '.....ff..ff.....',
  ],
};

/** Mid-hop: tail flicks out, feet together. */
export const CHASER_HOP: PixelSprite = withRows(CHASER, {
  13: '.....kvvvvk.kvk.',
  14: '......kvvk...kk.',
  15: '......ffff......',
});

/** Freeze orb: pale ice-blue orb with a snowflake glint. */
export const FREEZE_ORB: PixelSprite = {
  width: 10,
  height: 10,
  anchorX: 5,
  anchorY: 9,
  colors: { b: PALETTE.freezeIce, w: PALETTE.pipEyeWhite, k: PALETTE.pipOutline, s: PALETTE.pipOutline },
  rows: [
    '...bbbb...',
    '.bbbbbbbb.',
    '.bbbsbbbb.',
    'bbsbsbsbbb',
    'bbbsssbbbb',
    'bsssssssbb',
    'bbbsssbbbb',
    '.bsbsbsbb.',
    '.kbbsbbbk.',
    '...kkkk...',
  ],
};

/** Side crawler: a green beetle that clings to the cube sides (mirrored for the right side). */
export const CRAWLER: PixelSprite = {
  width: 12,
  height: 10,
  anchorX: 6,
  anchorY: 5,
  colors: { g: PALETTE.pipSprout, w: PALETTE.pipEyeWhite, k: PALETTE.pipOutline },
  rows: [
    '....kkkk....',
    '..kkggggkk..',
    '.kggwggwggk.',
    'kggggggggggk',
    'kgkgggggkggk',
    'kggggggggggk',
    '.kgggkkgggk.',
    '..kkggggkk..',
    '.k..kkkk..k.',
    'k..k....k..k',
  ],
};

/** Mid-step: the other pair of legs forward. */
export const CRAWLER_STEP: PixelSprite = withRows(CRAWLER, {
  8: 'k...kkkk...k',
  9: '.k..k..k..k.',
});

/**
 * Undoer: small orange gremlin carrying a paint roller. The roller (`y`) is painted with
 * the current round's start color when drawn; the color here is only a fallback.
 */
export const UNDOER: PixelSprite = {
  width: 12,
  height: 12,
  anchorX: 6,
  anchorY: 11,
  colors: { o: PALETTE.pipFeet, y: PALETTE.text, w: PALETTE.pipEyeWhite, k: PALETTE.pipOutline },
  rows: [
    'yyyyyy......',
    'kkkkkk......',
    '..k.........',
    '..k..oooo...',
    '..k.oooooo..',
    '..koowwowwo.',
    '..kooookooo.',
    '..koooooooo.',
    '...oooooooo.',
    '....oooooo..',
    '....o....o..',
    '...kk...kk..',
  ],
};

/** Mid-hop: feet tucked. */
export const UNDOER_HOP: PixelSprite = withRows(UNDOER, {
  10: '....oo..oo..',
  11: '............',
});

// --- Props ----------------------------------------------------------------------------------

/** Colors a lift pad cycles through to look like it is spinning. */
export const LIFT_PAD_COLORS: readonly string[] = [
  PALETTE.pipFeet,
  PALETTE.freezeIce,
  PALETTE.pipSprout,
  PALETTE.pipHighlight,
];

/** Lift pad: a flat hexagonal disc; `c` is its current cycle color. */
export const LIFT_PAD: PixelSprite = {
  width: 14,
  height: 6,
  anchorX: 7,
  anchorY: 1,
  colors: { c: PALETTE.pipFeet, w: PALETTE.pipEyeWhite, k: PALETTE.pipOutline },
  rows: [
    '...cccccccc...',
    '.cccwwwwwwccc.',
    'cccccccccccccc',
    'cccccccccccccc',
    '.kcccccccccck.',
    '...kkkkkkkk...',
  ],
};

/** Small Pip head for the lives display. */
export const LIFE_ICON: PixelSprite = {
  width: 7,
  height: 7,
  anchorX: 0,
  anchorY: 0,
  colors: PIP_COLORS,
  rows: ['...g...', '.bbbbb.', 'bbwwbbb', 'bbwkbbb', 'bbbbbbb', '.bbbbb.', '.f...f.'],
};

export const ALL_SPRITES: Readonly<Record<string, PixelSprite>> = {
  PIP_FRONT,
  PIP_FRONT_HOP,
  PIP_DAZED,
  PIP_BACK,
  PIP_BACK_HOP,
  HAZARD_BALL,
  HAZARD_BALL_SQUASH,
  CHASER_EGG,
  CHASER,
  CHASER_HOP,
  FREEZE_ORB,
  CRAWLER,
  CRAWLER_STEP,
  UNDOER,
  UNDOER_HOP,
  LIFT_PAD,
  LIFE_ICON,
};
