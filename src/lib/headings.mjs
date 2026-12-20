import { slug } from "github-slugger";
import { toString } from "mdast-util-to-string";
import { anchor } from "./anchor.mjs";

// Reserve explicit links and photo IDs first, even when they appear later.
export function headingAnchors(tree, photos, hero) {
  const used = new Set(photos.map(({ src, id }) => id ?? anchor(src)));
  if (hero) used.add(anchor(hero));
  const headings = [];
  function visit(node) {
    const id =
      node.attributes?.find((a) => a.name === "id")?.value ??
      node.data?.hProperties?.id;
    if (id != null) used.add(id);
    // A literal MDX heading bypasses Astro's automatic Markdown IDs.
    else if (node.type === "heading" && node.depth === 3) {
      node.type = "mdxJsxFlowElement";
      node.name = "h3";
      node.attributes = [];
      delete node.depth;
    } else if (
      node.name === "h2" ||
      (node.type === "heading" && node.depth === 2)
    )
      headings.push(node);
    node.children?.forEach(visit);
  }
  visit(tree);
  for (const node of headings) {
    const base = slug(toString(node).trim()) || "section";
    let id = base;
    for (let i = 1; used.has(id); i++) id = base + "-" + i;
    used.add(id);
    if (node.name === "h2")
      node.attributes.push({ type: "mdxJsxAttribute", name: "id", value: id });
    else {
      node.data ??= {};
      node.data.hProperties ??= {};
      node.data.hProperties.id = id;
    }
  }
}
