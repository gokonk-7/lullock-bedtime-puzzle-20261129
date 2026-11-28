// The night wheel itself: one slow-turning ring of eight wedge tiles, each with a home
// notch on the rim. A wedge settles only while the player's hand is on the wheel —
// dragging it, or holding an arrow key — so the room darkens because the player turned
// it, never on its own. When the last wedge settles, the wheel becomes a full moon and
// the session closes on the breathing cue.
import { BREATH, DIM, STEP, WHEEL } from './config.js';

export const EVENT_SETTLED = 1;
export const EVENT_ALL_SETTLED = 2;
export const EVENT_BREATH_DONE = 4;

const TWO_PI = Math.PI * 2;

function wrapAngle(angle) {
  let wrapped = angle % TWO_PI;
  if (wrapped > Math.PI) wrapped -= TWO_PI;
  if (wrapped < -Math.PI) wrapped += TWO_PI;
  return wrapped;
}

export function createWorld(random) {
  const state = {
    angle: 0,
    // Radians per second the wheel is turning right now (drift plus the player's hand).
    spin: 0,
    settled: 0,
    elapsed: 0,
    dim: 0,
    // 0 = playing, 1 = breathing, 2 = goodnight.
    phase: 0,
    breathTime: 0,
    breathIndex: 0,
    // The last wedge that settled, for a short glow in the renderer.
    lastSettled: -1,
    lastSettledAt: -10,
    wedges: [],
    stars: [],
  };

  function reset() {
    state.angle = 0;
    state.spin = 0;
    state.settled = 0;
    state.elapsed = 0;
    state.dim = 0;
    state.phase = 0;
    state.breathTime = 0;
    state.breathIndex = 0;
    state.lastSettled = -1;
    state.lastSettledAt = -10;
    state.wedges = [];
    for (let i = 0; i < WHEEL.wedges; i += 1) {
      state.wedges.push({
        index: i,
        home: (i * TWO_PI) / WHEEL.wedges,
        settled: false,
        // Each wedge starts turned away from home by a different amount, so the first
        // minutes are all gentle turning, never a wedge already in place.
        offset: random.range(0.5, Math.PI),
      });
    }
    state.stars = [];
    for (let i = 0; i < 90; i += 1) {
      state.stars.push({
        x: random.range(0, 1280),
        y: random.range(0, 560),
        size: random.range(0.7, 2.2),
        twinkle: random.range(0, TWO_PI),
      });
    }
  }

  // Where a wedge sits right now, in radians around the wheel. A settled wedge locks
  // into its home notch on the rim and stays there while the rest of the wheel turns on.
  function wedgeAngle(wedge) {
    if (wedge.settled) return wedge.home;
    return wrapAngle(wedge.home + wedge.offset + state.angle);
  }

  // How far a wedge is from its home notch, in radians, always the short way round.
  function wedgeDistance(wedge) {
    return Math.abs(wrapAngle(wedgeAngle(wedge) - wedge.home));
  }

  // One fixed step. `turn` is -1, 0 or 1 from the keys, `drag` the radians the pointer
  // turned the wheel this frame, and `handOn` whether the player is touching the wheel.
  function step(dt, turn, drag, handOn) {
    if (state.phase === 2) return 0;
    let events = 0;
    state.elapsed += dt;

    if (state.phase === 1) {
      state.breathTime += dt;
      const breathLength = BREATH.inSeconds + BREATH.outSeconds;
      state.breathIndex = Math.min(BREATH.breaths - 1, Math.floor(state.breathTime / breathLength));
      if (state.breathTime >= BREATH.breaths * breathLength) {
        state.phase = 2;
        events |= EVENT_BREATH_DONE;
      }
      state.dim += (DIM.goodnight - state.dim) * Math.min(1, dt * 0.25);
      return events;
    }

    // The wheel always drifts, slow as a minute hand; the player's hand turns it faster.
    const targetSpin = WHEEL.drift + turn * WHEEL.keyTurn;
    state.spin += (targetSpin - state.spin) * Math.min(1, dt * 3);
    state.angle = wrapAngle(state.angle + state.spin * dt + drag);

    // A wedge settles only while the hand is on the wheel and the wedge is near home.
    if (handOn) {
      for (const wedge of state.wedges) {
        if (wedge.settled) continue;
        if (wedgeDistance(wedge) < WHEEL.settleWindow) {
          wedge.settled = true;
          state.settled += 1;
          state.lastSettled = wedge.index;
          state.lastSettledAt = state.elapsed;
          events |= EVENT_SETTLED;
          if (state.settled === WHEEL.wedges) {
            state.phase = 1;
            events |= EVENT_ALL_SETTLED;
          }
        }
      }
    }

    // The room darkens with every settled wedge and a little with time, smoothly.
    const targetDim = Math.min(
      DIM.maxPlay,
      state.settled * DIM.perWedge + (state.elapsed / 60) * DIM.perMinute,
    );
    state.dim += (targetDim - state.dim) * Math.min(1, dt * 0.8);
    return events;
  }

  // The breathing cue's progress: which breath, and how far through its in or out.
  function breathPhase() {
    const breathLength = BREATH.inSeconds + BREATH.outSeconds;
    const within = state.breathTime % breathLength;
    const breathingIn = within < BREATH.inSeconds;
    const progress = breathingIn ? within / BREATH.inSeconds : (within - BREATH.inSeconds) / BREATH.outSeconds;
    return { breath: state.breathIndex + 1, breathingIn, progress };
  }

  reset();
  return { state, reset, step, wedgeAngle, wedgeDistance, breathPhase };
}

export { STEP };
