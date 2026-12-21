import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { middleware } from "./server.mjs";
import { workspace } from "./store.mjs";

test("authoring API requires same origin, an active session and explicit naming consent", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "author-"));
  const server = createServer(
    middleware({ watcher: { on() {} } }, workspace(dir)),
  );
  t.after(() => {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port;
  const headers = {
    origin,
    "sec-fetch-site": "same-origin",
    "x-travel-editor": "start",
  };
  function post(route, input = {}, extra = {}) {
    return fetch(origin + "/__editor/" + route, {
      method: "POST",
      headers: { ...headers, ...extra },
      body: JSON.stringify(input),
    });
  }
  assert.equal(
    (await post("session", {}, { origin: "https://foreign.example" })).status,
    403,
  );
  assert.equal(
    (await post("session", {}, { "sec-fetch-site": "cross-site" })).status,
    403,
  );
  assert.equal(
    (await post("session", {}, { "x-forwarded-for": "192.0.2.1" })).status,
    403,
  );
  assert.equal((await post("open")).status, 401);
  const { token } = await (await post("session")).json();
  assert.ok(token);
  headers["x-travel-editor"] = token;
  const { id } = await (await post("open")).json();
  assert.ok(id);
  assert.equal(
    (await post("thumbnail", { id, hash: "../secret" })).status,
    400,
  );
  assert.equal((await post("upload?id=" + id)).status, 400);
  assert.equal((await post("suggest", { id })).status, 400);
  assert.equal((await post("open", { slug: "../../bad" })).status, 404);
  const result = await post("list");
  assert.match(result.headers.get("cache-control"), /no-store/);
  assert.equal((await result.json())[0].id, id);
});
