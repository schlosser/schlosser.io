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

export const namingConcurrency = 4;

function wait(ms, signal) {
  return new Promise((resolve) => {
    const timer = setTimeout(done, ms);
    function done() {
      clearTimeout(timer);
      signal.removeEventListener("abort", done);
      resolve();
    }
    signal.addEventListener("abort", done);
  });
}

// Workers can finish in any order. Allocate name suffixes in the author's
// order so the same batch always produces the same filenames.
export async function suggestBatch(
  queue,
  taken,
  { describe, edit, progress, signal },
) {
  let next = 0,
    completed = 0,
    failed = 0,
    consecutiveErrors = 0,
    cursor = 0,
    resumeAt = 0;
  const results = [];
  async function describeOne(item) {
    let attempts = 0;
    while (!signal.aborted) {
      const remaining = resumeAt - Date.now();
      if (remaining > 0) {
        await wait(remaining, signal);
        continue;
      }
      edit(item, { status: "Describing…" });
      try {
        return await describe(item);
      } catch (error) {
        // Pause the whole queue when the provider is throttling it.
        if (error.status !== 429 || attempts >= 2) throw error;
        resumeAt = Math.max(resumeAt, Date.now() + [3000, 10000][attempts++]);
        edit(item, { status: "Rate limited. Retrying…" });
      }
    }
    return null;
  }
  async function worker() {
    while (
      next < queue.length &&
      !signal.aborted &&
      consecutiveErrors < namingConcurrency
    ) {
      const index = next++;
      const item = queue[index];
      try {
        results[index] = await describeOne(item);
        edit(item, { status: null });
        consecutiveErrors = 0;
      } catch (error) {
        results[index] = null;
        consecutiveErrors++;
        failed++;
        edit(item, { status: error.message });
      }
      while (cursor in results) {
        const target = queue[cursor],
          subject = results[cursor++];
        if (subject)
          edit(target, { name: propose(target.group, subject, taken) });
      }
      if (!signal.aborted) progress(++completed);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(namingConcurrency, queue.length) }, worker),
  );
  return { completed, failed };
}
