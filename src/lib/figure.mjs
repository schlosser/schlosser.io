import { anchor } from "./anchor.mjs";
import { readFileSync, statSync } from "node:fs";
import { posix } from "node:path";
import { escapeAttribute } from "entities";

const json = (name) =>
  JSON.parse(readFileSync("src/" + name + ".json", "utf8"));
let ratios;
let ratiosModified;
const icon = readFileSync("src/lib/link.svg", "utf8");

export function source(root, src) {
  return posix.join(root || "", src);
}

// Identical markup for Markdown, MDX, cards and hero images.
/** @param {{src:string,alt?:string,link?:string,target?:string,id?:string,class?:string}} props */
export function figure({
  src,
  alt = undefined,
  link = undefined,
  target = undefined,
  id = anchor(src),
  class: style = "with-viewer",
}) {
  const modified =
    import.meta.env?.DEV && statSync("src/generated/ratios.json").mtimeMs;
  if (!ratios || modified !== ratiosModified) {
    ratios = json("generated/ratios");
    ratiosModified = modified;
  }
  if (src && !Object.hasOwn(ratios, src))
    throw new Error("Missing image: " + src);
  const fallback = posix
    .basename(src)
    .split(".")[0]
    .replaceAll("-", " ")
    .toLowerCase();
  const label = escapeAttribute(
    alt || fallback.charAt(0).toUpperCase() + fallback.slice(1),
  );
  const file = escapeAttribute(src);
  const hash = id && escapeAttribute(id);
  const body = `<figure class="progressive-image ${escapeAttribute(style)}"
    data-small="/img/res/400/${file}" data-medium="/img/res/800/${file}"
    data-large="/img/res/1600/${file}" data-raw="/img/res/raw/${file}"
    data-alt="${label}" ${hash ? 'id="' + hash + '"' : ""}>
    <div class="aspect-ratio-holder" style="padding-bottom: ${100 / (ratios[src] || 0)}%"></div>
    <img class="thumbnail" alt="${label}" src="/img/res/20/${file}">
    ${hash && link == null ? `<a class="self-link" href="#${hash}"><i>${icon}</i> <label>Copy link to clipboard</label></a>` : ""}
  </figure>`;
  return link == null
    ? body
    : `<a href="${escapeAttribute(link)}" class="progressive-link" ${target ? 'target="' + escapeAttribute(target) + '"' : ""}>${body}</a>`;
}
