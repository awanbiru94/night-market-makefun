// Pointer and keyboard input. A click on a hotspot sends Mira walking to
// it; the use happens when she arrives, so walking and using answer at
// once and the player never waits on a menu. A click on open ground just
// walks. Arrow keys stroll, Enter uses the nearest hotspot.

import { FIELD, HOTSPOTS, MIRA } from './config.js';

export const ACTION_USE_NEAREST = 1;

export function createInput(scene, world) {
  let queued = 0;
  let left = false;
  let right = false;

  /** Walk to a point on the ground, then run `after` on arrival. */
  function walkTo(x, after) {
    const state = world.state;
    state.targetX = Math.max(24, Math.min(FIELD.width - 24, x));
    state.walking = true;
    state.pendingHotspot = after ?? null;
  }

  function nearestHotspot() {
    let best = null;
    let bestDistance = Infinity;
    for (const spot of HOTSPOTS) {
      const distance = Math.abs(spot.walkX - world.state.miraX);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = spot;
      }
    }
    return best;
  }

  function useNearest() {
    const spot = nearestHotspot();
    if (spot) walkTo(spot.walkX, spot.id);
  }

  scene.addEventListener('pointerdown', (event) => {
    const target = event.target.closest('[data-hotspot]');
    if (target) {
      const spot = HOTSPOTS.find((entry) => entry.id === target.dataset.hotspot);
      if (spot) walkTo(spot.walkX, spot.id);
      return;
    }
    const rect = scene.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
    walkTo(x, null);
  });

  scene.addEventListener('pointermove', (event) => {
    const target = event.target.closest('[data-hotspot]');
    scene.style.cursor = target ? 'pointer' : 'default';
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      left = true;
      event.preventDefault();
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      right = true;
      event.preventDefault();
    } else if (event.code === 'Enter' || event.code === 'Space') {
      if (!event.repeat) queued |= ACTION_USE_NEAREST;
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') left = false;
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') right = false;
  });
  window.addEventListener('blur', () => {
    left = false;
    right = false;
  });

  return {
    walkTo,
    useNearest,
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = queued;
      queued = 0;
      return taken;
    },
  };
}

/** Advance Mira one frame toward her target; true when she just arrived. */
export function stepWalk(state, dt) {
  if (!state.walking) return false;
  const distance = state.targetX - state.miraX;
  if (Math.abs(distance) <= MIRA.arriveDistance) {
    state.miraX = state.targetX;
    state.walking = false;
    return true;
  }
  const step = MIRA.speed * dt;
  state.facing = distance > 0 ? 1 : -1;
  state.miraX += Math.sign(distance) * Math.min(step, Math.abs(distance));
  return false;
}
