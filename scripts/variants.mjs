import { execFile } from "node:child_process";
import { isDeepStrictEqual, promisify } from "node:util";
import { mkdirSync, statSync, renameSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import settings from "./resize-settings.json" with { type: "json" };
const run = promisify(execFile);
export const { sizes } = settings;

// Decode and resize complete frames, preserving the source delays and loop.
// Upscaling every frame can make a small animation many times larger.
export function gifCopy(input, resize) {
  const frames = sharp(input, { animated: true, failOn: "error" });
  if (resize) frames.resize({ ...resize, ...settings.gif.resize });
  return frames.gif(settings.gif.encode);
}

// A known cache decision (CI or watch) takes precedence over timestamps.
export async function variants(root, name, unchanged, cachedSettings) {
  const input = root + "/raw/" + name;
  // Read a single page here so height and the layout ratio describe one frame.
  const { width, height, pages, format } = await sharp(input).metadata();
  const gif = format === "gif";
  const ratio = Number((width / height).toFixed(3));

  if (unchanged) {
    const type = gif ? "gif" : "still";
    unchanged = isDeepStrictEqual(cachedSettings?.[type], settings[type]);
  }
  const modified = unchanged === undefined ? statSync(input).mtimeMs : null;
  let generated = 0;
  for (const size of sizes) {
    const output = root + "/" + size + "/" + name;
    const cached = statSync(output, { throwIfNoEntry: false });
    if (cached?.size && (unchanged ?? modified - cached.mtimeMs <= 1)) {
      if (!gif) continue;
      // Local caches from the old pipeline contain full-sized GIFs at every size.
      const meta = await sharp(output)
        .metadata()
        .catch(() => null);
      if (meta?.height === Math.min(height, size) && meta.pages === pages)
        continue;
    }
    mkdirSync(dirname(output), { recursive: true });
    const temp =
      dirname(output) + "/.tmp-" + process.pid + "-" + name.split("/").pop();
    try {
      if (gif) await gifCopy(input, { height: size }).toFile(temp);
      else
        await run(
          "gm",
          ["convert", input, settings.still.operation, "x" + size, temp],
          {
            env: { ...process.env, OMP_NUM_THREADS: "1" },
          },
        );
      renameSync(temp, output);
    } catch (error) {
      rmSync(temp, { force: true });
      throw error;
    }
    generated++;
  }
  return { ratio, generated };
}
