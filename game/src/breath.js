// Lullock closing breath: after the third constellation the puzzle
// settles, then a short breathing cue closes the session — three slow
// breaths, about four seconds in and six seconds out, then a quiet
// "good night". Nothing here can be rushed or failed.

export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 3;

export function breathCycleSeconds() {
  return BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
}

export function breathTotalSeconds() {
  return breathCycleSeconds() * BREATH_COUNT;
}

// State of the breath at `elapsed` seconds into the cue:
// which breath (0-based), whether breathing in or out, and progress 0..1
// through the current half-breath.
export function breathAt(elapsed) {
  const cycle = breathCycleSeconds();
  const breath = Math.min(BREATH_COUNT - 1, Math.floor(elapsed / cycle));
  const within = elapsed - breath * cycle;
  if (within < BREATH_IN_SECONDS) {
    return { breath, phase: 'in', progress: within / BREATH_IN_SECONDS };
  }
  return {
    breath,
    phase: 'out',
    progress: (within - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS,
  };
}

export function breathDone(elapsed) {
  return elapsed >= breathTotalSeconds();
}

export function breathLabel(state) {
  return state.phase === 'in' ? 'breathe in…' : 'breathe out…';
}

// A gentle ease for the circle's swell: slow to start, slow to arrive.
export function easeBreath(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

// Circle radius for a breath state: small at rest, wide at a full inhale.
export function breathRadius(state, minRadius, maxRadius) {
  const eased = easeBreath(state.progress);
  if (state.phase === 'in') {
    return minRadius + (maxRadius - minRadius) * eased;
  }
  return maxRadius - (maxRadius - minRadius) * eased;
}
