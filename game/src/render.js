// Lullock rendering: one calm canvas scene. A deep indigo sky, a warm
// amber crescent moon at the centre, a ring of small stars around it, and
// — at the close — a slow breathing circle. Everything is drawn, nothing
// is loaded: no images, no fonts from the network.

import { MOON, RING_RADIUS, shardAngle } from './puzzle.js';
import { breathAt, breathLabel, breathRadius } from './breath.js';

function starPath(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
}

function drawSky(ctx, palette, state, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 600);
  grad.addColorStop(0, palette.skyTop);
  grad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 600);
  for (const s of state.farStars) {
    const twinkle = 0.55 + 0.45 * Math.sin(t * 0.7 + s.phase);
    ctx.globalAlpha = palette.star * twinkle * 0.8;
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, palette) {
  const { x, y, radius } = MOON;
  ctx.save();
  ctx.globalAlpha = palette.moon;
  // Soft halo behind the moon.
  const halo = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 1.9);
  halo.addColorStop(0, `rgba(245, 200, 110, ${0.22 * palette.glow})`);
  halo.addColorStop(1, 'rgba(245, 200, 110, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.9, 0, Math.PI * 2);
  ctx.fill();
  // Amber disc, then a sky-coloured bite carves the crescent.
  ctx.fillStyle = '#f5c86e';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.skyBottom;
  ctx.beginPath();
  ctx.arc(x - radius * 0.42, y - radius * 0.18, radius * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRing(ctx, palette, state) {
  const { x, y } = MOON;
  ctx.save();
  ctx.strokeStyle = `rgba(232, 228, 216, ${0.28 * palette.star})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  // Faint tick marks, one for each slow hour of the night.
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const inner = RING_RADIUS - (i % 6 === 0 ? 12 : 6);
    ctx.strokeStyle = `rgba(232, 228, 216, ${0.22 * palette.star})`;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
    ctx.lineTo(x + Math.cos(a) * RING_RADIUS, y + Math.sin(a) * RING_RADIUS);
    ctx.stroke();
  }
  // The dial's pointer: a small amber notch at the top of the ring.
  const px = x + Math.cos(state.dial - Math.PI / 2) * (RING_RADIUS + 14);
  const py = y + Math.sin(state.dial - Math.PI / 2) * (RING_RADIUS + 14);
  ctx.fillStyle = '#f5c86e';
  ctx.globalAlpha = palette.moon;
  ctx.beginPath();
  ctx.arc(px, py, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSlots(ctx, palette, state) {
  const { x, y } = MOON;
  ctx.save();
  for (const shard of state.shards) {
    if (shard.constellation !== state.constellation) continue;
    if (shard.locked) continue;
    const a = shard.base + shard.lockAngle;
    const sx = x + Math.cos(a) * RING_RADIUS;
    const sy = y + Math.sin(a) * RING_RADIUS;
    ctx.strokeStyle = `rgba(245, 200, 110, ${0.35 * palette.star})`;
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sx, sy, 11, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawShards(ctx, palette, state, t) {
  const { x, y } = MOON;
  ctx.save();
  // Lines between the locked shards, per constellation: the active one
  // bright, finished ones kept as a dimmer memory of the night so far.
  for (let c = 0; c <= state.constellation; c++) {
    const locked = state.shards.filter(
      (s) => s.constellation === c && s.locked,
    );
    if (locked.length < 2) continue;
    const bright = c === state.constellation;
    ctx.strokeStyle = bright
      ? `rgba(245, 200, 110, ${0.55 * palette.star})`
      : `rgba(245, 200, 110, ${0.25 * palette.star})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    locked.forEach((s, i) => {
      const a = s.base + s.lockAngle;
      const px = x + Math.cos(a) * RING_RADIUS;
      const py = y + Math.sin(a) * RING_RADIUS;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
  for (const shard of state.shards) {
    const isActive = shard.constellation === state.constellation;
    const isDone = shard.constellation < state.constellation;
    if (!isActive && !isDone && shard.constellation > state.constellation) {
      continue;
    }
    const a = shardAngle(shard, state.dial);
    const wobble = shard.locked
      ? 0
      : Math.sin(t * 0.5 + shard.twinkle) * 4;
    const r = RING_RADIUS + wobble;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    const glow = shard.locked
      ? 0.9 + 0.1 * Math.sin(t * 1.2 + shard.twinkle)
      : 0.55 + 0.25 * Math.sin(t * 0.9 + shard.twinkle);
    ctx.globalAlpha = palette.star * glow;
    ctx.fillStyle = shard.locked ? '#ffd98a' : '#f2ead2';
    starPath(ctx, px, py, shard.size);
    ctx.fill();
    if (shard.locked) {
      ctx.globalAlpha = palette.star * 0.3 * glow;
      starPath(ctx, px, py, shard.size * 2.1);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBreath(ctx, palette, state, t) {
  const { x, y } = MOON;
  const elapsed = t - state.breathStart;
  const b = breathAt(Math.max(0, elapsed));
  const radius = breathRadius(b, 52, 128);
  ctx.save();
  ctx.globalAlpha = palette.star;
  ctx.strokeStyle = '#f5c86e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = palette.star * 0.35;
  ctx.fillStyle = '#f5c86e';
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = palette.text;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(breathLabel(b), x, y + 168);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = palette.faintText;
  ctx.fillText(`breath ${b.breath + 1} of 3`, x, y + 196);
  ctx.restore();
}

function drawNight(ctx, palette) {
  const { x, y } = MOON;
  ctx.save();
  ctx.globalAlpha = palette.star;
  ctx.fillStyle = '#f5c86e';
  starPath(ctx, x, y - 40, 16);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = palette.text;
  ctx.font = '34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('good night', x, y + 60);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = palette.faintText;
  ctx.fillText('the stars are settled. sleep well.', x, y + 92);
  ctx.restore();
}

export function render(ctx, state, palette, t) {
  ctx.clearRect(0, 0, 960, 600);
  drawSky(ctx, palette, state, t);
  if (state.phase === 'breath') {
    drawMoon(ctx, palette);
    drawBreath(ctx, palette, state, t);
    return;
  }
  if (state.phase === 'night') {
    drawMoon(ctx, palette);
    drawNight(ctx, palette);
    return;
  }
  drawMoon(ctx, palette);
  drawRing(ctx, palette, state);
  drawSlots(ctx, palette, state);
  drawShards(ctx, palette, state, t);
}
