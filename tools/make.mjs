import { readFileSync } from "node:fs";
import path from "node:path";
import { inPublic, inVideos, number, readJson, scriptOf, slugFrom, specOf, stop } from "./common.mjs";
import { inMoney, needs, priceList } from "./cost.mjs";
import { keepAsset, keepVoice } from "./keep.mjs";
import { ask, balance, finished } from "./ovozai.mjs";

// npm run make <name>              what would be made and what it costs; makes nothing
// npm run make <name> yes          makes everything that's missing, once the person has said yes to the price
// npm run make <name> yes sun      makes only this again (or for the first time): it's paid for again

const [slugArgument, yes, ...only] = process.argv.slice(2);
const slug = slugFrom(slugArgument);
const spec = specOf(slug);
const list = (await priceList()) ?? stop("Couldn't read OvozAI's price list, so nothing was made. Try again in a minute.");
const { rows } = needs(slug, spec, list);
for (const id of only) if (!rows.some((row) => row.id === id)) stop(`There is no "${id}" in videos/${slug}/video.json.`);

const own = (row) => row.id !== "voice" && !spec.assets[row.id].make;
const todo = rows.filter((row) => !own(row) && (only.length ? only.includes(row.id) : row.state !== "ready"));
if (!todo.length) {
  console.log("Everything is made.");
  process.exit(0);
}
if (todo.some((row) => row.full === undefined)) stop(`Not on OvozAI's price list right now: ${todo.filter((row) => row.full === undefined).map((row) => row.id).join(", ")}. Use a ready sound or the person's own file.`);
const total = todo.reduce((sum, row) => sum + row.full, 0);
const wide = Math.max(...todo.map((row) => row.id.length));
for (const row of todo) console.log(`  ${row.id.padEnd(wide)}  ${row.what}, ${number(row.full)} credits`);
console.log(`Together ${number(total)} credits, ${inMoney(total, list)}.`);

const have = await balance().catch((error) => stop(error.message));
if (!have.unlimited && have.available_credits < total) stop(`\nThere are ${number(have.available_credits)} credits, ${number(total - have.available_credits)} too few. They can buy more here: ${have.top_up_url}`);
if (yes !== "yes") {
  console.log(`\nNothing was made. When the person says yes to this price: npm run make ${slug} yes${only.length ? ` ${only.join(" ")}` : ""}`);
  process.exit(0);
}

const TYPES = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };
function picture(id) {
  const file = readJson(inVideos(slug, "files.json"), {})[id]?.file;
  const type = TYPES[path.extname(file ?? "").slice(1)];
  if (!type) throw new Error(`it goes by "${id}", which isn't a ready picture`);
  return `data:${type};base64,${readFileSync(inPublic(slug, file)).toString("base64")}`;
}

async function make(id) {
  if (id === "voice") {
    const { name, style } = spec.voice ?? {};
    const made = await ask("/audio/speech", { body: { input: scriptOf(spec), voice: name, instructions: style || undefined, timestamps: true, output: "url" } });
    return { made, ...(await keepVoice(slug, spec, made.url, made.words)) };
  }
  const { make: kind, prompt, size, aspect, pro, seconds, resolution, like, from } = spec.assets[id];
  const shape = aspect ?? { wide: "16:9", square: "1:1" }[spec.format] ?? "9:16";
  const images = like?.map(picture);
  const made =
    kind === "image"
      ? await ask("/images/generations", { body: { prompt, aspect_ratio: shape, images, ...(pro ? { model: "ovozai-image-pro", size: "2K" } : { size: size ?? "1K" }) } })
      : kind === "clip"
        ? await finished(await ask("/videos", { body: { prompt, seconds: seconds ?? 5, resolution: resolution ?? "720p", aspect_ratio: shape, ...(from ? { first_frame: picture(from) } : { images }) } }))
        : await ask("/audio/effects", { body: { prompt, seconds: seconds ?? 2 } });
  return { made, ...(await keepAsset(slug, spec, id, made.url)) };
}

// Two at a time; what goes by another picture waits for it.
const waiting = new Set(todo.map((row) => row.id));
const working = new Set();
const failed = [];
let spent = 0;
const before = (id) => (id === "voice" ? [] : [...(spec.assets[id].like ?? []), spec.assets[id].from]).filter((other) => other && other !== id);
async function worker() {
  while (waiting.size) {
    const id = [...waiting].find((one) => !before(one).some((other) => waiting.has(other) || working.has(other)));
    if (!id) {
      if (!working.size) {
        failed.push(...[...waiting].map((one) => `${one}: it and another picture go by each other.`));
        waiting.clear();
        return;
      }
      await new Promise((done) => setTimeout(done, 500));
      continue;
    }
    waiting.delete(id);
    working.add(id);
    try {
      const { made, line, problem } = await make(id);
      spent += made.credits ?? 0;
      console.log(`${id}: ${line}, ${number(made.credits ?? 0)} credits`);
      if (problem) failed.push(`${id}: ${problem}`);
    } catch (error) {
      failed.push(`${id}: ${error.message}`);
    }
    working.delete(id);
  }
}
console.log("");
await Promise.all([worker(), worker()]);
const left = await balance().catch(() => null);
console.log(`\nSpent ${number(spent)} credits${left && !left.unlimited ? `, ${number(left.available_credits)} left` : ""}.`);
if (failed.length) stop(`\nTo look at:\n${failed.map((one) => `  - ${one}`).join("\n")}`);
