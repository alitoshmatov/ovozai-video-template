import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { API, ROOT, inVideos, number, readJson, scriptOf, slugFrom, specOf, spokenWords, stop, wordKey } from "./common.mjs";
import { inMoney, needs, priceList } from "./cost.mjs";

// npm run plan <name>: what is left to make and what it costs in OvozAI credits, and mistakes that are cheaper to
// fix now. Spends nothing. The prices come from OvozAI's own list, so they are never out of date here.

const slug = slugFrom(process.argv[2]);
const spec = specOf(slug);
const assets = spec.assets ?? {};
const problems = [];

const list = await priceList();
const { rows, stale, characters, files } = needs(slug, spec, list);
for (const [id, asset] of Object.entries(assets)) {
  if (asset.make && !asset.prompt) problems.push(`assets.${id} has no prompt.`);
  for (const other of [...(asset.like ?? []), asset.from].filter(Boolean)) if (!assets[other]) problems.push(`assets.${id} goes by "${other}", which isn't in assets.`);
}

/* ---- mistakes ---- */
const sounds = readdirSync(path.join(ROOT, "public", "sounds")).map((file) => file.replace(/\.mp3$/, ""));
const own = existsSync(inVideos(slug, "scenes.tsx")) ? readFileSync(inVideos(slug, "scenes.tsx"), "utf8") : "";
// The ready scenes are the ones in SCENES (src/scenes/index.tsx), the page's own among them.
const listed = readFileSync(path.join(ROOT, "src", "scenes", "index.tsx"), "utf8").match(/export const SCENES[^=]*=\s*\{([^}]*)\}/)?.[1] ?? "";
const ready = listed.split(",").map((one) => one.split(":")[0].trim()).filter(Boolean);
const used = new Set();

function cueProblem(cue, scene) {
  if (typeof cue !== "string") return null;
  const name = cue.replace(/[+-]\d+(\.\d+)?$/, "");
  const said = (scene.say ?? []).flatMap(spokenWords).map(wordKey);
  if (name === "end") return null;
  const line = name.match(/^L(\d+)e?$/);
  if (line) return Number(line[1]) <= (scene.say ?? []).length ? null : `there is no line ${line[1]}`;
  if (!name.startsWith("@")) return `"${cue}" isn't a cue (a number of seconds, "@word", "L2", "end")`;
  const [word, nth] = name.slice(1).split("#");
  return said.filter((one) => one.startsWith(wordKey(word))).length >= Number(nth ?? 1) ? null : `nobody says "${word}"${nth ? ` ${nth} times` : ""}`;
}

/** Goes through a scene's props: every `at` and `until` is a cue, every image and clip an asset. */
function look(value, scene, where) {
  if (!value || typeof value !== "object") return;
  for (const [key, inner] of Object.entries(value)) {
    if (["at", "until", "headlineAt"].includes(key)) {
      const problem = cueProblem(inner, scene);
      if (problem) problems.push(`${where}: ${problem}.`);
    } else if (["image", "clip", "background"].includes(key) && typeof inner === "string") {
      used.add(inner);
      if (!assets[inner] && !files[inner]) problems.push(`${where}: "${inner}" isn't in assets.`);
    } else look(inner, scene, where);
  }
}

spec.scenes.forEach((scene, i) => {
  const where = `Scene ${i + 1} (${scene.scene})`;
  const custom = scene.scene.match(/^custom:(\w+)$/)?.[1];
  if (custom ? !new RegExp(`export (const|function) ${custom}\\b`).test(own) : !ready.includes(scene.scene)) problems.push(`${where}: there is no such scene.`);
  if (custom) for (const id of Object.keys(assets)) if (own.includes(`"${id}"`) || own.includes(`'${id}'`)) used.add(id);
  if (!scene.say?.length && !scene.seconds) problems.push(`${where}: it has no words, so it needs "seconds".`);
  look(scene.props, scene, where);
  for (const sound of scene.sounds ?? []) {
    used.add(sound.name);
    if (!sounds.includes(sound.name) && !assets[sound.name]) problems.push(`${where}: there is no sound "${sound.name}" (npm run sounds lists them).`);
    const problem = cueProblem(sound.at ?? 0, scene);
    if (problem) problems.push(`${where}, sound ${sound.name}: ${problem}.`);
  }
  for (const line of scene.say ?? []) if (/\d/.test(line)) problems.push(`${where}: write numbers as they're said ("${line.match(/\S*\d\S*/)[0]}"), and use captions.replace to show digits.`);
});
for (const name of [spec.ambience, ...spec.scenes.map((scene) => scene.ambience)]) if (name && !sounds.includes(`background-${name}`) && !assets[name]) problems.push(`There is no background sound "${name}".`);
for (const [id, asset] of Object.entries(assets)) {
  if (!used.has(id) && asset.make && !Object.values(assets).some((other) => other.from === id || other.like?.includes(id))) problems.push(`assets.${id} isn't used anywhere: making it would waste credits.`);
}

/* ---- what the person sees ---- */
// Without a voice yet: its length as the engine guesses it (src/engine/timeline.ts), with the silences between lines.
const words = readJson(inVideos(slug, "words.json"), []);
const script = scriptOf(spec);
const lines = spec.scenes.flatMap((scene) => scene.say ?? []).length;
const still = spec.scenes.reduce((sum, scene) => sum + (scene.hold ?? 0) + (scene.say?.length ? 0 : (scene.seconds ?? 2)), 0);
const seconds = still + (words.length && !stale ? words[words.length - 1].end : characters / 14.5 + lines * (spec.pause ?? 0.45));
console.log(`${spec.title} — about ${Math.round(seconds)} s, ${spec.scenes.length} ${spec.scenes.length === 1 ? "scene" : "scenes"}\n`);
const width = (key) => Math.max(...rows.map((row) => row[key].length));
for (const row of rows) console.log(`  ${row.id.padEnd(width("id"))}  ${row.what.padEnd(width("what"))}  ${row.state.padEnd(width("state"))}  ${row.credits === undefined ? "?" : row.credits ? `${number(row.credits)} credits` : "—"}`);
const total = rows.reduce((sum, row) => sum + (row.credits ?? 0), 0);
if (!list) console.log(`\nCouldn't read the price list at ${API}/v1/prices, so the costs are missing.`);
else if (rows.some((row) => row.credits === undefined)) console.log("\nWhat has ? isn't on OvozAI's price list right now, so it can't be made: use a ready sound or your own file.");
if (total) console.log(`\nLeft to make: ${number(total)} credits${list ? `, ${inMoney(total, list)}` : ""}.`);
else if (list && rows.every((row) => row.state === "ready")) console.log("\nEverything is made.");

if (rows.some((row) => row.id === "voice" && row.state !== "ready")) {
  console.log(`\nThe script for the voice${spec.voice?.name ? ` (${spec.voice.name}${spec.voice.style ? `, "${spec.voice.style}"` : ""})` : ""}:\n\n${script}`);
}
if (problems.length) stop(`\nTo fix first:\n${[...new Set(problems)].map((problem) => `  - ${problem}`).join("\n")}`);
