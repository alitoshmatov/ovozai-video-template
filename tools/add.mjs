import { existsSync } from "node:fs";
import { inMoney, priceList } from "./cost.mjs";
import { number, probe, slugFrom, specOf, stop } from "./common.mjs";
import { keepAsset, keepVoice, wordsFrom } from "./keep.mjs";
import { balance, listen } from "./ovozai.mjs";

// npm run add <name> <id> <file>          the person's own picture, clip or sound for assets.<id>
// npm run add <name> voice <file>         their own recording: what OvozAI takes to find when each word is said
// npm run add <name> voice <file> yes     does it, once they've said yes to the price
// npm run add <name> voice <file> <words> the same without OvozAI: an .srt, or a json list of { word, start, end }

const [slugArgument, id, source, words] = process.argv.slice(2);
const slug = slugFrom(slugArgument);
const spec = specOf(slug);
if (!id || !source) stop("Give the id and the file: npm run add <name> <id> <file>");
if (!/^[\w-]+$/.test(id)) stop("An id is letters, numbers, dashes and underscores.");
if (id !== "voice" && !spec.assets?.[id]) stop(`"${id}" isn't in the assets of videos/${slug}/video.json: add it there first.`);

async function heard() {
  if (words && words !== "yes") return wordsFrom(words);
  if (!existsSync(source)) throw new Error(`There is no file ${source}`);
  const list = await priceList();
  const each = list?.prices.find((one) => one.item === "transcription with timestamps")?.credits ?? stop("Couldn't read OvozAI's price list. Try again in a minute.");
  const cost = Math.floor(each * (probe(source).seconds ?? stop("That isn't a recording.")));
  const have = await balance();
  if (!have.unlimited && have.available_credits < cost) throw new Error(`It takes ${number(cost)} credits and there are ${number(have.available_credits)}. They can buy more here: ${have.top_up_url}`);
  if (words !== "yes") {
    console.log(`Finding when each word is said takes ${number(cost)} credits, ${inMoney(cost, list)}. When the person says yes: npm run add ${slug} voice "${source}" yes`);
    process.exit(0);
  }
  const found = await listen(source);
  console.log(`They say: ${found.text}`);
  return found.words;
}

try {
  const { line, problem } = id === "voice" ? await keepVoice(slug, spec, source, await heard()) : await keepAsset(slug, spec, id, source);
  console.log(`${id}: ${line}`);
  if (problem) stop(problem);
} catch (error) {
  stop(error.message);
}
