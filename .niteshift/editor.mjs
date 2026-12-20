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
  // Ayu's unbordered variant has the ID "Ayu Mirage".
  let updated = settings;
  for (const key of [
    "workbench.colorTheme",
    "workbench.preferredLightColorTheme",
    "workbench.preferredDarkColorTheme",
  ]) {
    if (current.settings?.[key]) continue;
    const edits = modify(updated, ["settings", key], "Ayu Mirage", {
      formattingOptions: { insertSpaces: true, tabSize: 2 },
    });
    updated = applyEdits(updated, edits);
  }
  if (updated !== settings) writeFileSync(file, updated);
}
