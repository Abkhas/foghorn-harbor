// config.js — harbours, warden classes, tools, priced dilemmas, foghorn timing.
export const HARBOURS = ["Gullwick","Tideglass","Fogbell","Saltmarsh","Cinder Quay","Moonpier","Harbour Nine","Blackwater","Lanternless","Stormhaven","Eelmarket","Widow's Steps","Customs Row","Last Ferry"];
export const NIGHTS_PER_HARBOUR = 48;              // 14 x 48 = 672 nights
export const WARDEN_CLASSES = [
  { name: "Lantern Warden", cone: 150, speed: 42, forget: 3.8, hue: "#ffb84d", trait: "wide cone, slow to forget" },
  { name: "Ear Warden",     cone: 105, speed: 46, forget: 2.6, hue: "#7ee0c3", trait: "hears rings twice as far" },
  { name: "Tracker",        cone: 115, speed: 52, forget: 4.4, hue: "#ff8a7a", trait: "follows wet footprints" },
  { name: "Customs Officer",cone: 130, speed: 40, forget: 3.2, hue: "#c9a7ff", trait: "checks crates, counts coins" },
  { name: "Dog Handler",    cone: 95,  speed: 48, forget: 2.9, hue: "#ffd97a", trait: "dog smells smoke and oil" },
  { name: "Bell Ringer",    cone: 120, speed: 44, forget: 3.5, hue: "#8ac6ff", trait: "rings alarm back up" },
  { name: "Night Ferryman", cone: 140, speed: 38, forget: 5.0, hue: "#f2f2f2", trait: "guards the boat, never blinks" },
  { name: "Harbourmaster VERA", cone: 165, speed: 50, forget: 6.0, hue: "#ff5d8f", trait: "boss: reads your footprints aloud" },
];
export const TOOLS = [
  { key: "Q", name: "Pebble",     use: "throw a sound ring where you aim" },
  { key: "E", name: "Foghorn Rope", use: "pull early: blast masks noise 2.5s, then 9s silence" },
  { key: "F", name: "Smoke Pot",  use: "break every cone for 3s, dog still smells you" },
  { key: "G", name: "Decoy Bell", use: "plant a bell that rings on the next blast" },
  { key: "H", name: "Oil Slick",  use: "a warden who crosses it slips and drops his route" },
  { key: "C", name: "Crate Hide", use: "climb in: invisible, immobile, officer may check" },
];
export const DILEMMAS = ["bank or carry","blast now or wait","gravel shortcut or wet sand","pebble or smoke","crate or run","bell decoy or oil","coins or unseen medal","boat now or one more pier","sneak slow or ride the blast","footprints: erase or risk","officer check: bribe $40 or hide","VERA awake: abort or double"];
export const PRICES = { bank: 180, waitSeconds: 2.4, carry: 360, bribe: 40 };
export const FOGHORN = { period: 9.0, maskSeconds: 2.5 };
export const SURFACES = {
  sand:  { noise: 26,  label: "wet sand: quiet, keeps footprints" },
  board: { noise: 62,  label: "boardwalk: medium ring" },
  gravel:{ noise: 118, label: "gravel: loud ring, no prints" },
  water: { noise: 84,  label: "shallows: splash ring, prints wash away" },
};
export const MEDALS = ["UNSEEN", "SILENT", "UNDER PAR"];
