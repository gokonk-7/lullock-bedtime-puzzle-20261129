// The sound of the room: a soft two-note pad that never stops, and a single low chime
// each time a wedge settles. Everything is synthesised with WebAudio, so the game ships
// no sound files at all. The pad's loudness follows the dimming: as the room darkens,
// the sound quiets with it, never in a jump.
export function createLullabyAudio() {
  let context = null;
  let padGain = null;
  let master = null;
  let started = false;
  let muted = false;

  // The pad's target loudness, 0 to 1, set by the world each frame from the dim level.
  let targetLevel = 0.55;

  function ensure() {
    if (context) return;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    padGain = context.createGain();
    padGain.gain.value = 0;
    padGain.connect(master);
    // Two slow oscillators a fifth apart, through a low-pass filter, so the pad is warm
    // and round rather than bright.
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(padGain);
    for (const [frequency, gain] of [[110, 0.05], [164.81, 0.035], [220, 0.02]]) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      const voiceGain = context.createGain();
      voiceGain.gain.value = gain;
      voice.connect(voiceGain);
      voiceGain.connect(filter);
      voice.start();
    }
    // A slow swell keeps the pad breathing instead of sitting flat.
    const swell = context.createOscillator();
    swell.type = 'sine';
    swell.frequency.value = 0.05;
    const swellGain = context.createGain();
    swellGain.gain.value = 0.012;
    swell.connect(swellGain);
    swellGain.connect(padGain.gain);
    swell.start();
  }

  function start() {
    ensure();
    if (!context || started) return;
    started = true;
    void context.resume();
    master.gain.linearRampToValueAtTime(0.9, context.currentTime + 3);
  }

  // Called every frame with the room's dim level (0 bright, 1 dark): the pad fades down
  // as gently as the light does.
  function setDim(dim) {
    targetLevel = 0.55 * (1 - dim * 0.75);
    if (!context || !padGain) return;
    padGain.gain.setTargetAtTime(muted ? 0 : targetLevel, context.currentTime, 1.2);
  }

  // One soft chime, a low sine that fades over three seconds. Its volume also follows
  // the dimming, so later chimes are quieter than the first.
  function chime() {
    if (!context || muted) return;
    const now = context.currentTime;
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = 523.25;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12 * (0.4 + targetLevel), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3);
    voice.connect(gain);
    gain.connect(master);
    voice.start(now);
    voice.stop(now + 3.1);
    const fifth = context.createOscillator();
    fifth.type = 'sine';
    fifth.frequency.value = 783.99;
    const fifthGain = context.createGain();
    fifthGain.gain.setValueAtTime(0.0001, now);
    fifthGain.gain.exponentialRampToValueAtTime(0.05 * (0.4 + targetLevel), now + 0.02);
    fifthGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    fifth.connect(fifthGain);
    fifthGain.connect(master);
    fifth.start(now);
    fifth.stop(now + 2.3);
  }

  function toggleMute() {
    muted = !muted;
    if (context && padGain) padGain.gain.setTargetAtTime(muted ? 0 : targetLevel, context.currentTime, 0.4);
    return muted;
  }

  return { start, setDim, chime, toggleMute, get muted() { return muted; } };
}
