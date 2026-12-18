// main.js — game loop, input, win/caught, night progression, save.
import { makeNight, blocked, TOTAL_NIGHTS } from "./levels.js";
import { updateWardens } from "./guards.js";
import { stepNoise, updateFoghorn } from "./noise.js";
import { useTool, updateTools, priceDecision, collectCoins } from "./tools.js";
import { draw } from "./render.js";
import { applyShot } from "./shots.js";
import { ensureAudio, playFoghorn, playStep, playCoin, playCaught, playWin } from "./audio.js";
export function newState(index = 0) {
  const level = makeNight(index);
  return { level, view: "game", player: { x: level.start.x, y: level.start.y, angle: 0 },
    rings: [], footprints: [], slicks: [], log: [`${level.harbour} night ${level.night}: reach the boat unseen.`],
    carrying: 0, banked: 0, coinsGot: 0, alarm: 0, alarmPrev: 0, alarmFalling: false, nearMiss: 0,
    hornTimer: 4.5, maskLeft: 0, masked: false, blastWave: 0, surface: "sand", stepTimer: 0,
    moving: false, sneaking: false, hidden: false, smoke: 0, smokePots: 2, pebbles: 3, bells: 2, oil: 2,
    bellPlanted: null, showDecision: false, decision: "", waiting: 0, greedy: false,
    caught: null, won: false, time: 0, frozen: false,
    onHorn: () => playFoghorn(), onStep: (s, m) => playStep(s, m) };
}
const canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
let state = newState(Number(new URLSearchParams(location.search).get("night") || 0));
const keys = new Set(); let mouse = null;
addEventListener("keydown", e => {
  ensureAudio(); const k = e.key.toLowerCase();
  if (k === "tab") { e.preventDefault(); state.view = state.view === "codex" ? "game" : "codex"; return; }
  if (["1", "2", "3"].includes(k)) priceDecision(state, Number(k));
  if ("qefghc".includes(k)) useTool(state, k);
  if (k === "r") state = newState(state.level.index);
  if (k === "enter" && state.won) state = newState((state.level.index + 1) % TOTAL_NIGHTS);
  keys.add(k);
});
addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect();
  mouse = { x: (e.clientX - r.left) / r.width * 1024, y: (e.clientY - r.top) / r.height * 640 }; });
canvas.addEventListener("pointerdown", () => { ensureAudio(); mouseDown = true; });
addEventListener("pointerup", () => mouseDown = false);
let mouseDown = false, last = performance.now(), coinWatch = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  canvas.width = 1024; canvas.height = 640;
  if (!state.frozen && !state.caught && !state.won && state.view === "game") {
    state.time += dt;
    state.sneaking = keys.has("shift");
    let dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    let dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
    if (mouseDown && mouse) { dx = mouse.x - state.player.x; dy = mouse.y - state.player.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; }
    const d = Math.hypot(dx, dy); state.moving = d > 0.1 && !state.hidden && state.waiting <= 0;
    if (state.waiting > 0) state.waiting -= dt;
    if (state.moving) {
      const speed = (state.sneaking ? 62 : state.masked ? 168 : 128) * (state.carrying > 180 ? 0.86 : 1);
      const nx = state.player.x + dx / d * speed * dt, ny = state.player.y + dy / d * speed * dt;
      if (!blocked(state.level, nx, state.player.y)) state.player.x = Math.max(30, Math.min(994, nx));
      if (!blocked(state.level, state.player.x, ny)) state.player.y = Math.max(206, Math.min(596, ny));
      state.player.angle = Math.atan2(dy, dx);
    }
    updateFoghorn(state, dt); stepNoise(state, dt); updateTools(state, dt);
    const before = state.coinsGot; collectCoins(state); if (state.coinsGot > before) playCoin();
    updateWardens(state, dt);
    if (state.caught) playCaught();
    if (Math.hypot(state.player.x - state.level.boat.x, state.player.y - state.level.boat.y) < 56) { state.won = true; playWin(); }
    document.getElementById("status").textContent = state.log[state.log.length - 1] || "";
  }
  draw(ctx, state);
  requestAnimationFrame(frame);
}
applyShot(state, new URLSearchParams(location.search).get("shot"));
requestAnimationFrame(frame);
