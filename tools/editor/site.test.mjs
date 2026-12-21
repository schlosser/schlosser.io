import test from "node:test";
import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { workspace } from "./store.mjs";
import { digest, upload, publish } from "./images.mjs";
import { sizes } from "../../scripts/variants.mjs";

const slug = "test-trip";
const site = "src/content/travel/" + slug + ".mdx";
const root = "travel/" + slug;
const ratios = "src/generated/ratios.json";
const photo = (name, size = "raw") =>
  "_img/res/" + size + "/" + root + "/" + name + ".jpg";
const source = () => readFileSync(site, "utf8");

// Each test runs the real publish path, including GraphicsMagick, in a
// disposable checkout and a separate private folder. No repo posts are used.
async function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), "travel-editor-"));
  const cwd = process.cwd();
  t.after(() => {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  });
  mkdirSync(join(dir, "work"));
  process.chdir(join(dir, "work"));
  mkdirSync(dirname(site), { recursive: true });
  mkdirSync(dirname(ratios), { recursive: true });
  writeFileSync(ratios, "{}");
  const store = workspace(join(dir, "drafts"));
  const draft = await store.open({});
  const { id } = draft;
  const identity = async () => ({
    id,
    revision: (await store.load(id)).revision,
  });
  draft.tray.groups = ["Seville"];
  async function add(name, background) {
    const image = await sharp({
      create: { width: 90, height: 60, channels: 3, background },
    })
      .withExif({ IFD0: { Artist: "Private" } })
      .jpeg()
      .toBuffer();
    const item = {
      id: crypto.randomUUID(),
      name,
      original: name + ".jpg",
      group: "Seville",
      ...(await upload(store.dir(id), image)),
    };
    draft.tray.items.push(item);
    return item;
  }
  const cover = await add("cover", "red");
  const next = await add("second", "blue");
  draft.tray.selected = [next.id];
  draft.slug = slug;
  Object.assign(draft.meta, {
    title: "City trip",
    description: "First day.",
    imageRoot: root,
    date: "2025-05-17",
    start_date: "2025-05-13",
    end_date: "2025-05-16",
    cities: ["Seville"],
    featured_image: "@" + cover.id,
    hero_image: "@" + cover.id,
  });
  await store.save(draft);
  const reopen = () => store.open({ id });
  const original = store.dir(id) + "/" + next.hash;
  return { id, store, identity, reopen, next, original };
}

test("applying again keeps existing filenames, tray selection and unreferenced uploads private", async (t) => {
  const { id, store, identity, next } = await setup(t);
  await store.apply(await identity());
  const cover = readFileSync(photo("cover"));
  const first = source();
  const draft = await store.open({ slug });
  assert.equal(draft.id, id);
  assert.equal(draft.meta.featured_image, root + "/cover.jpg");
  assert.deepEqual(draft.tray.selected, [next.id]);
  draft.meta.description = "Second day.";
  await store.save(draft);
  const input = await identity();
  const review = await store.review(input);
  assert.deepEqual(review.errors, []);
  assert.deepEqual(review.files, []);
  await store.apply(input);
  assert.equal(source(), first.replace("First day.", "Second day."));
  assert.deepEqual(readFileSync(photo("cover")), cover);
  assert.ok(!existsSync(photo("second")));
  await assert.rejects(store.apply(input), /changed elsewhere/);
});

test("a pre-existing draft merges site edits and cleans an exact copy only after confirmation", async (t) => {
  const { id, store, identity, reopen, next, original } = await setup(t);
  await store.apply(await identity());
  // Exercise drafts created before immutable merge bases were introduced.
  rmSync(join(store.dir(id), "site-" + digest(source()) + ".mdx"));
  const draft = await reopen();
  const publicFile = photo("second");
  const raw = readFileSync(original);
  writeFileSync(publicFile, raw);
  const external = source().replace(
    "hero_image: " + root + "/cover.jpg",
    "hero_image: " + root + "/second.jpg",
  );
  writeFileSync(site, external);
  draft.meta.featured_image = "@" + next.id;
  draft.meta.description = "Private changes.";
  await store.save(draft);
  const input = await identity();
  const { siteChange, errors } = await store.review(input);
  assert.equal(siteChange, digest(external));
  assert.deepEqual(errors, ["This post has newer edits on the site."]);
  await assert.rejects(store.apply(input), /newer edits/);
  await store.sync({ ...input, siteRevision: siteChange });
  assert.equal(source(), external);
  const merged = await reopen();
  assert.equal(merged.meta.description, "Private changes.");
  assert.equal(merged.meta.hero_image, "@" + next.id);
  assert.equal(merged.meta.featured_image, "@" + next.id);
  assert.deepEqual(merged.tray.groups, ["Seville"]);
  assert.deepEqual(merged.tray.selected, [next.id]);
  const { files } = await store.review(merged);
  assert.deepEqual(
    files.map((f) => f.action),
    ["strip"],
  );
  await assert.rejects(store.apply(merged), /before removing metadata/);
  assert.deepEqual(readFileSync(publicFile), raw);
  await store.apply({
    ...merged,
    strip: { [files[0].src]: files[0].checksum },
  });
  assert.deepEqual(readFileSync(original), raw);
  for (const size of ["raw", ...sizes])
    assert.equal(
      (await sharp(photo("second", size)).metadata()).exif,
      undefined,
    );
  assert.equal(JSON.parse(readFileSync(ratios))[root + "/second.jpg"], 1.5);
  assert.deepEqual((await store.review(await identity())).files, []);
});

test("overlapping and stale site edits never replace the working copy implicitly", async (t) => {
  const { store, identity, reopen } = await setup(t);
  await store.apply(await identity());
  const draft = await reopen();
  draft.meta.title = "Draft title";
  await store.save(draft);
  const input = await identity();
  const external = source().replace("City trip", "Site title");
  writeFileSync(site, external);
  const request = { ...input, siteRevision: digest(external) };
  const { conflict } = await store.sync(request);
  assert.match(
    conflict,
    /<<<<<<< Draft[\s\S]+Draft title[\s\S]+Site title[\s\S]+>>>>>>> Site/,
  );
  assert.deepEqual(await identity(), input);
  writeFileSync(site, external + "\n");
  await assert.rejects(
    store.sync({ ...request, choice: "draft" }),
    /changed again/,
  );
  assert.equal((await reopen()).meta.title, "Draft title");
  await store.sync({
    ...input,
    siteRevision: digest(source()),
    choice: "site",
  });
  assert.equal((await reopen()).meta.title, "Site title");
  assert.equal(source(), external + "\n");
});

test("an unrelated file cannot be claimed by name and a matching published copy can be reused", async (t) => {
  const { store, identity, reopen, next, original } = await setup(t);
  await store.apply(await identity());
  const draft = await reopen();
  draft.meta.featured_image = "@" + next.id;
  await publish(original, photo("second"));
  const clean = readFileSync(photo("second"));
  await store.save(draft);
  const input = await identity();
  await assert.rejects(store.apply(input), /different photo/);
  writeFileSync(
    site,
    source().replace(
      "hero_image: " + root + "/cover.jpg",
      "hero_image: " + root + "/second.jpg",
    ),
  );
  await store.sync({ ...input, siteRevision: digest(source()) });
  const synced = await identity();
  writeFileSync(photo("second"), "unrelated");
  await assert.rejects(store.apply(synced), /different photo/);
  assert.equal(readFileSync(photo("second"), "utf8"), "unrelated");
  writeFileSync(photo("second"), clean);
  assert.deepEqual(
    (await store.review(synced)).files.map((f) => f.action),
    ["reuse"],
  );
  await store.apply(synced);
  assert.deepEqual(readFileSync(photo("second")), clean);
  assert.ok(existsSync(photo("second", 1600)));
});

test("failed installs roll back new files and preserve existing variants", async (t) => {
  const { store, identity } = await setup(t);
  const existing = photo("cover", 800);
  mkdirSync(dirname(existing), { recursive: true });
  writeFileSync(existing, "unrelated");
  await assert.rejects(store.apply(await identity()), /File already exists/);
  assert.equal(readFileSync(existing, "utf8"), "unrelated");
  assert.ok(!existsSync(photo("cover")));
  assert.ok(!existsSync(photo("cover", 20)));
  assert.ok(!existsSync(site));
  assert.equal(readFileSync(ratios, "utf8"), "{}");
});
