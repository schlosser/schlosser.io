import assert from "node:assert/strict";
import test from "node:test";

test("a successful group move resets the range anchor and selection, and undo restores the selected photos", async () => {
  globalThis.sessionStorage = {};
  const { Draft } = await import("./session.js");
  const items = ["a", "b", "c", "d"].map((id) => ({
    id,
    name: id,
    group: "Unsorted",
  }));
  const draft = new Draft(
    { meta: {}, tray: { items, groups: ["Big Sur"], selected: [] } },
    () => {},
  );
  draft.change = () => {};
  draft.select(items[0], false);
  draft.select(items[1], true);
  const selected = draft.tray.selected;
  assert.deepEqual(selected, ["a", "b"]);
  draft.move(selected, "Unsorted", "b");
  assert.deepEqual(draft.tray.selected, selected);
  draft.move(selected, "Big Sur");
  assert.deepEqual(draft.tray.selected, []);
  assert.deepEqual(
    draft.ordered.map((i) => i.id),
    ["c", "d", "a", "b"],
  );
  draft.history();
  assert.deepEqual(draft.tray.selected, selected);
  draft.history(true);
  assert.deepEqual(draft.tray.selected, []);
  draft.select(items[2], true);
  assert.deepEqual(draft.tray.selected, ["c"]);
  draft.move(["c"], "Unsorted", "d");
  assert.deepEqual(draft.tray.selected, []);
});
