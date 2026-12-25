import path from "node:path";
import { fileURLToPath } from "node:url";

// The small browser that draws the videos, about 90 MB. `npm install` fetches it; if that was cut short, the first
// drawing does, and says how far it is.

export async function readyBrowser() {
  const { ensureBrowser } = await import("@remotion/renderer");
  let shown = -1;
  await ensureBrowser({
    logLevel: "error",
    onBrowserDownload: () => {
      console.log("Downloading the browser that draws the videos (once, about 90 MB)…");
      return {
        version: null,
        onProgress: ({ percent }) => {
          const tenth = Math.floor(percent * 10);
          if (tenth > shown) console.log(`${(shown = tenth) * 10}%`);
        },
      };
    },
  });
}

if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  await readyBrowser().catch((error) => console.log(`The browser will be downloaded with the first drawing: ${error.message}`));
}
