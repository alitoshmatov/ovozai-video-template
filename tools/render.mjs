import { existsSync, mkdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { ROOT, readJson, inVideos, slugFrom, specOf, stop } from "./common.mjs";

// npm run sheet <name>    out/<name>/sheet-1.jpg…: moments of every scene side by side, to look the video over
// npm run sheet <name> 4-8    out/<name>/moments.jpg: twelve moments between those seconds, to see a movement
// npm run cover <name>    out/<name>/cover.jpg
// npm run render <name>   out/<name>/<name>.mp4 and the cover
// npm run looks <look> <look>… [picture=clay] [title="…"] [say="…"] [steps="…|…|…"]
//                         out/looks.jpg: looks side by side, to choose by eye

const [what, slugArgument, spanArgument] = process.argv.slice(2);
if (what === "looks") {
  await looks(process.argv.slice(3));
  process.exit(0);
}
const slug = slugFrom(slugArgument);
const spec = specOf(slug);
const out = path.join(ROOT, "out", slug);
mkdirSync(out, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public"), symlinkPublicDir: true, enableCaching: false });
try {
  const compositions = await getCompositions(serveUrl);
  const video = compositions.find((one) => one.id === slug) ?? stop(`Remotion can't find ${slug}.`);
  const still = (composition, frame, file) =>
    renderStill({ composition, serveUrl, frame, output: path.join(out, file), imageFormat: "jpeg", jpegQuality: 88, overwrite: true, timeoutInMilliseconds: 120_000 });

  if (what === "sheet" && spanArgument) {
    const span = spanArgument.split("-").map(Number);
    if (span.length !== 2 || !(span[1] > span[0])) stop("Give the seconds as from-to: npm run sheet sky-blue 4-8");
    const inputProps = { slug, page: 0, span };
    const composition = await selectComposition({ serveUrl, id: "moments", inputProps });
    await renderStill({ composition, serveUrl, inputProps, output: path.join(out, "moments.jpg"), imageFormat: "jpeg", jpegQuality: 88, overwrite: true, timeoutInMilliseconds: 120_000 });
    console.log(`out/${slug}/moments.jpg`);
  } else if (what === "sheet") {
    const pages = compositions.filter((one) => one.id.startsWith(`${slug}--sheet-`));
    for (const [i, page] of pages.entries()) {
      await still(page, 0, `sheet-${i + 1}.jpg`);
      console.log(`out/${slug}/sheet-${i + 1}.jpg`);
    }
  } else {
    const cover = Math.min(video.durationInFrames - 1, Math.round((spec.cover ?? 0) * video.fps));
    await still(video, cover, "cover.jpg");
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
        outputLocation: path.join(out, `${slug}.mp4`),
        concurrency: Math.max(1, Math.floor(os.cpus().length / 2)),
        timeoutInMilliseconds: 120_000,
        onProgress: ({ progress }) => {
          const tenth = Math.floor(progress * 10);
          if (tenth > shown) console.log(`${(shown = tenth) * 10}%`);
        },
      });
      console.log(`out/${slug}/${slug}.mp4: ${(video.durationInFrames / video.fps).toFixed(1)} s, ${video.width}×${video.height}`);
    }
  }
} finally {
  rmSync(serveUrl, { recursive: true, force: true });
}

async function looks(given) {
  const names = given.filter((one) => !one.includes("="));
  const { picture = "paper", title, say, steps } = Object.fromEntries(given.filter((one) => one.includes("=")).map((one) => [one.slice(0, one.indexOf("=")), one.slice(one.indexOf("=") + 1)]));
  if (!existsSync(path.join(ROOT, "public", "styles", `${picture}.jpg`))) stop(`There is no picture public/styles/${picture}.jpg.`);
  const out = path.join(ROOT, "out");
  mkdirSync(out, { recursive: true });
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public"), symlinkPublicDir: true, enableCaching: false });
  try {
    const inputProps = { picture: `${picture}.jpg`, ...(names.length && { names }), ...(title && { title }), ...(say && { say }), ...(steps && { steps: steps.split("|") }) };
    const composition = await selectComposition({ serveUrl, id: "looks", inputProps });
    await renderStill({ composition, serveUrl, inputProps, output: path.join(out, "looks.jpg"), imageFormat: "jpeg", jpegQuality: 90, overwrite: true, timeoutInMilliseconds: 120_000 });
    console.log("out/looks.jpg");
  } finally {
    rmSync(serveUrl, { recursive: true, force: true });
  }
}
