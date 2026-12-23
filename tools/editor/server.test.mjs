import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import sharp from "sharp";
import { editorMiddleware } from "./dev.mjs";
import { middleware } from "./server.mjs";

async function setup(t, initial = middleware) {
  const dir = mkdtempSync(join(tmpdir(), "author-"));
  let api = { middleware: (state) => initial(state, dir) };
  const runner = { import: async () => api };
  const server = createServer(
    await editorMiddleware({
      watcher: { on() {} },
      environments: { ssr: { runner } },
    }),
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
      body: Buffer.isBuffer(input) ? input : JSON.stringify(input),
    });
  }
  function reload() {
    api = { middleware: (state) => middleware(state, dir) };
  }
  return { headers, post, reload };
}

test("authoring API requires same origin, an active session and explicit naming consent", async (t) => {
  const { headers, post } = await setup(t);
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

test("a GIF can be retried in the same session after the upload handler changes", async (t) => {
  const { post, headers, reload } = await setup(t, (state, dir) => {
    const handle = middleware(state, dir);
    return (req, res) => {
      if (!req.url.startsWith("/__editor/upload?")) return handle(req, res);
      res.writeHead(400).end('{"error":"Choose a JPEG or PNG"}');
    };
  });
  const { token } = await (await post("session")).json();
  headers["x-travel-editor"] = token;
  const draft = await (await post("open")).json();
  const gif = await sharp(Buffer.from([0, 0, 0, 255, 255, 255]), {
    raw: { width: 1, height: 2, channels: 3, pageHeight: 1 },
  })
    .gif()
    .toBuffer();
  const route = "upload?id=" + draft.id;
  assert.equal((await post(route, gif)).status, 400);
  reload();
  const photo = await (await post(route, gif)).json();
  assert.equal(photo.ext, "gif");
  const preview = await post("thumbnail", { id: draft.id, hash: photo.hash });
  assert.equal(preview.headers.get("content-type"), "image/gif");
  assert.equal((await sharp(await preview.arrayBuffer()).metadata()).pages, 2);
  draft.tray.items.push({
    ...photo,
    id: crypto.randomUUID(),
    group: "Unsorted",
    name: "animation",
    original: "Animation.GIF",
  });
  assert.equal((await post("save", draft)).status, 200);
});
