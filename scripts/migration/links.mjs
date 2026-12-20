import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { load } from "cheerio";

const [before, after = "dist", output] = process.argv.slice(2);
const origin = "https://schlosser.io";
function audit(dir, legacy) {
  const ids = new Map(),
    links = [],
    missingAssets = new Set();
  for (const path of readdirSync(dir, { recursive: true }).filter((path) =>
    path.endsWith("index.html"),
  )) {
    const page = "/" + path.slice(0, -10);
    const $ = load(readFileSync(dir + "/" + path));
    ids.set(
      page,
      new Set(
        $("[id]")
          .toArray()
          .map((e) => e.attribs.id),
      ),
    );
    for (const a of $("a[href]")) {
      const url = new URL(a.attribs.href, origin + page);
      if (url.origin !== origin) continue;
      links.push({
        from: page,
        to: url.pathname,
        hash: decodeURIComponent(url.hash.slice(1)),
      });
    }
    for (const element of $("img,figure,script,link,video,source,meta")) {
      for (const attr of [
        "src",
        "href",
        "data-raw",
        "data-small",
        "data-medium",
        "data-large",
        "content",
      ]) {
        const value = element.attribs[attr];
        if (!value?.startsWith("/") && !value?.startsWith(origin + "/"))
          continue;
        const url = new URL(value, origin);
        if (
          url.origin !== origin ||
          !/^\/(img|font|js|css)\//.test(url.pathname) ||
          url.pathname.endsWith("/")
        )
          continue;
        const filename = decodeURIComponent(url.pathname);
        // Jekyll's development server mounted images separately.
        if (
          !existsSync(
            legacy && filename.startsWith("/img/")
              ? "_" + filename.slice(1)
              : dir + filename,
          )
        )
          missingAssets.add(filename);
      }
    }
  }
  const missingLinks = links.filter(({ to, hash }) => {
    const route = ids.get(to.endsWith("/") ? to : to + "/");
    return !route ? !existsSync(dir + to) : hash && !route.has(hash);
  });
  return {
    total: links.length,
    missingLinks,
    missingAssets: [...missingAssets].sort(),
  };
}

const baseline = audit(before, true);
const result = audit(after, false);
assert.deepEqual(result, baseline);
console.log(
  result.total,
  "internal links.",
  new Set(result.missingLinks.map((x) => x.to + "#" + x.hash)).size,
  "unresolved targets and",
  result.missingAssets.length,
  "missing assets, all pre-existing.",
);
if (output) writeFileSync(output, JSON.stringify(result, null, 2) + "\n");
