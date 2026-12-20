import { slug } from "github-slugger";
import { load } from "cheerio";
import { readFileSync, readdirSync } from "node:fs";
import { isDeepStrictEqual as equal } from "node:util";
import assert from "node:assert/strict";

const [before, after = "dist"] = process.argv.slice(2);
const read = (dir, file) => readFileSync(dir + "/" + file, "utf8");
const routes = (dir) =>
  readdirSync(dir, { recursive: true })
    .filter((p) => p.endsWith(".html"))
    .sort();
const files = routes(before);
assert.deepEqual(files, routes(after));
assert.deepEqual(
  JSON.parse(read(before, "redirects.json")),
  JSON.parse(read(after, "redirects.json")),
);
const collapse = (s) => s.replace(/[ \t\r\n]+/g, " ").trim();
function snapshot(html, addTravelLinks = false) {
  const $ = load(html);
  if (addTravelLinks) {
    // Expect the old city ID to move to its heading, and new headings to
    // gain unique permalinks. All other IDs still have to match exactly.
    const used = new Set(
      $("[id]")
        .toArray()
        .map((e) => e.attribs.id),
    );
    for (const heading of $("article h2:not([id])")) {
      const base = slug($(heading).text().trim());
      const section = $(heading).parent("section");
      if (section.attr("id") === base) {
        section.removeAttr("id");
        used.delete(base);
      }
      let id = base;
      for (let i = 1; used.has(id); i++) id = base + "-" + i;
      used.add(id);
      $(heading).attr("id", id);
    }
  }
  $("script#photos").remove();
  $("script")
    .filter((i, e) => $(e).text().includes("TRAVEL_PHOTOS ="))
    .remove();
  const elements = [],
    texts = [],
    literal = [],
    labels = [],
    links = [],
    images = [],
    meta = [],
    ids = [],
    scripts = [];
  function walk(e, depth) {
    if (e.type === "text") {
      if (collapse(e.data)) texts.push(collapse(e.data));
      return;
    }
    if (!e.name) return;
    const attrs = { ...e.attribs };
    delete attrs['"']; // Jekyll emitted a dangling quote on target-less image links
    if (attrs.class != null) attrs.class = collapse(attrs.class);
    if (attrs.style)
      attrs.style = attrs.style.replace(
        /padding-bottom: ([\d.]+)%/,
        (_, n) => "padding-bottom: " + Number(n).toFixed(9) + "%",
      );
    if (attrs.href?.startsWith("/css/style.min.css?"))
      attrs.href = attrs.href.split("?")[0];
    if (e.name === "script") {
      // The old callback always threw after initialization: the site never loaded FontFaceObserver.
      const code = collapse($(e).text()).replace(
        " var md = new FontFaceObserver('MD System'); md.load().then(function() { console.log('fonts have loaded yay'); textBalancer.balanceText(); });",
        "",
      );
      scripts.push([attrs, code]);
      return;
    }
    elements.push([depth, e.name, attrs]);
    if (e.name === "meta" || e.name === "title" || e.name === "link")
      meta.push([attrs, $(e).text()]);
    if (attrs.id) ids.push(attrs.id);
    if (e.name === "a") links.push([attrs, collapse($(e).text())]);
    if (/^(img|figure|video|source|iframe|audio|embed)$/.test(e.name))
      images.push([attrs, $(e).parent().attr("class")?.trim()]);
    if (/^(h[1-6]|figcaption|p|li|blockquote)$/.test(e.name))
      labels.push([e.name, collapse($(e).text())]);
    if (/^(code|pre|textarea)$/.test(e.name)) literal.push($(e).text());
    e.children.forEach((child) => walk(child, depth + 1));
  }
  walk($("html")[0], 0);
  return {
    elements,
    texts,
    literal,
    labels,
    links,
    images,
    meta,
    ids,
    scripts,
  };
}
let failures = 0;
function compare(file, a, b) {
  for (const key of Object.keys(a)) {
    const x = a[key],
      y = b[key];
    if (equal(x, y)) continue;
    failures++;
    let i = 0;
    while (i < x.length && equal(x[i], y[i])) i++;
    const line = (s) => JSON.stringify(s)?.slice(0, 190);
    console.error(file, key, i, x.length, y.length, line(x[i]), line(y[i]));
  }
}
for (const file of files)
  compare(
    file,
    snapshot(read(before, file), /^travel\/[^/]+\/index.html$/.test(file)),
    snapshot(read(after, file)),
  );
function feed(dir) {
  const $ = load(read(dir, "rss.xml"), { xml: true });
  if (dir === before) {
    // The migrated posts use their original page descriptions as plain-text
    // RSS summaries. Check those independently of the Astro excerpt helper.
    for (const item of $("item")) {
      const path = $(item).children("link").text().slice(1);
      const page = load(read(before, path + "index.html"));
      const summary = page('meta[name="description"]').attr("content");
      assert(summary, "Missing original page description for " + path);
      $(item).children("description").text(summary);
    }
  }
  return {
    feed: $("*")
      .toArray()
      .map((e) => [
        e.name,
        e.attribs,
        e.children.some((c) => c.name) ? "" : $(e).text(),
      ]),
  };
}
compare("rss.xml", feed(before), feed(after));
console.log(
  files.length,
  "HTML routes, RSS (with plain-text summaries) and redirects.",
  failures,
  "differences",
);
if (failures) process.exitCode = 1;
