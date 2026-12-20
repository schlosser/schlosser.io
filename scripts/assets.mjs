import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
  existsSync,
  symlinkSync,
  renameSync,
} from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { styles } from "./styles.mjs";
const run = promisify(execFile);
const root = "_img/res";
const dimensions = {};
const queue = readdirSync(root + "/raw", { recursive: true })
  .filter((name) => /\.(jpe?g|gif|png)$/i.test(name))
  .sort();
async function worker() {
  while (queue.length) {
    const name = queue.pop();
    const input = root + "/raw/" + name;
    const { width, height } = await sharp(input).metadata();
    dimensions[name] = Number((width / height).toFixed(3));
    for (const size of [20, 400, 800, 1600]) {
      const output = root + "/" + size + "/" + name;
      const cached = statSync(output, { throwIfNoEntry: false });
      if (cached?.size && statSync(input).mtimeMs - cached.mtimeMs <= 1)
        continue;
      mkdirSync(dirname(output), { recursive: true });
      const temp = dirname(output) + "/.tmp-" + name.split("/").pop();
      // The original pipeline converted GIFs without resizing their frames.
      const resize = /\.gif$/i.test(name) ? [] : ["-resize", "x" + size];
      await run("gm", ["convert", input, ...resize, temp], {
        env: { ...process.env, OMP_NUM_THREADS: "1" },
      });
      renameSync(temp, output);
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
mkdirSync("src/generated", { recursive: true });
writeFileSync(
  "src/generated/ratios.json",
  JSON.stringify(dimensions, Object.keys(dimensions).sort()),
);
if (!existsSync("public/img")) symlinkSync("../_img", "public/img", "dir");
await styles();
