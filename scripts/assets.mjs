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
const active = new Set();
const started = Date.now();
let completed = 0;
let rebuilt = 0;
let generated = 0;
if (current)
  console.log(
    `Checking ${total} images against ${previous.size} cached originals.`,
  );

function clearProgress() {
  if (!process.stdout.isTTY) return;
  process.stdout.cursorTo(0);
  process.stdout.clearLine(0);
}

function progress() {
  // The oldest active image stays visible if a conversion takes a long time.
  const name = active.values().next().value;
  const seconds = Math.floor((Date.now() - started) / 1000);
  const status = `Images: ${completed}/${total} · ${rebuilt} rebuilt · ${seconds}s · `;
  if (!process.stdout.isTTY) return console.log(status + name);

  clearProgress();
  const width = process.stdout.columns - 1;
  const label =
    status.length + name.length > width ? name.split("/").pop() : name;
  process.stdout.write((status + label).slice(0, width));
}

async function worker() {
  while (queue.length) {
    const name = queue.pop();
    active.add(name);
    const unchanged =
      current && current.has(name) && current.get(name) === previous.get(name);
    const result = await variants(root, name, !!current, unchanged);
    active.delete(name);
    completed++;
    dimensions[name] = result.ratio;
    generated += result.generated;
    if (result.generated) rebuilt++;
  }
}

const workers = Array.from({ length: 4 }, worker);
if (total) progress();
const timer = setInterval(progress, process.stdout.isTTY ? 500 : 5000);
try {
  await Promise.all(workers);
} finally {
  clearInterval(timer);
  clearProgress();
}
if (current) copyFileSync(process.env.PHOTO_ORIGINALS, manifest);
console.log(
  `Images: ${completed}/${total} done, ${total - rebuilt} reused, ${rebuilt} rebuilt, ${generated} variant${generated === 1 ? "" : "s"} generated.`,
);
mkdirSync("src/generated", { recursive: true });
writeFileSync(
  "src/generated/ratios.json",
  JSON.stringify(dimensions, Object.keys(dimensions).sort()),
);
if (!existsSync("public/img")) symlinkSync("../_img", "public/img", "dir");
if (!process.argv.includes("--images-only")) {
  const { styles } = await import("./styles.mjs");
  await styles();
}
