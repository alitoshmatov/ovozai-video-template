import { existsSync } from "node:fs";
import { API, inPublic, inVideos, number, readJson, scriptOf, spokenWords, wordKey } from "./common.mjs";

// What a video still needs and what it costs. The prices are OvozAI's own list, so they're never out of date here.

export const priceList = () =>
  fetch(`${API}/v1/prices`, { signal: AbortSignal.timeout(15_000) })
    .then((answer) => (answer.ok ? answer.json() : null))
    .catch(() => null);

export function needs(slug, spec, list) {
  const files = readJson(inVideos(slug, "files.json"), {});
  const entry = (item) => list?.prices.find((one) => one.item === item);
  const price = (item) => entry(item)?.credits;

  function costOf(asset) {
    if (asset.make === "image") return { what: asset.pro ? "pro image, 2K" : `image, ${asset.size ?? "1K"}`, credits: price(asset.pro ? "image, pro model, 2K" : `image, ${asset.size ?? "1K"}`) };
    if (asset.make === "clip") {
      const seconds = asset.seconds ?? 5;
      const each = price(`video clip, ${asset.resolution ?? "720p"}`);
      return { what: `clip, ${seconds} s, ${asset.resolution ?? "720p"}`, credits: each && each * seconds };
    }
    if (asset.make === "effect") {
      const seconds = asset.seconds ?? 2;
      const each = price("sound effect");
      return { what: `sound effect, ${seconds} s`, credits: each && Math.floor(each * Math.max(seconds, entry("sound effect").minimum_seconds ?? 0)) };
    }
    return { what: "your own file", credits: 0 };
  }

  const script = scriptOf(spec);
  const characters = [...script].length;
  const spoken = spec.scenes.flatMap((scene) => (scene.say ?? []).flatMap(spokenWords)).map(wordKey);
  const recorded = readJson(inVideos(slug, "words.json"), []).map((one) => wordKey(one.word)).filter(Boolean);
  const stale = Boolean(files.voice) && spoken.join(" ") !== recorded.join(" ");
  const rows = [];
  // `full` is what making it (again) costs, `credits` what is still to pay.
  const row = (id, what, state, full) => rows.push({ id, what, state, full, credits: state === "ready" ? 0 : full });
  if (script) {
    const per = price("speech with word timestamps");
    row("voice", `voiceover, ${number(characters)} characters`, !files.voice ? "to make" : stale ? "the script has changed" : "ready", per && Math.floor((per * characters) / 1000));
  }
  for (const [id, asset] of Object.entries(spec.assets ?? {})) {
    const ready = files[id] && existsSync(inPublic(slug, files[id].file));
    const { what, credits } = costOf(asset);
    row(id, what, ready ? "ready" : asset.make ? "to make" : "to add", credits);
  }
  return { rows, stale, characters, files };
}

/** Credits in the person's money, at the smallest pack's price. */
export function inMoney(credits, list) {
  const pack = list?.packs?.[0];
  if (!pack) return "";
  return `about ${number(Math.max(100, Math.round((credits * pack.uzs) / pack.credits / 100) * 100))} so'm ($${Math.max(0.01, (credits * pack.usd) / pack.credits).toFixed(2)})`;
}
