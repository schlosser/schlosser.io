import { load } from "cheerio";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { stringify } from "yaml";
import { travel } from "./travel.mjs";

const read = (path) => readFileSync(path, "utf8");
const docs = JSON.parse(read(process.argv[2]));
const site = process.argv[3];
const old = JSON.parse(read(process.argv[4]));
const anchors = Object.fromEntries(
  Object.entries(old).map(([src, { hash }]) => [src, hash]),
);
const excerpts = {};
const tables = {
  websites: "websites",
  podcasts: "podcasts",
  museums: "museums",
  "must-use-alfred-workflows": "workflows",
  "travel-photos": "shuffle",
};

for (const { url, body, data, date, excerpt } of docs) {
  assert(!body.includes("{%"), "Unprocessed Liquid in " + url);
  const [, category, slug] = url.split("/");
  const $ = load(read(site + url + "index.html"));
  const {
    draft,
    categories,
    layout,
    related_posts,
    ext,
    tags,
    image_roots,
    ...meta
  } = data;
  assert.equal(meta.slug, slug);
  delete meta.slug;
  meta.date = date.slice(0, 10);
  if (meta.link) meta.link = meta.link.replaceAll("&amp;", "&");
  if (slug === "i-hate-cross-browser-compatibility") meta.order = 1;
  meta.description = $("meta[name=description]").attr("content");
  excerpts[url] = excerpt;
  let output = body.trim(),
    extension = "md";
  if (category === "travel") {
    extension = "mdx";
    output = travel(body, meta, anchors);
  } else if (tables[slug]) {
    meta.table = tables[slug];
    const fragment = load(body, null, false);
    output = fragment("p")
      .filter((_, e) => !fragment(e).closest(".copy").length)
      .toArray()
      .map((p) => fragment(p).html())
      .join("\n\n");
  } else if (!/<(?!\/?(?:p|a|strong|em|h3)\b)[a-z/]/i.test(body)) {
    const fragment = load(body, null, false);
    output = fragment
      .root()
      .contents()
      .toArray()
      .map((el) =>
        el.name === "p" ? fragment(el).html() : fragment.html(el).trim(),
      )
      .filter(Boolean)
      .join("\n\n");
  } else {
    // Keep Rouge spans, inline scripts, SVG, TeX and structural HTML literally.
    meta.format = "html";
  }
  // Liquid left indented blank lines around expanded includes. Keep verbatim
  // blocks intact and remove only trailing padding elsewhere.
  output = output.replace(
    /<(pre|code|textarea|script)\b[^>]*>[\s\S]*?<\/\1>|[ \t]+$/gm,
    (match, literal) => (literal ? match : ""),
  );
  mkdirSync("src/content/" + category, { recursive: true });
  writeFileSync(
    "src/content/" + category + "/" + slug + "." + extension,
    "---\n" + stringify(meta, { lineWidth: 0 }) + "---\n\n" + output + "\n",
  );
}
writeFileSync("src/anchors.json", JSON.stringify(anchors, null, 2) + "\n");
writeFileSync("src/excerpts.json", JSON.stringify(excerpts, null, 2) + "\n");
