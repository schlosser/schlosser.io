import sharp from "sharp";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { readFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { workspace } from "./store.mjs";
import { check } from "./document.mjs";
import { upload, suggest, hashOK, atomic, recordFor } from "./images.mjs";
import { namingConcurrency } from "./names.mjs";

const page =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Travel editor · schlosser.io</title><link rel="stylesheet" href="/css/style.min.css"><link rel="stylesheet" href="/__editor/editor.css"></head><body><div id="studio"></div><script type="module" src="/__editor/app.js"></script></body></html>';
async function body(req, limit) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    check(size <= limit, "File too large", 413);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export function middleware(server, store = workspace()) {
  const sessions = new Map(),
    bundles = new Map();
  const keyFile = "/data/schlosser-travel/access";
  if (process.env.NITESHIFT_TASK_ID && !existsSync(keyFile))
    atomic(keyFile, randomBytes(24).toString("base64url") + "\n");
  server.watcher.on("change", (path) => {
    if (path.includes("/tools/editor/")) bundles.clear();
  });
  async function bundle(name) {
    if (!bundles.has(name)) {
      const result = await build({
        entryPoints: ["tools/editor/" + name],
        write: false,
        bundle: true,
        format: "esm",
        jsx: "automatic",
        minify: true,
        define: { "process.env.NODE_ENV": '"production"' },
      });
      bundles.set(name, result.outputFiles[0].contents);
    }
    return bundles.get(name);
  }
  let applying = false,
    uploads = 0,
    naming = 0;
  return async (req, res, next) => {
    if (!req.url.startsWith("/__editor/")) return next();
    const url = new URL(req.url, "http://localhost"),
      route = url.pathname.slice("/__editor/".length);
    function send(type, data) {
      res.setHeader("Content-Type", type);
      res.end(data);
    }
    const json = (data) => send("application/json", JSON.stringify(data));
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'self' https://niteshift.dev https://*.niteshift.dev; object-src 'none'; base-uri 'none'",
    );
    try {
      if (req.method === "GET") {
        if (!route) return send("text/html; charset=utf-8", page);
        if (route === "editor.css")
          return send("text/css", readFileSync("tools/editor/editor.css"));
        if (route === "app.js" || route === "worker.js")
          return send(
            "text/javascript",
            await bundle(route === "app.js" ? "app.jsx" : "worker.js"),
          );
      }
      const origin = req.headers.origin;
      const local =
        /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(origin) &&
        new URL(origin).port === String(req.socket.localPort) &&
        ["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(
          req.socket.remoteAddress,
        ) &&
        !req.headers["x-forwarded-for"];
      const remote = process.env.NITESHIFT_PREVIEW_URL_TEMPLATE?.replace(
        "{port}",
        String(req.socket.localPort),
      );
      check(
        req.method === "POST" &&
          origin &&
          (local || origin === remote) &&
          new URL(origin).host === req.headers.host &&
          req.headers["sec-fetch-site"] === "same-origin",
        "Same-origin author session required",
        403,
      );
      if (route === "session") {
        check(
          req.headers["x-travel-editor"] === "start",
          "Session required",
          403,
        );
        if (!local) {
          const code = (await body(req, 512)).toString().trim();
          check(
            code && code === readFileSync(keyFile, "utf8").trim(),
            "Enter the access code from your task terminal.",
            401,
          );
        }
        for (const [id, session] of sessions)
          if (session.expires < Date.now()) sessions.delete(id);
        const token = randomBytes(32).toString("hex");
        sessions.set(token, { origin, expires: Date.now() + 12 * 3600000 });
        return json({ token, vision: !!process.env.GEMINI_API_KEY });
      }
      const session = sessions.get(req.headers["x-travel-editor"]);
      check(
        session?.origin === origin && session.expires > Date.now(),
        "Session expired. Reopen the editor.",
        401,
      );
      if (route === "capabilities")
        return json({ vision: !!process.env.GEMINI_API_KEY });
      if (route === "upload") {
        check(uploads < 4, "Upload queue full. Retry in a moment.", 429);
        uploads++;
        try {
          return json(
            await upload(
              store.dir(url.searchParams.get("id")),
              await body(req, 40 * 1024 * 1024),
            ),
          );
        } finally {
          uploads--;
        }
      }
      const input = JSON.parse((await body(req, 4 * 1024 * 1024)).toString());
      check(
        input && typeof input === "object" && !Array.isArray(input),
        "Expected an editor request",
      );
      if (route === "thumbnail") {
        check(hashOK(input.hash));
        const file = store.dir(input.id) + "/" + input.hash;
        if ((await recordFor(file)).ext === "gif")
          return send(
            "image/gif",
            await readFile(file + (input.large ? "-1200.gif" : "-320.gif")),
          );
        const image = await readFile(file + ".jpg");
        return send(
          "image/jpeg",
          input.large
            ? image
            : await sharp(image)
                .resize(320, 320, { fit: "inside", withoutEnlargement: true })
                .jpeg()
                .toBuffer(),
        );
      }
      if (route === "suggest") {
        check(input.consent === true, "Confirm naming first.");
        check(
          naming < namingConcurrency,
          "Naming queue full. Retry in a moment.",
          429,
        );
        naming++;
        try {
          return json({
            subject: await suggest(
              store.dir(input.id),
              input.hash,
              process.env.GEMINI_API_KEY,
            ),
          });
        } finally {
          naming--;
        }
      }
      if (route === "apply") {
        check(!applying, "Another apply is in progress.", 409);
        applying = true;
        try {
          return json(await store.apply(input));
        } finally {
          applying = false;
        }
      }
      check(
        [
          "list",
          "open",
          "save",
          "review",
          "recover",
          "remove",
          "sync",
        ].includes(route),
        "Not found",
        404,
      );
      check(
        !applying || !["save", "recover", "remove", "sync"].includes(route),
        "Applying. Retry in a moment.",
        409,
      );
      return json(await store[route](input));
    } catch (error) {
      res.statusCode = error.status || 400;
      json({
        error: error.code
          ? "Check your draft files and storage permissions."
          : error.message.slice(0, 260),
      });
    }
  };
}
