import { headingAnchors } from "./headings.mjs";
import { figure, source } from "./figure.mjs";

function element(name, props, children = []) {
  return {
    type: "mdxJsxFlowElement",
    name,
    children,
    attributes: Object.entries(props).map(([name, value]) => ({
      type: "mdxJsxAttribute",
      name,
      value,
    })),
  };
}
function attrs(node) {
  return Object.fromEntries(
    node.attributes.map(({ name, value }) => {
      if (!name || typeof value !== "string")
        throw Error("Use literal string attributes on " + node.name);
      return [name, value];
    }),
  );
}
const isImage = (node) => node.type === "image" || node.name === "Figure";
const substantive = (nodes) =>
  nodes.filter((n) => n.type !== "text" || n.value.trim());

// Both the compiler and Shuffle walk the same Markdown tree.
export function transform(tree, root, mdx = true) {
  const photos = [];
  function photo(node) {
    const props =
      node.type === "image"
        ? { src: node.url, alt: node.alt || "" }
        : attrs(node);
    if (!props.src) throw Error("A Figure requires a source");
    for (const attr of Object.keys(props)) {
      if (!["src", "id", "alt", "link", "target", "class"].includes(attr))
        throw Error("Unknown Figure attribute: " + attr);
    }
    props.src = source(root, props.src);
    photos.push(props);
    return mdx
      ? element("Figure", props)
      : { type: "html", value: figure(props) };
  }
  function visit(node) {
    if (isImage(node)) return photo(node);
    if (node.name === "Photos") {
      const { id, sizes, ...extra } = attrs(node);
      if (Object.keys(extra).length) throw Error("Unknown Photos attribute");
      const rows = [],
        captions = [];
      let lastLine = -1;
      for (const child of node.children) {
        const images =
          child.type === "paragraph" ? substantive(child.children) : [child];
        // MDX wraps an inline JSX caption in a Markdown paragraph.
        if (images.length === 1 && images[0].name === "Caption") {
          captions.push({ ...images[0], type: "mdxJsxFlowElement" });
          continue;
        }
        if (captions.length)
          throw Error("Put the caption after all photo rows");
        if (!images.length || images.length > 3 || !images.every(isImage))
          throw Error("Expected images or a Caption inside Photos");
        // MDX may split a Markdown paragraph and the following JSX Figure
        // into separate blocks even when there is no blank line between them.
        if (child.position?.start.line === lastLine + 1 && rows.length) {
          rows.at(-1).push(...images.map(photo));
          if (rows.at(-1).length > 3)
            throw Error("A photo row supports at most three images");
        } else rows.push(images.map(photo));
        lastLine = child.position?.end.line ?? -1;
      }
      const widths = sizes?.split(" ");
      if (
        !rows.length ||
        (widths &&
          (widths.length !== rows.length ||
            widths.some((w) => !["large", "small", "xl"].includes(w))))
      )
        throw Error("Check Photos row count");
      let children = rows[0];
      if (widths || id || rows.length > 1 || children.length > 1) {
        const groups = rows.map((row, i) =>
          element(
            "div",
            {
              class:
                widths?.[i] ??
                (row.length === 1
                  ? "xl"
                  : row.length === 2
                    ? "large"
                    : "small"),
            },
            row,
          ),
        );
        children = [
          element("div", { class: "image-set", ...(id ? { id } : {}) }, groups),
        ];
      }
      return element("Photos", {}, [...children, ...captions]);
    }
    if (
      node.type === "paragraph" &&
      node.children.length === 1 &&
      isImage(node.children[0])
    )
      return photo(node.children[0]);
    if (node.children) node.children = node.children.map(visit);
    return node;
  }
  visit(tree);
  return photos;
}

// Group consecutive travel prose without touching explicit layout blocks.
export function travelSections(tree) {
  const blocks = [];
  let text;
  for (const node of tree.children) {
    if (
      ["mdxjsEsm", "yaml", "toml"].includes(node.type) ||
      ["section", "div", "Photos", "Figure"].includes(node.name) ||
      (node.type === "paragraph" &&
        node.children.length === 1 &&
        isImage(node.children[0]))
    ) {
      blocks.push(node);
      text = undefined;
      continue;
    }
    if (
      !text ||
      node.name === "h2" ||
      (node.type === "heading" && node.depth === 2)
    ) {
      text = element("section", { class: "text" });
      blocks.push(text);
    }
    text.children.push(node);
  }
  tree.children = blocks;
}

export default function remarkPhotos() {
  return (tree, file) => {
    const meta = file.data.astro.frontmatter;
    if (meta.format === "html") return;
    const travel = /\/content\/travel\/[^/]+\.mdx$/.test(
      file.path.replaceAll("\\", "/"),
    );
    if (travel) travelSections(tree);
    const photos = transform(tree, meta.imageRoot, file.path.endsWith(".mdx"));
    if (travel)
      headingAnchors(tree, photos, meta.hero_image ?? meta.featured_image);
    meta.photos = photos.map(({ src, id }) =>
      id === undefined ? { src } : { src, id },
    );
  };
}
