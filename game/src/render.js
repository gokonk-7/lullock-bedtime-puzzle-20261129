// Everything the eye sees, painted on one canvas: a night sky, the slow wheel, the moon
// waxing in its middle as the wedges settle, and finally the breathing circle. The scene
// is drawn at a fixed 1280x720 and scaled to the window, and a dark veil drawn over it
// grows with the world's dim level, so the room darkens smoothly from the first turn
// to the last breath.
import { BREATH, FIELD, FONT, PALETTE, UI_FONT, WHEEL } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_BREATH = 2;
export const SCREEN_DONE = 3;

const TWO_PI = Math.PI * 2;

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');

  function fitCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = FIELD.width * ratio;
    canvas.height = FIELD.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  function drawSky(state, time) {
    const sky = context.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = sky;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Stars fade as the room dims, so the sky itself seems to fall asleep.
    const starAlpha = Math.max(0.12, 0.9 - state.dim * 0.8);
    for (const star of state.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time / 900 + star.twinkle);
      context.globalAlpha = starAlpha * twinkle;
      context.fillStyle = PALETTE.stars;
      context.beginPath();
      context.arc(star.x, star.y, star.size, 0, TWO_PI);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawWedge(angle, settled, glow) {
    const span = TWO_PI / WHEEL.wedges;
    const gap = 0.035;
    const start = angle - span / 2 + gap;
    const end = angle + span / 2 - gap;
    context.beginPath();
    context.arc(WHEEL.centreX, WHEEL.centreY, WHEEL.outerRadius, start, end);
    context.arc(WHEEL.centreX, WHEEL.centreY, WHEEL.innerRadius, end, start, true);
    context.closePath();
    context.fillStyle = settled ? PALETTE.wedgeSettled : PALETTE.wedge;
    context.globalAlpha = settled ? 0.95 : 0.82;
    context.fill();
    context.globalAlpha = 1;
    context.strokeStyle = settled ? '#e8c87e' : PALETTE.wheelRim;
    context.lineWidth = settled ? 2.5 : 1;
    context.stroke();
    // A small star sits on each wedge, so the player can see it turn.
    const mid = (WHEEL.innerRadius + WHEEL.outerRadius) / 2;
    const sx = WHEEL.centreX + Math.cos(angle) * mid;
    const sy = WHEEL.centreY + Math.sin(angle) * mid;
    drawStar(sx, sy, settled ? 11 : 8, settled ? '#2b2113' : '#d9d4bd', glow);
  }

  function drawStar(x, y, radius, colour, glow) {
    context.save();
    context.translate(x, y);
    if (glow) {
      context.shadowColor = PALETTE.notchGlow;
      context.shadowBlur = 18;
    }
    context.fillStyle = colour;
    context.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? radius : radius * 0.45;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawWheel(world, time) {
    const state = world.state;
    // The rim the wedges turn inside, and the home notches on it.
    context.beginPath();
    context.arc(WHEEL.centreX, WHEEL.centreY, WHEEL.outerRadius + 14, 0, TWO_PI);
    context.fillStyle = PALETTE.wheelFace;
    context.fill();
    context.beginPath();
    context.arc(WHEEL.centreX, WHEEL.centreY, WHEEL.outerRadius + 14, 0, TWO_PI);
    context.strokeStyle = PALETTE.wheelRim;
    context.lineWidth = 2;
    context.stroke();
    for (const wedge of state.wedges) {
      const near = !wedge.settled && world.wedgeDistance(wedge) < WHEEL.glowWindow;
      const nx = WHEEL.centreX + Math.cos(wedge.home) * (WHEEL.outerRadius + 14);
      const ny = WHEEL.centreY + Math.sin(wedge.home) * (WHEEL.outerRadius + 14);
      drawStar(nx, ny, near ? 7 : 5, near ? PALETTE.notchGlow : PALETTE.notch, near);
    }
    // Unsettled wedges first; settled ones on top, locked into their notches.
    for (const wedge of state.wedges) {
      if (wedge.settled) continue;
      drawWedge(world.wedgeAngle(wedge), false, false);
    }
    for (const wedge of state.wedges) {
      if (!wedge.settled) continue;
      const fresh = state.elapsed - state.lastSettledAt < 1.2 && state.lastSettled === wedge.index;
      drawWedge(wedge.home, true, fresh);
    }
    // The moon in the middle waxes as the wedges settle: a sliver at the start, full
    // and round when the last star is tucked in.
    const moonFraction = state.settled / WHEEL.wedges;
    const moonRadius = WHEEL.innerRadius - 18;
    context.beginPath();
    context.arc(WHEEL.centreX, WHEEL.centreY, moonRadius, 0, TWO_PI);
    context.fillStyle = PALETTE.moon;
    context.globalAlpha = 0.25 + 0.75 * moonFraction;
    context.shadowColor = PALETTE.moonGlow;
    context.shadowBlur = 24 + 30 * moonFraction;
    context.fill();
    context.shadowBlur = 0;
    context.globalAlpha = 1;
    // The dark bite of the crescent shrinks as the moon waxes.
    if (moonFraction < 1) {
      const bite = moonRadius * (1 - moonFraction) * 1.9;
      context.beginPath();
      context.arc(WHEEL.centreX + bite * 0.55, WHEEL.centreY - bite * 0.12, moonRadius, 0, TWO_PI);
      context.fillStyle = PALETTE.wheelFace;
      context.fill();
    }
    // Closed eyes on the full moon: the night is asleep.
    if (moonFraction === 1) {
      context.strokeStyle = '#2b2113';
      context.lineWidth = 3;
      context.lineCap = 'round';
      for (const dx of [-22, 22]) {
        context.beginPath();
        context.arc(WHEEL.centreX + dx, WHEEL.centreY - 6, 9, Math.PI * 1.15, Math.PI * 1.85);
        context.stroke();
      }
    }
  }

  function drawTextLines(lines, centreX, startY, lineHeight) {
    lines.forEach((line, index) => {
      context.fillText(line, centreX, startY + index * lineHeight);
    });
  }

  function drawHint(state) {
    context.textAlign = 'center';
    context.fillStyle = PALETTE.muted;
    context.font = `15px ${UI_FONT}`;
    const tucked = state.settled === 0
      ? 'Drag the wheel, or hold ← →, and tuck each star into its glowing notch.'
      : state.settled < WHEEL.wedges
        ? `${state.settled} of ${WHEEL.wedges} stars tucked in — the room grows darker and quieter.`
        : 'Every star is tucked in.';
    context.fillText(tucked, FIELD.width / 2, FIELD.height - 58);
    context.fillStyle = PALETTE.muted;
    context.globalAlpha = 0.75;
    context.fillText('M — sound on or off · no score, no timer, nothing to win', FIELD.width / 2, FIELD.height - 32);
    context.globalAlpha = 1;
  }

  function drawTitle(state, time) {
    context.fillStyle = 'rgba(12, 14, 26, 0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.textAlign = 'center';
    context.fillStyle = PALETTE.text;
    context.font = `64px ${FONT}`;
    context.fillText('Lullock', FIELD.width / 2, 128);
    context.font = `italic 22px ${FONT}`;
    context.fillStyle = PALETTE.muted;
    context.fillText('the bedtime puzzle that dims you to sleep', FIELD.width / 2, 166);
    context.font = `18px ${UI_FONT}`;
    context.fillStyle = PALETTE.text;
    drawTextLines([
      'One slow wheel, eight sleepy stars.',
      'Turn the wheel and tuck each star into its notch.',
      'As they settle, the room darkens and the sound quiets,',
      'until the wheel is a full moon — and then, breathe.',
    ], FIELD.width / 2, 240, 30);
    const pulse = 0.6 + 0.4 * Math.sin(time / 500);
    context.globalAlpha = pulse;
    context.font = `20px ${UI_FONT}`;
    context.fillStyle = PALETTE.notchGlow;
    context.fillText('Click, or press Space, to begin', FIELD.width / 2, 420);
    context.globalAlpha = 1;
  }

  function drawBreathing(world) {
    const phase = world.breathPhase();
    const state = world.state;
    const ease = phase.breathingIn
      ? 1 - Math.pow(1 - phase.progress, 2)
      : Math.pow(1 - phase.progress, 2);
    const radius = BREATH.restRadius + (BREATH.fullRadius - BREATH.restRadius) * ease;
    context.beginPath();
    context.arc(FIELD.width / 2, 330, radius, 0, TWO_PI);
    context.fillStyle = 'rgba(201, 168, 106, 0.16)';
    context.fill();
    context.beginPath();
    context.arc(FIELD.width / 2, 330, radius, 0, TWO_PI);
    context.strokeStyle = PALETTE.breathRing;
    context.lineWidth = 2;
    context.stroke();
    context.textAlign = 'center';
    context.fillStyle = PALETTE.text;
    context.font = `30px ${FONT}`;
    context.fillText(phase.breathingIn ? 'breathe in…' : 'breathe out…', FIELD.width / 2, 340);
    context.font = `17px ${UI_FONT}`;
    context.fillStyle = PALETTE.muted;
    context.fillText(`breath ${phase.breath} of ${BREATH.breaths}`, FIELD.width / 2, 500);
  }

  function drawDone() {
    context.textAlign = 'center';
    context.fillStyle = PALETTE.text;
    context.font = `44px ${FONT}`;
    context.fillText('goodnight', FIELD.width / 2, 300);
    context.font = `19px ${UI_FONT}`;
    context.fillStyle = PALETTE.muted;
    context.fillText('The wheel is a full moon, the room is dark, the sound is a whisper.', FIELD.width / 2, 348);
    context.fillText('Sleep well. Press Space to turn the wheel again.', FIELD.width / 2, 382);
  }

  function draw(world, screen, time) {
    const state = world.state;
    drawSky(state, time);
    drawWheel(world, time);
    // The veil: a dark sheet over the whole scene that thickens with the dim level.
    // Text is painted after it, so the words stay readable in the dark.
    if (state.dim > 0.01) {
      context.fillStyle = `rgba(6, 8, 18, ${state.dim.toFixed(3)})`;
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    // During the breathing cue and after, the wheel fades away entirely, so the cue
    // stands alone on the dark: one circle, one breath, nothing else to look at.
    if (screen === SCREEN_BREATH || screen === SCREEN_DONE) {
      context.fillStyle = 'rgba(6, 8, 18, 0.55)';
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    if (screen === SCREEN_TITLE) drawTitle(state, time);
    else if (screen === SCREEN_PLAY) drawHint(state);
    else if (screen === SCREEN_BREATH) drawBreathing(world);
    else if (screen === SCREEN_DONE) drawDone();
  }

  return { draw };
}
