// audio.js — WebAudio synth: foghorn blast, footsteps by surface, coin, alarm sting.
let ctx = null;
export function ensureAudio() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); }
function tone(freq, dur, type = "sine", gain = 0.12, slide = 0) {
  if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq; if (slide) o.frequency.exponentialRampToValueAtTime(slide, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}
export function playFoghorn() { tone(82, 2.2, "sawtooth", 0.16, 74); tone(123, 2.2, "triangle", 0.12, 110); }
export function playStep(surface, masked) { tone(masked ? 60 : surface === "gravel" ? 340 : surface === "water" ? 210 : 140, 0.09, "triangle", masked ? 0.02 : 0.06); }
export function playCoin() { tone(1180, 0.14, "sine", 0.1); setTimeout(() => tone(1560, 0.18, "sine", 0.09), 70); }
export function playCaught() { tone(220, 0.7, "sawtooth", 0.16, 90); }
export function playWin() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.1), i * 130)); }
