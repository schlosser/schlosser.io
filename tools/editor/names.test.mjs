import assert from "node:assert/strict";
import test from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { namingConcurrency, suggestBatch } from "./names.mjs";

const batch = () =>
  Array.from({ length: 104 }, (_, id) => ({ id, group: "Big Sur" }));
const options = () => ({
  signal: new AbortController().signal,
  edit: Object.assign,
  progress() {},
});

test("parallel suggestions keep suffixes in tray order when responses arrive out of order", async () => {
  const items = batch();
  const progress = [];
  let active = 0,
    peak = 0;
  const report = await suggestBatch(items, new Set(["big-sur-coast"]), {
    ...options(),
    async describe(item) {
      peak = Math.max(peak, ++active);
      await sleep(item.id ? 1 : 10);
      active--;
      return "Big Sur coast";
    },
    progress: (count) => progress.push(count),
  });
  assert.equal(peak, namingConcurrency);
  assert.deepEqual(report, { completed: 104, failed: 0 });
  assert.deepEqual(
    items.map((i) => i.name),
    items.map((i) => "big-sur-coast-" + (i.id + 2)),
  );
  assert.deepEqual(
    progress,
    items.map((i) => i.id + 1),
  );
});

test("stopping drains the active requests and cancels queued work and rate-limit waits", async () => {
  const items = batch();
  const stop = new AbortController();
  let calls = 0;
  const pending = suggestBatch(items, new Set(), {
    ...options(),
    signal: stop.signal,
    async describe(item) {
      calls++;
      if (!item.id) throw Object.assign(Error("Retry"), { status: 429 });
      await sleep(20);
      return "pier";
    },
  });
  await sleep(5);
  stop.abort();
  await pending;
  assert.equal(calls, namingConcurrency);
  assert.equal(items[0].status, null);
  assert.equal(items[1].name, "big-sur-pier");
  assert.equal(items[3].name, "big-sur-pier-3");
  assert.equal(items[4].name, undefined);
});

test("isolated naming failures leave a retryable row and don't lose other names", async () => {
  const items = batch();
  const result = await suggestBatch(items, new Set(), {
    ...options(),
    async describe(item) {
      if (item.id === 1) throw Error("Try again");
      return "cliff";
    },
  });
  assert.equal(result.failed, 1);
  assert.equal(result.completed, 104);
  assert.equal(items[1].status, "Try again");
  assert.equal(items[2].name, "big-sur-cliff-2");
  assert.equal(items.at(-1).name, "big-sur-cliff-103");
});
