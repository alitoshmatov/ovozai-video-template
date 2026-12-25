import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT, inPublic, inVideos, readJson, slugFrom, stop, writeJson } from "./common.mjs";

// npm run new <name> <style>    an empty video to fill in, in one of the styles of src/styles

const slug = slugFrom(process.argv[2]);
const styles = readJson(path.join(ROOT, "src", "styles", "list.json")).map(({ id }) => id);
const style = process.argv[3];
if (!styles.includes(style)) stop(`Which style? npm run new ${slug} <${styles.join(" | ")}>`);
if (existsSync(inVideos(slug))) stop(`videos/${slug} is there already.`);
mkdirSync(inVideos(slug), { recursive: true });
mkdirSync(inPublic(slug), { recursive: true });
writeJson(inVideos(slug, "video.json"), {
  title: slug,
  lang: "uz",
  format: "vertical",
  style,
  voice: { name: "Charon", style: "" },
  assets: {},
  scenes: [{ scene: "Stage", say: ["Birinchi gap shu yerda."], props: { items: [{ text: slug, y: 0.4 }] } }],
});
writeFileSync(inVideos(slug, "notes.md"), `# ${slug}\n\n## Facts and where they come from\n\n## The cover: what it shows\n\n## Scenes, one line each: what we see, and why\n`);
console.log(`Made videos/${slug}. Write the script and scenes in video.json, own scenes in scenes.tsx, then: npm run plan ${slug}`);
