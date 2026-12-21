import { Fragment, useState } from "react";
import { createPortal } from "react-dom";
import { Monitor, Smartphone, X } from "lucide-react";

export function timestamp(meta) {
  const format = (value, year = true) =>
    value
      ? new Date(value + "T00:00:00Z").toLocaleDateString("en-US", {
          month: "long",
          day: "2-digit",
          year: year ? "numeric" : undefined,
          timeZone: "UTC",
        })
      : "…";
  const cities = meta.cities
    ?.map((city, i, list) =>
      i === 0 ? city : (i === list.length - 1 ? ", and " : ", ") + city,
    )
    .join("");
  return (
    "Visiting " +
    (cities || "…") +
    " " +
    (meta.time_period ||
      "from " +
        format(meta.start_date, false) +
        " to " +
        format(meta.end_date)) +
    "."
  );
}
function Article({ d, review }) {
  const { tree, meta, privateImages } = review;
  function figure(src, alt, id) {
    const hash = privateImages[src],
      item = hash && d.tray.items.find((i) => i.hash === hash);
    const url = item ? d.image("@" + item.id) : d.image(src, true);
    return (
      <figure id={id}>
        <img
          loading="lazy"
          style={{ width: "100%", display: "block" }}
          src={url || undefined}
          alt={alt || src}
        />
      </figure>
    );
  }
  function render(n, index) {
    if (n.type === "text") return n.value;
    if (n.type === "mdxFlowExpression") return JSON.parse(n.value);
    const props = Object.fromEntries(
      (n.attributes ?? []).map((a) => [a.name, a.value]),
    );
    const children = n.children?.map(render);
    if (n.name === "Photos") return <Fragment key={index}>{children}</Fragment>;
    if (n.name === "Figure")
      return (
        <Fragment key={index}>
          {figure(props.src, props.alt, props.id)}
        </Fragment>
      );
    const tag = n.name ?? n.type;
    const Tag =
      {
        paragraph: "p",
        emphasis: "em",
        strong: "strong",
        Caption: "h5",
        link: "a",
        heading: "h" + n.depth,
      }[tag] ?? tag;
    if (
      !["p", "h2", "h3", "h5", "strong", "em", "section", "div", "a"].includes(
        Tag,
      )
    )
      return <span key={index}>{n.value || children}</span>;
    return (
      <Tag
        key={index}
        id={props.id ?? n.data?.hProperties?.id}
        href={props.href ?? n.url}
        className={props.class}
      >
        {children}
      </Tag>
    );
  }
  const full = meta.hero_style === "full_bleed",
    large = meta.hero_style === "large";
  const hero = figure(meta.hero_image || meta.featured_image, meta.title);
  return (
    <div onClick={(e) => e.preventDefault()}>
      {full && (
        <div className="full-bleed-hero">
          <div className="full-bleed-scrim" />
          {hero}
          <h1>
            <span>{meta.title}</span>
          </h1>
        </div>
      )}
      <div className="content">
        <article
          className={
            full ? "with-full-width-image" : large ? "with-large-image" : ""
          }
        >
          {!full && meta.hero_style !== "none" && (
            <section className={large ? "" : "text hero-image"}>
              {hero}
              {meta.hero_caption && <h5>{meta.hero_caption}</h5>}
            </section>
          )}
          <section className="text">
            <h3 className="timestamp">{timestamp(meta)}</h3>
          </section>
          {tree.children.map(render)}
        </article>
      </div>
    </div>
  );
}
export function Preview({ d, review, close }) {
  const [phone, setPhone] = useState(false),
    [body, setBody] = useState();
  return (
    <div className="overlay preview">
      <div className="actions">
        <button className={!phone ? "on" : ""} onClick={() => setPhone(false)}>
          <Monitor />
          Desktop
        </button>
        <button className={phone ? "on" : ""} onClick={() => setPhone(true)}>
          <Smartphone />
          Phone
        </button>
        <button onClick={close}>
          <X />
          Close
        </button>
      </div>
      <iframe
        title="Draft preview"
        style={{ width: phone ? 390 : "100%" }}
        sandbox="allow-same-origin"
        srcDoc={
          '<!doctype html><html><head><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/css/style.min.css"></head><body></body></html>'
        }
        onLoad={(e) => setBody(e.target.contentDocument.body)}
      />
      {body && createPortal(<Article d={d} review={review} />, body)}
    </div>
  );
}
