import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdirSync, statSync, renameSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
const run = promisify(execFile);
export const sizes = [20, 400, 800, 1600];

export async function variants(root, name, ci = false, unchanged = false) {
  const input = root + "/raw/" + name;
  const { width, height } = await sharp(input).metadata();
  const ratio = Number((width / height).toFixed(3));

  const modified = ci ? null : statSync(input).mtimeMs;
  let generated = 0;
  for (const size of sizes) {
    const output = root + "/" + size + "/" + name;
    const cached = statSync(output, { throwIfNoEntry: false });
    if (cached?.size && (ci ? unchanged : modified - cached.mtimeMs <= 1))
      continue;
    mkdirSync(dirname(output), { recursive: true });
    const temp = dirname(output) + "/.tmp-" + name.split("/").pop();
    // The original pipeline converted GIFs without resizing their frames.
    const resize = /\.gif$/i.test(name) ? [] : ["-resize", "x" + size];
    await run("gm", ["convert", input, ...resize, temp], {
      env: { ...process.env, OMP_NUM_THREADS: "1" },
    });
    renameSync(temp, output);
    generated++;
  }
  return { ratio, generated };
}
