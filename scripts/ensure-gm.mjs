import { spawnSync } from "node:child_process";

function checkGm() {
  return spawnSync("gm", ["version"], { stdio: "ignore" });
}

let gm = checkGm();
if (gm.error?.code === "ENOENT" && process.platform === "darwin") {
  console.log(
    "GraphicsMagick is missing. Running brew install graphicsmagick…",
  );
  const brew = spawnSync("brew", ["install", "graphicsmagick"], {
    stdio: "inherit",
  });
  if (brew.status !== 0) {
    console.error(
      brew.error?.code === "ENOENT"
        ? "Install Homebrew or GraphicsMagick, then retry."
        : "Could not install GraphicsMagick. Check Homebrew and retry.",
    );
    process.exit(1);
  }
  gm = checkGm();
}

if (gm.status !== 0) {
  console.error(
    "Install GraphicsMagick and make sure `gm version` works on your PATH, then retry.",
  );
  process.exit(1);
}
