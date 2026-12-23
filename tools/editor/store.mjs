import {
  readFile,
  writeFile,
  mkdir,
  readdir,
  rm,
  mkdtemp,
} from "node:fs/promises";
import { existsSync, mkdirSync, readFileSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { homedir, tmpdir } from "node:os";
import { stringify } from "yaml";
import { check, read, write, compile, pathOK, split } from "./document.mjs";
import { digest, hashOK, privateWrite, recordFor } from "./images.mjs";
import { anchor } from "../../src/lib/anchor.mjs";
import {
  imagePlan,
  installation,
  mergeSources,
  plain,
  prepareImages,
} from "./site.mjs";

const text = (path) => readFileSync(path, "utf8");
const json = (path) => JSON.parse(text(path));
const uuid = () => crypto.randomUUID();
const validId = (id) => typeof id === "string" && /^[a-f0-9-]{36}$/.test(id);
const slugOK = (s) =>
  typeof s === "string" &&
  /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) &&
  s.length <= 120;
const conflict = "This draft changed elsewhere. Reopen it before continuing.";
const root = () =>
  resolve(
    (process.env.NITESHIFT_TASK_ID ? "/data" : process.env.XDG_DATA_HOME) ||
      resolve(homedir(), ".local/share"),
    "schlosser-travel",
  );
const content = "src/content/travel/";
const assets = "_img/res/";
const ratios = "src/generated/ratios.json";
const file = (slug) => content + slug + ".mdx";
const rev = (path) => (existsSync(path) ? digest(text(path)) : null);
function mapImages(meta, doc, convert) {
  for (const key of ["featured_image", "hero_image"])
    if (meta[key]) meta[key] = convert(meta[key], true);
  function visit(n) {
    if (n.type === "photos")
      for (const p of n.attrs.rows.flat()) p.src = convert(p.src, false);
    n.content?.forEach(visit);
  }
  visit(doc);
}
function location(meta, item, absolute) {
  if (item.publicPath)
    return absolute
      ? item.publicPath
      : "./" + item.publicPath.slice(meta.imageRoot.length + 1);
  const name = item.name + "." + item.ext;
  return absolute ? meta.imageRoot + "/" + name : "./" + name;
}

function initialTray(source) {
  const published = {},
    items = [],
    groups = [];
  const { meta, photos } = compile(source);
  const sources = new Set([
    ...photos.map((i) => i.src),
    meta.featured_image,
    meta.hero_image,
  ]);
  for (const src of sources) {
    if (!src?.startsWith(meta.imageRoot + "/") || !pathOK(src)) continue;
    const id = uuid(),
      original = src.slice(meta.imageRoot.length + 1);
    const ext = original.split(".").at(-1),
      name = original.slice(0, -ext.length - 1);
    const group = "On site";
    published[id] = src;
    items.push({
      id,
      name,
      ext,
      original,
      publicPath: src,
      published: true,
      group,
    });
  }
  if (items.length) groups.push("On site");
  return { published, tray: { groups, items, selected: [] } };
}

async function validateTray(dir, tray, published) {
  check(
    Array.isArray(tray.groups) &&
      Array.isArray(tray.items) &&
      Array.isArray(tray.selected),
  );
  check(
    tray.groups.every(
      (g) => typeof g === "string" && g.trim() && g.length <= 120,
    ) && new Set(tray.groups).size === tray.groups.length,
    "Invalid group",
  );
  const used = new Set(),
    ids = new Set(),
    hashes = new Set(),
    uploads = [];
  for (const item of tray.items) {
    check(validId(item.id) && !ids.has(item.id), "Invalid photo ID");
    check(
      item.group === "Unsorted" || tray.groups.includes(item.group),
      "Invalid photo group",
    );
    ids.add(item.id);
    if (item.publicPath) {
      check(
        published[item.id] === item.publicPath && !item.hash,
        "Cannot change a published path",
      );
      continue;
    }
    check(
      slugOK(item.name) && !used.has(item.name),
      "Use unique kebab-case photo names",
    );
    used.add(item.name);
    if (item.hash) {
      check(
        hashOK(item.hash) && !hashes.has(item.hash),
        "Missing or duplicate upload",
      );
      hashes.add(item.hash);
      uploads.push(item);
    } else check(["png", "jpg", "gif"].includes(item.ext));
  }
  // Bound cold metadata reads on remote storage after a server restart.
  async function verifyUploads() {
    while (uploads.length) {
      const item = uploads.pop();
      const record = await recordFor(dir + "/" + item.hash);
      check(
        record.ext === item.ext && record.hash === item.hash,
        "Invalid upload",
      );
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(8, uploads.length) }, verifyUploads),
  );
}
// A single atomic pointer commits the MDX and its sidecar together. Retain
// the last revision and any open editing bases for undo/recovery.
export function workspace(path = root()) {
  mkdirSync(path, { recursive: true, mode: 0o700 });
  check(
    !realpathSync(path).startsWith(realpathSync(".") + "/") &&
      realpathSync(path) !== realpathSync("."),
    "Keep drafts outside the checkout",
  );
  const known = new Set();
  const dir = (id) => {
    check(validId(id), "Invalid draft ID");
    const folder = path + "/" + id;
    if (!known.has(id)) {
      plain(folder);
      known.add(id);
    }
    return folder;
  };
  async function load(id, version) {
    const folder = dir(id);
    const v = version ?? (await readFile(folder + "/CURRENT", "utf8"));
    check(validId(v));
    const prefix = folder + "/" + v + "/";
    const [source, side] = await Promise.all(
      ["draft.mdx", "tray.json"].map((name) => readFile(prefix + name, "utf8")),
    );
    return {
      source,
      state: JSON.parse(side),
      version: v,
      revision: digest(v + source + side),
    };
  }
  async function current({ id, revision }) {
    const item = await load(id);
    check(item.revision === revision, conflict, 409);
    return item;
  }
  async function commit(id, source, state, old) {
    const folder = dir(id),
      version = uuid(),
      dest = folder + "/" + version;
    await mkdir(dest, { mode: 0o700 });
    // Keep one immutable merge base per site revision. Older drafts can
    // recover this from their existing chain of saved MDX revisions.
    if (
      state.siteRevision &&
      state.siteRevision !== old?.state.siteRevision &&
      digest(source) === state.siteRevision
    )
      await privateWrite(
        folder + "/site-" + state.siteRevision + ".mdx",
        source,
      );
    const side = JSON.stringify({
      ...state,
      updated: Date.now(),
      previous: old?.version,
    });
    await Promise.all([
      writeFile(dest + "/draft.mdx", source, { mode: 0o600 }),
      writeFile(dest + "/tray.json", side, { mode: 0o600 }),
    ]);
    if (old) await current({ id, revision: old.revision });
    await privateWrite(folder + "/CURRENT", version);
    const revision = digest(version + source + side);
    summaries.set(
      id,
      summary(id, { source, state: JSON.parse(side), revision }),
    );
    return { revision, version };
  }
  const summaries = new Map();
  function summary(id, { source, state, revision }) {
    return {
      id,
      revision,
      slug: state.slug,
      title: split(source).meta.title,
      updated: state.updated,
      site: state.site,
      photos: state.tray.items.length,
    };
  }
  async function list() {
    const ids = (await readdir(path)).filter(validId);
    const entries = await Promise.all(
      ids.map(async (id) => {
        if (summaries.has(id)) return summaries.get(id);
        try {
          const info = summary(id, await load(id));
          summaries.set(id, info);
          return info;
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
      }),
    );
    return entries.filter(Boolean).sort((a, b) => b.updated - a.updated);
  }
  async function open({ id, slug, fresh }) {
    if (!id) {
      if (slug) {
        check(
          slugOK(slug) && existsSync(file(slug)),
          "Travel post not found",
          404,
        );
        const found = (await list()).find((d) => d.site === slug);
        if (found && !fresh) return open({ id: found.id });
      }
      id = uuid();
      mkdirSync(dir(id), { mode: 0o700 });
      const meta = {
        hero_style: "full_bleed",
        title: "",
        date: new Date().toISOString().slice(0, 10),
        cities: [],
        description: "",
        featured_image: "",
        imageRoot: "travel/untitled",
      };
      const source = slug
        ? text(file(slug))
        : "---\n" + stringify(meta) + "---\n\n";
      const initial = slug
        ? initialTray(source)
        : { tray: { groups: [], items: [], selected: [] }, published: {} };
      await commit(id, source, {
        slug: slug || "",
        site: slug,
        siteRevision: slug ? digest(source) : null,
        ...initial,
      });
    }
    const { state, source, revision, version } = await load(id);
    const { doc, meta } = read(source);
    mapImages(meta, doc, (src, abs) => {
      const item = state.tray.items.find(
        (i) => location(meta, i, abs) === src && !state.published[i.id],
      );
      return item ? "@" + item.id : src;
    });
    const dimensions = json(ratios);
    const reserved = Object.keys(dimensions)
      .filter((p) => p.startsWith(meta.imageRoot + "/"))
      .map((p) =>
        p
          .slice(meta.imageRoot.length + 1)
          .replaceAll("/", "-")
          .replace(/\.[^.]+$/, ""),
      );
    const aspect = Object.fromEntries(
      Object.values(state.published).map((src) => [src, dimensions[src]]),
    );
    return {
      id,
      revision,
      base: version,
      meta,
      doc,
      reserved,
      aspect,
      slug: state.slug,
      site: state.site,
      tray: state.tray,
      previous: !!state.previous,
    };
  }
  const bases = new Map();
  async function save(input) {
    const { id, base, slug, meta, doc, tray } = input;
    const old = await current(input);
    const { state } = old;
    check(
      !state.site || slug === state.site,
      "Published slugs are fixed to protect existing links",
    );
    check(typeof slug === "string" && slug.length <= 120);
    check(
      typeof meta.imageRoot === "string" &&
        /^travel(?:\/[a-z0-9_-]+)*$/.test(meta.imageRoot),
      "Use a folder such as travel/spain-26",
    );
    if (state.site)
      check(
        meta.imageRoot === split(old.source).meta.imageRoot,
        "Published photo folders are fixed",
      );
    await validateTray(dir(id), tray, state.published);
    // A public name collision affects Apply, never private autosave.
    for (const item of tray.items) item.published = !!state.published[item.id];
    for (const [key, path] of Object.entries(state.published)) {
      const item = tray.items.find((i) => i.id === key);
      check(
        item && location(meta, item, true) === path,
        "Cannot rename a published photo",
      );
    }
    mapImages(meta, doc, (src, abs) => {
      if (!src.startsWith("@")) return src;
      const item = tray.items.find((i) => i.id === src.slice(1));
      check(item, "Missing tray photo");
      return location(meta, item, abs);
    });
    check(validId(base));
    const key = id + "/" + base;
    if (!bases.has(key)) {
      if (bases.size >= 5) bases.delete(bases.keys().next().value);
      bases.set(key, read((await load(id, base)).source));
    }
    const source = write(bases.get(key), meta, doc, !!state.site);
    if (source !== old.source) compile(source);
    return commit(id, source, { ...state, tray, slug }, old);
  }
  async function recover(input) {
    const old = await current(input);
    check(old.state.previous, "No previous draft");
    const { source, state } = await load(input.id, old.state.previous);
    check(
      state.siteRevision === old.state.siteRevision,
      "Cannot restore across an Apply. Recover the MDX manually.",
    );
    await commit(input.id, source, state, old);
    return open(input);
  }
  async function originalSite(id, old) {
    const hash = old.state.siteRevision;
    check(hashOK(hash));
    const path = dir(id) + "/site-" + hash + ".mdx";
    if (existsSync(path)) {
      const saved = text(path);
      if (digest(saved) === hash) return saved;
    }
    const seen = new Set();
    let version = old;
    while (version && !seen.has(version.version)) {
      if (digest(version.source) === hash) return version.source;
      seen.add(version.version);
      version =
        version.state.previous && (await load(id, version.state.previous));
    }
  }

  async function sync(input) {
    const { id, siteRevision, choice } = input;
    const old = await current(input);
    const { state } = old;
    check(
      slugOK(state.site) && state.site === state.slug && hashOK(siteRevision),
    );
    const path = file(state.site);
    plain(path);
    const latest = text(path);
    check(
      digest(latest) === siteRevision && siteRevision !== state.siteRevision,
      "The post changed again. Close and review it again.",
      409,
    );
    const currentRoot = split(old.source).meta.imageRoot;
    check(
      split(latest).meta.imageRoot === currentRoot,
      "The site photo folder changed. Start a fresh copy from the title menu.",
    );
    let source = latest;
    if (choice === "draft") source = old.source;
    else if (
      choice !== "site" &&
      old.source !== latest &&
      digest(old.source) !== state.siteRevision
    ) {
      const base = await originalSite(id, old);
      if (!base)
        return {
          conflict:
            "No common save found. Choose the draft or the current site version.",
        };
      const merged = await mergeSources(old.source, base, latest);
      if (merged.conflict) return merged;
      source = merged.source;
    }
    compile(source);
    const site = initialTray(latest);
    const paths = new Set(
      state.tray.items.map((item) =>
        location({ imageRoot: currentRoot }, item, true),
      ),
    );
    for (const item of site.tray.items) {
      if (paths.has(item.publicPath)) continue;
      if (!state.tray.groups.includes(item.group))
        state.tray.groups.push(item.group);
      state.tray.items.push(item);
      state.published[item.id] = item.publicPath;
    }
    await privateWrite(dir(id) + "/site-" + siteRevision + ".mdx", latest);
    check(
      rev(path) === siteRevision,
      "The site changed. Review it again.",
      409,
    );
    return commit(id, source, { ...state, siteRevision }, old);
  }

  async function review(input) {
    const { source, state } = await current(input);
    const { meta, photos, tree } = compile(source);
    const errors = [];
    const require = (ok, message) => {
      if (!ok) errors.push(message);
    };
    require(slugOK(state.slug), "Choose a kebab-case slug.");
    require(meta.title?.trim() &&
      meta.description?.trim(), "Add a title and description.");
    const date = (s) =>
      typeof s === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(s) &&
      !isNaN(Date.parse(s)) &&
      new Date(s).toISOString().startsWith(s);
    require(date(meta.date), "Choose a publication date.");
    require(meta.time_period?.trim() ||
      (date(meta.start_date) &&
        date(meta.end_date) &&
        meta.start_date <=
          meta.end_date), "Set a trip period or valid start and end dates.");
    require(meta.cities?.length &&
      meta.cities.every((c) => c.trim()), "Add at least one city.");
    require(meta.featured_image, "Choose a featured image.");
    require(["full_bleed", "normal", "large", "none"].includes(
      meta.hero_style ?? "normal",
    ), "Invalid hero style.");
    require((meta.redirect_from ?? []).every((r) =>
      /^\/(?:[\w-]+\/)+$/.test(r),
    ), "Use redirect paths like /spain/.");
    let siteChange = null;
    if (slugOK(state.slug)) {
      plain(file(state.slug));
      const actual = rev(file(state.slug));
      if (state.site && actual && actual !== state.siteRevision) {
        siteChange = actual;
        errors.push("This post has newer edits on the site.");
      } else if (state.site && !actual) {
        errors.push(
          "The post was removed from the site. Restore it before applying.",
        );
      } else
        require(!actual ||
          !!state.site, "This slug is taken. Choose a different slug.");
      require(!existsSync(
        content + state.slug + ".md",
      ), "This slug is taken by a Markdown post.");
    }
    const redirects = meta.redirect_from ?? [];
    if (redirects.length) {
      const paths = new Set([
        "/",
        "/rss.xml",
        "/redirects.json",
        "/travel/" + state.slug + "/",
      ]);
      for (const path of await readdir("src/content", { recursive: true })) {
        if (!/\.mdx?$/.test(path) || path === "travel/" + state.site + ".mdx")
          continue;
        paths.add("/" + path.split("/")[0] + "/");
        paths.add("/" + path.replace(/\.mdx?$/, "") + "/");
        for (const from of split(text("src/content/" + path)).meta
          .redirect_from ?? [])
          paths.add(from);
      }
      for (const from of redirects) {
        require(!paths.has(from), "Redirect already in use: " + from);
        paths.add(from);
      }
    }
    const hero = meta.hero_image || meta.featured_image;
    const ids = new Map();
    function collectIds(n) {
      if (n.name !== "Figure") {
        const id =
          n.attributes?.find((a) => a.name === "id")?.value ??
          n.data?.hProperties?.id;
        if (id) ids.set(id, null);
      }
      n.children?.forEach(collectIds);
    }
    collectIds(tree);
    for (const { src, id } of [{ src: hero }, ...photos]) {
      if (!src) continue;
      const key = id ?? anchor(src);
      if (!key) continue;
      require(!ids.has(key) ||
        ids.get(key) === src, "Conflicting photo anchor #" + key);
      ids.set(key, src);
    }
    const files = [],
      privateImages = {};
    let publicReferences;
    const onSite = (src) => {
      if (!state.site || !slugOK(state.site) || !existsSync(file(state.site)))
        return false;
      publicReferences ??= new Set(
        Object.values(initialTray(text(file(state.site))).published),
      );
      return publicReferences.has(src);
    };
    for (const src of new Set(
      [
        meta.featured_image,
        meta.hero_image,
        ...photos.map((p) => p.src),
      ].filter(Boolean),
    )) {
      if (!pathOK(src)) {
        errors.push("Invalid path " + src);
        continue;
      }
      const target = assets + "raw/" + src;
      plain(target);
      const item = state.tray.items.find(
        (i) => location(meta, i, true) === src && !state.published[i.id],
      );
      if (item) {
        require(item.hash, "Finish uploading " + item.name);
        if (!item.hash) continue;
        privateImages[src] = item.hash;
        const plan = await imagePlan(dir(input.id), item, src, () =>
          onSite(src),
        );
        if (plan) files.push(plan);
        else
          errors.push(
            "A different photo already uses " +
              src +
              ". Rename your upload in Review names.",
          );
      } else require(existsSync(target), "Missing photo " + src);
    }
    return {
      tree,
      meta,
      files,
      privateImages,
      errors,
      slug: state.slug,
      siteChange,
    };
  }
  async function apply(input) {
    const { id } = input,
      old = await current(input);
    const { files, privateImages, errors, slug } = await review(input);
    check(!errors.length, errors.join(" "), 409);
    for (const photo of files)
      if (photo.action === "strip")
        check(
          input.strip?.[photo.src] === photo.checksum,
          "Review the public copies before removing metadata.",
          409,
        );
    const temp = await mkdtemp(join(tmpdir(), "travel-publish-"));
    const install = installation(temp);
    const checkSource = () => {
      plain(file(slug));
      check(
        rev(file(slug)) === old.state.siteRevision &&
          !existsSync(content + slug + ".md"),
        "Site source changed during apply",
        409,
      );
    };
    try {
      const updated = await prepareImages(temp, dir(id), files, privateImages);
      await current(input);
      checkSource();
      install.images(files);
      for (const { src, id: item } of files) {
        old.state.published[item] = src;
        old.state.tray.items.find((i) => i.id === item).published = true;
      }
      if (files.length) {
        const dimensions = { ...json(ratios), ...updated };
        install.text(
          ratios,
          JSON.stringify(dimensions, Object.keys(dimensions).sort()),
        );
        checkSource();
      }
      install.text(file(slug), old.source, !!old.state.site);
      await commit(
        id,
        old.source,
        { ...old.state, site: slug, siteRevision: digest(old.source) },
        old,
      );
      return { url: "/travel/" + slug + "/" };
    } catch (error) {
      install.rollback();
      throw error;
    } finally {
      await rm(temp, { recursive: true, force: true });
    }
  }
  async function remove(input) {
    const { id } = input;
    check(input.confirm === true, "Confirm draft deletion.");
    await current(input);
    const folder = dir(id);
    plain(folder);
    await rm(folder, { recursive: true });
    summaries.delete(id);
    known.delete(id);
    for (const key of bases.keys())
      if (key.startsWith(id + "/")) bases.delete(key);
    return { deleted: true };
  }
  const pending = new Map();
  function serial(fn) {
    return async (input) => {
      const id = input.id ?? input.slug ?? "new";
      const job = (pending.get(id) ?? Promise.resolve())
        .catch(() => {})
        .then(() => fn(input));
      pending.set(id, job);
      try {
        return await job;
      } finally {
        if (pending.get(id) === job) pending.delete(id);
      }
    };
  }
  return {
    dir,
    list,
    open: serial(open),
    save: serial(save),
    remove: serial(remove),
    review,
    sync: serial(sync),
    apply: serial(apply),
    recover: serial(recover),
    load,
  };
}
