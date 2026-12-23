import { propose, kebab } from "./names.mjs";

let token = sessionStorage.travelToken;
let renewing;
async function startSession(code = "") {
  const data = await api("session", code);
  sessionStorage.travelToken = token = data.token;
  sessionStorage.vision = String(data.vision);
}

// Keep the open document and pending File objects alive across a dev
// server restart. All blocked requests wait on a single author prompt.
async function renew() {
  try {
    return await startSession();
  } catch (error) {
    if (error.status !== 401) throw error;
  }
  const dialog = document.createElement("dialog");
  dialog.innerHTML =
    '<form><h2>Unlock this session</h2><p>Read your task access code with</p><code>cat /data/schlosser-travel/access</code><label>Access code<input type="password" name="code" required></label><div role="alert"></div><button class="primary">Continue</button></form>';
  document.getElementById("studio").append(dialog);
  dialog.showModal();
  try {
    await new Promise((resolve, reject) => {
      dialog.oncancel = () =>
        reject(Error("Session expired. Retry to unlock."));
      dialog.querySelector("form").onsubmit = async (e) => {
        e.preventDefault();
        try {
          await startSession(e.target.elements.code.value);
          resolve();
        } catch (error) {
          dialog.querySelector("[role=alert]").textContent = error.message;
        }
      };
    });
  } finally {
    dialog.remove();
  }
}
function refresh(previous) {
  if (previous !== token) return;
  return (renewing ??= renew().finally(() => (renewing = null)));
}
export async function api(route, input = {}, retry = true) {
  const previous = token;
  const result = await fetch("/__editor/" + route, {
    method: "POST",
    headers: { "x-travel-editor": route === "session" ? "start" : token },
    body: route === "session" ? input : JSON.stringify(input),
  });
  if (result.ok && route === "thumbnail") return result.blob();
  if (result.status === 401 && retry && route !== "session") {
    await refresh(previous);
    return api(route, input, false);
  }
  const data = await result.json();
  if (!result.ok)
    throw Object.assign(Error(data.error), { status: result.status });
  return data;
}
export async function login(code = "") {
  if (!token || code) await startSession(code);
}
function upload(id, file, progress, retry = true) {
  const previous = token;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/__editor/upload?id=" + id);
    xhr.setRequestHeader("x-travel-editor", token);
    xhr.upload.onprogress = (e) =>
      progress(Math.round((e.loaded / file.size) * 100));
    xhr.responseType = "json";
    xhr.onerror = () => reject(Error("Connection interrupted"));
    xhr.onload = async () => {
      if (xhr.status === 200) return resolve(xhr.response);
      if (xhr.status === 401 && retry) {
        try {
          await refresh(previous);
          return resolve(upload(id, file, progress, false));
        } catch (error) {
          return reject(error);
        }
      }
      reject(Error(xhr.response?.error || "Upload failed"));
    };
    xhr.send(file);
  });
}
export const unsorted = "Unsorted";
export const order = (a, b) =>
  a.captured && b.captured
    ? a.captured - b.captured || byName(a, b)
    : a.captured
      ? -1
      : b.captured
        ? 1
        : byName(a, b);
const byName = (a, b) =>
  a.original.localeCompare(b.original, undefined, { numeric: true });

export class Draft {
  files = new Map();
  urls = new Map();
  queue = [];
  thumbnails = [];
  prepared = new Map();
  decoding = 0;
  progress = new Map();
  undo = [];
  redo = [];
  active = 0;
  dirty = false;
  status = "Saved";
  constructor(data, render) {
    Object.assign(this, data);
    this.render = () => {
      if (!this.frame)
        this.frame = requestAnimationFrame(() => {
          this.frame = null;
          render();
        });
    };
    for (const item of this.tray.items)
      if (!item.hash && !item.published)
        item.error = "Choose the original to retry";
    for (const item of this.tray.items)
      if (item.publicPath)
        this.urls.set(item.id, "/img/res/400/" + item.publicPath);
    this.restore();
  }
  get identity() {
    return { id: this.id, revision: this.revision };
  }
  get groups() {
    return [unsorted, ...this.tray.groups];
  }
  get ordered() {
    return this.groups.flatMap((group) =>
      this.tray.items.filter((i) => i.group === group),
    );
  }
  get selection() {
    return this.ordered.filter((i) => this.tray.selected.includes(i.id));
  }
  get used() {
    const refs = new Set([this.meta.featured_image, this.meta.hero_image]);
    this.editor?.state.doc.descendants((n) => {
      if (n.type.name === "photos")
        for (const p of n.attrs.rows.flat()) refs.add(p.src);
    });
    return refs;
  }
  src(item, cover = false) {
    if (item.publicPath) return cover ? item.publicPath : "./" + item.original;
    if (!item.published) return "@" + item.id;
    return (
      (cover ? this.meta.imageRoot + "/" : "./") + item.name + "." + item.ext
    );
  }
  image(src, cover = false) {
    if (!src) return "";
    if (src.startsWith("@")) {
      this.enlarge(src.slice(1));
      return this.urls.get(src.slice(1)) || "";
    }
    if (!/^[\p{L}\d./_-]+$/u.test(src) || src.includes("..")) return "";
    return (
      "/img/res/800/" +
      (cover ? "" : this.meta.imageRoot + "/") +
      src.replace(/^\.\//, "")
    );
  }
  large = new Set();
  highQueue = [];
  highActive = 0;
  enlarge(id) {
    const item = this.tray.items.find((i) => i.id === id);
    if (!item?.hash || this.large.has(id)) return;
    this.large.add(id);
    this.highQueue.push(item);
    if (this.highActive < 3) this.highWorker();
  }
  async highWorker() {
    this.highActive++;
    while (this.highQueue.length) {
      const item = this.highQueue.shift();
      try {
        this.show(
          item,
          await api("thumbnail", { id: this.id, hash: item.hash, large: true }),
        );
      } catch {
        this.large.delete(item.id);
      }
    }
    this.highActive--;
  }
  async restore() {
    const queue = this.tray.items.filter((i) => i.hash);
    const worker = async () => {
      while (queue.length) {
        const item = queue.shift();
        if (this.large.has(item.id)) continue;
        try {
          const blob = await api("thumbnail", { id: this.id, hash: item.hash });
          if (!this.large.has(item.id)) this.show(item, blob);
        } catch {
          item.error = "Could not load image";
          this.render();
        }
      }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
  }
  show(item, blob) {
    if (this.urls.has(item.id)) URL.revokeObjectURL(this.urls.get(item.id));
    this.urls.set(item.id, URL.createObjectURL(blob));
    this.refreshImages?.();
    this.render();
  }
  change() {
    this.dirty = true;
    this.status = "Unsaved";
    this.render();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush().catch(() => {}), 750);
    this.deadline ??= setTimeout(() => this.flush().catch(() => {}), 5000);
  }
  async flush() {
    clearTimeout(this.timer);
    clearTimeout(this.deadline);
    this.deadline = null;
    if (this.saving) {
      await this.saving;
      return this.flush();
    }
    if (!this.dirty) return;
    this.status = "Saving…";
    this.dirty = false;
    this.render();
    const { id, base, slug, revision, meta, tray } = this;
    this.saving = api("save", {
      id,
      base,
      slug,
      revision,
      meta,
      tray,
      doc: this.editor?.getJSON() ?? this.doc,
    })
      .then((data) => {
        this.revision = data.revision;
        this.previous = true;
        this.status = this.dirty ? "Unsaved" : "Saved";
        this.error = null;
      })
      .catch((error) => {
        this.error = error.message;
        this.status = error.status === 409 ? "Conflict" : "Save failed";
        this.dirty = true;
        throw error;
      })
      .finally(() => {
        this.saving = null;
        this.render();
      });
    await this.saving;
    if (this.dirty) return this.flush();
  }
  snapshot() {
    const { groups, items, selected, manual } = this.tray;
    return structuredClone({
      groups,
      selected,
      manual,
      items: items.map(({ id, name, group, locked }) => ({
        id,
        name,
        group,
        locked,
      })),
    });
  }
  remember() {
    this.undo.push(this.snapshot());
    if (this.undo.length > 80) this.undo.shift();
    this.redo = [];
  }
  removeSelected() {
    const used = this.used;
    const selection = this.selection;
    const removed = selection.filter(
      (i) =>
        !i.published &&
        !this.progress.has(i.id) &&
        !used.has(this.src(i)) &&
        !used.has(this.src(i, true)),
    );
    if (removed.length !== selection.length) {
      this.notice =
        "Kept photos that are published, still uploading, or used in the story or cover.";
      this.render();
    }
    if (!removed.length) return;
    this.remember();
    // Keep the originals in private history. Never remove public files or
    // drop a live story reference as a side effect of a tray action.
    this.undo.at(-1).removed = removed;
    this.tray.items = this.tray.items.filter((item) => !removed.includes(item));
    this.clearSelection();
    this.change();
  }
  history(reverse = false) {
    const history = reverse ? this.redo : this.undo;
    if (!history.length) return;
    const { removed = [], ...previous } = history.at(-1);
    const used = this.used;
    if (
      reverse &&
      removed.some((i) => used.has(this.src(i)) || used.has(this.src(i, true)))
    ) {
      this.notice =
        "Remove the photo from the story or cover before removing it from the tray.";
      this.render();
      return;
    }
    history.pop();
    (reverse ? this.undo : this.redo).push({ ...this.snapshot(), removed });
    const items = this.tray.items.filter((i) => !removed.includes(i));
    if (!reverse) {
      const taken = new Set(items.map((i) => i.name));
      for (const item of removed) {
        if (item.hash && items.some((i) => i.hash === item.hash)) continue;
        if (taken.has(item.name)) {
          previous.items.find((i) => i.id === item.id).name = propose(
            "",
            item.name,
            taken,
          );
        }
        items.push(item);
      }
    }
    const restored = previous.items.flatMap((saved) => {
      const item = items.find((i) => i.id === saved.id);
      return item ? [Object.assign(item, saved)] : [];
    });
    for (const extra of items)
      if (!restored.includes(extra)) {
        if (!previous.groups.includes(extra.group)) extra.group = unsorted;
        restored.push(extra);
      }
    this.tray = {
      ...previous,
      items: restored,
      selected: previous.selected.filter((id) =>
        restored.some((i) => i.id === id),
      ),
    };
    this.change();
  }
  clearSelection() {
    this.tray.selected = [];
    this.last = null;
  }
  select(item, shift) {
    const { selected } = this.tray;
    const a = this.ordered.findIndex((i) => i.id === this.last);
    const b = this.ordered.indexOf(item);
    if (shift && a >= 0)
      this.tray.selected = this.ordered
        .slice(Math.min(a, b), Math.max(a, b) + 1)
        .map((i) => i.id);
    else {
      this.last = item.id;
      this.tray.selected = selected.includes(item.id)
        ? selected.filter((id) => id !== item.id)
        : [...selected, item.id];
    }
    this.change();
  }
  move(ids, group, before) {
    if (!ids.length || ids.includes(before)) return;
    const moving = this.ordered.filter((i) => ids.includes(i.id));
    if (!moving.length) return;
    this.remember();
    const rest = this.tray.items.filter((i) => !ids.includes(i.id));
    moving.forEach((i) => (i.group = group));
    rest.splice(
      before ? rest.findIndex((i) => i.id === before) : rest.length,
      0,
      ...moving,
    );
    this.tray.items = rest;
    this.tray.manual = true;
    this.clearSelection();
    this.change();
  }
  add(files, group = unsorted) {
    const used = new Set([
      ...this.reserved,
      ...this.tray.items.map((i) => i.name),
    ]);
    for (const file of files) {
      if (
        !/\.(jpe?g|png|gif)$/i.test(file.name) ||
        file.size > 40 * 1024 ** 2
      ) {
        this.notice = "Choose JPEG, PNG or GIF files up to 40 MB.";
        continue;
      }
      let item = this.tray.items.find(
        (i) =>
          !i.hash &&
          i.error &&
          i.original === file.name &&
          i.size === file.size,
      );
      if (!item) {
        const id = crypto.randomUUID();
        const name = propose(
          "",
          kebab(file.name.replace(/\.[^.]+$/, "")).slice(0, 60),
          used,
        );
        item = {
          id,
          name,
          group,
          original: file.name,
          size: file.size,
          ext: file.name.split(".").at(-1).toLowerCase().replace("jpeg", "jpg"),
        };
        this.tray.items.push(item);
      }
      this.files.set(item.id, file);
      this.retry(item);
    }
    this.change();
  }
  retry(item) {
    delete item.error;
    this.queue.push(item);
    this.prepared.set(
      item.id,
      new Promise((resolve) => this.thumbnails.push({ item, resolve })),
    );
    if (this.decoding < 2) this.decode();
    this.progress.set(item.id, 0);
    this.render();
    if (this.active < 3) this.worker();
  }
  async decode() {
    this.decoding++;
    const worker = new Worker("/__editor/worker.js");
    while (this.thumbnails.length) {
      const { item, resolve } = this.thumbnails.shift(),
        file = this.files.get(item.id);
      const { thumb, hash } = await new Promise((done) => {
        worker.onmessage = (e) => done(e.data);
        worker.onerror = () => done({});
        worker.postMessage(file);
      });
      resolve(hash);
      if (thumb && !this.large.has(item.id) && this.tray.items.includes(item))
        this.show(item, thumb);
    }
    worker.terminate();
    this.decoding--;
  }
  async worker() {
    this.active++;
    while (this.queue.length) {
      const item = this.queue.shift(),
        file = this.files.get(item.id);
      try {
        const hash = await this.prepared.get(item.id);
        this.prepared.delete(item.id);
        const existing = hash && this.tray.items.find((i) => i.hash === hash);
        const data =
          existing ||
          (await upload(this.id, file, (n) => {
            this.progress.set(item.id, n);
            this.render();
          }));
        const duplicate = this.tray.items.find((i) => i.hash === data.hash);
        if (duplicate) {
          if (this.urls.has(item.id))
            URL.revokeObjectURL(this.urls.get(item.id));
          this.urls.delete(item.id);
          this.notice = "Skipped duplicate of " + duplicate.original;
          this.tray.items = this.tray.items.filter((i) => i !== item);
          this.tray.selected = this.tray.selected.filter(
            (id) => id !== item.id,
          );
        } else {
          Object.assign(item, data);
          if (
            (!this.urls.has(item.id) || data.ext === "gif") &&
            !this.large.has(item.id)
          ) {
            const preview = await api("thumbnail", {
              id: this.id,
              hash: data.hash,
            });
            if (!this.large.has(item.id)) this.show(item, preview);
          }
          if (!this.tray.manual) this.tray.items.sort(order);
        }
        this.files.delete(item.id);
      } catch (error) {
        item.error = error.message;
      }
      this.progress.delete(item.id);
      this.change();
    }
    this.active--;
    this.render();
  }
}
