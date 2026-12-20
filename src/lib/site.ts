import { getCollection, type CollectionEntry } from "astro:content";
import { decodeHTML } from "entities";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import snapshots from "../excerpts.json";

export type Post = CollectionEntry<"posts">;
export const sections = [
  "teams",
  "travel",
  "writing",
  "projects",
  "lists",
  "talks",
];
export const category = (post: Post) => post.id.split("/")[0];
export const url = (post: Post) => "/" + post.id + "/";
export const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);
export const title = (s: string) =>
  decodeHTML(s)
    .trim()
    .replace(/ (\S+)$/, "\u00a0$1");
export const data = (name: string) =>
  parse(readFileSync("_data/" + name + ".yml", "utf8"));
export const excerpt = (post: Post) =>
  post.data.excerpt ??
  (snapshots as Record<string, string>)[url(post)] ??
  post.data.description;
export async function posts() {
  return (await getCollection("posts")).sort(
    (a, b) =>
      +b.data.date - +a.data.date ||
      b.data.order - a.data.order ||
      b.id.localeCompare(a.id),
  );
}
export const redirects = (entries: Post[]) =>
  Object.fromEntries(
    entries.flatMap((post) =>
      post.data.redirect_from.map((from) => [from, url(post)]),
    ),
  );
export function date(d: Date, year = true) {
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "2-digit",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  });
}
