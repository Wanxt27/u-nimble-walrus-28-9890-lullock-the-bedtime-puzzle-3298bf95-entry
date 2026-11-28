// Lullock puzzle state: one slow rotating dial, three constellations of star
// shards. Turning the dial carries each shard around the moon; a shard locks
// softly into its slot when the dial brings it home. No score, no timer,
// no fail state — the puzzle only settles, one constellation at a time.

// A tiny deterministic random source so every session opens the same sky.
export function makeSeededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MOON = { x: 480, y: 300, radius: 118 };
export const RING_RADIUS = 196;
export const LOCK_TOLERANCE = 0.055;

// The dial angle at which each shard of each constellation locks home.
// Offsets spread across a gentle arc so the shards settle one by one
// as the player turns slowly, never all at once.
const CONSTELLATION_LOCKS = [
  [0.18, 0.52, 0.86, 1.2, 1.54],
  [-0.22, -0.58, -0.94, -1.3, -1.66],
  [0.32, 0.72, 1.12, 1.52, 1.92],
];

const CONSTELLATION_NAMES = [
  'the little dipper wakes',
  'the fox curls up to sleep',
  'the last lantern is lit',
];

export function makePuzzleState() {
  const rand = makeSeededRandom(20261129);
  const shards = [];
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < 5; i++) {
      // Base angles spread around the ring; slot = base + lock angle.
      const base = -Math.PI / 2 + (i - 2) * 0.62 + (rand() - 0.5) * 0.22;
      shards.push({
        constellation: c,
        index: i,
        base,
        lockAngle: CONSTELLATION_LOCKS[c][i],
        size: 5 + rand() * 3.5,
        twinkle: rand() * Math.PI * 2,
        locked: false,
      });
    }
  }
  const farStars = [];
  for (let i = 0; i < 90; i++) {
    farStars.push({
      x: rand() * 960,
      y: rand() * 600,
      r: 0.6 + rand() * 1.5,
      phase: rand() * Math.PI * 2,
    });
  }
  return {
    dial: 0,
    dialTarget: 0,
    dialVelocity: 0,
    constellation: 0,
    shards,
    farStars,
    completed: 0,
    settledAt: null,
    phase: 'puzzle',
    breathStart: null,
    frozen: false,
    frozenTime: 0,
  };
}

export function constellationName(n) {
  return CONSTELLATION_NAMES[n] ?? '';
}

// How far a dial angle is from a lock angle, wrapped to (-PI, PI].
export function angleGap(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

// Advance the puzzle by a small step of time. The dial eases toward its
// target so the turn always feels slow, even on a quick drag.
export function stepPuzzle(state, dt) {
  const gap = state.dialTarget - state.dial;
  const pull = gap * 2.2;
  state.dialVelocity += pull * dt;
  state.dialVelocity *= Math.max(0, 1 - 3.2 * dt);
  const maxTurn = 0.55 * dt;
  const turn = Math.max(-maxTurn, Math.min(maxTurn, state.dialVelocity * dt));
  state.dial += turn;
  state.dialVelocity = turn / Math.max(dt, 1e-6);

  if (state.phase !== 'puzzle') return;
  const active = state.constellation;
  let allLocked = true;
  for (const shard of state.shards) {
    if (shard.constellation !== active) continue;
    if (shard.locked) continue;
    if (Math.abs(angleGap(state.dial, shard.lockAngle)) < LOCK_TOLERANCE) {
      shard.locked = true;
    }
    if (!shard.locked) allLocked = false;
  }
  if (allLocked) {
    state.completed += 1;
    state.settledAt = null;
    if (state.completed >= 3) {
      state.phase = 'settling';
    } else {
      state.constellation += 1;
    }
  }
}

// The on-screen angle of a shard: its base carried around by the dial.
export function shardAngle(shard, dial) {
  if (shard.locked) return shard.base + shard.lockAngle;
  return shard.base + dial;
}

export function lockedCount(state, constellation) {
  return state.shards.filter(
    (s) => s.constellation === constellation && s.locked,
  ).length;
}
