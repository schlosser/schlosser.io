import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { getSchema } from "@tiptap/core";
import { extensions } from "./story.js";
import { read, write, compile } from "./document.mjs";
const schema = getSchema(extensions({}));
const post = (file) => readFileSync("src/content/travel/" + file, "utf8");
const wire = (doc) => JSON.parse(JSON.stringify(schema.nodeFromJSON(doc)));

for (const name of readdirSync("src/content/travel").filter((s) =>
  s.endsWith(".mdx"),
)) {
  test(
    name + " round-trips through the editor schema and isolates a real edit",
    () => {
      const source = post(name);
      const base = read(source),
        doc = wire(base.doc);
      assert.equal(write(base, base.meta, doc), source);
      const p = doc.content.find((n) => n.type === "paragraph");
      const content = [{ type: "text", text: "A detour to the river." }];
      if (p) p.content = content;
      else
        doc.content.push({ type: "paragraph", attrs: { key: null }, content });
      const edited = write(base, base.meta, doc);
      if (p) {
        const { node } = base.blocks.get(p.attrs.key);
        assert.equal(
          edited,
          base.header +
            base.body.slice(0, node.position.start.offset) +
            content[0].text +
            base.body.slice(node.position.end.offset),
        );
      } else {
        // A photo essay can have no prose until the first paragraph is added.
        assert.equal(
          edited.trimEnd(),
          source.trimEnd() + "\n\n" + content[0].text,
        );
      }
      assert.deepEqual(compile(edited).photos, compile(source).photos);
    },
  );
}
test("Seville caption, legacy Figure attributes, widths and named photo sets", () => {
  const source = post("france-spain-summer-2016.mdx");
  const base = read(source),
    doc = wire(base.doc);
  const photos = doc.content
    .flatMap((n) => n.content ?? [])
    .find((n) => n.attrs?.rows?.[0][0].src.includes("seville-pattern-stars"));
  assert.deepEqual(
    photos.attrs.rows.map((r) => r.length),
    [2, 3],
  );
  const cap = base.blocks
    .get(photos.attrs.key)
    .raw.match(/<Caption>.*?<\/Caption>/)[0];
  photos.content = [{ type: "text", text: "Stars", marks: [{ type: "bold" }] }];
  assert.equal(
    write(base, base.meta, doc),
    source.replace(cap, "<Caption><strong>Stars</strong></Caption>"),
  );
  const waterfall = compile(post("escaping-new-york-2020.mdx")).photos.find(
    (p) => p.src.endsWith("/pa-waterfall.jpg"),
  );
  assert.equal(waterfall.id, "");
  const input =
    '---\nimageRoot: travel/foo\n---\n\n<section>\n  <Photos sizes="small xl" id="album">\n    <Figure class="" link="/travel/" target="_blank" src="./lake.jpg" id="pond" />\n\n    ![](./tree.jpg)\n  </Photos>\n</section>\n';
  const b = read(input),
    d = wire(b.doc);
  d.content[0].content[0].attrs.rows[0][0].alt = "Water & sky";
  const updated = write(b, b.meta, d);
  assert.match(updated, /id="album" sizes="small xl"/);
  assert.deepEqual(compile(updated).photos[0], {
    src: "travel/foo/lake.jpg",
    alt: "Water & sky",
    id: "pond",
    class: "",
    link: "/travel/",
    target: "_blank",
  });
});
test("Japan keeps three Tokyo permalinks across 156 photos", () => {
  const { tree, photos } = compile(post("japan-fall-2018.mdx"));
  assert.equal(photos.length, 156);
  const ids = [];
  function visit(n) {
    if (n.data?.hProperties?.id?.startsWith("tokyo"))
      ids.push(n.data.hProperties.id);
    n.children?.forEach(visit);
  }
  visit(tree);
  assert.deepEqual(
    ids.filter((id) => /^tokyo(-\d)?$/.test(id)),
    ["tokyo", "tokyo-1", "tokyo-2"],
  );
});
test("text cannot introduce expressions, imports, links or raw MDX", () => {
  const prefix = "---\ntitle: My trip\n---\n";
  const b = read(prefix + "\nHello\n");
  const doc = wire(b.doc);
  const literal =
    'import A from "module"\n<script>run()</script>{process.exit()} [x](javascript:bad)';
  doc.content[0].content[0].text = literal;
  const output = write(b, b.meta, doc);
  compile(output);
  assert.equal(read(output).doc.content[0].content[0].text, literal);
  for (const unsafe of [
    "{process.exit()}",
    "<A />",
    "<div style={foo} />",
    '<a href="javascript:alert(1)">x</a>',
    "export const x = 1",
  ]) {
    assert.throws(() => compile(prefix + unsafe));
  }
  const locked = read(prefix + "<p></p>\n");
  const edited = wire(locked.doc);
  edited.content[0].attrs.raw = "<script/>";
  assert.throws(() => write(locked, locked.meta, edited), /protected MDX/);
});

test("renaming a repeated published heading pins its original permalink", () => {
  const source = post("japan-fall-2018.mdx");
  const base = read(source),
    doc = wire(base.doc);
  const tokyo = doc.content.filter(
    (n) => n.type === "heading" && n.content[0].text === "Tokyo",
  );
  tokyo[1].content[0].text = "Back in Tokyo";
  const edited = write(base, base.meta, doc, true);
  assert.match(edited, /<h2 id="tokyo-1">Back in Tokyo<\/h2>/);
  const next = read(edited);
  assert.equal(write(next, next.meta, wire(next.doc), true), edited);
  assert.ok(
    compile(edited).tree.children.some((n) =>
      n.children?.some((h) => h.data?.hProperties?.id === "tokyo-2"),
    ),
  );
});
test("adjacent sets share a section across saves and split only around text", () => {
  const base = read("---\nimageRoot: travel/test\n---\n\n");
  const set = (name) => ({
    type: "photos",
    attrs: {
      key: null,
      photoId: null,
      sizes: null,
      rows: [[{ src: "./" + name + ".jpg", alt: "" }]],
    },
  });
  const doc = {
    type: "doc",
    content: [
      set("one"),
      set("two"),
      { type: "paragraph", attrs: { key: null } },
      set("three"),
    ],
  };
  const saved = write(base, base.meta, doc);
  assert.equal(saved.match(/<section>/g).length, 1);
  assert.equal(saved.match(/<Photos>/g).length, 3);
  const reopened = read(saved);
  const next = wire(reopened.doc);
  next.content.push(
    set("four"),
    { type: "paragraph", content: [{ type: "text", text: "Next city" }] },
    set("five"),
  );
  const result = write(reopened, reopened.meta, next);
  assert.equal(result.match(/<section>/g).length, 2);
  assert.equal(compile(result).photos.length, 5);
  assert.match(result, /<\/Photos>\n {2}<Photos>/);
});

test("editing an older private draft combines anonymous wrappers while protecting IDs", () => {
  const source =
    "---\nimageRoot: travel/demo\n---\n\n" +
    ["one", "two", "three"]
      .map(
        (name) =>
          "<section" +
          (name === "three" ? ' id="old"' : "") +
          ">\n  <Photos>\n    ![](./" +
          name +
          ".jpg)\n  </Photos>\n</section>",
      )
      .join("\n\n") +
    "\n";
  const base = read(source),
    doc = wire(base.doc);
  doc.content[0].content[0].content = [{ type: "text", text: "New caption" }];
  const saved = write(base, base.meta, doc, false);
  assert.equal(saved.match(/<section>/g).length, 1);
  assert.match(saved, /<section id="old">/);
  assert.equal(compile(saved).photos.length, 3);
  assert.equal(write(base, base.meta, doc, true).match(/<section>/g).length, 2);
});
