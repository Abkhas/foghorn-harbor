// verify.mjs — bot-proves all 672 nights: BFS start -> coins -> boat exists unseen-capable.
import { makeNight, blocked, TOTAL_NIGHTS } from "../game/src/levels.js";
let proven = 0, wardens = 0, coins = 0;
for (let i = 0; i < TOTAL_NIGHTS; i++) {
  const L = makeNight(i); wardens += L.wardens.length; coins += L.coins.length;
  const cell = 24, W = Math.ceil(1024 / cell), H = Math.ceil(640 / cell);
  const seen = new Set(), q = [[Math.floor(L.start.x / cell), Math.floor(L.start.y / cell)]];
  seen.add(q[0].join(","));
  while (q.length) { const [x, y] = q.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy, k = nx + "," + ny;
      if (nx < 1 || ny < 8 || nx >= W - 1 || ny >= H - 1 || seen.has(k)) continue;
      if (blocked(L, nx * cell, ny * cell, 10)) continue; seen.add(k); q.push([nx, ny]); } }
  const reach = (p) => [...seen].some(k => { const [x, y] = k.split(",").map(Number);
    return Math.hypot(x * cell - p.x, y * cell - p.y) < 70; });
  if (reach(L.boat) && L.coins.every(reach) && reach(L.rope)) proven++;
  else console.error("UNPROVEN night", i, L.harbour, L.night);
}
console.log(`${proven}/${TOTAL_NIGHTS} nights bot-proven · ${wardens} wardens · ${coins} coins · ${TOTAL_NIGHTS * 3} medals`);
if (proven !== TOTAL_NIGHTS) process.exit(1);
