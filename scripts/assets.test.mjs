import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import sharp from "sharp";

test("image-only runs report progress and reuse sizes without building CSS", async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "images-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, "_img/res/raw"), { recursive: true });
  mkdirSync(join(cwd, "public"));
  await sharp({
    create: { width: 4, height: 2, channels: 3, background: "red" },
  })
    .png()
    .toFile(join(cwd, "_img/res/raw/photo.png"));

  const run = () =>
    execFileSync(
      process.execPath,
      [resolve("scripts/assets.mjs"), "--images-only"],
      {
        cwd,
        encoding: "utf8",
        env: { ...process.env, PHOTO_ORIGINALS: "" },
      },
    );
  const output = run();
  assert.match(output, /Images: 0\/1 .*photo\.png/);
  assert.match(output, /1\/1 done, 0 reused, 1 rebuilt, 4 variants generated/);
  assert.deepEqual(
    JSON.parse(readFileSync(join(cwd, "src/generated/ratios.json"))),
    {
      "photo.png": 2,
    },
  );
  assert.ok(existsSync(join(cwd, "public/img/res/800/photo.png")));
  assert.ok(!existsSync(join(cwd, "public/css")));
  assert.match(run(), /1\/1 done, 1 reused, 0 rebuilt, 0 variants generated/);
});

test("CI reuses only matching images and drops deleted variants", async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "photos-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const path = (name) => join(cwd, "_img/res", name);
  mkdirSync(path("raw"), { recursive: true });
  mkdirSync(join(cwd, "_scss"));
  mkdirSync(join(cwd, "public"));
  writeFileSync(join(cwd, "_scss/style.scss"), "");
  const originals = join(cwd, "originals");
  function run() {
    // Use the same NUL-separated paths and Git blob IDs as the workflow.
    const git = (...args) => execFileSync("git", args, { cwd });
    git("add", "_img/res/raw");
    const tree = git("write-tree").toString().trim();
    writeFileSync(originals, git("ls-tree", "-rz", tree + ":_img/res/raw"));
    return execFileSync(process.execPath, [resolve("scripts/assets.mjs")], {
      cwd,
      env: { ...process.env, PHOTO_ORIGINALS: originals },
      encoding: "utf8",
    });
  }
  execFileSync("git", ["init", "-q"], { cwd });
  const photo = (name, background) =>
    sharp({ create: { width: 2, height: 2, channels: 3, background } })
      .png()
      .toFile(path("raw/" + name));
  await photo("ishøj photo.png", "blue");
  await photo("changed.png", "red");
  await photo("removed.png", "green");
  assert.match(run(), /0 reused, 3 rebuilt, 12 variants generated/);

  const before = readFileSync(path("20/changed.png"));
  await photo("changed.png", "yellow");
  utimesSync(path("raw/changed.png"), 1, 1);
  utimesSync(path("raw/ishøj photo.png"), new Date(), new Date());
  rmSync(path("raw/removed.png"));
  assert.match(run(), /1 reused, 1 rebuilt, 4 variants generated/);
  assert.notDeepEqual(readFileSync(path("20/changed.png")), before);
  for (const size of [20, 400, 800, 1600]) {
    assert.ok(!existsSync(path(size + "/removed.png")));
  }

  rmSync(path("20/changed.png"));
  assert.match(run(), /1 reused, 1 rebuilt, 1 variant generated/);
  assert.ok(existsSync(path("20/changed.png")));
});

test("local caches upgrade unscaled GIFs once and reuse properly sized frames", async (t) => {
  const { variants, sizes } = await import("./variants.mjs");
  const root = mkdtempSync(join(tmpdir(), "gif-cache-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const image = await sharp({
    create: { width: 120, height: 80, channels: 3, background: "red" },
  })
    .gif()
    .toBuffer();
  const name = "scene.gif";
  for (const dir of ["raw", ...sizes]) {
    mkdirSync(join(root, String(dir)));
    writeFileSync(join(root, String(dir), name), image);
  }
  assert.deepEqual(await variants(root, name), { ratio: 1.5, generated: 1 });
  const small = await sharp(join(root, "20", name)).metadata();
  assert.equal(small.width, 30);
  assert.equal(small.height, 20);
  assert.equal((await variants(root, name)).generated, 0);
});
