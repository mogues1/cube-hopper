import { soundsFor } from './audio/cues.ts';
import { AudioPlayer } from './audio/player.ts';
import { attachKeyboard, DirectionInput } from './engine/input.ts';
import { browserScheduler, createLoop } from './engine/loop.ts';
import { setupScreen } from './engine/screen.ts';
import { MAX_FRAME_MS, SCREEN_H, SCREEN_W, STEP_MS } from './game/constants.ts';
import { createGame, updateGame } from './game/game.ts';
import { renderFrame } from './game/render.ts';
import { createRng } from './game/rng.ts';
import { LEVEL_COUNT } from './game/rules.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#screen');
if (!canvas) throw new Error('#screen canvas missing');

const ctx = setupScreen(canvas, { width: SCREEN_W, height: SCREEN_H });
// The controls hint is pinned under the canvas; hide it when the canvas leaves no room,
// so it never covers the in-game captions at the bottom of the screen.
const hint = document.querySelector<HTMLElement>('.hint');
const HINT_ROOM_PX = 28;
const placeHint = (): void => {
  if (!hint) return;
  const below = (window.innerHeight - canvas.getBoundingClientRect().height) / 2;
  hint.hidden = below < HINT_ROOM_PX;
};
placeHint();
window.addEventListener('resize', placeHint);

const input = new DirectionInput();
attachKeyboard(window, input);

// Sound starts on the first key press or tap (browsers block audio until then). M mutes;
// the choice is remembered in this browser when storage is available.
const MUTE_KEY = 'cube-hopper:muted';
const audio = new AudioPlayer();
const soundRng = createRng(Date.now() >>> 0); // separate from the game's, so sound never changes play
try {
  audio.setMuted(window.localStorage.getItem(MUTE_KEY) === '1');
} catch {
  // storage blocked: start unmuted
}
const unlockAudio = (): void => audio.unlock();
window.addEventListener('keydown', unlockAudio);
window.addEventListener('pointerdown', unlockAudio);
window.addEventListener('keydown', (e) => {
  if (e.code !== 'KeyM' || e.repeat) return;
  audio.setMuted(!audio.isMuted);
  try {
    window.localStorage.setItem(MUTE_KEY, audio.isMuted ? '1' : '0');
  } catch {
    // storage blocked: mute still works for this visit
  }
});

// Dev/playtest shortcuts: ?level=N starts at level N (1–9), round 1; ?enemies=0 turns
// enemies off (the empty pyramid of M2).
const params = new URLSearchParams(window.location.search);
const startLevel = Number(params.get('level'));
const game = createGame({
  stage:
    Number.isInteger(startLevel) && startLevel >= 1 && startLevel <= LEVEL_COUNT
      ? { level: startLevel, round: 1 }
      : undefined,
  enemies: params.get('enemies') !== '0',
  seed: Date.now() >>> 0,
});

const loop = createLoop(
  {
    stepMs: STEP_MS,
    maxFrameMs: MAX_FRAME_MS,
    update: () => {
      const { pressed, held } = input.poll();
      audio.play(soundsFor(updateGame(game, pressed, held), soundRng));
    },
    render: () => renderFrame(ctx, game),
  },
  browserScheduler,
);

// Pause when the tab is hidden so background timer throttling cannot cause unfair deaths.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    loop.stop();
    input.reset();
    audio.suspend(true);
  } else {
    audio.suspend(false);
    loop.start();
  }
});

loop.start();
