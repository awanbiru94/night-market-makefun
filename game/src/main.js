// Boot and the one loop: pointer and keys are read every frame, Mira walks
// in small steps toward where she was sent, and the renderer paints what
// is there. The game has two screens: playing, and the win panel.
//
// ?seed=N is accepted for symmetry with the kit but the market is
// hand-placed, so a seed changes nothing. ?shot=start|play|trade|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { MIRA } from './config.js';
import { createWorld, EVENT_DENIED, EVENT_PICKUP, EVENT_TRADE, EVENT_WIN } from './story.js';
import { ACTION_USE_NEAREST, createInput, stepWalk } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_WIN } from './render.js';
import { playDenied, playPickup, playStep, playTrade, playWin } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const world = createWorld();
const renderer = createRenderer();
const status = document.getElementById('status');

function announce(message) {
  status.textContent = message;
}

function soundFor(events) {
  if (events & EVENT_WIN) playWin();
  else if (events & EVENT_TRADE) playTrade();
  else if (events & EVENT_PICKUP) playPickup();
  else if (events & EVENT_DENIED) playDenied();
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, world);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(renderer.scene, world);
  let screen = SCREEN_PLAY;
  let last = performance.now();
  let stepTimer = 0;

  function useHotspot(id) {
    const events = world.useHotspot(id);
    soundFor(events);
    if (events & EVENT_WIN) {
      screen = SCREEN_WIN;
      announce('You win. The recipe book is home.');
    } else {
      announce(`${world.state.dialogue.speaker}: ${world.state.dialogue.text}`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;

    const actions = input.takeActions();
    if (actions & ACTION_USE_NEAREST) input.useNearest();

    const direction = input.direction();
    if (direction !== 0 && !world.state.walking) {
      world.state.targetX = Math.max(24, Math.min(1280 - 24, world.state.miraX + direction * MIRA.speed * 0.5));
      world.state.walking = true;
      world.state.pendingHotspot = null;
    }
    if (world.state.walking) {
      stepTimer += dt;
      if (stepTimer > 0.28) {
        stepTimer = 0;
        playStep();
      }
      if (stepWalk(world.state, dt)) {
        const pending = world.state.pendingHotspot;
        world.state.pendingHotspot = null;
        if (pending) useHotspot(pending);
      }
    }
    renderer.draw(world.state, world);
  }

  announce('The Night Market of Lost Things. Click a glowing place to walk there and use it.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

// The win panel's promise: one click starts the market over.
document.getElementById('winPanel').addEventListener('click', () => window.location.reload());
