// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The session moves between four screens: title, play, breathing, and goodnight.
//
// ?seed=N fixes the night sky. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createLullabyAudio } from './audio.js';
import { createWorld, EVENT_ALL_SETTLED, EVENT_BREATH_DONE, EVENT_SETTLED } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, createInput } from './input.js';
import { createRenderer, SCREEN_BREATH, SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createLullabyAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  audio.setDim(world.state.dim);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function begin() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.start();
    announce('Playing. Turn the wheel and tuck each star into its notch.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_DONE)) begin();
  }

  function step() {
    const events = world.step(STEP, input.direction(), input.takeDrag(), input.handOn);
    if (events & EVENT_SETTLED) {
      audio.chime();
      announce(`${world.state.settled} of 8 stars tucked in.`);
    }
    if (events & EVENT_ALL_SETTLED) {
      screen = SCREEN_BREATH;
      announce('Every star is tucked in. Breathe in, breathe out.');
    } else if (events & EVENT_BREATH_DONE) {
      screen = SCREEN_DONE;
      announce('Goodnight. Sleep well.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY || screen === SCREEN_BREATH) {
      while (accumulator >= STEP && (screen === SCREEN_PLAY || screen === SCREEN_BREATH)) {
        step();
        accumulator -= STEP;
      }
    } else {
      // On the title screen the wheel still drifts, so the night is alive behind the words.
      while (accumulator >= STEP) {
        world.step(STEP, 0, 0, false);
        accumulator -= STEP;
      }
    }
    audio.setDim(world.state.dim);
    renderer.draw(world, screen, now);
  }

  // Leaving the tab pauses nothing — there is nothing to lose here — but the sound
  // quiets while the tab is hidden, as the room would.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.setDim(0.95);
  });

  // A small window into the session for local testing (how many stars are tucked in,
  // which screen is showing); the game never reads it.
  window.__lullock = { world, get screen() { return screen; } };

  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
