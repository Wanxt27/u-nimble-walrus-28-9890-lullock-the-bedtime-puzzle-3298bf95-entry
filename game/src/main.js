// Lullock entry point: builds the session, listens for the player's slow
// turn — a drag around the moon, or the arrow keys — and runs the frame
// loop. The session drifts from a bright evening sky to a quiet dark one
// and closes on three slow breaths.

import {
  makePuzzleState,
  stepPuzzle,
  constellationName,
  lockedCount,
  MOON,
} from './puzzle.js';
import { makeDimState, setDimTarget, stepDim, dimPalette } from './dim.js';
import {
  makeHum,
  startHum,
  setHumStep,
  toggleHumMute,
} from './audio.js';
import { breathDone } from './breath.js';
import { render } from './render.js';
import { shotFromUrl, applyShot } from './shots.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const hintEl = document.getElementById('hint');
const soundBtn = document.getElementById('sound');
const againBtn = document.getElementById('again');

const state = makePuzzleState();
const dim = makeDimState();
const hum = makeHum();

let lastTime = null;
let frozenClock = applyShot(state, dim, hum, shotFromUrl(window.location.href));
let settleTimer = null;
let lastCompleted = 0;

function hintFor() {
  if (state.phase === 'night') return 'the stars are settled. sleep well.';
  if (state.phase === 'breath') return 'stay with the circle — three slow breaths';
  if (state.phase === 'settling') return 'shhh… the night is settling';
  const done = lockedCount(state, state.constellation);
  if (done === 0) {
    return `turn the moon, slowly — ${constellationName(state.constellation)}`;
  }
  if (done < 5) {
    return `${done} of 5 stars home — ${constellationName(state.constellation)}`;
  }
  return 'a constellation wakes…';
}

function setHint(text) {
  if (hintEl.textContent !== text) hintEl.textContent = text;
}

function restart() {
  const fresh = makePuzzleState();
  Object.assign(state, fresh);
  dim.darkness = 0;
  dim.target = 0;
  hum.step = 0;
  setHumStep(hum, 0);
  lastCompleted = 0;
  settleTimer = null;
  againBtn.style.display = 'none';
  frozenClock = applyShot(state, dim, hum, shotFromUrl(window.location.href));
}

function onFirstGesture() {
  startHum(hum);
}

// The dial turns from a drag: the angle of the pointer around the moon
// becomes the dial's target, and the dial eases after it, never jumping.
let dragging = false;
let lastPointerAngle = 0;

function pointerAngle(event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return Math.atan2(
    (y * scaleY - MOON.y),
    (x * scaleX - MOON.x),
  );
}

canvas.addEventListener('pointerdown', (event) => {
  onFirstGesture();
  dragging = true;
  lastPointerAngle = pointerAngle(event);
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (!dragging) return;
  const angle = pointerAngle(event);
  let delta = angle - lastPointerAngle;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  state.dialTarget += delta;
  lastPointerAngle = angle;
});

canvas.addEventListener('pointerup', () => {
  dragging = false;
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    onFirstGesture();
    const step = event.key === 'ArrowLeft' ? -0.12 : 0.12;
    state.dialTarget += step;
    event.preventDefault();
  } else if (event.key === 'm' || event.key === 'M') {
    const muted = toggleHumMute(hum);
    soundBtn.textContent = muted ? 'sound: off' : 'sound: on';
  } else if (event.key === 'r' || event.key === 'R') {
    if (state.phase === 'night') restart();
  }
});

soundBtn.addEventListener('click', () => {
  onFirstGesture();
  const muted = toggleHumMute(hum);
  soundBtn.textContent = muted ? 'sound: off' : 'sound: on';
});

againBtn.addEventListener('click', restart);

function frame(now) {
  const t = frozenClock !== null ? frozenClock : now / 1000;
  const dt = lastTime === null ? 0.016 : Math.min(0.05, now / 1000 - lastTime);
  lastTime = now / 1000;

  if (frozenClock === null) {
    stepPuzzle(state, dt);
    stepDim(dim, dt);

    if (state.completed !== lastCompleted) {
      lastCompleted = state.completed;
      setDimTarget(dim, state.completed);
      setHumStep(hum, state.completed);
    }

    if (state.phase === 'settling') {
      if (settleTimer === null) settleTimer = t;
      if (t - settleTimer > 1.6) {
        state.phase = 'breath';
        state.breathStart = t;
        settleTimer = null;
      }
    } else if (state.phase === 'breath') {
      if (breathDone(t - state.breathStart)) {
        state.phase = 'night';
        againBtn.style.display = 'inline-block';
      }
    }
  }

  setHint(hintFor());
  render(ctx, state, dimPalette(dim), t);
  if (frozenClock === null) {
    requestAnimationFrame(frame);
  }
}

requestAnimationFrame(frame);
