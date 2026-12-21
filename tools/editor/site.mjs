import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  existsSync,
  readFileSync,
  copyFileSync,
  mkdirSync,
  renameSync,
  rmSync,
  constants,
  linkSync,
  lstatSync,
  realpathSync,
} from "node:fs";
import { mkdir, readFile, mkdtemp, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { check } from "./document.mjs";
import { atomic, digest, publicCopy, publish } from "./images.mjs";
import { sizes, variants } from "../../scripts/variants.mjs";

const run = promisify(execFile);

export function plain(path) {
  let part = resolve(path);
  while (!lstatSync(part, { throwIfNoEntry: false })) part = dirname(part);
  check(realpathSync(part) === part, "Symbolic links are not allowed");
}

// Use Git's three-way file merge on immutable revisions, without touching
// the index or passing editor text to a shell.
export async function mergeSources(draft, base, site) {
  const folder = await mkdtemp(join(tmpdir(), "travel-merge-"));
  try {
    const paths = [draft, base, site].map((text, i) => {
      const path = join(folder, String(i));
      atomic(path, text);
      return path;
    });
    const { stdout } = await run(
      "git",
      [
        "merge-file",
        "-p",
        "--diff3",
        "-L",
        "Draft",
        "-L",
        "Last applied",
        "-L",
        "Site",
        ...paths,
      ],
      { cwd: folder, maxBuffer: 16 * 1024 ** 2 },
    );
    return { source: stdout };
  } catch (error) {
    if (error.code > 0 && error.code <= 127 && error.stdout)
      return { conflict: error.stdout };
    throw error;
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

const publicPath = (size, src) => "_img/res/" + size + "/" + src;
export async function imagePlan(folder, item, src, onSite) {
  const target = publicPath("raw", src);
  plain(target);
  const plan = { src, id: item.id, action: "add" };
  if (!existsSync(target)) return plan;
  // An identical filename is never permission to replace a different photo.
  // Only reconcile copies already referenced by this same site article.
  if (!onSite()) return null;
  const checksum = digest(await readFile(target));
  if (checksum === item.hash) return { ...plan, action: "strip", checksum };
  const clean = await publicCopy(folder + "/" + item.hash, src).toBuffer();
  if (checksum === digest(clean)) return { ...plan, action: "reuse", checksum };
  return null;
}

// Prepare the full set privately. Recheck paths and bytes after resizing so
// a concurrent change cannot turn a new file into an accidental overwrite.
export async function prepareImages(temp, folder, files, privateImages) {
  const queue = [...files];
  const dimensions = {};
  async function worker() {
    while (queue.length) {
      const { src } = queue.shift();
      const staged = temp + "/raw/" + src;
      await mkdir(dirname(staged), { recursive: true });
      await publish(folder + "/" + privateImages[src], staged);
      dimensions[src] = (await variants(temp, src)).ratio;
    }
  }
  const results = await Promise.allSettled(Array.from({ length: 3 }, worker));
  const failure = results.find((r) => r.status === "rejected");
  if (failure) throw failure.reason;
  return dimensions;
}

// A failed write restores only files installed by this operation. Backups,
// including the old MDX, stay outside the served tree.
export function installation(temp) {
  const changes = [];
  function install(target, source, replace) {
    plain(target);
    const existing = existsSync(target);
    check(replace || !existing, "File already exists: " + target, 409);
    mkdirSync(dirname(target), { recursive: true });
    const backup = existing && join(temp, "backup-" + changes.length);
    if (backup) copyFileSync(target, backup, constants.COPYFILE_EXCL);
    // Astro may react to a new path immediately. Expose only complete
    // files, and create a new path exclusively even across filesystems.
    const next = target + "." + crypto.randomUUID();
    copyFileSync(source, next, constants.COPYFILE_EXCL);
    try {
      if (backup) renameSync(next, target);
      else linkSync(next, target);
    } finally {
      rmSync(next, { force: true });
    }
    changes.push({ target, backup, inode: lstatSync(target).ino });
  }
  return {
    images(files) {
      for (const { src, action, checksum } of files) {
        if (checksum) {
          const raw = publicPath("raw", src);
          plain(raw);
          check(
            existsSync(raw) && digest(readFileSync(raw)) === checksum,
            "Photo changed during Apply. Review again.",
            409,
          );
        }
        for (const size of ["raw", ...sizes]) {
          const target = publicPath(size, src);
          plain(target);
          if (action === "reuse" && existsSync(target)) continue;
          install(target, temp + "/" + size + "/" + src, action === "strip");
        }
      }
    },
    text(target, value, replace = true) {
      const staged = join(temp, "text-" + changes.length);
      atomic(staged, value);
      install(target, staged, replace);
    },
    rollback() {
      for (const { target, backup, inode } of changes.reverse()) {
        if (lstatSync(target, { throwIfNoEntry: false })?.ino !== inode)
          continue;
        if (backup) atomic(target, readFileSync(backup));
        else rmSync(target);
      }
    },
  };
}
