import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { applyEdits, modify, parse } from "jsonc-parser";

const root = homedir() + "/.niteshift";
const run = (...args) =>
  execFileSync(
    "openvscode-server",
    ["--extensions-dir", root + "/openvscode-extensions", ...args],
    { encoding: "utf8", timeout: 90000 },
  );

const { recommendations } = parse(
  readFileSync(".vscode/extensions.json", "utf8"),
);
const installed = run("--list-extensions").trim().split(/\r?\n/);
const missing = [...recommendations, "teabyii.ayu"].filter(
  (id) => !installed.includes(id),
);
if (missing.length)
  run(...missing.flatMap((id) => ["--install-extension", id]));

const file = root + "/openvscode.code-workspace";
if (existsSync(file)) {
  const settings = readFileSync(file, "utf8");
  const errors = [];
  const current = parse(settings, errors);
  if (errors.length) throw new Error("Invalid editor workspace");
  const defaults = {
    "workbench.startupEditor": "none",
    // Match the Niteshift chat code block, including MDX front matter.
    "workbench.colorTheme": "niteshift-nite",
    "workbench.preferredLightColorTheme": "niteshift-nite",
    "workbench.preferredDarkColorTheme": "niteshift-nite",
    "workbench.colorCustomizations": {
      "[niteshift-nite]": { "editor.background": "#131211" },
    },
    "editor.tokenColorCustomizations": {
      "[niteshift-nite]": {
        textMateRules: [
          {
            scope: [
              "string.yaml",
              "string.unquoted.plain.out.yaml",
              "string.quoted.double.yaml",
              "string.quoted.single.yaml",
              "string.unquoted.plain.in.yaml",
            ],
            settings: { foreground: "#e4a5a5" },
          },
          {
            scope: [
              "entity.name.tag.yaml",
              "entity.name.tag.yaml.string",
              "punctuation.separator.key-value.mapping.yaml",
            ],
            settings: { foreground: "#8e8f9e" },
          },
        ],
      },
    },
  };
  let updated = settings;
  for (const [key, value] of Object.entries(defaults)) {
    if (current.settings?.[key]) continue;
    const edits = modify(updated, ["settings", key], value, {
      formattingOptions: { insertSpaces: true, tabSize: 2 },
    });
    updated = applyEdits(updated, edits);
  }
  if (updated !== settings) writeFileSync(file, updated);
}
