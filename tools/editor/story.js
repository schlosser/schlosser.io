import { clearFocus, groupHandle, removeBlock, select } from "./groups.js";
import { Fragment } from "@tiptap/pm/model";
import { Editor, Node, Extension } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { TextSelection } from "@tiptap/pm/state";
import { closeHistory } from "@tiptap/pm/history";

const key = { default: null, rendered: false, keepOnSplit: false };
const sourceKeys = Extension.create({
  name: "sourceKeys",
  addGlobalAttributes() {
    return [{ types: ["paragraph", "heading"], attributes: { key } }];
  },
});
const section = Node.create({
  name: "section",
  group: "block",
  content: "block*",
  isolating: true,
  addAttributes: () => ({
    key,
    text: { default: false },
    anchor: { default: null },
  }),
  renderHTML: ({ node }) => [
    "div",
    { class: node.attrs.text ? "prose-section" : "photo-section" },
    0,
  ],
});
const locked = Node.create({
  name: "locked",
  group: "block",
  atom: true,
  selectable: true,
  addAttributes: () => ({ key, raw: { default: "" } }),
  renderHTML: ({ node }) => [
    "details",
    { class: "locked" },
    ["summary", {}, "Preserved MDX · read only"],
    ["pre", {}, node.attrs.raw],
  ],
});
export const transfer = "application/x-travel-photos";
export function drag(event, payload) {
  event.dataTransfer.setData(transfer, JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "copyMove";
}
export const data = (event) =>
  JSON.parse(event.dataTransfer.getData(transfer) || "null");
const width = (row) => ["", "xl", "large", "small"][row.length];
const widths = (attrs) => attrs.sizes?.split(" ") ?? attrs.rows.map(width);
function photos(draft) {
  return Node.create({
    name: "photos",
    group: "block",
    content: "inline*",
    isolating: true,
    defining: true,
    addAttributes: () => ({
      key,
      rows: { default: [] },
      sizes: { default: null },
      photoId: { default: null },
    }),
    renderHTML: () => ["div", { "data-photos": "" }, 0],
    addNodeView() {
      return ({ node, getPos }) => {
        const dom = document.createElement("div"),
          grid = document.createElement("div"),
          contentDOM = document.createElement("h5");
        dom.className = "story-photos";
        grid.contentEditable = "false";
        grid.className = "image-set";
        contentDOM.dataset.placeholder = "Write a caption…";
        contentDOM.setAttribute("aria-label", "Caption");
        const rail = groupHandle(draft, getPos);
        dom.append(rail, grid, contentDOM);
        node.attrs.rows.forEach((row, r) => {
          const line = document.createElement("div");
          line.className = widths(node.attrs)[r];
          grid.append(line);
          row.forEach((photo, c) => {
            const tile = document.createElement("figure"),
              img = document.createElement("img");
            const location = () => ({ pos: getPos(), r, c });
            tile.tabIndex = 0;
            tile.draggable = true;
            tile.setAttribute("role", "button");
            tile.setAttribute(
              "aria-label",
              "Edit photo " + (photo.alt || photo.src.split("/").pop()),
            );
            tile.onclick = () => focusPhoto(draft, location());
            tile.setAttribute(
              "aria-keyshortcuts",
              "ArrowLeft ArrowRight Delete Backspace",
            );
            tile.onkeydown = (e) => photoKey(draft, location(), e);
            tile.ondragstart = (e) => drag(e, { from: location() });
            const zone = (e) => {
              const rect = tile.getBoundingClientRect(),
                y = (e.clientY - rect.top) / rect.height;
              return y < 0.24
                ? "above"
                : y > 0.76
                  ? "below"
                  : e.clientX - rect.left < rect.width / 2
                    ? "left"
                    : "right";
            };
            tile.ondragover = (e) => {
              if (!e.dataTransfer.types.includes(transfer)) return;
              e.preventDefault();
              e.stopPropagation();
              tile.dataset.drop = zone(e);
            };
            tile.ondragleave = () => delete tile.dataset.drop;
            tile.ondrop = (e) => {
              if (!e.dataTransfer.types.includes(transfer)) return;
              e.preventDefault();
              e.stopPropagation();
              delete tile.dataset.drop;
              place(draft, data(e), location(), zone(e));
            };
            const publicPath =
              draft.meta.imageRoot + "/" + photo.src.replace(/^\.\//, "");
            const upload =
              photo.src.startsWith("@") &&
              draft.tray.items.find((i) => i.id === photo.src.slice(1));
            const ratio =
              draft.aspect[publicPath] || upload?.width / upload?.height;
            if (ratio) img.style.aspectRatio = String(ratio);
            if (upload)
              tile.setAttribute(
                "aria-label",
                "Edit photo " + (photo.alt || upload.name),
              );
            img.alt = photo.alt || "";
            img.dataset.source = photo.src;
            img.draggable = false;
            img.loading = "lazy";
            const url = draft.image(photo.src);
            if (url) img.src = url;
            tile.append(img);
            line.append(tile);
          });
        });
        return {
          dom,
          contentDOM,
          stopEvent: (e) => grid.contains(e.target) || rail.contains(e.target),
          ignoreMutation: (m) =>
            m.type !== "selection" &&
            (grid.contains(m.target) || rail.contains(m.target)),
        };
      };
    },
  });
}

export function neighbor(rows, r, c, direction) {
  if (rows[r][c + direction]) return { r, c: c + direction };
  const next = rows[r + direction];
  if (next) return { r: r + direction, c: direction > 0 ? 0 : next.length - 1 };
}

function focusPhoto(draft, target, split = false) {
  const { pos, r, c } = target;
  const { view } = draft.editor;
  const node = view.state.doc.nodeAt(pos);
  const element = view.nodeDOM(pos).querySelector(".image-set").children[r]
    .children[c];
  const gap =
    split && (c + 1 === node.attrs.rows[r].length ? "below" : "right");
  select(draft, {
    pos,
    r,
    c,
    node,
    photo: node.attrs.rows[r][c],
    element,
    gap,
  });
  if (
    element.getBoundingClientRect().bottom < 0 ||
    element.getBoundingClientRect().top > window.innerHeight
  )
    element.scrollIntoView({ block: "nearest" });
}

function photoKey(draft, target, event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing)
    return;
  const { pos, r, c } = target;
  const current =
    draft.focused?.element === event.currentTarget ? draft.focused : null;
  const rows = draft.editor.state.doc.nodeAt(pos).attrs.rows;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const right = event.key === "ArrowRight";
    const adjacent = neighbor(rows, r, c, right ? 1 : -1);
    if (right && adjacent)
      focusPhoto(
        draft,
        current?.gap ? { pos, ...adjacent } : target,
        !current?.gap,
      );
    if (!right && current?.gap) focusPhoto(draft, target);
    else if (!right && adjacent) focusPhoto(draft, { pos, ...adjacent }, true);
  } else if (event.key === "Enter" || event.key === " ") {
    if (current?.gap && !event.repeat) photoAction(draft, "split after");
    else if (!current) focusPhoto(draft, target);
  } else if (event.key === "Escape") {
    clearFocus(draft);
    draft.render();
  } else if (event.key === "Delete" || event.key === "Backspace") {
    if (current && !current.gap && !event.repeat) photoAction(draft, "remove");
  } else return;
  event.preventDefault();
  event.stopPropagation();
}

function group(node) {
  const { rows, sizes } = node.attrs;
  return {
    ...node.attrs,
    rows: rows.map((row) => row.slice()),
    widths: sizes ? widths(node.attrs) : null,
  };
}
function attrs(g) {
  const { widths, ...rest } = g;
  return { ...rest, sizes: widths?.join(" ") ?? null };
}
function remove(g, r, c) {
  const photo = g.rows[r].splice(c, 1)[0];
  if (!g.rows[r].length) {
    g.rows.splice(r, 1);
    g.widths?.splice(r, 1);
  }
  return photo;
}
function replace(tr, pos, node, g) {
  if (!g.rows.length) removeBlock(tr, pos, node);
  else tr.setNodeMarkup(pos, undefined, attrs(g));
}
function finish(draft, tr) {
  clearFocus(draft);
  draft.editor.view.dispatch(tr);
  draft.render();
}
function warn(draft, text) {
  draft.notice = text;
  draft.render();
}
function trayPhotos(draft, ids) {
  const items = draft.ordered.filter((i) => ids.includes(i.id));
  if (!items.length || items.some((i) => !i.hash && !i.published)) {
    warn(draft, "Wait for the selected photos to finish uploading.");
    return [];
  }
  return items.map((i) => ({ src: draft.src(i), alt: "" }));
}
function rowsFor(images, count = 2) {
  const rows = [];
  for (let i = 0; i < images.length; i += count)
    rows.push(images.slice(i, i + count));
  return rows;
}
export function place(draft, payload, target, zone) {
  const { state } = draft.editor,
    tr = closeHistory(state.tr);
  const { pos, r, c } = target,
    node = state.doc.nodeAt(pos);
  const g = group(node);
  const from = payload.from;
  let images;
  if (from) {
    const origin = state.doc.nodeAt(from.pos);
    const old = from.pos === pos ? g : group(origin);
    images = [remove(old, from.r, from.c)];
    if (from.pos === pos) {
      if (
        from.r === r &&
        !old.rows[r]?.includes(node.attrs.rows[r][c]) &&
        from.c === c
      )
        return;
      const item = node.attrs.rows[r][c];
      target.r = g.rows.findIndex((row) => row.includes(item));
      if (target.r < 0) return;
      target.c = g.rows[target.r].indexOf(item);
    } else {
      if (!old.rows.length && (origin.content.size || origin.attrs.photoId))
        return warn(
          draft,
          "Merge the groups first to keep the caption and anchor.",
        );
      replace(tr, from.pos, origin, old);
    }
  } else images = trayPhotos(draft, payload.ids);
  if (!images.length) return;
  const row = g.rows[target.r];
  if (zone === "left" || zone === "right") {
    row.splice(
      target.c + Number(zone === "right"),
      0,
      ...images.splice(0, 3 - row.length),
    );
  }
  if (images.length) {
    const index = target.r + Number(zone !== "above");
    const added = rowsFor(images, 3);
    g.rows.splice(index, 0, ...added);
    g.widths?.splice(index, 0, ...added.map(width));
  }
  replace(tr, tr.mapping.map(pos), node, g);
  if (!from) draft.clearSelection();
  finish(draft, tr);
}
export function photoAction(draft, action, value) {
  const { state } = draft.editor,
    tr = closeHistory(state.tr);
  const { pos, node, r, c } = draft.focused;
  if (state.doc.nodeAt(pos) !== node)
    return warn(draft, "Select the photo again.");
  const g = group(node),
    row = g.rows[r];
  if (action === "merge") {
    const positions = [];
    state.doc.descendants((n, p) => {
      if (n.type.name === "photos") positions.push(p);
    });
    const nextPos = positions[positions.indexOf(pos) + 1];
    if (nextPos == null) return warn(draft, "No following photo group.");
    const next = state.doc.nodeAt(nextPos);
    if (next.attrs.photoId)
      return warn(draft, "This group has a published ID. Keep it separate.");
    if (
      next.content.size &&
      node.content.size &&
      !confirm(
        "Keep both captions, joined with a space? Cancel to leave the groups separate.",
      )
    )
      return;
    if (
      nextPos !== pos + node.nodeSize &&
      !confirm(
        "Move the next photo group here, across the intervening content?",
      )
    )
      return;
    const caption =
      node.content.size && next.content.size
        ? node.content
            .append(Fragment.from(state.schema.text(" ")))
            .append(next.content)
        : node.content.append(next.content);
    if (g.widths || next.attrs.sizes)
      g.widths = [...widths(node.attrs), ...widths(next.attrs)];
    g.rows.push(...next.attrs.rows);
    removeBlock(tr, nextPos, next);
    tr.replaceWith(
      pos,
      pos + node.nodeSize,
      node.type.create(attrs(g), caption),
    );
  } else if (
    action === "split group" ||
    action === "split after" ||
    action === "split before"
  ) {
    // Keep the original rich caption, ID and source range on the first
    // group. An explicit gap can split between rows or inside one row.
    const after =
      action === "split after" || (action === "split group" && !r && !c);
    if (!neighbor(g.rows, r, c, after ? 1 : -1)) return;
    const column = c + Number(after);
    const index = column ? r + 1 : r;
    const rows = g.rows.splice(index);
    const nextWidths = g.widths?.splice(index);
    if (column && column < row.length) {
      const tail = row.splice(column);
      rows.unshift(tail);
      if (g.widths) {
        g.widths[r] = width(row);
        nextWidths.unshift(width(tail));
      }
    }
    const sizes = nextWidths?.join(" ") ?? null;
    tr.insert(pos + node.nodeSize, node.type.create({ rows, sizes }));
    replace(tr, pos, node, g);
  } else {
    if (action === "alt") row[c] = { ...row[c], alt: value };
    if (action === "remove") remove(g, r, c);
    if (action === "left" || action === "right") {
      const index = c + (action === "left" ? -1 : 1);
      if (!row[index]) return warn(draft, "This is the edge of the row.");
      [row[c], row[index]] = [row[index], row[c]];
    }
    if (action === "up" || action === "down") {
      const index = r + (action === "up" ? -1 : 1);
      if (!g.rows[index]) return warn(draft, "This is the edge of the group.");
      [g.rows[r], g.rows[index]] = [g.rows[index], row];
      if (g.widths)
        [g.widths[r], g.widths[index]] = [g.widths[index], g.widths[r]];
    }
    if (action === "split row") {
      if (row.length < 2)
        return warn(draft, "Select a row with at least two photos.");
      const part = row.splice(c || 1);
      g.rows.splice(r + 1, 0, part);
      g.widths?.splice(r + 1, 0, width(part));
    }
    if (action === "join") {
      const next = g.rows[r + 1];
      if (!next || next.length + row.length > 3)
        return warn(draft, "The next row must fit within three photos.");
      row.push(...g.rows.splice(r + 1, 1)[0]);
      g.widths?.splice(r + 1, 1);
    }
    if (action === "width") {
      g.widths ??= g.rows.map(width);
      g.widths[r] = value;
    }
    replace(tr, pos, node, g);
  }
  finish(draft, tr);
}
export function insert(draft, ids, count = 2, heading = "", at) {
  const images = trayPhotos(draft, ids);
  if (!images.length) return;
  const { state } = draft.editor;
  const $pos = at == null ? state.selection.$from : state.doc.resolve(at);
  const inGroup =
    $pos.depth === 2 && $pos.parent.type.name === "photos" && !heading;
  const index = $pos.depth ? $pos.after(inGroup ? 2 : 1) : $pos.pos;
  const group = state.schema.nodes.photos.create({
    rows: rowsFor(images, count),
  });
  const nodes = heading
    ? [
        state.schema.nodes.heading.create(
          { level: 2 },
          state.schema.text(heading),
        ),
        group,
      ]
    : [group];
  const tr = closeHistory(state.tr);
  if (
    $pos.depth === 1 &&
    $pos.parent.type.name === "paragraph" &&
    !$pos.parent.content.size
  )
    tr.replaceWith($pos.before(), index, nodes);
  else tr.insert(index, nodes);
  const end = tr.mapping.map(index);
  tr.setSelection(TextSelection.create(tr.doc, end - 1));
  draft.clearSelection();
  finish(draft, tr.scrollIntoView());
  draft.editor.view.focus();
}
export function paragraph(draft) {
  const { state } = draft.editor,
    $pos = state.selection.$from;
  const tr = state.tr;
  let pos = $pos.depth ? $pos.after(1) : $pos.pos;
  // Enter inside a reopened photo section puts prose between the sets.
  if (
    $pos.depth === 2 &&
    $pos.parent.type.name === "photos" &&
    !$pos.node(1).attrs.anchor &&
    !$pos.node(1).attrs.text &&
    $pos.after(2) < $pos.end(1)
  ) {
    const split = $pos.after(2);
    tr.split(split);
    pos = split + 1;
  }
  tr.insert(pos, state.schema.nodes.paragraph.create());
  tr.setSelection(TextSelection.create(tr.doc, pos + 1));
  finish(draft, tr.scrollIntoView());
  draft.editor.view.focus();
}
export function start(draft, element) {
  const editor = new Editor({
    element,
    content: draft.doc,
    enableContentCheck: true,
    extensions: extensions(draft),
    editorProps: {
      attributes: { "aria-label": "Travel story", role: "textbox" },
      handleKeyDown(view, event) {
        if (
          event.key === "Enter" &&
          view.state.selection.$from.parent.type.name === "photos"
        ) {
          paragraph(draft);
          return true;
        }
        return false;
      },
      handleDrop(view, event) {
        if (!event.dataTransfer.types.includes(transfer)) return false;
        const payload = data(event);
        const hit = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        });
        if (payload.ids) insert(draft, payload.ids, 2, "", hit?.pos);
        else if (payload.from) {
          const { pos, r, c } = payload.from;
          const node = view.state.doc.nodeAt(pos),
            g = group(node);
          const photo = remove(g, r, c);
          if (!g.rows.length && (node.content.size || g.photoId)) {
            warn(draft, "Keep a photo with this caption or anchor.");
            return true;
          }
          const tr = closeHistory(view.state.tr),
            $hit = view.state.doc.resolve(
              hit?.pos ?? view.state.doc.content.size,
            );
          const index = $hit.depth ? $hit.after(1) : $hit.pos;
          replace(tr, pos, node, g);
          tr.insert(
            tr.mapping.map(index),
            node.type.create({ rows: [[photo]] }),
          );
          finish(draft, tr);
        }
        return true;
      },
    },
    onUpdate() {
      clearFocus(draft);
      draft.change();
    },
    onSelectionUpdate() {
      draft.render();
    },
  });
  draft.editor = editor;
  draft.refreshImages = () =>
    element.querySelectorAll("img[data-source]").forEach((img) => {
      const src = draft.image(img.dataset.source);
      if (src && img.getAttribute("src") !== src) img.src = src;
    });
  return editor;
}

export function extensions(draft) {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3] },
      link: false,
      underline: false,
      code: false,
      blockquote: false,
      codeBlock: false,
      bulletList: false,
      orderedList: false,
      listItem: false,
      listKeymap: false,
      horizontalRule: false,
      strike: false,
      hardBreak: false,
      trailingNode: false,
    }),
    Link.extend({
      addAttributes() {
        return { ...this.parent(), ref: { default: null } };
      },
    }).configure({
      openOnClick: false,
      autolink: false,
      HTMLAttributes: { target: null, rel: null, class: null },
    }),
    sourceKeys,
    section,
    locked,
    photos(draft),
  ];
}
