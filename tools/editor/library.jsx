import { useRef, useState, useEffect } from "react";
import {
  ChevronDown,
  ClockArrowUp,
  Ellipsis,
  ZoomIn,
  ZoomOut,
  FolderInput,
  Image,
  Tags,
  Maximize2,
  Upload,
  ArrowUp,
  ArrowDown,
  Undo2,
  Redo2,
  Plus,
  Check,
  GripVertical,
  Lock,
  Unlock,
  Images,
  X,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useDismiss } from "./use-dismiss.js";
import { unsorted, api, order } from "./session.js";
import { drag, data, transfer, insert } from "./story.js";
import { propose, kebab, reviewItems, suggestBatch } from "./names.mjs";

// Change the column count by one so every zoom step changes the picture
// size, even in the narrow Write tray. Keep the first visible row in view.
function usePhotoZoom(review = false) {
  const ref = useRef();
  const [width, setWidth] = useState(0);
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const base = review
    ? width < 570
      ? 1
      : 2
    : Math.max(2, Math.round(width / (width < 500 ? 130 : 170)));
  const max = review
    ? width < 800
      ? 2
      : 3
    : Math.max(base + 1, Math.floor(width / 105));
  const columns = Math.min(max, Math.max(1, base + offset));
  function change(delta) {
    const grid = ref.current;
    const top = grid.getBoundingClientRect().top;
    const first = Array.from(grid.children).find(
      (child) => child.getBoundingClientRect().bottom > top + 20,
    );
    setOffset(columns + delta - base);
    requestAnimationFrame(() => first?.scrollIntoView({ block: "start" }));
  }
  const buttons = (
    <div className="zoom">
      <button
        title="Zoom out"
        disabled={columns === max}
        onClick={() => change(1)}
      >
        <ZoomOut />
      </button>
      <button
        title="Zoom in"
        disabled={columns === 1}
        onClick={() => change(-1)}
      >
        <ZoomIn />
      </button>
    </div>
  );
  return {
    buttons,
    large: columns < base,
    grid: { ref, style: { "--columns": columns } },
  };
}

// Only request larger private previews when they come into view.
function Photo({ d, item, large }) {
  const ref = useRef();
  useEffect(() => {
    if (!large || !item.hash || d.large.has(item.id)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        d.enlarge(item.id);
        observer.disconnect();
      }
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [large, d, item.id, item.hash]);
  return (
    <img
      ref={ref}
      loading="lazy"
      src={
        large && item.publicPath
          ? "/img/res/800/" + item.publicPath
          : d.urls.get(item.id)
      }
      alt=""
    />
  );
}

function Inspect({ d, item, close }) {
  const dialog = useRef();
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  return (
    <dialog
      className="inspect"
      ref={dialog}
      aria-label={item.original}
      onClose={close}
      onClick={() => dialog.current.close()}
    >
      <Photo d={d} item={item} large />
      <button title="Close photo">
        <X />
      </button>
    </dialog>
  );
}

function InsertPhotos({ d, write, selection, ids }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  useDismiss(open, setOpen, ref);
  const sizes = ["Singles", "Pairs", "Triples"];
  const { count = 2, heading = false } = d.insertOptions ?? {};
  const group = selection[0]?.group;
  const title =
    group !== unsorted && selection.every((i) => i.group === group)
      ? group
      : "";
  function add() {
    const text = heading
      ? title || prompt("Heading for these photos")?.trim()
      : "";
    if (heading && !text) return;
    setOpen(false);
    write();
    insert(d, ids, count, text);
  }
  function options(name, labels, index, change) {
    return (
      <fieldset>
        <legend>{name}</legend>
        {labels.map((label, i) => (
          <label key={label}>
            <input
              type="radio"
              name={name}
              checked={index === i}
              onChange={() => {
                d.insertOptions = { count, heading, ...change(i) };
                d.render();
              }}
            />
            {label}
          </label>
        ))}
      </fieldset>
    );
  }
  return (
    <div ref={ref} className="insert">
      <button
        className="primary"
        title={
          "Insert in story · " +
          sizes[count - 1] +
          (heading ? " with heading" : " without heading")
        }
        onClick={add}
      >
        Insert
      </button>
      <button
        className="primary"
        title="Insert preferences"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <ChevronDown />
      </button>
      {open && (
        <div className="menu">
          {options("Photos per row", sizes, count - 1, (i) => ({
            count: i + 1,
          }))}
          {options(
            "Heading",
            ["Without heading", "With heading"],
            Number(heading),
            (i) => ({ heading: Boolean(i) }),
          )}
        </div>
      )}
    </div>
  );
}

function Names({ d, close }) {
  const [inspecting, inspect] = useState(null);
  const zoom = usePhotoZoom(true);
  const dialog = useRef();
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  const [edits, setEdits] = useState(
    () =>
      new Map(
        (d.selection.length ? d.selection : d.ordered).map((i) => [i.id, {}]),
      ),
  );
  const items = reviewItems(d.ordered, edits);
  const grouped = items.filter((i) => !i.locked && i.group !== unsorted);
  const waiting = grouped.some((i) => !i.hash && !i.error);
  const [progress, setProgress] = useState("");
  const stop = useRef();
  useEffect(() => () => stop.current?.abort(), []);
  const busy = !!progress;
  const [message, setMessage] = useState("");
  const [vision, setVision] = useState(sessionStorage.vision === "true");
  useEffect(() => {
    api("capabilities")
      .then((data) => setVision(data.vision))
      .catch((e) => setMessage(e.message));
  }, []);
  function edit(item, patch) {
    setEdits((previous) =>
      new Map(previous).set(item.id, { ...previous.get(item.id), ...patch }),
    );
  }
  const used = () =>
    new Set(
      d.reserved.concat(
        d.tray.items
          .filter((i) => !items.some((j) => j.id === i.id))
          .map((i) => i.name)
          .concat(items.filter((i) => i.locked).map((i) => i.name)),
      ),
    );
  function number() {
    const taken = used(),
      numbered = new Map(edits),
      counts = new Map();
    for (const i of items)
      if (!i.locked) {
        const index = (counts.get(i.group) || 0) + 1;
        counts.set(i.group, index);
        const name = propose(
          i.group === unsorted ? "photo" : i.group,
          String(index).padStart(2, "0"),
          taken,
        );
        numbered.set(i.id, { name, locked: false });
      }
    setEdits(numbered);
    setMessage("");
  }
  async function suggest(batch) {
    const queue = batch.filter(
      (i) => !i.locked && i.hash && i.group !== unsorted,
    );
    if (!queue.length) return setMessage("Group and upload the photos first.");
    if (
      !confirm(
        "Send " +
          queue.length +
          " metadata-stripped thumbnails (up to 384 px) to Google Gemini for naming? No filenames, cities or originals are sent. API charges may apply.",
      )
    )
      return;
    setMessage("");
    stop.current = new AbortController();
    const taken = used();
    const queued = new Set(queue.map((i) => i.id));
    for (const item of items) if (!queued.has(item.id)) taken.add(item.name);
    const progress = (count) =>
      setProgress(`Naming photos · ${count} of ${queue.length} processed…`);
    progress(0);
    const { signal } = stop.current;
    const { failed, completed } = await suggestBatch(queue, taken, {
      signal,
      edit,
      progress,
      describe: async (item) => {
        const { subject } = await api("suggest", {
          id: d.id,
          hash: item.hash,
          consent: true,
        });
        return subject;
      },
    });
    if (signal.aborted)
      setMessage("Stopped. You can keep the suggestions so far.");
    else if (failed)
      setMessage(
        `${completed - failed} of ${queue.length} named. Retry individual photos or the batch. Completed suggestions are cached.`,
      );
    setProgress("");
  }
  function accept() {
    const taken = used();
    for (const i of items) {
      if (!kebab(i.name) || (i.locked && d.reserved.includes(i.name)))
        return setMessage("Choose a name that is not already published.");
      if (!i.locked) {
        let name = i.name;
        for (let n = 2; taken.has(name); n++) name = i.name + "-" + n;
        i.name = name;
        taken.add(name);
      }
    }
    const names = d.tray.items.map(
      (i) => items.find((j) => j.id === i.id)?.name ?? i.name,
    );
    if (new Set(names).size !== names.length)
      return setMessage("Choose a unique name for each locked photo.");
    d.remember();
    for (const item of d.tray.items) {
      const edited = items.find((i) => i.id === item.id);
      if (edited)
        Object.assign(item, { name: edited.name, locked: edited.locked });
    }
    d.clearSelection();
    d.change();
    close();
  }
  return (
    <dialog
      ref={dialog}
      className="modal review"
      aria-label="Review names"
      onCancel={(e) => {
        // A nested full-size preview handles Escape independently.
        if (e.target === e.currentTarget) e.preventDefault();
      }}
    >
      <div className="line">
        <h2>Review names</h2>
        {items.length > 1 && zoom.buttons}
        <button title="Cancel review" disabled={busy} onClick={close}>
          <X />
        </button>
      </div>
      <small>
        Lock a name to keep it unchanged during suggestions and numbering.
        Unlock to edit it.
      </small>
      {busy ? (
        <div className="line">
          <span role="status">{progress}</span>
          <button
            disabled={stop.current?.signal.aborted}
            onClick={() => {
              stop.current.abort();
              setProgress("Finishing current requests…");
            }}
          >
            Stop
          </button>
        </div>
      ) : (
        <div className="actions">
          <button disabled={!items.some((i) => !i.locked)} onClick={number}>
            Number by city
          </button>
          <button
            disabled={!vision || waiting || !grouped.some((i) => i.hash)}
            onClick={() => suggest(items)}
          >
            Suggest names
          </button>
        </div>
      )}
      {!items.length ? (
        <small>
          No new photos left in this selection. Duplicates are skipped.
        </small>
      ) : !vision ? (
        <small>
          Set GEMINI_API_KEY and restart dev to enable optional Gemini
          suggestions.
        </small>
      ) : waiting ? (
        <small role="status">
          Waiting for grouped photos to finish uploading…
        </small>
      ) : !grouped.length ? (
        <small>
          Move photos into a group and unlock the ones you want to name.
        </small>
      ) : grouped.some((i) => !i.hash) ? (
        <small>Incomplete uploads will be skipped. Retry them in Photos.</small>
      ) : null}
      {message && <p role="alert">{message}</p>}
      <div className="names" {...zoom.grid}>
        {items.map((i) => (
          <div key={i.id} className="name">
            <button
              className="inspect-name"
              title={"Enlarge " + i.original}
              disabled={!d.urls.has(i.id)}
              onClick={() => inspect(i)}
            >
              <Photo d={d} item={i} large />
            </button>
            <div className="name-tools">
              <small title={i.original}>
                {i.group} · {i.original}
              </small>
              {vision && (
                <button
                  title="Retry suggestion"
                  disabled={busy || i.locked || !i.hash || i.group === unsorted}
                  onClick={() => suggest([i])}
                >
                  <RefreshCw />
                </button>
              )}
              <button
                title={
                  i.locked
                    ? "Unlock name to edit"
                    : "Lock name to skip suggestions and numbering"
                }
                aria-label={i.locked ? "Unlock" : "Lock"}
                aria-pressed={!!i.locked}
                disabled={busy}
                onClick={() => edit(i, { locked: !i.locked })}
              >
                {i.locked ? <Lock /> : <Unlock />}
              </button>
            </div>
            <div className="filename">
              {i.status && <small>{i.status}</small>}
              <div>
                <input
                  aria-label={"Name " + i.original}
                  value={i.name}
                  disabled={busy || i.locked}
                  onChange={(e) => edit(i, { name: e.target.value })}
                  onBlur={(e) => edit(i, { name: kebab(e.target.value) })}
                />
                <span>.{i.ext}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button
        className="primary"
        disabled={busy || !items.length}
        onClick={accept}
      >
        Accept {items.length} names
      </button>
      {inspecting && (
        <Inspect d={d} item={inspecting} close={() => inspect(null)} />
      )}
    </dialog>
  );
}

export function Library({ d, compact, write }) {
  const [active, setActive] = useState("All photos"),
    [filter, setFilter] = useState("All"),
    [names, setNames] = useState(false),
    [inspecting, inspect] = useState(null),
    [more, setMore] = useState(false);
  const menu = useRef();
  useDismiss(more, setMore, menu);
  const file = useRef();
  const { tray } = d,
    used = d.used,
    ids = tray.selected;
  const current = d.groups.includes(active) ? active : "All photos";
  const group = current === "All photos" ? unsorted : current;
  const selection = d.selection;
  function update(fn) {
    d.remember();
    fn();
    d.clearSelection();
    d.change();
  }
  function addGroup(name = prompt("Name this group or city")?.trim(), old) {
    if (
      !name ||
      name.length > 120 ||
      name === "All photos" ||
      d.groups.includes(name)
    )
      return;
    update(() => {
      if (old) {
        tray.groups[tray.groups.indexOf(old)] = name;
        tray.items
          .filter((i) => i.group === old)
          .forEach((i) => (i.group = name));
      } else tray.groups.push(name);
      setActive(name);
    });
  }
  function moveGroup(name, offset) {
    const i = tray.groups.indexOf(name),
      j = i + offset;
    if (j >= 0 && j < tray.groups.length)
      update(() => {
        tray.groups.splice(i, 1);
        tray.groups.splice(j, 0, name);
      });
  }
  function discard(item) {
    if (item.hash) return;
    tray.items = tray.items.filter((i) => i !== item);
    tray.selected = tray.selected.filter((id) => id !== item.id);
    d.files.delete(item.id);
    if (d.urls.has(item.id)) URL.revokeObjectURL(d.urls.get(item.id));
    d.urls.delete(item.id);
    d.change();
  }
  const isUsed = (i) => used.has(d.src(i)) || used.has(d.src(i, true));
  const visible = d.ordered.filter(
    (i) =>
      (current === "All photos" || i.group === current) &&
      (filter === "All" || isUsed(i) === (filter === "Used")),
  );
  function drop(e, group, before) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("over");
    if (e.dataTransfer.files.length) return d.add(e.dataTransfer.files, group);
    if (!e.dataTransfer.types.includes(transfer)) return;
    const payload = data(e);
    if (payload.group && group !== unsorted && before == null)
      return moveGroup(
        payload.group,
        tray.groups.indexOf(group) - tray.groups.indexOf(payload.group),
      );
    if (payload.ids) d.move(payload.ids, group, before);
  }
  const target = (group, before) => ({
    onDragOver: (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.classList.add("over");
    },
    onDragLeave: (e) => e.currentTarget.classList.remove("over"),
    onDrop: (e) => drop(e, group, before),
  });
  function reorder(e, item) {
    if (
      !e.shiftKey ||
      !["ArrowLeft", "ArrowRight"].includes(e.key) ||
      !selection.includes(item) ||
      selection.some((i) => i.group !== item.group)
    )
      return;
    e.preventDefault();
    const offset = e.key === "ArrowLeft" ? -1 : 1;
    const list = tray.items.filter((i) => i.group === selection[0].group);
    const index = list.indexOf(offset < 0 ? selection[0] : selection.at(-1));
    if (index + offset < 0 || index + offset >= list.length) return;
    d.move(ids, selection[0].group, list[index + (offset < 0 ? -1 : 2)]?.id);
  }
  function cover(key) {
    d.meta[key] = d.src(selection[0], true);
    d.clearSelection();
    d.change();
  }
  const zoom = usePhotoZoom();
  const uploads = tray.items.filter((i) => !i.published);
  const upload = (
    <>
      <input
        ref={file}
        hidden
        type="file"
        multiple
        accept="image/jpeg,image/png,image/gif"
        onChange={(e) => {
          d.add(e.target.files, group);
          e.target.value = "";
        }}
      />
      <button className="primary" onClick={() => file.current.click()}>
        <Upload />
        Add photos
      </button>
    </>
  );
  return (
    <div
      className={"library " + (compact ? "compact" : "")}
      role="region"
      aria-label="Photo tray"
      tabIndex={-1}
    >
      <aside>
        <div className="line">
          <h2>Photos</h2>
          {upload}
        </div>
        <small>
          {uploads.length || !tray.items.length ? (
            <>
              {uploads.filter((i) => i.hash).length} of {uploads.length}{" "}
              uploaded · Private
            </>
          ) : (
            <>{tray.items.length} published photos</>
          )}
        </small>
        {tray.items.some((i) => i.error && !i.hash) && (
          <button
            onClick={() => {
              const retry = tray.items.filter(
                (i) => i.error && d.files.has(i.id),
              );
              if (retry.length) retry.forEach((i) => d.retry(i));
              else file.current.click();
            }}
          >
            Retry incomplete photos
          </button>
        )}
        <div className="groups">
          {["All photos", ...d.groups].map((g) => {
            const items = tray.items.filter(
                (i) => g === "All photos" || i.group === g,
              ),
              custom = tray.groups.includes(g);
            return (
              <div
                className={"group " + (current === g ? "chosen" : "")}
                key={g}
                {...target(g === "All photos" ? unsorted : g)}
              >
                {custom && (
                  <span
                    draggable
                    onDragStart={(e) =>
                      drag(e, { group: g, ids: items.map((i) => i.id) })
                    }
                  >
                    <GripVertical />
                  </span>
                )}
                <button onClick={() => setActive(g)}>
                  {g}
                  <small>{items.length}</small>
                </button>
                {custom && current === g && (
                  <>
                    <button
                      title="Move group up"
                      onClick={() => moveGroup(g, -1)}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      title="Move group down"
                      onClick={() => moveGroup(g, 1)}
                    >
                      <ArrowDown />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <button onClick={() => addGroup()}>
          <Plus />
          Add group
        </button>
        {tray.groups.includes(current) && (
          <div className="actions">
            <button
              onClick={() =>
                addGroup(prompt("Rename group", current)?.trim(), current)
              }
            >
              Rename
            </button>
            <button
              onClick={() =>
                update(() => {
                  tray.groups = tray.groups.filter((g) => g !== current);
                  tray.items.forEach((i) => {
                    if (i.group === current) i.group = unsorted;
                  });
                })
              }
            >
              Ungroup
            </button>
          </div>
        )}
        {!compact && (
          <>
            <div className="rule" />
            <small>Suggested from trip cities</small>
            <div className="actions">
              {d.meta.cities
                ?.filter((c) => !d.groups.includes(c))
                .map((c) => (
                  <button key={c} onClick={() => addGroup(c)}>
                    + {c}
                  </button>
                ))}
              {!d.meta.cities?.length && (
                <span>Add cities in Details or start a group here.</span>
              )}
            </div>
          </>
        )}
      </aside>
      <div className="library-main">
        <div className={"controls" + (ids.length ? " selecting" : "")}>
          <div className="other" ref={menu}>
            <button
              className="more"
              title="More photo controls"
              aria-expanded={more}
              onClick={() => setMore(!more)}
            >
              <Ellipsis />
            </button>
            <div className={"extras" + (more ? " menu" : "")}>
              <button
                title="Undo organization"
                disabled={!d.undo.length}
                onClick={() => d.history()}
              >
                <Undo2 />
              </button>
              <button
                title="Redo organization"
                disabled={!d.redo.length}
                onClick={() => d.history(true)}
              >
                <Redo2 />
              </button>
              {!!uploads.length && !compact && (
                <button
                  title="Sort by capture time"
                  onClick={() => {
                    setMore(false);
                    update(() => {
                      tray.items.sort(order);
                      tray.manual = false;
                    });
                  }}
                >
                  <ClockArrowUp />
                </button>
              )}
              <select
                aria-label="Show photos"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {["All", "Used", "Unused"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  tray.selected = visible.map((i) => i.id);
                  d.change();
                  setMore(false);
                }}
              >
                Select all
              </button>
              {ids.length > 0 && zoom.buttons}
            </div>
          </div>
          {ids.length > 0 && (
            <>
              <button
                title="Clear selection"
                onClick={() => {
                  d.clearSelection();
                  d.change();
                }}
              >
                <X />
                {ids.length}
                <span>selected</span>
              </button>
              {selection.some(
                (i) => !i.published && !isUsed(i) && !d.progress.has(i.id),
              ) && (
                <button
                  title="Remove unused uploads from tray"
                  onClick={(e) => {
                    e.currentTarget
                      .closest(".library")
                      .focus({ preventScroll: true });
                    d.removeSelected();
                  }}
                >
                  <Trash2 />
                </button>
              )}
              <div className="choice" title="Move to">
                <FolderInput />
                <span>Move to…</span>
                <ChevronDown />
                <select
                  value=""
                  aria-label="Move to"
                  onChange={(e) => d.move(ids, e.target.value)}
                >
                  <option value="" disabled>
                    Move to…
                  </option>
                  {d.groups.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>

              {selection.length === 1 &&
                (selection[0].hash || selection[0].published) && (
                  <div className="choice" title="Set cover">
                    <Image />
                    <span>Set…</span>
                    <ChevronDown />
                    <select
                      value=""
                      aria-label="Set cover"
                      onChange={(e) => cover(e.target.value)}
                    >
                      <option value="" disabled>
                        Set…
                      </option>
                      <option value="featured_image">Set featured</option>
                      <option value="hero_image">Set hero</option>
                    </select>
                  </div>
                )}
              <InsertPhotos
                d={d}
                write={write}
                selection={selection}
                ids={ids}
              />
            </>
          )}
          {zoom.buttons}
          {!compact && (
            <button
              className="review-button"
              title="Review names"
              disabled={
                !(selection.length ? selection : tray.items).some(
                  (i) => !i.published,
                )
              }
              onClick={() => setNames(true)}
            >
              <Tags />
              <span>Review names</span>
            </button>
          )}
        </div>
        <div
          className="tiles"
          role="group"
          aria-label="Photos"
          aria-description="Shift-click for a range. Drag to reorder or move to a group."
          {...zoom.grid}
          {...target(group)}
        >
          {!visible.length && (
            <button className="dropzone" onClick={() => file.current.click()}>
              <Images size={32} />
              <b>{tray.items.length ? "No photos here" : "Drop photos here"}</b>
              <span>Choose JPEG, PNG or GIF files · 40 MB each</span>
            </button>
          )}
          {visible.map((i) => (
            <div
              className={"tile " + (ids.includes(i.id) ? "picked" : "")}
              key={i.id}
              {...target(i.group, i.id)}
            >
              <button
                draggable
                aria-pressed={ids.includes(i.id)}
                title={i.original}
                onDragStart={(e) =>
                  drag(e, { ids: ids.includes(i.id) ? ids : [i.id] })
                }
                aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight"
                onKeyDown={(e) => reorder(e, i)}
                onClick={(e) => d.select(i, e.shiftKey)}
              >
                <div className="thumb">
                  {d.urls.has(i.id) ? (
                    <Photo d={d} item={i} large={zoom.large} />
                  ) : (
                    <span>{d.progress.get(i.id) ?? 0}%</span>
                  )}
                  {d.progress.has(i.id) && (
                    <progress
                      value={d.progress.get(i.id)}
                      max="100"
                      aria-label={"Upload " + i.original}
                    />
                  )}
                  {ids.includes(i.id) && (
                    <i>
                      <Check />
                    </i>
                  )}
                  {isUsed(i) && <small>Used</small>}
                </div>
                <b>
                  {i.name.split("/").pop()}.{i.ext}
                </b>
                <small>{i.group}</small>
              </button>
              {d.urls.has(i.id) && (
                <button
                  className="expand"
                  title={"Enlarge " + i.original}
                  onClick={() => inspect(i)}
                >
                  <Maximize2 />
                </button>
              )}
              {i.error && (
                <div className="actions">
                  <button
                    title={i.error}
                    onClick={() =>
                      d.files.has(i.id) ? d.retry(i) : file.current.click()
                    }
                  >
                    Retry
                  </button>
                  {!i.hash && (
                    <button
                      title="Discard failed file"
                      onClick={() => discard(i)}
                    >
                      <X />
                    </button>
                  )}
                  <small>{i.error}</small>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {names && <Names d={d} close={() => setNames(false)} />}
      {inspecting && (
        <Inspect d={d} item={inspecting} close={() => inspect(null)} />
      )}
    </div>
  );
}
