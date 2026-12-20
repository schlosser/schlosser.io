import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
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
const sizes = [20, 400, 800, 1600];
const dimensions = {};
const queue = readdirSync(root + "/raw", { recursive: true })
  .filter((name) => /\.(jpe?g|gif|png)$/i.test(name))
  .sort();

// CI restores variants from a different checkout, so compare Git blob IDs
// instead of timestamps. The manifest stays outside the published image tree.
function originals(path) {
  const files = new Map();
  for (const entry of readFileSync(path, "utf8").split("\0")) {
    // git ls-tree -rz separates mode, type and blob ID from the raw path with a tab.
    const tab = entry.indexOf("\t");
    if (tab > 0) files.set(entry.slice(tab + 1), entry.slice(0, tab));
  }
  return files;
}
const manifest = ".photo-manifest";
const current = process.env.PHOTO_ORIGINALS
  ? originals(process.env.PHOTO_ORIGINALS)
  : null;
const previous =
  current && existsSync(manifest) ? originals(manifest) : new Map();
if (current) {
  // A fallback cache can contain photos that were deleted or renamed.
  for (const size of sizes) {
    const directory = root + "/" + size;
    if (!existsSync(directory)) continue;
    for (const name of readdirSync(directory, { recursive: true })) {
      const path = directory + "/" + name;
      if (!current.has(name) && statSync(path).isFile()) rmSync(path);
    }
  }
}
const total = queue.length;
let rebuilt = 0;
let generated = 0;
if (current)
  console.log(
    `Checking ${total} images against ${previous.size} cached originals.`,
  );
async function worker() {
  while (queue.length) {
    const name = queue.pop();
    const input = root + "/raw/" + name;
    const { width, height } = await sharp(input).metadata();
    dimensions[name] = Number((width / height).toFixed(3));
    const unchanged =
      current && current.has(name) && current.get(name) === previous.get(name);
    const modified = current ? null : statSync(input).mtimeMs;
    let resized = false;
    for (const size of sizes) {
      const output = root + "/" + size + "/" + name;
      const cached = statSync(output, { throwIfNoEntry: false });
      if (
        cached?.size &&
        (current ? unchanged : modified - cached.mtimeMs <= 1)
      )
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
      resized = true;
    }
    if (resized) rebuilt++;
    if (current && resized && rebuilt % 200 === 0)
      console.log(`Rebuilt ${rebuilt} images so far.`);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
if (current) copyFileSync(process.env.PHOTO_ORIGINALS, manifest);
console.log(
  `Images: ${total - rebuilt} reused, ${rebuilt} rebuilt, ${generated} variant${generated === 1 ? "" : "s"} generated.`,
);
mkdirSync("src/generated", { recursive: true });
writeFileSync(
  "src/generated/ratios.json",
  JSON.stringify(dimensions, Object.keys(dimensions).sort()),
);
if (!existsSync("public/img")) symlinkSync("../_img", "public/img", "dir");
await styles();
