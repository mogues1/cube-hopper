// Which sounds each game event plays. Pure, so it can be tested without a browser.

import type { GameEvent } from '../game/game.ts';
import type { Rng } from '../game/rng.ts';
import { DESTINATION, INTERMEDIATE } from '../game/rules.ts';
import { babble, JINGLES, SFX, VOICES } from './sounds.ts';
import type { SoundSpec } from './sounds.ts';

/** Sounds for one step's events, in order. `rng` varies the babble. */
export function soundsFor(events: readonly GameEvent[], rng: Rng): SoundSpec[] {
  const out: SoundSpec[] = [];
  for (const e of events) {
    switch (e.kind) {
      case 'demoStart':
        out.push(JINGLES.levelStart);
        break;
      case 'cubeChanged':
        // By the new color, so the level demo sounds the same as play.
        out.push(e.color === DESTINATION ? SFX.cubeGoal : e.color === INTERMEDIATE ? SFX.cubeIntermediate : SFX.cubeReverted);
        break;
      case 'roundComplete':
        out.push(JINGLES.roundComplete);
        break;
      case 'hero':
        if (e.event === 'hopStart') out.push(SFX.hop);
        else if (e.event === 'fellOff') out.push(SFX.fall);
        else if (e.event === 'boarded') out.push(SFX.lift);
        break;
      case 'spawned':
        out.push(e.enemy === 'crawlerLeft' || e.enemy === 'crawlerRight' ? SFX.skitter : SFX.drop);
        break;
      case 'hatched':
        out.push(SFX.hatch);
        break;
      case 'padUsed':
        break; // the hero's 'boarded' event plays the lift sound
      case 'chaserLured':
        out.push(SFX.lured, babble(VOICES.chaser, rng));
        break;
      case 'collected':
        out.push(e.enemy === 'freezeOrb' ? SFX.freeze : SFX.catchUndoer);
        break;
      case 'frozen':
        break; // the freeze orb's 'collected' sound covers it
      case 'thawed':
        out.push(SFX.thaw);
        break;
      case 'caught':
        out.push(SFX.caught, babble(VOICES.pip, rng));
        break;
      case 'lifeLost':
        break; // already heard as 'caught' or 'fall'
      case 'extraLife':
        out.push(JINGLES.extraLife);
        break;
      case 'gameOver':
        out.push(JINGLES.gameOver);
        break;
      case 'roundStart':
        break;
    }
  }
  return out;
}
