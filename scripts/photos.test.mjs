import { headingAnchors } from "../src/lib/headings.mjs";
import { anchor } from "../src/lib/anchor.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { unified } from "unified";
import parse from "remark-parse";
import mdx from "remark-mdx";
import { travel } from "./migration/travel.mjs";
import { transform, travelSections } from "../src/lib/photos.mjs";
import { figure } from "../src/lib/figure.mjs";

function compile(input) {
  const tree = unified().use(parse).use(mdx).parse(input);
  const photos = transform(tree, "travel/test");
  return { photos, node: tree.children[0] };
}

test("mixed rows share a rich caption and preserve their order", () => {
  const { node, photos } = compile(`<Photos>
  ![One](./one.jpg)
  ![](./two.jpg)

  ![](./three.jpg)
  ![](./four.jpg)
  ![](./five.jpg)

  <Caption>A **bold** [link](/).</Caption>
</Photos>`);
  assert.deepEqual(
    photos.map((p) => p.src),
    ["one", "two", "three", "four", "five"].map(
      (n) => "travel/test/" + n + ".jpg",
    ),
  );
  assert.equal(photos[0].alt, "One");
  const [grid, caption] = node.children;
  assert.deepEqual(
    grid.children.map((row) => [row.attributes[0].value, row.children.length]),
    [
      ["large", 2],
      ["small", 3],
    ],
  );
  assert.equal(caption.name, "Caption");
  assert.deepEqual(
    caption.children.map((c) => c.type),
    ["text", "strong", "text", "link", "text"],
  );
});

test("standalone Markdown and explicit MDX figures use the same renderer", () => {
  const src = "travel/japan-18/misc/flight-takeoff.jpg";
  const md = unified().use(parse).parse("![Jet](./flight-takeoff.jpg)");
  transform(md, "travel/japan-18/misc", false);
  assert.equal(md.children[0].value, figure({ src, alt: "Jet" }));
  const $ = load(md.children[0].value);
  assert.equal($("figure.with-viewer").attr("id"), "misc-flight-takeoff");
  assert.equal($(".self-link").attr("href"), "#misc-flight-takeoff");
  const { photos } = compile(
    '<Figure src="./new.jpg" id="original" class="force-small" />',
  );
  assert.deepEqual(photos, [
    { src: "travel/test/new.jpg", id: "original", class: "force-small" },
  ]);
  const linked = load(
    figure({ src, link: "/travel/", target: "_blank", alt: '"quoted" & <x>' }),
  );
  assert.equal(linked(".progressive-link").attr("target"), "_blank");
  assert.equal(linked("img").attr("alt"), '"quoted" & <x>');
  assert.equal(linked(".self-link").length, 0);
});

test("legacy grid size exceptions and ID survive conversion", () => {
  const src = "travel/test/one.jpg";
  const image =
    '<figure class="progressive-image with-viewer" id="first" data-raw="/img/res/raw/' +
    src +
    '" data-alt="One"></figure>';
  const input =
    '<div class="image-set" id="grid"><div class="small">' +
    image +
    image +
    "</div></div><h5>Shared.</h5>";
  const meta = {};
  const output = travel(input, meta);
  assert.equal(meta.imageRoot, "travel/test");
  assert.equal(
    output,
    '<Photos id="grid" sizes="small">\n  <Figure src="./one.jpg" id="first" />\n  <Figure src="./one.jpg" id="first" />\n\n  <Caption>Shared.</Caption>\n</Photos>',
  );
  assert.equal(
    compile(output).node.children[0].children[0].attributes[0].value,
    "small",
  );
  assert.throws(() => travel(input + "<aside>Unknown</aside>", {}));
});
test("invalid syntax and missing assets fail loudly", () => {
  assert.throws(() => compile("<Photos>\nNot an image\n</Photos>"));
  assert.throws(() =>
    compile('<Photos sizes="small large">\n![](./one.jpg)\n</Photos>'),
  );
  assert.throws(() => compile('<Figure src="./one.jpg" typo="bad" />'));
  assert.throws(() => figure({ src: "missing.jpg" }), /Missing image/);
});

test("explicit IDs and default Markdown images can share a row", () => {
  const { node, photos } = compile(`<Photos>
![](./one.jpg)
<Figure src="./moved.jpg" id="published" />

<Figure src="./two.jpg" class="with-viewer" />
![](./three.jpg)
</Photos>`);
  assert.deepEqual(
    node.children[0].children.map((row) => row.children.length),
    [2, 2],
  );
  assert.equal(photos[1].id, "published");
});

test("travel prose resumes after a full-width section with indented Markdown", () => {
  const tree = unified().use(parse).use(mdx).parse(`Intro **text**.

More prose.

## Santiago

<section>
  <Photos>
    ![](./one.jpg)
    ![](./two.jpg)

    <Caption>City **views**.</Caption>
  </Photos>
</section>

Back to prose.`);
  travelSections(tree);
  assert.deepEqual(
    transform(tree, "travel/test").map((photo) => photo.src),
    ["travel/test/one.jpg", "travel/test/two.jpg"],
  );
  assert.deepEqual(
    tree.children.map((n) => [
      n.name,
      n.attributes[0]?.value,
      n.children.length,
    ]),
    [
      ["section", "text", 2],
      ["section", "text", 1],
      ["section", undefined, 1],
      ["section", "text", 1],
    ],
  );
});

test("travel permalinks use the subpath below the trip directory", () => {
  assert.equal(anchor("travel/chile/santiago/steps.jpg"), "santiago-steps");
  assert.equal(anchor("travel/australia-19/usa.jpg"), "usa");
  assert.equal(anchor("travel/new/a/b/photo.v2.jpg"), "a-b-photo.v2");
  assert.equal(anchor("projects/new/photo.jpg"), undefined);
  const src = "travel/us-escaping-ny-20/pa/pa-waterfall.jpg";
  const $ = load(figure({ src, id: "" }));
  assert.equal($("figure[id], .self-link").length, 0);
});

test("H2 anchors avoid explicit links, photo IDs and repeated titles", () => {
  const tree = unified().use(parse).use(mdx).parse(`## **Seward**

## Seward

<h2>Rome</h2>

<h2 id="rome">Original</h2>

## View`);
  headingAnchors(tree, [{ src: "travel/test/view.jpg" }]);
  const ids = tree.children.map(
    (node) =>
      node.data?.hProperties?.id ?? node.children[0].attributes[0].value,
  );
  assert.deepEqual(ids, ["seward", "seward-1", "rome-1", "rome", "view-1"]);
});

test("Markdown subtitles keep inline formatting without automatic anchors", () => {
  const tree = unified()
    .use(parse)
    .use(mdx)
    .parse("## Paris\n\n### An *Artist's* Paradise\n\n### Paris");
  travelSections(tree);
  headingAnchors(tree, []);
  assert.equal(tree.children.length, 1);
  const [city, subtitle, repeat] = tree.children[0].children;
  assert.equal(city.data.hProperties.id, "paris");
  assert.equal(subtitle.name, "h3");
  assert.equal(subtitle.children[1].type, "emphasis");
  assert.deepEqual(subtitle.attributes, []);
  assert.deepEqual(repeat.attributes, []);
});
