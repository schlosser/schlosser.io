import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  rmSync,
  readFileSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { workspace } from "./store.mjs";
import { upload, suggest, publish } from "./images.mjs";
import { propose, reviewItems } from "./names.mjs";

function temp(t) {
  const path = mkdtempSync(join(tmpdir(), "travel-"));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}

test("concurrent writers conflict, recovery survives restart, external edits are protected", async (t) => {
  const path = temp(t);
  const pending = new Map();
  const store = workspace(path, pending);
  const draft = await store.open({ slug: "france-spain-summer-2016" });
  const original = (await store.load(draft.id)).source;
  draft.meta.title = "Palaces: a tour";
  const [a, b, reloaded] = await Promise.allSettled([
    store.save(draft),
    store.save(draft),
    // Vite can reload the editor while the first save is still in flight.
    workspace(path, pending).save(draft),
  ]);
  assert.equal(a.status, "fulfilled");
  assert.equal(b.reason.status, 409);
  assert.equal(reloaded.reason.status, 409);
  assert.equal(
    (await store.load(draft.id)).source,
    original.replace(
      "title: France and Spain, Summer 2016",
      'title: "Palaces: a tour"',
    ),
  );
  const restarted = workspace(path);
  const restored = await restarted.recover({ ...draft, ...a.value });
  assert.equal((await restarted.load(draft.id)).source, original);
  const mdx = join(path, draft.id, restored.base, "draft.mdx");
  writeFileSync(mdx, original + "\nOther edit\n");
  await assert.rejects(restarted.save(restored), /changed elsewhere/);
  assert.match(readFileSync(mdx, "utf8"), /Other edit/);
});
test("never writes a traversal, published rename, stale source, or missing photo", async (t) => {
  const store = workspace(temp(t));
  await assert.rejects(store.open({ slug: "../other" }));
  await assert.rejects(store.open({ id: "../travel" }));
  const published = await store.open({ slug: "japan-fall-2018" });
  await assert.rejects(
    store.save({ ...published, slug: "elsewhere" }),
    /Published slugs/,
  );
  const d = await store.open({});
  d.meta.imageRoot = "travel/../../escape";
  await assert.rejects(store.save(d), /folder/);
  d.meta.imageRoot = "travel/new";
  d.slug = "japan-fall-2018";
  d.meta.featured_image = "travel/new/missing.jpg";
  const result = await store.save(d);
  const input = { id: d.id, revision: result.revision };
  const review = await store.review(input);
  assert.match(review.errors.join(" "), /slug is taken/);
  assert.match(review.errors.join(" "), /Missing photo/);
  await assert.rejects(store.apply(input));
  assert.equal(existsSync("_img/res/raw/travel/new/missing.jpg"), false);
});
test("private original, deduplication, metadata-free copies and opt-in provider contract", async (t) => {
  const pending = [
    { id: "a", name: "original" },
    { id: "b" },
    { id: "duplicate" },
  ];
  const edits = new Map(pending.map((item) => [item.id, {}]));
  edits.set("a", { name: "custom", locked: true });
  assert.equal(reviewItems(pending, edits)[1].hash, undefined);
  const completed = [
    { ...pending[1], hash: "uploaded" },
    { ...pending[0], hash: "other" },
    { id: "outside-selection" },
  ];
  assert.deepEqual(reviewItems(completed, edits), [
    { id: "b", hash: "uploaded" },
    { id: "a", name: "custom", hash: "other", locked: true },
  ]);
  const dir = temp(t);
  const image = await sharp({
    create: { width: 900, height: 500, channels: 3, background: "gold" },
  })
    .withExif({
      IFD0: { Artist: "PrivateTravelFixture" },
      IFD2: { DateTimeOriginal: "2023:06:01 09:30:00" },
    })
    .jpeg()
    .toBuffer();
  await assert.rejects(upload(dir, Buffer.from("<svg/>")), /JPEG/);
  const first = await upload(dir, image);
  assert.ok(first.captured);
  assert.deepEqual(await upload(dir, image), first);
  const file = dir + "/" + first.hash;
  assert.deepEqual(readFileSync(file), image);
  await publish(file, dir + "/copy.jpg");
  assert.equal((await sharp(dir + "/copy.jpg").metadata()).exif, undefined);
  await assert.rejects(suggest(dir, first.hash, ""), /GEMINI_API_KEY/);
  await assert.rejects(
    suggest(dir, first.hash, "fixture", async () => ({ ok: false })),
    /unavailable/,
  );
  let calls = 0;
  const provider = async (url, options) => {
    calls++;
    assert.match(url, /generativelanguage.googleapis.com/);
    assert.equal(options.headers["x-goog-api-key"], "fixture");
    const parts = JSON.parse(options.body).contents[0].parts;
    assert.equal(parts.length, 2);
    const metadata = await sharp(
      Buffer.from(parts[1].inlineData.data, "base64"),
    ).metadata();
    assert.equal(metadata.exif, undefined);
    assert.equal(metadata.width, 384);
    return {
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: "Star tiles" }] } }],
      }),
    };
  };
  for (let i = 0; i < 2; i++)
    assert.equal(
      await suggest(dir, first.hash, "fixture", provider),
      "star-tiles",
    );
  assert.equal(calls, 1);
  const taken = new Set();
  assert.equal(
    propose("Sevílle", "Seville Seville Star tiles", taken),
    "seville-star-tiles",
  );
  assert.equal(propose("Seville", "star tiles", taken), "seville-star-tiles-2");
  assert.equal(propose("Córdoba", "star tiles", taken), "cordoba-star-tiles");
});

test("existing photos stay in their published folders across tray edits", async (t) => {
  const store = workspace(temp(t));
  const draft = await store.open({ slug: "japan-fall-2018" });
  const item = draft.tray.items[0];
  assert.ok(draft.tray.items.length >= 156);
  assert.ok(item.publicPath.startsWith("travel/japan-18/"));
  draft.tray.groups.push("Tokyo");
  item.group = "Tokyo";
  const result = await store.save(draft);
  assert.equal(
    (await store.load(draft.id)).source,
    readFileSync("src/content/travel/japan-fall-2018.mdx", "utf8"),
  );
  item.publicPath = "travel/elsewhere.jpg";
  await assert.rejects(
    store.save({ ...draft, revision: result.revision }),
    /published path/,
  );
});
test("deleting a draft needs confirmation and its current revision, and leaves the article alone", async (t) => {
  const store = workspace(temp(t));
  const draft = await store.open({ slug: "alaska-summer-2021" });
  const source = readFileSync("src/content/travel/alaska-summer-2021.mdx");
  const item = (await store.list())[0];
  await assert.rejects(store.remove(item), /Confirm/);
  const saved = await store.save(draft);
  await assert.rejects(
    store.remove({ ...item, confirm: true }),
    /changed elsewhere/,
  );
  await store.remove({ id: draft.id, revision: saved.revision, confirm: true });
  assert.deepEqual(await store.list(), []);
  assert.equal(existsSync(store.dir(draft.id)), false);
  assert.deepEqual(
    readFileSync("src/content/travel/alaska-summer-2021.mdx"),
    source,
  );
});
