import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  useReducer,
} from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Bold,
  Italic,
  Link,
  Undo2,
  Redo2,
  Eye,
  Check,
  Images,
  X,
  PanelLeft,
  ArrowUp,
  ArrowDown,
  Trash2,
  Heading2,
  Heading3,
  Pilcrow,
  ChevronDown,
  BookOpen,
  Settings2,
  History,
  FilePlus2,
  Compass,
  Files,
  Scissors,
  Ellipsis,
} from "lucide-react";
import { Draft, login, api } from "./session.js";
import { Library } from "./library.jsx";
import { bindGroupDrop, clearFocus, nudgeGroup } from "./groups.js";
import { start, photoAction, paragraph, place, neighbor } from "./story.js";
import { Preview, timestamp } from "./preview.jsx";
import { kebab } from "./names.mjs";

const params = new URLSearchParams(location.search);
const base = "/__editor/";
function confirmDelete(title) {
  return confirm(
    "Permanently delete “" +
      (title || "Untitled trip") +
      "”, its saved revisions and private uploads? Published posts and photos will stay on the site.",
  );
}
function Home({ drafts: initial }) {
  const [drafts, setDrafts] = useState(initial);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  async function remove({ id, revision, title }) {
    if (!confirmDelete(title)) return;
    setDeleting(id);
    try {
      await api("remove", { id, revision, confirm: true });
      setDrafts(drafts.filter((item) => item.id !== id));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <main className="home">
      <a href="/travel/">
        <ArrowLeft />
        Travel
      </a>
      <div className="line">
        <h1>Drafts</h1>
        <a className="primary" href="?new">
          <Plus /> New post
        </a>
      </div>
      <p>
        Private working copies on this machine. Apply a draft to update the
        site.
      </p>
      {!drafts.length && (
        <div className="start">
          <BookOpen />
          <h2>Start a travel story</h2>
          <p>Start with a title, drop in photos, or open an existing trip.</p>
          <div className="actions">
            <a className="primary" href="?new">
              New travel post
            </a>
            <a href="/travel/">
              Browse trips <ArrowRight />
            </a>
          </div>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {drafts.map((item) => (
        <div className="draft-row" key={item.id}>
          <a className="draft-link" href={"?draft=" + item.id}>
            <div>
              <strong>{item.title || "Untitled trip"}</strong>
              <small>
                {item.site ? "Working copy" : "New trip"} · {item.photos} photos
                · {new Date(item.updated).toLocaleString()}
              </small>
            </div>
            <ArrowRight />
          </a>
          <button
            className="danger"
            disabled={!!deleting}
            aria-label={"Delete " + (item.title || "Untitled trip")}
            onClick={() => remove(item)}
          >
            <Trash2 />
            {deleting === item.id ? "Deleting…" : "Delete"}
          </button>
        </div>
      ))}
    </main>
  );
}
function Details({ d, photos }) {
  const m = d.meta;
  const [automatic, setAutomatic] = useState(!d.slug),
    [autoRoot, setRoot] = useState(
      !d.slug || m.imageRoot === "travel/" + d.slug,
    );
  function field(key, label, type = "text", extra = {}) {
    const Tag =
      type === "textarea" ? "textarea" : type === "select" ? "select" : "input";
    const list = ["cities", "redirect_from"].includes(key);
    const value = key === "slug" ? d.slug : m[key];
    const cover = ["featured_image", "hero_image"].includes(key);
    const item = cover && d.tray.items.find((i) => "@" + i.id === value);
    return (
      <label>
        {label}
        <Tag
          key={item ? item.id + m.imageRoot : key}
          type={Tag === "input" ? type : undefined}
          defaultValue={
            list
              ? value?.join(", ")
              : item
                ? m.imageRoot + "/" + item.name + "." + item.ext
                : (value ?? "")
          }
          {...(key === "slug" || key === "imageRoot"
            ? { value, defaultValue: undefined, disabled: !!d.site }
            : {})}
          {...extra}
          onChange={(e) => {
            let v = e.target.value;
            if (list)
              v = v
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
            if ((key === "title" && automatic) || key === "slug") {
              d.slug = key === "slug" ? v : kebab(v);
              if (key === "slug") setAutomatic(false);
              if (autoRoot) m.imageRoot = "travel/" + (d.slug || "untitled");
            }
            if (key === "imageRoot") setRoot(false);
            if (key !== "slug") m[key] = v;
            d.change();
          }}
        >
          {type === "select"
            ? ["full_bleed", "large", "normal", "none"].map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))
            : undefined}
        </Tag>
      </label>
    );
  }
  function cover(key, title) {
    const src = d.image(m[key], true);
    return (
      <div className="cover">
        {src ? (
          <img src={src} alt={title} />
        ) : (
          <button onClick={photos}>
            <Images />
            Choose in Photos
          </button>
        )}
        {field(key, title, "text", {
          placeholder:
            key === "hero_image"
              ? "Defaults to featured"
              : "travel/trip/photo.jpg",
        })}
      </div>
    );
  }
  return (
    <div className="details">
      <div>
        <h2>Post details</h2>
        {field("title", "Title", "text", { placeholder: "Japan, Fall 2018" })}
        <div className="pair">
          {field("slug", "Slug")}
          {field("date", "Publication date", "date")}
        </div>
        {field("description", "Description", "textarea", {
          placeholder: "A short summary for search and social cards",
        })}
        {field("excerpt", "Excerpt (optional)", "textarea")}
        {field("redirect_from", "Redirects (comma separated)", "text", {
          placeholder: "/old-trip/",
        })}
      </div>
      <div>
        <h2>Trip</h2>
        {field("cities", "Cities (comma separated)", "text", {
          placeholder: "Paris, Barcelona, Seville",
        })}
        <div className="pair">
          {field("start_date", "Start date", "date")}
          {field("end_date", "End date", "date")}
        </div>
        {field("time_period", "Or describe the period")}
        {field("imageRoot", "Photo folder")}
        <div className="line">
          <h2>Cover</h2>
          <button onClick={photos}>
            Open photos <ArrowRight />
          </button>
        </div>
        <div className="pair">
          {cover("featured_image", "Featured image")}
          {cover("hero_image", "Separate hero")}
        </div>
        {field("hero_style", "Hero style", "select")}
        {field("hero_caption", "Hero caption")}
      </div>
    </div>
  );
}
function PhotoTools({ d }) {
  const { photo, node, r, c, kind, gap } = d.focused;
  const [alt, setAlt] = useState(false);
  const act = (a, v) => photoAction(d, a, v);
  const close = (
    <button
      title="Close"
      onClick={() => {
        clearFocus(d);
        d.render();
      }}
    >
      <X />
    </button>
  );
  if (kind === "group")
    return (
      <div className="photo-tools">
        <span>Photo group</span>
        <button title="Move group up" onClick={() => nudgeGroup(d, -1)}>
          <ArrowUp />
        </button>
        <button title="Move group down" onClick={() => nudgeGroup(d, 1)}>
          <ArrowDown />
        </button>
        {close}
      </div>
    );
  if (gap)
    return (
      <div className="photo-tools">
        <button onClick={() => act("split after")}>
          <Scissors /> Split group here <kbd>Enter</kbd>
        </button>
        {close}
      </div>
    );
  const before = !!neighbor(node.attrs.rows, r, c, -1);
  const after = !!neighbor(node.attrs.rows, r, c, 1);
  function cover(key) {
    d.meta[key] = photo.src.startsWith("@")
      ? photo.src
      : d.meta.imageRoot + "/" + photo.src.replace(/^\.\//, "");
    clearFocus(d);
    d.notice = key === "hero_image" ? "Hero updated" : "Featured image updated";
    d.change();
  }
  const button = (label, action, icon) => (
    <button title={label} onClick={() => act(action)}>
      {icon ?? label}
    </button>
  );
  return (
    <div className="photo-tools" key={photo.src + r + c}>
      <button aria-expanded={alt} onClick={() => setAlt(!alt)}>
        Alt text
      </button>
      {alt && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            act("alt", e.target.elements.alt.value);
          }}
        >
          <input
            autoFocus
            name="alt"
            aria-label="Alt text"
            placeholder="Describe this photo…"
            defaultValue={photo.alt}
          />
          <button>Save alt</button>
        </form>
      )}
      <div className="actions">
        {button("Move left", "left", <ArrowLeft />)}
        {button("Move right", "right", <ArrowRight />)}
        {button("Row up", "up", <ArrowUp />)}
        {button("Row down", "down", <ArrowDown />)}
        {(before || after) && (
          <button
            title={
              before ? "Split group before photo" : "Split group after photo"
            }
            onClick={() => act("split group")}
          >
            <Scissors />
          </button>
        )}
        <select
          aria-label="Row width"
          value={
            node.attrs.sizes?.split(" ")[r] ??
            ["", "xl", "large", "small"][node.attrs.rows[r].length]
          }
          onChange={(e) => act("width", e.target.value)}
        >
          {["small", "large", "xl"].map((w) => (
            <option key={w}>{w}</option>
          ))}
        </select>

        <select
          aria-label="Photo actions"
          value=""
          onChange={(e) => {
            const name = e.target.value;
            if (["hero_image", "featured_image"].includes(name)) cover(name);
            else if (name.startsWith("place-"))
              place(d, { ids: d.tray.selected }, d.focused, name.slice(6));
            else act(name);
          }}
        >
          <option value="" disabled>
            Actions
          </option>
          {d.selection.length > 0 && (
            <optgroup label={"Place " + d.selection.length + " selected"}>
              {["left", "right", "above", "below"].map((zone) => (
                <option key={zone} value={"place-" + zone}>
                  Place {zone}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label="Move">
            <option value="left">Move left</option>
            <option value="right">Move right</option>
            <option value="up">Row up</option>
            <option value="down">Row down</option>
          </optgroup>
          <optgroup label="Layout">
            <option value="split row">Split row</option>
            <option value="join">Join next row</option>
            <option value="split group" disabled={!before && !after}>
              Split group
            </option>
            {before && after && (
              <option value="split after">Split after photo</option>
            )}
            <option value="merge">Merge next group</option>
          </optgroup>
          <optgroup label="Cover">
            <option value="featured_image">Set featured</option>
            <option value="hero_image">Set hero</option>
          </optgroup>
          <option value="remove">Remove photo</option>
        </select>
      </div>
      {close}
    </div>
  );
}
function Format({ d, side, toggle }) {
  const ed = d.editor;
  const bar = useRef();
  const [slots, setSlots] = useState(10);
  const [more, setMore] = useState(false);
  useLayoutEffect(() => {
    const size = () => {
      // Narrow rows use 34 px icons with a 2 px gap. Reserve one slot
      // for the menu only when the full set won't fit.
      const available = Math.floor((bar.current.clientWidth + 2) / 36);
      setSlots(Math.max(1, available));
      setMore(false);
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(bar.current);
    return () => observer.disconnect();
  }, []);
  useDismiss(more, setMore, bar);
  function link() {
    const href = prompt(
      "Link address",
      ed.getAttributes("link").href || "https://",
    );
    if (href === null) return;
    const chain = ed.chain().focus().extendMarkRange("link");
    if (!href) chain.unsetLink().run();
    else if (!chain.setLink({ href }).run()) {
      d.notice = "Enter a valid URL.";
      d.render();
    }
  }
  const actions = [
    ["Toggle photo tray", PanelLeft, toggle, side, "Photos"],
    ["Undo", Undo2, () => ed.commands.undo()],
    ["Redo", Redo2, () => ed.commands.redo()],
    [
      "Bold",
      Bold,
      () => ed.chain().focus().toggleBold().run(),
      ed?.isActive("bold"),
    ],
    [
      "Italic",
      Italic,
      () => ed.chain().focus().toggleItalic().run(),
      ed?.isActive("italic"),
    ],
    ["Link", Link, link, ed?.isActive("link")],
    ["Paragraph", Pilcrow, () => ed.chain().focus().setParagraph().run()],
    ...[2, 3].map((level) => [
      level === 2 ? "Heading" : "Subtitle",
      level === 2 ? Heading2 : Heading3,
      () => ed.chain().focus().toggleHeading({ level }).run(),
      ed?.isActive("heading", { level }),
    ]),
    ["Add text", Plus, () => paragraph(d), undefined, "Text"],
  ];
  function control([label, Icon, fn, pressed, text], menu = false) {
    return (
      <button
        title={label}
        aria-label={label}
        aria-pressed={pressed}
        className={pressed ? "on" : ""}
        key={label}
        onClick={() => {
          setMore(false);
          fn();
        }}
      >
        <Icon />
        {menu ? label : text && <span>{text}</span>}
      </button>
    );
  }
  const visible = slots >= actions.length ? actions.length : slots - 1;
  return (
    <div
      ref={bar}
      className="format actions"
      onMouseDown={(e) => e.preventDefault()}
    >
      {actions.slice(0, visible).map((action) => control(action))}
      {visible < actions.length && (
        <button
          title="More formatting options"
          aria-expanded={more}
          onClick={() => setMore(!more)}
        >
          <Ellipsis />
        </button>
      )}
      {more && (
        <div
          className="menu overflow-actions"
          role="group"
          aria-label="More formatting options"
        >
          {actions.slice(visible).map((action) => control(action, true))}
        </div>
      )}
    </div>
  );
}

function useDismiss(open, setOpen, ref) {
  useEffect(() => {
    if (!open) return;
    function dismiss(e) {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !ref.current?.contains(e.target))
      )
        setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [open, ref, setOpen]);
}

function OverlappingEdits({ text }) {
  // Bring each conflict into view even when it is deep in a long article.
  // Keep the complete three-way comparison available for context.
  const edits = Array.from(
    text.matchAll(
      /^<<<<<<< Draft\r?\n([\s\S]*?)^\|{7} Last applied\r?\n([\s\S]*?)^=======\r?\n([\s\S]*?)^>>>>>>> Site\r?$/gm,
    ),
  );
  if (!edits.length) return <pre className="conflicts">{text}</pre>;
  return (
    <div className="conflicts">
      {edits.map(([, draft, base, site], index) => (
        <div key={index}>
          <strong>Your draft</strong>
          <pre>{draft || "Removed"}</pre>
          <strong>On the site</strong>
          <pre>{site || "Removed"}</pre>
          <details>
            <summary>Last applied</summary>
            <pre>{base || "New addition"}</pre>
          </details>
        </div>
      ))}
      <details>
        <summary>Full comparison</summary>
        <pre>{text}</pre>
      </details>
    </div>
  );
}

function Studio({ initial }) {
  const [, render] = useReducer((n) => n + 1, 0);
  const [d] = useState(() => new Draft(initial, render));
  const [tab, setTab] = useState(
    d.site ||
      initial.doc.content[0]?.content?.length ||
      initial.doc.content.length > 1
      ? "Write"
      : d.tray.items.length
        ? "Photos"
        : "Details",
  );
  const [side, setSide] = useState(false),
    [menu, setMenu] = useState(false),
    [modal, setModal] = useState(null),
    [busy, setBusy] = useState(false);
  const brand = useRef();
  useDismiss(menu, setMenu, brand);
  useEffect(() => {
    function shortcut(e) {
      if (
        e.altKey ||
        e.isComposing ||
        e.target.closest("input, textarea") ||
        document.querySelector("#studio .overlay, #studio dialog[open]")
      )
        return;
      const library = e.target.closest(".library");
      const tray = tab === "Photos" || library;
      if (
        tray &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.target.closest("select") &&
        ["Backspace", "Delete"].includes(e.key) &&
        d.selection.length
      ) {
        e.preventDefault();
        if (!e.repeat) {
          // The selected tile is about to unmount. Keep undo in this tray.
          library?.focus({ preventScroll: true });
          d.removeSelected();
        }
        return;
      }
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
      if (!tray && tab !== "Write") return;
      e.preventDefault();
      e.stopPropagation();
      if (tray) {
        if (e.shiftKey && d.redo.at(-1)?.removed?.length)
          library?.focus({ preventScroll: true });
        d.history(e.shiftKey);
      } else if (e.shiftKey) d.editor.commands.redo();
      else d.editor.commands.undo();
    }
    window.addEventListener("keydown", shortcut, true);
    return () => window.removeEventListener("keydown", shortcut, true);
  }, [tab, d]);
  const mount = useRef(),
    canvas = useRef();
  useEffect(() => {
    const editor = start(d, mount.current);
    const unbind = bindGroupDrop(d, canvas.current);
    d.render();
    const protect = (e) => {
      if (d.dirty || d.saving || d.active) {
        e.preventDefault();
        e.returnValue = true;
        d.flush().catch(() => {});
      }
    };
    const hidden = () => {
      if (document.hidden) d.flush().catch(() => {});
    };
    window.addEventListener("beforeunload", protect);
    document.addEventListener("visibilitychange", hidden);
    const pos = +params.get("position");
    if (pos)
      requestAnimationFrame(
        () =>
          (canvas.current.scrollTop =
            pos * (canvas.current.scrollHeight - canvas.current.clientHeight)),
      );
    return () => {
      unbind();
      editor.destroy();
      window.removeEventListener("beforeunload", protect);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);
  async function run(fn) {
    setBusy(true);
    setMenu(false);
    try {
      await d.flush();
      await fn();
    } catch (e) {
      d.notice = e.message;
      d.render();
    } finally {
      setBusy(false);
    }
  }
  const review = (mode) =>
    run(async () =>
      setModal({ mode, review: await api("review", d.identity) }),
    );
  function updateFromSite(choice) {
    run(async () => {
      const result = await api("sync", {
        ...d.identity,
        siteRevision: modal.review.siteChange,
        choice,
      });
      if (result.conflict) {
        setModal({ ...modal, conflict: result.conflict });
        return;
      }
      location.replace("?draft=" + d.id + "&updated=1");
    });
  }
  const close = () => setModal(null);
  function write() {
    setTab("Write");
  }
  const m = d.meta,
    hero = d.image(m.hero_image || m.featured_image, true);
  const navigate = (url) =>
    run(async () => {
      if (
        !d.active ||
        confirm(
          "Uploads are still running. Leave and reselect incomplete files later?",
        )
      )
        location.href = url;
    });
  return (
    <div
      className="workspace"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("Files")) e.preventDefault();
      }}
      onDrop={(e) => {
        if (e.dataTransfer.files.length) {
          e.preventDefault();
          d.add(e.dataTransfer.files);
          setTab("Photos");
        }
      }}
    >
      <header className="top">
        <div ref={brand} className="actions brand">
          <button title="Drafts" onClick={() => navigate(base)}>
            <ArrowLeft />
          </button>
          <button aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <span>{m.title || "Untitled trip"}</span> <ChevronDown />
          </button>
          {menu && (
            <div className="menu">
              {d.site && (
                <button onClick={() => navigate("/travel/" + d.site + "/")}>
                  <BookOpen /> View site article
                </button>
              )}
              {d.site && (
                <button
                  onClick={() =>
                    run(async () => {
                      const copy = await api("open", {
                        slug: d.site,
                        fresh: true,
                      });
                      location.href = "?draft=" + copy.id;
                    })
                  }
                >
                  <FilePlus2 /> Start fresh from site
                </button>
              )}
              <button onClick={() => navigate("/travel/")}>
                <Compass /> Browse site
              </button>
              <button onClick={() => navigate(base)}>
                <Files /> Drafts
              </button>
              <button
                disabled={!d.previous}
                onClick={() => {
                  if (confirm("Restore the previous private revision?"))
                    run(async () => {
                      await api("recover", d.identity);
                      location.reload();
                    });
                }}
              >
                <History /> Restore previous save
              </button>
              <button
                className="danger"
                disabled={busy || !!d.active}
                onClick={() => {
                  if (!confirmDelete(m.title)) return;
                  setModal({ mode: "delete" });
                  run(async () => {
                    await api("remove", { ...d.identity, confirm: true });
                    location.replace(base);
                  }).finally(close);
                }}
              >
                <Trash2 /> Delete draft
              </button>
            </div>
          )}
        </div>
        <div className="control-strip">
          <nav aria-label="Editor views">
            {[
              ["Details", Settings2],
              ["Photos", Images],
              ["Write", BookOpen],
            ].map(([name, Icon]) => (
              <button
                className={tab === name ? "on" : ""}
                key={name}
                title={name}
                aria-label={name}
                aria-pressed={tab === name}
                onClick={() => {
                  clearFocus(d);
                  setTab(name);
                  d.render();
                }}
              >
                <Icon />
                <span>{name}</span>
              </button>
            ))}
          </nav>
          {tab === "Write" && (
            <Format d={d} side={side} toggle={() => setSide(!side)} />
          )}
        </div>
        <div className="actions save" aria-live="polite">
          <button
            className={d.error ? "failed" : ""}
            onClick={() => run(() => {})}
          >
            {d.status === "Saved" && <Check />}
            {d.status}
          </button>
          <button
            disabled={busy || !!d.active}
            title="Preview"
            onClick={() => review("preview")}
          >
            <Eye />
            <span>Preview</span>
          </button>
          <button
            disabled={busy || !!d.active}
            className="primary"
            onClick={() => review("apply")}
          >
            Apply to site
          </button>
        </div>
      </header>
      {(d.error || d.notice) && (
        <div className="notice" role="alert">
          {d.error || d.notice}
          <button
            onClick={() => {
              if (d.error) run(() => {});
              d.notice = "";
              d.render();
            }}
          >
            {d.error ? "Retry" : <X />}
          </button>
          {d.error && (
            <button
              onClick={() => {
                if (
                  confirm(
                    "Discard unsaved changes and load the latest revision?",
                  )
                ) {
                  d.dirty = false;
                  location.reload();
                }
              }}
            >
              Reopen
            </button>
          )}
        </div>
      )}
      {tab === "Details" && <Details d={d} photos={() => setTab("Photos")} />}
      {tab === "Photos" && <Library d={d} write={write} />}
      <div className="writing" hidden={tab !== "Write"}>
        {side && <Library compact d={d} write={write} />}
        <div className="paper">
          <div
            className="canvas"
            ref={canvas}
            onClick={(e) => {
              if (!e.target.closest("figure, .group-handle") && d.focused) {
                clearFocus(d);
                d.render();
              }
            }}
          >
            {hero && m.hero_style !== "none" ? (
              <div className={"banner " + m.hero_style}>
                <img src={hero} alt="" />
                <h1>{m.title}</h1>
              </div>
            ) : (
              <button className="title" onClick={() => setTab("Details")}>
                {m.title || "Add a title"}
              </button>
            )}
            <div className="content">
              <article className="with-full-width-image">
                <div className="stamp">{timestamp(m)}</div>
                <div ref={mount} />
              </article>
            </div>
          </div>
        </div>
        {d.focused && (
          <PhotoTools
            key={[d.focused.pos, d.focused.r, d.focused.c, d.focused.gap].join(
              "-",
            )}
            d={d}
          />
        )}
      </div>
      {modal?.mode === "delete" && (
        <div className="overlay">
          <div className="modal" role="status">
            Deleting draft and private uploads…
          </div>
        </div>
      )}
      {modal?.mode === "preview" && (
        <Preview d={d} review={modal.review} close={close} />
      )}
      {modal?.mode === "apply" && (
        <div className="overlay">
          <div className="modal" role="dialog" aria-label="Apply to site">
            <div className="line">
              <h2>Apply to site</h2>
              <button aria-label="Close" disabled={busy} onClick={close}>
                <X />
              </button>
            </div>
            {modal.review.siteChange ? (
              modal.conflict ? (
                <>
                  <p>
                    These edits overlap. Choose which complete version to keep
                    in your draft. Both stay in private history. The site
                    changes only when you confirm Apply.
                  </p>
                  <OverlappingEdits text={modal.conflict} />
                  <div className="actions">
                    <button
                      disabled={busy}
                      onClick={() => updateFromSite("site")}
                    >
                      Use site version
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => updateFromSite("draft")}
                    >
                      Keep my draft
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    This post changed on the site. Bring those changes into your
                    draft and keep your photo organization. If edits overlap,
                    you’ll get to choose which version to keep.
                  </p>
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => updateFromSite("merge")}
                  >
                    {busy ? "Checking edits…" : "Update draft from site"}
                  </button>
                </>
              )
            ) : modal.review.errors.length ? (
              <>
                <p>Resolve these issues first.</p>
                {modal.review.errors.map((err, i) => (
                  <div key={i}>{err}</div>
                ))}
              </>
            ) : (
              <>
                <p>
                  This updates the working tree. Review the Git diff before
                  committing. The site stays undeployed.
                </p>
                <strong>src/content/travel/{d.slug}.mdx</strong>
                <p>
                  {modal.review.files.length
                    ? "New photos are stripped of metadata. Your private uploads stay in the draft."
                    : "No new public photos."}
                </p>
                <div className="names">
                  {modal.review.files.map((f) => (
                    <div key={f.id}>
                      {f.action === "strip" ? (
                        <strong>Remove metadata from existing copy · </strong>
                      ) : f.action === "reuse" ? (
                        "Reuse · "
                      ) : (
                        "Add · "
                      )}
                      {f.src}
                    </div>
                  ))}
                </div>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      const strip = Object.fromEntries(
                        modal.review.files
                          .filter((file) => file.action === "strip")
                          .map((file) => [file.src, file.checksum]),
                      );
                      const { url } = await api("apply", {
                        ...d.identity,
                        strip,
                      });
                      // Apply advances the saved revision. Back must reopen it
                      // even if the browser restores this page from memory.
                      window.addEventListener(
                        "pageshow",
                        (event) => {
                          if (event.persisted) location.reload();
                        },
                        { once: true },
                      );
                      location.href = url;
                    })
                  }
                >
                  {busy ? "Preparing images…" : "Confirm and open article"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [view, setView] = useState(),
    [error, setError] = useState();
  async function enter(code) {
    try {
      await login(code);
      if (!params.has("new") && !params.has("post") && !params.has("draft"))
        return setView(<Home drafts={await api("list")} />);
      const data = await api("open", {
        id: params.get("draft"),
        slug: params.get("post"),
      });
      if (params.has("updated"))
        data.notice =
          "Draft updated. Review your changes, then choose Apply to site.";
      history.replaceState(null, "", "?draft=" + data.id);
      document.title = (data.meta.title || "New trip") + " · Travel editor";
      setView(<Studio initial={data} />);
    } catch (e) {
      setError(e);
    }
  }
  useEffect(() => {
    enter();
  }, []);
  if (view) return view;
  return (
    <main className="home">
      <a href="/travel/">
        <ArrowLeft />
        Travel
      </a>
      <h1>Travel editor</h1>
      {error && error.status !== 401 ? (
        <>
          <p>{error.message}</p>
          <a href="/__editor/">Back to drafts</a>
        </>
      ) : error ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            enter(e.target.elements.code.value);
          }}
        >
          <p>{error.message}</p>
          <code>cat /data/schlosser-travel/access</code>
          <label>
            Access code
            <input type="password" name="code" required />
          </label>
          <button className="primary">Unlock drafts</button>
        </form>
      ) : (
        <p>Opening your workspace…</p>
      )}
    </main>
  );
}
createRoot(document.getElementById("studio")).render(<App />);
