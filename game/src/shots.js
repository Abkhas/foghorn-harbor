// shots.js — screenshot presets: live mid-action states at 30-50% progress.
import { emitRing } from "./noise.js";
export function applyShot(state, shot) {
  if (!shot) return;
  const L = state.level;
  L.wardens[0].x = 640; L.wardens[0].y = 300; L.wardens[0].angle = 2.7; L.wardens[0].belief = 0.62; L.wardens[0].forgetIn = 3.8; L.wardens[0].thinkX = 470; L.wardens[0].thinkY = 410; L.wardens[0].name = "VERA";
  L.wardens[1].x = 300; L.wardens[1].y = 250; L.wardens[1].angle = 0.5; L.wardens[1].belief = 0.24; L.wardens[1].forgetIn = 1.9;
  L.wardens[2].x = 820; L.wardens[2].y = 430; L.wardens[2].angle = 3.4; L.wardens[2].belief = 0.1;
  L.wardens[3].x = 180; L.wardens[3].y = 420; L.wardens[3].angle = -0.4;
  state.carrying = 360; state.coinsGot = 3; state.showDecision = true; state.time = 31;
  state.alarm = 0.62; state.alarmPrev = 0.66; state.alarmFalling = true; state.nearMiss = 0.71;
  for (let i = 0; i < 16; i++) state.footprints.push({ x: 250 + i * 15, y: 452 - i * 3, age: i * 0.5, side: i % 2 });
  if (shot === "cover") { state.player.x = 478; state.player.y = 408; state.moving = true; state.surface = "gravel";
    state.masked = true; state.maskLeft = 1.8; state.blastWave = 620; emitRing(state, 478, 408, 118); emitRing(state, 478, 408, 90); }
  if (shot === "silence") { state.player.x = 400; state.player.y = 448; state.sneaking = true; state.moving = true; state.surface = "board";
    state.hornTimer = 3.1; emitRing(state, 400, 448, 24); }
  if (shot === "codex") state.view = "codex";
  if (shot === "exit") { state.player.x = 800; state.player.y = 250; state.moving = true; state.surface = "sand";
    state.banked = 180; state.carrying = 180; state.decision = "BANKED $180 — safe. Carry the rest?"; emitRing(state, 800, 250, 26); }
  state.frozen = true;
}
