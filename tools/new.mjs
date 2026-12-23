import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT, inPublic, inVideos, slugFrom, stop, writeJson } from "./common.mjs";

// npm run new <name>: an empty video to fill in. What every video of this page shares (its look, voice, language…)
// comes from the json block in DESIGN.md.

const slug = slugFrom(process.argv[2]);
if (existsSync(inVideos(slug))) stop(`videos/${slug} is there already.`);
const design = path.join(ROOT, "DESIGN.md");
const block = existsSync(design) && readFileSync(design, "utf8").match(/```json\s*\n([\s\S]*?)```/)?.[1];
let shared = {};
try {
  if (block) shared = JSON.parse(block);
} catch (error) {
  stop(`The json block in DESIGN.md isn't valid: ${error.message}`);
}
mkdirSync(inVideos(slug), { recursive: true });
mkdirSync(inPublic(slug), { recursive: true });
writeJson(inVideos(slug, "video.json"), {
  title: slug,
  lang: "uz",
  format: "vertical",
  look: "paper",
  voice: { name: "Charon", style: "" },
  ...shared,
  assets: {},
  scenes: [{ scene: "Stage", say: ["Birinchi gap shu yerda."], props: { items: [{ text: slug, y: 0.4 }] } }],
});
writeFileSync(
  inVideos(slug, "notes.md"),
  `# ${slug}\n\n## Facts and where they come from\n\n## The idea for the picture\n\n## Shots, one line each: what we see, and why\n\n## What it cost\n`,
);
console.log(`Made videos/${slug}: write the script and scenes in video.json, then run: npm run plan ${slug}`);
