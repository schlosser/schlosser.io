import { closeHistory } from "@tiptap/pm/history";

// A story group is one ProseMirror node. It moves intact, never through
// the image/row drop handler, which would discard its caption and ID.
const groupTransfer = "application/x-travel-photo-group";

export function clearFocus(draft) {
  const element = draft.focused?.element;
  if (element) {
    element.removeAttribute("aria-pressed");
    delete element.dataset.gap;
  }
  draft.focused = null;
}

export function select(draft, selection) {
  clearFocus(draft);
  draft.focused = selection;
  const { element, gap } = selection;
  element.focus({ preventScroll: true });
  if (gap) element.dataset.gap = gap;
  else element.setAttribute("aria-pressed", "true");
  draft.render();
}

function blocks(doc) {
  const result = [];
  doc.descendants((node, pos) => {
    if (node.type.name === "section" && !node.attrs.text) return true;
    result.push({ node, pos });
    return false;
  });
  return result;
}

export function removeBlock(tr, pos, node) {
  const at = tr.doc.resolve(pos);
  const { parent } = at;
  if (
    parent.type.name === "section" &&
    parent.childCount === 1 &&
    !parent.attrs.text &&
    !parent.attrs.anchor
  )
    tr.delete(at.before(), at.after());
  else tr.delete(pos, pos + node.nodeSize);
}

export function moveGroup(state, from, to) {
  const node = state.doc.nodeAt(from);
  if (
    node?.type.name !== "photos" ||
    (to >= from && to <= from + node.nodeSize)
  )
    return;
  const tr = closeHistory(state.tr);
  removeBlock(tr, from, node);
  const position = tr.mapping.map(to);
  tr.insert(position, node);
  return { tr, position };
}

function move(draft, source, to, keyboard = false) {
  const { editor } = draft;
  if (editor.state.doc.nodeAt(source.pos) !== source.node) return;
  const result = moveGroup(editor.state, source.pos, to);
  if (!result) return;
  editor.view.dispatch(result.tr);
  if (keyboard) {
    const handle = editor.view
      .nodeDOM(result.position)
      .querySelector(".group-handle");
    handle.click();
    handle.scrollIntoView({ block: "nearest" });
  }
}

export function nudgeGroup(draft, step, pos = draft.focused.pos) {
  const list = blocks(draft.editor.state.doc);
  const index = list.findIndex((b) => b.pos === pos);
  const neighbor = list[index + step];
  if (index < 0 || !neighbor) return;
  move(
    draft,
    list[index],
    neighbor.pos + (step > 0 ? neighbor.node.nodeSize : 0),
    true,
  );
}

export function groupHandle(draft, getPos) {
  const rail = document.createElement("div");
  rail.contentEditable = "false";
  rail.className = "group-rail";
  const handle = document.createElement("button");
  handle.type = "button";
  handle.className = "group-handle";
  handle.draggable = true;
  handle.title = "Move group with caption · Drag or use ↑ and ↓";
  handle.setAttribute("aria-label", "Move photo group with caption");
  handle.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown");
  rail.append(handle);
  function source() {
    const pos = getPos();
    return { pos, node: draft.editor.state.doc.nodeAt(pos) };
  }
  handle.onclick = () =>
    select(draft, { ...source(), element: handle, kind: "group" });
  handle.onkeydown = (event) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      nudgeGroup(draft, event.key === "ArrowUp" ? -1 : 1, getPos());
    } else if (event.key === "Escape") {
      clearFocus(draft);
      draft.render();
    }
  };
  handle.ondragstart = (event) => {
    event.stopPropagation();
    event.dataTransfer.setData(groupTransfer, "move");
    event.dataTransfer.effectAllowed = "move";
    draft.movingGroup = source();
    rail.classList.add("moving");
    clearFocus(draft);
    draft.render();
  };
  handle.ondragend = () => {
    rail.classList.remove("moving");
    draft.movingGroup = null;
  };
  return rail;
}

// Capture before individual photo drop zones, including when the pointer
// is over a caption, a paragraph, or the whitespace between sections.
export function bindGroupDrop(draft, canvas) {
  const marker = document.createElement("div");
  marker.className = "group-drop";
  const { view } = draft.editor;
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  function target(event) {
    const y = event.clientY;
    const onHandle = event.target.closest(".group-handle");
    let nearest;
    for (const { node, pos } of blocks(view.state.doc)) {
      const element = view.nodeDOM(pos);
      if (!element) continue;
      const rect = element.getBoundingClientRect();
      const distance = Math.max(rect.top - y, y - rect.bottom, 0);
      if (nearest && distance >= nearest.distance) continue;
      const middle = rect.top + rect.height / 2;
      // Dropping one handle onto its neighbor should reorder in either
      // direction, even though both handles sit near their group's top.
      const after =
        element.contains(onHandle) || Math.abs(y - middle) < rect.height * 0.12
          ? pos > draft.movingGroup.pos
          : y > middle;
      nearest = {
        distance,
        pos: after ? pos + node.nodeSize : pos,
        rect,
        after,
      };
      if (!distance) break;
    }
    return nearest;
  }
  function handle(event) {
    const source = draft.movingGroup;
    if (!source || !event.dataTransfer.types.includes(groupTransfer)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
    const container = canvas.getBoundingClientRect();
    // A sticky handle sits just inside the viewport. Starting a drag
    // there must not shift the intended destination under the pointer.
    if (event.type === "dragover" && !event.target.closest(".group-handle")) {
      if (event.clientY < container.top + 18) canvas.scrollTop -= 16;
      if (event.clientY > container.bottom - 18) canvas.scrollTop += 16;
    }
    const dest = target(event);
    if (event.type === "drop") {
      marker.remove();
      draft.movingGroup = null;
      if (dest) move(draft, source, dest.pos);
      return;
    }
    if (
      !dest ||
      (dest.pos >= source.pos && dest.pos <= source.pos + source.node.nodeSize)
    ) {
      marker.remove();
      return;
    }
    const y = dest.after ? dest.rect.bottom + 12 : dest.rect.top - 12;
    marker.style.top = y - container.top + canvas.scrollTop + "px";
    marker.style.left = dest.rect.left - container.left + "px";
    marker.style.width = dest.rect.width + "px";
    if (!marker.isConnected) canvas.append(marker);
  }
  canvas.addEventListener("dragover", handle, options);
  canvas.addEventListener("drop", handle, options);
  canvas.addEventListener(
    "dragleave",
    (event) => {
      if (!canvas.contains(event.relatedTarget)) marker.remove();
    },
    options,
  );
  canvas.addEventListener("dragend", () => marker.remove(), options);
  return () => {
    controller.abort();
    marker.remove();
  };
}
