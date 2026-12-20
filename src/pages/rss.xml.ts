import { escapeUTF8 } from "entities";
import meta from "../meta.json";
import { posts, category, capitalize, url, excerpt } from "../lib/site";

export async function GET() {
  const items = (await posts()).slice(0, 50).map((post) => {
    const section = category(post);
    const prefix = capitalize(section.replace(/s$/, ""));
    return `<item>
          <title>${prefix} - ${escapeUTF8(post.data.title)}</title>
          <description>${escapeUTF8(excerpt(post))}</description>
          <pubDate>${post.data.date.toUTCString().replace("GMT", "+0000")}</pubDate>
          <link>${url(post)}</link>
          <guid isPermaLink="true">${url(post)}</guid>
        </item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xml:lang="">
 <channel>
 <title>${meta.title}</title>
 <link></link>
 <copyright>All rights reserved.</copyright>
 <description>${escapeUTF8(meta.description)}</description>
 <atom:link href="/rss.xml" rel="self" type="application/rss+xml" />
 ${items.join("\n")}
 </channel>
</rss>`,
    { headers: { "Content-Type": "application/rss+xml" } },
  );
}
