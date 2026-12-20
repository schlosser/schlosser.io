import { load } from "cheerio";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const [before, after = "dist", output] = process.argv.slice(2);
const page = (dir, url) => load(readFileSync(dir + url + "index.html", "utf8"));
const original = page(before, "/lists/travel-photos/");
const script = original("script")
  .toArray()
  .map((el) => original(el).text())
  .find((s) => s.includes("TRAVEL_PHOTOS ="));
const files = JSON.parse(script.match(/TRAVEL_PHOTOS = (.*?);/s)[1]);
const roots = JSON.parse(script.match(/TRAVEL_PAGES = (\{.*?\})/s)[1]);
const shuffle = page(after, "/lists/travel-photos/");
const index = JSON.parse(shuffle("#photos").text());
assert.equal(shuffle(".figure-placeholder").length, 16);
const destinations = new Map(index);
assert.equal(index.length, destinations.size);
function inventory(dir) {
  const map = new Map();
  const travel = page(dir, "/travel/");
  for (const a of travel(".boxes h3 a")) {
    const url = a.attribs.href;
    const $ = page(dir, url);
    // The first ID wins in a browser, including when a hero is repeated in the essay.
    const ids = new Map();
    for (const element of $("[id]")) {
      const { id } = element.attribs;
      if (!ids.has(id)) ids.set(id, element);
    }
    for (const figure of $(".full-bleed-hero figure,article figure")) {
      const { id, "data-raw": raw } = figure.attribs;
      if (!id) continue;
      assert.equal(ids.get(id).attribs["data-raw"], raw, url + "#" + id);
      const src = raw.slice("/img/res/raw/".length);
      if (!map.has(src)) map.set(src, new Set());
      map.get(src).add(url + "#" + id);
    }
  }
  return map;
}
const published = inventory(before);
const built = inventory(after);
assert.deepEqual(built, published);
assert.equal(destinations.size, built.size);
for (const [src, location] of destinations)
  assert(built.get(src)?.has(location), src + " -> " + location);
const repaired = [],
  excluded = [];
for (const [src, { hash, pageKey }] of Object.entries(files)) {
  const old = roots[pageKey] + "#" + hash;
  const next = destinations.get(src);
  if (published.get(src)?.has(old)) assert.equal(next, old);
  else if (next) {
    assert.equal(published.get(src).size, 1);
    repaired.push({ src, old, next });
  } else {
    assert(!published.has(src));
    excluded.push({ src, old });
  }
}
console.log(
  index.length,
  "verified destinations.",
  repaired.length,
  "repaired,",
  excluded.length,
  "excluded.",
);
if (output)
  writeFileSync(output, JSON.stringify({ repaired, excluded }, null, 2) + "\n");
