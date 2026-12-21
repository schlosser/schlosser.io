export function kebab(value) {
  return value
    .replace(/[øØ]/g, "o")
    .replace(/[æÆ]/g, "ae")
    .replaceAll("ß", "ss")
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 70)
    .replace(/^-|-$/g, "");
}
export function propose(city, subject, used) {
  const prefix = kebab(city);
  let description = kebab(subject);
  while (
    prefix &&
    (description === prefix || description.startsWith(prefix + "-"))
  )
    description = description.slice(prefix.length + 1);
  const stem = [prefix, description || "photo"]
    .filter(Boolean)
    .join("-")
    .slice(0, 108)
    .replace(/-$/, "");
  let name = stem;
  for (let i = 2; used.has(name); i++) name = stem + "-" + i;
  used.add(name);
  return name;
}

// Only the author's edits belong to the dialog. While it's open the tray
// can finish uploads, remove duplicates and sort by capture time.
export function reviewItems(ordered, edits) {
  return ordered
    .filter((item) => edits.has(item.id) && !item.published)
    .map((item) => ({ ...item, ...edits.get(item.id) }));
}
