import site from "../../astro.config.mjs";
import { readFileSync } from "node:fs";
import { middleware } from "./server.mjs";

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
export default { ...site, integrations: [...site.integrations, editor] };
