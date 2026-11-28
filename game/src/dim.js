// Lullock dimming: the scene darkens one slow step per finished
// constellation. Darkness eases toward its target so the light never
// jumps — it only ever drifts down, the way a room does at bedtime.

// Four rests: open evening, first dim, deeper dim, nearly asleep.
const RESTS = [
  { skyTop: '#232c52', skyBottom: '#3a4472', glow: 0.9, star: 0.95, moon: 1.0 },
  { skyTop: '#1a2142', skyBottom: '#2e3763', glow: 0.7, star: 0.85, moon: 0.9 },
  { skyTop: '#111631', skyBottom: '#222a52', glow: 0.5, star: 0.75, moon: 0.78 },
  { skyTop: '#070a1a', skyBottom: '#141a38', glow: 0.3, star: 0.62, moon: 0.62 },
];

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const out = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
}

function mixNumber(a, b, t) {
  return a + (b - a) * t;
}

export function makeDimState() {
  return { darkness: 0, target: 0 };
}

export function setDimTarget(dim, completed) {
  dim.target = Math.max(0, Math.min(3, completed));
}

// Ease darkness a little closer to its target. Called every frame with
// real elapsed seconds; the drift is deliberately unhurried.
export function stepDim(dim, dt) {
  const diff = dim.target - dim.darkness;
  if (Math.abs(diff) < 0.001) {
    dim.darkness = dim.target;
    return;
  }
  dim.darkness += diff * Math.min(1, dt * 0.45);
}

// The palette at the current darkness, blended between neighbouring rests.
export function dimPalette(dim) {
  const d = Math.max(0, Math.min(3, dim.darkness));
  const low = Math.min(3, Math.floor(d));
  const high = Math.min(3, low + 1);
  const t = d - low;
  const a = RESTS[low];
  const b = RESTS[high];
  return {
    skyTop: mixHex(a.skyTop, b.skyTop, t),
    skyBottom: mixHex(a.skyBottom, b.skyBottom, t),
    glow: mixNumber(a.glow, b.glow, t),
    star: mixNumber(a.star, b.star, t),
    moon: mixNumber(a.moon, b.moon, t),
    // Text stays readable at every depth: pale, never dimmed with the sky.
    text: '#e8e4d8',
    faintText: '#b9bed6',
  };
}
