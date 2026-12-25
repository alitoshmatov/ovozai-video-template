import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cutOut } from "./cutout.mjs";
import { ffmpeg, inPublic, inVideos, probe, readJson, scriptOf, spokenWords, wordKey, writeJson } from "./common.mjs";

// Puts a made or recorded file into a video: downloads it, cuts it out, evens the voice, writes files.json.
// Problems are thrown as errors with a sentence for the person.

const KINDS = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/ogg": "ogg", "audio/mp4": "m4a" };
const isLink = (value) => /^https?:\/\//.test(value);

async function bring(from, to) {
  if (!isLink(from)) {
    if (!existsSync(from)) throw new Error(`There is no file ${from}`);
    const extension = path.extname(from).slice(1).toLowerCase().replace("jpeg", "jpg");
    if (!Object.values(KINDS).includes(extension)) throw new Error(`Can't use a .${extension} file: pictures, videos and sounds only.`);
    copyFileSync(from, `${to}.${extension}`);
    return `${to}.${extension}`;
  }
  const answer = await fetch(from, { signal: AbortSignal.timeout(180_000) }).catch((error) => {
    throw new Error(`Couldn't download it: ${error.message}`);
  });
  if (!answer.ok) throw new Error(answer.status === 404 || answer.status === 410 ? "The link has expired or is wrong: files are kept for 7 days." : `The link answered ${answer.status}.`);
  const kind = KINDS[(answer.headers.get("content-type") ?? "").split(";")[0].trim()];
  if (!kind) throw new Error(`The link isn't a picture, video or sound (${answer.headers.get("content-type")}).`);
  writeFileSync(`${to}.${kind}`, Buffer.from(await answer.arrayBuffer()));
  return `${to}.${kind}`;
}

/** Subtitles only say when a phrase starts and ends: its words share that time by their length. */
function wordsOfSrt(text) {
  const seconds = (time) => time.trim().split(/[:,.]/).reduce((sum, part, i) => sum + Number(part) * [3600, 60, 1, 0.001][i], 0);
  return text
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .flatMap((cue) => {
      const lines = cue.trim().split("\n");
      const at = lines.findIndex((line) => line.includes("-->"));
      if (at < 0) return [];
      const [start, end] = lines[at].split("-->").map(seconds);
      const words = spokenWords(lines.slice(at + 1).join(" "));
      const letters = words.reduce((sum, word) => sum + word.length + 1, 0);
      let now = start;
      return words.map((word) => {
        const from = now;
        now += ((end - start) * (word.length + 1)) / letters;
        return { word, start: Number(from.toFixed(3)), end: Number(now.toFixed(3)) };
      });
    });
}

export async function wordsFrom(from) {
  if (isLink(from)) {
    const answer = await fetch(from, { signal: AbortSignal.timeout(60_000) });
    if (!answer.ok) throw new Error(`The words' link answered ${answer.status}.`);
    return answer.json();
  }
  if (!existsSync(from)) throw new Error(`There is no file ${from}`);
  return /\.srt$/i.test(from) ? wordsOfSrt(readFileSync(from, "utf8")) : readJson(path.resolve(from));
}

function save(slug, id, file, still = false) {
  const files = readJson(inVideos(slug, "files.json"), {});
  const { seconds, width, height } = probe(file);
  const old = files[id]?.file;
  files[id] = { file: path.basename(file), ...(still ? {} : { seconds }), ...(width ? { width, height } : {}) };
  if (old && old !== files[id].file) rmSync(inPublic(slug, old), { force: true });
  writeJson(inVideos(slug, "files.json"), files);
  return files[id];
}

/** The voice, and when it says each word. Returns a line about it, and what's wrong if it doesn't read the script. */
export async function keepVoice(slug, spec, source, words) {
  if (!Array.isArray(words) || !words.length || !words.every((one) => typeof one.word === "string" && Number.isFinite(one.start) && Number.isFinite(one.end))) throw new Error("That isn't a list of words with their times.");
  mkdirSync(inPublic(slug), { recursive: true });
  const raw = await bring(source, inPublic(slug, "voice-as-made"));
  // Every video's voice at the same loudness, so that sounds sit equally far under it.
  const file = inPublic(slug, "voice.mp3");
  ffmpeg(["-i", raw, "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "-b:a", "192k", file]);
  rmSync(raw);
  writeJson(inVideos(slug, "words.json"), words);
  const { seconds } = save(slug, "voice", file);
  const script = spokenWords(scriptOf(spec)).map(wordKey);
  const spoken = words.map((one) => wordKey(one.word)).filter(Boolean);
  const at = script.findIndex((word, i) => word !== spoken[i]);
  const differs = at >= 0 || script.length !== spoken.length;
  const place = at < 0 ? script.length : at;
  return {
    line: `${seconds.toFixed(1)} s, ${words.length} words`,
    problem: differs ? `The voice doesn't read the script in video.json: it differs at word ${place + 1} ("${script[place] ?? "the end"}" / "${spoken[place] ?? "the end"}"). Make it again, or, if this is the person's own recording, write in video.json what they really say.` : null,
  };
}

/** A picture, clip or sound for assets.<id>. Returns a line about it, and what to look at. */
export async function keepAsset(slug, spec, id, source) {
  mkdirSync(inPublic(slug), { recursive: true });
  let file = await bring(source, inPublic(slug, id));
  let problem = null;
  const still = /\.(png|jpg|webp)$/.test(file);
  if (still && spec.assets[id].cutout) {
    const cut = inPublic(slug, `${id}.png`);
    const share = cutOut(file, cut, spec.assets[id].cutout === "holes");
    if (file !== cut) rmSync(file);
    file = cut;
    if (share < 0.05) problem = "Hardly any plain background was found around it: ask for the object alone on a plain, pure white background.";
  }
  const { seconds, width, height } = save(slug, id, file, still);
  return { line: [width && `${width}×${height}`, seconds && `${seconds.toFixed(1)} s`].filter(Boolean).join(", "), problem };
}
