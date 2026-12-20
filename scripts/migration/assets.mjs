import { readFileSync, readdirSync, statSync } from "node:fs";
import assert from "node:assert/strict";

const [build = "dist", regenerated] = process.argv.slice(2);
const ratios = JSON.parse(readFileSync("src/generated/ratios.json"));
const originals = readdirSync("_img/res/raw", { recursive: true }).filter(
  (name) => /\.(jpe?g|png|gif)$/i.test(name),
);
assert.deepEqual(Object.keys(ratios).sort(), originals.sort());
let variants = 0;
for (const name of originals) {
  const raw = "/res/raw/" + name;
  assert(
    readFileSync("_img" + raw).equals(readFileSync(build + "/img" + raw)),
    name,
  );
  for (const height of [20, 400, 800, 1600]) {
    const path = "/res/" + height + "/" + name;
    const file = build + "/img" + path;
    assert(statSync(file).isFile() && statSync(file).size, path);
    if (regenerated)
      assert(readFileSync(file).equals(readFileSync(regenerated + path)), path);
    variants++;
  }
}
console.log(
  originals.length,
  "byte-identical originals.",
  variants,
  regenerated ? "byte-identical variants." : "variants present.",
);
