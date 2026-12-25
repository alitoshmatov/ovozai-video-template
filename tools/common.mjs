import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const API = process.env.OVOZAI_URL ?? "https://api.ovozai.uz";

/** A video's folder: in videos/, or in examples/ for the ones that came with the template. */
export function inVideos(slug, ...rest) {
  const own = path.join(ROOT, "videos", slug);
  const example = path.join(ROOT, "examples", slug);
  return path.join(!existsSync(own) && existsSync(example) ? example : own, ...rest);
}
export const inPublic = (slug, ...rest) => path.join(ROOT, "public", slug, ...rest);

/** Ends with a message for the person, without a stack trace. */
export function stop(message) {
  console.error(message);
  process.exit(1);
}

export function slugFrom(argument) {
  if (!argument) stop("Which video? Give its folder's name in videos/.");
  if (!/^[a-z0-9][a-z0-9-]*$/.test(argument)) stop("A video's name is lower-case letters, numbers and dashes, like nega-osmon-kok.");
  return argument;
}

export const readJson = (file, otherwise) => {
  if (!existsSync(file)) return otherwise;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    return stop(`${path.relative(ROOT, file)} isn't valid JSON: ${error.message}`);
  }
};
export const writeJson = (file, value) => writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);

export function specOf(slug) {
  return readJson(inVideos(slug, "video.json")) ?? stop(`There is no videos/${slug}/video.json. Start one with: npm run new ${slug}`);
}

const remotion = path.join(ROOT, "node_modules", "@remotion", "cli", "remotion-cli.js");

/** Remotion brings its own ffmpeg and ffprobe, so nothing else needs installing. Started with Node itself, without a
 *  shell: on Windows a shell would break paths with spaces. */
function run(program, args, options = {}) {
  const result = spawnSync(process.execPath, [remotion, program, ...args], { cwd: ROOT, maxBuffer: 1 << 30, ...options });
  if (result.error) stop(`Couldn't run Remotion (${result.error.message}). Is npm install done?`);
  if (result.status !== 0) stop(`${program} failed:\n${String(result.stderr).split("\n").slice(-12).join("\n")}`);
  return result;
}
export const ffmpeg = (args, options) => run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], options);

export function probe(file) {
  const { stdout } = run("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,duration", "-of", "json", file]);
  const { format = {}, streams = [] } = JSON.parse(String(stdout));
  const picture = streams.find((stream) => stream.codec_type === "video");
  return { seconds: Number(format.duration) || undefined, width: picture?.width, height: picture?.height };
}

/** A word without its punctuation and case; the same as src/engine/text.ts. */
export const wordKey = (word) => word.toLocaleLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, "");
export const spokenWords = (line) =>
  line
    .replace(/<[^>]*>/g, " ")
    .split(/\s+/)
    .filter((word) => wordKey(word));

/** The whole script as the voice reads it: one line a row, so that it pauses between them. */
export const scriptOf = (spec) => spec.scenes.flatMap((scene) => scene.say ?? []).join("\n");

export const number = (value) => new Intl.NumberFormat("en").format(value);
