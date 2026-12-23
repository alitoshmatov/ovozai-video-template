import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cutOut } from "./cutout.mjs";
import { ffmpeg, inPublic, inVideos, probe, readJson, scriptOf, slugFrom, specOf, spokenWords, stop, wordKey, writeJson } from "./common.mjs";

// npm run add <name> <id> <link or file>            a picture, clip or sound for assets.<id>
// npm run add <name> voice <link or file> <words link or file>
//   the words: make_voiceover's words_url, or for the person's own recording the .srt that transcribe gives
// OvozAI keeps what it makes for 7 days, so add each file as soon as it's made.

const [slugArgument, id, source, wordsSource] = process.argv.slice(2);
const slug = slugFrom(slugArgument);
const spec = specOf(slug);
if (!id || !source) stop('Give the id and the link: npm run add sky-blue sky "https://…"');
if (!/^[\w-]+$/.test(id)) stop("An id is letters, numbers, dashes and underscores.");
if (id !== "voice" && !spec.assets?.[id]) stop(`"${id}" isn't in the assets of videos/${slug}/video.json: add it there first.`);

const KINDS = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/ogg": "ogg", "audio/mp4": "m4a" };
const isLink = (value) => /^https?:\/\//.test(value);

async function bring(from, to) {
  if (!isLink(from)) {
    if (!existsSync(from)) stop(`There is no file ${from}`);
    const extension = path.extname(from).slice(1).toLowerCase().replace("jpeg", "jpg");
    if (!Object.values(KINDS).includes(extension)) stop(`Can't use a .${extension} file: pictures, videos and sounds only.`);
    copyFileSync(from, `${to}.${extension}`);
    return `${to}.${extension}`;
  }
  const answer = await fetch(from, { signal: AbortSignal.timeout(180_000) }).catch((error) => stop(`Couldn't download it: ${error.message}`));
  if (!answer.ok) stop(answer.status === 404 || answer.status === 410 ? "The link has expired or is wrong: files are kept for 7 days. Make it again." : `The link answered ${answer.status}.`);
  const kind = KINDS[(answer.headers.get("content-type") ?? "").split(";")[0].trim()];
  if (!kind) stop(`The link isn't a picture, video or sound (${answer.headers.get("content-type")}).`);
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

async function wordsFrom(from) {
  if (/\.srt$/i.test(from) && !isLink(from)) {
    if (!existsSync(from)) stop(`There is no file ${from}`);
    return wordsOfSrt(readFileSync(from, "utf8"));
  }
  if (!isLink(from)) return readJson(path.resolve(from)) ?? stop(`There is no file ${from}`);
  const answer = await fetch(from, { signal: AbortSignal.timeout(60_000) }).catch((error) => stop(`Couldn't download the words: ${error.message}`));
  if (!answer.ok) stop(`The words' link answered ${answer.status}.`);
  return answer.json();
}

mkdirSync(inPublic(slug), { recursive: true });
const files = readJson(inVideos(slug, "files.json"), {});
const save = (file, extra = {}) => {
  const { seconds, width, height } = probe(file);
  const old = files[id]?.file;
  files[id] = { file: path.basename(file), ...(extra.still ? {} : { seconds }), ...(width ? { width, height } : {}) };
  if (old && old !== files[id].file) rmSync(inPublic(slug, old), { force: true });
  writeJson(inVideos(slug, "files.json"), files);
  return files[id];
};

if (id === "voice") {
  if (!wordsSource) stop("The voice needs its words too: make it with timestamps, and give both links (the sound, then the words).");
  const words = await wordsFrom(wordsSource);
  if (!Array.isArray(words) || !words.length || !words.every((one) => typeof one.word === "string" && Number.isFinite(one.start) && Number.isFinite(one.end))) stop("That isn't a list of words with their times.");
  const raw = await bring(source, inPublic(slug, "voice-as-made"));
  // Every video's voice at the same loudness, so that sounds sit equally far under it.
  const file = inPublic(slug, "voice.mp3");
  ffmpeg(["-i", raw, "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "-b:a", "192k", file]);
  rmSync(raw);
  writeJson(inVideos(slug, "words.json"), words);
  const { seconds } = save(file);
  const script = spokenWords(scriptOf(spec)).map(wordKey);
  const spoken = words.map((one) => wordKey(one.word)).filter(Boolean);
  const at = script.findIndex((word, i) => word !== spoken[i]);
  console.log(`voice: ${seconds.toFixed(1)} s, ${words.length} words.`);
  if (at >= 0 || script.length !== spoken.length) stop(`The voice doesn't read the script in video.json: it differs at word ${(at < 0 ? script.length : at) + 1} ("${script[at] ?? "the end"}" / "${spoken[at] ?? "the end"}"). Make it again from the script that npm run plan prints, or, if this is the person's own recording, write in video.json what they really say.`);
} else {
  let file = await bring(source, inPublic(slug, id));
  const still = /\.(png|jpg|webp)$/.test(file);
  if (still && spec.assets[id].cutout) {
    const cut = inPublic(slug, `${id}.png`);
    const share = cutOut(file, cut);
    if (file !== cut) rmSync(file);
    file = cut;
    if (share < 0.05) console.log("Hardly any white was found around it: ask for the object alone on a plain, pure white background.");
  }
  const { seconds, width, height } = save(file, { still });
  console.log(`${id}: ${[width && `${width}×${height}`, seconds && `${seconds.toFixed(1)} s`].filter(Boolean).join(", ")}`);
}
