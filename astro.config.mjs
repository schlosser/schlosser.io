import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { styles } from "./scripts/styles.mjs";
import photos from "./src/lib/photos.mjs";
export default defineConfig({
  output: "static",
  integrations: [
    mdx(),
    {
      name: "site-styles",
      hooks: {
        "astro:server:setup": ({ server, logger }) => {
          server.watcher.on("change", async (file) => {
            if (file.endsWith(".scss")) {
              try {
                await styles();
              } catch (error) {
                logger.error(String(error));
                return;
              }
            }
            if (file.endsWith(".scss") || file.includes("/_data/"))
              server.ws.send({ type: "full-reload" });
          });
        },
      },
    },
  ],
  markdown: {
    processor: unified({ smartypants: false, remarkPlugins: [photos] }),
    syntaxHighlight: "shiki",
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
      wrap: true,
    },
  },
  devToolbar: { enabled: false },
  compressHTML: false,
});
