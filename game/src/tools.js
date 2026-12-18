// tools.js — pebble, smoke pot, decoy bell, oil slick, crate hide, priced decisions.
import { PRICES } from "./config.js";
import { emitRing, fireFoghorn } from "./noise.js";
export function useTool(state, key) {
  const p = state.player;
  if (key === "q" && state.pebbles > 0) { state.pebbles--; emitRing(state, p.x + Math.cos(p.angle) * 190, p.y + Math.sin(p.angle) * 190, 150, "pebble"); state.log.push("Pebble thrown — belief moves to the splash."); }
  if (key === "e" && Math.hypot(p.x - state.level.rope.x, p.y - state.level.rope.y) < 70) { fireFoghorn(state); state.log.push("You pull the rope early — blast now, longer silence after."); state.hornTimer += 3; }
  if (key === "f" && state.smokePots > 0) { state.smokePots--; state.smoke = 3; state.log.push("Smoke pot — cones break for 3s. The dog still smells you."); }
  if (key === "g" && state.bells > 0) { state.bells--; state.bellPlanted = { x: p.x, y: p.y }; state.log.push("Decoy bell planted — it rings on the next blast."); }
  if (key === "h" && state.oil > 0) { state.oil--; state.slicks.push({ x: p.x, y: p.y }); state.log.push("Oil slick down — a crossing warden slips."); }
  if (key === "c") { state.hidden = !state.hidden; state.log.push(state.hidden ? "In the crate. Invisible, immobile. An officer may check." : "Out of the crate."); }
}
export function updateTools(state, dt) {
  if (state.smoke > 0) state.smoke -= dt;
  for (const s of state.slicks) for (const w of state.level.wardens)
    if (w.slipped <= 0 && Math.hypot(w.x - s.x, w.y - s.y) < 30) { w.slipped = 4; w.state = "patrol"; state.log.push(`${w.name} slips on your oil — route dropped.`); }
}
// The priced decision: blind pressing is negative-EV, patience is priced.
export function priceDecision(state, choice) {
  if (choice === 1) { state.banked += Math.min(state.carrying, PRICES.bank); state.carrying = Math.max(0, state.carrying - PRICES.bank); state.decision = "BANKED $180 — safe whatever happens next."; }
  if (choice === 2) { state.waiting = PRICES.waitSeconds; state.decision = "WAIT 2.4s — alarm cools, blast comes closer."; }
  if (choice === 3) { state.decision = "CARRY $360 — double, but caught loses ALL of it."; state.greedy = true; }
  state.log.push(state.decision);
}
export function collectCoins(state) {
  for (const c of state.level.coins) if (!c.taken && Math.hypot(c.x - state.player.x, c.y - state.player.y) < 34) {
    c.taken = true; state.carrying += c.value; state.coinsGot++;
    state.log.push(`Tide-coin +$${c.value} — carrying $${state.carrying}. Louder now.`);
    if (state.carrying >= 180) state.showDecision = true;
  }
}
