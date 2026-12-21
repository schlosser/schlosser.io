import { sizes, variants } from "./variants.mjs";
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
} from "node:fs";
import { styles } from "./styles.mjs";
const root = "_img/res";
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
    const unchanged =
      current && current.has(name) && current.get(name) === previous.get(name);
    const result = await variants(root, name, !!current, unchanged);
    dimensions[name] = result.ratio;
    generated += result.generated;
    if (result.generated) rebuilt++;
    if (current && result.generated && rebuilt % 200 === 0)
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
