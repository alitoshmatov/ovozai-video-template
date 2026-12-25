import { mkdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { readyBrowser } from "./browser.mjs";
import { ROOT, readJson, inVideos, probe, slugFrom, specOf, stop } from "./common.mjs";

// npm run sheet <name>    out/<name>/sheet-1.jpg…: moments of every scene side by side, to look the video over
// npm run sheet <name> 4-8    out/<name>/moments.jpg: twelve moments between those seconds, to see a movement
// npm run cover <name>    out/<name>/cover.jpg
// npm run render <name>   out/<name>/<name>.mp4 and the cover
// npm run render <name> 1    the same, one frame at a time: slower, for a weak computer or a busy one

const [what, slugArgument, spanArgument] = process.argv.slice(2);
const slug = slugFrom(slugArgument);
const spec = specOf(slug);
const out = path.join(ROOT, "out", slug);
mkdirSync(out, { recursive: true });
await readyBrowser().catch((error) => stop(`Couldn't get the browser that draws the videos: ${error.message}. Run the command again.`));

// 3D is drawn by the graphics chip where there is one.
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public"), symlinkPublicDir: true, enableCaching: false });
try {
  const compositions = await getCompositions(serveUrl, { chromiumOptions });
  const video = compositions.find((one) => one.id === slug) ?? stop(`Remotion can't find ${slug}.`);
  const still = (composition, frame, file) =>
    renderStill({ composition, serveUrl, frame, output: path.join(out, file), imageFormat: "jpeg", jpegQuality: 88, overwrite: true, chromiumOptions, timeoutInMilliseconds: 120_000 });

  if (what === "sheet" && spanArgument) {
    const span = spanArgument.split("-").map(Number);
    if (span.length !== 2 || !(span[1] > span[0])) stop("Give the seconds as from-to: npm run sheet <name> 4-8");
    const inputProps = { slug, page: 0, span };
    const composition = await selectComposition({ serveUrl, id: "moments", inputProps });
    await renderStill({ composition, serveUrl, inputProps, output: path.join(out, "moments.jpg"), imageFormat: "jpeg", jpegQuality: 88, overwrite: true, chromiumOptions, timeoutInMilliseconds: 120_000 });
    console.log(`out/${slug}/moments.jpg`);
  } else if (what === "sheet") {
    const pages = compositions.filter((one) => one.id.startsWith(`${slug}--sheet-`));
    for (const [i, page] of pages.entries()) {
      await still(page, 0, `sheet-${i + 1}.jpg`);
      console.log(`out/${slug}/sheet-${i + 1}.jpg`);
    }
  } else {
    const cover = Math.min(video.durationInFrames - 1, Math.round((spec.cover ?? 0) * video.fps));
    const inputProps = { slug, cover: true }; // no captions on it
    await renderStill({ composition: { ...video, props: inputProps }, serveUrl, inputProps, frame: cover, output: path.join(out, "cover.jpg"), imageFormat: "jpeg", jpegQuality: 92, overwrite: true, chromiumOptions, timeoutInMilliseconds: 120_000 });
    console.log(`out/${slug}/cover.jpg`);
    if (what === "video") {
      if (spec.scenes.some((scene) => scene.say?.length) && !readJson(inVideos(slug, "files.json"), {}).voice) stop("The voice isn't made yet, so the video would be silent. npm run sheet works without it.");
      let shown = -1;
      await renderMedia({
        composition: video,
        serveUrl,
        codec: "h264",
        crf: 18,
        audioBitrate: "256k",
        colorSpace: "bt709",
        chromiumOptions,
        outputLocation: path.join(out, `${slug}.mp4`),
        concurrency: Number(spanArgument) || Math.min(4, Math.max(1, Math.floor(os.cpus().length / 2))),
        timeoutInMilliseconds: 120_000,
        onProgress: ({ progress }) => {
          const tenth = Math.floor(progress * 10);
          if (tenth > shown) console.log(`${(shown = tenth) * 10}%`);
        },
      });
      const { seconds } = probe(path.join(out, `${slug}.mp4`)); // of the file itself
      if (!(Math.abs(seconds - video.durationInFrames / video.fps) < 0.5)) stop(`The file came out ${seconds} s long instead of ${(video.durationInFrames / video.fps).toFixed(1)}. Run the command again.`);
      console.log(`out/${slug}/${slug}.mp4: ${seconds.toFixed(1)} s, ${video.width}×${video.height}`);
    }
  }
} finally {
  rmSync(serveUrl, { recursive: true, force: true });
}
