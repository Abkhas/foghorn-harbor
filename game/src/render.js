// render.js — scene-first harbour: foghorn wave, sound rings, footprints, cones, priced HUD.
import { HARBOURS, WARDEN_CLASSES, TOOLS, PRICES, SURFACES } from "./config.js";
import { hornLabel } from "./noise.js";
import { surestWarden } from "./guards.js";
const W = 1024, H = 640;
export function draw(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  if (state.view === "codex") return drawCodex(ctx, state);
  drawHarbour(ctx, state); drawExitBoat(ctx, state); drawCrates(ctx, state);
  drawFootprints(ctx, state); drawCones(ctx, state); drawRings(ctx, state);
  for (const w of state.level.wardens) drawWarden(ctx, w, state);
  drawSmuggler(ctx, state); drawCoins(ctx, state); drawFoghornWave(ctx, state);
  drawHeadline(ctx, state); drawDecision(ctx, state); drawBeliefBubble(ctx, state); drawFooter(ctx, state);
  if (state.caught) banner(ctx, `CAUGHT BY ${state.caught.name} — $${state.carrying} LOST`, "#ff5d5d");
  if (state.won) banner(ctx, `UNSEEN — BANKED $${state.banked + state.carrying} · ${medals(state)}`, "#7ee0c3");
}
function medals(s) { return [s.nearMiss < 0.5 ? "UNSEEN" : null, s.pebbles === 3 ? "SILENT" : null, s.time < s.level.par ? "UNDER PAR" : null].filter(Boolean).join(" · ") || "ESCAPED"; }
function drawHarbour(ctx, s) {
  const sky = ctx.createLinearGradient(0, 0, 0, 190); sky.addColorStop(0, "#12263f"); sky.addColorStop(1, "#e8875a");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 190);
  ctx.fillStyle = "#ffd9a0"; ctx.beginPath(); ctx.arc(150, 128, 34, 0, 7); ctx.fill(); // dawn sun
  ctx.fillStyle = "#8a6f4d"; ctx.fillRect(0, 190, W, 140);            // wet sand
  ctx.fillStyle = "#6e5136"; ctx.fillRect(0, 330, W, 140);            // boardwalk
  ctx.strokeStyle = "rgba(0,0,0,.25)"; for (let x = 0; x < W; x += 46) { ctx.beginPath(); ctx.moveTo(x, 330); ctx.lineTo(x, 470); ctx.stroke(); }
  ctx.fillStyle = "#7a7468"; ctx.fillRect(430, 190, 170, 280);        // gravel strip
  ctx.fillStyle = "#155e6b"; ctx.fillRect(0, 470, W, 170);            // shallows
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(90 + i * 140, 540 + (i % 3) * 26, 42, 0.15, 2.6); ctx.stroke(); }
  // lighthouse + foghorn
  ctx.fillStyle = "#f4ead8"; ctx.fillRect(952, 38, 44, 152);
  ctx.fillStyle = "#c33d4e"; ctx.fillRect(952, 74, 44, 26); ctx.fillRect(952, 126, 44, 26);
  ctx.fillStyle = "#223"; ctx.beginPath(); ctx.moveTo(946, 40); ctx.lineTo(974, 8); ctx.lineTo(1002, 40); ctx.fill();
  ctx.fillStyle = s.masked ? "#ffe27a" : "#5a6b7a"; ctx.beginPath(); ctx.arc(974, 54, 13, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui"; ctx.textAlign = "center";
  ctx.fillText("FOGHORN", 960, 208);
  // rope post
  ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.level.rope.x, s.level.rope.y - 34); ctx.lineTo(s.level.rope.x, s.level.rope.y + 20); ctx.stroke();
  ctx.fillStyle = "#ffe27a"; ctx.font = "bold 13px system-ui"; ctx.fillText("E · PULL ROPE", s.level.rope.x, s.level.rope.y + 40);
  zoneLabel(ctx, "WET SAND — QUIET, KEEPS PRINTS", 200, 214); zoneLabel(ctx, "GRAVEL — LOUD", 515, 214);
  zoneLabel(ctx, "BOARDWALK", 200, 356); zoneLabel(ctx, "SHALLOWS — SPLASH, PRINTS WASH AWAY", 300, 500);
}
function zoneLabel(ctx, t, x, y) { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.font = "bold 12px system-ui"; ctx.textAlign = "center"; ctx.fillText(t, x, y); }
function drawFoghornWave(ctx, s) {
  if (!s.masked && s.blastWave <= 0) return;
  ctx.strokeStyle = "rgba(255,226,122,.85)"; ctx.lineWidth = 7;
  for (let i = 0; i < 3; i++) { const r = 1150 - s.blastWave + i * 64; if (r > 0) { ctx.beginPath(); ctx.arc(974, 54, r, 0.5, 2.4); ctx.stroke(); } }
  ctx.fillStyle = "rgba(255,226,122,.10)"; ctx.fillRect(0, 190, W, 450);
}
function drawCrates(ctx, s) {
  for (const c of s.level.crates) {
    ctx.fillStyle = "#4a3520"; ctx.fillRect(c.x, c.y + 6, c.w, c.h);
    ctx.fillStyle = "#7a5a34"; ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = "#3a2a16"; ctx.lineWidth = 3; ctx.strokeRect(c.x, c.y, c.w, c.h);
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + c.w, c.y + c.h); ctx.moveTo(c.x + c.w, c.y); ctx.lineTo(c.x, c.y + c.h); ctx.stroke();
    if (c.stack === 2) { ctx.fillStyle = "#8a6a3e"; ctx.fillRect(c.x + 8, c.y - 26, c.w - 16, 28); ctx.strokeRect(c.x + 8, c.y - 26, c.w - 16, 28); }
  }
}
function drawCones(ctx, s) {
  for (const w of s.level.wardens) {
    const g = ctx.createRadialGradient(w.x, w.y, 8, w.x, w.y, w.cls.cone);
    const hot = w.belief > 0.6;
    g.addColorStop(0, hot ? "rgba(255,60,40,.75)" : "rgba(255,170,40,.62)"); g.addColorStop(1, "rgba(255,140,40,.18)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(w.x, w.y);
    ctx.arc(w.x, w.y, w.cls.cone, w.angle - 0.62, w.angle + 0.62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = hot ? "rgba(255,60,40,.9)" : "rgba(255,150,30,.85)"; ctx.lineWidth = 2.5; ctx.stroke();
  }
}
function drawRings(ctx, s) {
  for (const r of s.rings) {
    ctx.strokeStyle = r.kind === "pebble" || r.kind === "bell" ? "rgba(126,224,195,.95)" : s.masked ? "rgba(255,226,122,.95)" : "rgba(255,255,255,.9)";
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(r.x, r.y, Math.min(r.r, r.max), 0, 7); ctx.stroke();
    ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(r.x, r.y, Math.min(r.r, r.max) * 0.66, 0, 7); ctx.stroke();
  }
  if (s.moving && !s.hidden) { // your own noise radius, always readable
    const max = SURFACES[s.surface].noise * (s.sneaking ? 0.38 : 1);
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.setLineDash([6, 7]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s.player.x, s.player.y, max, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
}
function drawFootprints(ctx, s) {
  for (const p of s.footprints) {
    ctx.fillStyle = `rgba(40,26,14,${Math.max(0.15, 0.85 - p.age / 22)})`;
    ctx.beginPath(); ctx.ellipse(p.x + (p.side ? 7 : -7), p.y, 5, 9, 0.3, 0, 7); ctx.fill();
  }
}
function person(ctx, x, y, coat, hat, scale = 1) {
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(x, y + 30 * scale, 20 * scale, 7 * scale, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat; ctx.beginPath(); ctx.moveTo(x - 17 * scale, y + 30 * scale); ctx.lineTo(x - 11 * scale, y - 8 * scale);
  ctx.lineTo(x + 11 * scale, y - 8 * scale); ctx.lineTo(x + 17 * scale, y + 30 * scale); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f0c8a0"; ctx.beginPath(); ctx.arc(x, y - 20 * scale, 12 * scale, 0, 7); ctx.fill();
  ctx.fillStyle = hat; ctx.beginPath(); ctx.arc(x, y - 24 * scale, 13 * scale, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 17 * scale, y - 25 * scale, 34 * scale, 4 * scale);
}
function drawWarden(ctx, w, s) {
  person(ctx, w.x, w.y, "#26324a", w.cls.hue, 1.05);
  ctx.fillStyle = w.cls.hue; ctx.fillRect(w.x - 17, w.y - 2, 34, 6); // class sash
  ctx.fillStyle = "#ffe9b0"; ctx.beginPath(); ctx.arc(w.x + Math.cos(w.angle) * 24, w.y + 4 + Math.sin(w.angle) * 10, 7, 0, 7); ctx.fill(); // lantern
  ctx.fillStyle = "#fff"; ctx.font = "bold 13px system-ui"; ctx.textAlign = "center";
  ctx.fillText(w.name, w.x, w.y - 44);
  if (w.slipped > 0) { ctx.fillStyle = "#7ee0c3"; ctx.font = "bold 15px system-ui"; ctx.fillText("SLIPPED!", w.x, w.y - 62); }
  if (w.belief > 0.08) { // belief bar over every warden
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(w.x - 26, w.y - 40, 52, 7);
    ctx.fillStyle = w.belief > 0.6 ? "#ff5d5d" : "#ffb84d"; ctx.fillRect(w.x - 26, w.y - 40, 52 * w.belief, 7);
  }
}
function drawSmuggler(ctx, s) {
  const p = s.player;
  if (s.hidden) { ctx.fillStyle = "#7a5a34"; ctx.fillRect(p.x - 30, p.y - 26, 60, 52); ctx.strokeStyle = "#3a2a16"; ctx.strokeRect(p.x - 30, p.y - 26, 60, 52);
    ctx.fillStyle = "#fff"; ctx.font = "bold 14px system-ui"; ctx.textAlign = "center"; ctx.fillText("HIDDEN IN CRATE", p.x, p.y - 36); return; }
  if (s.smoke > 0) { ctx.fillStyle = "rgba(220,225,230,.55)"; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(p.x - 40 + i * 17, p.y - 8 + (i % 2) * 16, 26, 0, 7); ctx.fill(); } }
  person(ctx, p.x, p.y, "#0f766e", "#134e4a", 1.5); // one large acting character
  ctx.fillStyle = "#f5c542"; ctx.beginPath(); ctx.arc(p.x + 30, p.y + 16, 15, 0, 7); ctx.fill(); // coin sack
  ctx.fillStyle = "#7a5200"; ctx.font = "bold 16px system-ui"; ctx.textAlign = "center"; ctx.fillText("$", p.x + 30, p.y + 22);
  ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui"; ctx.fillText(s.sneaking ? "YOU · SNEAKING" : "YOU", p.x, p.y - 62);
}
function drawCoins(ctx, s) {
  for (const c of s.level.coins) if (!c.taken) {
    ctx.fillStyle = "#f5c542"; ctx.beginPath(); ctx.arc(c.x, c.y, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = "#a87400"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#7a5200"; ctx.font = "bold 14px system-ui"; ctx.textAlign = "center"; ctx.fillText("$60", c.x, c.y + 5);
  }
}
function drawExitBoat(ctx, s) {
  const b = s.level.boat;
  ctx.fillStyle = "#5a3a22"; ctx.beginPath(); ctx.moveTo(b.x - 62, b.y + 26); ctx.lineTo(b.x + 62, b.y + 26); ctx.lineTo(b.x + 38, b.y + 52); ctx.lineTo(b.x - 38, b.y + 52); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x, b.y + 24); ctx.lineTo(b.x, b.y - 58); ctx.stroke();
  ctx.fillStyle = "#f4ead8"; ctx.beginPath(); ctx.moveTo(b.x, b.y - 58); ctx.lineTo(b.x + 44, b.y + 18); ctx.lineTo(b.x, b.y + 18); ctx.fill();
  ctx.fillStyle = "#7ee0c3"; ctx.font = "bold 17px system-ui"; ctx.textAlign = "center"; ctx.fillText("EXIT BOAT →", b.x, b.y - 72);
}
function panel(ctx, x, y, w, h) { ctx.fillStyle = "rgba(8,18,28,.88)"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.stroke(); }
function drawHeadline(ctx, s) {
  panel(ctx, 14, 12, 700, 86);
  ctx.textAlign = "left"; ctx.fillStyle = "#ffe27a"; ctx.font = "bold 23px system-ui";
  ctx.fillText(`RIDE THE FOGHORN — loud on blast, freeze in silence`, 28, 46);
  ctx.fillStyle = "#fff"; ctx.font = "bold 19px system-ui";
  ctx.fillText(`$${s.carrying} AT RISK · caught loses it all · ${hornLabel(s)}`, 28, 78);
  panel(ctx, 728, 12, 208, 86);
  ctx.textAlign = "center"; ctx.fillStyle = s.alarm > 0.6 ? "#ff5d5d" : "#ffb84d"; ctx.font = "bold 44px system-ui";
  ctx.fillText(`${Math.round(s.alarm * 100)}%`, 832, 58);
  ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui";
  ctx.fillText(s.alarmFalling ? "ALARM FALLING ↓" : "ALARM RISING ↑", 832, 84);
}
function drawDecision(ctx, s) {
  if (!s.showDecision && !s.decision) return;
  panel(ctx, 14, 492, 470, 104);
  ctx.textAlign = "left"; ctx.fillStyle = "#ffe27a"; ctx.font = "bold 18px system-ui";
  ctx.fillText("PRICE YOUR NEXT MOVE:", 28, 522);
  ctx.fillStyle = "#fff"; ctx.font = "bold 19px system-ui";
  ctx.fillText(`1 BANK $${PRICES.bank} safe`, 28, 550);
  ctx.fillText(`2 WAIT ${PRICES.waitSeconds}s, alarm cools`, 28, 576);
  ctx.fillStyle = "#ff9d7a"; ctx.font = "bold 17px system-ui"; ctx.fillText(`3 CARRY $${PRICES.carry} — caught = lose ALL`, 226, 550);
  if (s.decision) { ctx.fillStyle = "#7ee0c3"; ctx.font = "bold 15px system-ui"; ctx.fillText(s.decision, 232, 576); }
}
function drawBeliefBubble(ctx, s) {
  const w = surestWarden(s); if (!w || w.belief < 0.08) return;
  const dir = w.thinkX > w.x + 30 ? "EAST" : w.thinkX < w.x - 30 ? "WEST" : "HERE";
  panel(ctx, Math.min(760, Math.max(14, w.x - 130)), Math.max(108, w.y - 118), 264, 40);
  ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui"; ctx.textAlign = "center";
  ctx.fillText(`${w.name} BELIEVES ${dir} ${Math.round(w.belief * 100)}% · FORGETS ${Math.max(0, w.forgetIn).toFixed(1)}s`, Math.min(760, Math.max(14, w.x - 130)) + 132, Math.max(108, w.y - 118) + 26);
}
function drawFooter(ctx, s) {
  ctx.fillStyle = "rgba(8,18,28,.92)"; ctx.fillRect(0, 606, W, 34);
  ctx.fillStyle = "#cfe6ef"; ctx.font = "bold 15px system-ui"; ctx.textAlign = "center";
  ctx.fillText(`FOGHORN HARBOR · ${s.level.harbour} ${s.level.night}/48 · 672 nights bot-proven unseen · 2,688 wardens · 8 classes · 6 tools · 2,016 medals · Tab atlas`, W / 2, 628);
}
function banner(ctx, t, color) { panel(ctx, 212, 268, 600, 64); ctx.fillStyle = color; ctx.font = "bold 26px system-ui"; ctx.textAlign = "center"; ctx.fillText(t, 512, 308); }
function drawCodex(ctx, s) {
  ctx.fillStyle = "#0d1f30"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffe27a"; ctx.font = "bold 32px system-ui"; ctx.textAlign = "left";
  ctx.fillText("HARBOR ATLAS — 14 harbours × 48 = 672 nights, bot-proven unseen", 28, 48);
  HARBOURS.forEach((h, i) => {
    const x = 28 + (i % 7) * 140, y = 74 + Math.floor(i / 7) * 118;
    ctx.fillStyle = i % 2 ? "#155e6b" : "#1d4a63"; ctx.beginPath(); ctx.roundRect(x, y, 128, 104, 10); ctx.fill();
    ctx.fillStyle = "#f4ead8"; ctx.fillRect(x + 52, y + 12, 18, 44); ctx.fillStyle = "#c33d4e"; ctx.fillRect(x + 52, y + 26, 18, 10);
    ctx.fillStyle = "#ffe27a"; ctx.beginPath(); ctx.arc(x + 61, y + 18, 6, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 14px system-ui"; ctx.textAlign = "center";
    ctx.fillText(h, x + 64, y + 78); ctx.font = "13px system-ui"; ctx.fillText("48 nights", x + 64, y + 96); ctx.textAlign = "left";
  });
  ctx.fillStyle = "#ffe27a"; ctx.font = "bold 24px system-ui"; ctx.fillText("8 WARDEN CLASSES — learn the sash colour", 28, 348);
  WARDEN_CLASSES.forEach((c, i) => {
    const x = 28 + (i % 4) * 248, y = 366 + Math.floor(i / 4) * 76;
    person(ctx, x + 26, y + 26, "#26324a", c.hue, 0.85);
    ctx.fillStyle = c.hue; ctx.fillRect(x + 12, y + 22, 28, 5);
    ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui"; ctx.fillText(c.name, x + 52, y + 20);
    ctx.fillStyle = "#cfe6ef"; ctx.font = "13px system-ui"; ctx.fillText(c.trait, x + 52, y + 40);
    ctx.fillText(`cone ${c.cone} · forgets ${c.forget}s`, x + 52, y + 58);
  });
  ctx.fillStyle = "#ffe27a"; ctx.font = "bold 24px system-ui"; ctx.fillText("6 TOOLS · 12 PRICED DILEMMAS · 3 MEDALS EVERY NIGHT", 28, 548);
  ctx.fillStyle = "#fff"; ctx.font = "bold 16px system-ui";
  ctx.fillText(TOOLS.map(t => `${t.key} ${t.name}`).join("   ·   "), 28, 580);
  ctx.fillStyle = "#cfe6ef"; ctx.font = "15px system-ui";
  ctx.fillText("Blind pressing is negative-EV: gravel rings 118, full sack 35% louder, VERA reads prints. Patience is priced.", 28, 610);
}
