import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { test } from "node:test";
import sharp from "sharp";

test(
  "watch recovers from an incomplete image and tracks replacements, moves and deletions",
  { timeout: 20000 },
  async (t) => {
    const cwd = mkdtempSync(join(tmpdir(), "watch-"));
    const raw = join(cwd, "_img/res/raw");
    mkdirSync(raw, { recursive: true });
    mkdirSync(join(cwd, "public"));
    const child = spawn(
      process.execPath,
      [resolve("scripts/watch-images.mjs")],
      { cwd },
    );
    t.after(() => {
      child.kill();
      rmSync(cwd, { recursive: true, force: true });
    });
    const lines = createInterface({ input: child.stdout })[
      Symbol.asyncIterator
    ]();
    async function until(message) {
      for (;;) {
        const { done, value } = await lines.next();
        assert.ok(!done, "Watcher exited before " + message);
        if (value.includes(message)) return;
      }
    }
    const ratios = () =>
      JSON.parse(readFileSync(join(cwd, "src/generated/ratios.json")));
    const photo = (width) =>
      sharp({ create: { width, height: 2, channels: 3, background: "red" } })
        .png()
        .toBuffer();
    await until("watching");
    const path = join(raw, "trip/photo.png");
    mkdirSync(join(raw, "trip"));
    writeFileSync(path, "incomplete");
    await until("1 failed");
    writeFileSync(path, await photo(4));
    await until("4 variants generated");
    assert.deepEqual(ratios(), { "trip/photo.png": 2 });

    writeFileSync(path, await photo(1));
    utimesSync(path, 1, 1);
    await until("4 variants generated");
    assert.deepEqual(ratios(), { "trip/photo.png": 0.5 });
    const small = join(cwd, "_img/res/20/trip/photo.png");
    assert.equal((await sharp(small).metadata()).width, 10);

    const moved = join(raw, "moved.PNG");
    renameSync(path, moved);
    await until("4 variants generated");
    assert.deepEqual(ratios(), { "moved.PNG": 0.5 });
    assert.ok(!existsSync(small));
    rmSync(moved);
    await until("1 removed");
    assert.deepEqual(ratios(), {});
    for (const size of [20, 400, 800, 1600])
      assert.ok(!existsSync(join(cwd, "_img/res", String(size), "moved.PNG")));
  },
);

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

function ciImages(t) {
  const cwd = mkdtempSync(join(tmpdir(), "photos-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const path = (name) => join(cwd, "_img/res", name);
  mkdirSync(path("raw"), { recursive: true });
  mkdirSync(join(cwd, "public"));
  const originals = join(cwd, "originals");
  const git = (...args) => execFileSync("git", args, { cwd });
  git("init", "-q");
  function run() {
    // Use the same NUL-separated paths and Git blob IDs as the workflow.
    git("add", "_img/res/raw");
    const tree = git("write-tree").toString().trim();
    writeFileSync(originals, git("ls-tree", "-rz", tree + ":_img/res/raw"));
    return execFileSync(
      process.execPath,
      [resolve("scripts/assets.mjs"), "--images-only"],
      {
        cwd,
        env: { ...process.env, PHOTO_ORIGINALS: originals },
        encoding: "utf8",
      },
    );
  }
  return { path, run, originals, manifest: join(cwd, ".photo-manifest") };
}

test("CI reuses only matching images and drops deleted variants", async (t) => {
  const { path, run } = ciImages(t);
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

test("CI upgrades the old manifest and invalidates GIFs and stills independently", async (t) => {
  const { path, run, originals, manifest } = ciImages(t);
  const image = sharp({
    create: { width: 30, height: 40, channels: 3, background: "red" },
  });
  await image.clone().gif().toFile(path("raw/scene.GIF"));
  await image.png().toFile(path("raw/photo.png"));
  assert.match(run(), /0 reused, 2 rebuilt, 8 variants generated/);

  // The legacy settings are fixed, so a future format change may require
  // rebuilding during the migration. The next run must always be warm.
  writeFileSync(manifest, readFileSync(originals));
  assert.match(run(), /Checking 2 images against 2 cached originals/);
  assert.match(run(), /2 reused, 0 rebuilt/);
  const gif = path("20/scene.GIF");
  const still = path("20/photo.png");
  function changeCachedSettings(change) {
    const cache = JSON.parse(readFileSync(manifest));
    change(cache.settings);
    writeFileSync(manifest, JSON.stringify(cache));
    for (const file of [gif, still]) utimesSync(file, 1, 1);
    assert.match(run(), /1 reused, 1 rebuilt, 4 variants generated/);
  }

  changeCachedSettings((settings) => settings.gif.encode.effort++);
  assert.ok(statSync(gif).mtimeMs > 1000);
  assert.equal(statSync(still).mtimeMs, 1000);

  changeCachedSettings((settings) => settings.still.version++);
  assert.equal(statSync(gif).mtimeMs, 1000);
  assert.ok(statSync(still).mtimeMs > 1000);
  assert.match(run(), /2 reused, 0 rebuilt/);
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
