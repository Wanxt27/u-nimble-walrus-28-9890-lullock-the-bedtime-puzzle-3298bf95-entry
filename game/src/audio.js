// Lullock ambient sound: a soft generated hum from WebAudio oscillators.
// No audio files, no other effects. The hum starts barely audible and
// quiets one step with each finished constellation, fading slowly so the
// volume never jumps. It only begins after the player's first gesture,
// as browsers require.

// One volume step per dim rest: full, softer, softer still, a whisper.
const HUM_STEPS = [1.0, 0.7, 0.45, 0.25];
const BASE_GAIN = 0.045;

export function makeHum() {
  return {
    context: null,
    master: null,
    started: false,
    muted: false,
    step: 0,
  };
}

// Build the oscillator pair lazily, on the first user gesture.
export function startHum(hum) {
  if (hum.started) return;
  try {
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    // Two low sines, a fifth apart, barely beating against each other.
    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 98;
    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 147;
    oscB.detune.value = 4;
    const gainA = ctx.createGain();
    gainA.gain.value = 0.6;
    const gainB = ctx.createGain();
    gainB.gain.value = 0.4;
    // A very slow swell, one rise and fall across a long minute.
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.016;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain);
    lfoGain.connect(gainA.gain);
    oscA.connect(gainA);
    oscB.connect(gainB);
    gainA.connect(master);
    gainB.connect(master);
    oscA.start();
    oscB.start();
    lfo.start();
    hum.context = ctx;
    hum.master = master;
    hum.started = true;
    applyHumLevel(hum);
  } catch (err) {
    // Silence is fine: the game plays just as well without the hum.
    hum.started = false;
  }
}

function targetGain(hum) {
  if (hum.muted) return 0;
  const step = HUM_STEPS[Math.max(0, Math.min(3, hum.step))] ?? 1;
  return BASE_GAIN * step;
}

// Ease the master gain to its target over a few slow seconds.
export function applyHumLevel(hum) {
  if (!hum.started || !hum.context || !hum.master) return;
  const now = hum.context.currentTime;
  hum.master.gain.cancelScheduledValues(now);
  hum.master.gain.setValueAtTime(hum.master.gain.value, now);
  hum.master.gain.linearRampToValueAtTime(targetGain(hum), now + 3.5);
}

export function setHumStep(hum, completed) {
  hum.step = Math.max(0, Math.min(3, completed));
  applyHumLevel(hum);
}

export function toggleHumMute(hum) {
  hum.muted = !hum.muted;
  applyHumLevel(hum);
  return hum.muted;
}
