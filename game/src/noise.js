// noise.js — visible sound rings, surfaces, footprints, the foghorn mask window.
import { FOGHORN, SURFACES } from "./config.js";
import { surfaceAt } from "./levels.js";
export function emitRing(state, x, y, max, kind = "step") {
  state.rings.push({ x, y, r: 6, max, kind, age: 0 });
}
export function stepNoise(state, dt) {
  const surf = surfaceAt(state.player.x, state.player.y);
  state.surface = surf;
  if (state.moving && !state.hidden) {
    state.stepTimer -= dt;
    const interval = state.sneaking ? 0.62 : 0.34;
    if (state.stepTimer <= 0) {
      state.stepTimer = interval;
      const loud = SURFACES[surf].noise * (state.sneaking ? 0.38 : state.carrying > 180 ? 1.35 : 1);
      emitRing(state, state.player.x, state.player.y, state.masked ? loud * 0.25 : loud);
      if (surf === "sand") state.footprints.push({ x: state.player.x, y: state.player.y + 8, age: 0, side: state.footprints.length % 2 });
      if (surf === "water") state.footprints = state.footprints.filter(p => p.age > 2);
      state.onStep?.(surf, state.masked);
    }
  }
  for (const r of state.rings) { r.age += dt; r.r += dt * 190; }
  state.rings = state.rings.filter(r => r.r < r.max + 30);
  for (const p of state.footprints) p.age += dt;
  state.footprints = state.footprints.filter(p => p.age < 20).slice(-90);
}
export function updateFoghorn(state, dt) {
  state.hornTimer -= dt;
  if (state.hornTimer <= 0) fireFoghorn(state);
  state.masked = state.maskLeft > 0;
  if (state.maskLeft > 0) state.maskLeft -= dt;
  state.blastWave = Math.max(0, state.blastWave - dt * 420);
}
export function fireFoghorn(state) {
  state.hornTimer = FOGHORN.period;
  state.maskLeft = FOGHORN.maskSeconds;
  state.blastWave = 1150;
  state.onHorn?.();
  if (state.bellPlanted) { emitRing(state, state.bellPlanted.x, state.bellPlanted.y, 240, "bell"); state.bellPlanted = null; }
}
export function hornLabel(state) {
  return state.masked ? `MASK ${state.maskLeft.toFixed(1)}s — CROSS LOUD`
    : `SILENCE — BLAST IN ${Math.max(0, state.hornTimer).toFixed(1)}s · FREEZE`;
}
