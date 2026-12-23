import site from "../../astro.config.mjs";
import { readFileSync } from "node:fs";
import { middleware } from "./server.mjs";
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

const editor = {
  name: "travel-editor",
  hooks: {
    "astro:config:setup"({ command, injectScript }) {
      if (command === "dev")
        injectScript("page", readFileSync("tools/editor/toolbar.js", "utf8"));
    },
    "astro:server:setup"({ server }) {
      // Serve an independent document so Astro live reloads during Apply
      // never discard editor state or interrupt an upload.
      server.middlewares.use(middleware(server));
    },
  },
};
export default {
  ...site,
  integrations: [...site.integrations, assets, editor],
};
