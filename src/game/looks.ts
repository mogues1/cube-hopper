// Which sprite (and animation frame) each actor is drawn with, and whether it is mirrored.
// Shared by the renderer and by collision detection, so what you see is exactly what collides.

import { ROWS } from './constants.ts';
import type { Enemy } from './enemies.ts';
import type { Hero } from './hero.ts';
import { isLeftward, isUpward } from './pyramid.ts';
import {
  CHASER,
  CHASER_EGG,
  CHASER_HOP,
  CRAWLER,
  CRAWLER_STEP,
  FREEZE_ORB,
  HAZARD_BALL,
  HAZARD_BALL_SQUASH,
  PIP_BACK,
  PIP_BACK_HOP,
  PIP_FRONT,
  PIP_FRONT_HOP,
  UNDOER,
  UNDOER_HOP,
} from './sprites.ts';
import type { PixelSprite } from './sprites.ts';

export interface Look {
  readonly sprite: PixelSprite;
  readonly mirrored: boolean;
}

/** Frames a hazard ball stays squashed after landing. */
export const SQUASH_FRAMES = 4;
/** Frames per crawler leg step and per egg wobble. */
export const STEP_FRAMES = 4;
export const WOBBLE_FRAMES = 6;

export function heroLook(hero: Hero): Look {
  const up = isUpward(hero.facing);
  const airborne = hero.state.kind === 'hopping' || hero.state.kind === 'falling';
  const sprite = up ? (airborne ? PIP_BACK_HOP : PIP_BACK) : airborne ? PIP_FRONT_HOP : PIP_FRONT;
  return { sprite, mirrored: isLeftward(hero.facing) };
}

export function enemyLook(enemy: Enemy): Look {
  const s = enemy.state;
  const hopping = s.kind === 'hopping';
  switch (enemy.kind) {
    case 'ball':
      return { sprite: s.kind === 'resting' && s.t < SQUASH_FRAMES ? HAZARD_BALL_SQUASH : HAZARD_BALL, mirrored: false };
    case 'freezeOrb':
      return { sprite: FREEZE_ORB, mirrored: false };
    case 'egg': {
      // Wobbles while it waits on the bottom row to hatch.
      const waiting = s.kind === 'resting' && enemy.cell.row === ROWS - 1;
      return { sprite: CHASER_EGG, mirrored: waiting && Math.floor(s.t / WOBBLE_FRAMES) % 2 === 1 };
    }
    case 'chaser':
      return { sprite: hopping ? CHASER_HOP : CHASER, mirrored: isLeftward(enemy.facing) };
    case 'undoer':
      return { sprite: hopping ? UNDOER_HOP : UNDOER, mirrored: isLeftward(enemy.facing) };
    case 'crawler': {
      const stepping = hopping && Math.floor(s.t / STEP_FRAMES) % 2 === 1;
      return { sprite: stepping ? CRAWLER_STEP : CRAWLER, mirrored: enemy.side === 'right' };
    }
  }
}

/** Top-left pixel where a sprite anchored at (x, y) is drawn. */
export function spriteOrigin(sprite: PixelSprite, x: number, y: number): { x: number; y: number } {
  return { x: Math.round(x - sprite.anchorX), y: Math.round(y - sprite.anchorY) };
}
