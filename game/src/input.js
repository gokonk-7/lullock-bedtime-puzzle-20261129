// Pointer and keyboard input. Dragging the wheel turns it; the arrow keys turn it too.
// Nothing here is fast: a drag turns the wheel exactly as far as the hand moves, and
// the keys turn it at the gentle pace the config sets.
export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

export function createInput(canvas) {
  let actions = 0;
  let keyTurn = 0;
  let dragging = false;
  let lastPointerAngle = 0;
  let dragRadians = 0;
  let handOn = false;

  const wheelCentre = () => {
    const rect = canvas.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height * 0.52 };
  };

  function pointerAngle(event) {
    const centre = wheelCentre();
    return Math.atan2(event.clientY - centre.y, event.clientX - centre.x);
  }

  function onPointerDown(event) {
    canvas.setPointerCapture(event.pointerId);
    dragging = true;
    handOn = true;
    lastPointerAngle = pointerAngle(event);
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastPointerAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    // A full drag across the wheel is a slow turn, never a spin.
    dragRadians += delta;
    lastPointerAngle = angle;
  }

  function onPointerUp() {
    dragging = false;
    handOn = keyTurn !== 0;
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowLeft') { keyTurn = -1; handOn = true; event.preventDefault(); }
    else if (event.key === 'ArrowRight') { keyTurn = 1; handOn = true; event.preventDefault(); }
    else if (event.key === ' ' || event.key === 'Enter') { actions |= ACTION_CONFIRM; event.preventDefault(); }
    else if (event.key === 'm' || event.key === 'M') { actions |= ACTION_MUTE; }
  }

  function onKeyUp(event) {
    if ((event.key === 'ArrowLeft' && keyTurn === -1) || (event.key === 'ArrowRight' && keyTurn === 1)) {
      keyTurn = 0;
      handOn = dragging;
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeDrag() {
      const taken = dragRadians;
      dragRadians = 0;
      return taken;
    },
    direction() { return keyTurn; },
    get handOn() { return handOn; },
    get dragging() { return dragging; },
  };
}
