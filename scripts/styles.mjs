import { mkdirSync, writeFileSync } from "node:fs";
import * as sass from "sass";
import postcss from "postcss";
import autoprefixer from "autoprefixer";
import cssnano from "cssnano";

export async function styles() {
  mkdirSync("public/css", { recursive: true });
  const { css } = sass.compile("_scss/style.scss", {
    logger: sass.Logger.silent,
  });
  const result = await postcss([
    autoprefixer({
      overrideBrowserslist: ["last 15 versions", "> 1%", "ie 8", "ie 7"],
    }),
    cssnano(),
  ]).process(css, { from: undefined });
  writeFileSync("public/css/style.min.css", result.css);
}

if (import.meta.main) await styles();
