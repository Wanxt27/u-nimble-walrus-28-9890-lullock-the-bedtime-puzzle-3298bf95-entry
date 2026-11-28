// Lullock screenshot presets: `?shot=<name>` jumps the session to a fixed
// moment and freezes the clock, so a screenshot is a deterministic render
// of the maker's own app — never edited, never composited.
//
//   start  — the puzzle near its start, bright evening sky
//   dim    — two constellations settled, the scene dimmed and quieted
//   breath — the closing breathing cue, mid inhale of the first breath
//   night  — the quiet "good night" end screen
//
// With no ?shot parameter the game plays normally, clock running.

export const SHOT_NAMES = ['start', 'dim', 'breath', 'night'];

export function shotFromUrl(url) {
  try {
    const params = new URL(url).searchParams;
    const shot = params.get('shot');
    return SHOT_NAMES.includes(shot) ? shot : null;
  } catch (err) {
    return null;
  }
}

// Move the live state to the preset moment. Returns the frozen clock time
// in seconds, or null when the game should keep running normally.
export function applyShot(state, dim, hum, shot) {
  if (!shot) return null;
  state.frozen = true;
  if (shot === 'start') {
    state.frozenTime = 6;
    return 6;
  }
  if (shot === 'dim') {
    settleConstellation(state, 0);
    settleConstellation(state, 1);
    state.constellation = 2;
    state.completed = 2;
    dim.darkness = 2;
    dim.target = 2;
    hum.step = 2;
    state.frozenTime = 6;
    return 6;
  }
  if (shot === 'breath') {
    settleConstellation(state, 0);
    settleConstellation(state, 1);
    settleConstellation(state, 2);
    state.constellation = 2;
    state.completed = 3;
    dim.darkness = 3;
    dim.target = 3;
    hum.step = 3;
    state.phase = 'breath';
    state.breathStart = 0;
    // Two seconds into the first breath: mid inhale, circle half open.
    state.frozenTime = 2;
    return 2;
  }
  // night
  settleConstellation(state, 0);
  settleConstellation(state, 1);
  settleConstellation(state, 2);
  state.constellation = 2;
  state.completed = 3;
  dim.darkness = 3;
  dim.target = 3;
  hum.step = 3;
  state.phase = 'night';
  state.frozenTime = 6;
  return 6;
}

function settleConstellation(state, n) {
  for (const shard of state.shards) {
    if (shard.constellation === n) shard.locked = true;
  }
}
