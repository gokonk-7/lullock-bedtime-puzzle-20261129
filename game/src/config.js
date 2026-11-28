// Every tuning number and colour in one place. The night is a fixed 1280x720 logical
// scene; the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

// The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate.
export const STEP = 1 / 60;

// The wheel: eight wedge tiles around one slow-turning night wheel. The wheel drifts on its
// own at a pace a tired person can follow, and the player's hand turns it faster.
export const WHEEL = {
  wedges: 8,
  centreX: 640,
  centreY: 372,
  outerRadius: 218,
  innerRadius: 96,
  // Radians per second of the wheel's own idle drift: one full turn takes about five minutes.
  drift: 0.021,
  // How fast a held arrow key turns the wheel, radians per second: a full turn takes
  // about sixteen seconds of holding, so the hand sets the pace but never rushes.
  keyTurn: 0.4,
  // How close a wedge must be to its home notch, in radians, to settle.
  settleWindow: 0.075,
  // How near a wedge must be to its home notch before the notch starts to glow.
  glowWindow: 0.35,
};

// Dimming: each settled wedge darkens the room a little, and time darkens it a little more,
// so the scene is always brightest at the first turn and nearly asleep by the last.
export const DIM = {
  perWedge: 0.062,
  perMinute: 0.05,
  maxPlay: 0.62,
  breathing: 0.86,
  goodnight: 0.93,
};

// The closing breathing cue: four slow breaths, in for four seconds, out for six.
export const BREATH = {
  breaths: 4,
  inSeconds: 4,
  outSeconds: 6,
  // Radius of the breathing circle, in pixels, at rest and at full breath.
  restRadius: 58,
  fullRadius: 132,
};

// A soft, low-contrast night palette that stays readable as it darkens.
export const PALETTE = {
  skyTop: '#2b3350',
  skyBottom: '#171a2e',
  stars: '#e8e4d2',
  moon: '#f4ead0',
  moonGlow: '#f4ead0',
  wheelFace: '#232a44',
  wheelRim: '#3d4a6e',
  wedge: '#4a5878',
  wedgeSettled: '#c9a86a',
  notch: '#8b93a3',
  notchGlow: '#ffd98a',
  text: '#e9e4d3',
  muted: '#9aa1b5',
  breathRing: '#c9a86a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
