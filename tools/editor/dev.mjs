import site from "../../astro.config.mjs";
import { readFileSync } from "node:fs";
import { watchImages } from "../../scripts/watch-images.mjs";
import { styles } from "../../scripts/styles.mjs";

let stopWatching;
const assets = {
  name: "dev-assets",
  hooks: {
    async "astro:server:setup"({ server }) {
      await styles();
      stopWatching = await watchImages(() => {
        server.ws.send({ type: "full-reload" });
      });
    },
    "astro:server:done"() {
      return stopWatching?.();
    },
  },
};

// Use Vite's module cache for the API too. A pull can otherwise update
// the photo tray while Node keeps the old upload and save validators.
export async function editorMiddleware(server) {
  // Keep sessions, per-draft write queues and limits across handler changes.
  const state = {
    sessions: new Map(),
    bundles: new Map(),
    pending: new Map(),
    applying: false,
    uploads: 0,
    naming: 0,
  };
  server.watcher.on("change", (path) => {
    if (path.includes("/tools/editor/")) state.bundles.clear();
  });

  const load = () =>
    server.environments.ssr.runner.import("/tools/editor/server.mjs");
  let { middleware } = await load();
  let handle = middleware(state);
  return async (req, res, next) => {
    if (!req.url.startsWith("/__editor/")) return next();
    try {
      const current = await load();
      if (current.middleware !== middleware) {
        handle = current.middleware(state);
        middleware = current.middleware;
      }
      await handle(req, res);
    } catch (error) {
      next(error);
    }
  };
}

const editor = {
  name: "travel-editor",
  hooks: {
    "astro:config:setup"({ command, injectScript }) {
      if (command === "dev")
        injectScript("page", readFileSync("tools/editor/toolbar.js", "utf8"));
    },
    async "astro:server:setup"({ server }) {
      // Serve an independent document so Astro live reloads during Apply
      // never discard editor state or interrupt an upload.
      server.middlewares.use(await editorMiddleware(server));
    },
  },
};
export default {
  ...site,
  integrations: [...site.integrations, assets, editor],
};
