import { mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { ROOT, ffmpeg } from "./common.mjs";

// npm run sounds            lists the sounds in public/sounds
// npm run sounds make       makes them again; with names, only those
//
// All of them are made here, in code, from noise and simple tones, so they're nobody else's: use them in any video.
// A sound of your own goes in public/sounds as an mp3, or in one video through its assets.

const RATE = 44100;
const FOLDER = path.join(ROOT, "public", "sounds");

/* ---- building blocks ---- */
let seed = 1;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => random() * 2 - 1;
const samples = (seconds, make) => Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => make(i / RATE, i));
const add = (...parts) => {
  const all = new Float32Array(Math.max(...parts.map(([sound, at = 0]) => Math.round(at * RATE) + sound.length)));
  for (const [sound, at = 0, level = 1] of parts) {
    const start = Math.round(at * RATE);
    for (let i = 0; i < sound.length; i++) all[start + i] += sound[i] * level;
  }
  return all;
};
/** Fast up, then dying away: `fall` is the seconds in which it drops to a third. */
const hit = (t, fall, rise = 0.002) => Math.min(1, t / rise) * Math.exp(-t / fall);
const bell = (t, length, peak = 0.5) => (t < length * peak ? Math.sin((t / (length * peak)) * (Math.PI / 2)) : Math.cos(((t - length * peak) / (length * (1 - peak))) * (Math.PI / 2))) ** 2;

/** A state-variable filter whose frequency may change with time. kind: low, band or high. */
function filter(sound, kind, frequency, sharp = 0.8) {
  const at = typeof frequency === "function" ? frequency : () => frequency;
  let a = 0;
  let b = 0;
  return sound.map((value, i) => {
    const g = Math.tan((Math.PI * Math.min(at(i / RATE), RATE * 0.45)) / RATE);
    const k = 1 / sharp;
    const v1 = (a + g * (value - b)) / (1 + g * (g + k));
    const v2 = b + g * v1;
    a = 2 * v1 - a;
    b = 2 * v2 - b;
    return kind === "low" ? v2 : kind === "band" ? v1 * k : value - k * v1 - v2;
  });
}
/** A tone whose pitch may move. */
function tone(seconds, pitch, level) {
  let turn = 0;
  return samples(seconds, (t) => {
    turn += pitch(t) / RATE;
    return Math.sin(turn * Math.PI * 2) * level(t);
  });
}
const hiss = (seconds, level = () => 1) => samples(seconds, (t) => noise() * level(t));

/* ---- sounds that happen ---- */
const thud = () => add([tone(0.4, (t) => 48 + 80 * Math.exp(-t / 0.03), (t) => hit(t, 0.09))], [filter(hiss(0.12, (t) => hit(t, 0.018)), "low", 900), 0, 0.8]);
const clack = (pitch, fall = 0.006) => filter(hiss(0.06, (t) => hit(t, fall, 0.0005)), "band", pitch, 3);

const EFFECTS = {
  whoosh: ["air rushing past, for a move or a new scene", () => filter(hiss(0.75, (t) => bell(t, 0.75, 0.55)), "band", (t) => 350 + 1900 * bell(t, 0.75, 0.55), 1.1)],
  swish: ["the same, short and light", () => filter(hiss(0.28, (t) => bell(t, 0.28, 0.4)), "band", (t) => 1400 + 3000 * bell(t, 0.28, 0.4), 1)],
  pop: ["something appears", () => tone(0.14, (t) => 380 + 620 * (1 - Math.exp(-t / 0.025)), (t) => hit(t, 0.028, 0.003))],
  click: ["a button or a switch", () => add([clack(2600)], [clack(1500), 0.045, 0.6])],
  tick: ["one tick of a clock", () => add([clack(3200, 0.004)], [tone(0.05, () => 1750, (t) => hit(t, 0.008)), 0, 0.35])],
  type: ["one key of a keyboard", () => add([clack(1900, 0.007)], [tone(0.07, () => 210, (t) => hit(t, 0.014)), 0, 0.7])],
  thud: ["something heavy lands", thud],
  stamp: ["a rubber stamp or a fist on a table", () => add([thud()], [filter(hiss(0.09, (t) => hit(t, 0.012, 0.0005)), "band", 1300, 0.7), 0, 1.4])],
  drop: ["one drop of water", () => add([tone(0.16, (t) => 520 + 1050 * (t / 0.16) ** 1.6, (t) => hit(t, 0.036, 0.004))], [tone(0.1, (t) => 900 + 1300 * (t / 0.1), (t) => hit(t, 0.02, 0.003)), 0.11, 0.35])],
  bubble: ["bubbles rising", () => add(...[0, 0.07, 0.12, 0.2, 0.25, 0.34].map((at, i) => [tone(0.09, (t) => (420 + 90 * i) * (1 + 6 * t), (t) => hit(t, 0.02, 0.004)), at, 0.5 + random() * 0.5]))],
  ding: ["a small bell, for an answer or a finished step", () => add(...[[1, 1, 0.5], [2.76, 0.5, 0.28], [5.4, 0.22, 0.14], [8.93, 0.1, 0.07]].map(([times, level, fall]) => [tone(1.6, () => 1175 * times, (t) => hit(t, fall)), 0, level]))],
  wrong: ["not this one", () => filter(samples(0.38, (t) => (Math.sin(t * 2 * Math.PI * 138) > 0 ? 1 : -1) * bell(t, 0.38, 0.08) ** 0.5), "low", 900)],
  beep: ["an old video game's beep", () => filter(samples(0.16, (t) => (Math.sin(t * 2 * Math.PI * 880) > 0 ? 1 : -1) * Math.min(1, t / 0.002, (0.16 - t) / 0.02)), "low", 5200)],
  paper: ["a sheet of paper moved or turned", () => filter(hiss(0.5, (t) => bell(t, 0.5, 0.3) * (0.35 + 0.65 * (Math.sin(t * 190 + Math.sin(t * 47) * 5) > 0.35))), "band", (t) => 2300 + 2200 * t, 0.7)],
  write: ["a pen or marker on paper", () => filter(hiss(0.9, (t) => Math.abs(Math.sin(t * Math.PI * 5.5)) ** 0.6 * bell(t, 0.9, 0.3) ** 0.3), "band", (t) => 3000 + 900 * Math.sin(t * 34), 1.6)],
  shutter: ["a camera takes a photo", () => add([clack(2400, 0.008)], [clack(3400, 0.005), 0.03, 0.7], [clack(1700, 0.011), 0.085, 0.9])],
  spark: ["electricity", () => filter(samples(0.6, (t) => (random() < 0.02 ? noise() * 9 : noise() * 0.12) * bell(t, 0.6, 0.2)), "high", 1600)],
  rise: ["it's coming: grows and stops", () => filter(hiss(1.3, (t) => (t / 1.3) ** 2.2 * Math.min(1, (1.3 - t) / 0.02)), "band", (t) => 300 + 3600 * (t / 1.3) ** 2, 1.4)],
  rumble: ["the ground shakes", () => filter(hiss(1.8, (t) => bell(t, 1.8, 0.35) * (0.7 + 0.3 * Math.sin(t * 60))), "low", 110, 1.2)],
};

/* ---- background sounds: 45 seconds whose end runs into their start ---- */
const LONG = 45;
const JOIN = 3;
/** Something that changes slowly and never quite repeats, from 0 to 1. */
const wander = (offset, speed = 1) => (t) => 0.5 + (Math.sin(t * 0.61 * speed + offset) + Math.sin(t * 0.37 * speed + offset * 2.3) + Math.sin(t * 0.171 * speed + offset * 5.1)) / 6;
const crackles = (seconds, often, pitch, fall) => {
  const all = new Float32Array(Math.round(seconds * RATE));
  for (let t = 0; t < seconds; t += -Math.log(1 - random()) / often) {
    const one = filter(hiss(fall * 6, (u) => hit(u, fall, 0.0004)), "band", pitch * (0.6 + random()), 2);
    const level = random() ** 2;
    const start = Math.round(t * RATE);
    for (let i = 0; i < one.length && start + i < all.length; i++) all[start + i] += one[i] * level;
  }
  return all;
};

const BACKGROUNDS = {
  wind: ["wind over open land", (s) => { const gust = wander(1); return filter(hiss(s, (t) => 0.35 + 0.65 * gust(t)), "band", (t) => 260 + 420 * gust(t), 0.9); }],
  rain: ["steady rain", (s) => add([filter(hiss(s), "high", 2600), 0, 0.35], [crackles(s, 60, 3400, 0.003), 0, 1.6], [filter(hiss(s), "low", 420), 0, 0.5])],
  sea: ["waves on a shore", (s) => { const swell = (t) => Math.max(0, Math.sin(t * 0.7 + Math.sin(t * 0.19) * 1.3)) ** 1.6; return add([filter(hiss(s, (t) => 0.12 + swell(t)), "low", (t) => 500 + 2600 * swell(t)), 0, 1], [filter(hiss(s), "low", 180), 0, 1.2]); }],
  city: ["a street far away", (s) => { const pass = wander(3, 1.6); return add([filter(hiss(s, (t) => 0.5 + 0.5 * pass(t)), "low", (t) => 170 + 260 * pass(t)), 0, 1], [filter(hiss(s, wander(7)), "band", 900, 0.5), 0, 0.06]); }],
  room: ["a quiet room", (s) => add([filter(hiss(s), "low", 240, 0.6), 0, 1], [filter(hiss(s), "band", 1100, 0.4), 0, 0.05])],
  fire: ["a small fire", (s) => add([filter(hiss(s, wander(2, 3)), "low", 320), 0, 0.8], [crackles(s, 9, 2300, 0.004), 0, 5])],
};

/* ---- files ---- */
const decibels = (value) => 10 ** (value / 20);

/** The same loudness for every sound: its loudest 60 ms, or a background's average, with its peaks kept in. */
function level(sound, target, average) {
  const size = average ? sound.length : Math.round(0.06 * RATE);
  let loudest = 0;
  for (let start = 0; start < sound.length; start += size) {
    let sum = 0;
    for (let i = start; i < Math.min(sound.length, start + size); i++) sum += sound[i] ** 2;
    loudest = Math.max(loudest, Math.sqrt(sum / size));
  }
  const gain = decibels(target) / (loudest || 1);
  const most = decibels(-2);
  // Peaks above the limit are rounded off instead of cut.
  return sound.map((value) => most * Math.tanh((value * gain) / most));
}

function save(name, sound) {
  const end = Math.round(0.004 * RATE);
  const file = path.join(FOLDER, `${name}.mp3`);
  const faded = name.startsWith("background-") ? sound : sound.map((value, i) => value * Math.min(1, (sound.length - 1 - i) / end));
  ffmpeg(["-f", "f32le", "-ar", String(RATE), "-ac", "1", "-i", "-", "-b:a", name.startsWith("background-") ? "96k" : "128k", file], { input: Buffer.from(faded.buffer) });
}

if (process.argv[2] === "make") {
  const only = process.argv.slice(3);
  const wanted = ([name]) => !only.length || only.includes(name);
  mkdirSync(FOLDER, { recursive: true });
  for (const [name, [, make]] of Object.entries(EFFECTS).filter(wanted)) {
    seed = 7;
    save(name, level(make(), -14, false));
  }
  for (const [name, [, make]] of Object.entries(BACKGROUNDS).filter(wanted)) {
    seed = 11;
    const long = make(LONG + JOIN);
    const loop = long.slice(0, LONG * RATE);
    // The end fades into what came before the start, so that it can play round and round.
    for (let i = 0; i < JOIN * RATE; i++) {
      const part = (i / (JOIN * RATE)) * (Math.PI / 2);
      loop[i] = long[i] * Math.sin(part) + long[LONG * RATE + i] * Math.cos(part);
    }
    save(`background-${name}`, level(loop, -24, true));
  }
  console.log(`Made ${Object.keys(EFFECTS).length} sounds and ${Object.keys(BACKGROUNDS).length} backgrounds.`);
} else {
  console.log("Sounds, for a scene's \"sounds\":");
  for (const [name, [about]] of Object.entries(EFFECTS)) console.log(`  ${name.padEnd(9)}${about}`);
  console.log("\nBackgrounds, for \"ambience\":");
  for (const [name, [about]] of Object.entries(BACKGROUNDS)) console.log(`  ${name.padEnd(9)}${about}`);
  const known = new Set([...Object.keys(EFFECTS), ...Object.keys(BACKGROUNDS).map((name) => `background-${name}`)]);
  const own = readdirSync(FOLDER).map((file) => file.replace(/\.mp3$/, "")).filter((name) => !known.has(name) && !name.startsWith("."));
  if (own.length) console.log(`\nYour own: ${own.join(", ")}`);
}
