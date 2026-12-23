import { sizes, variants } from "./variants.mjs";
import settings from "./resize-settings.json" with { type: "json" };
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
  existsSync,
  symlinkSync,
} from "node:fs";

const root = "_img/res";
const ratios = "src/generated/ratios.json";
export const raw = root + "/raw";
export const isImage = (name) => /\.(jpe?g|gif|png)$/i.test(name);

// CI restores variants from a different checkout, so compare Git blob IDs
// instead of timestamps. The manifest stays outside the published image tree.
function originals(list) {
  const files = new Map();
  for (const entry of list.split("\0")) {
    // git ls-tree -rz separates mode, type and blob ID from the raw path with a tab.
    const tab = entry.indexOf("\t");
    if (tab > 0) files.set(entry.slice(tab + 1), entry.slice(0, tab));
  }
  return files;
}
const manifest = ".photo-manifest";

function readManifest() {
  const data = readFileSync(manifest, "utf8");
  if (data.startsWith("{")) {
    const cached = JSON.parse(data);
    return { files: new Map(cached.files), settings: cached.settings };
  }
  // Only the workflow's pinned pre-migration cache uses a bare git ls-tree
  // manifest. Keep these settings fixed at the values used by that build.
  return {
    files: originals(data),
    settings: {
      still: { version: 1, operation: "-resize" },
      gif: {
        version: 1,
        resize: { withoutEnlargement: true },
        encode: { keepDuplicateFrames: true, effort: 3 },
      },
    },
  };
}

export async function prepareImages({ changes, watching = false } = {}) {
  let dimensions = {};
  const queue = changes
    ? [...changes]
    : readdirSync(raw, { recursive: true }).filter(isImage).sort();
  const current =
    !watching && process.env.PHOTO_ORIGINALS
      ? originals(readFileSync(process.env.PHOTO_ORIGINALS, "utf8"))
      : null;
  const previous = current && existsSync(manifest) ? readManifest() : null;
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
  const removed = [];
  const failures = [];
  let rebuilt = 0;
  let generated = 0;
  if (current)
    console.log(
      `Checking ${total} images against ${previous?.files.size ?? 0} cached originals.`,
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
      try {
        if (changes && !existsSync(raw + "/" + name)) {
          for (const size of sizes)
            rmSync(root + "/" + size + "/" + name, { force: true });
          removed.push(name);
          continue;
        }
        // Watch events also catch replacements with an older modification time.
        let unchanged;
        if (changes) unchanged = false;
        if (current)
          unchanged =
            current.has(name) &&
            current.get(name) === previous?.files.get(name);
        const result = await variants(
          root,
          name,
          unchanged,
          previous?.settings,
        );
        dimensions[name] = result.ratio;
        generated += result.generated;
        if (result.generated) rebuilt++;
      } catch (error) {
        if (!watching) throw error;
        failures.push(name + ": " + error.message);
      } finally {
        active.delete(name);
        completed++;
      }
    }
  }

  const workers = Array.from({ length: 4 }, worker);
  if (active.size) progress();
  const timer = setInterval(progress, process.stdout.isTTY ? 500 : 5000);
  try {
    await Promise.all(workers);
  } finally {
    clearInterval(timer);
    clearProgress();
  }
  if (current)
    writeFileSync(manifest, JSON.stringify({ files: [...current], settings }));
  if (changes) {
    // Apply only this batch to the latest file. The travel editor can publish
    // its own dimensions while a resize is in flight.
    const latest = JSON.parse(readFileSync(ratios, "utf8"));
    for (const name of removed) delete latest[name];
    dimensions = { ...latest, ...dimensions };
  }
  mkdirSync("src/generated", { recursive: true });
  const temp = ratios + "." + process.pid + ".tmp";
  writeFileSync(
    temp,
    JSON.stringify(dimensions, Object.keys(dimensions).sort()),
  );
  renameSync(temp, ratios);
  if (!existsSync("public/img")) symlinkSync("../_img", "public/img", "dir");
  for (const failure of failures) console.error("Images: " + failure);
  const reused = total - rebuilt - removed.length - failures.length;
  console.log(
    `Images: ${completed}/${total} done, ${reused} reused, ${rebuilt} rebuilt, ${generated} variant${generated === 1 ? "" : "s"} generated.` +
      (removed.length ? ` ${removed.length} removed.` : "") +
      (failures.length ? ` ${failures.length} failed.` : ""),
  );
}

if (import.meta.main) {
  await prepareImages();
  if (!process.argv.includes("--images-only")) {
    const { styles } = await import("./styles.mjs");
    await styles();
  }
}
