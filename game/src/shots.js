// The screenshot scenes behind ?shot=start|play|trade|end. Each one plays
// the real rules forward from a fresh world — the same hotspot calls live
// play makes, with no walk in between — so the frame is what a short game
// really looks like, and the same seed always gives the same frame.

import { SCREEN_PLAY, SCREEN_WIN } from './render.js';

/** Run the puzzle chain up to the step named: lantern, coin, tea, book. */
function playChain(world, through) {
  const steps = ['brazier', 'alley', 'tea', 'crow'];
  const stop = steps.indexOf(through);
  for (let index = 0; index <= stop; index += 1) world.useHotspot(steps[index]);
}

export function stageShot(name, world) {
  const state = world.state;
  if (name === 'play') {
    playChain(world, 'tea');
    state.miraX = 320;
    state.facing = 1;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'trade') {
    playChain(world, 'tea');
    world.peekCrow();
    state.miraX = 700;
    state.facing = 1;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    playChain(world, 'crow');
    state.miraX = 700;
    state.facing = 1;
    return { screen: SCREEN_WIN };
  }
  return { screen: SCREEN_PLAY };
}
