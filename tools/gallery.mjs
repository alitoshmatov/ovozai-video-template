import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia, renderStill } from "@remotion/renderer";
import { readyBrowser } from "./browser.mjs";
import { ROOT, readJson, specOf, stop } from "./common.mjs";

// npm run gallery            the pictures and little films on styles.html, from examples/style-<id>
// npm run gallery neon 3d    only these styles, and the numbered sheet of all of them
// Only needed after changing a style or adding one.

const list = readJson(path.join(ROOT, "src", "styles", "list.json"));
const asked = process.argv.slice(2);
for (const id of asked) if (!list.some((one) => one.id === id)) stop(`There is no style "${id}" in src/styles/list.json.`);
const styles = list.filter(({ id }) => !asked.length || asked.includes(id));
const out = path.join(ROOT, "public", "styles");
mkdirSync(out, { recursive: true });
// The page holds the list itself: opened straight from the folder, it can't read another file.
const page = path.join(ROOT, "styles.html");
const lines = list.map((one) => `    ${JSON.stringify(one)}`).join(",\n");
writeFileSync(page, readFileSync(page, "utf8").replace(/(const STYLES = \[.*\n)[\s\S]*?(\n  \];)/, (_, before, after) => `${before}${lines}${after}`));

await readyBrowser();
const chromiumOptions = { gl: "angle" };
const shared = { overwrite: true, chromiumOptions, timeoutInMilliseconds: 120_000 };
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public"), symlinkPublicDir: true, enableCaching: false });
try {
  const compositions = await getCompositions(serveUrl, { chromiumOptions });
  const queue = [...styles];
  const work = async () => {
    for (let style = queue.shift(); style; style = queue.shift()) {
      const slug = `style-${style.id}`;
      const composition = compositions.find((one) => one.id === slug) ?? stop(`There is no examples/${slug}.`);
      const inputProps = { slug, cover: true };
      await renderStill({ ...shared, composition: { ...composition, props: inputProps }, inputProps, serveUrl, frame: Math.round((specOf(slug).cover ?? 0) * composition.fps), scale: 0.5, imageFormat: "jpeg", jpegQuality: 84, output: path.join(out, `${style.id}.jpg`) });
      const film = path.join(out, `${style.id}.mp4`);
      await renderMedia({ ...shared, composition, serveUrl, codec: "h264", crf: 30, x264Preset: "slow", muted: true, scale: 1 / 3, colorSpace: "bt709", concurrency: 2, outputLocation: film });
      console.log(`${style.id}: ${Math.round(statSync(film).size / 1024)} KB`);
    }
  };
  await Promise.all([work(), work()]);
  await renderStill({ ...shared, composition: compositions.find((one) => one.id === "styles"), serveUrl, imageFormat: "jpeg", jpegQuality: 86, scale: 0.6, output: path.join(out, "all.jpg") });
  console.log("public/styles/all.jpg");
} finally {
  rmSync(serveUrl, { recursive: true, force: true });
}
