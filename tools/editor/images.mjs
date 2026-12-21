import { readFile, writeFile, rename } from "node:fs/promises";
import sharp from "sharp";
import exifr from "exifr";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { check } from "./document.mjs";
import { kebab } from "./names.mjs";

export const digest = (data) => createHash("sha256").update(data).digest("hex");
export const hashOK = (hash) =>
  typeof hash === "string" && /^[a-f0-9]{64}$/.test(hash);
export function atomic(path, data) {
  const tmp = path + "." + crypto.randomUUID();
  writeFileSync(tmp, data, { mode: 0o600, flag: "wx" });
  renameSync(tmp, path);
}

const records = new Map();
export async function recordFor(file) {
  if (!records.has(file))
    records.set(file, JSON.parse(await readFile(file + ".json", "utf8")));
  return records.get(file);
}
export async function privateWrite(path, data) {
  const tmp = path + "." + crypto.randomUUID();
  await writeFile(tmp, data, { flag: "wx", mode: 0o600 });
  await rename(tmp, path);
}

const options = { limitInputPixels: 64_000_000, failOn: "error" };
export async function upload(dir, data) {
  const hash = digest(data),
    file = dir + "/" + hash;
  if (records.has(file)) return records.get(file);
  const jpeg = data[0] === 255 && data[1] === 216;
  const png = data
    .subarray(0, 8)
    .equals(Buffer.from("89504e470d0a1a0a", "hex"));
  check(jpeg || png, "Choose a JPEG or PNG");
  const input = sharp(data, options);
  const info = await input.metadata();
  check(
    info.format === (jpeg ? "jpeg" : "png") && !(info.pages > 1),
    "Choose a still JPEG or PNG",
  );
  const exif = await exifr.parse(data, ["DateTimeOriginal"]).catch(() => null);
  const record = {
    hash,
    captured: exif?.DateTimeOriginal?.getTime?.() || null,
    ext: jpeg ? "jpg" : "png",
    ...info.autoOrient,
  };
  const thumb = await input
    .rotate()
    .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
    .jpeg()
    .toBuffer();
  await Promise.all([
    privateWrite(file, data),
    privateWrite(file + ".jpg", thumb),
  ]);
  await privateWrite(file + ".json", JSON.stringify(record));
  records.set(file, record);
  return record;
}

export function publicCopy(input, path) {
  // Sharp strips EXIF (including GPS), IPTC and XMP by default.
  return sharp(input, options)
    .rotate()
    .jpeg({ quality: 94 })
    .toFormat(path.endsWith(".png") ? "png" : "jpeg");
}
export function publish(input, path) {
  return publicCopy(input, path).toFile(path);
}

const model = "gemini-3.1-flash-lite";
const prompt =
  "Describe the main visible subject in 2 to 5 short English words for a filename. No locations, names, numbers or commentary.";
export async function suggest(dir, hash, key, request = fetch) {
  check(
    hashOK(hash) && existsSync(dir + "/" + hash + ".json"),
    "Upload this photo first",
  );
  const cache = dir + "/" + hash + "-" + digest(model + prompt) + ".txt";
  if (existsSync(cache)) return readFileSync(cache, "utf8");
  check(key, "Set GEMINI_API_KEY on the server or use numbered names.");
  const data = await sharp(dir + "/" + hash + ".jpg")
    .resize(384, 384, { fit: "inside", withoutEnlargement: true })
    .jpeg()
    .toBuffer();
  const res = await request(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      model +
      ":generateContent",
    {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: data.toString("base64"),
                },
              },
            ],
          },
        ],
        generationConfig: { maxOutputTokens: 100, temperature: 0.2 },
      }),
    },
  );
  check(res.ok, "Naming unavailable. Retry or use numbered names.", 502);
  const name = kebab(
    (await res.json()).candidates?.[0]?.content?.parts?.[0]?.text ?? "",
  );
  check(name, "No subject returned. Try again.", 502);
  atomic(cache, name);
  return name;
}
