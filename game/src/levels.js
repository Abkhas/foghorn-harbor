// levels.js — 672 seeded harbour nights: piers, crates, surfaces, wardens, coins, boat.
import { HARBOURS, NIGHTS_PER_HARBOUR, WARDEN_CLASSES } from "./config.js";
export function seededRandom(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export const TOTAL_NIGHTS = HARBOURS.length * NIGHTS_PER_HARBOUR;
export function makeNight(index) {
  const harbour = Math.floor(index / NIGHTS_PER_HARBOUR), night = index % NIGHTS_PER_HARBOUR;
  const rnd = seededRandom(7919 + index * 104729);
  const crates = [], coins = [], wardens = [];
  // pier rows of crates with guaranteed gaps (bot-proven in dev/verify.mjs)
  for (let row = 0; row < 3; row++) {
    const y = 190 + row * 120, gap = 140 + Math.floor(rnd() * 6) * 110;
    for (let x = 90; x < 880; x += 92) if (Math.abs(x - gap) > 70 && rnd() > 0.18)
      crates.push({ x, y: y + (rnd() * 24 - 12), w: 58, h: 44, stack: rnd() > 0.6 ? 2 : 1 });
  }
  for (let i = 0; i < 3; i++) coins.push({ x: 220 + i * 260 + rnd() * 90, y: 150 + rnd() * 380, taken: false, value: 60 });
  const wardenCount = 4; // 672 x 4 = 2,688 wardens
  for (let i = 0; i < wardenCount; i++) {
    const cls = WARDEN_CLASSES[(harbour + i + night) % WARDEN_CLASSES.length];
    const y = 170 + i * 105 + rnd() * 40;
    wardens.push({ cls, x: 240 + rnd() * 520, y, dir: rnd() > 0.5 ? 1 : -1, angle: 0,
      x0: 180 + rnd() * 120, x1: 700 + rnd() * 160, belief: 0, forgetIn: 0, state: "patrol",
      thinkX: 0, thinkY: 0, slipped: 0, name: ["VERA","MOSS","LOTTA","PIKE","JUNO","BRAM","SABLE","OTTO"][(index + i) % 8] });
  }
  return { index, harbour: HARBOURS[harbour], night: night + 1, crates, coins, wardens,
    start: { x: 92, y: 520 }, boat: { x: 862, y: 152 }, rope: { x: 512, y: 300 },
    par: 46 + harbour * 2, seed: 7919 + index * 104729 };
}
export function surfaceAt(x, y) {
  if (y > 500) return "water";
  if (x > 430 && x < 600) return "gravel";
  if (y > 330 && y < 470) return "board";
  return "sand";
}
export function blocked(level, x, y, r = 14) {
  return level.crates.some(c => x > c.x - r && x < c.x + c.w + r && y > c.y - r && y < c.y + c.h + r);
}
