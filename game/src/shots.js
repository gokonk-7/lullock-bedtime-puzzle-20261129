// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot
// (turn the wheel toward the nearest unsettled wedge's home notch while the hand is on
// it), so the frame is what a real session looks like and the same seed always gives
// the same frame.
import { STEP, WHEEL } from './config.js';
import { EVENT_ALL_SETTLED } from './world.js';
import { SCREEN_BREATH, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_STEPS = 5 * 60;
const PLAY_STEPS = 4 * 60;
const SAMPLE = 1 / 30;

/** Which way to turn so the nearest unsettled wedge reaches home soonest. */
function autopilot(world) {
  let best = null;
  let bestDistance = Infinity;
  for (const wedge of world.state.wedges) {
    if (wedge.settled) continue;
    const distance = world.wedgeDistance(wedge);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = wedge;
    }
  }
  if (!best) return 0;
  // The wedge rides on the wheel's angle: turning the wheel one way brings it home.
  const signed = ((best.offset + world.state.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return signed > 0.02 ? -1 : signed < -0.02 ? 1 : 0;
}

function runSteps(world, steps, drive) {
  for (let index = 0; index < steps; index += 1) {
    const turn = drive ? autopilot(world) : 0;
    const events = world.step(STEP, turn, 0, drive);
    if (events & EVENT_ALL_SETTLED) break;
  }
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    runSteps(world, START_STEPS, false);
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    runSteps(world, PLAY_STEPS, true);
    return { screen: SCREEN_PLAY };
  }
  // End: settle every wedge, then run the breathing cue halfway through its second breath.
  runSteps(world, 60 * 60 * 8, true);
  const breathSeconds = 10 + 4 + 2;
  for (let index = 0; index < breathSeconds / STEP; index += 1) world.step(STEP, 0, 0, false);
  return { screen: SCREEN_BREATH };
}

export { SAMPLE, WHEEL };
