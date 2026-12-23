import { once } from "node:events";
import { relative, sep } from "node:path";
import { watch } from "chokidar";
import { isImage, prepareImages, raw } from "./assets.mjs";

export async function watchImages(onUpdate) {
  const watcher = watch(raw, {
    ignoreInitial: true,
    followSymlinks: false,
    awaitWriteFinish: { stabilityThreshold: 300, pollInterval: 100 },
  });
  const pending = new Set();
  let running = once(watcher, "ready");
  let timer;

  // Collect changes even during the initial pass. Never let two batches
  // write the same variants or dimensions at the same time.
  function schedule() {
    if (running || !pending.size || watcher.closed) return;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const changes = [...pending];
      pending.clear();
      try {
        running = prepareImages({ changes, watching: true });
        await running;
        if (!watcher.closed) onUpdate?.();
      } catch (error) {
        console.error("Images:", error);
      } finally {
        running = null;
        schedule();
      }
    }, 100);
  }

  watcher.on("all", (event, path) => {
    if (!["add", "change", "unlink"].includes(event) || !isImage(path)) return;
    pending.add(relative(raw, path).split(sep).join("/"));
    schedule();
  });
  watcher.on("error", (error) => console.error("Images:", error));
  try {
    await running;
    running = prepareImages({ watching: true });
    await running;
  } catch (error) {
    await watcher.close();
    throw error;
  }
  running = null;
  schedule();
  console.log(`Images: watching ${raw}/ for changes.`);

  return async () => {
    clearTimeout(timer);
    await watcher.close();
    await running;
  };
}

if (import.meta.main) await watchImages();
