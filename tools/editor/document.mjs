import { unified } from "unified";
import parse from "remark-parse";
import mdx from "remark-mdx";
import { parseDocument, stringify } from "yaml";
import { isDeepStrictEqual as equal } from "node:util";
import { escapeAttribute } from "entities";
import { transform, travelSections } from "../../src/lib/photos.mjs";
import { headingAnchors } from "../../src/lib/headings.mjs";

const parser = unified().use(parse).use(mdx);
const attrs = (node) =>
  Object.fromEntries((node.attributes ?? []).map((a) => [a.name, a.value]));
const children = (node) => node.content ?? [];
const start = (n) => n.position.start.offset;
const end = (n) => n.position.end.offset;
export function check(condition, message = "Invalid document", status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status });
}
export function split(source) {
  const front = /^---\r?\n([\s\S]*?)^---[ \t]*\r?\n/m.exec(source);
  check(front?.index === 0, "Missing front matter");
  const yaml = parseDocument(front[1]);
  check(!yaml.errors.length, "Check the front matter");
  return {
    header: front[0],
    yaml,
    meta: yaml.toJS(),
    body: source.slice(front[0].length),
  };
}

const fields =
  "title description excerpt date start_date end_date cities time_period hero_style hero_image featured_image hero_caption imageRoot redirect_from".split(
    " ",
  );
function header(base, meta) {
  const edits = [];
  let added = "";
  for (const key of fields) {
    const value = meta[key];
    if (equal(value, base.meta[key]) || (!value && base.meta[key] == null))
      continue;
    if (["cities", "redirect_from"].includes(key))
      check(Array.isArray(value) && value.every((v) => typeof v === "string"));
    else check(value == null || typeof value === "string");
    const pair = base.yaml.contents.items.find((p) => p.key.value === key);
    const replacement =
      value?.length || ["title", "description", "featured_image"].includes(key)
        ? stringify({ [key]: value ?? "" }, { lineWidth: 0 })
        : "";
    if (!pair) added += replacement;
    else edits.unshift([pair.key.range[0], pair.value.range[2], replacement]);
  }
  if (!edits.length && !added) return base.header;
  let text = base.header
    .replace(/^---\r?\n/, "")
    .replace(/---[ \t]*\r?\n$/, "");
  for (const [a, b, replacement] of edits.sort((a, b) => b[0] - a[0]))
    text = text.slice(0, a) + replacement + text.slice(b);
  return "---\n" + text + added + "---\n";
}

function inline(nodes, marks = []) {
  return nodes.flatMap((n) => {
    if (n.type === "text")
      return n.value
        ? [{ type: "text", text: n.value, ...(marks.length ? { marks } : {}) }]
        : [];
    const name = n.name ?? n.type;
    const type = {
      strong: "bold",
      em: "italic",
      emphasis: "italic",
      a: "link",
      link: "link",
    }[name];
    check(type && !n.title, "Unsupported inline content");
    const mark = { type };
    if (type === "link") {
      const { href = n.url, rel = null, target = null, ref = null } = attrs(n);
      mark.attrs = { href, rel, target, ref, class: null, title: null };
    }
    return inline(n.children, [...marks, mark]);
  });
}

function photos(node) {
  const rows = [],
    props = attrs(node);
  let last = -1,
    caption = [];
  for (const child of node.children) {
    const parts =
      child.type === "paragraph"
        ? child.children.filter((n) => n.type !== "text" || n.value.trim())
        : [child];
    if (parts[0]?.name === "Caption") {
      check(!caption.length);
      caption = inline(parts[0].children);
      continue;
    }
    if (child.position.start.line !== last + 1) rows.push([]);
    for (const n of parts) {
      check(n.type === "image" || n.name === "Figure");
      check(!n.title);
      rows
        .at(-1)
        .push(
          n.type === "image"
            ? { src: n.url, alt: n.alt || "" }
            : { ...attrs(n), figure: true },
        );
    }
    last = child.position.end.line;
  }
  return {
    type: "photos",
    attrs: { rows, photoId: props.id ?? null, sizes: props.sizes ?? null },
    content: caption,
  };
}

// Source offsets are opaque references to server-owned bytes. Clients can
// move blocks, but cannot supply raw MDX or invent an executable component.
export function read(source) {
  const base = split(source);
  const tree = parser.parse(base.body);
  const blocks = new Map();
  function block(node) {
    const key = start(node),
      raw = base.body.slice(key, end(node));
    let pm;
    try {
      if (node.name === "Photos") pm = photos(node);
      else if (node.name === "section" && node.children.length)
        pm = {
          type: "section",
          attrs: {
            text: attrs(node).class === "text",
            anchor: attrs(node).id ?? null,
          },
          content: node.children.map(block),
        };
      else if (
        node.name === "h2" &&
        node.attributes.length === 1 &&
        typeof attrs(node).id === "string"
      )
        pm = {
          type: "heading",
          attrs: { level: 2 },
          content: inline(node.children),
        };
      else if (node.type === "paragraph")
        pm = { type: "paragraph", content: inline(node.children) };
      else if (node.type === "heading" && [2, 3].includes(node.depth))
        pm = {
          type: "heading",
          attrs: { level: node.depth },
          content: inline(node.children),
        };
    } catch {
      /* Preserve unrepresentable blocks verbatim. */
    }
    pm ??= { type: "locked", attrs: { raw } };
    pm.attrs = { ...pm.attrs, key };
    if (!pm.content?.length) delete pm.content;
    blocks.set(key, { pm, node, raw });
    return pm;
  }
  const doc = { type: "doc", content: tree.children.map(block) };
  if (!doc.content.length)
    doc.content.push({ type: "paragraph", attrs: { key: null } });
  return { ...base, tree, blocks, doc };
}

const attribute = (v) =>
  escapeAttribute(String(v))
    .replaceAll("{", "&#123;")
    .replaceAll("}", "&#125;");
function prose(nodes) {
  return nodes
    .map((n) => {
      check(n.type === "text" && typeof n.text === "string");
      // Escape MDX delimiters, Markdown marks, and block starts even when
      // pasted at a mark boundary. Never evaluate user-provided syntax.
      let value = n.text
        .replace(/[&<>{}*_~[\]\\`#|!]/g, (c) => "&#" + c.charCodeAt(0) + ";")
        .replace(
          /(^|\n)([ \t]*)([-+=]|\d+[.)]|(?:import|export)\b)/g,
          (_, nl, spaces, s) =>
            nl + spaces + "&#" + s.charCodeAt(0) + ";" + s.slice(1),
        );
      for (const mark of n.marks ?? []) {
        if (mark.type === "bold") value = "<strong>" + value + "</strong>";
        else if (mark.type === "italic") value = "<em>" + value + "</em>";
        else {
          check(mark.type === "link");
          const { href, target, rel, ref } = mark.attrs;
          check(
            /^(https?:\/\/|mailto:|#|\/(?!\/)|\.\.?\/)/i.test(href),
            "Use an https, mailto, or relative link",
          );
          value =
            '<a href="' +
            attribute(href) +
            '"' +
            ["target", "rel", "ref"]
              .map((k, i) =>
                [target, rel, ref][i]
                  ? " " + k + '="' + attribute([target, rel, ref][i]) + '"'
                  : "",
              )
              .join("") +
            ">" +
            value +
            "</a>";
        }
      }
      return value;
    })
    .join("");
}

export const pathOK = (path) =>
  typeof path === "string" &&
  /^[\p{L}\d_-]+(?:\/[\p{L}\d_-]+)*\.(jpe?g|png|gif)$/iu.test(path);
function photoLine(p) {
  check(pathOK(p.src.replace(/^\.\//, "")), "Invalid photo path");
  if (
    !p.figure &&
    !p.id &&
    !p.link &&
    p.id !== "" &&
    !p.class &&
    !p.target &&
    !p.alt
  )
    return "![](" + p.src + ")";
  return (
    "<Figure" +
    ["src", "alt", "id", "class", "link", "target"]
      .map((k) => (p[k] != null ? " " + k + '="' + attribute(p[k]) + '"' : ""))
      .join("") +
    " />"
  );
}
function writePhotos(pm, pad, old) {
  const { rows, sizes, photoId } = pm.attrs;
  check(
    rows.length && rows.every((row) => row.length && row.length <= 3),
    "Use 1–3 photos per row",
  );
  const caption = prose(children(pm));
  const original = old?.raw.match(/<Caption>[\s\S]*?<\/Caption>/)?.[0];
  const tag =
    original && equal(children(old.pm), children(pm))
      ? original
      : caption
        ? "<Caption>" + caption + "</Caption>"
        : "";
  if (
    old?.pm.type === "photos" &&
    equal(old.pm.attrs, pm.attrs) &&
    tag &&
    old.raw.includes("<Caption>")
  ) {
    return old.raw.replace(/<Caption>[\s\S]*?<\/Caption>/, () => tag);
  }
  const inner = "\n" + pad + "  ";
  return (
    "<Photos" +
    (photoId != null ? ' id="' + attribute(photoId) + '"' : "") +
    (sizes ? ' sizes="' + attribute(sizes) + '"' : "") +
    ">" +
    inner +
    rows.map((row) => row.map(photoLine).join(inner)).join("\n" + inner) +
    (tag ? "\n" + inner + tag : "") +
    "\n" +
    pad +
    "</Photos>"
  );
}

export function write(base, meta, doc, published = true) {
  // Look up the *old* slug after applying the site's own collision rules.
  // Pin it only on a real rename of an existing published heading.
  function headingId(old) {
    if (old.node.name === "h2") return attrs(old.node).id;
    if (!published || old.node.depth !== 2) return;
    if (!base.anchors) {
      const tree = structuredClone(base.tree);
      const photos = transform(tree, base.meta.imageRoot);
      headingAnchors(
        tree,
        photos,
        base.meta.hero_image ?? base.meta.featured_image,
      );
      base.anchors = new Map();
      function collect(n) {
        if (n.data?.hProperties?.id)
          base.anchors.set(start(n), n.data.hProperties.id);
        n.children?.forEach(collect);
      }
      collect(tree);
    }
    return base.anchors.get(start(old.node));
  }

  const locked = new Set(
    [...base.blocks.values()]
      .filter((b) => b.pm.type === "locked")
      .map((b) => b.pm.attrs.key),
  );
  function verify(pm) {
    if (pm.type === "locked")
      check(locked.delete(pm.attrs.key), "Cannot duplicate protected MDX");
    children(pm).forEach(verify);
  }
  verify(doc);
  check(
    !locked.size,
    "Cannot remove protected MDX. Undo the edit to resume saving.",
  );
  function render(pm, pad) {
    const old = base.blocks.get(pm.attrs?.key);
    if (old && equal(pm, old.pm)) return old.raw;
    switch (pm.type) {
      case "locked":
        check(false, "Cannot edit protected MDX");
        break;
      case "section": {
        check(
          old?.pm.type === "section" && equal(old.pm.attrs, pm.attrs),
          "Cannot change section attributes",
        );
        const first = old.node.children[0];
        return (
          old.raw.slice(0, start(first) - start(old.node)) +
          sequence(pm, old.node, " ".repeat(first.position.start.column - 1)) +
          old.raw.slice(end(old.node.children.at(-1)) - start(old.node))
        );
      }
      case "heading": {
        check([2, 3].includes(pm.attrs.level));
        const text = prose(children(pm));
        const id = old && pm.attrs.level === 2 && headingId(old);
        return id
          ? '<h2 id="' + attribute(id) + '">' + text + "</h2>"
          : "#".repeat(pm.attrs.level) + " " + text;
      }
      case "paragraph":
        return prose(children(pm));
      case "photos":
        return writePhotos(pm, pad, old);
      default:
        check(false);
    }
  }
  // Consecutive photo sets share one full-width section. Reuse original
  // published boundaries unless new or moved sets touch them. Older private
  // drafts may have one anonymous section per set. Combine those on edit.
  function sequence(parent, original, pad) {
    let previous,
      output = "",
      inPhotos = false,
      lastWasNew = false;
    const top = parent.type === "doc";
    for (const pm of children(parent)) {
      const old = base.blocks.get(pm.attrs?.key);
      const current = old?.node;
      const adjacent =
        previous &&
        current &&
        original.children.includes(previous) &&
        original.children[original.children.indexOf(previous) + 1] === current;
      const plain =
        top &&
        pm.type === "section" &&
        current?.attributes?.length === 0 &&
        children(pm).every((n) => n.type === "photos");
      if (plain && !children(pm).length) continue;
      if (top && pm.type === "paragraph" && !children(pm).length) continue;
      const added =
        top && pm.type === "photos" && !original.children.includes(current);
      const grouped = plain || added;
      const join =
        inPhotos && grouped && (!published || added || lastWasNew || !adjacent);
      const gap =
        !previous && !output
          ? ""
          : adjacent
            ? base.body.slice(end(previous), start(current))
            : "\n\n" + pad;
      if (join) output = output.slice(0, -"</section>".length);
      else output += gap;
      if (added) {
        if (!join) output += "<section>\n";
        output += "  " + render(pm, "  ") + "\n</section>";
      } else {
        const raw = render(pm, pad);
        output += join ? raw.replace(/^<section\s*>\r?\n?/, "") : raw;
      }
      previous = current;
      inPhotos = grouped;
      lastWasNew = added;
    }
    return output;
  }
  const original = base.tree.children;
  const body = equal(doc, base.doc)
    ? base.body
    : original.length
      ? base.body.slice(0, start(original[0])) +
        sequence(doc, base.tree, "") +
        base.body.slice(end(original.at(-1)))
      : "\n" + sequence(doc, base.tree, "") + "\n";
  return header(base, meta) + body;
}

export function compile(source) {
  const { meta, body } = split(source);
  const tree = parser.parse(body);
  function validate(n) {
    if (
      n.type === "mdxFlowExpression" &&
      /^"(?:[^"\\]|\\.)*"$/.test(n.value.trim()) &&
      typeof JSON.parse(n.value) === "string"
    )
      return;
    check(
      !n.type.startsWith("mdx") ||
        (n.type.startsWith("mdxJsx") &&
          [
            "section",
            "div",
            "p",
            "h2",
            "h3",
            "strong",
            "em",
            "a",
            "Figure",
            "Photos",
            "Caption",
          ].includes(n.name)),
      "Executable or unknown MDX cannot be applied",
    );
    for (const a of n.attributes ?? []) {
      check(
        typeof a.value === "string" &&
          [
            "id",
            "class",
            "href",
            "link",
            "target",
            "rel",
            "ref",
            "src",
            "sizes",
            "alt",
          ].includes(a.name),
        "Only literal attributes are supported",
      );
      if (["href", "link"].includes(a.name))
        check(
          /^(https?:\/\/|mailto:|#|\/(?!\/)|\.\.?\/)/i.test(a.value),
          "Unsafe link",
        );
    }
    if (n.type === "link")
      check(
        /^(https?:\/\/|mailto:|#|\/(?!\/)|\.\.?\/)/i.test(n.url),
        "Unsafe link",
      );
    n.children?.forEach(validate);
  }
  validate(tree);
  travelSections(tree);
  const photos = transform(tree, meta.imageRoot);
  headingAnchors(tree, photos, meta.hero_image ?? meta.featured_image);
  return { meta, tree, photos };
}
