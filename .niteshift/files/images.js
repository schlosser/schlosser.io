const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const sizeOf = require("image-size");

const root = "_img/res";
const sizes = [20, 400, 800, 1600];
const photos = fs.readdirSync(root + "/raw", { recursive: true })
  .filter(name => /\.(jpe?g|png|gif)$/i.test(name));

function needsResize(name) {
  const source = fs.statSync(root + "/raw/" + name);
  return sizes.some(size => {
    const output = fs.statSync(root + "/" + size + "/" + name, { throwIfNoEntry: false });
    // Gulp copies timestamps with millisecond precision.
    return !output?.size || source.mtimeMs - output.mtimeMs > 1;
  });
}

if (photos.some(needsResize)) {
  execFileSync("node_modules/.bin/gulp", ["responsive:resize"], { stdio: "inherit" });
  const missing = photos.find(needsResize);
  if (missing) throw new Error("Missing or stale image variant for " + missing);
}

// Gulp's metadata task also overwrites the tracked travelPhotos.json.
function dimensions(path) {
  try {
    return sizeOf(path);
  } catch (error) {
    // Some photos have EXIF headers larger than image-size's 512 KiB read limit.
    if (!error.message.includes("exceeded buffer limits")) throw error;
    return sizeOf(fs.readFileSync(path));
  }
}

const aspectRatios = {};
for (const name of photos) {
  const { width, height } = dimensions(root + "/raw/" + name);
  aspectRatios[name] = Number((width / height).toFixed(3));
}
fs.writeFileSync("_data/responsiveMetadata.json", JSON.stringify({ aspectRatios, sizes }));
