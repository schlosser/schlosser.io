import { slug } from "github-slugger";
import { anchor } from "../../src/lib/anchor.mjs";
import { escapeAttribute } from "entities";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { posix } from "node:path";
// Walk the parsed fragment, including any nesting repaired by the HTML parser.
export function travel(body, meta) {
  const $ = load(body, null, false);
  const paths = $("figure")
    .toArray()
    .map((e) => e.attribs["data-raw"].slice(13));
  let root = posix.dirname(paths[0]);
  while (!paths.every((p) => p.startsWith(root + "/")))
    root = posix.dirname(root);
  meta.imageRoot = root;
  function image(node) {
    assert.equal(node.attribs.class, "progressive-image with-viewer");
    const src = node.attribs["data-raw"].slice(13);
    const alt = node.attribs["data-alt"];
    const fallback = posix
      .basename(src)
      .split(".")[0]
      .replaceAll("-", " ")
      .toLowerCase();
    const label = alt.toLowerCase() === fallback ? "" : alt;
    const path = "./" + posix.relative(root, src);
    if (node.attribs.id !== anchor(src)) {
      const caption = label ? ` alt="${escapeAttribute(label)}"` : "";
      return `<Figure src="${escapeAttribute(path)}" id="${escapeAttribute(node.attribs.id ?? "")}"${caption} />`;
    }
    return `![${label}](${path})`;
  }
  function blocks(parent) {
    const parts = [];
    for (const child of parent.contents()) {
      const text = block(child);
      if (!text) continue;
      if (text.startsWith("<Caption") && parts.at(-1)?.endsWith("</Photos>")) {
        const group = parts.pop().slice(0, -"</Photos>".length);
        parts.push(group + "\n  " + text + "\n</Photos>");
      } else parts.push(text);
    }
    return parts.join("\n\n");
  }
  function block(node) {
    if (node.type === "text")
      return node.data.trim()
        ? "{" + JSON.stringify(node.data.trim()) + "}"
        : "";
    const el = $(node);
    const id =
      !el.is("figure") && node.attribs.id
        ? ' id="' + node.attribs.id + '"'
        : "";
    if (el.is("figure,.image-set")) {
      const rows = el.is("figure")
        ? [el]
        : el
            .children()
            .toArray()
            .map((e) => $(e));
      const sizes = rows.map((r) => r.attr("class"));
      const override =
        !el.is("figure") &&
        rows.some(
          (r, i) =>
            sizes[i] !== (r.children().length === 2 ? "large" : "small"),
        );
      const images = rows
        .map((r) =>
          (r.is("figure") ? r : r.children())
            .toArray()
            .map((node) => "  " + image(node))
            .join("\n"),
        )
        .join("\n\n");
      return (
        "<Photos" +
        id +
        (override ? ' sizes="' + sizes.join(" ") + '"' : "") +
        ">\n" +
        images +
        "\n</Photos>"
      );
    }
    if (el.is("section,div")) {
      assert(el.is("section,.section"));
      const content = blocks(el);
      const heading = el.children().first();
      const automatic =
        heading.is("h2") && node.attribs.id === slug(heading.text().trim());
      if (
        el.is("section.text") &&
        (!id || automatic) &&
        node.parent.type === "root"
      )
        return content;
      if (el.is("section:not(.text)"))
        return (
          "<section" +
          id +
          ">\n" +
          content.replace(/^./gm, "  $&") +
          "\n</section>"
        );
      return (
        "<" +
        node.name +
        (node.attribs.class ? ' class="' + node.attribs.class + '"' : "") +
        id +
        ">\n\n" +
        content +
        "\n\n</" +
        node.name +
        ">"
      );
    }
    assert(el.is("p,h2,h3,h5"), $.html(node));
    const text = el.html().trim().replace(/\s+/g, " ");
    if (el.is("p") && !id) return text || "<p></p>";
    if (
      el.is("h2,h3") &&
      !Object.keys(node.attribs).length &&
      !el.children().length
    )
      return (el.is("h2") ? "## " : "### ") + text;
    if (el.is("h5")) return "<Caption" + id + ">" + text + "</Caption>";
    return $.html(node);
  }
  const result = blocks($.root());
  assert.equal(result.match(/!\[|<Figure /g)?.length, paths.length);
  return result;
}
