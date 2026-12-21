import { useEffect, useRef, useState, useReducer } from "react";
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
} from "lucide-react";
import { Draft, login, api } from "./session.js";
import { Library } from "./library.jsx";
import { start, photoAction, paragraph, place } from "./story.js";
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
  const { photo, node, r, c } = d.focused;
  const [alt, setAlt] = useState(false);
  const act = (a, v) => photoAction(d, a, v);
  function cover(key) {
    d.meta[key] = photo.src.startsWith("@")
      ? photo.src
      : d.meta.imageRoot + "/" + photo.src.replace(/^\.\//, "");
    d.focused = null;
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
            <option value="split group">Split group</option>
            <option value="merge">Merge next group</option>
          </optgroup>
          <optgroup label="Cover">
            <option value="featured_image">Set featured</option>
            <option value="hero_image">Set hero</option>
          </optgroup>
          <option value="remove">Remove photo</option>
        </select>
      </div>
      <button
        title="Close"
        onClick={() => {
          d.focused = null;
          d.render();
        }}
      >
        <X />
      </button>
    </div>
  );
}
function Format({ d, side, toggle }) {
  const ed = d.editor;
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
  return (
    <div className="format actions" onMouseDown={(e) => e.preventDefault()}>
      <button
        title="Toggle photo tray"
        className={side ? "on" : ""}
        onClick={toggle}
      >
        <PanelLeft />
        Photos
      </button>
      <button title="Undo" onClick={() => ed.commands.undo()}>
        <Undo2 />
      </button>
      <button title="Redo" onClick={() => ed.commands.redo()}>
        <Redo2 />
      </button>
      <button
        title="Paragraph"
        onClick={() => ed.chain().focus().setParagraph().run()}
      >
        <Pilcrow />
      </button>
      {[2, 3].map((level) => (
        <button
          key={level}
          className={ed?.isActive("heading", { level }) ? "on" : ""}
          title={level === 2 ? "Heading" : "Subtitle"}
          onClick={() => ed.chain().focus().toggleHeading({ level }).run()}
        >
          {level === 2 ? <Heading2 /> : <Heading3 />}
        </button>
      ))}
      <button
        title="Bold"
        className={ed?.isActive("bold") ? "on" : ""}
        onClick={() => ed.chain().focus().toggleBold().run()}
      >
        <Bold />
      </button>
      <button
        title="Italic"
        className={ed?.isActive("italic") ? "on" : ""}
        onClick={() => ed.chain().focus().toggleItalic().run()}
      >
        <Italic />
      </button>
      <button
        title="Link"
        className={ed?.isActive("link") ? "on" : ""}
        onClick={link}
      >
        <Link />
      </button>
      <button onClick={() => paragraph(d)}>
        <Plus />
        Text
      </button>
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
  const mount = useRef(),
    canvas = useRef();
  useEffect(() => {
    const editor = start(d, mount.current);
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
        <div className="actions brand">
          <button title="Drafts" onClick={() => navigate(base)}>
            <ArrowLeft />
          </button>
          <button onClick={() => setMenu(!menu)}>
            <span>{m.title || "Untitled trip"}</span> <ChevronDown />
          </button>
        </div>
        {menu && (
          <div className="menu">
            {d.site && (
              <button onClick={() => navigate("/travel/" + d.site + "/")}>
                View site article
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
                Start fresh from site
              </button>
            )}
            <button onClick={() => navigate("/travel/")}>Browse site</button>
            <button onClick={() => navigate(base)}>Drafts</button>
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
              Restore previous save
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
        <nav>
          {[
            ["Details", Settings2],
            ["Photos", Images],
            ["Write", BookOpen],
          ].map(([name, Icon]) => (
            <button
              className={tab === name ? "on" : ""}
              key={name}
              onClick={() => setTab(name)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </nav>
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
          <Format d={d} side={side} toggle={() => setSide(!side)} />
          <div
            className="canvas"
            ref={canvas}
            onClick={(e) => {
              if (!e.target.closest("figure") && d.focused) {
                d.focused = null;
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
        {d.focused && <PhotoTools d={d} />}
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
          <div className="modal" role="dialog">
            <div className="line">
              <h2>Apply to site</h2>
              <button disabled={busy} onClick={close}>
                <X />
              </button>
            </div>
            {modal.review.errors.length ? (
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
                  {modal.review.files.length} new public photos with metadata
                  stripped. Originals stay private.
                </p>
                <div className="names">
                  {modal.review.files.map((f) => (
                    <div key={f.id}>{f.src}</div>
                  ))}
                </div>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      const { url } = await api("apply", d.identity);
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
