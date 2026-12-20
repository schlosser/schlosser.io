import { posix } from "node:path";

// Published photo links include subdirectories below travel/<trip>/.
export function anchor(src) {
  if (!src.startsWith("travel/")) return undefined;
  const parts = src.split("/").slice(2);
  if (!parts.length) return posix.parse(src).name;
  return [...parts.slice(0, -1), posix.parse(parts.at(-1)).name].join("-");
}
