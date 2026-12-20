import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";

const [legacy, astro] = process.argv.slice(2);
assert(legacy && astro, "Pass the two local server origins");
const redirects = JSON.parse(readFileSync("dist/redirects.json", "utf8"));
const pages = readdirSync("dist", { recursive: true })
  .filter((file) => file.endsWith("index.html"))
  .map((file) => "/" + file.slice(0, -10))
  .filter((path) => !(path in redirects))
  .sort();

function browser(session, ...args) {
  return JSON.parse(
    execFileSync("agent-browser", ["--session", session, "--json", ...args], {
      maxBuffer: 8000000,
      timeout: 60000,
    }),
  ).data.result;
}
async function measure() {
  if (document.querySelector(".scary-math")) {
    await new Promise((resolve) => window.MathJax.Hub.Queue(() => resolve()));
  }
  if (document.querySelector(".twitter-tweet-wrapper")) {
    await new Promise((resolve) => {
      function rendered() {
        if (
          document.querySelector('iframe[id^="twitter-widget-"]')
            ?.offsetHeight > 0
        )
          resolve();
        else requestAnimationFrame(rendered);
      }
      rendered();
    });
  }
  await document.fonts.ready;
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
  // Force layout of offscreen content-visibility sections before measuring.
  for (const section of document.querySelectorAll("section"))
    section.lastElementChild?.getBoundingClientRect();
  const boxes = [
    ...document.querySelectorAll(
      "header,footer,article,section,h1,h2,h3,h4,h5,p,pre,figure,.image-set,.box,.button,iframe",
    ),
  ]
    .filter((e) => e.localName !== "iframe" || e.offsetHeight > 0)
    .map((e) => {
      const r = e.getBoundingClientRect();
      return [e.localName, ...[r.x, r.y, r.width, r.height].map(Math.round)];
    });
  return { text: document.body.innerText.replace(/[ \t]+$/gm, ""), boxes };
}
function snapshot(session, origin, path) {
  browser(session, "open", new URL(path, origin).href);
  return browser(session, "eval", "(" + measure.toString() + ")()");
}
let failures = 0;
try {
  for (const [width, height] of [
    ["1440", "900"],
    ["390", "844"],
  ]) {
    for (const session of ["before", "after"])
      browser(session, "set", "viewport", width, height);
    for (const page of pages) {
      const a = snapshot("before", legacy, page),
        b = snapshot("after", astro, page);
      const i = a.boxes.findIndex(
        (box, i) => !isDeepStrictEqual(box, b.boxes[i]),
      );
      const j = a.text.split("").findIndex((c, i) => c !== b.text[i]);
      if (a.text !== b.text || i >= 0 || a.boxes.length !== b.boxes.length) {
        failures++;
        console.error(
          width,
          page,
          "first differing box",
          i,
          a.boxes[i],
          b.boxes[i],
          "first differing character",
          j,
          JSON.stringify([
            a.text.slice(j - 12, j + 20),
            b.text.slice(j - 12, j + 20),
          ]),
        );
      } else console.log(width, page, "OK", a.boxes.length, "boxes");
    }
  }
} finally {
  for (const session of ["before", "after"]) browser(session, "close");
}
assert.equal(failures, 0);
