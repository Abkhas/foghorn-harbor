// guards.js — warden belief, forgetting, footprint tracking, alarm recovery.
import { blocked } from "./levels.js";
export function canSee(w, px, py, hidden, smoke) {
  if (hidden || smoke > 0) return 0;
  const dx = px - w.x, dy = py - w.y, d = Math.hypot(dx, dy);
  if (d > w.cls.cone) return 0;
  let a = Math.atan2(dy, dx) - w.angle;
  while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI;
  if (Math.abs(a) > 0.62) return 0;
  for (let t = 0.15; t < 0.95; t += 0.12) if (blockedCache(w.level, w.x + dx * t, w.y + dy * t, 2)) return 0;
  return 1 - d / w.cls.cone;
}
let cacheLevel = null;
function blockedCache(level, x, y, r) { return level ? blocked(level, x, y, r) : false; }
export function updateWardens(state, dt) {
  let loudest = 0;
  for (const w of state.level.wardens) {
    w.level = state.level;
    if (w.slipped > 0) { w.slipped -= dt; w.belief = Math.max(0, w.belief - dt * 0.3); continue; }
    const seen = canSee(w, state.player.x, state.player.y, state.hidden, state.smoke);
    const heard = state.masked ? 0 : heardRing(state, w);
    const prints = (w.cls.name === "Tracker" || w.cls.name.includes("VERA")) ? freshPrintNear(state, w) : 0;
    const stimulus = Math.max(seen, heard, prints * 0.55);
    if (stimulus > 0.04) {
      w.belief = Math.min(1, w.belief + stimulus * dt * (state.sneaking ? 0.55 : 1.15));
      w.thinkX = state.player.x; w.thinkY = state.player.y; w.forgetIn = w.cls.forget;
      w.state = w.belief > 0.85 ? "chase" : w.belief > 0.35 ? "suspicious" : "patrol";
    } else {
      w.forgetIn -= dt;
      if (w.forgetIn <= 0) { w.belief = Math.max(0, w.belief - dt / w.cls.forget); if (w.belief < 0.3) w.state = "patrol"; }
    }
    loudest = Math.max(loudest, w.belief);
    // movement: patrol the pier, investigate belief, chase at full belief
    let tx, ty;
    if (w.state === "patrol") { tx = w.dir > 0 ? w.x1 : w.x0; ty = w.y; if (Math.abs(w.x - tx) < 8) w.dir *= -1; }
    else { tx = w.thinkX; ty = w.thinkY; }
    const dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy) || 1;
    const sp = w.cls.speed * (w.state === "chase" ? 1.9 : w.state === "suspicious" ? 1.25 : 1);
    if (d > 6) { w.x += dx / d * sp * dt; w.y += dy / d * sp * dt; w.angle = Math.atan2(dy, dx); }
    if (w.state === "chase" && Math.hypot(state.player.x - w.x, state.player.y - w.y) < 26 && !state.hidden) state.caught = w;
  }
  // alarm is the loudest belief; it visibly recovers when you break contact
  state.alarmPrev = state.alarm;
  state.alarm = Math.max(loudest, state.alarm - dt * 0.06);
  if (state.alarmPrev - state.alarm > 0.001) state.alarmFalling = true; else if (state.alarm > state.alarmPrev) state.alarmFalling = false;
  if (state.alarm > 0.35 && state.alarm < 0.98) state.nearMiss = Math.max(state.nearMiss, state.alarm);
}
function heardRing(state, w) {
  let best = 0;
  for (const r of state.rings) {
    const reach = w.cls.name === "Ear Warden" ? r.max * 2 : r.max;
    const d = Math.hypot(w.x - r.x, w.y - r.y);
    if (d < reach && Math.abs(d - r.r) < 46) best = Math.max(best, 0.75 * (1 - d / reach));
  }
  return best;
}
function freshPrintNear(state, w) {
  for (const p of state.footprints) if (p.age < 14 && Math.hypot(p.x - w.x, p.y - w.y) < 90) return 1;
  return 0;
}
export function surestWarden(state) {
  return state.level.wardens.reduce((a, w) => (w.belief > (a?.belief ?? -1) ? w : a), null);
}
