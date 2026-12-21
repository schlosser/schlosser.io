// Run against the final artifact, including CI's hard-linked photo tree.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
const marker =
  /__editor|tools\/editor|travel-editor|schlosser-travel|PrivateTravelFixture|x-travel-editor|\b(?:ProseMirror|Tiptap)\b|gemini-3\.1-flash-lite/i;
const files = readdirSync("dist", { recursive: true });
assert(
  files.includes("index.html") && files.includes("rss.xml"),
  "Build the site before checking it",
);
for (const path of files) {
  assert(
    !marker.test(path) &&
      !/(^|\/)(?:tray\.json|draft\.mdx|editor[./-])/.test(path),
    "Unexpected editor asset: " + path,
  );
  if (/\.(?:html|css|m?js|json|map|xml|txt|svg)$/i.test(path)) {
    const hit = readFileSync("dist/" + path, "utf8").match(marker);
    assert(!hit, "Unexpected editor content in " + path + ": " + hit?.[0]);
  }
}
console.log(
  "Checked " +
    files.length +
    " output paths and scanned all shipped text assets.",
);
